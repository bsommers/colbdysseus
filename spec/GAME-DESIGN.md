# COLBDYSSEUS - Game Design

Status: draft v0.1. Stylized and fictionalised. No real private individuals; real places are used only as landmark inspiration.

## 1. Pitch
Colby, a chubby ginger cat in a cape and Dundalk's superhero, and his flying dog partner Kujo must rescue Lady Melanie from the villain rat Parkway Pete and his Chimera ally (canon: spec/STORY-BIBLE.md). The Odyssey voyage across Baltimore-area landmarks is kept as the level structure (inference). Between Colby and the dock stand the old Odyssey's trials, re-skinned as Baltimore-area industrial landmarks. The two big bosses guard the narrow passage at home: a multi-headed hydra (Scylla) coiled round the gold egg-shaped digester towers, and a whirlpool (Charybdis) churning in the Back River.

## 2. Tone
Mock-epic comedy with real heart. Comic-book superhero parody (Hallmark-style rescue, toilet-humour stakes, Kryptonite-style weakness) plus heroic Greek narration ("Sing, O Muse, of Colby...") undercut by Maryland deadpan (Old Bay, "hon", Natty Boh jokes, Orioles/Ravens fandom, crabs). Fun, not gross: sewage is stylized as glowing teal/green "Muck" and gold. Rated E10+. Bosses are monsters; no gore.

## 3. Core loop
- Third-person 3D action-adventure, small hub-and-level structure.
- Moment to moment: explore a locale, fight with melee plus a thrown/ranged tool, solve light traversal/puzzle gates, rescue/recruit crew, find a Gift of the Gods (upgrade).
- Per level: arrive, explore, mini-boss or set piece, boon, boat leg (short boat-steering section) to next locale.
- Meta: crew roster (Pete and others) grants abilities; Muse-Tokens (collectibles) unlock Odes (lore, cosmetics).
- Target length: about 3-4 hours, 5 levels plus finale.

## 4. Characters
Canon source: spec/STORY-BIBLE.md (comic "Adventures of Colby", Parts 4-8). The comic is a Dundalk superhero-pet comedy; the Odyssey frame below is retained as a structural/mock-epic layer (inference, see OPEN-QUESTIONS).
| Id | Name | Odyssey analogue (inference) | Role | Abilities | Notes |
|---|---|---|---|---|---|
| colby | Colby / Supercat Colby | Odysseus | Player hero, chubby ginger cat in blue top and orange cape | Flight, strike, dodge, grapple; weak to Kryptonite-style hazard | Model exists: SuperColby.glb (45 joints) |
| kujo | Kujo (name flagged: Cujo IP) | Loyal crew | Flying dog partner, AI companion or co-op | Flight, bust-in charge; distracted by toys; weak to bone-bait | Quadruped rig, no model yet |
| tripper | Tripper Dipper | Athena-type helper / ally | Green-ring cat hero, in love with Melanie; playable ally or mid-game helper | Flight, green energy constructs, chain-shield | IP review: Green Lantern styling must be redesigned or kept private |
| pete | Parkway Pete | Antagonist (suitor/Circe blend) | Rat villain with spiked crown, trap-setter | Traps, bait, flying ship dropping pellets, allied with Chimera | Model exists: Parkway_Pete.glb (58 joints) |
| chimera | The Chimera / The Waste Beast | Scylla/boss | Pete's ally, boss candidate (art: TheWasteBeast.jpeg) | Lion, 2 goat and 2 snake heads, roar, bite | Fits multi-head boss rig; see section 6A |
| melanie | Lady Melanie | Penelope (home goal) | Captive to rescue, comic relief | None | Possibly a real person: use a fictional stand-in publicly |
| emily, sam | Emily and Detective Sam | Mortal helpers | Human NPCs, sneak-in and secret ops | Flashlight, radio hints | Named after real performers: replace with generic names |
| tyler, andrew | Tyler and Andrew | Mortal helpers | Phone stall and signal | Distraction, signal | Same real-name caveat |

The Pete companion role in the old draft is superseded: Pete is the villain.

## 5. World map and level beats
Real-world references (see Sources): Back River tidal estuary east of Baltimore shared by Essex, Dundalk, Edgemere; Bread and Cheese Creek through Dundalk; Bear Creek and the Sparrows Point peninsula to the south; Back River Wastewater Treatment Plant with egg-shaped digesters; Dundalk Marine Terminal and Key Bridge / Patapsco area (from general knowledge; not verified by search - TODO verify).

IP note: Green Lantern styling (Tripper), Superman-style C shield and Kryptonite are third-party trademarks; redesign or keep private (STORY-BIBLE.md IP review).

Voyage runs outbound (Patapsco/harbor) to home (Back River):

