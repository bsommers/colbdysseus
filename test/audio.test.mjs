import test from 'node:test';
import assert from 'node:assert/strict';
import { describeSong, pcmStats, renderSfx, renderSong } from '../src/kits/audio-kit/index.js';
import { COLBY_SFX } from '../src/audio/sfx.js';
import { SONGS } from '../src/audio/music.js';

test('every Colbdysseus SFX renders audible, unclipped, deterministic audio', () => {
  const names = Object.keys(COLBY_SFX);
  assert.ok(names.length >= 20);
  for (const name of names) {
    const a = renderSfx(COLBY_SFX, name, 22050);
    const b = renderSfx(COLBY_SFX, name, 22050);
    const stats = pcmStats(a);
    assert.ok(stats.peak > 0.02 && stats.peak <= 0.99, `${name} peak=${stats.peak}`);
    assert.ok(stats.rms > 0.002, `${name} rms=${stats.rms}`);
    assert.deepEqual(a, b, `${name} deterministic`);
  }
});

test('all 10 soundtrack tracks parse valid 16-step bars and render cleanly', () => {
  const keys = Object.keys(SONGS);
  assert.equal(keys.length, 10);
  for (const key of keys) {
    const desc = describeSong(SONGS[key]);
    assert.ok(desc.bars >= 1 && desc.events.length > 0, key);
    const pcm = renderSong(SONGS[key], 22050);
    const stats = pcmStats(pcm);
    assert.ok(stats.peak > 0.15 && stats.peak <= 1.0, `${key} peak=${stats.peak}`);
    assert.ok(stats.rms > 0.03, `${key} rms=${stats.rms}`);
  }
});
