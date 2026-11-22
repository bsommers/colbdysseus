#!/usr/bin/env node
// Validates all Colbdysseus GLBs, gameplay JSONs, boss fairness/balance, and level3d bakes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as gltfAnim from '../src/lib/gltf-anim.js';
import * as camera3d from '../src/lib/camera3d.js';
import * as locomotion3d from '../src/lib/locomotion3d.js';
import * as combat3d from '../src/lib/combat3d.js';
import * as ai3d from '../src/lib/ai3d.js';
import * as limb3d from '../src/lib/limb3d.js';
import * as vfx3d from '../src/lib/vfx3d.js';
import * as boss3d from '../src/lib/boss3d.js';
import * as level3d from '../src/lib/level3d.js';
import * as animGraph from '../src/lib/anim-graph.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

let failures = 0;
function fail(label, msg) {
  failures++;
  console.error(`FAIL [${label}]: ${msg}`);
}
function pass(label, msg) {
  console.log(`PASS [${label}]: ${msg}`);
}

// 1. Validate GLBs
const glbPaths = [
  'assets/meshy/Meshy_AI_SuperColby_20261121_animated_blender_rigify_basic_human_All_animation.glb',
  'assets/meshy/Meshy_AI_Parkway_Pete_Remeshed_20261121_animated_blender_rigify_basic_human_All_animation.glb',
  'assets/meshy/melanie_merged.glb',
  'assets/generated/img2model/supercolby.glb',
];
const parsedGlbs = {};
for (const rel of glbPaths) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) {
    fail('glb', `missing ${rel}`);
    continue;
  }
  try {
    const parsed = gltfAnim.parseAnimGLB(new Uint8Array(fs.readFileSync(full)));
    parsedGlbs[path.basename(rel)] = parsed;
    const joints = parsed.skins[0]?.joints.length ?? 0;
    const clips = parsed.animations.map((a) => `${a.name}(${a.duration.toFixed(2)}s)`).join(', ');
    pass('glb', `${path.basename(rel)}: ${parsed.meshes.length} mesh, ${joints} joints, clips=[${clips}]`);
  } catch (e) {
    fail('glb', `${rel}: ${e.message}`);
  }
}

// 2. Camera & Locomotion
const cam = readJson('src/gameplay/camera.json');
const camErrs = camera3d.checkConfig(cam);
if (camErrs.length) fail('camera3d', camErrs.join('; '));
else pass('camera3d', 'camera.json valid');

const loco = readJson('src/gameplay/locomotion.json');
const locoRes = locomotion3d.validateConfig(loco);
if (!locoRes.ok) fail('locomotion3d', JSON.stringify(locoRes.errors));
else pass('locomotion3d', `locomotion.json valid (jumpHeight=${locomotion3d.jumpProfile(loco).maxHeight.toFixed(2)}m)`);

// 3. Combat Fighters
const colbyCombat = readJson('src/gameplay/combat-colby.json');
const colbyCRes = combat3d.validateFighter(colbyCombat);
if (colbyCRes.errors.length) fail('combat-colby', colbyCRes.errors.join('; '));
else pass('combat-colby', `${Object.keys(colbyCombat.moves).length} moves valid`);

const enemiesCombat = readJson('src/gameplay/combat-enemies.json');
for (const [k, def] of Object.entries(enemiesCombat)) {
  const r = combat3d.validateFighter(def);
  if (r.errors.length) fail(`combat-enemy:${k}`, r.errors.join('; '));
  else pass(`combat-enemy:${k}`, `${Object.keys(def.moves).length} moves valid`);
}

// 4. AI Configs
for (const name of ['ai-grunt', 'ai-pete', 'ai-ranged', 'ai-charger']) {
  const cfg = readJson(`src/gameplay/${name}.json`);
  const r = ai3d.validateConfig(cfg, name);
  if (!r.ok) fail(name, r.errors.join('; '));
  else pass(name, `${cfg.role} AI config valid`);
}

// 5. Limbs
for (const name of ['limb-snake', 'limb-goat', 'limb-tail']) {
  const cfg = readJson(`src/gameplay/${name}.json`);
  const r = limb3d.validateLimb(cfg);
  if (!r.ok) fail(name, JSON.stringify(r.errors));
  else pass(name, `segments=${r.stats.segments}, reach=${r.stats.reach}m`);
}

