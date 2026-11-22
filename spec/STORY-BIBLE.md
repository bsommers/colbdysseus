# COLBDYSSEUS - Story Bible

Status: v0.2 (2026-11-22): adds section 1A, visual canon from the eight character art sheets. Built from the user's source files only. Facts come from the sources; anything else is marked **(inference)** or **(open)**.

## 0. Read this first
- The only story source is a 7-page Gemini chat export of a comic strip, **"Adventures of Colby"**, covering **Parts 4 to 8** only. Parts 1-3 and Part 9+ are not in the files. Everything about the earlier backstory is unknown.
- The comic is a **modern Dundalk, Maryland superhero-pet comedy**. It is NOT an Odyssey/sailor story. The existing GAME-DESIGN.md (v0.1) assumed a sailor Colby and a loyal first-mate Pete. The sources contradict that: **Colby is a ginger cat in a Superman-style costume** and **Pete is the villain, a rat**. GAME-DESIGN.md has been updated to the comic canon, with the Odyssey kept as a structural/mock-epic frame **(inference, needs user confirmation; see OPEN-QUESTIONS)**.
- Correction to an earlier note: the tabby cat in the green lantern-style costume (TripperDipper.webp) is **Tripper Dipper**, not Colby. Colby is the ginger cat in blue/orange.

## 1. Characters

### Colby / "Supercat Colby" / "Super Colby" (hero, player character)
- **Look (PDF p5 sheet):** chubby ginger/orange tabby cat standing upright. Round pale belly, white paws and chest, green eyes, orange stripes on legs and tail with a pale tail tip. Blue long-sleeve top with a Superman-style shield containing a letter C (red/yellow), orange cape. In comic panels the cape is orange-red and the top blue.
- **Powers:** flight (flies through the air in Part 8 and flies through a window in Part 4); super-strength implied by costume **(inference)**. **Weakness: Kryptonite** (stinky green treats, Kryptonite pellets from the sky). Also tempted by stinky treats (Part 5).
- **Personality:** brave, eager, heroic; also food-motivated and gullible (eats the trap treats while saying "Ooh... stinky green treats!"). Comic-relief hero **(inference from panels)**.
- **Voice:** earnest superhero lines, short barks of action: "Kujo, glad you made it! We storm the building on Andrew's signal!", "Freeze, Parkway Pete! We're here to save Melanie!", "Hang on, Melanie! Here we come!", weakened: "So... weak... Kryptonite...", "Can't fly!"
- **Relationships:** partner of Kujo; rival-by-trap of Parkway Pete; rescuer of Lady Melanie; ally of Tripper Dipper. Source calls him Colby/Supercat Colby/Super Colby (also typo "super Kobe").
- **Rig/animation:** quadruped-looking cat drawn as a bipedal chubby humanoid with tail and cape. Needs cape and tail secondary motion (bones or cloth), flight pose set (fly_loop, fly_hit_react, fall), stagger/"weakened" crawl for Kryptonite status, eat/munch emote. Existing model: `assets/meshy/Meshy_AI_SuperColby_...glb` (45 joints, no fingers; clips Running, Walking, _360_Power_Spin_Jump, Angry_Stomp, air_squat; see ASSET-INTAKE-001.md).

### Kujo (flying dog, Colby's partner)
- **Look:** large tan/fawn Cane Corso-type dog with dark muzzle and a red cape; see 1A for the art sheet (Kujo.jpeg). Earlier note of a 'blue/white costume' from the comic panels is unverified against the sheet, which shows only cape and collar.
- **Powers:** flight; "bust in" muscle. **Weakness:** Kryptonite bone (Part 5); distractible by dog toys (Part 8).
- **Personality:** enthusiastic, loud, easily distracted. Name is a near-homophone of Stephen King's 'Cujo' **(inference)**; see IP review.
- **Voice:** "WOOF! Ready to bust in!", "Must... eat... bone!", "WOOF! Too... many... TOYS!"
- **Relationships:** Colby's co-hero; kept on task by Sam and Emily ("No, Kujo! Stay focused!").
- **Rig/animation:** quadruped with cape. Needs quadruped rig, fly pose, chew/distracted-toy loop, collapse. No model yet.

