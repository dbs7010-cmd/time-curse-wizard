// Run scores kept on this device (the best ten), for the ranking window. The server keeps
// each signed-in player's best for the shared ranking (server/functions leaderboard).
import { scoreParts } from '../src/score.js';
const KEY='tcw.scores.v1',keyOf=owner=>owner?KEY+':'+owner:KEY;
const all=(owner=null)=>{try{const list=JSON.parse(localStorage.getItem(keyOf(owner))||'[]');return Array.isArray(list)?list:[];}catch{return [];}};
// A signed-in account has its own list. The nameless one is this device's without an account; an account sees from it only
// what carries its name (linkOldRecords in src/progress.js copies what is shown to be its own).
export function localScores(owner=null){
  if(!owner)return all();const mine=all(owner);
  return [...mine,...all().filter(e=>e.owner===owner&&!mine.some(m=>m.id===e.id))].sort((a,b)=>b.score-a.score);
}
// One entry per run id; a run that ends after it was counted keeps its higher score.
export function recordScore(state,{achievements=0,owner=null}={}){
  const parts=scoreParts(state,{achievements});if(!state?.id||parts.total<=0)return parts;
  try{const list=all(owner).filter(e=>e.id!==state.id||e.score>parts.total);
    if(!list.some(e=>e.id===state.id))list.push({id:state.id,score:parts.total,talent:state.talent,difficulty:state.difficulty,part:state.part===2?2:1,stage:state.stage,ended:state.scene==='finale',at:Date.now(),...(owner?{owner}:{})});
    list.sort((a,b)=>b.score-a.score);localStorage.setItem(keyOf(owner),JSON.stringify(list.filter((e,i)=>list.slice(0,i).filter(x=>x.owner===e.owner).length<10)));}catch{}
  return parts;
}
