import test from 'node:test';
import assert from 'node:assert/strict';
import { createSpringRun, encodeSpringSave, decodeSpringSave, springStory } from '../trial/journey.js';
import { newRun, step, knownSpells, validRun, actionAvailability } from '../src/engine.js';
import { createTrial } from '../trial/fixture.js';
import { choosePolicy } from './policy.mjs';

for(const [talent,start] of [['mage','fireball'],['spellblade','arcslash']])test(`${talent}: spring preview starts normally and cannot select paid talents`,()=>{
  const state=createSpringRun(12,talent);
  assert.deepEqual(knownSpells(state),[start,'focus']);
  assert.equal(state.stage,0);assert.equal(state.scene,'story');assert.ok(validRun(state));
  assert.deepEqual(decodeSpringSave(encodeSpringSave(state)).state,state);
});

test('spring entry never grants paid access without the unavailable store',()=>{
  for(const talent of ['guardian','necromancer','alchemist'])assert.throws(()=>createSpringRun(12,talent));
});

test('a selected route survives saving the result before continuing',()=>{
  let s=createSpringRun(12);
  for(let i=0;i<50&&!(s.scene==='story'&&s.node===3);i++)s=step(s,choosePolicy(s,2)).state;
  assert.equal(s.node,3);
  s=step(s,{type:'choose',index:1}).state;
  const loaded=decodeSpringSave(encodeSpringSave(s)).state;
  assert.equal(loaded.scene,'outcome');assert.equal(loaded.pendingEnemy,'thorn');
  assert.deepEqual(loaded.flags,s.flags);
  assert.equal(step(loaded,{type:'continue'}).state.battle.enemyId,'thorn');
});

test('the alternate encounter keeps its actual art identity when reloading a reward',()=>{
  let s=createSpringRun(12),enemyId=null;
  for(let i=0;i<100;i++){
    if(s.scene==='reward'&&s.node===4)break;
    const a=s.scene==='story'&&s.node===3?{type:'choose',index:1}:choosePolicy(s,2);
    if(s.battle)enemyId=s.battle.enemyId;s=step(s,a).state;
  }
  assert.equal(s.scene,'reward');assert.equal(enemyId,'thorn');
  const saved=decodeSpringSave(encodeSpringSave(s,{enemyId}));
  assert.equal(saved.enemyId,'thorn');assert.deepEqual(saved.state,s);
});

test('death saves only the reset spring and cannot restore the defeated build',()=>{
  let s=createTrial();for(let i=0;i<120&&s.scene==='battle';i++)s=step(s,{type:'battle',id:['focus','guard','potion','wardWeave'].find(id=>!actionAvailability(s,id))||'fireball'}).state;
  assert.equal(s.scene,'death');
  const snapshot=decodeSpringSave(encodeSpringSave(s,{enemyId:'spring'}));
  assert.equal(snapshot.enemyId,null);
  const reset=snapshot.state;
  assert.equal(reset.scene,'death');assert.deepEqual(reset.build.actives,{fireball:1,focus:1});
  const expected=newRun(reset.rng,reset.talent);expected.scene='death';assert.deepEqual(reset,expected);
  const revived=structuredClone(s);revived.build.actives.ashBrand=1;
  assert.throws(()=>encodeSpringSave(revived));
});

test('invalid, unsupported-season and paid-character saves do not resume through this entry',()=>{
  assert.equal(decodeSpringSave('{'),null);
  const base=JSON.parse(encodeSpringSave(createSpringRun(12)));
  base.state.stage=8;assert.equal(decodeSpringSave(JSON.stringify(base)),null);
  base.state=newRun(12,'guardian');assert.equal(decodeSpringSave(JSON.stringify(base)),null);
});

test('condensed story presentation keeps original choice effects and the knight starting skill',()=>{
  const s=createSpringRun(12,'spellblade');s.node=9;
  const view=springStory(s);
  assert.equal(view.choices[0].label,'빛결 베기 다듬기');
  assert.deepEqual(view.choices[0].effect,{fireball:1});
  assert.equal(view.choices[1].effect.maxHp,18);
});