### Tripper Dipper / "Tripper" (Green Lantern-styled cat hero)
- **Look (TripperDipper.webp, PDF p6 sheet):** muscular brown tabby cat standing upright, green domino mask, big green eyes, ringed tail, white gloves (right fist raised with a glowing green ring), bright-green torso with black side panels and black legs/shorts, green boots/feet, glowing lantern-style emblem on the chest.
- **Powers:** super-charged flight with a green energy trail, green energy constructs (a glowing green chain/shield breaks the wall in Part 7), ring-glow fist blasts.
- **Personality:** devoted, chivalrous, dramatic. Introduced as "back from the Netherworlds" and "super-charged".
- **Voice:** "Back from the Netherworlds and super-charged! Nobody touches my Lady Melanie!", "Hang on, my love! Tripper Dipper is coming!", "Step away from the throne, Perring Parkway Pete!", "Your knight in emerald armor has arrived!"
- **Relationships:** in love with Lady Melanie ("the love of his life"); adversary of Parkway Pete; ally of Colby (not shown meeting him in available parts **(open)**).
- **Rig/animation:** upright humanoid cat. Needs ring-fist cast, flight with trail, construct summon, melee clash. Glow handled by emissive material and bloom. No model yet.
- See **IP review** below.

### Parkway Pete / "Perring/Perrying/Pairing Parkway Pete" (villain, the Evil Rat)
- **Look (PDF p5 sheet):** large dark-brown/grey humanoid rat, red glowing eyes, bared teeth, dark body armour pads, long pink tail. In comic panels he wears a spiked crown ("looking like Sauron", per the prompt) and a loincloth-style outfit; the character sheet (PerringParkwayPete.jpeg) shows NO crown, instead a dark tactical chest plate with straps (see 1A). Which is canon is open. Spelling varies in the source (Perring/Perrying/Pairing/Perking); the user's file and asset name use **Parkway Pete**.
- **Powers/tools:** scheming and traps, not stated superpowers. Kryptonite cat treats and bone; dog toys as distraction; Kryptonite pellets dropped from an airship-like flying vessel with a cat litter box (Part 8 panel shows a flying ship, pellets "from the sky"). Allied with a Chimera. Chained Melanie to a toilet, using toilet paper stockpile and drained batteries. Presented as holding Hallmark "negotiation" as a stall tactic.
- **Personality:** gloating, theatrical, cunning, petty-evil. Laughs "MWAHAHAHA!"
- **Voice:** "SIX LEAD ROLES?! ROMANCE OR CHRISTMAS?!", "HAHAHA! Fall for my trap, fools!", "Our deal is sealed, Chimera! Nobody can stop us now!", "Your green glow won't save her, Tripper!", "Kryptonite, toys, dead batteries... MY EVIL MASTERPLAN IS COMPLETE!"
- **Relationships:** captor of Lady Melanie; enemy of Colby, Kujo, Tripper; partner of the Chimera; is bribed/baited by a phone negotiation with Tyler (see Cameos).
- **Rig/animation:** hunched humanoid rat; crown prop; tail; taunt, laugh, point, trap-set, gloat. Existing model: `assets/meshy/Meshy_AI_Parkway_Pete_Remeshed_...glb` (58 joints with fingers; clips Running, Walking, Boxing_Practice).
- Note: Pete is the antagonist in the comic. The previous design draft had him as a friendly first mate; that is superseded.

