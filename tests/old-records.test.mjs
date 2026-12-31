// 2026-12-31 (민건님 17:06): records older versions left without a name (made-up data only).
import test from 'node:test';import assert from 'node:assert/strict';
import { linkOldRecords,hasOldRecords } from '../src/progress.js';import { writeRun } from '../src/run-slot.js';
const store=init=>{const m=new Map(Object.entries(init));return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{m.set(k,String(v));},removeItem:k=>{m.delete(k);},key:i=>[...m.keys()][i]??null,get length(){return m.size;}};};
const OLD={'tcw.clears.v1':'{ "mage:5":{"count":3,"last":"run-a"},"mage:4":{"count":1,"last":"run-x"} }','tcw.clears2.v1':'{"mage:5":{"count":1,"last":"run-y"}}','tcw.achievements.v1':'["first","doom"]','tcw.scores.v1':'[ {"id":"run-a","score":90,"talent":"mage"},{"id":"run-x","score":50,"talent":"mage"} ]'};
const same=s=>{for(const [k,v] of Object.entries(OLD))assert.equal(s.getItem(k),v,k);},read=(s,k)=>JSON.parse(s.getItem(k));
test('without a matching journey nothing is linked and no byte changes',()=>{
  for(const ids of [[],[null,undefined,''],['run-z']]){const s=store(OLD);assert.equal(linkOldRecords(s,'a',ids),0);assert.equal(s.length,4);same(s);}
  const s=store(OLD);assert.equal(linkOldRecords(s,null,['run-a']),0);same(s);assert.equal(hasOldRecords(s),true);assert.equal(hasOldRecords(store({})),false);
});
test('the one entry of the account\'s own journey is copied, once, as one ending',()=>{
  const s=store(OLD);assert.equal(linkOldRecords(s,'a',['run-a']),2);assert.equal(linkOldRecords(s,'a',['run-a']),0);
  assert.deepEqual(read(s,'tcw.clears.v1:a'),{'mage:5':{count:1,last:'run-a'}});assert.deepEqual(read(s,'tcw.scores.v1:a').map(e=>[e.id,e.owner]),[['run-a','a']]);
  assert.equal(s.getItem('tcw.clears2.v1:a'),null);assert.equal(s.getItem('tcw.achievements.v1:a'),null);same(s);
});
test('a journey another account here already holds is no proof',()=>{
  const s=store(OLD);linkOldRecords(s,'a',['run-a']);assert.equal(linkOldRecords(s,'b',['run-a']),0);same(s);
  const t=store(OLD);writeRun(t,'a',JSON.stringify({state:{id:'run-a'}}),1);assert.equal(linkOldRecords(t,'b',['run-a']),0);assert.equal(linkOldRecords(t,'a',['run-a']),2);same(t);
});
test('an account\'s own count is never lowered and broken records are left alone',()=>{
  const s=store({...OLD,'tcw.clears.v1:a':'{"mage:5":{"count":7,"last":"n"}}'});linkOldRecords(s,'a',['run-a']);assert.equal(read(s,'tcw.clears.v1:a')['mage:5'].count,7);same(s);
  for(const bad of ['{oops','[]','null','7']){const b=store({'tcw.clears.v1':bad,'tcw.scores.v1':bad});assert.equal(linkOldRecords(b,'a',['run-a']),0);assert.equal(b.getItem('tcw.clears.v1'),bad);hasOldRecords(b);}
});
