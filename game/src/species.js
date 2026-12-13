// Reel Legends — data tables and pure game logic (no DOM, unit-testable in Node).
// 18 species x 4 spots x 3 day phases; rarity, weight, value and fight strength
// all derive from these tables so the dex, shop and scoring never disagree.

export const DAY_SECONDS = 90;
export const PHASES = [
  { id: 'dawn', label: 'Dawn', sky: ['#2e4a7a', '#e8906f', '#ffd9a0'], sun: '#ffb37a', water: ['#3d6b8f', '#1d3d5c'] },
  { id: 'noon', label: 'Midday', sky: ['#3a90d8', '#8fd0f2', '#dff4ff'], sun: '#fff3b0', water: ['#2e8fb8', '#14507a'] },
  { id: 'dusk', label: 'Dusk', sky: ['#33255e', '#b04a6e', '#ff9e5e'], sun: '#ff8c52', water: ['#4a4a86', '#1c2447'] },
];
export const SPOTS = [
  { id: 'dock', label: 'Old Dock', hint: 'Steady commons, close casts', bias: { common: 1.5, rare: 0.8, epic: 0.4, legendary: 0.2 } },
  { id: 'reeds', label: 'Reed Bay', hint: 'Pike and bass hide in the reeds', bias: { common: 1.1, rare: 1.3, epic: 0.8, legendary: 0.4 } },
  { id: 'deep', label: 'Deep Channel', hint: 'Far casts reach the big ones', bias: { common: 0.7, rare: 1.2, epic: 1.5, legendary: 1.0 } },
  { id: 'rocks', label: 'Rocky Point', hint: 'Char and trout love cold rock', bias: { common: 0.9, rare: 1.4, epic: 1.0, legendary: 0.7 } },
];
export const RARITY = {
  common: { label: 'Common', color: '#b8c7d9', base: 100 },
  rare: { label: 'Rare', color: '#4fc3f7', base: 42 },
  epic: { label: 'Epic', color: '#c792ff', base: 11 },
  legendary: { label: 'Legendary', color: '#ffd54f', base: 2.4 },
};
// shape: deep | slim | round | long ; pattern: stripes | spots | bands | plain | scales
// spots/phases: habitat weights (missing = 0.35 background chance)
const F = (name, rarity, kg, coins, strength, body, belly, fin, shape, pattern, spots, phases) =>
  ({ name, rarity, kgMin: kg[0], kgMax: kg[1], coins, strength, body, belly, fin, shape, pattern, spots, phases });
export const SPECIES = [
  F('Silver Dace', 'common', [0.1, 0.5], 4, 0.35, '#c9d6e2', '#f2f7fb', '#8fa9bd', 'slim', 'plain', { dock: 3, reeds: 2 }, { dawn: 2, noon: 2, dusk: 1 }),
  F('Bluegill', 'common', [0.2, 0.8], 6, 0.45, '#4a7fa5', '#e8d28a', '#2e5a7a', 'deep', 'bands', { dock: 3, reeds: 3 }, { noon: 3, dawn: 1 }),
  F('Yellow Perch', 'common', [0.3, 1.2], 8, 0.5, '#d9b23c', '#f6e7b8', '#b06a28', 'slim', 'stripes', { dock: 2, reeds: 3, rocks: 2 }, { dawn: 2, noon: 2 }),
  F('Common Carp', 'common', [1.0, 6.0], 12, 0.8, '#a98a4e', '#e3d3a8', '#7d6434', 'round', 'scales', { dock: 3, reeds: 2 }, { dusk: 3, noon: 1 }),
  F('Channel Catfish', 'common', [1.5, 8.0], 16, 0.95, '#5d6d7e', '#c8d2da', '#43525f', 'long', 'spots', { deep: 3, dock: 2 }, { dusk: 3, dawn: 2 }),
  F('Rainbow Trout', 'common', [0.4, 2.5], 14, 0.75, '#7fae8e', '#f3d9d2', '#c96f7d', 'slim', 'spots', { rocks: 3, reeds: 2 }, { dawn: 3, dusk: 2 }),
  F('Largemouth Bass', 'common', [0.8, 4.5], 18, 0.9, '#5e8c4a', '#e6ecc8', '#3f6630', 'deep', 'stripes', { reeds: 3, dock: 2 }, { dawn: 2, dusk: 3 }),
  F('Northern Pike', 'common', [1.2, 7.0], 22, 1.05, '#6b8f5a', '#dfe8c2', '#4a6b3c', 'long', 'spots', { reeds: 3, deep: 2 }, { noon: 2, dusk: 2 }),
  F('Walleye', 'rare', [1.0, 5.0], 34, 1.0, '#b8a05a', '#efe3bc', '#8a743c', 'slim', 'spots', { deep: 3, rocks: 2 }, { dusk: 3, dawn: 2 }),
  F('Brown Trout', 'rare', [0.6, 4.0], 38, 1.05, '#9a7b4f', '#ecd9ae', '#6e5636', 'slim', 'spots', { rocks: 3 }, { dawn: 3, dusk: 2 }),
  F('Striped Bass', 'rare', [2.0, 10.0], 48, 1.25, '#aebfc9', '#f4f8fa', '#71868f', 'slim', 'stripes', { deep: 3, dock: 1 }, { dawn: 2, dusk: 3 }),
  F('Arctic Char', 'rare', [0.8, 4.5], 52, 1.1, '#5a7d8c', '#f0a58a', '#c95f43', 'slim', 'spots', { rocks: 3, deep: 2 }, { dawn: 3, noon: 1 }),
  F('Tiger Trout', 'rare', [0.5, 3.0], 58, 1.15, '#c2a15c', '#f2e2b8', '#8f6f35', 'slim', 'bands', { rocks: 2, reeds: 2 }, { dusk: 3, dawn: 1 }),
  F('Golden Koi', 'epic', [2.0, 9.0], 140, 1.35, '#f2a93b', '#ffe3ae', '#d97e1e', 'round', 'scales', { reeds: 2, dock: 1 }, { dawn: 3, dusk: 2 }),
  F('Muskellunge', 'epic', [4.0, 16.0], 170, 1.6, '#7d8f66', '#e4eac8', '#57683f', 'long', 'bands', { deep: 2, reeds: 2 }, { noon: 2, dusk: 3 }),
  F('Albino Sturgeon', 'epic', [6.0, 25.0], 210, 1.7, '#e8e2d4', '#faf6ea', '#c9bda2', 'long', 'plain', { deep: 3 }, { dusk: 3, dawn: 1 }),
  F('Crystal Koi', 'legendary', [3.0, 11.0], 420, 1.8, '#bfeaf2', '#ffffff', '#7fc9dd', 'round', 'scales', { reeds: 1, rocks: 1 }, { dawn: 3 }),
  F('Old Mossback', 'legendary', [12.0, 40.0], 650, 2.1, '#4f6b52', '#c9d6ae', '#35493a', 'long', 'spots', { deep: 2 }, { dusk: 3 }),
];
export const GEAR = {
  rod: { label: 'Rod', tiers: [
    { name: 'Bamboo Rod', price: 0, power: 1.0 }, { name: 'Carbon Rod', price: 90, power: 1.18 },
    { name: 'Pro Cast Rod', price: 220, power: 1.38 } ] },
  line: { label: 'Line', tiers: [
    { name: 'Nylon Line', price: 0, grip: 1.0 }, { name: 'Braided Line', price: 80, grip: 1.3 },
    { name: 'Titan Line', price: 200, grip: 1.65 } ] },
  bait: { label: 'Bait', tiers: [
    { name: 'Worms', price: 0, lure: 1.0 }, { name: 'Shiny Lure', price: 70, lure: 1.7 },
    { name: 'Legend Bait', price: 190, lure: 2.8 } ] },
};