1. **Level 1 - Lotus-Eaters = Fells Point / Inner Harbor-style "Happy Hour Shores".** Stylized waterfront bars; enemies are lulled patrons; the hazard is a memory-fog meter. Tutorial: movement, combat, Pete's distract.
2. **Level 2 - Cyclops (Polyphemus) = Dundalk Marine Terminal.** Container-stack maze, a one-eyed gantry crane as mini-boss; escape by hiding under cargo ("Nobody"/"Noman" joke). Teaches grapple and stealth.
3. **Level 3 - Key Bridge (user-confirmed IN) / Aeolus' winds / Sirens = Patapsco and Key Bridge area.** Gust-swept bridge spans and siren-radio-tower enemies that sing; earmuff mechanic. **Respectful-tone note:** the 2024 Key Bridge collapse killed six workers. Treat the level as a dignified, quiet crossing with a memorial beat: no jokes about the collapse, no victims, vehicles or workers shown falling, no villain gag tied to it, no real incident reconstruction. Do a sensitivity review before release.
4. **Level 4 - Circe's island = Sparrows Point.** Former steelworks as a cursed forge-island; Circe-like sorceress turns crew into crabs (Pete is turned into a crab: puzzle to restore). Gift: "Moly" root, immunity to Muck.
5. **Level 5 - Underworld (Nekyia) = Bear Creek / Bread and Cheese Creek marsh.** Fog marsh with ghosts of past voyages; meet an oracle (character TBD, user to decide). Gift: the Map Home.
6. **Level 6 (finale) - Scylla and Charybdis = Back River Wastewater Treatment Plant and the Back River.** Two-stage boss gauntlet then home dock in Dundalk, where suitors (feral gull and raccoon gang) are cleared in a short epilogue arena.

## 6. Boss: Hydra-Scylla at the Digester Towers
Arena: a ring of gold egg-shaped digesters on catwalks, connected by pipe bridges; central acid-phase reactor pit with glowing teal Muck. Six digester "eggs" (pylons) are destructible/climbable; one hydra neck coils around each of up to six eggs. Gold sheen lights up when charged.

Hydra: six heads (each a neck on an egg), one central body in the Muck pit. Each head is a different "sludge" element flavor (bite, spit, sweep) but shares rigs.

Weak points: glowing gold throat-bulb on each neck (hit when head is recovering); eggs act as energy anchors: breaking an egg's valve (grapple + pull) stuns that head. Central heart revealed when 4 or more heads are down.

Phases:
- **P1 (6 heads, slow):** heads attack one at a time. Telegraphs: head rears back, teal glow in throat for 1.0s, then lunge bite (lane marker on catwalk); sweep (neck swings horizontally, jump or roll low); spit (red ground circles, 1.5s delay). Player stuns heads via valve pulls and strikes throat-bulb.
- **P2 (4 heads, faster, regrow):** downed heads regrow in 25s unless the egg valve is sealed (Pete runs to seal; player protects him). Pairs attack in combination (bite + sweep). Muck rises on the lower catwalk (ground hazard).
- **P3 (2 heads + exposed heart):** central heart rises; two enraged heads fire beams tracing the egg-ring (rotating telegraph line); shoot/hit the heart through gaps; Pete ignites the gas flare to finish. Enrage: faster combos, final cinematic grapple slam.
Defeat: heart bursts, golden eggs ring like bells, flow transitions to Level 6b.

## 6A. The Waste Beast (Chimera) as a boss: proposal (added 2026-11-22)
Source: TheWasteBeast.jpeg (lion body, one lion head, two goat heads, two snake heads; see STORY-BIBLE 1A). Everything below is **(inference)**: the sources never say the Waste Beast fights at the digesters, and the Chimera's story role is only "Pete's partner by a deal".

**Fit with the existing bosses.** The hydra (section 6) is a six-neck, one-body boss with a shared neck rig. The Waste Beast already has the right shape for it: a central body with several independently animated heads on necks. Three options, in order of preference:
1. **Waste Beast replaces the hydra's body, keeps the digester arena (recommended).** Re-skin the six heads as: 1 lion (centre, "boss face"), 2 goat (butt/spit flavour), 2 snake (reach/sweep), plus the tail as a 6th reach limb (or a sixth head). The existing phase structure and weak points (gold throat-bulb, egg-valve stuns, heart) carry over. Coiling around the gold eggs becomes the snakes and tail wrapping the towers, matching the art's snakes.
2. **Waste Beast as the fight, hydra dropped.** Fewer heads (5) reduces rig and animation cost. P1: lion lunge and roar; goats ram and spit; snakes sweep; P2: heads recover/regrow only while eggs are unsealed; P3: lion heart exposed.
3. **Waste Beast as a mid-boss before the hydra**, on the ground (a Level 5 or 6a arena), with the hydra staying the finale. Keeps both but doubles boss work.

**Proposed head roles (all inference):**
| Head | Attack theme | Weak point or stun |
|---|---|---|
| Lion (centre) | Roar shockwave, pounce, claw swipe (telegraphed lane) | Exposed after the goats and snakes are down |
| Pale goat | Horn ram + sludge spit (ground circles) | Valve pull stuns this head |
| Dark goat | Horn ram + sludge spit, mirrored timing | Valve pull stuns this head |
| Snake L / R | Long-reach sweeps and tail-whips; wrap an egg | Throat-bulb after a miss (recovery window) |

