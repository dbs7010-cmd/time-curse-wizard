import { ENEMIES } from '../src/content.js';

export const ART = {
  springDuel: new URL('../assets/art/spring-duel.webp', import.meta.url).href,
  mageThorn:new URL('../assets/art/spring-mage-thorn.webp',import.meta.url).href,
  mageMushroom:new URL('../assets/art/spring-mage-mushroom.webp',import.meta.url).href,
  knightGuardian:new URL('../assets/art/spring-knight-guardian.webp',import.meta.url).href,
  knightThorn:new URL('../assets/art/spring-knight-thorn.webp',import.meta.url).href,
  knightMushroom:new URL('../assets/art/spring-knight-mushroom.webp',import.meta.url).href,
  village:new URL('../assets/art/spring.webp',import.meta.url).href,
  forest:new URL('../assets/art/forest.webp',import.meta.url).href,
  mageSummerThorn:new URL('../assets/art/summer-mage-thorn.webp',import.meta.url).href,
  mageSummerMushroom:new URL('../assets/art/summer-mage-mushroom.webp',import.meta.url).href,
  mageSummerGuardian:new URL('../assets/art/summer-mage-guardian.webp',import.meta.url).href,
  knightSummerThorn:new URL('../assets/art/summer-knight-thorn.webp',import.meta.url).href,
  knightSummerMushroom:new URL('../assets/art/summer-knight-mushroom.webp',import.meta.url).href,
  knightSummerGuardian:new URL('../assets/art/summer-knight-guardian.webp',import.meta.url).href,
  villageSummer:new URL('../assets/art/summer.webp',import.meta.url).href,
  forestSummer:new URL('../assets/art/forest-summer.webp',import.meta.url).href,
};
const encounterArt=[
  {mage:{thorn:'mageThorn',mushroom:'mageMushroom',guardian:'springDuel'},spellblade:{thorn:'knightThorn',mushroom:'knightMushroom',guardian:'knightGuardian'}},
  {mage:{thorn:'mageSummerThorn',mushroom:'mageSummerMushroom',guardian:'mageSummerGuardian'},spellblade:{thorn:'knightSummerThorn',mushroom:'knightSummerMushroom',guardian:'knightSummerGuardian'}},
];
export function combatArt(talent,enemy,stage=0){
  const data=ENEMIES[enemy],kind=data?.boss?'guardian':data?.sprite===1?'thorn':data?.sprite===2?'mushroom':null;
  return encounterArt[stage]?.[talent]?.[kind]||null;
}
export const villageArt=stage=>['village','villageSummer'][stage]||null;
export const forestArt=stage=>['forest','forestSummer'][stage]||null;
export function episodeArt(talent,stage=0){return talent?[...new Set(['village',villageArt(stage),forestArt(stage),...Object.values(encounterArt[stage]?.[talent]||{})])].filter(Boolean):['village'];}
export const GLYPHS = new URL('../assets/ui/battle-glyphs.svg', import.meta.url).href;
export const ICONS = new URL('../assets/ui/icons.svg', import.meta.url).href;
