// Sends play counters (src/metrics.js) to the server in small batches. Only events with a valid
// counter key are kept; the queue lives on this device until the server takes it. Nothing is sent
// unless enabled() says so (the app, signed in, not the demo).
import { metricKey, METRIC_BATCH } from '../src/metrics.js';
const KEY='tcw.metrics.queue.v1',MAX=60;
export function createMetrics({send,enabled,storage=globalThis.localStorage,delay=4000}){
  let queue=[],timer=0,sending=false;
  let n=0;const newId=()=>Date.now().toString(36)+'-'+(n++).toString(36)+'-'+Math.random().toString(36).slice(2,8);
  try{const saved=JSON.parse(storage?.getItem(KEY)||'[]');if(Array.isArray(saved))queue=saved.filter(metricKey).map(e=>e.id?e:{...e,id:newId()}).slice(-MAX);}catch{}
  const save=()=>{try{storage?.setItem(KEY,JSON.stringify(queue));}catch{}};
  async function flush(){
    timer=0;if(sending||!queue.length||!enabled())return;
    // 2026-12-29: each event carries an id; only ids the server took (its ack, or the whole batch from a
    // server without acks) leave the queue, so events added or trimmed during the send are never lost.
    sending=true;const batch=queue.slice(0,METRIC_BATCH);
    try{const r=await send(batch);const ack=new Set(Array.isArray(r?.ack)?r.ack:batch.map(e=>e.id));queue=queue.filter(e=>!ack.has(e.id));save();}catch{}finally{sending=false;}
    if(queue.length&&enabled()){timer=setTimeout(flush,delay);timer?.unref?.();}
  }
  return {
    track(event){if(!metricKey(event))return false;queue.push({...event,id:newId()});if(queue.length>MAX)queue=queue.slice(-MAX);save();if(!timer&&enabled()){timer=setTimeout(flush,delay);timer?.unref?.();}return true;},
    flush,
    get size(){return queue.length;},
  };
}
// The run events between two states (one step of the game), for the counters.
export function runEvents(previous,next){
  if(!previous||!next)return [];
  const base={talent:previous.talent,difficulty:previous.difficulty,part:previous.part===2?2:1},out=[];
  if(next.scene==='chapter'&&previous.scene!=='chapter')out.push({name:'stage_clear',...base,stage:next.stage});
  if(next.scene==='finale'&&previous.scene!=='finale')out.push({name:'chapter_clear',...base});
  if(next.scene==='death'&&previous.scene!=='death')out.push({name:'death',...base,stage:previous.stage||0,enemy:previous.battle?.enemyId||null});
  return out;
}