### The Chimera (villain's ally, boss candidate)
- **Look:** lion with a goat head on its back and a snake-headed tail, black legs; sometimes shown as two lion heads (Part 8 panel). Classic Chimera.
- **Art:** TheWasteBeast.jpeg is almost certainly the Chimera's character sheet (lion body, two goat heads, two snakes); 'The Waste Beast' looks like its name or title **(inference)**. See 1A.
- **Role:** Pete's partner by a "deal"; menaces Melanie ("No chargers, no signal, NO ESCAPE!").
- **Voice:** roars (RAAWR!). Speech line in Part 7 is attributed in the panel to the lion/goat group, so he speaks **(inference)**.
- **Rig/animation:** multi-head quadruped with snake tail; fits the multi-head boss rig already planned for the hydra. Natural final or mid boss **(inference)**.

### Lady Melanie (the captive)
- **Look:** middle-aged woman with curly grey-blonde hair and glasses, blue cardigan, chained to a toilet in a bunker full of toilet paper (comic). The art sheet (LadyMelanie.jpeg) shows her standing, with a tiny toilet balanced on her hair; see 1A.
- **Role:** victim and comic centre ("Hang on, Melanie!"). Tripper's love interest.
- **Voice:** "My butt is completely numb... and both my phone and Kindle are DEAD!", "Help! Anybody?! And bring MORE toilet paper!", "I have absolutely NO entertainment! This is torture!"
- **Rig/animation:** seated captive: sit_idle, bored, phone-check, call_out, rescued_cheer, walk. No model yet.
- **Flag:** appears to be based on a real person; see IP review.

### Human supporting cast (cameos, appear in the comic panels)
| Name as written in source | Where | What they do |
|---|---|---|
| Tyler Hynes (also "Tyler Hines", "Tyler") | Parts 4, 8 | Suit-wearing man on the phone offering Pete "the leading role in six Hallmark movies for 2027" as a stall; races to the scene in Part 8 |
| Andrew Walker | Parts 4, 8 | Blond man in suit, gives "Andrew's signal", runs in with Tyler. The plan is "storm the building on Andrew Walker's word" |
| Lacey Chabert | Part 4 | Named only in a line: "You'll co-star with Lacey Chabert!" |
| Emily Lane | Parts 6, 8 | Red-coat woman, flashlight; "Good thing I know a thing or two about secret ops." |
| Sam Wilner (Detective Sam) | Parts 6, 8 | Dark-haired man in a police jacket with a radio (art sheet DetectiveSamWilner.jpeg, see 1A); "Oh. Let's roll, detective!" Both are in Dundalk "for the pop-up Christmas tree shop 'Mistletoe Murders on the Road'". |
All names match Hallmark Channel performers or show names in my knowledge **(inference)**; see IP review. They are minor and could be replaced by generic NPCs.

## 1A. Visual canon from the character art sheets (added 2026-11-22)
All eight sheets are front + side orthographic views on a flat grey background, same Gemini-style inked cartoon look (thick black outline, flat cel colours, light shading). Scale cues are relative within a sheet only; no sheet has a ruler, so absolute heights below are **(inference)** guesses. Colby and Pete GLBs measure about 1.7 m at bind pose (ASSET-INTAKE-001.md); that is a game scale, not canon.

