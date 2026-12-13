// Hand-drawn Canvas fish: each species gets its body shape, colours and pattern
// from species.js, so a pike never looks like a koi. Fish faces +x; flip with dir.
const SHAPES = { // length/height ratio and belly fullness per body plan
  deep: { ratio: 1.7, full: 1.0 }, slim: { ratio: 2.9, full: 0.72 },
  round: { ratio: 2.0, full: 1.05 }, long: { ratio: 4.2, full: 0.55 },
};
export function fishSize(sp, kg, scale = 1) {
  const t = (kg - sp.kgMin) / Math.max(0.01, sp.kgMax - sp.kgMin);
  return (64 + t * 120 + Math.min(60, kg * 2.2)) * scale;
}
export function drawFish(ctx, sp, x, y, len, dir = 1, wiggle = 0, alpha = 1, silhouette = false) {
  const s = SHAPES[sp.shape], h = len / s.ratio;
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.globalAlpha = alpha;
  ctx.rotate(Math.sin(wiggle) * 0.06);
  const body = silhouette ? '#3d5a7a' : sp.body, belly = silhouette ? '#3d5a7a' : sp.belly,
        fin = silhouette ? '#2e4763' : sp.fin;
  const tailSwing = Math.sin(wiggle * 2.2) * h * 0.16;
  // tail fin (forked)
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.56, -h * 0.42 + tailSwing, -len * 0.6, -h * 0.52 + tailSwing);
  ctx.quadraticCurveTo(-len * 0.52, tailSwing * 0.4, -len * 0.6, h * 0.52 + tailSwing);
  ctx.quadraticCurveTo(-len * 0.54, h * 0.4 + tailSwing, -len * 0.42, 0);
  ctx.fill();
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -h * 0.78, len * 0.24, -h * 0.4);
  ctx.quadraticCurveTo(len * 0.02, -h * 0.34, -len * 0.18, -h * 0.42);
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, body); grad.addColorStop(0.62, body); grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.bezierCurveTo(len * 0.34, -h * 0.52 * s.full, -len * 0.1, -h * 0.5, -len * 0.44, -h * 0.12);
  ctx.bezierCurveTo(-len * 0.48, 0, -len * 0.48, 0, -len * 0.44, h * 0.12);
  ctx.bezierCurveTo(-len * 0.1, h * 0.52 * s.full, len * 0.34, h * 0.5, len * 0.5, 0);
  ctx.fill();
  // pattern, clipped to the body
  if (!silhouette) {
    ctx.save(); ctx.clip();
    ctx.fillStyle = fin; ctx.globalAlpha = alpha * 0.55;
    if (sp.pattern === 'stripes') for (let i = 0; i < 5; i++)
      ctx.fillRect(-len * 0.34 + i * len * 0.15, -h * 0.55, len * 0.045, h * 1.1);
    if (sp.pattern === 'bands') for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.ellipse(-len * 0.36 + i * len * 0.14, (i % 2 ? -1 : 1) * h * 0.1, len * 0.05, h * 0.34, 0.3, 0, 7); ctx.fill();
    }
    if (sp.pattern === 'spots') for (let i = 0; i < 26; i++) {
      const px = -len * 0.4 + ((i * 37) % 80) / 100 * len, py = -h * 0.38 + ((i * 53) % 70) / 100 * h;
      ctx.beginPath(); ctx.arc(px, py, Math.max(1.6, len * 0.016), 0, 7); ctx.fill();
    }
    if (sp.pattern === 'scales') {
      ctx.strokeStyle = fin; ctx.lineWidth = Math.max(1, len * 0.008); ctx.globalAlpha = alpha * 0.4;
      for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) {
        ctx.beginPath(); ctx.arc(-len * 0.34 + i * len * 0.11 + (r % 2) * len * 0.05,
          -h * 0.3 + r * h * 0.2, len * 0.055, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
    }
    // gill curve + lateral shine
    ctx.globalAlpha = alpha * 0.5; ctx.strokeStyle = fin; ctx.lineWidth = Math.max(1.2, len * 0.012);
    ctx.beginPath(); ctx.arc(len * 0.3, 0, h * 0.42, -1.1, 1.1); ctx.stroke();
    ctx.globalAlpha = alpha * 0.35; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(len * 0.02, -h * 0.24, len * 0.3, h * 0.1, -0.06, 0, 7); ctx.fill();
    ctx.restore();
  }
  // pectoral fin
  ctx.fillStyle = fin; ctx.globalAlpha = alpha * 0.9;
  ctx.beginPath();
  ctx.moveTo(len * 0.22, h * 0.14);
  ctx.quadraticCurveTo(len * 0.05, h * 0.52, -len * 0.04, h * 0.3);
  ctx.quadraticCurveTo(len * 0.08, h * 0.16, len * 0.22, h * 0.14);
  ctx.fill();
  // whiskers for catfish / sturgeon, koi barbels
  if (/Catfish|Sturgeon|Mossback|Koi/.test(sp.name) && !silhouette) {
    ctx.strokeStyle = fin; ctx.lineWidth = Math.max(1.2, len * 0.01); ctx.globalAlpha = alpha;
    for (const sgn of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(len * 0.46, sgn * h * 0.1);
      ctx.quadraticCurveTo(len * 0.58, sgn * h * 0.24, len * 0.64, sgn * h * 0.42); ctx.stroke();
    }
  }
  // eye + mouth
  ctx.globalAlpha = alpha;
  ctx.fillStyle = silhouette ? '#0f1c2b' : '#ffffff';
  ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.14, Math.max(2.4, len * 0.032), 0, 7); ctx.fill();
  ctx.fillStyle = '#14202e';
  ctx.beginPath(); ctx.arc(len * 0.375, -h * 0.14, Math.max(1.4, len * 0.018), 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(20,32,46,.65)'; ctx.lineWidth = Math.max(1.2, len * 0.01);
  ctx.beginPath(); ctx.arc(len * 0.47, h * 0.05, len * 0.045, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}
