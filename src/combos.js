// Ability combos (2026-12-10): when two abilities both reach Lv3, a new effect switches on.
// Each combo is named and said in one line; the reward cards point at the next one.
export const COMBO_LEVEL=3;
export const COMBOS={
  // 마법사
  emberCrit:{talent:'mage',a:'embers',b:'precision',name:'불티',text:'치명타가 화상 3을 건다'},
  frostShell:{talent:'mage',a:'frostHeart',b:'ironhide',name:'서리 껍질',text:'방어할 때 적에게 냉기 2'},
  manaCycle:{talent:'mage',a:'echoRune',b:'renewal',name:'마력 순환',text:'턴이 끝날 때 충전 2마다 체력 1 회복'},
  echoStrike:{talent:'mage',a:'resonance',b:'might',name:'메아리',text:'공명이 터지면 절반 피해로 한 번 더 친다'},
  steam:{talent:'mage',a:'embers',b:'frostHeart',name:'증기 폭발',text:'적이 얼어붙을 때 화상의 두 배 피해'},
  // 마법기사
  spellSteel:{talent:'spellblade',a:'linkArt',b:'pairedRunes',name:'마검 순환',text:'번갈아 쓸 때 룬 +1 더'},
  keenEdge:{talent:'spellblade',a:'edgeDrive',b:'precision',name:'날 선 검기',text:'치명타가 검기 +1'},
  bladeRush:{talent:'spellblade',a:'edgeDrive',b:'might',name:'몰아치기',text:'검기를 쏟아도 절반이 남는다'},
  runeGuard:{talent:'spellblade',a:'pairedRunes',b:'ironhide',name:'룬 방패',text:'룬이 쌓일 때 보호막 3'},
  mirrorWall:{talent:'spellblade',a:'mirrorEdge',b:'vitality',name:'거울 벽',text:'반격할 때 체력 2 회복'},
  // 수호자
  deepWall:{talent:'guardian',a:'reservoir',b:'vitality',name:'깊은 성벽',text:'턴이 끝날 때 보호막 +3'},
  thornHide:{talent:'guardian',a:'thorns',b:'ironhide',name:'가시 가죽',text:'방어할 때 가시 +3'},
  spikedWall:{talent:'guardian',a:'thorns',b:'reservoir',name:'가시 성벽',text:'보호막 기술이 가시 +2'},
  chargeMight:{talent:'guardian',a:'chargeWeight',b:'might',name:'무게 실은 돌진',text:'돌진할 때 기세 +1 더'},
  rootCounter:{talent:'guardian',a:'counterCore',b:'renewal',name:'뿌리 반격',text:'반격할 때 체력 2 회복'},
  // 네크로맨서
  lordCommand:{talent:'necromancer',a:'corpseLord',b:'might',name:'군주의 명령',text:'시체 공격 +20%'},
  boneFeast:{talent:'necromancer',a:'corpseThrone',b:'renewal',name:'뼈 잔치',text:'시체가 공격하면 체력 2 회복'},
  inkRot:{talent:'necromancer',a:'graveInk',b:'precision',name:'먹물 부식',text:'치명타가 저주 2'},
  cursedWisp:{talent:'necromancer',a:'wispChorus',b:'graveInk',name:'저주 망령',text:'망령이 공격하면 저주 1'},
  wispHost:{talent:'necromancer',a:'wispChorus',b:'vitality',name:'망령 무리',text:'전투 시작 때 망령 1'},
  // 연금술사
  saltSpark:{talent:'alchemist',a:'blastSalt',b:'precision',name:'소금 불꽃',text:'치명타가 충전 +1'},
  reagentEngine:{talent:'alchemist',a:'reagentArt',b:'gearTrain',name:'시약 기관',text:'불꽃 코일 충전 +1'},
  toxicBlast:{talent:'alchemist',a:'blastSalt',b:'venomGland',name:'독 폭발',text:'압력꽃 폭발이 독 4를 남긴다'},
  venomCloud:{talent:'alchemist',a:'venomGland',b:'evasion',name:'독 구름',text:'방어할 때 적에게 독 3'},
  gearShield:{talent:'alchemist',a:'gearTrain',b:'ironhide',name:'톱니 방패',text:'장치가 쏠 때 보호막 2'},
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
