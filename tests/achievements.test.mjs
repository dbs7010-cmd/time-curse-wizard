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
