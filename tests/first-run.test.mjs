// 2026-12-31 (민건님 15:39): endings reached while signed in belong to that account; the older nameless records stay.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import { newRun } from '../src/engine.js';
const make=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),m};};
globalThis.localStorage=make();globalThis.sessionStorage=make();
const { createJourneyViews,partTwoOpen,levelsFor,heldAchievements,useAccountProgress }=await import('../trial/journey-view.js');
const { emptyProgress }=await import('../src/progress.js');
let uid=null,state=null;
const node=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k==='childElementCount'?0:node(),set:()=>true,apply:()=>node()});
globalThis.document={addEventListener(){},querySelector:()=>null,createElement:()=>node(),body:{dataset:{}}};
const views=createJourneyViews({owner:()=>uid,h:()=>node(),icon:()=>node(),button:()=>node(),getState:()=>state,isBusy:()=>false,start(){},resume(){},dispatch(){},restart(){}});
const open=story=>levelsFor(story).filter(l=>l.open).map(l=>l.n);
const end=(id,level,part=1)=>{state={...newRun(3,'mage',level,part),id,scene:'finale'};views.recordEnding(state);};
const as=(id,progress=null)=>{uid=id;useAccountProgress(progress);};
const fresh=()=>{localStorage.m.clear();sessionStorage.m.clear();as(null);};
test('an ending reached while signed in opens levels for that account alone',()=>{
  fresh();as('a');end('r1',5);assert.equal(partTwoOpen(),true);assert.deepEqual(open(1),[1,2,3,4,5]);assert.ok(heldAchievements().includes('doom'));
  assert.equal(localStorage.getItem('tcw.clears.v1'),null);assert.equal(localStorage.getItem('tcw.achievements.v1'),null);
  as('b');assert.equal(partTwoOpen(),false);assert.deepEqual(open(1),[1,2,3]);assert.deepEqual(heldAchievements(),[]);
  as(null);assert.equal(partTwoOpen(),false);as('a');assert.equal(partTwoOpen(),true);
  end('r2',5,2);assert.deepEqual(open(2),[5,6]);as('b');assert.deepEqual(open(2),[5]);
});
test('older nameless records open nothing for an account, still work without one, and are never changed',()=>{
  fresh();const old=JSON.stringify({'mage:5':{count:2,last:'x'}});localStorage.setItem('tcw.clears.v1',old);localStorage.setItem('tcw.achievements.v1','["first"]');
  for(const id of ['a','b']){as(id);assert.equal(partTwoOpen(),false);assert.deepEqual(open(1),[1,2,3]);assert.deepEqual(heldAchievements(),[]);}
  as(null);assert.equal(partTwoOpen(),true);assert.deepEqual(heldAchievements(),['first']);
  as('a');end('r3',4);assert.equal(localStorage.getItem('tcw.clears.v1'),old);assert.equal(localStorage.getItem('tcw.achievements.v1'),'["first"]');
});
test('signed out keeps the nameless record as before, once per run',()=>{
  fresh();assert.equal(end('g1',3),undefined);end('g1',3);assert.equal(JSON.parse(localStorage.getItem('tcw.clears.v1'))['mage:3'].count,1);assert.deepEqual(open(1),[1,2,3,4]);
});
test('an account counts on from what the server holds, once per run',()=>{
  fresh();as('a',{...emptyProgress(),clears:{'mage:3':2},achievements:['first']});end('r4',3);end('r4',3);
  assert.equal(JSON.parse(localStorage.getItem('tcw.clears.v1:a'))['mage:3'].count,3);
});
test('a broken record locks nothing else and account deletion covers the new records',()=>{
  fresh();localStorage.setItem('tcw.clears.v1:a','{bad');as('a',{...emptyProgress(),clears:{'mage:5':1}});assert.equal(partTwoOpen(),true);
  assert.match(fs.readFileSync(new URL('../trial/app.js',import.meta.url),'utf8'),/for\(const base of \[PROFILE_KEY,FALL_KEY,\.\.\.ACCOUNT_RECORDS\]\)localStorage\.removeItem\(base\+':'\+uid\)/);
});