export function dayPhase(timeLeft) {
  const elapsed = DAY_SECONDS - timeLeft;
  return elapsed < DAY_SECONDS / 3 ? 0 : elapsed < (2 * DAY_SECONDS) / 3 ? 1 : 2;
}
export function comboMultiplier(combo) { return Math.min(2, 1 + combo * 0.1); }
export function hookGrade(reactionSec) {
  if (reactionSec < 0) return 'early';
  if (reactionSec <= 0.28) return 'perfect';
  if (reactionSec <= 0.62) return 'good';
  if (reactionSec <= 0.95) return 'late';
  return 'missed';
}
export function rollWeight(rng, sp) {
  const t = Math.pow(rng(), 1.6); // big fish are rarer than small ones
  return +(sp.kgMin + (sp.kgMax - sp.kgMin) * t).toFixed(2);
}
export function fishValue(sp, kg, combo) {
  const sizeBonus = 0.7 + 0.6 * ((kg - sp.kgMin) / Math.max(0.01, sp.kgMax - sp.kgMin));
  return Math.max(1, Math.round(sp.coins * sizeBonus * comboMultiplier(combo)));
}
// Weighted pick: rarity base x spot bias x habitat x phase x cast distance x bait.
export function speciesWeights(spotId, phaseIdx, dist01, baitTier) {
  const spot = SPOTS.find(s => s.id === spotId) || SPOTS[0];
  const phase = PHASES[phaseIdx].id;
  const lure = GEAR.bait.tiers[baitTier].lure;
  return SPECIES.map(sp => {
    let w = RARITY[sp.rarity].base * spot.bias[sp.rarity];
    w *= Math.sqrt(sp.spots[spotId] ?? 0.55); // habitat favours, never forbids
    w *= Math.sqrt(sp.phases[phase] ?? 0.6);
    if (sp.rarity === 'epic' || sp.rarity === 'legendary') w *= (0.35 + dist01 * 1.5) * lure;
    if (sp.rarity === 'rare') w *= (0.6 + dist01) * Math.sqrt(lure);
    return w;
  });
}
export function pickSpecies(rng, spotId, phaseIdx, dist01, baitTier) {
  const weights = speciesWeights(spotId, phaseIdx, dist01, baitTier);
  let total = weights.reduce((a, b) => a + b, 0), roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) { roll -= weights[i]; if (roll <= 0) return SPECIES[i]; }
  return SPECIES[SPECIES.length - 1];
}
// One fight tick. holding=reel held; surge 0..1 fish burst; returns new {tension, dist, slack}.
export function tensionStep(f, dt, holding, strength, grip) {
  let { tension, dist, slack } = f;
  if (holding) {
    tension += dt * (26 + 46 * f.surge) * strength / grip;
    if (tension < 92) dist -= dt * 0.16 / (0.7 + strength * 0.45);
    slack = Math.max(0, slack - dt * 2);
  } else {
    tension -= dt * 55;
    dist += dt * 0.035 * f.surge * strength; // a running fish takes line back
    slack += tension < 12 ? dt : -dt * 2;
  }
  return { tension: Math.max(0, Math.min(115, tension)), dist: Math.max(0, Math.min(1.05, dist)), slack: Math.max(0, slack), surge: f.surge };
}
export function fightOutcome(f) {
  if (f.tension >= 100) return 'snapped';
  if (f.slack >= 3.2) return 'escaped';
  if (f.dist <= 0) return 'landed';
  return 'fighting';
}
export function seededRng(seedText) {
  let h = 2166136261;
  for (const c of String(seedText)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return ((h >>> 0) % 100000) / 100000; };
}
