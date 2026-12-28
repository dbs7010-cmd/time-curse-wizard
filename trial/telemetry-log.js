// Local recorder for src/telemetry.js (JSON v1). Keeps the latest events on this device for QA export.
// It never sends: there is no network code here. A hidden tab is a heartbeat, not the end of a session;
// only a real page exit records session_end, so drop-off is estimated later from heartbeat gaps.
import { TELEMETRY, telemetryEvent, exportTelemetry, progressEvents } from '../src/telemetry.js';
const KEY='tcw.telemetry.v1',SEEN='tcw.telemetry.seen.v1';
const hex=(n,random)=>{let s='';const c=globalThis.crypto;if(c?.getRandomValues&&!random){const a=new Uint8Array(n);c.getRandomValues(a);for(const b of a)s+=b.toString(16).padStart(2,'0');return s;}for(let i=0;i<n*2;i++)s+=Math.floor((random||Math.random)()*16).toString(16);return s;};
export function createTelemetry({storage=globalThis.localStorage,now=()=>Date.now(),random=null,buildId='dev',source='qa',max=500,bossOf}={}){
  const started=now(),sessionId=hex(8,random);let count=0,events=[],seen={};
  try{const saved=JSON.parse(storage?.getItem(KEY)||'[]');if(Array.isArray(saved))events=saved.slice(-max);}catch{}
  try{const saved=JSON.parse(storage?.getItem(SEEN)||'{}');if(saved&&typeof saved==='object')seen=saved;}catch{}
  const save=()=>{try{storage?.setItem(KEY,JSON.stringify(events));storage?.setItem(SEEN,JSON.stringify(seen));}catch{}};
  function record(event,stage,{once=false,runId=null}={}){
    if(once&&runId){const list=seen[runId]||(seen[runId]=[]);if(list.includes(event+':'+stage))return null;list.push(event+':'+stage);const runs=Object.keys(seen);if(runs.length>20)delete seen[runs[0]];}
    const e=telemetryEvent({buildId,sessionId,eventId:sessionId+'-'+(++count).toString(36)+'-'+hex(3,random),now:now(),event,stage,elapsedMs:now()-started,source});
    if(!e)return null;events.push(e);if(events.length>max)events=events.slice(-max);save();return e;
  }
  return {
    sessionId,send:TELEMETRY.send,record,
    progress(prev,next){return progressEvents(prev,next,{bossOf}).map(x=>record(x.event,x.stage,{once:x.once,runId:next?.id||prev?.id})).filter(Boolean);},
    export:()=>exportTelemetry(events),
    clear(){events=[];seen={};save();},
    get size(){return events.length;},
  };
}
