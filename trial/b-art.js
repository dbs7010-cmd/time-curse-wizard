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
for (const [id, data] of Object.entries(INDEX.illustrations || {})) B_MANIFEST['b:illus:' + id] = url(data.file);

// Title and death paintings, and the close-up vignettes shown above between-battle events.
export const illustrationKey = name => INDEX.illustrations?.[name] ? 'b:illus:' + name : null;
export const vignetteKey = kind => kind ? illustrationKey('vignette-' + kind) : null;
// Supporting-cast busts and skill icons are plain <img> in the page, not Phaser textures.
export const portraitUrl = id => INDEX.portraits?.[id] ? url(INDEX.portraits[id].file) : null;
// Skills drawn after the icon set borrow a related icon (the necromancer's start had none).
const ICON_ALIAS = { boneCharge: 'corpseThrone', arcaneBolt: 'echoRune', iceLance: 'frost', darkBolt: 'siphonSeal', boneArmor: 'denseArmor', corpseBlast: 'detonate', wispCall: 'runeLeech', spellEdge: 'mirrorEdge', counterCut: 'edgeDrive', thornBash: 'thorns', chargeStrike: 'edgeDrive', venomDart: 'graveInk', deviceCommand: 'capacitor' };
// 2026-12-11 sweep: two skills that can sit in the same bar never share a picture.
export const skillIconUrl = id => { const key = INDEX.skillIcons?.[id] ? id : ICON_ALIAS[id]; return key && INDEX.skillIcons?.[key] ? url(INDEX.skillIcons[key].file) : null; };

const chapterArt = stage => INDEX.chapters[Math.max(0, Math.min(stage, INDEX.chapters.length - 1))];

export const heroKey = talent => INDEX.heroes[talent] ? 'b:hero:' + talent : null;

// Background per chapter: combat field, event courtyard, guardian arena.
export function backgroundKey(stage = 0, kind = 'combat') {
  const art = chapterArt(stage);
  return 'b:bg:' + (art.backgrounds[kind] || art.backgrounds.combat);
}

// Each season has its own roster (src/bestiary.js); returning seasons show the stronger form.
// The scripted first spring also meets autumn's mushroom, which falls back to its own season.
export function enemyKey(id, stage = 0, boss = false, unmasked = false) {
  // The tower's demon drops its mask in its last phase (art delivered 2026-12-14).
  if (id === 'final') return unmasked && INDEX.monsters['final-boss-unmasked'] ? 'b:monster:final-boss-unmasked' : INDEX.monsters['final-boss'] ? 'b:monster:final-boss' : null;
  const art = chapterArt(stage);
  // 2026-12-15 Codex: each guardian has a rage form for its second phase (unmasked = enraged).
  if (boss && unmasked && INDEX.monsters['guardian-' + (ROUTE[stage] || 'spring') + '-rage']) return 'b:monster:guardian-' + (ROUTE[stage] || 'spring') + '-rage';
  if (boss) return 'b:monster:' + art.boss;
  const season = ROUTE[stage] || 'spring', suffix = art.returned ? '-returned' : '';
  const candidates = [season + '-' + id + suffix, ...Object.keys(INDEX.monsters).filter(alias => alias.endsWith('-' + id + suffix)), season + '-' + id, ...Object.keys(INDEX.monsters).filter(alias => alias.endsWith('-' + id))];
  const alias = candidates.find(name => INDEX.monsters[name]);
  return alias ? 'b:monster:' + alias : null;
}

export function enemyIsBoss(id) { return ['spring', 'summer', 'autumn', 'winter', 'final'].includes(id); }

// The battle field for an enemy: the tower's guardian fights inside the one Tower of Time.
export function battleBackgroundKey(id, stage = 0, node = 0) {
  if (id === 'final' && INDEX.backgrounds['final-arena']) return 'b:bg:final-arena';
  // 2026-12-31: the road moves on. A land's middle fight stands on its trail, not on the first field again.
  const trail='scene-'+(ROUTE[stage]||'spring')+'-trail';
  if(!enemyIsBoss(id)&&node>=3&&node<=5&&INDEX.backgrounds[trail])return 'b:bg:'+trail;
  return backgroundKey(stage, enemyIsBoss(id) ? 'boss' : 'combat');
}

export const castAnchor = talent => INDEX.anchors[talent]?.cast || [0.85, 0.5];
export const hitAnchor = talent => INDEX.anchors[talent]?.hit || [0.5, 0.55];

// Shared effect families: several skills use the same six-frame sheet.
export const skillFx = skill => INDEX.skillFx[skill] || null;
export const fxFrames = family => INDEX.fx[family]?.frames || [];

// Everything one chapter of one talent can need, so travel can preload it in one step.
export function episodeKeys(talent, stage = 0, enemies = []) {
  const keys = new Set([backgroundKey(0, 'event'), illustrationKey('title-backdrop')]);
  if (!talent) return [...keys].filter(Boolean);
  for (const name of ['death-backdrop', 'vignette-rest', 'vignette-cache', 'vignette-study', 'vignette-workshop', 'roadside-shelter', 'roadside-star', 'roadside-cart']) keys.add(illustrationKey(name));
  if (stage === 0 && INDEX.backgrounds['scene-spring-bridge']) keys.add('b:bg:scene-spring-bridge');
  if (stage === 0 && INDEX.backgrounds['scene-summer-event']) keys.add('b:bg:scene-summer-event');
  if (INDEX.backgrounds['scene-water-clock']) keys.add('b:bg:scene-water-clock');
  for (const kind of ['combat', 'event', 'boss']) keys.add(backgroundKey(stage, kind));
  keys.add(heroKey(talent));
  keys.add(enemyKey(ROUTE[stage] || 'spring', stage, true));
  keys.add(enemyKey(ROUTE[stage] || 'spring', stage, true, true));
  if (INDEX.backgrounds['scene-' + (ROUTE[stage] || 'spring') + '-trail']) keys.add('b:bg:scene-' + (ROUTE[stage] || 'spring') + '-trail');
  for (const id of enemies) keys.add(enemyKey(id, stage, enemyIsBoss(id)));
  // The last chapter also readies the tower, so climbing it needs no wait.
  if (stage >= INDEX.chapters.length - 1) { keys.add(battleBackgroundKey('final')); keys.add(enemyKey('final')); keys.add(enemyKey('final', 0, true, true)); keys.add(illustrationKey('reunion')); for (const name of ['ending-bridge', 'ending-snow', 'ending-archive', 'ending-summer']) keys.add(illustrationKey(name)); }
  // Winter (the first story's last land) also readies its epilogue scenes.
  if (stage === 3) { keys.add(battleBackgroundKey('winter', 3)); for (const name of ['ending-snow', 'ending-bridge']) keys.add(illustrationKey(name)); }
  for (const family of ['firebolt', 'ascend', 'fire-impact', 'blade-slash', 'heavy-claw', 'pierce', 'ward', 'heal', 'spore', 'curse', 'spark', 'frost', 'vine', 'toxin', 'raise', 'reagent']) if (INDEX.fx[family]) keys.add('b:fx:' + family);
  return [...keys].filter(Boolean);
}
