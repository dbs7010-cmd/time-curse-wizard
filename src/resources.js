import { OMEN_RULES } from './content.js';
import { sandCost,talentOf,skillLevel,basicLevel,legendOf,ROTATION,rotates } from './skills.js';

// Uses belong to this journey, never to account entitlements. A new season
// restocks them; resting restores two uses, not an unlimited combat loop.
// 2026-12-14: skills share the season's hourglass sand (skills.js sandCost). The camp before a
// guardian offers health or turning the hourglass. Out of sand, a skill costs health instead.
export const SAND_MAX=16,SAND_BLOOD=.05;
// 2026-12-28 (user: 마법기사 반복 줄이기): right after 빛결 베기, the spellblade's next other skill costs one sand less,
// so cut → skill → cut is a rhythm the hourglass can afford instead of cut, cut, cut.
export const sandFlow=(state,id)=>!rotates('spellblade')&&state?.talent==='spellblade'&&state.battle?.lastStrike===talentOf(state).start&&id!==talentOf(state).start&&sandCost(id)>0?1:0;
export const sandCostFor=(state,id)=>id===talentOf(state).start?0:Math.max(0,sandCost(id)-sandFlow(state,id));
export const sandHp=(state,id)=>Math.max(1,Math.round(state.player.maxHp*SAND_BLOOD*sandCostFor(state,id)));
export const sandMax=state=>state?.omen==='drySand'?OMEN_RULES.drySand:SAND_MAX;
export const sandShort=(state,id)=>sandCostFor(state,id)>(state.supplies?.sand??sandMax(state));
export function maxUses(){return Infinity;}
export function guardCapacity(state){return (state.talent==='guardian'?13:12)+3*(basicLevel(state,'guard')-1)+Math.max(0,state.player.maxMana-talentOf(state).mana);}
export function normalizeResources(state){
  if(!state.build||!state.player)return;
  state.build.uses??={};
  for(const id of Object.keys(state.build.uses))delete state.build.uses[id];
  state.supplies??={guard:guardCapacity(state),focus:3};
  if(!Number.isInteger(state.supplies.sand))state.supplies.sand=sandMax(state);state.supplies.sand=Math.max(0,Math.min(sandMax(state),state.supplies.sand));
}
export function remainingUses(){return Infinity;}
export function restock(state,full=false){
  normalizeResources(state);
  for(const id of Object.keys(state.build.uses))state.build.uses[id]=full?maxUses(state,id):Math.min(maxUses(state,id),state.build.uses[id]+2);
  state.supplies.sand=full?sandMax(state):Math.min(sandMax(state),state.supplies.sand+4);
  state.supplies.guard=full?guardCapacity(state):Math.min(guardCapacity(state),state.supplies.guard+4);
  state.supplies.focus=full?3:Math.min(3,state.supplies.focus+1); // legacy field; focus is now a skill with its own uses
}