**Story hook (inference):** 'Waste' ties the beast to the plant. It is Pete's ally via the deal (Part 6), so Pete is the setup (cutscene or speech) and the beast the guard of the digester ring. Pete can still operate the flare/valve in a friendly role only if the user decides Pete turns; as canon, Pete is the villain, so the valve/flare helper role in sections 6 and 8 needs a different helper (Tripper, Kujo or Emily/Sam stand-ins) **(open, see OPEN-QUESTIONS)**.

**Whirlpool (section 7) is unaffected** and can stay as the Back River river-leg boss. Option: the Waste Beast's silhouette appears in the final-wave of P3 as an environmental hazard.

**Rig note:** treat as a quadruped body + 5 head chains + tail chain. The existing Hydra rig plan (8 bones per neck) applies: lion and goat necks can be shorter (3-4 bones), snakes get 8-12.

## 7. Boss: Whirlpool-Charybdis in the Back River
Arena: wide river basin on a boat (or raft). A rotating whirlpool centered mid-river; wrecked buoys, floating drums and pier pilings ring the edge. Boat control plus platforming on debris.

Behaviour: pulls the boat toward the center; each rotation inhales debris and spits it back as projectiles. Maw eye at center when drained.

Weak points: the "throat" at the vortex core, exposed only at the low-tide moment of each 'gulp' cycle (about 3s); hit with grapple-harpoon anchored to pilings, pulling the whirlpool's tilt off-balance.

Phases:
- **P1 (gentle spin):** steer along the outer ring; telegraph = water level drops and whirlpool hum rises before a pull (UI ring pulse). Dodge debris; harpoon a piling to resist pull.
- **P2 (double ring):** two counter-rotating currents; intake pulses grow; spat debris arrives in arcs marked by ripples. Use drum-bombs to break the lip and expose core.
- **P3 (the gulp):** whirlpool deepens to a funnel; fall-in is a loose run-down: ride the funnel wall (surf) and strike core three times; failure resets to P2 with a smaller funnel. Option: Pete operates the pump valves from the plant outfall to calm it (cooperative beat tying to plant arena).
Defeat: water settles, golden egg-towers gleam on the shore; dock in sight.

## 8. Progression
- Gifts of the Gods: Oar Strike (start), Grapple Rope (L2), Earmuffs (L3 siren immunity), Moly Root (L4 Muck immunity), Map Home (L5), Gold Egg Flare (L6).
- Health: Heart-Crabs (pieces). Currency: Drachmas (bottle caps). Cosmetics: Old Bay Cape, Orioles cap, etc. (generic, no licensed marks).
- Crew upgrades: Pete gains Distract II, Boost-up II, Valve-seal.

## 9. Controls (gamepad / KB+M)
| Action | Gamepad | Keyboard |
|---|---|---|
| Move / Camera | LS / RS | WASD / mouse |
| Oar swing (light/heavy) | X / hold X | LMB / hold LMB |
| Dodge-roll | B | Space |
| Jump | A | Shift |
| Grapple | LT then A | RMB |
| Cunning (slow time) | RT | Q |
| Call Pete / command | Y | E |
| Interact | A | F |
| Pause | Start | Esc |
Boat sections: LS steer, A throttle, X harpoon, B brake.

## 10. Technical notes (for game-factory)
Web target (three.js .glb), rigs and clip names in ASSET-NEEDS.md. Use `bin/factory guide route` per AGENTS.md to plan the swarm. Arenas built as modular kits.

## Sources
- [Back River WWTP egg-shaped digesters (SGH)](https://www.sgh.com/project/back-river-wastewater-treatment-plant-egg-shaped-digesters/): two 3.0 MG egg digesters, plus six conventional 1.3 MG; started Dec 1992 ([Baltimore DPW](https://publicworks.baltimorecity.gov/node/5028)).
- [MDE Back River page](https://mde.maryland.gov/BackRiver/Pages/operations.aspx): plant status, egg digester rehabilitation target Sept 2027; plant averages about 100 MGD.
- Golden domes described as the plant's recognizable landmark in a news item (found via search; gold color origin unconfirmed).
- [Back River (Maryland), Wikipedia](https://www.Wikipedia.com/wiki/Back_River_(Maryland)): tidal estuary about 2 mi east of Baltimore, Essex/Dundalk/Edgemere, about 8.8 mi to the Bay.
- [Dundalk, MD, Wikipedia](https://www.wikipedia.com/wiki/Dundalk,_MD): Bread and Cheese Creek, name origin, historic district.
- [Bear Creek / Sparrows Point (MyTopo)](https://geo.mytopo.com/feature/maryland/baltimore/bay/588417/club-cove/) and [HomeTownLocator](https://maryland.hometownlocator.com/md/baltimore/sparrows-point.cfm).
- Dundalk Marine Terminal, Key Bridge: not verified via search; from general knowledge. TODO verify.
