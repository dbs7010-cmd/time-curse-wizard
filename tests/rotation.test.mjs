import test from 'node:test';
import assert from 'node:assert/strict';
import { step, actionAvailability, comboReady } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import { ROTATION, ULTIMATE, SKILLS, sandCost, isTalentStart, rotates } from '../src/skills.js';

function battle(talent){let s=newRun(77,talent);while(s.scene!=='battle')s=step(s,s.scene==='story'?{type:'choose',index:0}:{type:'continue'}).state;s.battle.hp=s.battle.maxHp=9999;s.player.hp=s.player.maxHp=9999;return s;}
const on={skip:!rotates('spellblade')};

test('spellblade 시안: its skills cost no sand and each waits at least a turn; other talents keep sand',on,()=>{
  for(const [id,d] of Object.entries(SKILLS))if(d.type==='active'&&d.talent==='spellblade'){assert.equal(sandCost(id),0,id);if(!isTalentStart(id))assert.ok(d.cooldown>=1,id);}
  assert.ok(sandCost('splitSpark')>0&&sandCost('comet')>0,'mage skills still use sand');
  assert.deepEqual(Object.keys(ULTIMATE),['spellblade']);
  let s=battle('spellblade');s.build.actives.runeEdge=1;s.battle.cooldowns={};
  s=step(s,{type:'battle',id:'runeEdge'}).state;assert.match(actionAvailability(s,'runeEdge'),/턴 후/);
  assert.equal(actionAvailability(s,'arcslash'),'');assert.equal(actionAvailability(s,'guard'),'');
});
test('spellblade 시안: a blade↔magic switch fills the gauge by two, other actions by one; full, it opens 천 갈래 빛결 for its sand',on,()=>{
  let s=battle('spellblade');s.build.actives.runeEdge=1;s.battle.cooldowns={};
  s=step(s,{type:'battle',id:'arcslash'}).state;assert.equal(s.battle.ult,1);
  s=step(s,{type:'battle',id:'runeEdge'}).state;assert.equal(s.battle.ult,1+ROTATION.linkFill,'검 → 마법');
  s=step(s,{type:'battle',id:'arcslash'}).state;assert.equal(s.battle.ult,1+2*ROTATION.linkFill,'마법 → 검');
  while(s.battle.ult<ROTATION.ultMax)s=step(s,{type:'battle',id:'guard'}).state;
  assert.equal(comboReady(s,'ultSpellblade'),true);
  const sand=s.supplies.sand,hp=s.battle.hp;s=step(s,{type:'battle',id:'ultSpellblade'}).state;
  assert.ok(s.battle.hp<hp);assert.equal(s.supplies.sand,sand-ROTATION.ultSand);assert.equal(s.battle.ult,0);
});
test('spellblade 시안: no ultimate without the sand, and other talents have none',on,()=>{
  let s=battle('spellblade');s.battle.ult=ROTATION.ultMax;s.supplies.sand=ROTATION.ultSand-1;assert.equal(comboReady(s,'ultSpellblade'),false);
  let m=battle('mage');m.battle.ult=99;assert.equal(comboReady(m,'ultMage'),false);
  for(let i=0;i<3;i++)m=step(m,{type:'battle',id:'guard'}).state;assert.ok(!m.battle.ult||m.battle.ult===99);
});
