import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun, step, actionAvailability, comboReady } from '../src/engine.js';
import { ROTATION, ULTIMATE, SKILLS, sandCost, roleTag, isTalentStart } from '../src/skills.js';

function battle(talent){let s=newRun(77,talent);while(s.scene!=='battle')s=step(s,s.scene==='story'?{type:'choose',index:0}:{type:'continue'}).state;s.battle.hp=s.battle.maxHp=9999;s.player.hp=s.player.maxHp=9999;return s;}

test('rotation 시안: skills cost no sand and each waits at least a turn; the first skill and 방어 are every turn',{skip:!ROTATION.on},()=>{
  for(const [id,d] of Object.entries(SKILLS))if(d.type==='active'){assert.equal(sandCost(id),0,id);if(!isTalentStart(id))assert.ok(d.cooldown>=1,id);}
  let s=battle('spellblade');s.build.actives.runeEdge=1;s.battle.cooldowns={};
  s=step(s,{type:'battle',id:'runeEdge'}).state;assert.match(actionAvailability(s,'runeEdge'),/턴 후/);
  assert.equal(actionAvailability(s,'arcslash'),'');assert.equal(actionAvailability(s,'guard'),'');
});
test('rotation 시안: every skill shows one role word',{skip:!ROTATION.on},()=>{
  for(const [id,d] of Object.entries(SKILLS))if(d.type==='active'&&!d.retired)assert.ok(['공격','한 방','연타','빙결','약화','방어막','회복','소환','반격','마무리'].includes(roleTag(id)),id+' '+roleTag(id));
});
test('rotation 시안: acting fills the gauge; the full gauge opens the talent ultimate once, for its sand',{skip:!ROTATION.on},()=>{
  for(const talent of Object.keys(ULTIMATE)){
    let s=battle(talent);const ult=ULTIMATE[talent],start=Object.values(SKILLS).length&&s.battle;
    assert.equal(comboReady(s,ult),false);
    for(let i=0;i<ROTATION.ultMax;i++)s=step(s,{type:'battle',id:'guard'}).state;
    assert.equal(s.battle.ult,ROTATION.ultMax);assert.equal(comboReady(s,ult),true,talent);
    for(const other of Object.values(ULTIMATE))if(other!==ult)assert.equal(comboReady(s,other),false);
    const sand=s.supplies.sand,hp=s.battle.hp;s=step(s,{type:'battle',id:ult}).state;
    assert.ok(s.battle.hp<hp,talent+' hits');assert.equal(s.supplies.sand,sand-ROTATION.ultSand);assert.equal(s.battle.ult,0);assert.equal(comboReady(s,ult),false);
  }
});
test('rotation 시안: no ultimate without the sand',{skip:!ROTATION.on},()=>{
  let s=battle('mage');s.battle.ult=ROTATION.ultMax;s.supplies.sand=ROTATION.ultSand-1;assert.equal(comboReady(s,'ultMage'),false);
});
