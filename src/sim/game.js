// Pure deterministic 8-stage simulation for Colbdysseus (Node-safe, zero Three.js/DOM).
import {
  COSMETICS,
  DIFFICULTY,
  DT,
  EVENTS,
  GIFTS,
  ODES,
  QUIPS,
  STAGES,
  locoToCombatYaw,
} from '../core/defs.js';
import { createRng } from '../core/rng.js';
import * as ai3d from '../lib/ai3d.js';
import * as boss3d from '../lib/boss3d.js';
import * as bvh from '../lib/bvh.js';
import * as camera3d from '../lib/camera3d.js';
import * as collision3d from '../lib/collision3d.js';
import * as combat3d from '../lib/combat3d.js';
import * as level3d from '../lib/level3d.js';
import * as limb3d from '../lib/limb3d.js';
import * as locomotion3d from '../lib/locomotion3d.js';
import * as vfx3d from '../lib/vfx3d.js';

const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const r4 = (v) => Math.round(v * 1e4) / 1e4;

function fnvHash(obj) {
  const s = JSON.stringify(obj);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function createGame({
  seed = 1,
  bus = null,
  data,
  startStage = 0,
  difficulty = 'normal',
  cosmetic = 'classic',
  initialMode = 'title',
} = {}) {
  if (!data) throw new Error('createGame requires loaded gameplay data bundle');

  // Cache baked levels once so reset/stage swaps are instant
  const bakedCache = data.levels.map((lv) => level3d.bake(lv, { locomotion: data.locomotion }));
  const worldCache = bakedCache.map((bk) => bvh.asWorld(bk.bvh));

  let rng = createRng(seed);
  let mode = initialMode;
  let stageIdx = clamp(startStage, 0, STAGES.length - 1);
  let diffKey = DIFFICULTY[difficulty] ? difficulty : 'normal';
  let cosmeticKey = COSMETICS[cosmetic] ? cosmetic : 'classic';
  let frame = 0;
  let time = 0;
  let score = 0;
  let caps = 0;
  let museTokens = 0;
  const unlockedOdes = new Set();
  const gifts = new Set(['oar_strike']);

  // Stage-scoped mutable state
  let level = null;
  let baked = null;
  let colWorld = null;
  let loco = null;
  let cam = null;
  let combatWorld = null;
  let playerFighter = null;
  let enemies = [];
  let aiGroup = null;
  let bossState = null;
  let bossDef = null;
  let bossLimbs = null;
  let bossFlags = {};
  let bossHitSeq = {};
  let valves = [];
  let shrines = [];
  let pickups = [];
  let npcs = [];
  let hazards = [];
  let lockTargetId = null;

  let stamina = 100;
  const maxStamina = 100;
  let fogMeter = 0;
  let slowActive = false;
  let slowMeter = 100;
  const maxSlowMeter = 100;
  let slowAccum = 0;
  let grappleCd = 0;
  let allyState = { active: false, kind: 'kujo', pos: [0, 0, 0], yaw: 0, timer: 0, cooldown: 0, maxCooldown: 6.5 };
  let boatState = { pos: [0, 0, 0], yaw: 0, speed: 0, throttle: 0, anchored: false, anchorPos: null };
  let boatMode = false;
  let stageCleared = false;
  let prompt = null;
  let subtitle = null;
  let stageClearTimer = 0;
  let prevHp = 120;
  let prevMoves = new Set();

  const emit = (type, payload) => {
    if (bus) bus.emit(type, payload);
  };
  const say = (speaker, text, ttl = 4.5) => {
    subtitle = { speaker, text, ttl };
    emit(EVENTS.SUBTITLE, subtitle);
  };
  const playSfx = (name, opts = {}) => emit(EVENTS.SFX, { name, ...opts });
  const spawnFx = (kind, pos, color) => emit(EVENTS.FX, { kind, pos: [...pos], color });

  function syncPlayerMaxHp() {
    if (!playerFighter) return;
    const bonus = Math.min(40, (gifts.size - 1) * 8);
    playerFighter.maxHp = data.combatColby.maxHp + bonus;
    playerFighter.hp = Math.min(playerFighter.maxHp, playerFighter.hp + bonus);
  }

  function grantGift(id) {
    if (!id || gifts.has(id)) return;
    gifts.add(id);
    playSfx('gift_unlock');
    const g = GIFTS[id];
    if (g) say('Gift of the Gods', `Acquired ${g.name}! ${g.desc}`, 5.2);
    emit(EVENTS.GIFT, { id, gift: g });
  }

  function grantAllPriorGifts(idx) {
    for (const g of Object.values(GIFTS)) {
      if (g.stage < idx) gifts.add(g.id);
    }
  }

  function aiConfigFor(sp) {
    if (sp.config === 'ai-pete' || sp.archetype === 'pete') return data.aiPete;
    if (sp.config === 'ai-ranged' || sp.archetype === 'siren_tower' || sp.archetype === 'forge_sorceress') return data.aiRanged;
    if (sp.config === 'ai-charger' || sp.archetype === 'gantry_cyclops' || sp.archetype === 'suitor_gull') return data.aiCharger;
    return data.aiGrunt;
  }

  function loadStage(idx) {
    stageIdx = clamp(idx, 0, STAGES.length - 1);
    grantAllPriorGifts(stageIdx);
    rng = createRng(seed + stageIdx * 997);
    level = data.levels[stageIdx];
    baked = bakedCache[stageIdx];
    colWorld = worldCache[stageIdx];

    const diff = DIFFICULTY[diffKey];
    const startSp = level.spawns.find((s) => s.kind === 'player') || { pos: [0, 0, -10], yaw: 0 };
    const startYaw = ((startSp.yaw || 0) * Math.PI) / 180;

    loco = locomotion3d.createLocomotion(data.locomotion, {
      pos: [...startSp.pos],
      yaw: startYaw,
    });
    cam = camera3d.createCamera(data.camera, {
      target: startSp.pos,
      yaw: startYaw,
    });

    playerFighter = combat3d.createFighter(data.combatColby, {
      id: 'colby',
      team: 'player',
      pos: [...startSp.pos],
      yaw: locoToCombatYaw(startYaw),
    });
    syncPlayerMaxHp();
    playerFighter.hp = playerFighter.maxHp;
    prevHp = playerFighter.hp;

    enemies = [];
    const fighters = [playerFighter];
    let eIdx = 0;
    for (const sp of level.spawns) {
      if (sp.kind !== 'enemy') continue;
      const arch = sp.archetype || 'lotus_patron';
      const fDef = data.combatEnemies[arch] || data.combatEnemies.lotus_patron;
      const eYaw = ((sp.yaw || 0) * Math.PI) / 180;
      const fighter = combat3d.createFighter(fDef, {
        id: sp.id,
        team: 'enemies',
        pos: [...sp.pos],
        yaw: locoToCombatYaw(eYaw),
      });
      fighter.maxHp = Math.round(fighter.maxHp * diff.enemyHpMult);
      fighter.hp = fighter.maxHp;
      fighters.push(fighter);

      const rawAi = aiConfigFor(sp);
      const normAi = ai3d.normalizeConfig(rawAi);
      const agent = ai3d.createAgent({
        id: sp.id,
        config: sp.config || arch,
        role: normAi.role,
        pos: [...sp.pos],
        facing: [-Math.sin(eYaw), 0, -Math.cos(eYaw)],
        seed: seed + 101 + eIdx * 37,
        hp: fighter.hp,
        maxHp: fighter.maxHp,
      });
      const char = collision3d.createCharacter({
        pos: [...sp.pos],
        radius: normAi.stats.radius,
        height: 1.65,
        stepHeight: 0.4,
      });
      enemies.push({
        id: sp.id,
        archetype: arch,
        name: arch.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        isMiniBoss: ['pete', 'gantry_cyclops', 'forge_sorceress'].includes(arch),
        aiCfg: normAi,
        agent,
        char,
        fighter,
        yaw: eYaw,
        dead: false,
        stealthHidden: false,
      });
      eIdx++;
    }

    combatWorld = combat3d.createWorld({
      fighters,
      seed: seed + stageIdx * 31,
      groundY: null,
    });
    aiGroup = ai3d.createGroup({ id: `stage_${stageIdx}`, maxAttackers: 2, ttl: 1.6 });

    // Boss Setup (L6A Waste Beast, L6B Whirlpool Maw)
    bossState = null;
    bossDef = null;
    bossLimbs = null;
    bossFlags = {};
    bossHitSeq = {};
    valves = [];
    shrines = [];
    pickups = [];
    npcs = [];
    hazards = (level.hazards || []).map((h) => ({ ...h, active: h.startActive !== false, level: 0 }));

    const bossSpawn = level.spawns.find((s) => s.kind === 'boss');
    if (bossSpawn) {
      bossDef = bossSpawn.boss === 'whirlpool-maw' ? data.bossWhirlpool : data.bossWasteBeast;
      bossState = boss3d.createBoss(bossDef, seed + stageIdx * 71);
      if (bossDef.id === 'waste-beast') {
        const limbRoots = {
          lion_head: { cfg: data.limbGoat, pos: [0, 2.2, -3.2], dir: [0, 0.35, -1] },
          goat_pale: { cfg: data.limbGoat, pos: [2.4, 1.8, -1.2], dir: [0.8, 0.4, -0.3] },
          goat_dark: { cfg: data.limbGoat, pos: [-2.4, 1.8, -1.2], dir: [-0.8, 0.4, -0.3] },
          snake_left: { cfg: data.limbSnake, pos: [-3.0, 1.6, 1.8], dir: [-0.8, 0.5, 0.5] },
          snake_right: { cfg: data.limbSnake, pos: [3.0, 1.6, 1.8], dir: [0.8, 0.5, 0.5] },
          tail_whip: { cfg: data.limbTail, pos: [0, 1.4, 3.0], dir: [0, 0.4, 1] },
        };
        bossLimbs = {};
        for (const [pid, spec] of Object.entries(limbRoots)) {
          const cfg = { ...spec.cfg, id: pid, root: { pos: spec.pos, dir: spec.dir } };
          bossLimbs[pid] = { cfg, st: limb3d.createLimb(cfg, seed + pid.length * 19), severed: false };
        }
      }
    }

    // Pickups, NPCs, Props (Valves, Shrines, Pilings)
    for (const sp of level.spawns) {
      if (sp.kind === 'pickup') {
        pickups.push({
          id: sp.id,
          item: sp.item || 'bottlecap',
          pos: [...sp.pos],
          collected: false,
        });
      } else if (sp.kind === 'npc') {
        npcs.push({
          id: sp.id,
          archetype: sp.archetype || 'kujo',
          name: sp.archetype || 'ally',
          pos: [...sp.pos],
          yaw: ((sp.yaw || 0) * Math.PI) / 180,
          freed: sp.archetype !== 'melanie',
        });
        if (sp.archetype === 'crab_shrine') {
          shrines.push({ id: sp.id, kind: 'crab_shrine', pos: [...sp.pos], done: false, label: 'Restore Crab Curse [F]' });
        } else if (sp.archetype === 'memorial_lantern') {
          shrines.push({ id: sp.id, kind: 'memorial_lantern', pos: [...sp.pos], done: false, label: 'Light Memorial Lantern [F]' });
        } else if (sp.archetype === 'oracle') {
          shrines.push({ id: sp.id, kind: 'oracle', pos: [...sp.pos], done: false, label: 'Consult Harbor Oracle [F]' });
        } else if (sp.archetype === 'melanie' && stageIdx === 7) {
          shrines.push({ id: sp.id, kind: 'melanie_rescue', pos: [...sp.pos], done: false, label: 'Free Lady Melanie [F]' });
        }
      } else if (sp.kind === 'prop') {
        if (sp.archetype === 'egg_valve') {
          valves.push({
            id: sp.id,
            part: sp.part || 'lion_head',
            pos: [...sp.pos],
            sealed: false,
            label: `Seal ${(sp.part || 'egg').replace('_', ' ')} Valve [F]`,
          });
        } else if (sp.archetype === 'gas_flare') {
          shrines.push({ id: sp.id, kind: 'gas_flare', pos: [...sp.pos], done: false, label: 'Ignite Gold Egg Flare [F]' });
        } else if (sp.archetype === 'piling_anchor') {
          shrines.push({ id: sp.id, kind: 'piling_anchor', pos: [...sp.pos], done: false, label: 'Grapple Anchor [RMB]' });
        }
      }
    }

    stamina = maxStamina;
    fogMeter = 0;
    slowActive = false;
    slowMeter = maxSlowMeter;
    slowAccum = 0;
    grappleCd = 0;
    allyState = {
      active: false,
      kind: stageIdx >= 5 && stageIdx <= 6 ? 'tripper' : 'kujo',
      pos: [...startSp.pos],
      yaw: startYaw,
      timer: 0,
      cooldown: 0,
      maxCooldown: 6.5,
    };
    boatMode = stageIdx === 6;
    boatState = { pos: [...startSp.pos], yaw: startYaw, speed: 0, throttle: 0, anchored: false, anchorPos: null };
    stageCleared = false;
    stageClearTimer = 0;
    lockTargetId = null;
    prompt = null;
    prevMoves = new Set();

    const lines = QUIPS[`stage${stageIdx}`];
    if (lines?.length) say(lines[0].speaker, lines[0].text, 4.8);
    emit(EVENTS.STAGE_CHANGE, { stageIdx, stage: STAGES[stageIdx] });
  }

  loadStage(stageIdx);

  function getWaterEnv() {
    if (stageIdx !== 6) return null;
    return (pos) => ({
      surfaceY: vfx3d.surfaceHeight(data.vfxWhirlpool, pos[0], pos[2], time),
      flow: [0, 0, 0],
    });
  }

  function findLockCandidates() {
    const out = [];
    for (const e of enemies) {
      if (!e.dead) out.push({ id: e.id, pos: [e.char.pos[0], e.char.pos[1] + 1.0, e.char.pos[2]], label: e.name });
    }
    if (bossState && !bossState.defeated) {
      for (const p of bossDef.parts || []) {
        if (!bossState.parts[p.id]?.alive) continue;
        const tip = bossLimbs?.[p.id]?.st.joints.at(-1) || p.pos;
        out.push({ id: `boss:${p.id}`, pos: [tip[0], tip[1], tip[2]], label: p.id.replace('_', ' ') });
      }
      if (boss3d.coreExposed(bossDef, bossState)) {
        out.push({ id: 'boss:core', pos: [0, 1.1, 0], label: 'Boss Core' });
      }
    }
    return out;
  }

  function dealPlayerAttackToBoss(dmg, reach = 3.2, hitId = 'melee') {
    if (!bossState || bossState.defeated) return [];
    const hits = [];
    const pPos = loco.character.pos;
    const fwd = locomotion3d.forward(loco.yaw);
    const probe = [pPos[0] + fwd[0] * 1.1, pPos[1] + 0.9, pPos[2] + fwd[2] * 1.1];
    const diff = DIFFICULTY[diffKey];

    // Check parts first
    for (const p of bossDef.parts || []) {
      const ps = bossState.parts[p.id];
      if (!ps?.alive) continue;
      const tip = bossLimbs?.[p.id]?.st.joints.at(-1);
      const dBase = dist2(probe, p.pos);
      const dTip = tip ? dist2(probe, tip) : 999;
      if (Math.min(dBase, dTip) <= reach + (p.radius || 1.2)) {
        const key = `${hitId}:${p.id}`;
        if (bossHitSeq[key]) continue;
        bossHitSeq[key] = true;
        const weak = boss3d.weakOpen(bossDef, bossState, p.id);
        hits.push({ part: p.id, damage: dmg * diff.dmgDealtMult, weak });
        spawnFx(weak ? 'heavy' : 'hit', tip || p.pos, weak ? '#facc15' : '#60a5fa');
        playSfx(weak ? 'hit_heavy' : 'hit_light');
        camera3d.addTrauma(cam, weak ? 0.35 : 0.16);
      }
    }

    // Check core
    if (boss3d.coreExposed(bossDef, bossState)) {
      const corePos = bossDef.core?.pos || [0, 0, 0];
      if (dist2(probe, corePos) <= reach + (bossDef.core?.radius || 2.0)) {
        const key = `${hitId}:core`;
        if (!bossHitSeq[key]) {
          bossHitSeq[key] = true;
          hits.push({ part: 'core', damage: dmg * diff.dmgDealtMult, weak: true });
          spawnFx('heavy', [corePos[0], 1.1, corePos[2]], '#fde047');
          playSfx('hit_heavy');
          camera3d.addTrauma(cam, 0.35);
        }
      }
    }
    return hits;
  }

  function performGrapple() {
    if (grappleCd > 0) return;
    if (!gifts.has('grapple_rope') && stageIdx !== 6) return;
    grappleCd = 0.7;
    playSfx('grapple');
    const pPos = loco.character.pos;
    const fwd = locomotion3d.forward(loco.yaw);

    // 1. Grapple unsealed valve
    for (const v of valves) {
      if (!v.sealed && dist2(pPos, v.pos) <= 10.5) {
        sealValve(v);
        return;
      }
    }
    // 2. Harpoon boss part at medium range
    if (bossState && !bossState.defeated) {
      for (const p of bossDef.parts || []) {
        if (!bossState.parts[p.id]?.alive) continue;
        const tip = bossLimbs?.[p.id]?.st.joints.at(-1) || p.pos;
        if (dist2(pPos, tip) <= 11 || dist2(pPos, p.pos) <= 11) {
          const weak = boss3d.weakOpen(bossDef, bossState, p.id);
          const dmg = (weak ? 22 : 12) * DIFFICULTY[diffKey].dmgDealtMult;
          const r = boss3d.step(bossState, bossDef, {
            target: { pos: pPos, invulnerable: loco.invulnerable, resisting: boatState.anchored, radius: 0.42 },
            hits: [{ part: p.id, damage: dmg, weak }],
            commands: weak ? [{ type: 'stun', part: p.id, seconds: 2.2, cause: 'harpoon' }] : [],
          });
          handleBossEvents(r.events);
          spawnFx('hit', tip, '#fde047');
          return;
        }
      }
      if (boss3d.coreExposed(bossDef, bossState) && dist2(pPos, bossDef.core?.pos || [0, 0, 0]) <= 11) {
        const r = boss3d.step(bossState, bossDef, {
          target: { pos: pPos, invulnerable: loco.invulnerable, resisting: boatState.anchored, radius: 0.42 },
          hits: [{ part: 'core', damage: 24 * DIFFICULTY[diffKey].dmgDealtMult, weak: true }],
        });
        handleBossEvents(r.events);
        spawnFx('heavy', [0, 1.1, 0], '#fde047');
        return;
      }
    }
    // 3. Pull nearest enemy in front
    let bestE = null;
    let bestD = 12;
    for (const e of enemies) {
      if (e.dead) continue;
      const d = dist2(pPos, e.char.pos);
      if (d < bestD) {
        const dx = (e.char.pos[0] - pPos[0]) / Math.max(0.1, d);
        const dz = (e.char.pos[2] - pPos[2]) / Math.max(0.1, d);
        if (dx * fwd[0] + dz * fwd[2] > 0.2) {
          bestD = d;
          bestE = e;
        }
      }
    }
    if (bestE) {
      bestE.fighter.hp = Math.max(0, bestE.fighter.hp - 12);
      bestE.fighter.state = 'hitstun';
      bestE.fighter.stun = 18;
      // Pull enemy slightly toward Colby
      const pull = [pPos[0] - bestE.char.pos[0], 0, pPos[2] - bestE.char.pos[2]];
      collision3d.moveAndSlide(bestE.char, [pull[0] * 1.4, -2, pull[2] * 1.4], DT * 4, colWorld);
      spawnFx('hit', bestE.char.pos, '#fde047');
      if (bestE.fighter.hp <= 0) markEnemyDead(bestE);
    }
  }

  function sealValve(v) {
    if (v.sealed) return;
    v.sealed = true;
    playSfx('valve_turn');
    playSfx('egg_bell');
    spawnFx('pickup', v.pos, '#facc15');
    score += 120;
    emit(EVENTS.VALVE_SEALED, { id: v.id, part: v.part });
    if (bossState && !bossState.defeated) {
      const sealedCount = valves.filter((x) => x.sealed).length;
      if (sealedCount >= 3) bossFlags.sealed = true;
      const r = boss3d.step(bossState, bossDef, {
        target: { pos: loco.character.pos, invulnerable: loco.invulnerable, radius: 0.42 },
        commands: [
          { type: 'stun', part: v.part, seconds: 5.0, cause: 'valve' },
          ...(sealedCount >= 3 ? [{ type: 'flag', name: 'sealed', value: true }] : []),
        ],
      });
      handleBossEvents(r.events);
      say('Tripper Dipper', sealedCount >= 3
        ? 'Three valves sealed! The Waste Beast can no longer regrow its heads!'
        : `Valve sealed (${sealedCount}/${valves.length})! ${v.part.replace('_', ' ')} stunned!`, 3.6);
    }
  }

  function callAlly() {
    if (allyState.cooldown > 0) return;
    allyState.active = true;
    allyState.timer = 1.6;
    allyState.cooldown = allyState.maxCooldown;
    playSfx('ally_call');

    const pPos = loco.character.pos;
    allyState.pos = [pPos[0] - 1.2, pPos[1] + 0.5, pPos[2] - 1.2];

    if (stageIdx === 5) {
      // Tripper Dipper helps seal nearest valve or blasts boss part
      const unsealed = valves.find((v) => !v.sealed);
      if (unsealed) {
        allyState.pos = [...unsealed.pos];
        sealValve(unsealed);
        spawnFx('emerald', unsealed.pos);
        return;
      }
      if (bossState && !bossState.defeated) {
        const alivePart = (bossDef.parts || []).find((p) => bossState.parts[p.id]?.alive);
        if (alivePart) {
          const r = boss3d.step(bossState, bossDef, {
            target: { pos: pPos, invulnerable: loco.invulnerable, radius: 0.42 },
            hits: [{ part: alivePart.id, damage: 24, weak: true }],
            commands: [{ type: 'stun', part: alivePart.id, seconds: 3.0, cause: 'tripper' }],
          });
          handleBossEvents(r.events);
          spawnFx('emerald', alivePart.pos);
          say('Tripper Dipper', 'Emerald chain construct—SMASH!', 3.0);
        }
      }
      return;
    }

    // Kujo / Tripper burst against nearest enemies
    let hits = 0;
    for (const e of enemies) {
      if (e.dead) continue;
      if (dist2(pPos, e.char.pos) <= 11.0) {
        e.fighter.hp = Math.max(0, e.fighter.hp - 26);
        e.fighter.state = 'stagger';
        e.fighter.stun = 35;
        spawnFx('emerald', e.char.pos);
        hits++;
        if (e.fighter.hp <= 0) markEnemyDead(e);
      }
    }
    if (stageIdx === 6 && bossState && !bossState.defeated) {
      const tgt = boss3d.coreExposed(bossDef, bossState) ? 'core' : 'throat';
      const r = boss3d.step(bossState, bossDef, {
        target: { pos: pPos, invulnerable: loco.invulnerable, resisting: true, radius: 0.42 },
        hits: [{ part: tgt, damage: 22, weak: true }],
      });
      handleBossEvents(r.events);
      spawnFx('emerald', [0, 1, 0]);
    }
    if (hits > 0) say('Kujo', 'WOOF! Super Bust-In Charge!!', 2.6);
  }

  function handleInteract() {
    const pPos = loco.character.pos;
    // Valves
    for (const v of valves) {
      if (!v.sealed && dist2(pPos, v.pos) <= 3.0) {
        sealValve(v);
        return true;
      }
    }
    // Shrines & contextual interactables
    for (const sh of shrines) {
      if (sh.kind === 'piling_anchor') continue;
      if (sh.done) continue;
      if (dist2(pPos, sh.pos) <= 3.2) {
        if (sh.kind === 'memorial_lantern') {
          sh.done = true;
          playSfx('memorial_chime');
          spawnFx('pickup', sh.pos, '#fbbf24');
          score += 200;
          say('The Muse', ODES[2].text, 5.5);
          return true;
        }
        if (sh.kind === 'crab_shrine') {
          sh.done = true;
          playSfx('crab_skitter');
          spawnFx('emerald', sh.pos);
          score += 150;
          say('Kujo', 'WOOF! My paws are back! No more crab pinchers!', 3.6);
          return true;
        }
        if (sh.kind === 'oracle') {
          sh.done = true;
          playSfx('muse_ode');
          spawnFx('pickup', sh.pos, '#38bdf8');
          grantGift('map_home');
          score += 250;
          return true;
        }
        if (sh.kind === 'gas_flare') {
          if (!bossState || bossState.phaseIdx < 2) {
            say('Tripper Dipper', 'Hold off—ignite the Gas Flare in Phase 3 to finish the Waste Beast!', 3.2);
            return false;
          }
          sh.done = true;
          playSfx('flare_blast');
          spawnFx('flare', [0, 1, 0]);
          camera3d.addTrauma(cam, 0.65);
          grantGift('gold_egg_flare');
          const r = boss3d.step(bossState, bossDef, {
            target: { pos: pPos, invulnerable: loco.invulnerable, radius: 0.42 },
            hits: [{ part: 'core', damage: 85, weak: true }],
            commands: [{ type: 'stunAll', seconds: 4.5 }],
          });
          handleBossEvents(r.events);
          return true;
        }
        if (sh.kind === 'melanie_rescue') {
          const aliveEnemies = enemies.filter((e) => !e.dead).length;
          if (aliveEnemies > 0) {
            say('Lady Melanie', `Clear those ${aliveEnemies} suitors first so we can get off this dock!`, 3.2);
            return false;
          }
          sh.done = true;
          triggerVictory();
          return true;
        }
      }
    }
    return false;
  }

  function markEnemyDead(e) {
    if (e.dead) return;
    e.dead = true;
    e.fighter.state = 'dead';
    score += e.isMiniBoss ? 400 : 100;
    spawnFx('heavy', e.char.pos, '#fb923c');
    playSfx('hit_heavy');
    if (stageIdx === 1 && e.archetype === 'gantry_cyclops') grantGift('grapple_rope');
    if (stageIdx === 3 && e.archetype === 'forge_sorceress') grantGift('moly_root');
  }

  function handleBossEvents(evs) {
    for (const ev of evs) {
      if (ev.type === 'telegraph') {
        if (bossLimbs && bossLimbs[ev.owner]) {
          const lb = bossLimbs[ev.owner];
          const motionId = lb.cfg.motions.sweep && ev.attack.includes('sweep') ? 'sweep'
            : lb.cfg.motions.slam && ev.attack.includes('ram') ? 'slam'
            : 'bite';
          limb3d.step(lb.st, lb.cfg, { target: loco.character.pos, command: { motion: motionId, target: loco.character.pos } });
        }
        playSfx(ev.attack.includes('gulp') ? 'whirlpool_gulp' : ev.attack.includes('spit') ? 'spit' : 'roar');
      } else if (ev.type === 'partDown') {
        playSfx('egg_bell');
        spawnFx('heavy', [0, 1.5, 0], '#fbbf24');
        camera3d.addTrauma(cam, 0.45);
        if (bossLimbs && bossLimbs[ev.part]) {
          limb3d.severLimb(bossLimbs[ev.part].cfg, bossLimbs[ev.part].st, 2);
          bossLimbs[ev.part].severed = true;
        }
      } else if (ev.type === 'regrow') {
        if (bossLimbs && bossLimbs[ev.part]) {
          const lb = bossLimbs[ev.part];
          lb.st = limb3d.createLimb(lb.cfg, seed + ev.f);
          lb.severed = false;
        }
      } else if (ev.type === 'phase') {
        emit(EVENTS.BOSS_PHASE, ev);
        playSfx('roar');
        camera3d.addTrauma(cam, 0.5);
        say('The Muse', `${bossDef.name} enters ${ev.phase.toUpperCase()}!`, 4.0);
      } else if (ev.type === 'defeated') {
        stageCleared = true;
        score += 1200;
        playSfx('victory');
        if (stageIdx === 5) grantGift('gold_egg_flare');
        stageClearTimer = 1.6;
      }
    }
  }

  function triggerVictory() {
    mode = 'victory';
    unlockedOdes.add(7);
    playSfx('victory');
    const lines = QUIPS.victory;
    say(lines[0].speaker, lines[0].text, 6.0);
    emit(EVENTS.VICTORY, { score, caps, odes: unlockedOdes.size });
    emit(EVENTS.MODE_CHANGE, { mode });
  }

  function advanceStage() {
    if (stageIdx < STAGES.length - 1) {
      loadStage(stageIdx + 1);
      mode = 'play';
      emit(EVENTS.MODE_CHANGE, { mode });
    } else {
      triggerVictory();
    }
  }

  function checkExitAndObjectives() {
    const pPos = loco.character.pos;
    if (stageIdx === 5 || stageIdx === 6) {
      if (stageCleared && stageClearTimer > 0) {
        stageClearTimer -= DT;
        if (stageClearTimer <= 0) {
          mode = 'stage_clear';
          emit(EVENTS.MODE_CHANGE, { mode });
        }
      }
      return;
    }

    const aliveEnemies = enemies.filter((e) => !e.dead);
    const exitTrig = (level.triggers || []).find((t) => t.event === 'exit.stage');

    if (stageIdx === 7) {
      // Epilogue clears when suitors/Pete down and Melanie rescued
      if (aliveEnemies.length === 0 && !stageCleared) {
        const mel = shrines.find((s) => s.kind === 'melanie_rescue');
        if (mel && dist2(pPos, mel.pos) <= 2.4) {
          mel.done = true;
          triggerVictory();
        }
      }
      return;
    }

    // Check if stage requirements met when crossing exit trigger (or auto-clear when all cleared near exit)
    const miniAlive = aliveEnemies.some((e) => e.isMiniBoss);
    const exitReady = !miniAlive && (stageIdx !== 4 || shrines.every((s) => s.done));
    if (exitReady && exitTrig && dist2(pPos, exitTrig.pos) <= 3.0 && !stageCleared) {
      stageCleared = true;
      unlockedOdes.add(stageIdx);
      playSfx('victory');
      mode = 'stage_clear';
      emit(EVENTS.MODE_CHANGE, { mode });
    }
  }

  function updatePrompt() {
    const pPos = loco.character.pos;
    prompt = null;
    for (const v of valves) {
      if (!v.sealed && dist2(pPos, v.pos) <= 3.0) {
        prompt = v.label;
        return;
      }
    }
    for (const sh of shrines) {
      if (sh.done) continue;
      if (sh.kind === 'piling_anchor') {
        if (stageIdx === 6 && dist2(pPos, sh.pos) <= 5.0) {
          prompt = sh.label;
          return;
        }
        continue;
      }
      if (dist2(pPos, sh.pos) <= 3.2) {
        prompt = sh.label;
        return;
      }
    }
    const exitTrig = (level.triggers || []).find((t) => t.event === 'exit.stage');
    if (exitTrig && dist2(pPos, exitTrig.pos) <= 4.0) {
      const miniAlive = enemies.some((e) => !e.dead && e.isMiniBoss);
      prompt = miniAlive ? 'Defeat the Stage Boss before sailing onward!' : 'Dock Reached — Sailing to Next Harbor!';
    }
  }

  function step(input = {}) {
    if (mode !== 'play' && mode !== 'boat_leg') return;
    frame++;
    time = frame * DT;
    if (subtitle && subtitle.ttl > 0) subtitle.ttl = Math.max(0, subtitle.ttl - DT);
    if (grappleCd > 0) grappleCd = Math.max(0, grappleCd - DT);
    if (allyState.cooldown > 0) allyState.cooldown = Math.max(0, allyState.cooldown - DT);
    if (allyState.active) {
      allyState.timer -= DT;
      if (allyState.timer <= 0) allyState.active = false;
    }

    // 1. Cunning Slow-Time [Q]
    if (input.cunning && !slowActive && slowMeter >= 35) {
      slowActive = true;
      playSfx('cunning_slow');
    }
    if (slowActive) {
      slowMeter = Math.max(0, slowMeter - 24 * DT);
      if (slowMeter <= 0) slowActive = false;
    } else {
      slowMeter = Math.min(maxSlowMeter, slowMeter + 8 * DT);
    }

    // 2. Lock-on toggle [Tab]
    if (input.lockToggle) {
      if (lockTargetId) {
        lockTargetId = null;
      } else {
        const cands = findLockCandidates();
        const best = camera3d.pickLockTarget(
          loco.character.pos,
          locolocationForward(loco.yaw),
          cands,
          data.camera,
        );
        lockTargetId = best ? best.id : null;
      }
    }
    const lockObj = lockTargetId ? findLockCandidates().find((c) => c.id === lockTargetId) || null : null;
    if (!lockObj) lockTargetId = null;

    // 3. Stealth cover & hazards check
    const pPos = loco.character.pos;
    const inStealth = (level.triggers || []).some((t) => t.event === 'stealth.cover' && dist2(pPos, t.pos) <= (t.radius || 2.5));
    let fogHit = false;
    let windVec = [0, 0, 0];
    for (const h of hazards) {
      if (!h.active) continue;
      const inHaz = h.shape === 'cylinder'
        ? dist2(pPos, h.pos) <= (h.radius || 2) && Math.abs(pPos[1] - h.pos[1]) <= (h.height || 2)
        : Math.abs(pPos[0] - h.pos[0]) <= (h.size?.[0] || 2) * 0.5 && Math.abs(pPos[2] - h.pos[2]) <= (h.size?.[2] || 2) * 0.5;
      if (!inHaz) continue;
      if (h.tag === 'memory_fog') fogHit = true;
      if (h.tag === 'wind' && h.windForce) {
        windVec[0] += h.windForce[0];
        windVec[2] += h.windForce[2];
      }
      if ((h.kind === 'lava' || h.tag === 'muck' || h.kind === 'spikes') && h.dps > 0) {
        const immune = gifts.has('moly_root') && (h.tag === 'muck' || h.tag === 'gloop');
        if (!immune && !loco.invulnerable && pPos[1] <= h.pos[1] + 0.6) {
          playerFighter.hp = Math.max(0, playerFighter.hp - h.dps * DT * DIFFICULTY[diffKey].dmgTakenMult);
        }
      }
    }
    if (fogHit) fogMeter = Math.min(100, fogMeter + 22 * DT);
    else fogMeter = Math.max(0, fogMeter - (input.dodge ? 55 : 20) * DT);

    // 4. Anchoring on Stage 6B & Boss Vortex force
    let vortexForceVec = [0, 0, 0];
    let nearestPiling = null;
    if (stageIdx === 6) {
      let bd = 6.0;
      for (const sh of shrines) {
        if (sh.kind !== 'piling_anchor') continue;
        const d = dist2(pPos, sh.pos);
        if (d < bd) { bd = d; nearestPiling = sh; }
      }
      boatState.anchored = Boolean((input.grappleHeld || input.grapple) && nearestPiling);
      boatState.anchorPos = boatState.anchored ? [...nearestPiling.pos] : null;
      if (bossState && !bossState.defeated) {
        const hs = bossState.hazards?.whirl;
        const hDef = bossDef.hazards.find((h) => h.id === 'whirl');
        if (hs && hDef) {
          vortexForceVec = boss3d.vortexForce(hDef, hs, bossState.frame, pPos, boatState.anchored);
        }
      }
    }

    // 5. Player Locomotion & Cape Glide
    const cameraYaw = cam.yaw;
    const rawMx = clamp(input.moveX || 0, -1, 1);
    const rawMz = clamp(input.moveZ || 0, -1, 1);
    const cosC = Math.cos(cameraYaw);
    const sinC = Math.sin(cameraYaw);
    // W (moveZ = -1) moves away from camera along (-sin, -cos); D (moveX = +1) moves (+cos, -sin)
    let worldMx = rawMx * cosC + rawMz * sinC;
    let worldMz = -rawMx * sinC + rawMz * cosC;
    const mLen = Math.hypot(worldMx, worldMz);
    if (mLen > 1) {
      worldMx /= mLen;
      worldMz /= mLen;
    }
    const slowFogMult = fogMeter >= 80 ? 0.72 : 1.0;

    const locoRes = locomotion3d.stepLocomotion(
      loco,
      {
        moveX: worldMx * slowFogMult,
        moveZ: worldMz * slowFogMult,
        jump: Boolean(input.jump),
        jumpHeld: Boolean(input.jumpHeld),
        dodge: Boolean(input.dodge),
        sprint: Boolean(input.sprint),
      },
      DT,
      colWorld,
      {
        water: getWaterEnv(),
        force: () => [windVec[0] + vortexForceVec[0], 0, windVec[2] + vortexForceVec[2]],
      },
    );

    if (locoRes.events.includes('jump') || locoRes.events.includes('airJump')) playSfx('jump');
    if (locoRes.events.includes('dodge')) {
      playSfx('dodge');
      spawnFx('dodge', loco.character.pos);
    }

    // Supercat Cape Flight/Glide when holding Jump in air with stamina
    let flying = false;
    if (!loco.character.grounded && input.jumpHeld && loco.vy < -1.2 && stamina > 4) {
      flying = true;
      loco.vy = Math.max(-1.8, loco.vy + 18 * DT);
      stamina = Math.max(0, stamina - 26 * DT);
    } else if (loco.character.grounded) {
      stamina = Math.min(maxStamina, stamina + 38 * DT);
    }

    if (stageIdx === 6) {
      boatState.pos = [...loco.character.pos];
      boatState.yaw = loco.yaw;
      boatState.speed = Math.hypot(loco.hv[0], loco.hv[1]);
    }

    // 6. Pickups
    for (const pk of pickups) {
      if (pk.collected) continue;
      if (dist2(loco.character.pos, pk.pos) <= 1.75) {
        pk.collected = true;
        if (pk.item === 'heart_crab') {
          playerFighter.hp = Math.min(playerFighter.maxHp, playerFighter.hp + 34);
          score += 50;
          playSfx('pickup_crab');
          spawnFx('pickup', pk.pos, '#fb7185');
        } else if (pk.item === 'bottlecap') {
          caps += 1;
          score += 75;
          playSfx('pickup_cap');
          spawnFx('pickup', pk.pos, '#fbbf24');
        } else if (pk.item === 'muse_token') {
          museTokens += 1;
          score += 200;
          unlockedOdes.add(stageIdx);
          playSfx('muse_ode');
          spawnFx('pickup', pk.pos, '#38bdf8');
          say('Muse-Token', ODES[stageIdx]?.text || 'Ode unlocked!', 5.0);
        } else if (pk.item === 'gift_grapple') {
          grantGift('grapple_rope');
        } else if (pk.item === 'gift_earmuffs') {
          grantGift('earmuffs');
        } else if (pk.item === 'gift_moly') {
          grantGift('moly_root');
        } else if (pk.item === 'gift_map_home') {
          grantGift('map_home');
        } else if (pk.item === 'drum_bomb' && bossState && !bossState.defeated) {
          playSfx('flare_blast');
          spawnFx('flare', pk.pos);
          const part = bossState.parts.lip_east?.alive ? 'lip_east'
            : bossState.parts.lip_west?.alive ? 'lip_west' : 'throat';
          const r = boss3d.step(bossState, bossDef, {
            target: { pos: loco.character.pos, invulnerable: loco.invulnerable, resisting: boatState.anchored, radius: 0.42 },
            hits: [{ part, damage: 32, weak: true }],
          });
          handleBossEvents(r.events);
        }
      }
    }

    // 7. Actions: Interact [F], Grapple [RMB/G], Ally [E]
    if (input.interact) handleInteract();
    if (input.grapple) performGrapple();
    if (input.callAlly) callAlly();

    // 8. Sync Player & Enemies into Combat3D + AI3D (throttled when Cunning slowTime active)
    playerFighter.pos = [...loco.character.pos];
    playerFighter.yaw = locoToCombatYaw(loco.yaw);
    const combatInputs = {};
    if (input.light) combatInputs.colby = { action: 'light' };
    else if (input.heavy) combatInputs.colby = { action: 'heavy' };
    else if (input.special) combatInputs.colby = { action: 'special' };
    else if (input.dodge) combatInputs.colby = { action: 'dodge' };

    const enemyTimeScale = slowActive ? 0.42 : 1.0;
    slowAccum += enemyTimeScale;
    const stepEnemyAi = slowAccum >= 1 - 1e-9;
    if (stepEnemyAi) slowAccum -= 1;

    if (stepEnemyAi) {
      const activeEnemies = enemies.filter((e) => !e.dead);
      const agents = activeEnemies.map((e) => e.agent);
      const cfgMap = Object.fromEntries(activeEnemies.map((e) => [e.agent.config, e.aiCfg]));
      const intents = ai3d.tickAll(
        agents,
        cfgMap,
        {
          time,
          bvh: baked.bvh,
          nav: baked.nav,
          group: aiGroup,
          targets: [{ id: 'colby', pos: loco.character.pos, noise: inStealth ? 0 : 0.45 }],
        },
        DT,
      );

      for (const e of activeEnemies) {
        e.stealthHidden = inStealth;
        const I = intents[e.id];
        if (e.fighter.state === 'idle') {
          const spd = I.speed * e.aiCfg.stats.moveSpeed;
          const vx = I.moveDir[0] * spd;
          const vz = I.moveDir[2] * spd;
          collision3d.moveAndSlide(e.char, [vx, -6, vz], DT, colWorld);
          if (I.lookAt) {
            const dx = I.lookAt[0] - e.char.pos[0];
            const dz = I.lookAt[2] - e.char.pos[2];
            if (Math.hypot(dx, dz) > 0.05) {
              const targetYaw = Math.atan2(-dx, -dz);
              e.yaw += wrapAngle(targetYaw - e.yaw) * Math.min(1, e.aiCfg.stats.turnRate * DT);
            }
          }
          if (I.wantAttack && e.fighter.def.moves[I.wantAttack]) {
            combatInputs[e.id] = { action: I.wantAttack };
          }
        } else {
          // Keep grounded during combat move/hitstun
          collision3d.moveAndSlide(e.char, [0, -6, 0], DT, colWorld);
        }
        e.agent.pos = [...e.char.pos];
        e.agent.hp = e.fighter.hp;
        e.agent.time = time;
        e.fighter.pos = [...e.char.pos];
        e.fighter.yaw = locoToCombatYaw(e.yaw);
      }
    }

    const cEvents = combat3d.step(combatWorld, combatInputs);
    for (const ev of cEvents) {
      if (ev.type === 'move' && ev.who === 'colby' && ev.move !== 'dodge_roll') {
        playSfx('oar_swing');
        bossHitSeq = {};
      } else if (ev.type === 'hit') {
        const tgt = combatWorld.fighters.find((f) => f.id === ev.victim);
        if (tgt) {
          spawnFx('hit', tgt.pos, ev.who === 'colby' ? '#ffd43b' : '#ef4444');
          playSfx(ev.who === 'colby' ? 'hit_light' : 'hurt');
          if (ev.victim === 'colby') camera3d.addTrauma(cam, 0.25);
        }
      } else if (ev.type === 'death') {
        const deadEnemy = enemies.find((e) => e.id === ev.who);
        if (deadEnemy) markEnemyDead(deadEnemy);
      }
    }

    // Apply Earmuffs damage/slow shield against Siren projectiles on Stage 2
    if (stageIdx === 2 && gifts.has('earmuffs')) {
      playerFighter.status = playerFighter.status.filter((s) => s.type !== 'slow');
    }

    // Reflect combat3d lunge/knockback back onto character positions safely
    for (const e of enemies) {
      if (e.dead) continue;
      if (e.fighter.state === 'move' || e.fighter.state === 'hitstun' || e.fighter.state === 'stagger') {
        const dx = (e.fighter.pos[0] - e.char.pos[0]) / DT;
        const dz = (e.fighter.pos[2] - e.char.pos[2]) / DT;
        if (Math.hypot(dx, dz) > 0.01) collision3d.moveAndSlide(e.char, [dx, -6, dz], DT, colWorld);
      }
    }

    // 9. Boss3D + Limb3D step (Stages 5 & 6)
    if (bossState && !bossState.defeated) {
      let bossHits = [];
      if (playerFighter.state === 'move' && playerFighter.move) {
        const mDef = playerFighter.def.moves[playerFighter.move.id];
        if (mDef && playerFighter.move.frame > mDef.startup && playerFighter.move.frame <= mDef.startup + mDef.active && mDef.damage > 0) {
          bossHits = dealPlayerAttackToBoss(mDef.damage, 3.2, `${playerFighter.move.id}_${frame}`);
        }
      }

      if (stepEnemyAi || bossHits.length > 0) {
        const r = boss3d.step(bossState, bossDef, {
          target: {
            pos: loco.character.pos,
            invulnerable: loco.invulnerable || playerFighter.state === 'move' && playerFighter.move?.id === 'dodge_roll',
            resisting: boatState.anchored,
            radius: 0.42,
          },
          hits: bossHits,
          flags: bossFlags,
        });
        if (r.playerDamage > 0 && !loco.invulnerable) {
          playerFighter.hp = Math.max(0, playerFighter.hp - r.playerDamage * DIFFICULTY[diffKey].dmgTakenMult);
        }
        handleBossEvents(r.events);
      }

      if (bossLimbs) {
        for (const [pid, lb] of Object.entries(bossLimbs)) {
          limb3d.step(lb.st, lb.cfg, { target: loco.character.pos });
        }
      }
    }

    // Track HP damage SFX & Game Over
    if (playerFighter.hp < prevHp - 0.5) {
      playSfx('hurt');
      camera3d.addTrauma(cam, 0.25);
    }
    prevHp = playerFighter.hp;
    if (playerFighter.hp <= 0) {
      mode = 'gameover';
      emit(EVENTS.MODE_CHANGE, { mode });
      return;
    }

    // 10. Step Camera
    camera3d.stepCamera(
      cam,
      data.camera,
      {
        target: loco.character.pos,
        yawDelta: input.camYawDelta || 0,
        pitchDelta: input.camPitchDelta || 0,
        lock: lockObj ? lockObj.pos : null,
        aim: Boolean(input.grappleHeld),
      },
      colWorld,
      DT,
    );

    updatePrompt();
    checkExitAndObjectives();
  }

  function locolocationForward(yaw) {
    return locomotion3d.forward(yaw);
  }

  let acc = 0;
  function update(dt, input = {}) {
    acc = Math.min(acc + dt, DT * 4);
    while (acc >= DT) {
      step(input);
      acc -= DT;
    }
  }

  function getState() {
    const curStage = STAGES[stageIdx];
    const pPos = loco ? loco.character.pos : [0, 0, 0];
    return {
      mode,
      stageIdx,
      stage: curStage,
      time: r4(time),
      frame,
      difficulty: diffKey,
      cosmetic: cosmeticKey,
      score,
      caps,
      museTokens,
      unlockedOdes: [...unlockedOdes].sort((a, b) => a - b),
      gifts: [...gifts],
      objective: curStage.objectiveDefault,
      slowTime: {
        active: slowActive,
        frac: slowActive ? 1 : 0,
        meter: r4(slowMeter),
        maxMeter: maxSlowMeter,
      },
      fogMeter: r4(fogMeter),
      earmuffsActive: gifts.has('earmuffs'),
      boatMode,
      boat: {
        pos: [...boatState.pos],
        yaw: r4(boatState.yaw),
        speed: r4(boatState.speed),
        throttle: boatState.throttle,
        anchored: boatState.anchored,
        anchorPos: boatState.anchorPos,
      },
      player: {
        pos: pPos.map(r4),
        yaw: r4(loco.yaw),
        vel: loco.character.vel.map(r4),
        hp: r4(playerFighter.hp),
        maxHp: playerFighter.maxHp,
        stamina: r4(stamina),
        maxStamina,
        poise: r4(playerFighter.poise),
        maxPoise: playerFighter.maxPoise,
        state: !loco.character.grounded && loco.vy < -1.2 && stamina > 4 ? 'glide' : loco.state,
        combatState: playerFighter.state,
        moveId: playerFighter.move?.id || null,
        moveFrame: playerFighter.move?.frame || 0,
        invuln: loco.invulnerable,
        flying: !loco.character.grounded && loco.vy < 0 && stamina > 4,
        grounded: loco.character.grounded,
        cursed: false,
      },
      camera: { out: cam.out },
      lockTarget: lockTargetId ? findLockCandidates().find((c) => c.id === lockTargetId) || null : null,
      enemies: enemies.map((e) => ({
        id: e.id,
        archetype: e.archetype,
        name: e.name,
        pos: e.char.pos.map(r4),
        yaw: r4(e.yaw),
        hp: r4(e.fighter.hp),
        maxHp: e.fighter.maxHp,
        state: e.fighter.state,
        moveId: e.fighter.move?.id || null,
        dead: e.dead,
        isMiniBoss: e.isMiniBoss,
        stealthHidden: e.stealthHidden,
      })),
      boss: bossState
        ? {
            id: bossDef.id,
            name: bossDef.name,
            pos: [...(bossDef.pos || [0, 0, 0])],
            hp: r4(bossState.hp),
            maxHp: boss3d.coreHp(bossDef),
            phaseIdx: bossState.phaseIdx,
            phaseId: bossState.phaseId,
            coreExposed: boss3d.coreExposed(bossDef, bossState),
            defeated: bossState.defeated,
            enraged: bossState.enraged,
            parts: Object.fromEntries(
              (bossDef.parts || []).map((p) => {
                const ps = bossState.parts[p.id];
                return [
                  p.id,
                  {
                    id: p.id,
                    pos: [...p.pos],
                    hp: r4(ps.hp),
                    maxHp: p.hp,
                    alive: ps.alive,
                    stunned: boss3d.partStunned(bossState, p.id),
                    weakOpen: boss3d.weakOpen(bossDef, bossState, p.id),
                    severed: ps.severed,
                  },
                ];
              }),
            ),
            valvesSealed: valves.filter((v) => v.sealed).length,
            valvesTotal: valves.length,
          }
        : null,
      bossLimbs: bossLimbs
        ? Object.fromEntries(
            Object.entries(bossLimbs).map(([pid, lb]) => [
              pid,
              {
                joints: lb.st.joints,
                pose: limb3d.poseOf(lb.cfg, lb.st),
                radius: lb.cfg.radius,
                severed: lb.severed,
              },
            ]),
          )
        : null,
      bossTelegraphs: bossState
        ? bossState.attacks
            .filter((a) => a.stage === 'windup' || a.stage === 'active')
            .map((a) => ({ id: a.id, attack: a.attack, owner: a.owner, stage: a.stage, windup: a.windupF, t: a.t, zone: a.zone, warning: a.warning }))
        : [],
      valves,
      shrines,
      pickups,
      npcs,
      hazards,
      projectiles: combatWorld.projectiles.map((pr) => ({ pos: pr.pos, r: pr.r, kind: pr.kind })),
      ally: { ...allyState },
      waterDef: stageIdx === 6 ? data.vfxWhirlpool : stageIdx === 5 ? data.vfxMuck : null,
      prompt,
      subtitle,
      level,
    };
  }

  function hash() {
    const st = getState();
    return fnvHash({
      f: st.frame,
      stage: st.stageIdx,
      mode: st.mode,
      p: [st.player.pos, st.player.yaw, st.player.hp, st.player.state, st.player.combatState],
      e: st.enemies.map((x) => [x.id, x.pos, x.hp, x.dead]),
      b: st.boss ? [st.boss.hp, st.boss.phaseIdx, Object.values(st.boss.parts).map((z) => [z.hp, z.alive])] : null,
      score: st.score,
    });
  }

  return {
    step,
    update,
    getState,
    hash,
    startPlay(idx = 0, opts = {}) {
      if (opts.difficulty && DIFFICULTY[opts.difficulty]) diffKey = opts.difficulty;
      if (opts.cosmetic && COSMETICS[opts.cosmetic]) cosmeticKey = opts.cosmetic;
      frame = 0;
      time = 0;
      loadStage(idx);
      mode = 'play';
      emit(EVENTS.MODE_CHANGE, { mode });
    },
    advanceStage,
    setPhaseMode(m) {
      mode = m;
      emit(EVENTS.MODE_CHANGE, { mode });
    },
    setCosmetic(c) {
      if (COSMETICS[c]) cosmeticKey = c;
    },
    triggerVictory,
    reset(opts = {}) {
      if (opts.difficulty && DIFFICULTY[opts.difficulty]) diffKey = opts.difficulty;
      if (opts.cosmetic && COSMETICS[opts.cosmetic]) cosmeticKey = opts.cosmetic;
      loadStage(opts.stageIdx ?? stageIdx);
      mode = opts.mode ?? 'play';
      emit(EVENTS.MODE_CHANGE, { mode });
    },
  };
}
