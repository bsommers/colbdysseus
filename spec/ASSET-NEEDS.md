# Asset Needs

Conventions: .glb, Y-up, meters. Humanoid rig = standard Mixamo-style skeleton (hips, spine, head, arms, legs) for retargeting. Clip names lower_snake. Meshy prompts: stylized low-poly, chunky, mock-epic cartoon, PBR, T-pose for humanoids.

## Characters
Updated 2026-11-22 from the eight art sheets (visual canon: STORY-BIBLE.md section 1A). The old sailor-Colby and sidekick-Pete prompts are superseded and removed.

General Meshy workflow (inference, from existing GLBs): feed the front sheet (or front+side) as the image-to-3D reference at `assets/story_ideas_graphics_and_scripts/<file>`, keep a neutral pose (T-pose/A-pose, arms away from body) for rigging, then Meshy auto-rig. Each sheet has a flat grey background and front+side views; crop the front view for image-to-3D. Existing models used Rigify "basic human" (`SmartRigArmature`).

Every character needs a real **idle** clip: **idle is MISSING from both existing GLBs** (ASSET-INTAKE-001.md). Also need hit_react, death/collapse, and (for playables) the player clip set.

| Character | Ref image | Rig type | Status | Meshy prompt / notes | Required clips |
|---|---|---|---|---|---|
| **Colby** | SuperColby.jpeg | Humanoid (Rigify basic human). Cat tail + cape need extra bones (cloth) | **GLB exists** (45 joints, no fingers; Running, Walking, _360_Power_Spin_Jump, Angry_Stomp, air_squat) | Image-to-3D from the sheet: "chubby upright ginger tabby cat, round cream belly, blue long-sleeve top, orange cape, chest shield with C (REDESIGN shield first, IP), stylized, T-pose". Redo or edit texture for new shield | **idle (missing)**, jump_start/loop/land, dodge_roll, melee_1..3, fly_loop, fly_hit_react, fall, weakened_crawl (Kryptonite status), munch (eat emote), hit_react, death, interact, emote_victory. Trim Angry_Stomp (8 s) and watch root drift |
| **Parkway Pete** | PerringParkwayPete.jpeg | Humanoid, hunched, long tail (extra tail chain) | **GLB exists** (Remeshed, 58 joints with fingers; Running, Walking, Boxing_Practice) | "feral hunched humanoid rat, dark shaggy fur, red eyes, drooling fangs, dark tactical chest plate, long pink tail, T-pose". Crown optional prop (not on sheet) | **idle (missing)**, taunt, laugh (MWAHAHA), point, trap_set, gloat, throw, hit_react, defeat. Rig differs from Colby's (fingers vs Bone_0NN): needs rig map/retarget |
| **Kujo** (name flagged) | Kujo.jpeg (Cujo.jpeg identical) | **Quadruped** (dog rig) with cape bones and ear/tail secondary | No model | "muscular Cane Corso dog, fawn coat, black muzzle, cropped ears, red cape, brown leather collar, standing 4-legged pose" | idle, walk, run, fly_loop, bust_in_charge, bark, chew_toy (distracted loop), collapse, hit_react, victory. Cape secondary motion |
| **Tripper Dipper** (IP-redesign first) | TripperDipper.jpeg / .webp | Humanoid (muscular cat), tail chain | No model | "lean muscular brown tabby cat in green mask and green-black suit, white gloves, raised glowing fist, ringed tail" **after redesign** (drop lantern emblem, mask style, ring). Emissive glow + bloom for energy | idle, run, fly_loop (with trail), ring_blast, construct_summon (chain-shield), melee_clash, hit_react, victory |
| **Lady Melanie** | LadyMelanie.jpeg | Humanoid (Rigify basic human) | No model | "middle-aged woman, curly grey hair, black glasses, blue cardigan, floral blouse, olive trousers, tiny toilet on head (prop, separate mesh), A-pose". Use a fictional stand-in name/likeness publicly | sit_idle (on toilet), bored, phone_check, call_out, rescued_cheer, walk |
| **Detective Sam** (rename) | DetectiveSamWilner.jpeg | Humanoid (Rigify basic human) | No model | "man with short dark hair and stubble, dark teal jacket with generic police badge patch, scarf, grey tee, jeans, boots, A-pose" with generic face | idle, walk, radio_hint, point, hit_react |
| **Waste Beast / Chimera** (boss) | TheWasteBeast.jpeg | **Multi-limb boss**: quadruped body + 5 head/neck chains (lion, 2 goat, 2 snake) + tail chain. Not Rigify humanoid | No model | Generate **parts**, not one mesh (Meshy struggles with multi-head): lion body w/ mane, goat head+horns (x2), snake head+body (x2), tail; assemble in Blender. "lion chimera body, brown-black mane, tawny coat, black rear legs, stylized game boss" | Body: idle_breathe, walk, rage, heart_expose, death. Per head: idle_sway, rear_back, bite_lunge/ram, sweep, spit, roar (lion), stunned, recover, regrow, death. Share with hydra clips (below) |
| Emily, Tyler, Andrew | none | Humanoid | No model, no art | Generic stand-ins (rename; real-person names flagged) | idle, walk, point |

