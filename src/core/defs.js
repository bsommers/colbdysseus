// Frozen shared constants & conventions for Colbdysseus (Node-safe, zero deps).

export const DT = 1 / 60;
export const MODEL_YAW_OFFSET = Math.PI;

/** Convert locomotion3d yaw (0 faces -Z) to combat3d yaw (0 faces +Z). */
export function locoToCombatYaw(yawLoco) {
  let y = yawLoco + MODEL_YAW_OFFSET;
  while (y > Math.PI) y -= Math.PI * 2;
  while (y < -Math.PI) y += Math.PI * 2;
  return y;
}

export const DIFFICULTY = Object.freeze({
  easy: { label: 'Kitten', dmgTakenMult: 0.65, dmgDealtMult: 1.25, enemyHpMult: 0.8 },
  normal: { label: 'Hero', dmgTakenMult: 1.0, dmgDealtMult: 1.0, enemyHpMult: 1.0 },
  heroic: { label: 'Odyssey', dmgTakenMult: 1.35, dmgDealtMult: 0.9, enemyHpMult: 1.2 },
});

export const GIFTS = Object.freeze({
  oar_strike: { id: 'oar_strike', name: 'Oar Strike', stage: 0, desc: 'Heroic 3-hit oar combo & super slam.' },
  grapple_rope: { id: 'grapple_rope', name: 'Grapple Rope', stage: 1, desc: 'Lashes targets, pulls valves, and anchors to pilings.' },
  earmuffs: { id: 'earmuffs', name: 'Harbor Earmuffs', stage: 2, desc: 'Shields Colby from Siren Radio Tower pulses.' },
  moly_root: { id: 'moly_root', name: 'Moly Root', stage: 3, desc: 'Grants immunity to glowing teal Muck & Gloop hazards.' },
  map_home: { id: 'map_home', name: 'Map Home', stage: 4, desc: 'Charts the Back River passage straight to the Digesters.' },
  gold_egg_flare: { id: 'gold_egg_flare', name: 'Gold Egg Flare', stage: 5, desc: 'Ignites Back River gas flares for heavy boss stun.' },
});

export const COSMETICS = Object.freeze({
  classic: { id: 'classic', name: 'Classic Supercat', capeColor: '#ff5d1a', topColor: '#1f5fd6', accentColor: '#ffd43b', cap: false },
  spice_cape: { id: 'spice_cape', name: 'Bay Spice Cape', capeColor: '#d63218', topColor: '#1f5fd6', accentColor: '#f6b93b', cap: false },
  harbor_cap: { id: 'harbor_cap', name: 'Harbor Bird Cap', capeColor: '#ff7b29', topColor: '#1e2736', accentColor: '#ff7b29', cap: true },
  emerald_knight: { id: 'emerald_knight', name: 'Emerald Ally Cape', capeColor: '#10b981', topColor: '#164e63', accentColor: '#6ee7b7', cap: false },
});

export const CREW = Object.freeze({
  kujo: { id: 'kujo', name: 'Kujo', role: 'Flying Mastiff Partner (Bust-In Charge)' },
  tripper: { id: 'tripper', name: 'Tripper Dipper', role: 'Emerald Ring Knight (Construct Shield)' },
  radio: { id: 'radio', name: 'Sam & Emily Ops', role: 'Dundalk Harbor Radio Recon' },
});

export const ODES = Object.freeze([
  { id: 0, title: 'Ode I: Happy Hour Shores', text: 'Sing, O Muse, of Fells Point lanterns and a ginger cat who refused the Lotus snacks.' },
  { id: 1, title: 'Ode II: Nobody at the Terminal', text: 'Beneath stacked containers at Dundalk Terminal, even a one-eyed gantry crane is outwitted by Noman.' },
  { id: 2, title: 'Ode III: Silent Span Tribute', text: 'Quiet winds over the Patapsco; lanterns burn in honor of the six builders who never sailed home.' },
  { id: 3, title: 'Ode IV: Forge of Sparrows Point', text: 'From molten slag and crab-cursed docks, Moly Root lifts the hero above the Muck.' },
  { id: 4, title: 'Ode V: Oracle of Bread & Cheese Creek', text: 'Through cypress mist on Bear Creek waters, an old mariner points the bow toward home.' },
  { id: 5, title: 'Ode VI: The Golden Sewage Eggs', text: 'Twin gleaming anaerobic domes guard the Waste Beast; seal every valve to silence its roar.' },
  { id: 6, title: 'Ode VII: Charybdis of Back River', text: 'Anchor the wooden skiff fast to the pier pilings when the Back River whirlpool inhales.' },
  { id: 7, title: 'Ode VIII: Dundalk Home Dock', text: 'Suitors scattered, batteries rescued, Lady Melanie laughs again over Old Bay crab cakes.' },
]);

