// Reel Legends — state machine: title -> charge -> cast -> wait -> bite -> fight
// -> catch card -> day-end log/shop. Deterministic ?shot= scenes for screenshots.
import { SPECIES, SPOTS, GEAR, DAY_SECONDS, dayPhase, pickSpecies, rollWeight,
  fishValue, hookGrade, tensionStep, fightOutcome, seededRng } from './species.js';
import { drawScene, WATER_Y, W, H } from './render-scene.js';
import { drawFish, fishSize } from './render-fish.js';
import { drawHUD, drawPowerBar, drawTensionBar, drawPrompt, drawCatchCard,
  drawDex, drawDayEnd, drawTitle, drawPaused } from './ui.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const rng = params.has('seed') ? seededRng(params.get('seed')) : Math.random;
const st = {
  mode: 'title', time: 0, day: 1, timeLeft: DAY_SECONDS, phase: 0,
  coins: 40, catches: 0, combo: 0, bestCombo: 0, spotIdx: 0, spot: 'dock',
  power: 0, powerDir: 1, rodAngle: -0.55, rodBend: 0, reeling: false,
  bobber: null, flight: null, waitT: 0, biteIn: 0, nibbleAt: [], biteT: 0,
  hooked: null, fight: null, lastCatch: null, dayLog: [], dex: new Set(),
  gear: { rod: 0, line: 0, bait: 0 }, prompt: '', promptColor: '#ffd54f', promptT: 0,
  particles: [], rings: [], paused: false, showDex: false, muted: false, frozen: false, reelSfxT: 0,
};
window.__game = st;
let hits = [];

