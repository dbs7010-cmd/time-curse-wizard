// Ability combos (2026-12-10): when two abilities both reach Lv3, a new effect switches on.
// Each combo is named and said in one line; the reward cards point at the next one.
export const COMBO_LEVEL=3;
// 2026-12-11 (user: "모든 플레이가 같아보여"): two combos per talent, each pairing path abilities.
// A combo changes what the player does, not a number: a new button, or an old move used differently.
export const COMBOS={
  steam:{talent:'mage',a:'embers',b:'frostHeart',name:'증기 폭발',text:'얼어붙은 적에게 증기 폭발 버튼: 화상을 전부 터뜨린다',action:'steamBurst'},
  backflow:{talent:'mage',a:'echoRune',b:'resonance',name:'역류',text:'방어로 막은 피해가 충전이 되고, 충전 5면 다음 공격이 공명'},
  afterimage:{talent:'spellblade',a:'edgeDrive',b:'evasion',name:'잔상',text:'피하면 턴을 쓰지 않고 바로 되벤다'},
  runeSeal:{talent:'spellblade',a:'pairedRunes',b:'linkArt',name:'룬 각인',text:'룬 5마다 다음 행동은 턴을 쓰지 않는다'},
  shatterThorns:{talent:'guardian',a:'thorns',b:'reservoir',name:'역습',text:'보호막이 깨지면 가시가 전부 터진다'},
  clash:{talent:'guardian',a:'chargeWeight',b:'counterCore',name:'맞돌진',text:'기세 8 이상이면 맞돌진 버튼: 무거운 공격을 끊는다',action:'clash'},
  sacrifice:{talent:'necromancer',a:'corpseThrone',b:'corpseLord',name:'제물',text:'제물 버튼: 시체 하나를 바쳐 체력을 채우고 다음 시체가 강해진다',action:'sacrifice'},
  contagion:{talent:'necromancer',a:'graveInk',b:'wispChorus',name:'전염',text:'망령이 칠 때마다 저주, 이긴 전투의 저주 절반이 다음 전투로'},
  chainReaction:{talent:'alchemist',a:'blastSalt',b:'gearTrain',name:'연쇄 반응',text:'폭발하면 장치마다 한 번 더 터지고 장치는 사라진다'},
  venomDance:{talent:'alchemist',a:'venomGland',b:'evasion',name:'독 안개 춤',text:'피할 때마다 독 3, 독 20이면 적이 한 턴 쓰러진다'},
};
const level=(state,id)=>state?.build?.passives?.[id]||0;
export const hasCombo=(state,id)=>{const c=COMBOS[id];return Boolean(c&&c.talent===state?.talent&&level(state,c.a)>=COMBO_LEVEL&&level(state,c.b)>=COMBO_LEVEL);};
export const combosOf=talent=>Object.entries(COMBOS).filter(([,c])=>c.talent===talent).map(([id,c])=>({id,...c}));
// The combo this ability brings closest: the one whose weaker half is highest, not yet on.
export function comboHint(state,ability){
  const list=combosOf(state.talent).filter(c=>c.a===ability||c.b===ability);if(!list.length)return null;
  const scored=list.map(c=>({...c,on:hasCombo(state,c.id),partner:c.a===ability?c.b:c.a})).sort((x,y)=>Number(x.on)-Number(y.on)||Math.min(level(state,y.a),level(state,y.b))-Math.min(level(state,x.a),level(state,x.b)));
  return scored[0];
}
