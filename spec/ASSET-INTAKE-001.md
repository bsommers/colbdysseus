# Asset intake 001: first Meshy models (inspected 2026-11-22 with `bin/factory call anim.inspect`)

Source: `assets/meshy/` (not under git yet; 71 MB total). Both files: Blender glTF I/O v4.5.51 export, Rigify "basic human" skin named `SmartRigArmature`, uncompressed (no Draco/meshopt), 1 mesh, 1 material, 3 textures.

| model | file size | tris | joints | clips (seconds) |
|---|---|---|---|---|
| Parkway Pete (Remeshed) | 45.3 MB | 9,686 | 58 (incl. fingers) | Running 0.63, Walking 1.03, Boxing_Practice 6.83 |
| SuperColby | 28.3 MB | 10,347 | 45 (`Bone_024`..`Bone_042` extras, no fingers) | Running 0.63, Walking 1.03, _360_Power_Spin_Jump 3.03, Angry_Stomp 8.0, air_squat 1.87 |

Both are about 1.7 m tall at bind pose.

## Findings
- **Rigs differ.** Pete has finger bones; Colby has unnamed `Bone_0NN` bones instead. Sharing animations needs a rig map or retarget; clips cannot be swapped by name.
- **No idle clip on either.** `anim.inspect` guessed only walk/run (+ jump/fall for Colby). Idle must be generated in Meshy or authored.
- **Clips are not game-ready:** Angry_Stomp is 8 s, Boxing_Practice 6.8 s, so they need trimming/splitting. Every clip animates translation, rotation and scale on all channels, so check for root drift and scale tracks.
- **Size:** 28-45 MB each is mostly textures; budget and compression (`meshy.lods`, texture resize) are needed before shipping or publishing.
- **Licence/provenance unknown.** Filenames carry no plan, visibility or job id. Nothing from this folder may go in a public repo until the user records the Meshy plan tier and whether each model was published to the Meshy Community.
- Not yet checked: textures visually, scale/units, facing direction, bounds drift during clips.

## Provenance (user-stated 2026-11-22)
- Colby and Parkway Pete: Meshy **Pro** plan, **not published** to the Meshy Community. Per the factory research (Meshy help articles; full ToS not yet read) paid-plan output is privately owned, so these two are likely redistributable. Still to do: record jobId/prompt, and resolve the IP blocks (costume marks, real-person likenesses) before any public release.