| Character (file) | Species / build | Colors | Costume and props | Silhouette | Distinguishing marks | Scale cue |
|---|---|---|---|---|---|---|
| **Colby** (SuperColby.jpeg) | Chubby ginger tabby cat, upright biped | Orange fur with darker orange stripes, cream muzzle, belly, paws and tail tip, green eyes, pink nose/ears | Blue long-sleeve top, red-and-yellow Superman-style shield with letter C, bright orange cape clasped at the neck | Pear/egg shape: round head, wide soft belly, short legs, cape triangle behind, tail curling up | Big white belly patch below the top (top is cropped over it), white-tipped feet, striped tail with cream tip | Round, roughly 3 heads tall; shorter and wider than the human sheets **(inference)** |
| **Kujo / Cujo** (Kujo.jpeg, Cujo.jpeg) | Large muscular Cane Corso-type dog, four-legged | Fawn/tan coat, black mask and muzzle, white chest blaze, dark red-brown eyes | Plain red cape clasped at the neck, thick brown leather buckle collar; no emblem | Low, long, heavy quadruped, cropped pointed ears, cape streaming back | Cropped ears, wrinkled brow, black muzzle, thin straight tail | Body length about 1.6x shoulder height; a big dog, larger than Colby on all fours **(inference)** |
| **Tripper Dipper** (TripperDipper.jpeg, .webp) | Lean muscular brown tabby cat, upright biped | Brown-and-black tabby fur, bright and glowing green suit, black side panels and legs, white gloves, green eyes | Green domino mask, green torso with abs, lantern-circle emblem on chest, black tights, green boots, right fist raised with glowing green ring | Athletic V-shaped torso, slim waist, long ringed tail | Glowing emblem and ring, ringed tail (brown/black bands), white gloves | About 4 heads tall, taller and leaner than Colby **(inference)** |
| **Parkway Pete** (PerringParkwayPete.jpeg) | Large humanoid rat, hunched biped | Dark charcoal-brown shaggy fur, pink-brown ears, hands, feet and long tail, red glowing eyes, yellowed fangs | Black/grey segmented tactical chest plate with shoulder straps, torn fur at the belly edge; NO crown or loincloth drawn | Hunched, forward-leaning, long snout, arms hanging with claws out, tail trailing | Foaming drool at the mouth, red eyes, scarred ragged belly fur, bare claws | Roughly human height hunched; the GLB is 1.7 m |
| **Lady Melanie** (LadyMelanie.jpeg) | Human woman, middle-aged | Curly grey-brown hair, blue eyes, dark thick-rimmed glasses; blue cardigan, cream blouse with blue floral print, olive/khaki trousers, brown belt and brown shoes | Black smartwatch on her left wrist | Normal adult proportions, A-pose | **A tiny white toilet balanced on top of her hair** (comic gag); no chain or bunker shown | Average adult height **(inference)** |
| **Detective Sam Wilner** (DetectiveSamWilner.jpeg) | Human man, 30s-40s | Short dark brown hair, stubble, blue-grey eyes; dark teal-black jacket, grey tee, blue jeans, brown lace-up boots | Dark scarf, blue police badge patch on chest labelled POLICE, jacket chest pocket | Broad-shouldered average adult, A-pose | Badge patch, scarf, stubble; realistic (not caricature) face | Average adult height, tallest of the humans shown alone **(inference)** |
| **The Waste Beast / Chimera** (TheWasteBeast.jpeg) | Large lion-bodied chimera, four-legged | Tawny lion body, brown-and-black mane, one pale cream goat head, one dark grey goat head, two green snakes, black rear legs in the side view | None | Lion silhouette with a crowded cluster of five heads at the shoulders: central lion, a goat each side, a snake each side coiling out | Curled goat horns, snakes with open fanged mouths and forked tongues, dark tufted lion tail in front view | Lion-sized or larger; **no scale cue**. For a boss, scale up (see GAME-DESIGN section 6A) |

### Reconciliation with the text sources
- **Colby:** matches the PDF p5 sheet (same art style). The Meshy GLB reads as the same costume.
- **Pete:** the art sheet is a menacing, feral rat with armour pads and drool, while the comic text frames him as a gloating theatrical schemer with a crown and loincloth. Both can be the same character at different "tones" **(inference)**; the crown is not on any sheet. Treat the sheet as the model reference and add the crown as a separate prop if wanted **(open)**.
- **Kujo:** text says "tan/fawn mastiff-type dog with dark muzzle and red cape"; the art matches exactly (Cane Corso is the best breed fit). Nothing on the sheet contradicts the text.
- **Tripper:** matches the PDF p6 sheet. Note the **exposed musculature and abs on a cat** is exaggerated parody; it is the reason a distinct, wider rig is useful.
- **Chimera / Waste Beast:** text has lion + goat on back + snake-headed tail, "two lion heads" in one panel. The sheet has **two goat heads and two snakes** and no snake tail (the tail has a tuft in front view; in the side view the long curve behind appears to be a snake body, so it may be tail or neck: ambiguous). Head count: 5 (1 lion, 2 goat, 2 snake).
- **Melanie:** the sheet is an upright cheerful woman with a small toilet hat; no chain. This is a "character reference", not the captivity scene. The toilet-on-head gag is not in the extracted comic text **(inference: a visual shorthand for her toilet captivity)**.
- **Sam:** text says dark-haired man, police jacket, radio; the sheet matches (jacket and badge) but has no radio. The face looks like a specific real-world man **(inference, cannot identify; flag only)**.

