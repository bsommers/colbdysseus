// Loads all gameplay JSON configs & 8 level definitions (Node-safe sync + Browser async).
import { STAGES } from '../core/defs.js';

const GAMEPLAY_FILES = Object.freeze({
  camera: 'camera.json',
  locomotion: 'locomotion.json',
  combatColby: 'combat-colby.json',
  combatEnemies: 'combat-enemies.json',
  aiGrunt: 'ai-grunt.json',
  aiPete: 'ai-pete.json',
  aiRanged: 'ai-ranged.json',
  aiCharger: 'ai-charger.json',
  limbSnake: 'limb-snake.json',
  limbGoat: 'limb-goat.json',
  limbTail: 'limb-tail.json',
  bossWasteBeast: 'boss-waste-beast.json',
  bossWhirlpool: 'boss-whirlpool.json',
  vfxWhirlpool: 'vfx-whirlpool.json',
  vfxMuck: 'vfx-muck.json',
  vfxFlare: 'vfx-flare.json',
  vfxFog: 'vfx-fog.json',
  animColby: 'anim-colby.json',
  animPete: 'anim-pete.json',
  animMelanie: 'anim-melanie.json',
});

export async function loadGameDataNode(rootDir) {
  const { readFileSync } = await import('node:fs');
  const path = await import('node:path');
  const readJson = (rel) => JSON.parse(readFileSync(path.join(rootDir, 'src', 'gameplay', rel), 'utf8'));
  const bundle = {};
  for (const [key, file] of Object.entries(GAMEPLAY_FILES)) {
    bundle[key] = readJson(file);
  }
  bundle.levels = STAGES.map((st) => readJson(`levels/${st.id}.json`));
  return bundle;
}

export async function loadGameDataBrowser(baseUrl = './src/gameplay') {
  const getJson = async (rel) => {
    const res = await fetch(`${baseUrl}/${rel}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Failed to load ${rel}: ${res.status}`);
    return res.json();
  };
  const entries = await Promise.all(
    Object.entries(GAMEPLAY_FILES).map(async ([k, f]) => [k, await getJson(f)]),
  );
  const bundle = Object.fromEntries(entries);
  bundle.levels = await Promise.all(STAGES.map((st) => getJson(`levels/${st.id}.json`)));
  return bundle;
}
