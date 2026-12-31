// Ability combos (2026-12-10): when two abilities both reach Lv3, a new effect switches on.
// Each combo is named and said in one line (short: the few words a growth card shows, 2026-12-30 23:35); the reward cards point at the next one.
export const COMBO_LEVEL=2;
// 2026-12-15 (user: "길을 따로 잡지 않고 각자 조합, 조합 구성 촘촘히"): no path pick. Every combo pairs two
// abilities, mostly from different lines of the same talent; both at Lv2 switch it on. One line, one effect.
// 2026-12-11 (user: "모든 플레이가 같아보여"): a combo changes what the player does, not just a number.
export const COMBOS={
  steam:{slot:'action',talent:'mage',a:'embers',b:'frostHeart',name:'증기 폭발',short:'얼린 적의 화상을 터뜨린다',text:'얼어붙은 적에게 증기 폭발 버튼: 화상을 전부 터뜨린다',action:'steamBurst'},
  backflow:{slot:'guard',talent:'mage',a:'echoRune',b:'frostHeart',name:'역류',short:'막은 피해로 공명 충전',text:'막은 피해가 충전이 되고, 충전 5면 다음 공격이 공명'},
  emberCrit:{slot:'basic',talent:'mage',a:'embers',b:'echoRune',name:'불티',short:'치명타마다 화상 +3',text:'치명타마다 화상 +3'},
  echoStrike:{slot:'basic',talent:'mage',a:'resonance',b:'embers',name:'메아리',short:'공명 뒤 한 번 더',text:'공명이 터지면 한 번 더 친다(50%)'},
  frostShell:{slot:'guard',talent:'mage',a:'frostHeart',b:'resonance',name:'서리 껍질',short:'방어하면 냉기 2',text:'방어할 때마다 적에게 냉기 2'},
  afterimage:{slot:'basic',talent:'spellblade',a:'edgeDrive',b:'evasion',name:'잔상',short:'피하면 바로 되벤다',text:'피하면 턴을 쓰지 않고 바로 되벤다'},
  runeSeal:{slot:'basic',talent:'spellblade',a:'pairedRunes',b:'linkArt',name:'룬 각인',short:'룬 5마다 행동 한 번 공짜',text:'룬 5마다 다음 행동은 턴을 쓰지 않는다'},
  bladeRush:{slot:'basic',talent:'spellblade',a:'edgeDrive',b:'mirrorEdge',name:'남는 검기',short:'검기 절반이 남는다',text:'검기를 쏟아도 절반이 남는다'},
  spellSteel:{slot:'basic',talent:'spellblade',a:'pairedRunes',b:'edgeDrive',name:'마검 연타',short:'번갈아 쓰면 룬 +1',text:'검술과 마법을 번갈아 쓰면 룬이 하나 더'},
  runeGuard:{slot:'guard',talent:'spellblade',a:'pairedRunes',b:'mirrorEdge',name:'룬 방패',short:'룬마다 보호막 3',text:'룬이 쌓일 때마다 보호막 3'},
  shatterThorns:{slot:'guard',talent:'guardian',a:'thorns',b:'reservoir',name:'역습',short:'보호막이 깨지면 가시 폭발',text:'보호막이 깨지면 가시가 전부 터진다'},
  clash:{slot:'action',talent:'guardian',a:'chargeWeight',b:'counterCore',name:'맞돌진',short:'기세 8에 맞돌진',text:'기세 8 이상이면 맞돌진 버튼: 무거운 공격을 끊는다',action:'clash'},
  thornHide:{slot:'guard',talent:'guardian',a:'thorns',b:'counterCore',name:'가시 가죽',short:'방어하면 가시 +3',text:'방어할 때마다 가시 +3'},
  chargeMight:{slot:'basic',talent:'guardian',a:'chargeWeight',b:'reservoir',name:'무거운 돌진',short:'돌진 기세 +1',text:'돌진이 기세를 하나 더 쌓는다'},
  deepWall:{slot:'guard',talent:'guardian',a:'reservoir',b:'counterCore',name:'깊은 벽',short:'턴마다 보호막 3',text:'턴이 끝날 때마다 보호막 3'},
  sacrifice:{slot:'action',talent:'necromancer',a:'corpseThrone',b:'corpseLord',name:'제물',short:'시체를 바쳐 체력 회복',text:'제물 버튼: 시체 하나를 바쳐 체력을 채우고 다음 시체가 강해진다',action:'sacrifice'},
  contagion:{slot:'basic',talent:'necromancer',a:'graveInk',b:'wispChorus',name:'전염',short:'망령이 저주를 옮긴다',text:'망령이 칠 때마다 저주, 이긴 전투의 저주 절반이 다음 전투로'},
  inkRot:{slot:'basic',talent:'necromancer',a:'graveInk',b:'corpseLord',name:'썩는 잉크',short:'치명타마다 저주 +2',text:'치명타마다 저주 +2'},
  lordCommand:{slot:'basic',talent:'necromancer',a:'corpseLord',b:'wispChorus',name:'군주의 호령',short:'시체 공격 +20%',text:'시체 공격 +20%'},
  boneFeast:{slot:'basic',talent:'necromancer',a:'corpseThrone',b:'graveInk',name:'피의 잔치',short:'시체가 치면 체력 2',text:'시체가 칠 때마다 체력 2'},
  chainReaction:{slot:'basic',talent:'alchemist',a:'blastSalt',b:'gearTrain',name:'연쇄 반응',short:'폭발이 장치마다 한 번 더',text:'폭발하면 장치마다 한 번 더 터지고 장치는 사라진다'},
  venomDance:{slot:'guard',talent:'alchemist',a:'venomGland',b:'evasion',name:'독 안개 춤',short:'피하면 독 3',text:'피할 때마다 독 3, 독 20이면 적이 한 턴 쓰러진다'},
  toxicBlast:{slot:'basic',talent:'alchemist',a:'blastSalt',b:'venomGland',name:'독 폭발',short:'폭발하면 독 +4',text:'폭발하면 독 +4'},
  venomCloud:{slot:'guard',talent:'alchemist',a:'venomGland',b:'gearTrain',name:'독 장치',short:'방어하면 독 3',text:'방어할 때마다 독 3'},
  gearShield:{slot:'guard',talent:'alchemist',a:'gearTrain',b:'evasion',name:'톱니 방패',short:'장치가 있으면 보호막 2',text:'장치가 있으면 턴마다 보호막 2'},
};
const level=(state,id)=>state?.build?.passives?.[id]||0;
// 2026-12-30 (민건님 17:52 "특성이 7렙 연관된 거 두 개 찍히면 합성"): on a growth run a combo is a fusion. Both traits at
// Lv7 put its card ('merge:pair:<id>', fusion.js) in the next battle reward; taking the card switches the effect on.
export const PAIR_LEVEL=7;
const growth=state=>state?.growth===1;
export const pairReady=(state,id)=>{const c=COMBOS[id];return Boolean(c&&growth(state)&&c.talent===state.talent&&level(state,c.a)>=PAIR_LEVEL&&level(state,c.b)>=PAIR_LEVEL);};
export const hasCombo=(state,id)=>{const c=COMBOS[id];if(growth(state))return Boolean(c&&c.talent===state.talent&&state.build?.fused?.['pair:'+id]!==undefined);return Boolean(c&&c.talent===state?.talent&&level(state,c.a)>=COMBO_LEVEL&&level(state,c.b)>=COMBO_LEVEL);};
const need=state=>growth(state)?PAIR_LEVEL:COMBO_LEVEL;
// The combo that taking one more level of this ability would switch on now (for the gold card border).
export function comboOnTake(state,id,gain=1){const n=need(state);return Object.entries(COMBOS).find(([k,c])=>c.talent===state?.talent&&!hasCombo(state,k)&&!pairReady(state,k)&&(c.a===id||c.b===id)&&(level(state,c.a)+(c.a===id?gain:0))>=n&&(level(state,c.b)+(c.b===id?gain:0))>=n)?.[1]||null;}
// 2026-12-29 (민건님 18:20: 다음 빌드 목표 명확화): the combo a pick moves one step closer to, when its
// partner is already owned but the pick alone does not switch it on. Reward cards say '조합 · 이름 1/2'.
export function comboStep(state,id,gain=1){
  const n=need(state);const hit=Object.entries(COMBOS).find(([k,c])=>c.talent===state?.talent&&!hasCombo(state,k)&&(c.a===id||c.b===id)&&level(state,c.a===id?c.b:c.a)>=1&&level(state,id)<n);
  if(!hit)return null;const [,c]=hit;const have=Math.min(n,level(state,c.a)+(c.a===id?gain:0))+Math.min(n,level(state,c.b)+(c.b===id?gain:0));
  return have<n*2?{...c,have,need:n*2}:null;
}
// The pairs a trait belongs to, with both levels (info window: '증기 폭발 · 잔불 5/7 + 서리 3/7').
export const pairsOf=(state,ability)=>combosOf(state.talent).filter(c=>c.a===ability||c.b===ability).map(c=>({...c,partner:c.a===ability?c.b:c.a,on:hasCombo(state,c.id),ready:pairReady(state,c.id),levels:[level(state,c.a),level(state,c.b)]}));
export const combosOf=talent=>Object.entries(COMBOS).filter(([,c])=>c.talent===talent).map(([id,c])=>({id,...c}));
// The combo this ability brings closest: the one whose weaker half is highest, not yet on.
export function comboHint(state,ability){
  const list=combosOf(state.talent).filter(c=>c.a===ability||c.b===ability);if(!list.length)return null;
  const scored=list.map(c=>({...c,on:hasCombo(state,c.id),partner:c.a===ability?c.b:c.a})).sort((x,y)=>Number(x.on)-Number(y.on)||Math.min(level(state,y.a),level(state,y.b))-Math.min(level(state,x.a),level(state,x.b)));
  return scored[0];
}

// 2026-12-16 (user: "조합하면 스킬이 바뀌어야 하는데 뭐가 뭔지 직관적이지 않아"): every combo changes one
// button the player always has: the basic attack ('basic'), the guard ('guard'), or adds a new button
// ('action'). The battle bar renames that button to the combo, so the change is seen where it is used.
export const slotCombos=(state,slot)=>Object.entries(COMBOS).filter(([k,c])=>c.slot===slot&&hasCombo(state,k)).map(([id,c])=>({id,...c}));
