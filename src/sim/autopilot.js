// Deterministic 8-stage autopilot bot for Colbdysseus QA & verification (Node-safe).
import * as boss3d from '../lib/boss3d.js';

const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);

export function createBot() {
  let stepCount = 0;

  function moveToward(camYaw, from, to, sprint = true) {
    const dx = to[0] - from[0];
    const dz = to[2] - from[2];
    const d = Math.hypot(dx, dz);
    if (d < 0.15) return { moveX: 0, moveZ: 0, sprint: false };
    // Invert game.js camera rotation: worldMx = rawMx*cosC + rawMz*sinC, worldMz = -rawMx*sinC + rawMz*cosC
    const ux = dx / d;
    const uz = dz / d;
    const cosC = Math.cos(camYaw);
    const sinC = Math.sin(camYaw);
    return {
      moveX: ux * cosC - uz * sinC,
      moveZ: ux * sinC + uz * cosC,
      sprint,
    };
  }

  return {
    decide(state) {
      stepCount++;
      const out = {
        moveX: 0, moveZ: 0,
        camYawDelta: 0, camPitchDelta: 0,
        jump: false, jumpHeld: false,
        dodge: false, light: false, heavy: false, special: false,
        interact: false, grapple: false, grappleHeld: false,
        cunning: false, callAlly: false, lockToggle: false, sprint: false,
      };
      if (state.mode !== 'play' && state.mode !== 'boat_leg') return out;

      const p = state.player.pos;
      const camYaw = state.camera?.out ? Math.atan2(state.camera.out.pos[0] - p[0], state.camera.out.pos[2] - p[2]) : 0;

      // 1. Dodge active boss telegraphs
      for (const tg of state.bossTelegraphs || []) {
        if (boss3d.zoneContains(tg.zone, p, 0.7)) {
          if (tg.zone.maxY !== undefined && tg.zone.maxY <= 0.9) {
            out.jump = true;
            out.jumpHeld = true;
          } else {
            const away = [p[0] + (p[0] - tg.zone.o[0]), p[1], p[2] + (p[2] - tg.zone.o[1])];
            Object.assign(out, moveToward(camYaw, p, away, true));
            if (stepCount % 18 === 0) out.dodge = true;
          }
          return out;
        }
      }

      // 2. Call ally / Cunning when fighting boss or group
      if (state.ally.cooldown <= 0 && stepCount % 45 === 0) out.callAlly = true;
      if (state.slowTime.meter >= 95 && state.boss && stepCount % 90 === 0) out.cunning = true;

      // 3. Stage 6B flood platform & whirlpool anchor
      if (state.stageIdx === 6 && state.boss) {
        const piling = state.shrines.find((s) => s.kind === 'piling_anchor' && dist2(p, s.pos) < 5.5);
        if (piling && (state.boss.phaseIdx >= 1 || dist2(p, [0, 0, 0]) < 4.5)) {
          out.grappleHeld = true;
        }
        // Climb onto nearest platform if flood is rising or hurt
        if (state.boss.phaseIdx >= 1 && p[1] < 1.2) {
          const plat = state.shrines.find((s) => s.kind === 'piling_anchor');
          if (plat) {
            Object.assign(out, moveToward(camYaw, p, plat.pos, true));
            if (dist2(p, plat.pos) < 3.5) out.jump = true;
            if (stepCount % 25 === 0) out.grapple = true;
            return out;
          }
        }
      }

      // 4. Priority shrines (Memorial L3, Crab Shrines L4, Oracle L5, Flare P3 L6A, Melanie L6C)
      const shrine = state.shrines.find((s) => !s.done && s.kind !== 'piling_anchor' && (s.kind !== 'gas_flare' || (state.boss?.phaseIdx ?? 0) >= 2));
      if (shrine && (shrine.kind !== 'melanie_rescue' || state.enemies.every((e) => e.dead))) {
        if (dist2(p, shrine.pos) <= 2.6) {
          out.interact = true;
          return out;
        }
        if (shrine.kind !== 'melanie_rescue' || state.enemies.every((e) => e.dead)) {
          Object.assign(out, moveToward(camYaw, p, shrine.pos, true));
          return out;
        }
      }

      // 5. Seal Egg Valves on L6A
      const unsealed = state.valves.find((v) => !v.sealed);
      if (unsealed && stepCount % 220 < 140) {
        if (dist2(p, unsealed.pos) <= 2.6) {
          out.interact = true;
          return out;
        }
        Object.assign(out, moveToward(camYaw, p, unsealed.pos, true));
        return out;
      }

      // 6. Nearest living enemy
      let bestEnemy = null;
      let bestEd = Infinity;
      for (const e of state.enemies) {
        if (e.dead) continue;
        const d = dist2(p, e.pos);
        if (d < bestEd) { bestEd = d; bestEnemy = e; }
      }
      if (bestEnemy) {
        Object.assign(out, moveToward(camYaw, p, bestEnemy.pos, bestEd > 4));
        if (bestEd <= 2.3) {
          if (stepCount % 12 === 0) out.heavy = true;
          else if (stepCount % 4 === 0) out.light = true;
        } else if (bestEd < 9 && stepCount % 30 === 0) {
          out.grapple = true;
        }
        return out;
      }

      // 7. Boss parts / core
      if (state.boss && !state.boss.defeated) {
        let tgtPos = state.boss.coreExposed ? [0, 0, 0] : null;
        if (!tgtPos) {
          const alive = Object.values(state.boss.parts).filter((pt) => pt.alive);
          const weak = alive.find((pt) => pt.weakOpen) || alive[0];
          if (weak) tgtPos = weak.pos;
        }
        if (tgtPos) {
          const d = dist2(p, tgtPos);
          Object.assign(out, moveToward(camYaw, p, tgtPos, d > 4));
          if (d <= 3.2) {
            if (stepCount % 10 === 0) out.heavy = true;
            else if (stepCount % 4 === 0) out.light = true;
          } else if (d <= 10 && stepCount % 25 === 0) {
            out.grapple = true;
          }
          return out;
        }
      }

      // 8. Pickups or exit trigger
      const exitTrig = (state.level?.triggers || []).find((t) => t.event === 'exit.stage');
      if (exitTrig) {
        Object.assign(out, moveToward(camYaw, p, exitTrig.pos, true));
        return out;
      }

      const pk = state.pickups.find((x) => !x.collected);
      if (pk) Object.assign(out, moveToward(camYaw, p, pk.pos, true));
      return out;
    },
  };
}
