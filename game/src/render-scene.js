// Lakeside side scene: phase sky, layered hills, sparkling water, dock and the
// fisher. Everything is drawn from state each frame; spots change the props.
import { PHASES } from './species.js';
export const W = 1280, H = 720, WATER_Y = 452, DOCK_X = 268;

function ridge(ctx, baseY, amp, color, seed) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, baseY);
  for (let x = 0; x <= W; x += 64) {
    const y = baseY - amp * (0.45 + 0.55 * Math.abs(Math.sin(seed + x * 0.0041) * Math.cos(seed * 2 + x * 0.0017)));
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, baseY); ctx.closePath(); ctx.fill();
}
function pine(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 2 * s, y - 14 * s, 4 * s, 14 * s);
  for (let i = 0; i < 3; i++) {
    const w = (26 - i * 6) * s, ty = y - 12 * s - i * 16 * s;
    ctx.beginPath(); ctx.moveTo(x - w / 2, ty); ctx.lineTo(x + w / 2, ty); ctx.lineTo(x, ty - 24 * s); ctx.fill();
  }
}
function reeds(ctx, x0, n, t, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = x0 + i * 17 + Math.sin(i * 7.3) * 5, h = 92 + (i * 41) % 66;
    const sway = Math.sin(t * 1.1 + i * 1.7) * 7;
    ctx.beginPath(); ctx.moveTo(x, WATER_Y + 46);
    ctx.quadraticCurveTo(x + sway * 0.4, WATER_Y + 46 - h * 0.6, x + sway, WATER_Y + 46 - h); ctx.stroke();
    if (i % 3 === 0) { ctx.fillStyle = '#7a5230'; ctx.fillRect(x + sway - 3, WATER_Y + 40 - h, 6, 20); }
  }
}
export function drawScene(ctx, st) {
  const ph = PHASES[st.phase], t = st.time;
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, ph.sky[0]); sky.addColorStop(0.62, ph.sky[1]); sky.addColorStop(1, ph.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, WATER_Y + 2);
  // sun low at dawn/dusk, high at noon
  const sunX = st.phase === 0 ? 1010 : st.phase === 1 ? 700 : 1075;
  const sunY = st.phase === 1 ? 104 : 352;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, ph.sun + 'cc'); glow.addColorStop(1, ph.sun + '00');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = ph.sun; ctx.beginPath(); ctx.arc(sunX, sunY, 40, 0, 7); ctx.fill();
  // clouds + birds
  ctx.fillStyle = st.phase === 1 ? 'rgba(255,255,255,.92)' : 'rgba(255,214,190,.8)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + t * (4 + i)) % (W + 260)) - 130, cy = 62 + (i * 47) % 150, s = 0.8 + (i % 3) * 0.35;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 26]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx * s, cy + dy * s, r * s * 1.5, r * s * 0.62, 0, 0, 7); ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(30,40,70,.75)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const bx = 240 + i * 150 + Math.sin(t * 0.3 + i) * 24, by = 96 + (i * 31) % 80 + Math.sin(t * 2 + i * 2) * 4;
    const flap = Math.sin(t * 7 + i * 1.9) * 6;
    ctx.beginPath(); ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap); ctx.stroke();
  }
  ridge(ctx, WATER_Y, 168, st.phase === 1 ? '#5d8f7d' : '#4a5578', 1.7);
  ridge(ctx, WATER_Y, 104, st.phase === 1 ? '#3f7355' : '#33415f', 4.2);
  for (let i = 0; i < 26; i++) pine(ctx, 30 + i * 51 + (i * 29) % 23, WATER_Y - 2 - (i * 37) % 42, 0.75 + (i % 4) * 0.22,
    st.phase === 1 ? '#2c5c40' : '#24334e');
  // water
  const wat = ctx.createLinearGradient(0, WATER_Y, 0, H);
  wat.addColorStop(0, ph.water[0]); wat.addColorStop(1, ph.water[1]);
  ctx.fillStyle = wat; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  ctx.fillStyle = ph.sun;
  for (let i = 0; i < 90; i++) {
    const gy = WATER_Y + 8 + ((i * 53) % 240), spread = 26 + (gy - WATER_Y) * 0.55;
    const gx = sunX + Math.sin(i * 12.9 + t * 2.2) * spread;
    ctx.globalAlpha = 0.1 + 0.3 * Math.abs(Math.sin(t * 2.6 + i * 2.4));
    ctx.fillRect(gx - 12 - (i % 4) * 6, gy, 24 + (i % 4) * 12, 2.6);
  }
  ctx.globalAlpha = 1;
  // wave strokes
  ctx.strokeStyle = 'rgba(255,255,255,.34)'; ctx.lineWidth = 2;
  for (let i = 0; i < 42; i++) {
    const wx = (i * 173 + Math.sin(t * 0.9 + i) * 16) % W, wy = WATER_Y + 16 + (i * 61) % 238;
    ctx.beginPath(); ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + 16, wy - 4, wx + 34, wy); ctx.stroke();
  }
  // underwater silhouettes drifting by
  ctx.fillStyle = 'rgba(10,30,50,.30)';
  for (let i = 0; i < 7; i++) {
    const fx = ((i * 211 + t * (13 + i * 3)) % (W + 160)) - 80, fy = WATER_Y + 66 + (i * 57) % 168;
    const s = 15 + (i % 3) * 7;
    ctx.beginPath(); ctx.ellipse(fx, fy, s * 1.7, s * 0.62, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(fx - s * 1.6, fy); ctx.lineTo(fx - s * 2.3, fy - s * 0.6);
    ctx.lineTo(fx - s * 2.3, fy + s * 0.6); ctx.fill();
  }
  // spot props
  if (st.spot === 'reeds') { reeds(ctx, 1010, 13, t, '#3d6b3a'); reeds(ctx, 420, 6, t, '#497a42'); }
  if (st.spot === 'rocks') {
    ctx.fillStyle = '#5c6672';
    for (const [rx, ry, rs] of [[1050, 486, 92], [1150, 512, 70], [950, 508, 52], [1208, 470, 58]]) {
      ctx.beginPath(); ctx.moveTo(rx - rs, ry + 40); ctx.lineTo(rx - rs * 0.4, ry - rs * 0.55);
      ctx.lineTo(rx + rs * 0.35, ry - rs * 0.72); ctx.lineTo(rx + rs, ry + 40); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#78838f'; ctx.beginPath(); ctx.moveTo(rx - rs * 0.4, ry - rs * 0.55);
      ctx.lineTo(rx + rs * 0.35, ry - rs * 0.72); ctx.lineTo(rx + rs * 0.5, ry + 6); ctx.lineTo(rx - rs * 0.1, ry); ctx.fill();
      ctx.fillStyle = '#5c6672';
    }
  }
  if (st.spot === 'deep') { // channel buoy + distant boat
    ctx.fillStyle = '#3a2c22'; ctx.fillRect(1024, WATER_Y - 26, 92, 16);
    ctx.beginPath(); ctx.moveTo(1024, WATER_Y - 10); ctx.lineTo(1116, WATER_Y - 10); ctx.lineTo(1096, WATER_Y + 4); ctx.lineTo(1044, WATER_Y + 4); ctx.fill();
    ctx.fillStyle = '#e8e2d2'; ctx.beginPath(); ctx.moveTo(1070, WATER_Y - 92); ctx.lineTo(1070, WATER_Y - 28); ctx.lineTo(1106, WATER_Y - 28); ctx.fill();
    ctx.fillStyle = '#c94f43'; ctx.beginPath(); ctx.arc(880, WATER_Y + 26 + Math.sin(t * 2) * 3, 13, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(868, WATER_Y + 20 + Math.sin(t * 2) * 3, 24, 6);
  }
  // lily pads
  for (const [lx, ly] of [[560, 618], [640, 648], [1180, 636], [760, 676]]) {
    ctx.fillStyle = '#3f7d46'; ctx.beginPath(); ctx.ellipse(lx, ly, 34, 11, 0, 0.35, 6.1); ctx.fill();
  }
  ctx.fillStyle = '#f2a7c3'; ctx.beginPath(); ctx.arc(640, 640, 7, 0, 7); ctx.fill();
  drawDock(ctx, st);
}
function drawDock(ctx, st) {
  const t = st.time;
  // posts + planks
  ctx.fillStyle = '#5d4230';
  for (const px of [36, 150, 252]) ctx.fillRect(px, WATER_Y - 6, 17, 150);
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  for (const px of [36, 150, 252]) ctx.fillRect(px, WATER_Y + 44, 17, 100);
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? '#8a6642' : '#966f47';
    ctx.fillRect(0, WATER_Y - 26 + i * 0, 312, 0); // (kept flat; planks below)
    ctx.fillRect(i * 46 - 4, WATER_Y - 28, 43, 24);
    ctx.fillStyle = 'rgba(60,38,20,.55)';
    ctx.fillRect(i * 46 - 4, WATER_Y - 28, 43, 3);
    ctx.beginPath(); ctx.arc(i * 46 + 8, WATER_Y - 16, 2.4, 0, 7); ctx.arc(i * 46 + 32, WATER_Y - 16, 2.4, 0, 7); ctx.fill();
  }
  // tackle box + bucket with a caught fish tail
  ctx.fillStyle = '#b8452f'; roundRect(ctx, 66, WATER_Y - 66, 74, 40, 6); ctx.fill();
  ctx.fillStyle = '#93351f'; roundRect(ctx, 66, WATER_Y - 66, 74, 13, 6); ctx.fill();
  ctx.strokeStyle = '#5d4230'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(103, WATER_Y - 66, 17, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#7d8a96'; ctx.beginPath();
  ctx.moveTo(176, WATER_Y - 62); ctx.lineTo(222, WATER_Y - 62); ctx.lineTo(215, WATER_Y - 26); ctx.lineTo(183, WATER_Y - 26); ctx.fill();
  ctx.fillStyle = '#a9b6c1'; ctx.fillRect(174, WATER_Y - 66, 50, 7);
  if (st.catches > 0) { // fish tail sticking out of the bucket
    ctx.fillStyle = '#7fae8e'; const wag = Math.sin(t * 6) * 5;
    ctx.beginPath(); ctx.moveTo(199, WATER_Y - 62); ctx.lineTo(186 + wag, WATER_Y - 92);
    ctx.lineTo(199, WATER_Y - 82); ctx.lineTo(212 + wag, WATER_Y - 92); ctx.fill();
  }
  drawFisher(ctx, st);
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
// Fisher with rod; returns rod tip position. Rod bends with st.rodBend (0..1).
export function drawFisher(ctx, st) {
  const bx = 238, by = WATER_Y - 28, t = st.time;
  const lean = st.mode === 'fight' ? 0.14 + Math.sin(t * 9) * 0.02 : st.mode === 'charging' ? -0.1 : 0.03;
  ctx.save(); ctx.translate(bx, by); ctx.rotate(lean);
  // legs + boots
  ctx.strokeStyle = '#37506b'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -74); ctx.lineTo(-16, -8); ctx.moveTo(8, -74); ctx.lineTo(24, -8); ctx.stroke();
  ctx.fillStyle = '#3a2c22'; ctx.fillRect(-32, -12, 30, 11); ctx.fillRect(10, -12, 32, 11);
  // torso: vest over shirt
  ctx.fillStyle = '#d97742'; roundRect(ctx, -24, -142, 50, 76, 14); ctx.fill();
  ctx.fillStyle = '#7d8c4a'; roundRect(ctx, -24, -142, 50, 76, 14); ctx.fill();
  ctx.fillStyle = '#d97742'; ctx.fillRect(-4, -142, 12, 76);
  ctx.fillStyle = '#66763c'; ctx.fillRect(-21, -104, 15, 17); ctx.fillRect(10, -104, 15, 17);
  // head + hat
  ctx.fillStyle = '#e8b08a'; ctx.beginPath(); ctx.arc(4, -162, 21, 0, 7); ctx.fill();
  ctx.fillStyle = '#5d4230'; ctx.beginPath(); ctx.arc(9, -150, 13, 0.15, Math.PI - 0.4); ctx.fill(); // beard
  ctx.fillStyle = '#c9a24e'; ctx.beginPath(); ctx.ellipse(4, -178, 34, 9, -0.06, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -180, 20, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#8a6d2f'; ctx.fillRect(-16, -184, 40, 7);
  ctx.fillStyle = '#14202e'; ctx.beginPath(); ctx.arc(17, -164, 2.8, 0, 7); ctx.fill();
  // arms to rod grip
  const grip = { x: 44, y: -118 };
  ctx.strokeStyle = '#d97742'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(16, -132); ctx.quadraticCurveTo(36, -112, grip.x, grip.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -128); ctx.quadraticCurveTo(24, -102, grip.x - 12, grip.y + 8); ctx.stroke();
  ctx.fillStyle = '#e8b08a'; ctx.beginPath(); ctx.arc(grip.x, grip.y, 8, 0, 7); ctx.fill();
  // rod: quadratic curve, tip pulled down by bend
  const ang = st.rodAngle, len = 252;
  const tipX = grip.x + Math.cos(ang) * len, tipY = grip.y + Math.sin(ang) * len + st.rodBend * 74;
  const midX = grip.x + Math.cos(ang) * len * 0.55, midY = grip.y + Math.sin(ang) * len * 0.55 + st.rodBend * 20;
  ctx.strokeStyle = '#4a3524'; ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.moveTo(grip.x - 26, grip.y + 12); ctx.lineTo(grip.x, grip.y); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(grip.x, grip.y);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
  // reel
  ctx.fillStyle = '#2e3a46'; ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 14, 10, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c9d6e2'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 14, 6, t * (st.reeling ? 14 : 0), t * (st.reeling ? 14 : 0) + 4); ctx.stroke();
  ctx.restore();
  // tip in world coords (lean is small; good enough for the line anchor)
  return { x: bx + grip.x + Math.cos(st.rodAngle) * 252, y: by + grip.y + Math.sin(st.rodAngle) * 252 + st.rodBend * 74 };
}
