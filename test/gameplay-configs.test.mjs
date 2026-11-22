import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as ai3d from '../src/lib/ai3d.js';
import * as animGraph from '../src/lib/anim-graph.js';
import * as boss3d from '../src/lib/boss3d.js';
import * as camera3d from '../src/lib/camera3d.js';
import * as combat3d from '../src/lib/combat3d.js';
import * as gltfAnim from '../src/lib/gltf-anim.js';
import * as level3d from '../src/lib/level3d.js';
import * as limb3d from '../src/lib/limb3d.js';
import * as locomotion3d from '../src/lib/locomotion3d.js';
import * as vfx3d from '../src/lib/vfx3d.js';
import { loadGameDataNode } from '../src/sim/data.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = await loadGameDataNode(ROOT);

test('camera, locomotion, combat, ai, limb and vfx configs validate cleanly', () => {
  assert.deepEqual(camera3d.checkConfig(data.camera), []);
  assert.equal(locomotion3d.validateConfig(data.locomotion).ok, true);
  assert.deepEqual(combat3d.validateFighter(data.combatColby).errors, []);
  for (const [k, def] of Object.entries(data.combatEnemies)) {
    assert.deepEqual(combat3d.validateFighter(def).errors, [], `combatEnemies.${k}`);
  }
  for (const [k, cfg] of [['grunt', data.aiGrunt], ['pete', data.aiPete], ['ranged', data.aiRanged], ['charger', data.aiCharger]]) {
    assert.equal(ai3d.validateConfig(cfg, k).ok, true, k);
  }
  for (const [k, cfg] of [['snake', data.limbSnake], ['goat', data.limbGoat], ['tail', data.limbTail]]) {
    assert.equal(limb3d.validateLimb(cfg).ok, true, k);
  }
  for (const [k, cfg] of [['whirlpool', data.vfxWhirlpool], ['muck', data.vfxMuck], ['flare', data.vfxFlare], ['fog', data.vfxFog]]) {
    assert.equal(vfx3d.validateEffect(cfg).ok, true, k);
  }
});

test('both bosses pass structural validation, fairness gate, and skill-tier balance', () => {
  for (const [name, def] of [['waste-beast', data.bossWasteBeast], ['whirlpool-maw', data.bossWhirlpool]]) {
    const v = boss3d.validateBoss(def);
    assert.equal(v.ok, true, `${name} struct: ${JSON.stringify(v.errors)}`);
    const f = boss3d.fairness(def, { oracleRuns: 6 });
    assert.equal(f.pass, true, `${name} fairness: ${JSON.stringify(f.findings)}`);
    const b = boss3d.balance(def, { runs: 25, seed: 1 });
    assert.equal(b.pass, true, `${name} balance: ${JSON.stringify(b.tiers)}`);
  }
});

test('vfx-whirlpool shares identical vortex field parameters with boss-whirlpool', () => {
  const h = data.bossWhirlpool.hazards.find((x) => x.kind === 'vortex');
  for (const k of ['center', 'radius', 'strength', 'falloff', 'swirl', 'ramp', 'coreRadius', 'coreDps', 'resistFactor', 'pulse']) {
    assert.deepEqual(data.vfxWhirlpool.field[k], h[k], k);
  }
});

test('all 8 level3d stages validate with 0 errors and full reachability', () => {
  assert.equal(data.levels.length, 8);
  for (const lv of data.levels) {
    const res = level3d.validate(lv, { locomotion: data.locomotion });
    assert.deepEqual(res.errors, [], `${lv.id}: ${res.errors.join('; ')}`);
    assert.equal(res.report.reachability.unreachable.length, 0, `${lv.id} unreachable`);
    if (res.report.arena) {
      assert.equal(res.report.arena.closed, true, `${lv.id} arena must be closed`);
    }
  }
});

test('anim-graph configs match real Meshy GLB rigs when present', () => {
  const pairs = [
    [data.animColby, 'assets/meshy/Meshy_AI_SuperColby_20261121_animated_blender_rigify_basic_human_All_animation.glb'],
    [data.animPete, 'assets/meshy/Meshy_AI_Parkway_Pete_Remeshed_20261121_animated_blender_rigify_basic_human_All_animation.glb'],
    [data.animMelanie, 'assets/meshy/melanie_merged.glb'],
  ];
  for (const [graph, rel] of pairs) {
    const full = path.join(ROOT, rel);
    const ctx = fs.existsSync(full)
      ? (() => {
          const m = gltfAnim.parseAnimGLB(new Uint8Array(fs.readFileSync(full)));
          return { clips: m.animations.map((a) => a.name), bones: m.nodes.map((n) => n.name) };
        })()
      : {};
    assert.deepEqual(animGraph.validateGraph(graph, ctx).errors, [], rel);
  }
});