export const STAGES = Object.freeze([
  {
    idx: 0,
    id: 'l1-happy-hour',
    title: 'Act I: Happy Hour Shores',
    subtitle: 'Fells Point / Inner Harbor — Resist the Memory Fog & rout Parkway Pete’s ambush!',
    music: 'harbor',
    boatAfter: true,
    objectiveDefault: 'Clear Lotus Patrons, defeat Parkway Pete & reach the harbor skiff',
    sky: { top: '#182b49', horizon: '#f09d62', fog: '#2b3950', fogDensity: 0.011 },
  },
  {
    idx: 1,
    id: 'l2-marine-terminal',
    title: 'Act II: Dundalk Marine Terminal',
    subtitle: 'Hide beneath cargo stacks & fell the one-eyed Gantry Crane Cyclops!',
    music: 'terminal',
    boatAfter: true,
    objectiveDefault: 'Defeat the Gantry Cyclops & claim the Grapple Rope',
    sky: { top: '#1b2638', horizon: '#d97b43', fog: '#2f323a', fogDensity: 0.011 },
  },
  {
    idx: 2,
    id: 'l3-key-bridge',
    title: 'Act III: Patapsco & Key Bridge Crossing',
    subtitle: 'A quiet, dignified twilight crossing past Aeolus’ gusts and Siren Radio Towers.',
    music: 'bridge',
    boatAfter: true,
    objectiveDefault: 'Light the Memorial Lantern [F], claim Earmuffs & silence Siren Towers',
    sky: { top: '#141e33', horizon: '#8fa7c4', fog: '#243247', fogDensity: 0.01 },
  },
  {
    idx: 3,
    id: 'l4-sparrows-point',
    title: 'Act IV: Sparrows Point Forge',
    subtitle: 'Restore cursed allies from crab form & defeat the Forge Sorceress for Moly Root!',
    music: 'forge',
    boatAfter: true,
    objectiveDefault: 'Restore Crab Shrines [F], defeat Forge Sorceress & claim Moly Root',
    sky: { top: '#241418', horizon: '#e86a2c', fog: '#38211f', fogDensity: 0.012 },
  },
  {
    idx: 4,
    id: 'l5-bear-creek-marsh',
    title: 'Act V: Bear Creek Marsh (Nekyia)',
    subtitle: 'Brave the Bread & Cheese Creek mist to consult the Harbor Oracle.',
    music: 'marsh',
    boatAfter: true,
    objectiveDefault: 'Banish Marsh Ghosts & speak with the Harbor Oracle [F] for the Map Home',
    sky: { top: '#0e2026', horizon: '#3c7f82', fog: '#1a363c', fogDensity: 0.015 },
  },
  {
    idx: 5,
    id: 'l6a-digester-ring',
    title: 'Act VIA: Golden Egg Digesters',
    subtitle: 'Back River Plant — Seal the Egg Valves [F] & slay the six-limbed Waste Beast!',
    music: 'boss_beast',
    boatAfter: false,
    objectiveDefault: 'Seal 3+ Digester Valves [F] to stop regrowth & defeat the Waste Beast',
    sky: { top: '#111d29', horizon: '#3cb39c', fog: '#192b33', fogDensity: 0.011 },
  },
  {
    idx: 6,
    id: 'l6b-back-river-maw',
    title: 'Act VIB: Whirlpool of Back River',
    subtitle: 'Steer the skiff, anchor to pier pilings [RMB] & pierce the Whirlpool Maw!',
    music: 'boss_maw',
    boatAfter: false,
    objectiveDefault: 'Survive the rising tide on pier pilings & defeat Whirlpool Charybdis',
    sky: { top: '#0a1626', horizon: '#2a7685', fog: '#0f2330', fogDensity: 0.012 },
  },
  {
    idx: 7,
    id: 'l6c-dundalk-dock',
    title: 'Act VIC: Dundalk Home Dock',
    subtitle: 'Clear the Gull & Raccoon Suitors from the dock and rescue Lady Melanie!',
    music: 'home',
    boatAfter: false,
    objectiveDefault: 'Defeat the Suitor Gang & Parkway Pete, then rescue Lady Melanie [F]',
    sky: { top: '#1a2d4f', horizon: '#ffbd69', fog: '#2e4159', fogDensity: 0.009 },
  },
]);

