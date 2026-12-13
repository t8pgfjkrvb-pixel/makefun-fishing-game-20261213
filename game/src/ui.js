// HUD, panels, catch card, day-end log + tackle shop, and the species dex.
// Clickable regions are pushed into `hits` each frame for main.js input.
import { SPECIES, SPOTS, PHASES, GEAR, RARITY, comboMultiplier } from './species.js';
import { drawFish, fishSize } from './render-fish.js';
import { roundRect, W, H } from './render-scene.js';

const INK = '#f4f8fb', DIM = '#b9cbdd', GOLD = '#ffd54f', PANEL = 'rgba(13,28,44,.88)';
function panel(ctx, x, y, w, h, r = 16) {
  ctx.fillStyle = PANEL; roundRect(ctx, x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(255,213,79,.55)'; ctx.lineWidth = 2; ctx.stroke();
}
function text(ctx, s, x, y, size, color = INK, align = 'left', weight = 700) {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function coinIcon(ctx, x, y, r = 10) {
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c79a1e'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, '$', x, y + 1, r * 1.25, '#8a6d10', 'center', 900);
}
export function drawHUD(ctx, st, hits) {
  panel(ctx, 14, 12, 1252, 58, 14);
  text(ctx, 'REEL LEGENDS', 32, 34, 23, GOLD, 'left', 900);
  text(ctx, `Day ${st.day}`, 32, 58, 15, DIM);
  coinIcon(ctx, 252, 41, 11); text(ctx, `${st.coins}`, 270, 42, 24, INK, 'left', 900);
  text(ctx, `Fish  ${st.catches}`, 392, 42, 21);
  const mult = comboMultiplier(st.combo);
  text(ctx, st.combo > 1 ? `COMBO x${mult.toFixed(1)}  (${st.combo} streak)` : 'Combo x1.0',
    540, 42, 21, st.combo > 1 ? '#ff9e5e' : DIM, 'left', 900);
  const mm = Math.floor(Math.max(0, st.timeLeft) / 60), ss = String(Math.floor(Math.max(0, st.timeLeft) % 60)).padStart(2, '0');
  text(ctx, `${mm}:${ss}`, 872, 34, 26, st.timeLeft < 15 ? '#ff8a7a' : INK, 'center', 900);
  text(ctx, PHASES[st.phase].label, 872, 58, 15, DIM, 'center');
  text(ctx, SPOTS[st.spotIdx].label, 1010, 42, 20, '#9fd8f2', 'center', 900);
  for (const [x, label, action] of [[1128, st.muted ? 'SOUND OFF' : 'SOUND ON', 'mute'], [1216, 'II', 'pause']]) {
    ctx.fillStyle = 'rgba(255,255,255,.1)'; roundRect(ctx, x - 38, 22, 76, 38, 9); ctx.fill();
    text(ctx, label, x, 42, 14, INK, 'center', 900);
    hits.push({ x: x - 38, y: 22, w: 76, h: 38, action });
  }
  // day progress bar with phase ticks
  ctx.fillStyle = 'rgba(255,255,255,.16)'; roundRect(ctx, 806, 66, 132, 5, 3); ctx.fill();
  ctx.fillStyle = GOLD; roundRect(ctx, 806, 66, 132 * (1 - st.timeLeft / 90), 5, 3); ctx.fill();
  // spot chips (keys 1-4)
  SPOTS.forEach((sp, i) => {
    const x = 16 + i * 158, y = H - 52, on = i === st.spotIdx;
    ctx.fillStyle = on ? 'rgba(255,213,79,.92)' : 'rgba(13,28,44,.82)';
    roundRect(ctx, x, y, 148, 40, 10); ctx.fill();
    text(ctx, `${i + 1}  ${sp.label}`, x + 74, y + 21, 16, on ? '#243447' : INK, 'center', 900);
    hits.push({ x, y, w: 148, h: 40, action: 'spot', data: i });
  });
  // big context action button (touch friendly)
  const label = { idle: 'HOLD TO CAST', charging: 'RELEASE!', waiting: 'WAIT…', bite: 'HOOK IT!',
    fight: st.reeling ? 'REELING…' : 'HOLD TO REEL', catch: 'NICE!  ▶', title: 'START FISHING',
    dayend: 'NEXT DAY  ▶', casting: 'CASTING…' }[st.mode] || 'FISH';
  const bx = W - 268, by = H - 108;
  ctx.fillStyle = st.mode === 'bite' ? '#e04f3f' : '#2e9e6b';
  roundRect(ctx, bx, by, 248, 64, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, label, bx + 124, by + 33, 23, '#ffffff', 'center', 900);
  hits.push({ x: bx, y: by, w: 248, h: 64, action: 'action' });
  text(ctx, 'SPACE / mouse / touch · 1-4 spot · F dex · P pause · M sound', W - 144, H - 24, 14, 'rgba(255,255,255,.85)', 'center');
}
export function drawPowerBar(ctx, st) {
  const x = 420, y = 118, w = 440, h = 30;
  panel(ctx, x - 16, y - 34, w + 32, 84, 14);
  text(ctx, 'CAST POWER — farther = rarer fish', x + w / 2, y - 16, 16, DIM, 'center', 900);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#4fc3f7'); grad.addColorStop(0.6, '#ffd54f'); grad.addColorStop(1, '#e04f3f');
  ctx.fillStyle = 'rgba(255,255,255,.15)'; roundRect(ctx, x, y, w, h, 9); ctx.fill();
  ctx.fillStyle = grad; roundRect(ctx, x, y, Math.max(12, w * st.power / 100), h, 9); ctx.fill();
  for (const [fx, lab] of [[0.05, 'NEAR'], [0.45, 'MID'], [0.82, 'FAR · RARE']])
    text(ctx, lab, x + w * fx, y + h + 14, 13, DIM, 'center', 900);
}
export function drawTensionBar(ctx, st) {
  const x = 340, y = 126, w = 600, h = 34, f = st.fight;
  panel(ctx, x - 18, y - 38, w + 36, 120, 14);
  if (f.surge > 0.72) text(ctx, 'IT\'S RUNNING — ease off!', x + w / 2, y - 18, 19, '#ff9e5e', 'center', 900);
  else text(ctx, 'TENSION — hold to reel, ease off when it surges!', x + w / 2, y - 18, 17, DIM, 'center', 900);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#4fc3f7'); grad.addColorStop(0.55, '#7ed491'); grad.addColorStop(0.8, '#ffd54f'); grad.addColorStop(1, '#e04f3f');
  ctx.fillStyle = 'rgba(255,255,255,.15)'; roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.save(); roundRect(ctx, x, y, w * Math.min(1, f.tension / 100), h, 10); ctx.clip();
  ctx.fillStyle = grad; ctx.fillRect(x, y, w, h); ctx.restore();
  ctx.fillStyle = '#fff'; ctx.fillRect(x + w * 0.92, y - 4, 3, h + 8);
  text(ctx, 'SNAP!', x + w * 0.965, y + h / 2, 14, '#ff8a7a', 'center', 900);
  // fish distance track
  const dy = y + h + 22;
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, dy); ctx.lineTo(x + w, dy); ctx.stroke();
  text(ctx, 'DOCK', x, dy + 16, 12, DIM, 'left', 900);
  text(ctx, 'FISH DISTANCE', x + w, dy + 16, 12, DIM, 'right', 900);
  drawFish(ctx, f.sp, x + 30 + (w - 60) * f.dist, dy, 62, -1, st.time * 6);
  if (f.slack > 0.6) text(ctx, '⚠ TOO SLACK — it will escape!', x + w / 2, dy + 16, 15, '#ff8a7a', 'center', 900);
}
export function drawPrompt(ctx, st) {
  if (!st.prompt) return;
  const py = st.mode === 'fight' ? 224 : 150; // clear of the tension panel
  ctx.font = '900 34px "Trebuchet MS", Verdana, sans-serif';
  const w = ctx.measureText(st.prompt).width + 56;
  panel(ctx, W / 2 - w / 2, py, w, 56, 28);
  text(ctx, st.prompt, W / 2, py + 29, 34, st.promptColor || GOLD, 'center', 900);
}
export function drawCatchCard(ctx, st) {
  const c = st.lastCatch; if (!c) return;
  const x = 330, y = 104, w = 620, h = 428;
  panel(ctx, x, y, w, h, 20);
  const rc = RARITY[c.sp.rarity].color;
  text(ctx, c.grade === 'perfect' ? 'PERFECT HOOK!' : 'YOU CAUGHT', W / 2, y + 40, 20, DIM, 'center', 900);
  text(ctx, c.sp.name, W / 2, y + 82, 44, rc, 'center', 900);
  text(ctx, `${RARITY[c.sp.rarity].label}  ·  ${c.kg.toFixed(2)} kg`, W / 2, y + 122, 22, INK, 'center');
  // sunburst behind the fish
  ctx.save(); ctx.translate(W / 2, y + 232);
  ctx.fillStyle = 'rgba(255,213,79,.14)';
  for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.lineTo(215, -26); ctx.lineTo(215, 26); ctx.fill(); }
  ctx.restore();
  drawFish(ctx, c.sp, W / 2, y + 232, Math.min(400, fishSize(c.sp, c.kg, 1.9)), 1, st.time * 3);
  coinIcon(ctx, W / 2 - 92, y + 348, 14);
  text(ctx, `+${c.value} coins`, W / 2 - 68, y + 349, 28, GOLD, 'left', 900);
  if (st.combo > 1) text(ctx, `combo x${comboMultiplier(st.combo).toFixed(1)}`, W / 2 + 128, y + 349, 20, '#ff9e5e', 'left', 900);
  text(ctx, c.isNew ? '★ NEW SPECIES for your dex!' : `Dex ${st.dex.size}/18 · press SPACE to cast again`, W / 2, y + 392, 18,
    c.isNew ? '#7ed491' : DIM, 'center', 900);
  drawDexStrip(ctx, st, 196, 556, 888);
}
export function drawDexStrip(ctx, st, x, y, w) {
  panel(ctx, x - 12, y - 30, w + 24, 92, 14);
  text(ctx, `SPECIES DEX  ${st.dex.size}/18`, x, y - 12, 15, DIM, 'left', 900);
  SPECIES.forEach((sp, i) => {
    const cx = x + 26 + i * (w - 40) / 17;
    drawFish(ctx, sp, cx, y + 26, 46, 1, 0, 1, !st.dex.has(sp.name));
  });
}
export function drawDex(ctx, st) {
  panel(ctx, 150, 92, 980, 536, 20);
  text(ctx, `SPECIES DEX — ${st.dex.size} of 18 discovered`, W / 2, 132, 30, GOLD, 'center', 900);
  SPECIES.forEach((sp, i) => {
    const col = i % 6, row = Math.floor(i / 6), x = 196 + col * 156, y = 196 + row * 142;
    const known = st.dex.has(sp.name);
    ctx.fillStyle = 'rgba(255,255,255,.06)'; roundRect(ctx, x - 70, y - 52, 140, 126, 12); ctx.fill();
    drawFish(ctx, sp, x, y - 6, 104, 1, 0, 1, !known);
    text(ctx, known ? sp.name : '???', x, y + 40, 15, known ? RARITY[sp.rarity].color : DIM, 'center', 900);
    text(ctx, known ? `${sp.kgMin}–${sp.kgMax} kg` : RARITY[sp.rarity].label, x, y + 60, 13, DIM, 'center');
  });
  text(ctx, 'F or SPACE to close · far casts, dusk and good bait find the legends', W / 2, 600, 16, DIM, 'center');
}
export function drawDayEnd(ctx, st, hits) {
  panel(ctx, 92, 84, 1096, 552, 20);
  text(ctx, `DAY ${st.day} — CATCH LOG & TACKLE SHOP`, W / 2, 124, 32, GOLD, 'center', 900);
  // left: log
  const lx = 132, ly = 162;
  text(ctx, 'Today\'s catch', lx, ly, 20, '#9fd8f2', 'left', 900);
  const rows = st.dayLog.slice(-8);
  if (!rows.length) text(ctx, 'Nothing landed today. The fish win this round.', lx, ly + 40, 17, DIM);
  rows.forEach((c, i) => {
    const y = ly + 38 + i * 34;
    drawFish(ctx, c.sp, lx + 34, y, 58, 1, 0);
    text(ctx, c.sp.name, lx + 78, y, 17, RARITY[c.sp.rarity].color);
    text(ctx, `${c.kg.toFixed(2)} kg`, lx + 300, y, 16, DIM, 'right');
    coinIcon(ctx, lx + 330, y, 9); text(ctx, `${c.value}`, lx + 346, y, 17, GOLD, 'left', 900);
  });
  const totalKg = st.dayLog.reduce((a, c) => a + c.kg, 0);
  const totalCoins = st.dayLog.reduce((a, c) => a + c.value, 0);
  const best = st.dayLog.reduce((a, c) => (!a || c.value > a.value ? c : a), null);
  const sy = ly + 38 + Math.max(rows.length, 1) * 34 + 16;
  text(ctx, `Landed ${st.dayLog.length} fish · ${totalKg.toFixed(1)} kg · earned ${totalCoins} coins`, lx, sy, 18, INK, 'left', 900);
  if (best) text(ctx, `Best: ${best.sp.name} (${best.kg.toFixed(2)} kg, ${best.value} coins)`, lx, sy + 30, 17, DIM);
  text(ctx, `Dex ${st.dex.size}/18 · best combo x${comboMultiplier(st.bestCombo).toFixed(1)}`, lx, sy + 60, 17, DIM);
  // right: shop
  const gx = 700;
  text(ctx, 'Tackle shop — click to buy', gx, ly, 20, '#9fd8f2', 'left', 900);
  coinIcon(ctx, gx + 372, ly, 11); text(ctx, `${st.coins}`, gx + 390, ly + 1, 22, GOLD, 'left', 900);
  Object.entries(GEAR).forEach(([key, gear], gi) => {
    const y = ly + 44 + gi * 118;
    text(ctx, gear.label.toUpperCase(), gx, y, 15, DIM, 'left', 900);
    gear.tiers.forEach((tier, ti) => {
      const x = gx + ti * 148, owned = st.gear[key] >= ti, equipped = st.gear[key] === ti;
      const afford = st.coins >= tier.price;
      ctx.fillStyle = equipped ? 'rgba(255,213,79,.9)' : owned ? 'rgba(126,212,145,.25)' : afford ? 'rgba(255,255,255,.1)' : 'rgba(255,255,255,.04)';
      roundRect(ctx, x, y + 14, 138, 78, 12); ctx.fill();
      const tc = equipped ? '#243447' : INK;
      text(ctx, tier.name, x + 69, y + 36, 15, tc, 'center', 900);
      const stat = key === 'rod' ? `cast x${tier.power}` : key === 'line' ? `grip x${tier.grip}` : `lure x${tier.lure}`;
      text(ctx, stat, x + 69, y + 58, 14, equipped ? '#4a5a6b' : DIM, 'center');
      text(ctx, equipped ? 'EQUIPPED' : owned ? 'OWNED' : `${tier.price} coins`, x + 69, y + 79, 14,
        equipped ? '#243447' : afford ? GOLD : '#ff8a7a', 'center', 900);
      if (!owned) hits.push({ x, y: y + 14, w: 138, h: 78, action: 'buy', data: { key, ti } });
    });
  });
  text(ctx, 'Rod = cast distance · Line = tension control · Bait = rarer bites', gx, ly + 44 + 3 * 118 + 2, 14, DIM);
}
export function drawTitle(ctx, st) {
  panel(ctx, 300, 96, 680, 470, 22);
  text(ctx, 'REEL LEGENDS', W / 2, 158, 56, GOLD, 'center', 900);
  text(ctx, '18 species · 4 spots · dawn to dusk in 90 seconds', W / 2, 202, 19, '#9fd8f2', 'center', 900);
  const lines = [
    'HOLD space / mouse / touch to charge your cast, release to throw.',
    'Farther casts reach rarer fish. Watch the bobber…',
    'When it plunges — HOOK IT fast for a PERFECT hook!',
    'Hold to reel, ease off when the fish surges or the line SNAPS.',
    'Chain catches for combo coins. Spend them in the tackle shop.',
    'Keys: 1-4 fishing spot · F dex · P pause · R restart · M sound',
  ];
  lines.forEach((s, i) => text(ctx, s, W / 2, 248 + i * 34, 18, INK, 'center'));
  // legend preview row
  SPECIES.filter(s => s.rarity === 'legendary' || s.rarity === 'epic').slice(0, 4)
    .forEach((sp, i) => drawFish(ctx, sp, 452 + i * 128, 472, 104, 1, st.time * 2 + i));
  text(ctx, 'the legends are out there…', W / 2, 516, 15, DIM, 'center');
}
export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(8,16,28,.55)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, 440, 280, 400, 150, 18);
  text(ctx, 'PAUSED', W / 2, 332, 40, GOLD, 'center', 900);
  text(ctx, 'P to resume · R to restart the day', W / 2, 382, 17, DIM, 'center');
}
