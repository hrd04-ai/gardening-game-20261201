# Petal & Loam — Four Seasons Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/hrd04-ai/gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/hrd04-ai/gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Bounty: https://make.fun/bounty/best-gardening-game-20261201-2200

A complete single-screen gardening game in plain Canvas 2D. Tend 24 soil
beds through Spring, Summer, Autumn and Winter: plant seeds, keep the soil
watered, clear weeds, harvest ripe crops and sell them at the seed shed.
Every crop loves one season — it grows faster there and sells for half again
as much. Earn 500 coins before Winter ends to become Master Gardener.

All art is drawn in code, all sounds are synthesized with WebAudio, and the
game plays offline in desktop Chrome from its own files — no network
requests, no external assets.

## Crops

| Crop | Grows in | Seed cost | Sells for | Favourite season |
|---|---|---|---|---|
| Moonberry | 2 days | 3c | 9c | Spring |
| Sunmelon | 6 days | 12c | 36c | Summer |
| Frostleaf | 4 days | 8c | 24c | Winter |
| Emberpepper | 4 days | 7c | 21c | Summer |

Crops grow through five stages — seed mound, sprout, young plant, mature,
harvest-ready — and only while their soil stays damp. Rain waters every bed;
weeds sprout on empty beds and can spread into planted ones, stalling growth
until hoed away. The watering can holds six waterings and refills at the well.

## Controls

| Input | Action |
|---|---|
| WASD / arrow keys | Walk |
| 1 / 2 / 3 / 4 | Pick a tool: Seed Pouch, Watering Can, Harvest Basket, Hoe |
| Mouse click on a bed | Use the held tool on that bed |
| Space | Use the held tool on the bed ahead |
| Q / E or mouse wheel | Change seed type (with the pouch held) |
| E at the well | Refill the watering can |
| S at the shed | Sell the whole harvest |
| Click a seed row at the shed | Buy one seed |
| P | Pause |
| M | Sound on/off |
| Enter / R | Start / restart |

## Run it

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Hand the entry in (writes `out/` with game/, screenshots/ and dossier.json):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are staged deterministically with `?shot=title|spring|summer|yearend&seed=1`.

## Layout

- `game/` — the playable game: `index.html` plus ES modules under `game/js/`
  (config, rng, audio, input, garden, gardener, economy, calendar, render,
  hud, shots, main).
- `main.ts` — the hand-in program (Node 22, standard library only).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — four real renders of the game.
- `serve.ts` — a tiny local static server for `game/`.