export const EVENTS = Object.freeze({
  SFX: 'sfx',
  FX: 'fx',
  SHAKE: 'shake',
  SUBTITLE: 'subtitle',
  STAGE_CHANGE: 'stage:change',
  MODE_CHANGE: 'mode:change',
  SCORE: 'score',
  GIFT: 'gift',
  DAMAGE: 'damage',
  BOSS_PHASE: 'boss:phase',
  VALVE_SEALED: 'valve:sealed',
  VICTORY: 'victory',
});

export const MODELS = Object.freeze({
  colby: {
    path: 'assets/meshy/Meshy_AI_SuperColby_20261121_animated_blender_rigify_basic_human_All_animation.glb',
    targetHeight: 1.55,
    yawOffset: Math.PI,
  },
  pete: {
    path: 'assets/meshy/Meshy_AI_Parkway_Pete_Remeshed_20261121_animated_blender_rigify_basic_human_All_animation.glb',
    targetHeight: 1.75,
    yawOffset: Math.PI,
  },
  melanie: {
    path: 'assets/meshy/melanie_merged.glb',
    targetHeight: 1.68,
    yawOffset: Math.PI,
  },
});

export const QUIPS = Object.freeze({
  stage0: [
    { speaker: 'The Muse', text: 'Sing, O Muse, of chubby Supercat Colby, Dundalk’s hero of cape and oar!' },
    { speaker: 'Colby', text: 'Ooh... stinky green Gloop snacks? No! Parkway Pete’s trap won’t fool me twice!' },
  ],
  stage1: [
    { speaker: 'Sam (Radio)', text: 'Colby, hide under those cargo containers when the Gantry Cyclops sweeps its lens!' },
    { speaker: 'Colby', text: 'Tell that one-eyed crane my name is NOBODY, hon!' },
  ],
  stage2: [
    { speaker: 'The Muse', text: 'Across the quiet Patapsco waters, honor the memory of those who built the span.' },
    { speaker: 'Emily (Radio)', text: 'Light the memorial lantern, Colby, then grab those Harbor Earmuffs against the Sirens.' },
  ],
  stage3: [
    { speaker: 'Kujo', text: 'WOOF! *click-clack* Help! That forge sorceress turned my paws into crab claws!' },
    { speaker: 'Colby', text: 'Hang tight, Kujo! We’ll restore the shrines and grab that Moly Root!' },
  ],
  stage4: [
    { speaker: 'Harbor Oracle', text: 'The Back River Digesters shine like golden bells. Seek the Map Home in the mist.' },
    { speaker: 'Colby', text: 'I’m coming, Lady Melanie! With extra batteries too!' },
  ],
  stage5: [
    { speaker: 'Tripper Dipper', text: 'Your knight in emerald armor has arrived! Seal those Egg Valves, Colby!' },
    { speaker: 'Parkway Pete', text: 'Our deal is sealed, Waste Beast! Nobody stops my evil masterplan! MWAHAHAHA!' },
  ],
  stage6: [
    { speaker: 'Lady Melanie', text: 'Both my phone and e-reader are DEAD! Somebody anchor that skiff and stop the whirlpool!' },
    { speaker: 'The Muse', text: 'Grapple the pier pilings [RMB] and strike the Whirlpool throat at low-tide gulp!' },
  ],
  stage7: [
    { speaker: 'Parkway Pete', text: 'SIX LEAD ROLES?! ROMANCE OR HOLIDAY?! Wait—how did you reach the dock?!' },
    { speaker: 'Colby', text: 'Home to Dundalk Dock! Suitors out—let’s free Lady Melanie!' },
  ],
  victory: [
    { speaker: 'Lady Melanie', text: 'My hero! Now bring toilet paper, phone chargers, and Old Bay crab cakes!' },
    { speaker: 'Tripper Dipper', text: 'Huzzah! Lady Melanie is safe and Dundalk is victorious!' },
  ],
});
