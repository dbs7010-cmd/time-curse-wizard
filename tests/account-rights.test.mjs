import test from 'node:test';import assert from 'node:assert/strict';import { readFileSync } from 'node:fs';
import { call,data } from './helpers/mock-server.mjs';
import { progressFor,mergeProgress,keepProgress,readProgress } from '../src/progress.js';
// Loaded after the mock, which stands in for the files the deploy copies from src/.
const { takePartTwo,koreaDay }=await import('../server/functions/rules.js');
const store=(init={})=>{const m=new Map(Object.entries(init));return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{m.set(k,String(v));},removeItem:k=>{m.delete(k);}};};
globalThis.localStorage=store();globalThis.sessionStorage=store();
const { partTwoOpen,levelsFor,useAccountProgress }=await import('../trial/journey-view.js');
const { localScores,recordScore }=await import('../trial/scores.js');
const app=readFileSync(new URL('../trial/app.js',import.meta.url),'utf8');
const run=(id,o={})=>({run:JSON.stringify({format:1,death:false,state:{id,scene:'finale',talent:'mage',difficulty:1,...o}}),savedAt:1,runId:id});
const claim=async id=>(await call('claimClear','a',{runId:id})).body;

test("the day's first ending pays 50 without a new achievement, once a day, once a run",async()=>{
  data.clear();data.set('runs/a',run('r1'));const one=await claim('r1');assert.equal(one.daily,50);assert.ok(one.gems>50);
  data.set('runs/a',run('r2'));const same=await claim('r2');assert.deepEqual([same.gems,same.daily],[0,0]);
  data.get('users/a').dailyClearDay=koreaDay(Date.now())-1;
  assert.equal((await claim('r2')).gems,0,'the same run on the next day');
  data.set('runs/a',run('r3',{talent:'mage',difficulty:1}));const next=await claim('r3');assert.equal(next.daily,50);assert.deepEqual(next.fresh,['thrice']);
  data.set('runs/a',run('r4'));assert.equal((await claim('r4')).gems,0);assert.equal((await call('claimClear','b',{runId:'r4'})).status>=400,true,'not another account');
});
test('every first-story ending is asked, once per account and run, and a failed ask may be repeated',()=>{
  assert.match(app,/const key=uid\+' '\+runId;if\(!asked\.has\(key\)\)/);assert.match(app,/if\(r\.status==='failed'\)asked\.delete\(key\)/);
  assert.match(app,/if\(second\)try\{takeProgress[^\n]*\n    else r=await commerce\.claimClear\(id\)/,'the second story never goes to claimClear');
});
test('rights and the last fall are kept per account; nothing nameless is written in the app',()=>{
  assert.equal((app.match(/setItem\(PROFILE_KEY/g)||[]).length,0);assert.equal((app.match(/Item\(FALL_KEY/g)||[]).length,0);
  assert.match(app,/const ownKey=base=>!accountRuns\?base:saveOwner\(\)\?base\+':'\+saveOwner\(\):null/);
  assert.match(app,/signIn\.user=null;useAccountProgress\(null\);openOwnRights\(\)/);assert.match(app,/function openOwnRun\(\)\{\n  openOwnRights\(\)/);
});
test('score lists follow the account; older entries without a name are on no list of an account',()=>{
  globalThis.localStorage=store({'tcw.scores.v1':JSON.stringify([{id:'old',score:5,talent:'mage'}])});
  const s=id=>({id,talent:'mage',difficulty:1,stage:3,node:1,scene:'finale',completed:['a','b'],history:[]});
  recordScore(s('x'),{owner:'a'});recordScore(s('y'),{owner:'b'});recordScore(s('z'));
  const ids=o=>localScores(o).map(e=>e.id).sort();assert.ok(!ids('a').includes('y'));assert.ok(!ids('b').includes('x'));assert.deepEqual([ids('a'),ids('b'),ids(null)],[['x'],['y'],['old','z']]);
});
test('a second-story ending reaches a new phone, is counted once and pays nothing',async()=>{
  data.clear();data.set('users/a',{version:1,gems:7,unlockedTalents:['mage','spellblade'],clears:{'mage:5':1},achievements:['doom']});
  data.set('runs/a',run('p1',{part:2,difficulty:5}));
  const first=(await call('profile','a')).body;await call('profile','a');const doc=data.get('users/a');
  assert.deepEqual(first.progress.clears2,{'mage:5':1});assert.deepEqual(doc.clears2,{'mage:5':1});assert.equal(doc.gems,7);assert.deepEqual(doc.clears,{'mage:5':1});assert.deepEqual(Object.keys(first.profile).sort(),['gems','monthlyPass','removeAds','unlockedTalents','version']);
  data.set('runs/a',run('p2',{part:1,scene:'battle'}));assert.deepEqual((await call('profile','a')).body.progress.clears2,{'mage:5':1},'kept after the save moved on');
  const levels=()=>levelsFor(2).map(l=>l.open);globalThis.localStorage=store();useAccountProgress(null);assert.deepEqual(levels(),[true,false]);
  useAccountProgress(progressFor('a',first.progress));assert.deepEqual(levels(),[true,true]);assert.equal(partTwoOpen(),true);
  useAccountProgress(progressFor('b',(await call('profile','b')).body.progress));assert.deepEqual(levels(),[true,false]);assert.equal(partTwoOpen(),false);useAccountProgress(null);
});
test('older records: only what the server can show counts',()=>{
  const s=o=>run('q',o),none={gems:1};
  assert.deepEqual(takePartTwo(none,s({part:2,difficulty:6,scene:'battle'}),null).clears2,{'any:5':1});
  assert.deepEqual(takePartTwo(none,null,{part:2,difficulty:6}).clears2,{'any:5':1});
  for(const [r,b] of [[null,null],[s({part:2,difficulty:5,scene:'battle'}),null],[s({part:1,difficulty:5}),null],[null,{part:2,difficulty:5}],[s({part:2,difficulty:9}),null],[s({part:2,difficulty:5,talent:'hero'}),null],[{run:'{'},null]])assert.equal(takePartTwo(none,r,b),none);
  const a=keepProgress(localStorage,'a',{clears2:{'mage:5':2}});assert.deepEqual(mergeProgress(a,{clears2:{'mage:5':1,'mage:7':1,'any:5':1}}).clears2,{'mage:5':2,'any:5':1});assert.deepEqual(readProgress(localStorage,'b').clears2,{});
});
