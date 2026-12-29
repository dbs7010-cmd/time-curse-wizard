import test from 'node:test';
import assert from 'node:assert/strict';
import { step, validRun } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import {guardOf,guardChoices,guardFactor,stanceOf,rewardInfo} from '../src/skills.js';

test('a defence stance comes from a reward card once a path is chosen, one at a time',()=>{
  const s=newRun(77);s.talent='necromancer';
  assert.deepEqual(guardChoices(s),[]);
  s.build.path='corpse';assert.equal(guardOf(s).kind,'boneWall');
  assert.deepEqual(guardChoices(s),['firm','riposte','poise']);
  const info=rewardInfo(s,'guardForm:firm');assert.equal(info.type,'guardForm');assert.equal(info.title,'굳히기');
  const before=guardFactor(s);s.build.guard='firm';assert.ok(Math.abs(guardFactor(s)-(before-.08))<1e-9);
  assert.equal(rewardInfo(s,'guardForm:firm'),null);assert.equal(stanceOf(s).name,'굳히기');
  assert.equal(guardOf(s).kind,'boneWall');
});

test('stances survive save checks; unknown ones are rejected',()=>{
  const saved=newRun(3014);saved.build.guard='poise';assert.ok(validRun(saved));
  saved.build.guard='hold';assert.equal(validRun(saved),false);
});

test('노리기 boosts the first attack after guarding',()=>{
  let s=newRun(3014);s=step(s,{type:'choose',index:0}).state;s.battle.priority=0;s.battle.telegraphed=true;s.battle.hp=s.battle.maxHp=9999;
  s.build.path='fire';s.build.guard='poise';
  s=step(s,{type:'battle',id:'guard'}).state;assert.equal(s.battle.poised,.4);
  const hp=s.battle.hp;s=step(s,{type:'battle',id:'fireball'}).state;assert.ok(s.battle.hp<hp);assert.equal(s.battle.poised,0);
});

test('every run draws one omen with a good and a bad side, and the omen changes the rules',async()=>{
  const {OMENS,OMEN_KEYS}=await import('../src/content.js');const {sandMax}=await import('../src/resources.js');const {intent}=await import('../src/engine.js');
  const seen=new Set();for(let seed=1;seed<200;seed++)seen.add(newRun(seed).omen);
  assert.deepEqual([...seen].sort(),[...OMEN_KEYS].sort());
  for(const o of Object.values(OMENS)){assert.ok(o.good&&o.bad);}
  const s=newRun(3014);s.omen='drySand';assert.equal(sandMax(s),12);
  let a=newRun(3014);delete a.omen;a=step(a,{type:'choose',index:0}).state;a.battle.index=0;const b=structuredClone(a);b.omen='redMoon';
  assert.ok(intent(b).damage>=intent(a).damage);assert.ok(intent(b).damage>0);
  const saved=newRun(3014);saved.omen='nope';assert.equal(validRun(saved),false);
});
