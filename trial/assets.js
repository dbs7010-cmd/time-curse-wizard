import { ENEMIES, ROUTE } from '../src/content.js';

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
  mageAutumnThorn:new URL('../assets/art/autumn-mage-thorn.webp',import.meta.url).href,
  mageAutumnMushroom:new URL('../assets/art/autumn-mage-mushroom.webp',import.meta.url).href,
  mageAutumnGuardian:new URL('../assets/art/autumn-mage-guardian.webp',import.meta.url).href,
  knightAutumnThorn:new URL('../assets/art/autumn-knight-thorn.webp',import.meta.url).href,
  knightAutumnMushroom:new URL('../assets/art/autumn-knight-mushroom.webp',import.meta.url).href,
  knightAutumnGuardian:new URL('../assets/art/autumn-knight-guardian.webp',import.meta.url).href,
  villageAutumn:new URL('../assets/art/autumn.webp',import.meta.url).href,
  forestAutumn:new URL('../assets/art/forest-autumn.webp',import.meta.url).href,
  mageWinterThorn:new URL('../assets/art/winter-mage-thorn.webp',import.meta.url).href,
  mageWinterMushroom:new URL('../assets/art/winter-mage-mushroom.webp',import.meta.url).href,
  mageWinterGuardian:new URL('../assets/art/winter-mage-guardian.webp',import.meta.url).href,
  knightWinterThorn:new URL('../assets/art/winter-knight-thorn.webp',import.meta.url).href,
  knightWinterMushroom:new URL('../assets/art/winter-knight-mushroom.webp',import.meta.url).href,
  knightWinterGuardian:new URL('../assets/art/winter-knight-guardian.webp',import.meta.url).href,
  villageWinter:new URL('../assets/art/winter.webp',import.meta.url).href,
  forestWinter:new URL('../assets/art/forest-winter.webp',import.meta.url).href,
};
const encounterArt={
  spring:{mage:{thorn:'mageThorn',mushroom:'mageMushroom',guardian:'springDuel'},spellblade:{thorn:'knightThorn',mushroom:'knightMushroom',guardian:'knightGuardian'}},
  summer:{mage:{thorn:'mageSummerThorn',mushroom:'mageSummerMushroom',guardian:'mageSummerGuardian'},spellblade:{thorn:'knightSummerThorn',mushroom:'knightSummerMushroom',guardian:'knightSummerGuardian'}},
  autumn:{mage:{thorn:'mageAutumnThorn',mushroom:'mageAutumnMushroom',guardian:'mageAutumnGuardian'},spellblade:{thorn:'knightAutumnThorn',mushroom:'knightAutumnMushroom',guardian:'knightAutumnGuardian'}},
  winter:{mage:{thorn:'mageWinterThorn',mushroom:'mageWinterMushroom',guardian:'mageWinterGuardian'},spellblade:{thorn:'knightWinterThorn',mushroom:'knightWinterMushroom',guardian:'knightWinterGuardian'}},
};
export function combatArt(talent,enemy,stage=0){
  const data=ENEMIES[enemy],kind=data?.boss?'guardian':data?.sprite===1?'thorn':data?.sprite===2?'mushroom':null;
  if(data?.boss&&enemy!==ROUTE[stage])return null;
  return encounterArt[ROUTE[stage]]?.[talent]?.[kind]||null;
}
const villages={spring:'village',summer:'villageSummer',autumn:'villageAutumn',winter:'villageWinter'};
const forests={spring:'forest',summer:'forestSummer',autumn:'forestAutumn',winter:'forestWinter'};
export const villageArt=stage=>villages[ROUTE[stage]]||null;
export const forestArt=stage=>forests[ROUTE[stage]]||null;
export function episodeArt(talent,stage=0){return talent?[...new Set(['village',villageArt(stage),forestArt(stage),...Object.values(encounterArt[ROUTE[stage]]?.[talent]||{})])].filter(Boolean):['village'];}
export const GLYPHS = new URL('../assets/ui/battle-glyphs.svg', import.meta.url).href;
export const ICONS = new URL('../assets/ui/icons.svg', import.meta.url).href;
