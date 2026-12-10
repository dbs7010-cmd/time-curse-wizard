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