// 6. VFX + Vortex Parity
const vfxWhirl = readJson('src/gameplay/vfx-whirlpool.json');
for (const name of ['vfx-whirlpool', 'vfx-muck', 'vfx-flare', 'vfx-fog']) {
  const cfg = readJson(`src/gameplay/${name}.json`);
  const r = vfx3d.validateEffect(cfg);
  if (!r.ok) fail(name, JSON.stringify(r.errors));
  else pass(name, `effect '${cfg.kind}' valid`);
}

// 7. Bosses (Structure, Fairness, Balance)
const beast = readJson('src/gameplay/boss-waste-beast.json');
const whirl = readJson('src/gameplay/boss-whirlpool.json');
for (const [name, def] of [['boss-waste-beast', beast], ['boss-whirlpool', whirl]]) {
  const vr = boss3d.validateBoss(def);
  if (!vr.ok) fail(`${name}:struct`, JSON.stringify(vr.errors));
  else pass(`${name}:struct`, `${vr.stats.phases} phases, ${vr.stats.parts} parts`);

  const fr = boss3d.fairness(def, { oracleRuns: 6 });
  if (!fr.pass) fail(`${name}:fairness`, JSON.stringify(fr.findings.filter((x) => x.severity === 'error')));
  else pass(`${name}:fairness`, `minTelegraph=${fr.stats.minTelegraphMs}ms, oracleMeanDmg=${fr.simulated?.meanDamage}`);

  const bal = boss3d.balance(def, { runs: 25, seed: 1 });
  const rates = Object.entries(bal.tiers).map(([t, s]) => `${t}=${s.winRate.toFixed(2)}[${s.band.join('-')}]`).join(', ');
  if (!bal.pass) fail(`${name}:balance`, `win rates outside band: ${rates}`);
  else pass(`${name}:balance`, rates);
}

// Vortex physics field parity
const whirlHaz = whirl.hazards.find((h) => h.kind === 'vortex');
for (const k of ['center', 'radius', 'strength', 'falloff', 'swirl', 'ramp', 'coreRadius', 'coreDps', 'resistFactor', 'pulse']) {
  if (JSON.stringify(vfxWhirl.field[k]) !== JSON.stringify(whirlHaz[k])) {
    fail('vortex-parity', `field.${k} differs between vfx-whirlpool.json and boss-whirlpool.json`);
  }
}
pass('vortex-parity', 'vfx-whirlpool.field matches boss-whirlpool.hazards[whirl]');

// 8. Anim Graphs vs Real Meshy GLBs
const animChecks = [
  ['anim-colby', 'Meshy_AI_SuperColby_20261121_animated_blender_rigify_basic_human_All_animation.glb'],
  ['anim-pete', 'Meshy_AI_Parkway_Pete_Remeshed_20261121_animated_blender_rigify_basic_human_All_animation.glb'],
  ['anim-melanie', 'melanie_merged.glb'],
];
for (const [name, glbName] of animChecks) {
  const g = readJson(`src/gameplay/${name}.json`);
  const m = parsedGlbs[glbName];
  const ctx = m ? { clips: m.animations.map((a) => a.name), bones: m.nodes.map((n) => n.name) } : {};
  const r = animGraph.validateGraph(g, ctx);
  if (r.errors.length) fail(name, r.errors.join('; '));
  else pass(name, `valid (${r.warnings.length} warnings)`);
}

// 9. All 8 Level3D files
const levelFiles = fs.readdirSync(path.join(ROOT, 'src/gameplay/levels')).filter((f) => f.endsWith('.json')).sort();
if (levelFiles.length !== 8) fail('levels', `expected 8 levels, found ${levelFiles.length}`);
for (const file of levelFiles) {
  const lv = readJson(`src/gameplay/levels/${file}`);
  const r = level3d.validate(lv, { locomotion: loco });
  if (r.errors.length) fail(`level:${file}`, r.errors.join(' | '));
  else pass(`level:${file}`, `hash=${r.report.hash}, nodes=${r.report.reachability.reachableNodes}, arena=${r.report.arena ? (r.report.arena.closed ? 'closed' : 'OPEN') : 'open'}`);
}

if (failures > 0) {
  console.error(`\nVALIDATION FAILED: ${failures} check(s) failed.`);
  process.exit(1);
}
console.log('\nALL ASSET & CONFIG VALIDATIONS PASSED.');
