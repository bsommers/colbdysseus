// UI Screens: Title, 8-Chapter Select, Pause (with Cosmetics Wardrobe & Odes Codex), Stage Clear, Game Over, Victory.
import { COSMETICS, DIFFICULTY, ODES, STAGES } from '../core/defs.js';

export function createScreens(rootEl, handlers) {
  const overlay = document.createElement('div');
  overlay.id = 'screens';
  rootEl.appendChild(overlay);

  let lastMode = null;
  let lastKey = '';

  function renderTitle(state) {
    const diffs = Object.entries(DIFFICULTY)
      .map(([k, v]) => `<option value="${k}" ${state.difficulty === k ? 'selected' : ''}>${v.label}</option>`)
      .join('');
    const chapters = STAGES.map(
      (s) => `<button class="btn chapter-btn" data-stage="${s.idx}"><span>Act ${s.idx + 1}</span><small>${s.title.replace(/^Act [IVXAB]+:\s*/, '')}</small></button>`,
    ).join('');
    const cosmetics = Object.values(COSMETICS)
      .map((c) => `<option value="${c.id}" ${state.cosmetic === c.id ? 'selected' : ''}>${c.name}</option>`)
      .join('');

    overlay.innerHTML = `
      <div class="panel title-panel">
        <div class="comic-tag">DUNDALK SUPERHERO-PET ODYSSEY</div>
        <h1>COLBDYSSEUS</h1>
        <p class="lead">Guide chubby Supercat Colby, flying partner Kujo &amp; emerald knight Tripper Dipper across Baltimore’s waterfront to rescue Lady Melanie from Parkway Pete!</p>
        <div class="title-actions">
          <button class="btn primary big" id="btn-play">Embark from Happy Hour Shores</button>
        </div>
        <div class="settings-row">
          <label>Difficulty <select id="sel-diff">${diffs}</select></label>
          <label>Cape Style <select id="sel-cosmetic">${cosmetics}</select></label>
          <label>Quality <select id="sel-quality">
            <option value="high">High (Bloom + SMAA)</option>
            <option value="med">Medium (Bloom)</option>
            <option value="low">Low (Fast)</option>
          </select></label>
        </div>
        <div class="chapter-heading">Jump to Any Chapter (Vertical Slice Open Access)</div>
        <div class="chapter-grid">${chapters}</div>
        <div class="controls-legend">
          <span><b>WASD</b> Move / Skiff</span>
          <span><b>Mouse / Arrows</b> Camera</span>
          <span><b>LMB / J</b> Oar Combo</span>
          <span><b>K</b> Super Slam</span>
          <span><b>Space</b> Dodge Roll</span>
          <span><b>Shift (Hold)</b> Jump / Cape Glide</span>
          <span><b>RMB / G</b> Grapple &amp; Piling Anchor</span>
          <span><b>F</b> Interact / Seal Valve</span>
          <span><b>E</b> Call Kujo / Tripper</span>
          <span><b>Q</b> Cunning Slow-Time</span>
          <span><b>Tab</b> Lock-On</span>
        </div>
      </div>
    `;

    overlay.querySelector('#btn-play').onclick = () => handlers.onStart(0, getOpts());
    overlay.querySelector('#sel-cosmetic').onchange = (e) => handlers.onCosmetic(e.target.value);
    overlay.querySelector('#sel-quality').value = handlers.getQuality();
    overlay.querySelector('#sel-quality').onchange = (e) => handlers.onQuality(e.target.value);
    overlay.querySelectorAll('.chapter-btn').forEach((b) => {
      b.onclick = () => handlers.onStart(Number(b.dataset.stage), getOpts());
    });

    function getOpts() {
      return {
        difficulty: overlay.querySelector('#sel-diff').value,
        cosmetic: overlay.querySelector('#sel-cosmetic').value,
      };
    }
  }

  function renderPause(state) {
    const cosmetics = Object.values(COSMETICS)
      .map((c) => `<button class="btn ${state.cosmetic === c.id ? 'primary' : ''}" data-cos="${c.id}">${c.name}</button>`)
      .join('');
    const odes = ODES.map((o) => {
      const unlocked = state.unlockedOdes.includes(o.id);
      return `<div class="ode-item ${unlocked ? '' : 'locked'}"><strong>${o.title}</strong><span>${unlocked ? o.text : 'Collect Muse-Tokens to unlock this Ode.'}</span></div>`;
    }).join('');

    overlay.innerHTML = `
      <div class="panel pause-panel">
        <h2>Voyage Paused</h2>
        <p>${state.stage.title}</p>
        <div class="pause-actions">
          <button class="btn primary" id="btn-resume">Resume</button>
          <button class="btn" id="btn-restart">Restart Chapter</button>
          <button class="btn" id="btn-title">Title Screen</button>
        </div>
        <div class="subhead">Supercat Wardrobe</div>
        <div class="wardrobe-row">${cosmetics}</div>
        <div class="subhead">Muse Odes Codex (${state.unlockedOdes.length}/8)</div>
        <div class="ode-list">${odes}</div>
      </div>
    `;
    overlay.querySelector('#btn-resume').onclick = () => handlers.onResume();
    overlay.querySelector('#btn-restart').onclick = () => handlers.onRestart();
    overlay.querySelector('#btn-title').onclick = () => handlers.onTitle();
    overlay.querySelectorAll('[data-cos]').forEach((b) => {
      b.onclick = () => handlers.onCosmetic(b.dataset.cos);
    });
  }

  function renderStageClear(state) {
    const ode = ODES[state.stageIdx] || ODES[0];
    overlay.innerHTML = `
      <div class="panel clear-panel">
        <div class="comic-tag">HARBOR CLEARED!</div>
        <h2>${state.stage.title} Complete</h2>
        <p class="ode-quote">“${ode.text}”</p>
        <div class="summary-stats">Score: ${state.score} • Bottle-Cap Drachmas: ${state.caps} • Odes: ${state.unlockedOdes.length}/8</div>
        <div class="pause-actions">
          <button class="btn primary big" id="btn-next">Sail to Next Chapter</button>
        </div>
      </div>
    `;
    overlay.querySelector('#btn-next').onclick = () => handlers.onNextStage();
  }

  function renderGameOver(state) {
    overlay.innerHTML = `
      <div class="panel over-panel">
        <div class="comic-tag warn">CRAMPED BY KRYPTONITE!</div>
        <h2>Colby Downed</h2>
        <p>“So... weak... can’t fly!” Dust off that cape and charge right back in.</p>
        <div class="pause-actions">
          <button class="btn primary big" id="btn-retry">Retry ${state.stage.title}</button>
          <button class="btn" id="btn-title">Return to Title</button>
        </div>
      </div>
    `;
    overlay.querySelector('#btn-retry').onclick = () => handlers.onRestart();
    overlay.querySelector('#btn-title').onclick = () => handlers.onTitle();
  }

  function renderVictory(state) {
    overlay.innerHTML = `
      <div class="panel victory-panel">
        <div class="comic-tag gold">LADY MELANIE RESCUED!</div>
        <h1>HOME TO DUNDALK DOCK!</h1>
        <p class="ode-quote">“My hero! Both my phone and e-reader can wait—let’s get crab cakes and celebrate!”</p>
        <div class="summary-stats">Final Score: ${state.score} • Caps Collected: ${state.caps} • Muse Odes: ${state.unlockedOdes.length}/8 • Gifts Mastered: ${state.gifts.length}/6</div>
        <div class="pause-actions">
          <button class="btn primary big" id="btn-play-again">Sail Again</button>
          <button class="btn" id="btn-title">Chapter Select</button>
        </div>
      </div>
    `;
    overlay.querySelector('#btn-play-again').onclick = () => handlers.onStart(0, { difficulty: state.difficulty, cosmetic: state.cosmetic });
    overlay.querySelector('#btn-title').onclick = () => handlers.onTitle();
  }

  return {
    update(state, paused = false) {
      const effectiveMode = paused ? 'pause' : state.mode;
      const key = `${effectiveMode}:${state.stageIdx}:${state.cosmetic}:${state.unlockedOdes.length}:${state.score}`;
      if (effectiveMode === 'play' || effectiveMode === 'boat_leg') {
        overlay.classList.add('hidden');
        lastMode = effectiveMode;
        return;
      }
      overlay.classList.remove('hidden');
      if (key === lastKey && effectiveMode === lastMode) return;
      lastMode = effectiveMode;
      lastKey = key;

      if (effectiveMode === 'title') renderTitle(state);
      else if (effectiveMode === 'pause') renderPause(state);
      else if (effectiveMode === 'stage_clear') renderStageClear(state);
      else if (effectiveMode === 'gameover') renderGameOver(state);
      else if (effectiveMode === 'victory') renderVictory(state);
    },
  };
}
