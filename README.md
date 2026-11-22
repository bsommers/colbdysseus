<p align="center"><img src="docs/assets/logo.png" alt="Colbdysseus" width="900"></p>

# Colbdysseus

A third-person 3D action-adventure parody. **SuperColby**, a chubby ginger cat in a cape, and **TripperDipper**, the cat with two braincells, sail a mock-epic Odyssey through Baltimore-area landmarks to rescue Lady Melanie from the villain rat Parkway Pete and his Chimera ally. Comic-book parody, toilet-humour stakes, Maryland deadpan. All characters are original and fictional.

Built with [game-factory](https://github.com/bsommers/game-factory) tooling and an agent swarm.

## Run
```
npm start        # static dev server on http://localhost:4796
npm test         # node --test suites
npm run validate:assets
```
Requires Node 20+. No install step beyond that; three.js is vendored in `vendor/three/`.

## Layout
| Path | What |
|---|---|
| `spec/` | Game design, story bible, asset needs, open questions |
| `src/` | Game code: `core`, `sim`, `gameplay`, `render`, `audio`, `ui`, `kits`, `lib` |
| `assets/meshy/` | Character models (Meshy AI, authored by me), CC-BY-4.0 |
| `assets/story_ideas_graphics_and_scripts/` | Character art sheets |
| `assets/generated/` | img2model SuperColby proxy (rigged GLB, skeleton, previews) |
| `tools/`, `test/` | Dev server, swarm tracker, asset validation, tests |

## Licence
- Code: [Apache-2.0](LICENSE)
- Character models in `assets/meshy/`: [CC-BY-4.0](assets/meshy/LICENSE.md), credit "Colbdysseus character models by Bill Sommers"
- Characters, story and artwork: copyright Bill Sommers. See [NOTICE](NOTICE).
