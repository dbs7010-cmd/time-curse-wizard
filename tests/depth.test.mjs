import test from 'node:test';
import assert from 'node:assert/strict';
import { step, enemyStats } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import { sandCostFor } from '../src/resources.js';
import { SKILLS, sandCost, rotates } from '../src/skills.js';
import { ROAD_FOE } from '../src/content.js';

function battle(talent){let s=newRun(77,talent);while(s.scene!=='battle')s=step(s,s.scene==='story'?{type:'choose',index:0}:{type:'continue'}).state;s.battle.hp=s.battle.maxHp=9999;s.player.hp=s.player.maxHp=9999;return s;}

(rotates('spellblade')?test.skip:test)('2026-12-28: 빛결 베기 dulls when repeated, and 방어 in between does not rest the blade',()=>{
  let s=battle('spellblade');
  s=step(s,{type:'battle',id:'arcslash'}).state;assert.equal(s.battle.edgeTired||0,0);
  s=step(s,{type:'battle',id:'guard'}).state;
  s=step(s,{type:'battle',id:'arcslash'}).state;assert.equal(s.battle.edgeTired,1);
  s=step(s,{type:'battle',id:'arcslash'}).state;assert.equal(s.battle.edgeTired,2);
  s=step(s,{type:'battle',id:'arcslash'}).state;assert.equal(s.battle.edgeTired,2,'the dull edge stops at −50%');
});
(rotates('spellblade')?test.skip:test)('2026-12-28: right after 빛결 베기 the next other skill costs one sand less, and resets the dull edge',()=>{
  let s=battle('spellblade');s.build.actives.runeEdge=1;s.battle.cooldowns={};
  const full=sandCost('runeEdge');assert.ok(full>=1);
  assert.equal(sandCostFor(s,'runeEdge'),full,'no discount before a cut');
  s=step(s,{type:'battle',id:'arcslash'}).state;s=step(s,{type:'battle',id:'arcslash'}).state;assert.equal(s.battle.edgeTired,1);
  assert.equal(sandCostFor(s,'runeEdge'),full-1);
  const sand=s.supplies.sand;s=step(s,{type:'battle',id:'runeEdge'}).state;
  assert.equal(s.supplies.sand,sand-(full-1));assert.equal(s.battle.edgeTired,0);
  assert.equal(sandCostFor(s,'runeEdge'),full,'the discount follows a cut only');
});
test('2026-12-28: road foes are sturdier and hit harder; guardians are unchanged',()=>{
  const s=battle('mage');assert.ok(!enemyStats(s).boss);
  const plain=enemyStats(s,s.battle.enemyId,{road:false}),now=enemyStats(s);
  assert.ok(now.maxHp>plain.maxHp&&now.attack>=plain.attack);
  const later={...s,stage:2},a=enemyStats(later,s.battle.enemyId,{road:false}),b=enemyStats(later,s.battle.enemyId);assert.ok(b.attack>a.attack,'by summer the extra weight shows in each blow');
  assert.ok(ROAD_FOE.hp>1&&ROAD_FOE.attack>1);
  assert.deepEqual(enemyStats(s,'spring',{road:false}),enemyStats(s,'spring'));
});
