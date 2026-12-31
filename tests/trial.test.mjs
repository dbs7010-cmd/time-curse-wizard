import test from 'node:test';
import assert from 'node:assert/strict';
import { createTrial, APPROACH, TRIAL_SEED } from '../trial/fixture.js';
import { step, validRun, knownSpells } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';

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

import { createBossDemo, DEMO_APPROACH, DEMO_SEED, DEMO_DIFFICULTY } from '../trial/demo-fixture.js';
import { intent, actionAvailability } from '../src/engine.js';
test('the boss demo reaches the 어려움 spring guardian by legal play, and reading its tells is what wins',()=>{
  let s=newRun(DEMO_SEED,'mage',DEMO_DIFFICULTY,undefined,{basic:'fireball',guard:'veil'});for(const a of DEMO_APPROACH){s=step(s,a).state;assert.ok(validRun(s));}
  const demo=createBossDemo();assert.equal(demo.scene,'battle');assert.equal(demo.battle.enemyId,'spring');assert.equal(demo.difficulty,3);
  const play=style=>{let t=structuredClone(demo),n=0;while(t.scene==='battle'&&!t.battle.fallen&&n<80){const m=intent(t),can=id=>!actionAvailability(t,id),sk=knownSpells(t).filter(id=>id!=='fireball'&&can(id));
    const id=t.player.hp<t.player.maxHp*.3&&can('potion')?'potion':style==='read'&&m&&(m.heavy||m.multiplier>=1.8)&&can('guard')?'guard':style==='read'&&sk.length?sk[0]:can('fireball')?'fireball':sk[0]||'guard';t=step(t,{type:'battle',id}).state;n++;}
    return t.scene!=='battle'&&t.scene!=='death'&&!t.battle?.fallen;};
  assert.equal(play('attack'),false,'Fireball alone falls');assert.equal(play('read'),true,'guarding the tells wins');
});

test('the boss demo page leaves the title screen behind and shows no shop',()=>{
  const html=readFileSync(new URL('../trial/demo.html',import.meta.url),'utf8'),css=readFileSync(new URL('../trial/demo.css',import.meta.url),'utf8');
  assert.match(html,/data-menu-step=""/,'title-screen layout rules must not apply to the battle');
  assert.match(html,/id="title-logo"[^>]*hidden/,'title logo hidden');
  assert.match(css,/#shop-open/);assert.match(css,/data-tab="shop"/);
});

test('an unreadable save is copied aside before a new run can overwrite it, and the demo end mark clears on retry',()=>{
  const app=readFileSync(new URL('../trial/app.js',import.meta.url),'utf8');
  const load=app.indexOf('restored=decodeSpringSave(raw)'),copy=app.indexOf('localStorage.setItem(SPRING_UNREADABLE_KEY,raw)'),firstPersist=app.indexOf('writeRun(localStorage,saveOwner(),encoded');
  assert.ok(load>0&&copy>load,'copied right after the failed read');
  assert.ok(copy<firstPersist,'before any code that writes the run key');
  assert.match(app,/if\(!demo\.result\)\{delete document\.body\.dataset\.demoEnd;return;\}/);
});
