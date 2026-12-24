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
  assert.deepEqual(knownSpells(state),['fireball']);
});

import { readFileSync, existsSync } from 'node:fs';
import { EQUIPMENT } from '../src/builds.js';
test('the 3-minute boss demo page is its own isolated page on the journey screens',()=>{
  const html=readFileSync(new URL('../trial/demo.html',import.meta.url),'utf8');
  assert.match(html,/data-mode="journey"/);assert.match(html,/data-demo="boss"/);assert.match(html,/id="demo-timer"/);
  assert.doesNotMatch(html,/href="\.\.\/"/,'no link out to the full game');
  const app=readFileSync(new URL('../trial/app.js',import.meta.url),'utf8');
  assert.match(app,/if\(!journeyMode\|\|demoMode\|\|!next\)return;/,'the demo never writes the journey save');
});
test('every delivered equipment picture is registered and exists',()=>{
  const index=JSON.parse(readFileSync(new URL('../art-runtime/index.json',import.meta.url),'utf8'));
  const gear=Object.entries(index.skillIcons).filter(([id])=>id.startsWith('gear:'));
  assert.ok(gear.length>=15);
  for(const [id,{file}] of gear){assert.ok(existsSync(new URL('../art-runtime/'+file,import.meta.url)),id);assert.ok(EQUIPMENT[id],id+' is an equipment id');}
});