function say(msg, color = '#ffd54f', secs = 1.6) { st.prompt = msg; st.promptColor = color; st.promptT = secs; }
function splash(x, y, n = 22, power = 1) {
  for (let i = 0; i < n; i++) st.particles.push({ x, y, vx: (rng() - 0.5) * 260 * power,
    vy: -(90 + rng() * 240) * power, life: 0.55 + rng() * 0.4, r: 2 + rng() * 3.4 });
  st.rings.push({ x, y: y + 4, r: 8, life: 0.9 });
}
function startDay() {
  st.timeLeft = DAY_SECONDS; st.catches = 0; st.combo = 0; st.dayLog = [];
  st.mode = 'idle'; st.bobber = null; st.fight = null; st.phase = 0;
  say(`Day ${st.day} — hold to cast!`, '#9fd8f2', 2.2);
}
function endDay() {
  st.mode = 'dayend'; st.bobber = null; st.fight = null; st.reeling = false; sfx.dayEnd();
}
function press() {
  if (st.paused || st.frozen) return;
  if (st.showDex) { st.showDex = false; return; }
  switch (st.mode) {
    case 'title': st.day = 1; st.coins = 40; st.dex = new Set(); st.gear = { rod: 0, line: 0, bait: 0 }; startDay(); break;
    case 'idle': st.mode = 'charging'; st.power = 0; st.powerDir = 1; break;
    case 'waiting': // struck too soon — the fish spooks
      say('Too soon! It spooked…', '#ff8a7a'); splash(st.bobber.x, st.bobber.y, 12, 0.6);
      st.mode = 'idle'; st.bobber = null; sfx.plip(); break;
    case 'bite': hookFish(); break;
    case 'fight': st.reeling = true; break;
    case 'catch': st.mode = st.timeLeft <= 0 ? 'dayend' : 'idle'; if (st.mode === 'dayend') endDay(); break;
    case 'dayend': st.day++; startDay(); break;
  }
}
function release() {
  if (st.frozen) return;
  if (st.mode === 'charging') castLine();
  if (st.mode === 'fight') st.reeling = false;
}
function castLine() {
  const rod = GEAR.rod.tiers[st.gear.rod].power;
  const dist01 = st.power / 100;
  const tx = Math.min(1185, 545 + dist01 * 585 * rod);
  st.flight = { t: 0, dur: 0.55 + dist01 * 0.35, x0: 497, y0: 176, x1: tx, y1: WATER_Y + 30 + dist01 * 46, dist01 };
  st.mode = 'casting'; sfx.cast();
}
function landBobber() {
  const f = st.flight; st.flight = null;
  st.bobber = { x: f.x1, y: f.y1, dist01: f.dist01, dip: 0 };
  const sp = pickSpecies(rng, st.spot, st.phase, f.dist01, st.gear.bait);
  st.hooked = { sp, kg: rollWeight(rng, sp) };
  const lure = GEAR.bait.tiers[st.gear.bait].lure;
  st.biteIn = (1.5 + rng() * 2.8) / Math.sqrt(lure);
  st.nibbleAt = [st.biteIn * 0.45, st.biteIn * 0.75];
  st.waitT = 0; st.mode = 'waiting';
  splash(f.x1, f.y1, 14, 0.7); sfx.plip();
}
function hookFish() {
  const grade = hookGrade(st.biteT);
  st.fight = { sp: st.hooked.sp, kg: st.hooked.kg, grade,
    tension: grade === 'perfect' ? 30 : grade === 'good' ? 44 : 60,
    dist: 0.42 + st.bobber.dist01 * 0.5, slack: 0, surge: 0,
    surgePhase: rng() * 6.28, leapT: -1, leapCd: 0 };
  st.mode = 'fight'; st.reeling = false;
  say(grade === 'perfect' ? 'PERFECT HOOK!' : grade === 'good' ? 'Hooked!' : 'Late hook — hold on!',
    grade === 'perfect' ? '#7ed491' : '#ffd54f', 1.3);
  splash(st.bobber.x, st.bobber.y, 30, 1.1); sfx.hook();
}
function landFish() {
  const f = st.fight;
  st.combo++; st.bestCombo = Math.max(st.bestCombo, st.combo);
  const value = fishValue(f.sp, f.kg, st.combo - 1);
  const isNew = !st.dex.has(f.sp.name); st.dex.add(f.sp.name);
  st.coins += value; st.catches++;
  st.lastCatch = { sp: f.sp, kg: f.kg, value, grade: f.grade, isNew };
  st.dayLog.push(st.lastCatch);
  st.mode = 'catch'; st.fight = null; st.bobber = null; st.reeling = false;
  splash(360, WATER_Y + 20, 36, 1.2);
  sfx.caught(f.sp.rarity === 'epic' || f.sp.rarity === 'legendary'); sfx.coin();
}
function loseFish(kind) {
  say(kind === 'snapped' ? 'SNAP! The line broke!' : 'It slipped the hook…', '#ff8a7a', 2);
  st.combo = 0; st.mode = st.timeLeft <= 0 ? 'dayend' : 'idle';
  st.fight = null; st.bobber = null; st.reeling = false;
  if (st.mode === 'dayend') endDay(); else sfx.snap();
}
function update(dt) {
  if (st.frozen || st.paused) return;
  st.time += dt;
  if (st.promptT > 0) { st.promptT -= dt; if (st.promptT <= 0) st.prompt = ''; }
  for (const p of st.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 640 * dt; p.life -= dt; }
  st.particles = st.particles.filter(p => p.life > 0);
  for (const r of st.rings) { r.r += 90 * dt; r.life -= dt; }
  st.rings = st.rings.filter(r => r.life > 0);
  const timed = ['idle', 'charging', 'casting', 'waiting', 'bite', 'fight'].includes(st.mode);
  if (timed) {
    st.timeLeft -= dt; st.phase = dayPhase(Math.max(0, st.timeLeft));
    if (st.timeLeft <= 0 && ['idle', 'charging', 'waiting'].includes(st.mode)) { endDay(); return; }
  }
  st.rodBend += ((st.mode === 'fight' ? 0.35 + st.fight.tension / 130 : st.mode === 'charging' ? 0.25 : 0) - st.rodBend) * Math.min(1, dt * 8);
  st.rodAngle += (((st.mode === 'charging') ? -0.95 : st.mode === 'fight' ? -0.72 : -0.55) - st.rodAngle) * Math.min(1, dt * 6);
  if (st.mode === 'charging') {
    st.power += st.powerDir * dt * 118;
    if (st.power >= 100) { st.power = 100; st.powerDir = -1; }
    if (st.power <= 0) { st.power = 0; st.powerDir = 1; }
  } else if (st.mode === 'casting') {
    st.flight.t += dt;
    if (st.flight.t >= st.flight.dur) landBobber();
  } else if (st.mode === 'waiting') {
    st.waitT += dt;
    st.bobber.dip = Math.max(0, st.bobber.dip - dt * 3);
    if (st.nibbleAt.length && st.waitT >= st.nibbleAt[0]) {
      st.nibbleAt.shift(); st.bobber.dip = 1; sfx.nibble();
      st.rings.push({ x: st.bobber.x, y: st.bobber.y + 4, r: 6, life: 0.7 });
    }
    if (st.waitT >= st.biteIn) {
      st.mode = 'bite'; st.biteT = 0; st.bobber.dip = 2.2;
      splash(st.bobber.x, st.bobber.y, 26, 1); sfx.bite();
    }
  } else if (st.mode === 'bite') {
    st.biteT += dt;
    if (st.biteT > 0.95) { say('It got away… strike faster!', '#ff8a7a'); st.mode = 'idle'; st.bobber = null; }
  } else if (st.mode === 'fight') {
    const f = st.fight;
    const wave = Math.max(0, Math.sin(st.time * 1.55 + f.surgePhase));
    f.surge = Math.pow(wave, 2.4) * (0.65 + f.sp.strength * 0.3);
    const grip = GEAR.line.tiers[st.gear.line].grip;
    Object.assign(f, tensionStep(f, dt, st.reeling, f.sp.strength, grip));
    if (st.reeling) { st.reelSfxT -= dt; if (st.reelSfxT <= 0) { sfx.reel(); st.reelSfxT = 0.07; } }
    f.leapCd -= dt;
    if (f.surge > 0.82 && f.leapT < 0 && f.leapCd <= 0) { f.leapT = 0; f.leapCd = 2.4; sfx.splash(); }
    if (f.leapT >= 0) { f.leapT += dt * 1.5; if (f.leapT >= 1) { f.leapT = -1; const p = fishPos(); splash(p.x, WATER_Y + 30, 24, 1); } }
    const out = fightOutcome(f);
    if (out === 'landed') landFish(); else if (out !== 'fighting') loseFish(out);
  }
}
function fishPos() {
  const f = st.fight, bx = st.bobber ? st.bobber.x : 900;
  const x = 372 + f.dist * (bx - 372);
  let y = WATER_Y + 86 + Math.sin(st.time * 3.1) * 16;
  if (f.leapT >= 0) y = WATER_Y + 40 - Math.sin(f.leapT * Math.PI) * 168;
  return { x, y };
}
function rodTip() {
  return { x: 282 + Math.cos(st.rodAngle) * 252, y: WATER_Y - 146 + Math.sin(st.rodAngle) * 252 + st.rodBend * 74 };
}
function drawLineAndBobber() {
  const tip = rodTip();
  ctx.strokeStyle = 'rgba(240,248,255,.85)'; ctx.lineWidth = 1.8;
  if (st.mode === 'casting' && st.flight) {
    const f = st.flight, t = Math.min(1, f.t / f.dur);
    const x = f.x0 + (f.x1 - f.x0) * t, y = f.y0 + (f.y1 - f.y0) * t - Math.sin(t * Math.PI) * 190;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.quadraticCurveTo((tip.x + x) / 2, Math.min(tip.y, y) - 40, x, y); ctx.stroke();
    drawBobber(x, y, 0);
  } else if (st.bobber && ['waiting', 'bite'].includes(st.mode)) {
    const b = st.bobber, bobY = b.y + Math.sin(st.time * 2.4) * 3 + b.dip * 9;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.min(tip.y, bobY) + 66, b.x, bobY); ctx.stroke();
    drawBobber(b.x, bobY, b.dip);
    if (st.mode === 'bite') { // the strike signal
      const pulse = 1 + Math.sin(st.time * 16) * 0.12;
      ctx.fillStyle = '#e04f3f'; ctx.beginPath(); ctx.arc(b.x, bobY - 74, 30 * pulse, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '900 44px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', b.x, bobY - 72);
      ctx.beginPath(); ctx.moveTo(b.x - 10, bobY - 48); ctx.lineTo(b.x + 10, bobY - 48); ctx.lineTo(b.x, bobY - 30); ctx.fillStyle = '#e04f3f'; ctx.fill();
    }
  } else if (st.mode === 'fight' && st.fight) {
    const p = fishPos();
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    const sag = 90 - st.fight.tension * 0.75;
    ctx.quadraticCurveTo((tip.x + p.x) / 2, Math.max(tip.y, p.y) + sag, p.x + 30, p.y - 6); ctx.stroke();
    const len = fishSize(st.fight.sp, st.fight.kg, 1.15);
    const tilt = st.fight.leapT >= 0 ? Math.cos(st.fight.leapT * Math.PI) * -0.7 : 0;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(tilt); ctx.translate(-p.x, -p.y);
    drawFish(ctx, st.fight.sp, p.x, p.y, len, -1, st.time * (4 + st.fight.surge * 7));
    ctx.restore();
    if (p.y > WATER_Y + 10 && st.fight.surge > 0.55 && !st.frozen && rng() < 0.35) splash(p.x, WATER_Y + 34, 3, 0.55);
  } else { // idle / charging: lure dangling from the tip
    const sway = Math.sin(st.time * 2.2) * 8, ly = tip.y + 74 + (st.mode === 'charging' ? st.power * 0.3 : 0);
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(tip.x + sway, ly); ctx.stroke();
    drawBobber(tip.x + sway, ly, 0);
  }
}
function drawBobber(x, y, dip) {
  ctx.fillStyle = '#e04f3f'; ctx.beginPath(); ctx.arc(x, y, 11, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(20,32,46,.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.stroke();
  ctx.fillStyle = '#ffd54f'; ctx.fillRect(x - 2, y - 24 - dip * 2, 4, 14);
}
function drawParticles() {
  ctx.fillStyle = 'rgba(235,248,255,.92)';
  for (const p of st.particles) { ctx.globalAlpha = Math.min(1, p.life * 1.8); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 2.4;
  for (const r of st.rings) { ctx.globalAlpha = Math.max(0, r.life); ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 1.7, r.r * 0.42, 0, 0, 7); ctx.stroke(); }
  ctx.globalAlpha = 1;
}
function render() {
  hits = [];
  drawScene(ctx, st);
  drawLineAndBobber();
  drawParticles();
  if (st.mode === 'charging') drawPowerBar(ctx, st);
  if (st.mode === 'fight') drawTensionBar(ctx, st);
  if (st.mode !== 'catch' && st.mode !== 'dayend') drawPrompt(ctx, st);
  if (st.mode === 'title') drawTitle(ctx, st);
  if (st.mode === 'catch') drawCatchCard(ctx, st);
  if (st.mode === 'dayend') drawDayEnd(ctx, st, hits);
  drawHUD(ctx, st, hits); // last, so the action button stays clickable over panels
  if (st.showDex) drawDex(ctx, st);
  if (st.paused) drawPaused(ctx);
}
// ---- deterministic screenshot scenes (real state, frozen clock) ----
function setupShot(name) {
  st.frozen = true; st.time = 12.4;
  const byName = n => SPECIES.find(s => s.name === n);
  const seedDex = n => { st.dex = new Set(SPECIES.slice(0, n).map(s => s.name)); };
  if (name === 'cover') {
    Object.assign(st, { mode: 'fight', phase: 2, timeLeft: 24, coins: 248, catches: 9, combo: 6, bestCombo: 6, spotIdx: 1, spot: 'reeds', rodAngle: -0.72, rodBend: 0.9 });
    st.bobber = { x: 1010, y: WATER_Y + 64, dist01: 0.82, dip: 0 };
    st.fight = { sp: byName('Golden Koi'), kg: 7.6, grade: 'perfect', tension: 72, dist: 0.62, slack: 0, surge: 0.94, surgePhase: 1, leapT: 0.5, leapCd: 2 };
    seedDex(11); splash(767, WATER_Y + 34, 42, 1.35); say('PERFECT HOOK!', '#7ed491', 99);
  } else if (name === 'bite') {
    Object.assign(st, { mode: 'bite', phase: 0, timeLeft: 74, coins: 86, catches: 3, combo: 2, spotIdx: 0, spot: 'dock', rodAngle: -0.55, rodBend: 0.1 });
    st.bobber = { x: 892, y: WATER_Y + 52, dist01: 0.58, dip: 2.2 }; st.biteT = 0.18;
    seedDex(5); splash(892, WATER_Y + 52, 30, 1); say('HOOK IT — SPACE!', '#ff8a7a', 99);
  } else if (name === 'catch') {
    Object.assign(st, { mode: 'catch', phase: 2, timeLeft: 18, coins: 512, catches: 14, combo: 4, spotIdx: 2, spot: 'deep', rodAngle: -0.55, rodBend: 0 });
    const sp = byName('Crystal Koi'); seedDex(12); st.dex.add(sp.name);
    st.lastCatch = { sp, kg: 8.42, value: fishValue(sp, 8.42, 3), grade: 'perfect', isNew: true };
  } else if (name === 'log') {
    Object.assign(st, { mode: 'dayend', phase: 2, timeLeft: 0, coins: 386, catches: 8, combo: 0, bestCombo: 7, day: 1, spotIdx: 1, spot: 'reeds' });
    st.gear = { rod: 1, line: 2, bait: 1 }; seedDex(13);
    st.dayLog = [['Yellow Perch', 0.9], ['Largemouth Bass', 3.1], ['Rainbow Trout', 1.8], ['Northern Pike', 5.4],
      ['Walleye', 3.6], ['Common Carp', 4.2], ['Striped Bass', 7.9], ['Golden Koi', 6.3]]
      .map(([n, kg], i) => ({ sp: byName(n), kg, value: fishValue(byName(n), kg, i), grade: 'good', isNew: i > 4 }));
  }
  // pre-advance splash particles so frozen frames show a developed spray
  for (const p of st.particles) { p.x += p.vx * 0.3; p.y += p.vy * 0.3 + 30; p.r *= 1.25; }
  for (const r of st.rings) r.r += 42;
  render();
  window.__shotReady = true;
}
// ---- input ----
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
canvas.addEventListener('pointerdown', e => {
  const p = toGame(e);
  const hit = [...hits].reverse().find(h => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h);
  if (hit && hit.action === 'spot') { setSpot(hit.data); return; }
  if (hit && hit.action === 'mute') { toggleMute(); return; }
  if (hit && hit.action === 'pause') { st.paused = !st.paused; return; }
  if (hit && hit.action === 'buy') { buyGear(hit.data.key, hit.data.ti); return; }
  press();
});
canvas.addEventListener('pointerup', () => release());
canvas.addEventListener('pointerleave', () => release());
function setSpot(i) {
  if (['waiting', 'bite', 'fight', 'casting'].includes(st.mode)) { say('Finish this cast first!', '#ff8a7a', 1.2); return; }
  st.spotIdx = i; st.spot = SPOTS[i].id; say(`${SPOTS[i].label} — ${SPOTS[i].hint}`, '#9fd8f2', 1.8);
}
function buyGear(key, ti) {
  const tier = GEAR[key].tiers[ti];
  if (st.gear[key] >= ti || st.coins < tier.price) { if (st.coins < tier.price) say('Not enough coins yet', '#ff8a7a', 1.2); return; }
  st.coins -= tier.price; st.gear[key] = ti; sfx.buy();
  say(`${tier.name} equipped!`, '#7ed491', 1.6);
}
function toggleMute() { st.muted = !isMuted(); setMuted(st.muted); }
addEventListener('keydown', e => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === ' ' || k === 'enter') { e.preventDefault(); press(); }
  else if (k >= '1' && k <= '4') setSpot(+k - 1);
  else if (k === 'f') st.showDex = !st.showDex;
  else if (k === 'p' || k === 'escape') st.paused = !st.paused;
  else if (k === 'm') toggleMute();
  else if (k === 'r' && st.mode !== 'title') startDay();
});
addEventListener('keyup', e => { if (e.key === ' ') release(); });

const shot = params.get('shot');
if (shot) setupShot(shot);
else {
  let last = performance.now();
  const loop = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    update(dt); render();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  window.__shotReady = true;
}
