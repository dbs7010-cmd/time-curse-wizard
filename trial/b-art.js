// Approved B art, as the journey actually shows it.
// Files come from art-runtime/ (scripts/prepare-art.py), a light copy of art/b sized for a
// phone canvas. Only the current talent, chapter and enemies are loaded; nothing here is
// part of the service-worker precache.
import INDEX from '../art-runtime/index.js';
import { ROUTE } from '../src/content.js';

const BASE = new URL('../art-runtime/', import.meta.url);
export const B_INDEX = INDEX;
const url = file => new URL(file, BASE).href;

// Keys are namespaced so they can never collide with the old painted art keys.
export const B_MANIFEST = {};
for (const [id, data] of Object.entries(INDEX.backgrounds)) B_MANIFEST['b:bg:' + id] = url(data.file);
for (const [id, data] of Object.entries(INDEX.heroes)) B_MANIFEST['b:hero:' + id] = url(data.file);
for (const [id, data] of Object.entries(INDEX.monsters)) B_MANIFEST['b:monster:' + id] = url(data.file);
for (const [id, data] of Object.entries(INDEX.fx)) B_MANIFEST['b:fx:' + id] = url(data.file);

const chapterArt = stage => INDEX.chapters[Math.max(0, Math.min(stage, INDEX.chapters.length - 1))];

export const heroKey = talent => INDEX.heroes[talent] ? 'b:hero:' + talent : null;

// Background per chapter: combat field, event courtyard, guardian arena.
export function backgroundKey(stage = 0, kind = 'combat') {
  const art = chapterArt(stage);
  return 'b:bg:' + (art.backgrounds[kind] || art.backgrounds.combat);
}

// The engine still reuses six ordinary enemy kinds in every season. Until each season gets its
// own roster, show the drawing of the same lineage; returning seasons show the stronger form.
export function enemyKey(id, stage = 0, boss = false) {
  const art = chapterArt(stage);
  if (boss) return 'b:monster:' + art.boss;
  const season = ROUTE[stage] || 'spring', suffix = art.returned ? '-returned' : '';
  const candidates = [season + '-' + id + suffix, ...Object.keys(INDEX.monsters).filter(alias => alias.endsWith('-' + id + suffix)), season + '-' + id, ...Object.keys(INDEX.monsters).filter(alias => alias.endsWith('-' + id))];
  const alias = candidates.find(name => INDEX.monsters[name]);
  return alias ? 'b:monster:' + alias : null;
}

export function enemyIsBoss(id) { return ['spring', 'summer', 'autumn', 'winter'].includes(id); }

export const castAnchor = talent => INDEX.anchors[talent]?.cast || [0.85, 0.5];
export const hitAnchor = talent => INDEX.anchors[talent]?.hit || [0.5, 0.55];

// Shared effect families: several skills use the same six-frame sheet.
export const skillFx = skill => INDEX.skillFx[skill] || null;
export const fxFrames = family => INDEX.fx[family]?.frames || [];

// Everything one chapter of one talent can need, so travel can preload it in one step.
export function episodeKeys(talent, stage = 0, enemies = []) {
  const keys = new Set([backgroundKey(0, 'event')]);
  if (!talent) return [...keys];
  for (const kind of ['combat', 'event', 'boss']) keys.add(backgroundKey(stage, kind));
  keys.add(heroKey(talent));
  keys.add(enemyKey(ROUTE[stage] || 'spring', stage, true));
  for (const id of enemies) keys.add(enemyKey(id, stage, enemyIsBoss(id)));
  for (const family of ['firebolt', 'ascend', 'fire-impact', 'blade-slash', 'heavy-claw', 'pierce', 'ward', 'heal', 'spore', 'curse', 'spark', 'frost']) if (INDEX.fx[family]) keys.add('b:fx:' + family);
  return [...keys].filter(Boolean);
}
