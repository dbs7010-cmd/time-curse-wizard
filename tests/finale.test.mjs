import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun, step, validRun, enemyStats, intent } from '../src/engine.js';
import { ENEMIES } from '../src/content.js';
import { choosePolicy } from './policy.mjs';
import { encodeSpringSave, decodeSpringSave } from '../trial/journey.js';
import { battleBackgroundKey, enemyKey, episodeKeys } from '../trial/b-art.js';

function atThreshold(talent='mage'){
  for(let seed=1;seed<=40;seed++){
    let s=newRun(seed,talent);
    for(let n=0;n<900&&!['threshold','death'].includes(s.scene);n++)s=step(s,choosePolicy(s,2,{rerolls:'free'})).state;
    if(s.scene==='threshold')return s;
  }
  throw new Error('no seed reached the tower');
}

test('after the eighth season the tower can be climbed into a fight with its guardian, and only from there',()=>{
  const gate=atThreshold();
  assert.throws(()=>step(newRun(5),{type:'ascend'}));
  const {state:s}=step(gate,{type:'ascend'});
  assert.equal(s.scene,'battle');assert.equal(s.battle.enemyId,'final');assert.equal(s.battle.finale,true);
  assert.equal(s.player.hp,s.player.maxHp);assert.ok(validRun(s));
  assert.ok(enemyStats(s).maxHp>enemyStats({...s,battle:{...s.battle,enemyId:'spring'}}).maxHp,'the last guardian outlasts the returning spring guardian');
  assert.deepEqual(decodeSpringSave(encodeSpringSave(s,{enemyId:'final'})).state,s);
  const forged=structuredClone(gate);forged.scene='battle';forged.battle={...s.battle,finale:undefined};assert.equal(validRun(forged),false);
});

test('beating the tower guardian rests the run at an unwritten ending, not an invented one',()=>{
  let s=step(atThreshold('spellblade'),{type:'ascend'}).state;
  s.battle.hp=1;s.battle.enemyShield=0;
  for(let n=0;n<20&&s.scene==='battle';n++)s=step(s,choosePolicy(s,1)).state;
  assert.equal(s.scene,'finale');assert.equal(s.battle,null);assert.equal(s.reward,null);assert.ok(validRun(s));
  assert.deepEqual(decodeSpringSave(encodeSpringSave(s,{})).state,s);
  assert.throws(()=>step(s,{type:'ascend'}));
});

test('the tower guardian is read from prose like every other enemy and changes its habits when wounded',()=>{
  const e=ENEMIES.final;assert.ok(e.boss&&e.phaseTwo.length>=3);
  for(const move of [...e.pattern,...e.phaseTwo])assert.ok(move.tell&&!/\d|강공|중공|약공|준비/.test(move.tell));
  const s=step(atThreshold(),{type:'ascend'}).state;
  s.battle.hp=Math.floor(s.battle.maxHp*.3);s.battle.index=0;
  assert.ok(e.phaseTwo.some(m=>m.name===intent(s).name));
});

test('the tower fight uses the tower art and is ready before the climb',()=>{
  assert.equal(battleBackgroundKey('final',7),'b:bg:final-arena');
  assert.equal(enemyKey('final',7,true),'b:monster:final-boss');
  const keys=episodeKeys('mage',7,[]);assert.ok(keys.includes('b:bg:final-arena')&&keys.includes('b:monster:final-boss'));
  assert.ok(!episodeKeys('mage',3,[]).includes('b:monster:final-boss'));
});
