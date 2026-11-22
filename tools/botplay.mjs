#!/usr/bin/env node
// Deterministic 8-stage headless botplay runner for Colbdysseus QA.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STAGES } from '../src/core/defs.js';
import { createBot } from '../src/sim/autopilot.js';
import { loadGameDataNode } from '../src/sim/data.js';
import { createGame } from '../src/sim/game.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = await loadGameDataNode(ROOT);

function assertFiniteTree(val, p = '$') {
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) throw new Error(`Non-finite number at ${p}: ${val}`);
    return;
  }
  if (Array.isArray(val)) {
    for (let i = 0; i < val.length; i++) assertFiniteTree(val[i], `${p}[${i}]`);
    return;
  }
  if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) {
      if (k === 'level' || k === 'waterDef') continue;
      assertFiniteTree(v, `${p}.${k}`);
    }
  }
}

function runStage(stageIdx, seed = 1, maxFrames = 3600) {
  const game = createGame({ seed, data, startStage: stageIdx, initialMode: 'play' });
  const bot = createBot();
  let peakEnemiesCleared = 0;
  const startEnemies = game.getState().enemies.length;

  for (let f = 0; f < maxFrames; f++) {
    const st = game.getState();
    assertFiniteTree({ player: st.player, boss: st.boss, boat: st.boat, score: st.score });
    if (st.mode === 'stage_clear' || st.mode === 'victory' || st.mode === 'gameover') break;
    const inp = bot.decide(st);
    game.step(inp);
    const after = game.getState();
    peakEnemiesCleared = Math.max(peakEnemiesCleared, after.enemies.filter((e) => e.dead).length);
  }

  const end = game.getState();
  return {
    stageIdx,
    id: STAGES[stageIdx].id,
    frames: end.frame,
    mode: end.mode,
    hp: end.player.hp,
    score: end.score,
    enemiesCleared: `${peakEnemiesCleared}/${startEnemies}`,
    bossHp: end.boss ? `${Math.round(end.boss.hp)}/${end.boss.maxHp}` : '-',
    valves: end.valves.length ? `${end.valves.filter((v) => v.sealed).length}/${end.valves.length}` : '-',
    hash: game.hash(),
  };
}

const rows = [];
for (let idx = 0; idx < STAGES.length; idx++) {
  rows.push(runStage(idx, 1, 3600));
}

// Determinism check on Stage 0 and Stage 5
const rep0 = runStage(0, 1, 3600);
const rep5 = runStage(5, 1, 3600);
const diff0 = runStage(0, 2, 3600);
if (rep0.hash !== rows[0].hash || rep5.hash !== rows[5].hash) {
  console.error('Determinism failure:', { rows0: rows[0].hash, rep0: rep0.hash, rows5: rows[5].hash, rep5: rep5.hash });
  process.exit(1);
}

console.table(rows);
console.log(`Determinism verified: stage0=${rep0.hash} (seed2=${diff0.hash}), stage5=${rep5.hash}`);
