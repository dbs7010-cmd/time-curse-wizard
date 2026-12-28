// Run scores kept on this device (the best ten), for the ranking window. The server keeps
// each signed-in player's best for the shared ranking (server/functions leaderboard).
import { scoreParts } from '../src/score.js';
const KEY='tcw.scores.v1';
export function localScores(){try{const list=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(list)?list:[];}catch{return [];}}
// One entry per run id; a run that ends after it was counted keeps its higher score.
export function recordScore(state,{achievements=0}={}){
  const parts=scoreParts(state,{achievements});if(!state?.id||parts.total<=0)return parts;
  try{const list=localScores().filter(e=>e.id!==state.id||e.score>parts.total);
    if(!list.some(e=>e.id===state.id))list.push({id:state.id,score:parts.total,talent:state.talent,difficulty:state.difficulty,part:state.part===2?2:1,stage:state.stage,ended:state.scene==='finale',at:Date.now()});
    list.sort((a,b)=>b.score-a.score);localStorage.setItem(KEY,JSON.stringify(list.slice(0,10)));}catch{}
  return parts;
}
