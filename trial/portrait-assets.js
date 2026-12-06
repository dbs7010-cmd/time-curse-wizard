import {ENEMIES,ROUTE} from '../src/content.js';
import {ART,villageArt,forestArt} from './assets.js';

export const PORTRAITS={
  portraitMage:new URL('../assets/art/portrait-mage.webp',import.meta.url).href,
  portraitKnight:new URL('../assets/art/portrait-knight.webp',import.meta.url).href,
  portraitThorn:new URL('../assets/art/portrait-thorn.webp',import.meta.url).href,
  portraitMushroom:new URL('../assets/art/portrait-mushroom.webp',import.meta.url).href,
  portraitSpring:new URL('../assets/art/portrait-spring.webp',import.meta.url).href,
  portraitSummer:new URL('../assets/art/portrait-summer.webp',import.meta.url).href,
  portraitAutumn:new URL('../assets/art/portrait-autumn.webp',import.meta.url).href,
  portraitWinter:new URL('../assets/art/portrait-winter.webp',import.meta.url).href,
};
const guardians={spring:'portraitSpring',summer:'portraitSummer',autumn:'portraitAutumn',winter:'portraitWinter'};
export const heroPortrait=talent=>({mage:'portraitMage',spellblade:'portraitKnight'}[talent]||null);
export function enemyPortrait(id){const enemy=ENEMIES[id];return enemy?.boss?guardians[id]:enemy?.sprite===1?'portraitThorn':enemy?.sprite===2?'portraitMushroom':null;}
export const PORTRAIT_MANIFEST={...ART,...PORTRAITS};
export function portraitEpisode(talent,stage=0){
  if(!talent)return ['village'];
  return [...new Set(['village',villageArt(stage),forestArt(stage),heroPortrait(talent),'portraitThorn','portraitMushroom',guardians[ROUTE[stage]]])].filter(Boolean);
}
// Anchors are inside the subject, rather than guesses based on the old whole-scene painting.
export const PORTRAIT_ANCHORS={
  portraitMage:{hand:[.85,.43],hit:[.48,.54],face:[.53,.25]},
  portraitKnight:{hand:[.86,.56],hit:[.48,.56],face:[.48,.22]},
  portraitThorn:{hit:[.49,.48],face:[.48,.38]},
  portraitMushroom:{hit:[.48,.50],face:[.46,.42]},
  portraitSpring:{hit:[.51,.67],face:[.37,.52]},
  portraitSummer:{hit:[.51,.53],face:[.43,.31]},
  portraitAutumn:{hit:[.51,.67],face:[.37,.52]},
  portraitWinter:{hit:[.50,.53],face:[.43,.30]},
};
