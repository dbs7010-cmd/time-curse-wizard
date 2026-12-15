// Ability combos (2026-12-10): when two abilities both reach Lv3, a new effect switches on.
// Each combo is named and said in one line; the reward cards point at the next one.
export const COMBO_LEVEL=2;
// 2026-12-15 (user: "길을 따로 잡지 않고 각자 조합, 조합 구성 촘촘히"): no path pick. Every combo pairs two
// abilities, mostly from different lines of the same talent; both at Lv2 switch it on. One line, one effect.
// 2026-12-11 (user: "모든 플레이가 같아보여"): a combo changes what the player does, not just a number.
export const COMBOS={
  steam:{talent:'mage',a:'embers',b:'frostHeart',name:'증기 폭발',text:'얼어붙은 적에게 증기 폭발 버튼: 화상을 전부 터뜨린다',action:'steamBurst'},
  backflow:{talent:'mage',a:'echoRune',b:'frostHeart',name:'역류',text:'막은 피해가 충전이 되고, 충전 5면 다음 공격이 공명'},
  emberCrit:{talent:'mage',a:'embers',b:'echoRune',name:'불티',text:'치명타마다 화상 +3'},
  echoStrike:{talent:'mage',a:'resonance',b:'embers',name:'메아리',text:'공명이 터지면 한 번 더 친다(50%)'},
  frostShell:{talent:'mage',a:'frostHeart',b:'resonance',name:'서리 껍질',text:'방어할 때마다 적에게 냉기 2'},
  afterimage:{talent:'spellblade',a:'edgeDrive',b:'evasion',name:'잔상',text:'피하면 턴을 쓰지 않고 바로 되벤다'},
  runeSeal:{talent:'spellblade',a:'pairedRunes',b:'linkArt',name:'룬 각인',text:'룬 5마다 다음 행동은 턴을 쓰지 않는다'},
  bladeRush:{talent:'spellblade',a:'edgeDrive',b:'mirrorEdge',name:'칼바람',text:'검기를 쏟아도 절반이 남는다'},
  spellSteel:{talent:'spellblade',a:'pairedRunes',b:'edgeDrive',name:'마검 연타',text:'검술과 마법을 번갈아 쓰면 룬이 하나 더'},
  runeGuard:{talent:'spellblade',a:'pairedRunes',b:'mirrorEdge',name:'룬 방패',text:'룬이 쌓일 때마다 보호막 3'},
  shatterThorns:{talent:'guardian',a:'thorns',b:'reservoir',name:'역습',text:'보호막이 깨지면 가시가 전부 터진다'},
  clash:{talent:'guardian',a:'chargeWeight',b:'counterCore',name:'맞돌진',text:'기세 8 이상이면 맞돌진 버튼: 무거운 공격을 끊는다',action:'clash'},
  thornHide:{talent:'guardian',a:'thorns',b:'counterCore',name:'가시 가죽',text:'방어할 때마다 가시 +3'},
  chargeMight:{talent:'guardian',a:'chargeWeight',b:'reservoir',name:'무거운 돌진',text:'돌진이 기세를 하나 더 쌓는다'},
  deepWall:{talent:'guardian',a:'reservoir',b:'counterCore',name:'깊은 벽',text:'턴이 끝날 때마다 보호막 3'},
  sacrifice:{talent:'necromancer',a:'corpseThrone',b:'corpseLord',name:'제물',text:'제물 버튼: 시체 하나를 바쳐 체력을 채우고 다음 시체가 강해진다',action:'sacrifice'},
  contagion:{talent:'necromancer',a:'graveInk',b:'wispChorus',name:'전염',text:'망령이 칠 때마다 저주, 이긴 전투의 저주 절반이 다음 전투로'},
  inkRot:{talent:'necromancer',a:'graveInk',b:'corpseLord',name:'썩는 잉크',text:'치명타마다 저주 +2'},
  lordCommand:{talent:'necromancer',a:'corpseLord',b:'wispChorus',name:'군주의 호령',text:'시체 공격 +20%'},
  boneFeast:{talent:'necromancer',a:'corpseThrone',b:'graveInk',name:'피의 잔치',text:'시체가 칠 때마다 체력 2'},
  chainReaction:{talent:'alchemist',a:'blastSalt',b:'gearTrain',name:'연쇄 반응',text:'폭발하면 장치마다 한 번 더 터지고 장치는 사라진다'},
  venomDance:{talent:'alchemist',a:'venomGland',b:'evasion',name:'독 안개 춤',text:'피할 때마다 독 3, 독 20이면 적이 한 턴 쓰러진다'},
  toxicBlast:{talent:'alchemist',a:'blastSalt',b:'venomGland',name:'독 폭발',text:'폭발하면 독 +4'},
  venomCloud:{talent:'alchemist',a:'venomGland',b:'gearTrain',name:'독 장치',text:'방어할 때마다 독 3'},
  gearShield:{talent:'alchemist',a:'gearTrain',b:'evasion',name:'톱니 방패',text:'장치가 있으면 턴마다 보호막 2'},
};
const level=(state,id)=>state?.build?.passives?.[id]||0;
export const hasCombo=(state,id)=>{const c=COMBOS[id];return Boolean(c&&c.talent===state?.talent&&level(state,c.a)>=COMBO_LEVEL&&level(state,c.b)>=COMBO_LEVEL);};
// The combo that taking one more level of this ability would switch on now (for the gold card border).
export function comboOnTake(state,id){return Object.entries(COMBOS).find(([k,c])=>c.talent===state?.talent&&!hasCombo(state,k)&&(c.a===id||c.b===id)&&(level(state,c.a)+(c.a===id?1:0))>=COMBO_LEVEL&&(level(state,c.b)+(c.b===id?1:0))>=COMBO_LEVEL)?.[1]||null;}
export const combosOf=talent=>Object.entries(COMBOS).filter(([,c])=>c.talent===talent).map(([id,c])=>({id,...c}));
// The combo this ability brings closest: the one whose weaker half is highest, not yet on.
export function comboHint(state,ability){
  const list=combosOf(state.talent).filter(c=>c.a===ability||c.b===ability);if(!list.length)return null;
  const scored=list.map(c=>({...c,on:hasCombo(state,c.id),partner:c.a===ability?c.b:c.a})).sort((x,y)=>Number(x.on)-Number(y.on)||Math.min(level(state,y.a),level(state,y.b))-Math.min(level(state,x.a),level(state,x.b)));
  return scored[0];
}
