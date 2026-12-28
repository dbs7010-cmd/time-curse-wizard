// Play counters for the first days after launch: how many runs start, how far they get, where they
// fall and where a player first buys. Shared by the app and the server (copied at deploy like the
// catalog). An event becomes one counter key; nothing in it names a person or a device, and the
// server only adds 1 to that day's counter. Anything outside this list is dropped.
export const METRIC_EVENTS=['run_start','stage_clear','chapter_clear','death','shop_open','purchase_first'];
const TALENTS=['mage','spellblade','guardian','necromancer','alchemist'];
const REASONS=['menu','refresh','revive','talent'];
const word=v=>typeof v==='string'&&/^[a-zA-Z][a-zA-Z0-9]{0,31}$/.test(v)?v:null;
const int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi?v:null;
// The counter key for one event (a flat Firestore field name, parts joined by ':'), or null when the event is not on the list or a field is off.
export function metricKey(e){
  if(!e||typeof e!=='object'||!METRIC_EVENTS.includes(e.name))return null;
  const t=TALENTS.includes(e.talent)?e.talent:null,d=int(e.difficulty,1,9),p=e.part===2?2:1;
  if(!t||d==null)return null;
  const base=e.name+':'+t+':d'+d+':p'+p;
  switch(e.name){
    case 'run_start':case 'chapter_clear':return base;
    case 'stage_clear':{const s=int(e.stage,0,15);return s==null?null:base+':s'+s;}
    case 'death':{const s=int(e.stage,0,15),foe=word(e.enemy);return s==null?null:base+':s'+s+':'+(foe||'none');}
    case 'shop_open':return REASONS.includes(e.reason)?base+':'+e.reason:null;
    case 'purchase_first':{const id=typeof e.product==='string'&&/^tcw\.[a-z0-9.]{2,40}$/.test(e.product)?e.product.replace(/\./g,'_'):null,s=int(e.stage,0,15);return id&&s!=null?base+':s'+s+':'+id:null;}
  }
  return null;
}
export const METRIC_BATCH=20;
