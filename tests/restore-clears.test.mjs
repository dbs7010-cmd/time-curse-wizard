import test from 'node:test';import assert from 'node:assert/strict';import { readFileSync } from 'node:fs';
import { call,data } from './helpers/mock-server.mjs';
import { validProfile,normalizeProfile } from '../src/services.js';import { ACHIEVEMENTS } from '../src/achievements.js';
import { ACCOUNT_PROGRESS_KEY,progressFor,mergeProgress,readProgress,keepProgress,dropProgress } from '../src/progress.js';
const store=(init={})=>{const m=new Map(Object.entries(init));return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{m.set(k,String(v));},removeItem:k=>{m.delete(k);},all:()=>Object.fromEntries(m)};};
globalThis.localStorage=store();globalThis.sessionStorage=store();
const { partTwoOpen,levelsFor,heldAchievements,useAccountProgress }=await import('../trial/journey-view.js');
const KNOWN=ACHIEVEMENTS.map(a=>a.id),CLEARS={'mage:3':1,'mage:4':1,'mage:5':2},HELD=['first','talent-mage','hard','nightmare','doom','thrice'];
const open=()=>levelsFor(1).filter(l=>l.open).map(l=>l.n);
const device=init=>{globalThis.localStorage=store(init);useAccountProgress(null);return localStorage;};
async function signIn(uid){useAccountProgress(readProgress(localStorage,uid));const r=await call('profile',uid),p=progressFor(uid,r.body.progress,KNOWN);if(p)useAccountProgress(keepProgress(localStorage,uid,p));return r.body;}

