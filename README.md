# Reel Legends — 18 species, 4 spots, 3 day phases, 90-second days, combo to x2.0
[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/t8pgfjkrvb-pixel/makefun-fishing-game-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/t8pgfjkrvb-pixel/makefun-fishing-game-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Dawn breaks over the lake and you have one 90-second day — dawn, midday, dusk —
to fill the bucket. Charge your cast, read the bobber, strike on the plunge,
then fight the fish on a tension line that snaps if you bully it and goes slack
if you daydream. Chain catches for combo coins, spend them in the tackle shop,
and hunt the two legends hiding in the deep channel at dusk.

## How to play

| Action | Input |
| --- | --- |
| Charge cast / release to throw | Hold + release SPACE, mouse, or touch (or the big button) |
| Hook on the bite | SPACE / click / tap the instant the bobber plunges |
| Reel in / ease off | Hold to reel, release when the fish surges |
| Fishing spot | Keys 1–4 or the spot chips (Old Dock, Reed Bay, Deep Channel, Rocky Point) |
| Species dex | F |
| Pause / restart day / sound | P / R / M |
| Start / next day | Enter or SPACE |

## What's in the lake

- **18 species** in 4 rarity tiers (8 common, 5 rare, 3 epic, 2 legendary),
  each hand-drawn with its own body plan, colours and pattern — striped perch,
  whiskered catfish, scaled golden koi, the 40 kg Old Mossback.
- **Full fishing loop**: power-meter cast (farther = rarer), nibble tells,
  a 0.95 s bite window graded perfect / good / late / early, and a tension
  fight with surges, leaps, line-snap and slack-escape outcomes.
- **4 spots × 3 day phases** reshape the odds: every species has habitat and
  phase preferences, and the sky, sun and water change as the day runs down.
- **Combo economy**: consecutive landings raise the payout multiplier to x2.0;
  a snapped line or an escape resets it.
- **Catch log + tackle shop** at day's end: the day's fish, total weight and
  earnings, best catch, and 3 gear lines × 3 tiers (rod cast distance, line
  grip, bait lure) bought with coins and kept across days.
- **Species dex** (F) tracking all 18, silhouettes for the ones still out there.
- Synthesized WebAudio sound (cast, nibble, bite, reel clicks, catch jingle),
  keyboard + mouse + touch, pause and restart. No libraries, no network:
  plain ES modules on one canvas.

## Measured

Logic tests (Node, seeded, run against the shipped `species.js`): **73 passed,
0 failed**, including 20,000-pick distributions — casual dock/midday/near-cast
with worms lands 95.6% common / 4.0% rare / 0.3% epic / 0.02% legendary, while
deep-channel/dusk/far-cast with legend bait shifts to 29.6% / 48.4% / 20.6% /
1.5%. Fight simulation: holding through every surge snaps the line in 1.1 s,
pulsed reeling lands a strength-1.35 golden koi in 11.8 s, and never reeling
lets it escape in 3.5 s. A headless-browser smoke run cast, hooked and landed
a largemouth bass through the real input path with zero page errors.

## Run it

`node serve.ts` then open http://localhost:8080 — or open `game/index.html`
from any static host. Screenshots are deterministic scenes of the game itself:
`?shot=cover|bite|catch|log&seed=reel-legends-2026`.
