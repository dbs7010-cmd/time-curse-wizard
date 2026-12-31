import test from 'node:test';import assert from 'node:assert/strict';
import { DEVICE_RUN_KEY,DEVICE_AT_KEY,runKey,readRun,writeRun,removeRun,keepCopy,chooseRun,sameJourney,tokenOwner } from '../src/run-slot.js';
const store=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{m.set(k,String(v));},removeItem:k=>{m.delete(k);},m};};
const save=(id,step=0)=>JSON.stringify({format:1,death:false,state:{id,step}}),jwt=v=>'h.'+Buffer.from(JSON.stringify(v)).toString('base64url')+'.s';

test('each account has its own journey, and the nameless slot is none of theirs',()=>{
  const s=store();writeRun(s,null,save('guest'),5);writeRun(s,'a',save('a1'),10);
  assert.equal(readRun(s,'b'),null);assert.deepEqual(readRun(s,'a'),{run:save('a1'),at:10});assert.deepEqual(readRun(s),{run:save('guest'),at:5});
  writeRun(s,'b',save('b1'),20);removeRun(s,'b');assert.equal(readRun(s,'a').run,save('a1'));assert.equal(s.getItem(DEVICE_RUN_KEY),save('guest'));assert.equal(s.getItem(DEVICE_AT_KEY),'5');
});
test('a slot that names someone else, or no longer reads, is not opened',()=>{
  const s=store();s.setItem(runKey('b'),JSON.stringify({owner:'a',run:save('a1'),at:1}));assert.equal(readRun(s,'b'),null);
  for(const bad of ['{','null','[]','{"owner":"b"}']){s.setItem(runKey('b'),bad);assert.equal(readRun(s,'b'),null);}
});
test('the newer of the two copies wins and the older one is kept aside',()=>{
  const own={run:save('a1',1),at:10};
  assert.equal(chooseRun({own,cloud:{run:save('a1',2),savedAt:20}}).from,'cloud');assert.equal(chooseRun({own,cloud:{run:save('a1',0),savedAt:9}}).from,'own');
  assert.equal(chooseRun({own,cloud:null}).from,'own');assert.equal(chooseRun({cloud:{run:null}}),null);
  const s=store();writeRun(s,'a',own.run,10);keepCopy(s,'a','before-cloud');assert.deepEqual(JSON.parse(s.getItem(runKey('a')+'.before-cloud')),{owner:'a',...own});
});
test('the nameless save joins only the account whose server save is the same journey, and only if further along',()=>{
  const device={run:save('a1',5),at:50};
  assert.equal(chooseRun({device,cloud:{run:save('a1',3),savedAt:30}}).from,'device');
  assert.equal(chooseRun({device,cloud:{run:save('b1'),savedAt:30}}).from,'cloud');
  assert.equal(chooseRun({device,cloud:{run:null}}),null);assert.equal(chooseRun({device}),null);
  assert.equal(chooseRun({device,cloud:{run:save('a1',9),savedAt:90}}).from,'cloud');
  assert.equal(chooseRun({own:{run:save('a2'),at:60},device,cloud:{run:save('a1',3),savedAt:30}}).from,'own');
  for(const bad of ['{',JSON.stringify({state:{}}),JSON.stringify({state:{id:5}})])assert.equal(sameJourney(bad,bad),false);
});
test('a call made for one account is not sent once another holds the sign-in',async()=>{
  assert.equal(tokenOwner(jwt({sub:'a'})),'a');assert.equal(tokenOwner('test'),null);
  let who='a';const sent=[];globalThis.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',registerPlugin:()=>({getCurrentUser:async()=>({user:{uid:who}}),getIdToken:async()=>({token:jwt({sub:who})})})};
  const real=globalThis.fetch;globalThis.fetch=async(u,o)=>{sent.push([String(u).split('/').pop(),o.headers.authorization]);return {ok:true,json:async()=>({})};};
  try{const {cloud}=await import('../src/native.js?account');await cloud.saveRun(save('a1'),1,'a');assert.equal(sent.length,1);who='b';
    for(const go of [()=>cloud.saveRun(save('a1'),2,'a'),()=>cloud.loadRun('a'),()=>cloud.profile('a')])await assert.rejects(go,/account-changed/);assert.equal(sent.length,1);
  }finally{globalThis.fetch=real;delete globalThis.Capacitor;}
});