test('a new phone opens the second story and 악몽·종말 from the account, however often it signs in',async()=>{
  data.clear();data.set('users/a',{version:1,gems:7,unlockedTalents:['mage','spellblade'],removeAds:false,monthlyPass:null,clears:CLEARS,achievements:HELD});
  device();assert.equal(partTwoOpen(),false);assert.deepEqual(open(),[1,2,3]);
  await signIn('a');assert.equal(partTwoOpen(),true);assert.deepEqual(open(),[1,2,3,4,5]);assert.deepEqual(heldAchievements(),HELD);
  const once=localStorage.getItem(ACCOUNT_PROGRESS_KEY),doc=data.get('users/a');await signIn('a');await signIn('a');
  assert.equal(localStorage.getItem(ACCOUNT_PROGRESS_KEY),once);assert.equal(data.get('users/a').gems,7);assert.deepEqual(data.get('users/a').clears,doc.clears);
  assert.equal(localStorage.getItem('tcw.clears.v1'),null,'the device record is not written');
});
test('another account, or nobody, does not inherit it; coming back does, also offline',async()=>{
  device();await signIn('a');useAccountProgress(null);assert.equal(partTwoOpen(),false);
  await signIn('b');assert.equal(partTwoOpen(),false);assert.deepEqual(open(),[1,2,3]);
  useAccountProgress(readProgress(localStorage,'a'));assert.equal(partTwoOpen(),true);
  dropProgress(localStorage,'b');assert.equal(readProgress(localStorage,'a').clears['mage:5'],2);dropProgress(localStorage,'a');assert.deepEqual(readProgress(localStorage,'a').clears,{});
});
test("the device's own endings survive every answer and keep working signed out",async()=>{
  const own=JSON.stringify({'spellblade:5':{count:3,last:'x'}}),ach=JSON.stringify(['first','doom']);
  device({'tcw.clears.v1':own,'tcw.achievements.v1':ach});await signIn('b');await signIn('a');useAccountProgress(null);
  assert.equal(partTwoOpen(),true);assert.equal(localStorage.getItem('tcw.clears.v1'),own);assert.equal(localStorage.getItem('tcw.achievements.v1'),ach);
});
test('merging only grows, and order does not matter',()=>{
  const a={clears:{'mage:5':3},achievements:['doom']},b={clears:{'mage:5':1,'mage:3':2},achievements:['hard']};
  assert.deepEqual(mergeProgress(a,b).clears,{'mage:5':3,'mage:3':2});assert.deepEqual(mergeProgress(b,a).clears,mergeProgress(a,b).clears);
  const s=store();keepProgress(s,'a',a);keepProgress(s,'a',{clears:{},achievements:[]});assert.deepEqual(readProgress(s,'a'),{...a,clears2:{}});
});
test('an answer for another account, a forged one or a broken one changes nothing',()=>{
  for(const bad of [undefined,null,[],'x',{clears:CLEARS},{account:'b',clears:CLEARS},{account:['a'],clears:CLEARS}])assert.equal(progressFor('a',bad,KNOWN),null);
  assert.equal(progressFor('',{account:''},KNOWN),null);
  assert.deepEqual(progressFor('a',{account:'a',clears:{'mage:9':1,'hero:5':1,'mage:5':'1','mage:4':-1,'mage:3':1.5,'__proto__':1},achievements:['doom',5,'free-gems']},KNOWN),{clears:{},clears2:{},achievements:['doom']});
  assert.deepEqual(progressFor('a',{account:'a',clears:null,achievements:{}},KNOWN),{clears:{},clears2:{},achievements:[]});
  for(const raw of ['{','[]','null','{"a":5}'])assert.deepEqual(readProgress(store({[ACCOUNT_PROGRESS_KEY]:raw}),'a'),{clears:{},clears2:{},achievements:[]});
  const full={getItem:()=>null,setItem(){throw new Error('quota');}};assert.equal(keepProgress(full,'a',{clears:{'mage:5':1}}).clears['mage:5'],1);
});
test('a player with no record gets an empty one, and the caller only ever sees their own',async()=>{
  data.clear();const r=await call('profile','new');assert.deepEqual(r.body.progress,{account:'new',clears:{},clears2:{},achievements:[]});
  data.set('users/a',{clears:CLEARS,achievements:HELD});assert.deepEqual((await call('profile','new',{uid:'a',account:'a'})).body.progress.clears,{});
  assert.equal((await call('profile',null)).status,401);
});
test('older app with the new server, newer app with the old server',async()=>{
  data.clear();data.set('users/a',{version:1,gems:7,unlockedTalents:['mage','spellblade'],removeAds:false,monthlyPass:null,clears:CLEARS,achievements:HELD});
  const {profile}=(await call('profile','a')).body;assert.ok(validProfile(profile));assert.deepEqual(Object.keys(normalizeProfile(profile)).sort(),['gems','monthlyPass','removeAds','unlockedTalents','version']);
  assert.equal(progressFor('a',{profile}.progress,KNOWN),null);
});
test('a restored phone cannot be paid twice for an ending or an achievement',async()=>{
  data.clear();const run=(id,difficulty)=>data.set('runs/a',{run:JSON.stringify({format:1,death:false,state:{id,scene:'finale',talent:'mage',difficulty}}),savedAt:1});
  run('r1',5);const first=(await call('claimClear','a',{runId:'r1'})).body;assert.ok(first.fresh.includes('doom'));
  const gems=data.get('users/a').gems;assert.equal(first.gems,gems);
  device();await signIn('a');assert.equal((await call('claimClear','a',{runId:'r1'})).body.gems,0);assert.equal(data.get('users/a').gems,gems);assert.equal(data.get('users/a').clears['mage:5'],1);
  run('r2',5);const again=(await call('claimClear','a',{runId:'r2'})).body;assert.deepEqual(again.fresh,[]);assert.equal(again.gems,0);
  assert.equal((await signIn('a')).progress.clears['mage:5'],2);
});
test('the app binds the record to the signed-in account and lets it go on sign-out',()=>{
  const app=readFileSync(new URL('../trial/app.js',import.meta.url),'utf8');
  assert.match(app,/progressFor\(uid,remote\?\.progress/);assert.match(app,/if\(!mine\(\)\)return;takeProgress\(uid,remote\)/);assert.match(app,/signIn\.user=null;useAccountProgress\(null\)/);
});
