// Sends play counters (src/metrics.js) to the server in small batches. Only events with a valid
// counter key are kept; the queue lives on this device until the server takes it. Nothing is sent
// unless enabled() says so (the app, signed in, not the demo).
import { metricKey, METRIC_BATCH } from '../src/metrics.js';
const KEY='tcw.metrics.queue.v1',MAX=60;
export function createMetrics({send,enabled,storage=globalThis.localStorage,delay=4000}){
  let queue=[],timer=0,sending=false;
  try{const saved=JSON.parse(storage?.getItem(KEY)||'[]');if(Array.isArray(saved))queue=saved.filter(metricKey).slice(-MAX);}catch{}
  const save=()=>{try{storage?.setItem(KEY,JSON.stringify(queue));}catch{}};
  async function flush(){
    timer=0;if(sending||!queue.length||!enabled())return;
    sending=true;const batch=queue.slice(0,METRIC_BATCH);
    try{await send(batch);queue=queue.slice(batch.length);save();}catch{}finally{sending=false;}
    if(queue.length&&enabled()){timer=setTimeout(flush,delay);timer?.unref?.();}
  }
  return {
    track(event){if(!metricKey(event))return false;queue.push(event);if(queue.length>MAX)queue=queue.slice(-MAX);save();if(!timer&&enabled()){timer=setTimeout(flush,delay);timer?.unref?.();}return true;},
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