### Kujo.jpeg vs Cujo.jpeg
The two files are **byte-for-byte identical** (same size 2,224,592 bytes, `cmp` reports no differences, same timestamp 11:10). There is no difference in art, version or spelling inside the image; only the filenames differ. Likely the user saved the same sheet under both spellings **(inference)**. The comic text writes **Kujo**. The real-world spelling **Cujo** is the title character of Stephen King's 1981 novel and the 1983 film (a rabid St. Bernard); the name 'Cujo' and that film/novel are protected, and 'Kujo' is a phonetic respelling of it. See IP review. **Decision needed (OPEN-QUESTIONS):** which spelling to keep, and whether to rename for public release. The duplicate file can be deleted once decided.

### New canon-affecting art cues
- Waste Beast name: 'Waste' fits the wastewater setting and the digester towers, suggesting the creature belongs to the Back River plant **(inference, not stated in any text)**.
- No new character beyond those already in the bible. No sheet exists for Emily, Tyler, Andrew or Lacey.

## 2. World
- **Place:** Dundalk, Maryland. Panels show: a bank/office with phones (Part 4); a rooftop with industrial piping behind (Part 4); a flying visit past a wastewater plant (Part 7 panel shows a plant skyline with smokestacks and domes); a pop-up Christmas tree shop (Part 6, banner "Mistletoe Murders on the Road"); a brick alley with a side door; Pete's hideout, a concrete bunker with toilet-paper stacks, chain and toilet.
- **Source footnotes (PDF p7):** links titled "The 'Sewage Eggs', a pair of gold-colored anaerobic digesters at ..." and "Artist Gives 'Golden Eggs' Van Gogh Treatment | Dundalk, MD Patch". This ties the story to the Back River plant's gold digesters already in GAME-DESIGN.md. Other footnote titles ("Cosmic Potato Explosion Image", "Extraterrestrial Taters Land in Amherst", mashed-potato clouds) are Gemini search residue; no plot meaning.
- **Season:** Christmas (tree shop, "Christmas" movie joke, Hallmark).
- **Mythic layer:** Netherworlds (Tripper's origin), Chimera, a "Sauron" crown. The Odyssey frame in earlier design is **(inference)**, unconfirmed.
- **Powers and rules:** Kryptonite (green glow, nausea/weakness) disables Colby and Kujo; green ring energy powers Tripper; phone/Kindle battery is a comic stake.

## 3. Tone
- Pure Hallmark-meets-superhero parody: slapstick, panel-caption bubbles ("TO BE CONTINUED IN PART 9..."), pun names, toilet and "numb butt" humour, villain monologues. No gore, no real violence shown.
- Heart: rescue of a loved one; cats and a dog as heroes.
- **Respectful-tone note (Key Bridge):** the March 2024 Francis Scott Key Bridge collapse killed six workers. The Key Bridge level is IN (user-confirmed) and must be treated with care: no joke at the expense of the event, workers or victims; no depicted casualties or vehicles falling; no Kryptonite/villain gag set on the collapse. Play it as a quiet, dignified "mythic wreckage" crossing, with a memorial beat **(inference on design; needs user and community sensitivity check)**. See GAME-DESIGN.md.

## 4. Plot beats (as seen in the sources)
Parts 1-3 are missing **(open)**. Established premise from the prompts: Pete has kidnapped Lady Melanie and holds her chained to a toilet; Tripper is "back from the Netherworlds".
1. **Part 4, The Hallmark Stall:** Tyler offers Pete six Hallmark lead roles on the phone to keep him busy. Pete reacts "SIX LEAD ROLES?!". Colby and Kujo, in capes on a roof, plan to storm the building on Andrew's signal, then crash through the window ("WHOOSH!").
2. **Part 5, The Kryptonite Trap:** Colby and Kujo crash in ("Freeze, Parkway Pete!"). Pete has set bowls of Kryptonite cat treats and a Kryptonite dog bone. They eat, collapse. Melanie still calls for toilet paper.
3. **Part 6, Mistletoe on the Road:** Only Emily and Sam remain. They are in Dundalk at the pop-up tree shop. Pete has made a deal with the Chimera. Emily and Sam sneak in via the side door and see Colby and Kujo downed.
4. **Part 7, Enter Tripper Dipper:** Tripper arrives through a green portal, flies over Dundalk, smashes through the wall with a green chain-shield. Melanie's batteries are dead. "Your knight in emerald armor has arrived!"
5. **Part 8, The Stinky Stratagem:** Tripper clashes with Pete. Tyler and Andrew run to help. Colby flies but is hit by Kryptonite pellets from a flying ship and a cat litter box ("Can't fly!"); Kujo is distracted by dog toys. Melanie bored. Pete: "MY EVIL MASTERPLAN IS COMPLETE!" (to be continued in Part 9).
6. After Part 8: unknown. Next beats in the game are **(inference)**: recover Colby and Kujo, defeat the Chimera, rescue Melanie.

## 5. Quotes worth keeping
- "SIX LEAD ROLES?! ROMANCE OR CHRISTMAS?!" (Pete)
- "Kryptonite, toys, dead batteries... MY EVIL MASTERPLAN IS COMPLETE!" (Pete)
- "Your knight in emerald armor has arrived!" (Tripper)
- "Back from the Netherworlds and super-charged! Nobody touches my Lady Melanie!" (Tripper)
- "Ooh... stinky green treats!" / "Must... eat... bone!" (Colby, Kujo)
- "My butt is completely numb... and both my phone and Kindle are DEAD!" (Melanie)
- "Good thing I know a thing or two about secret ops." (Emily)
- "Hang on, Melanie! Here we come!" (Colby)

## 6. Source files
| Path | Contents |
|---|---|
| `assets/story_ideas_graphics_and_scripts/Adventures_of_Colby.pdf` (8.9 MB, 7 pages) | Gemini chat export "Ginger Cat Superman Costume". p1-3: comic Parts 4, 5, 6 with user prompts. p4: Part 7 (Tripper Dipper) and the request for character sheets. p5: Colby and Parkway Pete front/side sheets. p6: Tripper Dipper front/side sheet and the Part 8 prompt. p7: Part 8 panels with source-link footers. The "Sorry, something went wrong" error and "continue and add this picture" prompt on p3 are chat residue. |
| `assets/story_ideas_graphics_and_scripts/You-said-How-can-I-interact-with-Blender-models-th.md` | Gemini chat about driving Blender models (tooling, not story). |
| `assets/story_ideas_graphics_and_scripts/{SuperColby,Kujo,Cujo,DetectiveSamWilner,TheWasteBeast,LadyMelanie,PerringParkwayPete,TripperDipper}.jpeg` | Front/side character sheets, 2400x1792 each. Kujo.jpeg and Cujo.jpeg are identical files. Viewed 2026-11-22; see 1A. |
| `assets/story_ideas_graphics_and_scripts/TripperDipper.webp` | Tripper Dipper front and side reference sheet (same art as PDF p6). |
| `assets/meshy/Meshy_AI_SuperColby_20261121_animated_blender_rigify_basic_human_All_animation.glb` | Rigged Colby model (see ASSET-INTAKE-001.md). |
| `assets/meshy/Meshy_AI_Parkway_Pete_Remeshed_20261121_animated_blender_rigify_basic_human_All_animation.glb` | Rigged Parkway Pete model. |
| `spec/GAME-DESIGN.md`, `ASSET-NEEDS.md`, `OPEN-QUESTIONS.md`, `ASSET-INTAKE-001.md` | Existing specs. |
Directory re-listed 2026-11-22: nothing newer than the files above (user said more may be added).

## 7. IP review (must resolve before any public release)
Not legal advice; these are flags for the user to resolve. Status key: BLOCK (do not publish as-is), CHANGE (alter before release), CHECK (confirm with user/people).

| Item | Where | Status | Why / action |
|---|---|---|---|
| Green Lantern look | Tripper Dipper sheet: green domino mask, green/black suit, white gloves, power ring, lantern-circle chest emblem, green energy constructs | BLOCK | DC Comics/Warner Bros. trademark and copyright; the source itself says "styled like the Green Lantern". Redesign (new emblem, new colour split, new prop, rename) or keep private. |
| Superman marks | Colby: diamond shield with C, blue top / red-yellow / cape; "Kryptonite" | BLOCK | DC/Warner Bros. The shield shape and colours are a recognisable derivative; "Kryptonite" is a DC term. Redesign shield (different shape and colours) and rename the weakness (e.g. "Gloop Rock"). Also the Meshy GLB bakes the shield into its texture. |
| "Cujo" / "Kujo" | Kujo and Cujo sheets (identical), comic text "Kujo" | CHANGE | Cujo is Stephen King's titular dog (novel 1981, film 1983). A cape-wearing hero dog with a one-letter respelling is a derivative/likeness risk. The red-cape Cane Corso is generic and fine; rename (e.g. a different pun) before public release **(inference: user to decide)**. |
| Real-person names | Tyler Hynes, Andrew Walker, Lacey Chabert, Emily Lane, Sam Wilner (names in the comic) | BLOCK for public | Hallmark Channel performers/names to my knowledge **(inference)**. Do not use real names, voices, or likenesses without consent; use fictional stand-ins. |
| Real-person likeness (art) | DetectiveSamWilner.jpeg: realistic male face, police jacket with a POLICE badge | CHECK/CHANGE | The filename carries the name "Sam Wilner" and the sheet a realistic face; the face may be modelled on a real person. Make the face generic/stylised and rename. A real-looking police badge should also be generic (no real department crest). |
| Lady Melanie | LadyMelanie.jpeg and text | CHECK | Likely based on a real private person (user to confirm). Comic has her chained to a toilet; sheet has a toilet on her head. Use a fictional stand-in publicly; avoid any captivity humour tied to a real individual. |
| Hallmark | Hallmark movies, "Mistletoe Murders on the Road" banner, Lacey Chabert | CHANGE | Brand/show/performer references; keep generic ("cosy holiday channel") or drop. |
| Sauron crown | Comic text | CHANGE | Tolkien estate/WB reference; crown not on the Pete sheet. Use a generic spiked crown. |
| Kindle | Melanie dialogue | CHANGE | Amazon mark; say "e-reader". |
| Chimera / Waste Beast | TheWasteBeast.jpeg | OK | Classical myth creature, public domain. Name "Waste Beast" is generic. |
| Parkway Pete | Rat | CHECK | "Parkway" may point to a real person or place; user to confirm no real-person basis **(inference)**. |
| AI-generated art | All eight sheets (Gemini) | CHECK | Provenance and terms of use for outputs; recording needed. |
| Meshy models | SuperColby and Parkway Pete GLBs | CHECK | Meshy plan tier/licence unrecorded (ASSET-INTAKE-001.md). Also derived from IP-flagged art (Colby shield). |

Rule until resolved: no public repo, itch.io/Steam page, trailer or screenshots; do not upload the Meshy models or reference images publicly.
