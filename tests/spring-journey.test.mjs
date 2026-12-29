import test from 'node:test';
import assert from 'node:assert/strict';
import { createSpringRun, encodeSpringSave, decodeSpringSave, springStory } from '../trial/journey.js';
import { step, knownSpells, validRun, actionAvailability } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import { createTrial } from '../trial/fixture.js';
import { choosePolicy } from './policy.mjs';

for(const [talent,start] of [['mage','fireball'],['spellblade','arcslash']])test(`${talent}: spring preview starts normally and cannot select paid talents`,()=>{
  const state=createSpringRun(12,talent);
  assert.deepEqual(knownSpells(state),[start]);
  assert.equal(state.stage,0);assert.equal(state.scene,'story');assert.ok(validRun(state));
  assert.deepEqual(decodeSpringSave(encodeSpringSave(state)).state,state);
});

test('spring entry never grants paid access without the unavailable store',()=>{
  for(const talent of ['guardian','necromancer','alchemist'])assert.throws(()=>createSpringRun(12,talent));
});





test('death saves only the reset spring and cannot restore the defeated build',()=>{
  let s=createTrial();s.revives=2;s.player.hp=3;for(let i=0;i<120&&s.scene==='battle';i++)s=step(s,{type:'battle',id:'fireball'}).state;
  assert.equal(s.scene,'death');
  const snapshot=decodeSpringSave(encodeSpringSave(s,{enemyId:'spring'}));
  assert.equal(snapshot.enemyId,null);
  const reset=snapshot.state;
  assert.equal(reset.scene,'death');assert.deepEqual(reset.build.actives,{fireball:1});
  const expected=engineNewRun(reset.rng,reset.talent);expected.scene='death';assert.deepEqual(reset,expected);
  const revived=structuredClone(s);revived.build.actives.ashBrand=1;
  assert.throws(()=>encodeSpringSave(revived));
});

test('invalid, unsupported-season and unknown-talent saves do not resume; a paid talent run that was started does',()=>{
  assert.equal(decodeSpringSave('{'),null);
  const base=JSON.parse(encodeSpringSave(createSpringRun(12)));
  base.state.stage=8;assert.equal(decodeSpringSave(JSON.stringify(base)),null);
  base.state=newRun(12,'guardian');assert.ok(decodeSpringSave(JSON.stringify(base)));
  base.state={...newRun(12,'guardian'),talent:'pirate'};assert.equal(decodeSpringSave(JSON.stringify(base)),null);
});


