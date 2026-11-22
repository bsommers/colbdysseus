// Persistent game settings with Node-safe fallback when localStorage is unavailable.
const STORAGE_KEY = 'colbdysseus.settings.v1';

export const DEFAULT_SETTINGS = Object.freeze({
  quality: 'high',     // 'high' | 'med' | 'low'
  difficulty: 'normal', // 'easy' | 'normal' | 'heroic'
  volume: 0.75,
  musicVolume: 0.55,
  muted: false,
  invertY: false,
  mouseSens: 1.0,
});

function readStore() {
  try {
    if (typeof globalThis.localStorage === 'undefined') return {};
    const raw = globalThis.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeStore(obj) {
  try {
    if (typeof globalThis.localStorage === 'undefined') return;
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
  } catch { /* ignore storage quota/sandbox */ }
}

export function createSettings(overrides = {}) {
  const state = { ...DEFAULT_SETTINGS, ...readStore(), ...overrides };
  const listeners = new Set();
  const sanitize = () => {
    if (!['high', 'med', 'low'].includes(state.quality)) state.quality = DEFAULT_SETTINGS.quality;
    if (!['easy', 'normal', 'heroic'].includes(state.difficulty)) state.difficulty = DEFAULT_SETTINGS.difficulty;
    state.volume = Math.max(0, Math.min(1, Number(state.volume) || 0));
    state.musicVolume = Math.max(0, Math.min(1, Number(state.musicVolume) || 0));
    state.muted = Boolean(state.muted);
    state.invertY = Boolean(state.invertY);
    state.mouseSens = Math.max(0.2, Math.min(3.0, Number(state.mouseSens) || 1.0));
  };
  sanitize();
  return {
    get(key) {
      return key ? state[key] : { ...state };
    },
    set(key, val) {
      if (typeof key === 'object' && key) Object.assign(state, key);
      else state[key] = val;
      sanitize();
      writeStore(state);
      for (const fn of [...listeners]) fn({ ...state });
      return { ...state };
    },
    reset() {
      Object.assign(state, DEFAULT_SETTINGS);
      writeStore(state);
      for (const fn of [...listeners]) fn({ ...state });
      return { ...state };
    },
    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
