// Browser entrypoint for Colbdysseus: wires data, settings, bus, input, audio, sim, renderer, HUD & QA hooks.
import { DT, EVENTS, STAGES } from './core/defs.js';
import { createBus } from './core/events.js';
import { createInput } from './core/input.js';
import { createSettings } from './core/settings.js';
import { createAudio } from './audio/audio.js';
import { createRenderer } from './render/scene.js';
import { createBot } from './sim/autopilot.js';
import { loadGameDataBrowser } from './sim/data.js';
import { createGame } from './sim/game.js';
import { createHud } from './ui/hud.js';
import { createScreens } from './ui/screens.js';

const params = new URLSearchParams(window.location.search);
const autostart = params.get('autostart') === '1';
const startStage = Math.max(0, Math.min(STAGES.length - 1, Number(params.get('stage') ?? 0) || 0));
const seed = Number(params.get('seed') ?? 1) || 1;
let botEnabled = params.get('bot') === '1';
const nomodels = params.get('nomodels') === '1';
const debugParam = params.get('debug') === '1';
const qualityParam = params.get('quality');

const canvas = document.getElementById('game-canvas');
const uiLayer = document.getElementById('ui-layer');

const settings = createSettings(qualityParam ? { quality: qualityParam } : {});
const bus = createBus();
const input = createInput(canvas);
const audio = createAudio({ bus, settings });
const hud = createHud(uiLayer, { debug: debugParam });

const data = await loadGameDataBrowser('./src/gameplay');
const game = createGame({
  seed,
  bus,
  data,
  startStage,
  initialMode: autostart ? 'play' : 'title',
});

const renderer = createRenderer(canvas, { bus, settings, nomodels });
await renderer.load();

let paused = false;
const bot = createBot();

function syncMusic(state) {
  if (state.mode === 'title') audio.setTrack('title');
  else if (state.mode === 'victory') audio.setTrack('victory');
  else if (state.mode === 'play' || state.mode === 'boat_leg') audio.setTrack(state.stage.music);
}
bus.on(EVENTS.STAGE_CHANGE, () => syncMusic(game.getState()));
bus.on(EVENTS.MODE_CHANGE, () => syncMusic(game.getState()));
syncMusic(game.getState());

const screens = createScreens(uiLayer, {
  onStart(idx, opts) {
    paused = false;
    audio.unlock();
    game.startPlay(idx, opts);
  },
  onResume() {
    paused = false;
  },
  onRestart() {
    paused = false;
    game.reset({ mode: 'play' });
  },
  onTitle() {
    paused = false;
    game.setPhaseMode('title');
  },
  onNextStage() {
    paused = false;
    game.advanceStage();
  },
  onCosmetic(c) {
    game.setCosmetic(c);
  },
  getQuality() {
    return settings.get('quality');
  },
  onQuality(q) {
    settings.set('quality', q);
    renderer.setQuality(q);
  },
});

window.addEventListener('resize', () => renderer.resize());

// QA handle for automated screenshots & inspection
window.__COLBDYSSEUS__ = {
  ready: true,
  getState: () => game.getState(),
  hash: () => game.hash(),
  startStage: (idx) => {
    paused = false;
    game.startPlay(idx);
  },
  setMode: (m) => game.setPhaseMode(m),
  triggerVictory: () => game.triggerVictory(),
  setBot: (on) => { botEnabled = Boolean(on); },
  toggleDebug: () => hud.toggleDebug(),
};

let lastT = performance.now();
let fps = 60;
let acc = 0;

function tick(now) {
  const rawDt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
  lastT = now;
  fps = fps * 0.9 + (1 / rawDt) * 0.1;

  const stBefore = game.getState();
  const stepInput = input.consumeStep(settings.get());
  if (stepInput.pause && (stBefore.mode === 'play' || stBefore.mode === 'boat_leg')) {
    paused = !paused;
  }

  if (!paused && (stBefore.mode === 'play' || stBefore.mode === 'boat_leg')) {
    acc = Math.min(acc + rawDt, DT * 4);
    while (acc >= DT) {
      const inp = botEnabled ? bot.decide(game.getState()) : stepInput;
      game.step(inp);
      acc -= DT;
      // Clear one-shot edges after first sub-step
      stepInput.jump = false;
      stepInput.dodge = false;
      stepInput.light = false;
      stepInput.heavy = false;
      stepInput.special = false;
      stepInput.interact = false;
      stepInput.grapple = false;
      stepInput.cunning = false;
      stepInput.callAlly = false;
      stepInput.lockToggle = false;
    }
  } else if (stBefore.mode === 'title') {
    // Keep camera gently alive on title backdrop
    acc = 0;
  }

  const st = game.getState();
  renderer.draw(st, rawDt);
  hud.update(st, fps);
  screens.update(st, paused);

  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
