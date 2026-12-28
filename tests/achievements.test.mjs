import test from 'node:test';
import assert from 'node:assert/strict';
import { claimClear, earned, ACHIEVEMENTS } from '../src/achievements.js';
test('a first ending pays the first-ending and talent achievements once',()=>{
  const a=claimClear([],{},'mage',2);
  assert.deepEqual(a.fresh.sort(),['first','talent-mage']);assert.equal(a.gems,30);
  const b=claimClear(a.achievements,a.clears,'mage',2);
  assert.deepEqual(b.fresh,[]);assert.equal(b.gems,0);assert.equal(b.clears['mage:2'],2);
});
test('difficulty achievements follow the hardest ending and never exceed the list total',()=>{
  let r={achievements:[],clears:{}},sum=0;
  for(const t of ['mage','spellblade','guardian','necromancer','alchemist'])for(const d of [5,5]){r=claimClear(r.achievements,r.clears,t,d);sum+=r.gems;}
  assert.ok(earned(r.clears).includes('doom')&&earned(r.clears).includes('hard')&&earned(r.clears).includes('all-talents'));
  assert.equal(sum,ACHIEVEMENTS.reduce((n,a)=>n+a.gems,0));
});
test('an invalid clear is refused',()=>{assert.throws(()=>claimClear([],{},'wizard',3));assert.throws(()=>claimClear([],{},'mage',9));});
test('2026-12-28: the first ending of each Korean day pays 50 extra gems, once a day',async()=>{
  const {dailyClear,kstDay,DAILY_CLEAR_GEMS}=await import('../src/achievements.js');
  const t=Date.UTC(2026,11,28,14,59,0); // 23:59 KST
  const first=dailyClear(undefined,t);assert.equal(first.gems,DAILY_CLEAR_GEMS);assert.equal(first.day,'2026-12-28');
  assert.equal(dailyClear(first.day,t+30e3).gems,0,'same Korean day');
  const next=dailyClear(first.day,t+90e3);assert.equal(next.day,'2026-12-29');assert.equal(next.gems,DAILY_CLEAR_GEMS,'00:00 KST is a new day');
  assert.equal(kstDay(Date.UTC(2026,11,28,15,0,0)),'2026-12-29');
});
test('the server copy of achievements matches the game',async()=>{
  const fs=await import('node:fs');assert.equal(fs.readFileSync(new URL('../server/functions/achievements.js',import.meta.url),'utf8'),fs.readFileSync(new URL('../src/achievements.js',import.meta.url),'utf8'));
});