Rig reuse: Colby, Tripper (cat) and the humans can share the Rigify humanoid skeleton and retarget clips; Pete and Kujo need extra bones (tail, cape); Waste Beast needs its own rig. Clip names lower_snake in game; Meshy clip names (Running, Walking) need renaming.

## Enemies / NPCs
| Asset | Meshy prompt | Clips |
|---|---|---|
| Lotus patron (L1) | "dazed cartoon barfly zombie-like, stylized" | idle_sway, shamble, swing, hit_react, death |
| Gantry Cyclops (L2) | "giant one-eyed container crane monster, rusty orange, single big lens eye" | idle, scan_sweep, slam, grab, hit_react, death |
| Siren tower (L3) | "singing radio tower creature, stylized, glowing rings" | idle, sing_pulse, hit_react, death |
| Circe-type sorceress (L4) | "stylized forge sorceress, molten orange cloak, staff" | idle, cast_crab_curse, taunt, death |
| Marsh ghosts (L5) | "translucent stylized sailor ghost" | float_idle, drift, wail, vanish |
| Gull/raccoon suitors (L6 epilogue) | "cartoon seagull / raccoon bandit" | idle, walk, attack, hit_react, death |

## Bosses
### Hydra-Scylla (or Waste Beast, see GAME-DESIGN 6A)
Option: reuse this rig for the Waste Beast (5 heads + tail); head clips and arena modules below carry over.
Separate meshes for body, 6 necks/heads (shared rig), digester eggs.
Meshy: "multi-headed hydra, six serpentine heads, teal slime skin, glowing gold throat-bulbs, stylized, game boss" (generate one head+neck, instance x6); "egg-shaped gold industrial digester tower, ribbed, catwalk ring" (x1 reused).
Rig: body root plus neck chain of 8 bones per head.
Clips (per head): idle_sway, rear_back, bite_lunge, sweep, spit, stunned, recover, regrow, death. Body: idle_breathe, heart_expose, rage, death.
Arena modules: digester egg (with valve prop), catwalk straight/corner, pipe bridge, reactor pit w/ Muck shader, flare stack, valve wheel (interactive, anim valve_turn/closed).
### Whirlpool-Charybdis
Mostly procedural: vortex shader mesh (funnel), core "throat" mesh; ring debris props (buoy, drum, piling, plank).
Meshy: "stylized river whirlpool maw, swirling teal water funnel" (optional hero mesh), "floating debris props: buoy, oil drum, wooden piling".
Clips/anims: vortex_spin_slow, vortex_spin_fast, gulp_open, gulp_close, spit_debris, deepen_funnel, calm_down.
Boat: "small stylized wooden skiff with outboard" clips: bob_idle, steer_left, steer_right, harpoon_fire, rope_pull.

## Levels (environment kits)
- L1 Harbor bars/waterfront: dock, bar facade, neon sign (generic), crate stack.
- L2 Marine terminal: shipping container (4 colors), gantry crane, cargo stacks, forklift.
- L3 Bridge span/Patapsco: steel truss modules, broken span, radio tower.
- L4 Sparrows Point forge: blast furnace, rail tracks, smokestack, slag pools.
- L5 Marsh: reeds, cypress/dead trees, fog volume, tombstone buoys.
- L6 Plant + Dundalk dock: digesters (see above), pipes, tanks, row-house facade, home dock, Maryland flag-like generic bunting.
Props: crab, crab-pot, oar, Old Bay-style spice tin (generic), heart-crab pickup, drachma bottle-cap, Gift of Gods pedestal.

## Audio
- Music: main theme (epic-brass-meets-fiddle), harbor loop, terminal industrial loop, siren-song eerie loop, forge loop, marsh ambient, boss P1/P2/P3 for hydra, boss loop for whirlpool, victory sting, home theme.
- SFX: oar swing/hit, dodge, grapple fire/hit, hydra roar/bite/spit/regrow, valve turn, gold egg bell chime, whirlpool hum/gulp, water splash, crab skitter, UI tick, pickup.
- VO/narration: epic narrator lines, Colby barks, Pete barks (TODO scripts).

## VFX
Teal Muck shader, gold egg glow pulse, telegraph decals (lane, circle, line), hit sparks, spit projectiles, water spray, whirlpool foam, fog volume, slow-time screen tint, flare fire, heart-burst, damage vignette.

## UI
Health crabs, Muse-token counter, telegraph ring, boss bars, subtitle/narration bar, controls prompts.
