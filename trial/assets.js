export const ART = {
  springDuel: new URL('../assets/art/spring-duel.webp', import.meta.url).href,
  mageThorn:new URL('../assets/art/spring-mage-thorn.webp',import.meta.url).href,
  mageMushroom:new URL('../assets/art/spring-mage-mushroom.webp',import.meta.url).href,
  knightGuardian:new URL('../assets/art/spring-knight-guardian.webp',import.meta.url).href,
  knightThorn:new URL('../assets/art/spring-knight-thorn.webp',import.meta.url).href,
  knightMushroom:new URL('../assets/art/spring-knight-mushroom.webp',import.meta.url).href,
  village:new URL('../assets/art/spring.webp',import.meta.url).href,
  forest:new URL('../assets/art/forest.webp',import.meta.url).href,
};
const encounterArt={mage:{thorn:'mageThorn',mushroom:'mageMushroom',spring:'springDuel'},spellblade:{thorn:'knightThorn',mushroom:'knightMushroom',spring:'knightGuardian'}};
export function combatArt(talent,enemy){return encounterArt[talent]?.[enemy]||null;}
export const GLYPHS = new URL('../assets/ui/battle-glyphs.svg', import.meta.url).href;
export const ICONS = new URL('../assets/ui/icons.svg', import.meta.url).href;
