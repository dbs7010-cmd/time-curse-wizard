import test from 'node:test';
import assert from 'node:assert/strict';
import { createTrial, APPROACH, TRIAL_SEED } from '../trial/fixture.js';
import { newRun, step, validRun, knownSpells } from '../src/engine.js';

test('reference trial reaches the guardian through legal Fireball-only-start play, without injecting growth',()=>{
  let state=newRun(TRIAL_SEED,'mage');
  assert.deepEqual(knownSpells(state),['fireball']);
  for(const action of APPROACH){
    state=step(state,action).state;
    assert.ok(validRun(state),'every approach state must remain a valid game state');
  }
  assert.deepEqual(createTrial(),state);
  assert.equal(state.scene,'battle');
  assert.equal(state.battle.enemyId,'spring');
  assert.deepEqual(knownSpells(state),['fireball','ashBrand','wardWeave']);
});
