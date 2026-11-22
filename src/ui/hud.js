// Comic-Odyssey HUD overlay: Heart-Crabs, Flight/Cunning, Contextual Stage Meters, Boss Bar, Dialogue & Debug.
import { GIFTS } from '../core/defs.js';

export function createHud(rootEl, { debug = false } = {}) {
  let debugVisible = Boolean(debug);

  const hud = document.createElement('div');
  hud.id = 'hud';
  hud.innerHTML = `
    <div class="hud-top">
      <div class="hud-card hud-hero">
        <div class="hud-title-row">
          <span class="badge-hero">SUPERCAT COLBY</span>
          <span class="hud-stage-pill" id="hud-stage">Act I</span>
        </div>
        <div class="bar-wrap"><div class="bar-fill hp" id="hud-hp-bar"></div><span class="bar-text" id="hud-hp-txt">120 / 120</span></div>
        <div class="sub-bars">
          <div class="mini-bar"><div class="mini-fill stamina" id="hud-stam-bar"></div><span>Flight</span></div>
          <div class="mini-bar"><div class="mini-fill cunning" id="hud-cun-bar"></div><span>Cunning [Q]</span></div>
        </div>
        <div class="hud-stats-row">
          <span id="hud-caps">Caps: 0</span>
          <span id="hud-odes">Odes: 0/8</span>
          <span id="hud-ally">Ally [E]: Ready</span>
        </div>
        <div class="hud-gifts" id="hud-gifts"></div>
      </div>

      <div class="hud-card hud-objective">
        <div class="obj-label">QUEST</div>
        <div id="hud-obj-text">Clear the dock</div>
        <div id="hud-context-meter" class="context-meter hidden"></div>
      </div>
    </div>

    <div class="hud-boss hidden" id="hud-boss">
      <div class="boss-header">
        <span id="hud-boss-name">Boss</span>
        <span class="boss-phase" id="hud-boss-phase">Phase 1</span>
      </div>
      <div class="bar-wrap boss-bar"><div class="bar-fill boss" id="hud-boss-bar"></div><span class="bar-text" id="hud-boss-txt"></span></div>
      <div class="boss-parts" id="hud-boss-parts"></div>
    </div>

    <div class="hud-prompt hidden" id="hud-prompt"></div>
    <div class="hud-subtitle hidden" id="hud-subtitle"></div>
    <div class="hud-debug hidden" id="hud-debug"></div>
  `;
  rootEl.appendChild(hud);

  const q = (id) => hud.querySelector(`#${id}`);
  const elStage = q('hud-stage');
  const elHpBar = q('hud-hp-bar');
  const elHpTxt = q('hud-hp-txt');
  const elStamBar = q('hud-stam-bar');
  const elCunBar = q('hud-cun-bar');
  const elCaps = q('hud-caps');
  const elOdes = q('hud-odes');
  const elAlly = q('hud-ally');
  const elGifts = q('hud-gifts');
  const elObj = q('hud-obj-text');
  const elCtx = q('hud-context-meter');
  const elBoss = q('hud-boss');
  const elBossName = q('hud-boss-name');
  const elBossPhase = q('hud-boss-phase');
  const elBossBar = q('hud-boss-bar');
  const elBossTxt = q('hud-boss-txt');
  const elBossParts = q('hud-boss-parts');
  const elPrompt = q('hud-prompt');
  const elSub = q('hud-subtitle');
  const elDebug = q('hud-debug');

  let lastGiftKey = '';
  let lastDebugStamp = 0;

  return {
    setVisible(v) {
      hud.classList.toggle('hidden', !v);
    },
    toggleDebug() {
      debugVisible = !debugVisible;
      elDebug.classList.toggle('hidden', !debugVisible);
    },
    update(state, fps = 60) {
      const playing = state.mode === 'play' || state.mode === 'boat_leg';
      hud.classList.toggle('hidden', !playing);
      if (!playing) return;

      elStage.textContent = state.stage?.title || `Act ${state.stageIdx + 1}`;
      const p = state.player;
      const hpPct = Math.max(0, Math.min(100, (p.hp / Math.max(1, p.maxHp)) * 100));
      elHpBar.style.width = `${hpPct.toFixed(1)}%`;
      elHpTxt.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;

      elStamBar.style.width = `${Math.max(0, Math.min(100, (p.stamina / Math.max(1, p.maxStamina)) * 100)).toFixed(1)}%`;
      elCunBar.style.width = `${Math.max(0, Math.min(100, (state.slowTime.meter / Math.max(1, state.slowTime.maxMeter)) * 100)).toFixed(1)}%`;

      elCaps.textContent = `Caps: ${state.caps} | Score: ${state.score}`;
      elOdes.textContent = `Odes: ${state.unlockedOdes.length}/8`;
      elAlly.textContent = state.ally.cooldown > 0
        ? `Ally [E]: ${state.ally.cooldown.toFixed(1)}s`
        : 'Ally [E]: Ready';

      const giftKey = state.gifts.join(',');
      if (giftKey !== lastGiftKey) {
        lastGiftKey = giftKey;
        elGifts.innerHTML = state.gifts
          .map((id) => `<span class="gift-chip" title="${GIFTS[id]?.desc || ''}">${GIFTS[id]?.name || id}</span>`)
          .join('');
      }

      elObj.textContent = state.objective || state.stage?.objectiveDefault || '';

      // Contextual meters (Memory Fog L1, Earmuffs L3, Valves L6A, Boat Mode L6B)
      if (state.stageIdx === 0 && state.fogMeter > 0) {
        elCtx.classList.remove('hidden');
        elCtx.textContent = `Memory Fog: ${Math.round(state.fogMeter)}%`;
      } else if (state.stageIdx === 2) {
        elCtx.classList.remove('hidden');
        elCtx.textContent = state.earmuffsActive ? 'Harbor Earmuffs: EQUIPPED (Siren Safe)' : 'Sirens Active — Find Earmuffs!';
      } else if (state.boatMode) {
        elCtx.classList.remove('hidden');
        const spd = Math.round(state.boat.speed * 10) / 10;
        elCtx.textContent = `Skiff Speed: ${spd} m/s | ${state.boat.anchored ? 'ANCHORED [RMB]' : 'Hold [RMB] near piling to Anchor!'}`;
      } else if (state.boss && state.boss.valvesTotal > 0) {
        elCtx.classList.remove('hidden');
        elCtx.textContent = `Egg Valves Sealed: ${state.boss.valvesSealed} / ${state.boss.valvesTotal}`;
      } else {
        elCtx.classList.add('hidden');
      }

      // Boss Bar
      if (state.boss && !state.boss.defeated) {
        elBoss.classList.remove('hidden');
        elBossName.textContent = state.boss.name;
        elBossPhase.textContent = `${state.boss.phaseId.toUpperCase()}${state.boss.coreExposed ? ' • CORE EXPOSED!' : ''}`;
        const bp = Math.max(0, Math.min(100, (state.boss.hp / Math.max(1, state.boss.maxHp)) * 100));
        elBossBar.style.width = `${bp.toFixed(1)}%`;
        elBossTxt.textContent = `${Math.ceil(state.boss.hp)} / ${state.boss.maxHp}`;
        elBossParts.innerHTML = Object.values(state.boss.parts)
          .map((pt) => {
            const cls = !pt.alive ? 'down' : pt.stunned ? 'stun' : pt.weakOpen ? 'weak' : '';
            const pct = pt.alive ? Math.round((pt.hp / Math.max(1, pt.maxHp)) * 100) : 0;
            return `<span class="part-pip ${cls}">${pt.id.replace('_', ' ')} ${pt.alive ? `${pct}%` : 'DOWN'}</span>`;
          })
          .join('');
      } else {
        elBoss.classList.add('hidden');
      }

      if (state.prompt) {
        elPrompt.classList.remove('hidden');
        elPrompt.textContent = state.prompt;
      } else {
        elPrompt.classList.add('hidden');
      }

      if (state.subtitle && state.subtitle.ttl > 0) {
        elSub.classList.remove('hidden');
        elSub.innerHTML = `<strong>${state.subtitle.speaker}:</strong> ${state.subtitle.text}`;
      } else {
        elSub.classList.add('hidden');
      }

      if (debugVisible) {
        elDebug.classList.remove('hidden');
        if (state.time - lastDebugStamp >= 0.1) {
          lastDebugStamp = state.time;
          const pos = p.pos.map((v) => v.toFixed(2)).join(', ');
          elDebug.textContent = `FPS ${Math.round(fps)} | f=${state.frame} | pos=[${pos}] | state=${p.state}/${p.combatState} | enemies=${state.enemies.filter((e) => !e.dead).length}`;
        }
      } else {
        elDebug.classList.add('hidden');
      }
    },
  };
}
