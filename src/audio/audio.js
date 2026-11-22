// Browser WebAudio driver using audio-kit (safe no-op if AudioContext unavailable).
import { describeSfx, scheduleVoices, scheduleSong } from '../kits/audio-kit/index.js';
import { EVENTS } from '../core/defs.js';
import { COLBY_SFX } from './sfx.js';
import { SONGS } from './music.js';

export function createAudio({ bus, settings } = {}) {
  let ctx = null;
  let master = null;
  let sfxBus = null;
  let musicBus = null;
  let activeSongKey = null;
  let currentSongHandle = null;
  let loopTimer = null;
  let disposed = false;

  const applyVolumes = () => {
    if (!ctx || !master) return;
    const st = settings ? settings.get() : { volume: 0.75, musicVolume: 0.55, muted: false };
    const muteMult = st.muted ? 0 : 1;
    master.gain.setValueAtTime(muteMult, ctx.currentTime);
    if (sfxBus) sfxBus.gain.setValueAtTime(st.volume ?? 0.75, ctx.currentTime);
    if (musicBus) musicBus.gain.setValueAtTime((st.musicVolume ?? 0.55) * 0.65, ctx.currentTime);
  };

  const ensureContext = () => {
    if (disposed) return null;
    if (ctx) {
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume().catch(() => {});
      return ctx;
    }
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      master = ctx.createGain();
      sfxBus = ctx.createGain();
      musicBus = ctx.createGain();
      sfxBus.connect(master);
      musicBus.connect(master);
      master.connect(ctx.destination);
      applyVolumes();
      if (activeSongKey) startMusicLoop(activeSongKey);
    } catch {
      ctx = null;
    }
    return ctx;
  };

  const stopSong = () => {
    if (loopTimer) {
      clearTimeout(loopTimer);
      loopTimer = null;
    }
    if (currentSongHandle) {
      try { currentSongHandle.stop(); } catch { /* ignore */ }
      currentSongHandle = null;
    }
  };

  function startMusicLoop(key) {
    stopSong();
    const song = SONGS[key];
    if (!ctx || !musicBus || !song || disposed) return;
    const playPass = () => {
      if (disposed || activeSongKey !== key || !ctx) return;
      currentSongHandle = scheduleSong(ctx, musicBus, song, ctx.currentTime + 0.05);
      if (song.loop) {
        loopTimer = setTimeout(playPass, Math.max(250, Math.round(currentSongHandle.length * 1000) - 40));
      }
    };
    playPass();
  }

  const playSfx = (name, opts = {}) => {
    if (!Object.hasOwn(COLBY_SFX, name)) return;
    const c = ensureContext();
    if (!c || !sfxBus) return;
    try {
      const voices = describeSfx(COLBY_SFX, name, opts);
      scheduleVoices(c, sfxBus, voices, c.currentTime + 0.005, opts);
    } catch { /* ignore headless audio restrictions */ }
  };

  const setTrack = (key) => {
    if (key === activeSongKey) return;
    activeSongKey = key;
    if (ctx) startMusicLoop(key);
  };

  const unsubSfx = bus ? bus.on(EVENTS.SFX, (p) => playSfx(p?.name || p, p || {})) : () => {};
  const unsubSettings = settings ? settings.onChange(applyVolumes) : () => {};

  const onUnlock = () => ensureContext();
  if (typeof globalThis.window !== 'undefined') {
    globalThis.window.addEventListener('pointerdown', onUnlock, { once: true });
    globalThis.window.addEventListener('keydown', onUnlock, { once: true });
  }

  return {
    unlock: ensureContext,
    playSfx,
    setTrack,
    dispose() {
      disposed = true;
      stopSong();
      unsubSfx();
      unsubSettings();
      if (typeof globalThis.window !== 'undefined') {
        globalThis.window.removeEventListener('pointerdown', onUnlock);
        globalThis.window.removeEventListener('keydown', onUnlock);
      }
      if (ctx && ctx.close) ctx.close().catch(() => {});
    },
  };
}
