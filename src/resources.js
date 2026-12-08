import { SKILL_USES,talentOf,skillLevel,basicLevel,legendOf } from './skills.js';

// Uses belong to this journey, never to account entitlements. A new season
// restocks them; resting restores two uses, not an unlimited combat loop.
export function maxUses(state,id,rank=skillLevel(state,id)||1){return id===talentOf(state).start?Infinity:(SKILL_USES[id]||4)+rank-1+(legendOf(state,id)==='echo'?2:0);}
export function guardCapacity(state){return (state.talent==='guardian'?13:12)+3*(basicLevel(state,'guard')-1)+Math.max(0,state.player.maxMana-talentOf(state).mana);}
export function normalizeResources(state){
  if(!state.build||!state.player)return;
  state.build.uses??={};
  for(const id of Object.keys(state.build.actives))if(id!==talentOf(state).start&&state.build.uses[id]===undefined)state.build.uses[id]=maxUses(state,id);
  for(const id of Object.keys(state.build.uses))if(!state.build.actives[id])delete state.build.uses[id];
  state.supplies??={guard:guardCapacity(state),focus:3};
}
export function remainingUses(state,id){return id===talentOf(state).start?Infinity:state.build.uses[id]??maxUses(state,id);}
export function restock(state,full=false){
  normalizeResources(state);
  for(const id of Object.keys(state.build.uses))state.build.uses[id]=full?maxUses(state,id):Math.min(maxUses(state,id),state.build.uses[id]+2);
  state.supplies.guard=full?guardCapacity(state):Math.min(guardCapacity(state),state.supplies.guard+4);
  state.supplies.focus=full?3:Math.min(3,state.supplies.focus+1); // legacy field; focus is now a skill with its own uses
}
