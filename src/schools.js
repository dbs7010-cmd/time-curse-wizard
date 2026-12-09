// Enemies fight inside the same five schools as the hero's talents, each keeping its own look:
//   mage        every third spell bursts for double; heavy spells leave embers (burn)
//   spellblade  switching between blade and spell carries the momentum (+40%)
//   guardian    wind-ups raise a thorny shell that strikes back while the shield holds
//   necromancer hexes that eat at the hero every turn; wind-ups raise a wisp that joins each attack
//   alchemist   reagents soak in and the heavy blow detonates them; wind-ups set a device that fires each turn
// Which move gets which rule follows the move's shape (wind-up, heavy, several hits, single hit),
// so every creature's existing names and tells keep working. The player reads the school from
// the prose and learns the answers by playing: guard the burst, break the shell, clear the hex,
// scatter wisps and devices with several hits.
export const SCHOOL_RULES={
  arcaneBurst:1.5,      // the third enemy spell deals double
  edgeSwitch:1.2,     // switching blade ↔ spell
  thorns:.15,          // thorn damage per struck shield, × enemy attack (once per hero action)
  hexCap:4,
  minionCap:2,minionHit:.15,  // each wisp adds this × attack to every attack
  deviceCap:2,deviceHit:.12,  // each device fires this × attack after every enemy blow
  reagentCap:2,reagentBurst:.35,
};
export const SCHOOL_NAMES={mage:'마법사',spellblade:'마법기사',guardian:'수호자',necromancer:'네크로맨서',alchemist:'연금술사'};

function shape(move){return move.preparing?'prep':move.heavy?'heavy':(move.hits||1)>1?'multi':'single';}
const KITS={
  mage:{prep:{arcane:true},heavy:{arcane:true,poison:2,ember:true},multi:{arcane:true},single:{arcane:true}},
  spellblade:{prep:{},heavy:{edge:'blade'},multi:{edge:'blade'},single:{edge:'magic'}},
  guardian:{prep:{thorns:true},heavy:{},multi:{},single:{}},
  necromancer:{prep:{raise:true,shield:0},heavy:{},multi:{hex:1},single:{hex:2}},
  alchemist:{prep:{device:true,shield:0},heavy:{detonate:true},multi:{},single:{reagent:true}},
};
// A necromancer's hex replaces spore poison; an alchemist's reagent keeps it.
export function applySchool(pattern,...schools){
  return pattern.map(move=>{
    let next={...move};
    for(const school of schools){
      const add=KITS[school][shape(move)];
      next={...next,...add};
      if(school==='necromancer'&&next.poison){next.hex=Math.max(next.hex||0,next.poison);delete next.poison;}
      if(add.shield===0&&move.shield)next.shield=Math.round(move.shield*.4);
    }
    return next;
  });
}
export function schoolOf(enemy){return enemy.school||'guardian';}
