# COLBDYSSEUS — Architecture & Module Contracts

Binding execution contract for the complete playable 3D web action-adventure **Colbdysseus** ("The Adventures of Supercat Colby" meets *The Odyssey* across Dundalk & Back River, Maryland).

## 1. Vision & Scope (Full 6-Level + Boat Legs + Epilogue Spec)
Third-person 3D action-adventure web game starring **Supercat Colby** (with flying dog **Kujo**, emerald-ring cat **Tripper Dipper**, and ops team **Emily & Sam**) rescuing **Lady Melanie** from **Parkway Pete**, his **Waste Beast (Chimera-Hydra)**, and the **Back River Whirlpool Maw**.

Eight playable chapters (`STAGES[0..7]`):
- **Stage 0 (`l1-happy-hour`) — Level 1: Happy Hour Shores (Fells Point):** Waterfront bars, lulled Lotus Patrons, memory-fog hazard meter, Parkway Pete intro ambush, tutorial combat & `[E]` ally charge, Muse-Token Ode, boat dock exit.
- **Stage 1 (`l2-marine-terminal`) — Level 2: Dundalk Marine Terminal (Cyclops):** Shipping container maze, stealth-under-cargo hide zones ("Nobody/Noman"), **Gantry Crane Cyclops** mini-boss, **Grapple Rope** Gift of the Gods.
- **Stage 2 (`l3-key-bridge`) — Level 3: Patapsco & Key Bridge Crossing (Aeolus' Winds & Sirens):** Gust-swept bridge truss spans, **Siren Radio-Tower** sonic pulses, **Earmuffs** Gift of the Gods (siren immunity). **Respectful-tone invariant:** dignified quiet twilight crossing with a glowing memorial lantern beat (`[F]` tribute); zero collapse jokes, zero falling workers/vehicles, zero villain gags tied to it.
- **Stage 3 (`l4-sparrows-point`) — Level 4: Sparrows Point Forge (Circe's Island):** Blast furnaces, rail tracks, molten slag pools, Crab-Curse restoration shrines (`[F]`), **Forge Sorceress** mini-boss, **Moly Root** Gift of the Gods (Muck & Gloop immunity).
- **Stage 4 (`l5-bear-creek-marsh`) — Level 5: Bear Creek / Bread & Cheese Creek Marsh (Underworld Nekyia):** Foggy cypress marsh islands & boardwalks, translucent **Marsh Ghosts**, **Harbor Oracle** shrine (`[F]`), **Map Home** Gift of the Gods.
- **Stage 5 (`l6a-digester-ring`) — Level 6A: Back River WWTP Golden Egg Digesters (Waste Beast / Scylla):** Enclosed circular digester arena, **6 Golden Egg Digester towers** + catwalk ramps + central glowing teal Muck reactor pit, **6 interactive Egg Valves** (`[F]`/`[E]` seal stops head regrowth & stuns heads), Gas Flare finisher (`[F]` in P3), **The Waste Beast** (`boss3d` + 6 `limb3d` articulated chains: Lion, Pale Goat, Dark Goat, Twin Snakes, Tail Whip), Parkway Pete & Lady Melanie captive overlook, **Gold Egg Flare** Gift.
- **Stage 6 (`l6b-back-river-maw`) — Level 6B: Back River Whirlpool (Charybdis):** Wide river basin with **Wooden Skiff** steering mode (throttle/steer/brake/harpoon-grapple) + 4 elevated pier pilings above rising tide flood, **Whirlpool Charybdis** (`boss3d` + shared `vfx3d` vortex pull & Gerstner waves), harpoon piling anchor (`RMB`) resisting vortex pull.
- **Stage 7 (`l6c-dundalk-dock`) — Level 6C: Dundalk Home Dock Epilogue (Suitors & Rescue):** Row-house waterfront dock with generic festive bunting, **Gull & Raccoon Suitors** + final Parkway Pete showdown, rescuing **Lady Melanie** -> Victory!

**IP & Privacy Rule:** Keep repository local/private (`assets/meshy/` and `assets/story_ideas_graphics_and_scripts/` gitignored). Generic non-trademarked styling only for caps, spice tins, bunting, e-readers, and holiday comedy lines.

## 2. Stack & Layer Purity
- **Runtime:** Zero-dependency browser ES modules + vendored Three.js (`vendor/three/build/three.module.js`, `vendor/three/examples/jsm/*`) via `<script type="importmap">` in `index.html`.
- **Layer Purity:**
  - `src/core/{defs,rng,events,settings}.js`, `src/lib/*`, `src/gameplay/*`, `src/sim/*`, `src/audio/{sfx,music}.js` MUST be 100% Node-safe (NO `three`, NO `window`/`document` access).
  - `src/core/input.js`, `src/audio/audio.js`, `src/render/*`, `src/ui/*`, `src/main.js` run in the browser.

## 3. Coordinate & Yaw Convention (Pinned by Unit Test)
- Right-handed, Y-up, metres, fixed simulation step `DT = 1 / 60`.
- `locomotion3d` & `camera3d`: `yaw = 0` faces **-Z**, `forward(yaw) = [-sin(yaw), 0, -cos(yaw)]`, `right(yaw) = [cos(yaw), 0, -sin(yaw)]`.
- `combat3d`: `yaw = 0` faces **+Z**, `forward(yaw) = [sin(yaw), 0, cos(yaw)]`.
- **Conversion Rule:** Always convert locomotion yaw to combat yaw via `locoToCombatYaw(yawLoco) = yawLoco + Math.PI` (`MODEL_YAW_OFFSET = Math.PI`).
- **Meshy GLBs:** Face `+Z` in bind pose -> visual `group.rotation.y = yawLoco + MODEL_YAW_OFFSET`.

## 4. Module Ownership Map
| Path | Purpose |
|---|---|
| `src/core/defs.js` | Frozen constants, 8 `STAGES`, 6 `GIFTS`, `COSMETICS`, `CREW`, 8 `ODES`, `DIFFICULTY`, `EVENTS`, `MODELS`, `QUIPS`, `locoToCombatYaw`. |
| `src/core/{rng,events,settings}.js` | Seeded Mulberry32 PRNG, pub/sub event bus, persistent settings. |
| `src/core/input.js` | Keyboard, pointer-lock + arrow-key camera fallback, gamepad polling, step-safe edge latches (`consumeStep`). |
| `src/gameplay/*.json`, `src/gameplay/levels/*.json` | Validated pure JSON configs (`camera`, `locomotion`, `combat-*`, `ai-*`, `limb-*`, `boss-*`, `vfx-*`, `anim-*`, 8 `levels/*`). |
| `src/sim/{data,game,autopilot}.js` | Data loaders, pure deterministic 8-stage simulation (`createGame`), full 8-stage `createBot`. |
| `src/audio/{sfx,music,audio}.js` | `audio-kit` pure SFX & 10-track song tables + browser WebAudio driver. |
| `src/render/{lighting,post,models,fx,scene}.js` | Procedural PMREM sky/lighting per stage, EffectComposer bloom/SMAA, Meshy GLB loader + procedural PBR cast/bosses/water/cosmetics, 1:1 ground telegraphs & particles, `createRenderer`. |
| `src/ui/{hud,screens}.js`, `index.html`, `style.css` | Comic-Odyssey HUD, 8-chapter select, Odes & Cosmetics Codex, Pause, Stage Clear (with optional Boat Leg toggle), Victory, Game Over. |
| `src/main.js` | Fixed-step loop, query params (`?autostart=1&stage=0..7&seed=1&bot=1&quality=high|med|low&debug=1&nomodels=1&boat=1`), `window.__COLBDYSSEUS__` QA handle. |
| `tools/{validate-assets,botplay,check-imports,serve,shot}.mjs` | Asset/config/fairness/level validator, 8-stage headless bot runner, import lint, static server, headless Chrome CDP screenshot driver. |

## 5. Verification Gates
1. `npm run lint:imports` — 0 errors
2. `npm test` — all tests in `test/*.test.mjs`, `test/lib/*.test.mjs`, `test/kits/*.test.mjs` pass
3. `npm run validate:assets` — all GLBs, gameplay JSONs, boss fairness/balance checks, and all 8 level bakes pass
4. `node tools/botplay.mjs` — deterministic completion across all 8 stages (`0..7`) with 0 NaNs
5. `node tools/shot.mjs ... --strict` — 0 console/exception/network errors; visual PNG inspection across title, stages, bosses, victory
