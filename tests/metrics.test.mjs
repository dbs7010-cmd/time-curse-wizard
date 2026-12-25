// Launch-week play counters: only listed events with sane fields become counter keys, the keys carry
// no person or device, the queue keeps events until the server takes them, and a step of the game
// yields the right run events.
import test from 'node:test';
import assert from 'node:assert/strict';
import { metricKey, METRIC_EVENTS } from '../src/metrics.js';
import { createMetrics, runEvents } from '../trial/metrics-queue.js';

const base={talent:'mage',difficulty:2,part:1};
test('each listed event maps to one counter key; anything else is dropped',()=>{
  assert.equal(metricKey({name:'run_start',...base}),'run_start:mage:d2:p1');
  assert.equal(metricKey({name:'stage_clear',...base,stage:1}),'stage_clear:mage:d2:p1:s1');
  assert.equal(metricKey({name:'chapter_clear',...base}),'chapter_clear:mage:d2:p1');
  assert.equal(metricKey({name:'death',...base,stage:1,enemy:'summerGuardian'}),'death:mage:d2:p1:s1:summerGuardian');
  assert.equal(metricKey({name:'death',...base,stage:0,enemy:null}),'death:mage:d2:p1:s0:none');
  assert.equal(metricKey({name:'shop_open',...base,reason:'refresh'}),'shop_open:mage:d2:p1:refresh');
  assert.equal(metricKey({name:'purchase_first',...base,stage:2,product:'tcw.gems550'}),'purchase_first:mage:d2:p1:s2:tcw_gems550');
  for(const bad of [null,{},{name:'login',...base},{name:'run_start',talent:'hacker',difficulty:2},{name:'run_start',talent:'mage',difficulty:99},
    {name:'stage_clear',...base,stage:-1},{name:'death',...base,stage:99,enemy:'thorn'},{name:'shop_open',...base,reason:'x'},{name:'purchase_first',...base,stage:1,product:'other.app'}])
    assert.equal(metricKey(bad),null,JSON.stringify(bad));
  // No key part can carry an email, a uid or free text.
  assert.equal(metricKey({name:'death',...base,stage:1,enemy:'someone@example.com'}),'death:mage:d2:p1:s1:none');
  assert.equal(METRIC_EVENTS.length,6);
});

test('a game step yields stage clears, the chapter clear and the place of a fall',()=>{
  const prev={...base,scene:'battle',stage:1,battle:{enemyId:'summerGuardian'}};
  assert.deepEqual(runEvents(prev,{...prev,scene:'chapter',stage:1}),[{name:'stage_clear',...base,stage:1}]);
  assert.deepEqual(runEvents(prev,{scene:'death',stage:0}),[{name:'death',...base,stage:1,enemy:'summerGuardian'}]);
  assert.deepEqual(runEvents({...prev,scene:'tower'},{...prev,scene:'finale'}),[{name:'chapter_clear',...base}]);
  assert.deepEqual(runEvents(prev,{...prev,scene:'battle'}),[]);
});

test('the queue sends in batches only when enabled, and keeps events the server did not take',async()=>{
  const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  let on=false,fail=true;const sent=[];
  const m=createMetrics({storage,delay:1e9,enabled:()=>on,send:async b=>{if(fail)throw new Error('offline');sent.push(b);}});
  assert.equal(m.track({name:'nope'}),false);
  for(let i=0;i<25;i++)m.track({name:'run_start',...base});
  assert.equal(m.size,25);await m.flush();assert.equal(sent.length,0,'nothing is sent while disabled');
  on=true;await m.flush();assert.equal(m.size,25,'a failed send keeps the events');
  fail=false;await m.flush();assert.equal(sent[0].length,20);assert.equal(m.size,5);
  const again=createMetrics({storage,delay:1e9,enabled:()=>false,send:async()=>{}});assert.equal(again.size,5,'the queue survives a restart');
});
