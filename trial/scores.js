// Run scores kept on this device (the best ten), for the ranking window. The server keeps
// each signed-in player's best for the shared ranking (server/functions leaderboard).
import { scoreParts } from '../src/score.js';
const KEY='tcw.scores.v1';
const all=()=>{try{const list=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(list)?list:[];}catch{return [];}};
// Entries carry the account they were made under; older ones carry none and stay on every list of this phone.
export function localScores(owner=null){return all().filter(e=>!owner||!e.owner||e.owner===owner);}
// One entry per run id; a run that ends after it was counted keeps its higher score.
export function recordScore(state,{achievements=0,owner=null}={}){
  const parts=scoreParts(state,{achievements});if(!state?.id||parts.total<=0)return parts;
  try{const list=all().filter(e=>e.id!==state.id||e.score>parts.total);
    if(!list.some(e=>e.id===state.id))list.push({id:state.id,score:parts.total,talent:state.talent,difficulty:state.difficulty,part:state.part===2?2:1,stage:state.stage,ended:state.scene==='finale',at:Date.now(),...(owner?{owner}:{})});
    list.sort((a,b)=>b.score-a.score);localStorage.setItem(KEY,JSON.stringify(list.filter((e,i)=>list.slice(0,i).filter(x=>x.owner===e.owner).length<10)));}catch{}
  return parts;
}
