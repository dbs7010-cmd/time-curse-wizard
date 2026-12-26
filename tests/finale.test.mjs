import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun, step, validRun, enemyStats, intent } from '../src/engine.js';
import { ENEMIES } from '../src/content.js';
import { choosePolicy } from './policy.mjs';
import { encodeSpringSave, decodeSpringSave } from '../trial/journey.js';
import { battleBackgroundKey, enemyKey, episodeKeys } from '../trial/b-art.js';

function atThreshold(talent='mage'){
  for(let seed=1;seed<=40;seed++){
    let s=newRun(seed,talent,1,2);
    for(let n=0;n<900&&!['threshold','death'].includes(s.scene);n++)s=step(s,choosePolicy(s,2,{rerolls:'free'})).state;
    if(s.scene==='threshold')return s;
  }
  throw new Error('no seed reached the tower');
}

test('after the road back (part 2) the tower can be climbed into a fight with the Demon of Time, and only from there',()=>{
  const gate=atThreshold();
  assert.throws(()=>step(newRun(5),{type:'ascend'}));assert.throws(()=>step(newRun(5,'mage',1,2),{type:'ascend'}));
  const {state:s}=step(gate,{type:'ascend'});
  assert.equal(s.scene,'battle');assert.equal(s.battle.enemyId,'final');assert.equal(s.battle.finale,true);
  assert.equal(s.player.hp,s.player.maxHp);assert.ok(validRun(s));
  assert.ok(enemyStats(s).maxHp>enemyStats({...s,battle:{...s.battle,enemyId:'spring'}}).maxHp,'the last guardian outlasts the returning spring guardian');
  assert.deepEqual(decodeSpringSave(encodeSpringSave(s,{enemyId:'final'})).state,s);
  const forged=structuredClone(gate);forged.scene='battle';forged.battle={...s.battle,finale:undefined};assert.equal(validRun(forged),false);
});

test('beating the Demon of Time ends the run in the epilogue, with no reward screen',()=>{
  let s=step(atThreshold('spellblade'),{type:'ascend'}).state;
  s.battle.hp=1;s.battle.enemyShield=0;
  for(let n=0;n<20&&s.scene==='battle';n++)s=step(s,choosePolicy(s,1)).state;
  assert.equal(s.scene,'finale');assert.equal(s.battle,null);assert.equal(s.reward,null);assert.ok(validRun(s));
  assert.deepEqual(decodeSpringSave(encodeSpringSave(s,{})).state,s);
  assert.throws(()=>step(s,{type:'ascend'}));
});

test('the Demon of Time is read from prose like every other enemy and changes its habits when wounded',()=>{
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
  assert.ok(keys.includes('b:illus:reunion'),'the epilogue painting is ready before the climb');
  assert.ok(!episodeKeys('mage',3,[]).includes('b:monster:final-boss'));
});

test('the spring girl frames the journey: met at the bridge, gone by the second spring, waiting in the epilogue',async()=>{
  const { CHAPTERS, STORY_BEATS } = await import('../src/content.js');
  const bridge=CHAPTERS[0].nodes.find(n=>n.location==='낮은 돌다리');assert.equal(bridge.portrait,'former-lover');
  assert.match(STORY_BEATS[7].arrival.join(' '),/비석/);assert.match(STORY_BEATS[7].arrival.join(' '),/처음 보는 얼굴이네/);
  assert.equal(ENEMIES.final.name,'시간의 악마');
  const all=JSON.stringify(STORY_BEATS)+JSON.stringify(ENEMIES.final);assert.doesNotMatch(all,/장난/,'the reason for the curse at thirteen stays unsaid');
});

import {ENDING} from '../src/content.js';
test('the epilogue keeps the story rules: the demon\'s last words, no years, no name, no spoken cure',()=>{
  const text=ENDING.lines.join(' ');
  assert.ok(text.includes(ENDING.lastWords));assert.ok(text.includes('돌다리'));assert.ok(text.includes('리본'));
  assert.ok(!/[0-9]/.test(text),'no numbers of years');
  assert.ok(!/저주(가|는)? ?(풀|끝)/.test(text),'the lifted curse is shown, not stated');
});
