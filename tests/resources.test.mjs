import test from 'node:test';
import assert from 'node:assert/strict';
import {newRun,step,intent,enemyStats,chapter,normalizeRun,validRun,actionAvailability} from '../src/engine.js';
import {learnSkill} from '../src/combat-skills.js';
import {maxUses,restock,guardCapacity} from '../src/resources.js';

test('skills have no use count: only the cooldown holds them back',()=>{
  let s=battle();learnSkill(s,'comet');s.battle.index=1;s.build.uses={comet:0};
  s=normalizeRun(s);assert.deepEqual(s.build.uses,{});assert.equal(maxUses(s,'comet'),Infinity);
  s=step(s,{type:'battle',id:'comet'}).state;assert.match(actionAvailability(s,'comet'),/턴/);
  s.battle.cooldowns.comet=0;assert.doesNotThrow(()=>step(s,{type:'battle',id:'comet'}));
});
function battle(){let s=newRun(3014);for(const a of [{type:'choose',index:0}])s=step(s,a).state;s.battle.priority=0;s.battle.telegraphed=true;return s;}







test('preparation grants one priority action without ticking enemy intent, damage over time or cooldowns',()=>{
  let s=battle();s.node=chapter(s).nodes.length-1;s.battle.enemyId='spring';s.battle.hp=s.battle.maxHp=enemyStats(s).maxHp;
  learnSkill(s,'comet');s.battle.burn=0;s.battle.burnTurns=0;s.battle.poison=3;
  s.battle.priority=1;
  const before=structuredClone(s),result=step(s,{type:'battle',id:'comet'});s=result.state;
  assert.equal(s.battle.priority,0);assert.equal(s.battle.index,before.battle.index);assert.equal(s.battle.turn,before.battle.turn);
  assert.equal(s.battle.burnTurns,before.battle.burnTurns);assert.equal(s.battle.poison,before.battle.poison);
  assert.equal(s.battle.cooldowns.comet,2);assert.equal(s.player.hp,before.player.hp);
  assert.ok(!result.events.some(e=>e.type==='enemyAttack'));assert.ok(validRun(s));
  s=step(s,{type:'battle',id:'guard'}).state;assert.equal(s.battle.turn,before.battle.turn+1);
});

test('guard prepared in a priority window protects against the following enemy response',()=>{
  let s=battle();s.node=chapter(s).nodes.length-1;s.battle.enemyId='spring';s.battle.hp=s.battle.maxHp=enemyStats(s).maxHp;
  while(intent(s).preparing||!intent(s).damage)s.battle.index++;
  s.battle.priority=1;
  s=step(s,{type:'battle',id:'guard'}).state;assert.ok(s.battle.stanceGuard);
  const unguarded=structuredClone(s);unguarded.battle.stanceGuard=false;
  const guarded=step(s,{type:'battle',id:'fireball'}).state,plain=step(unguarded,{type:'battle',id:'fireball'}).state;
  assert.ok(guarded.player.hp>plain.player.hp);assert.equal(guarded.battle.stanceGuard,false);
});

test('guard is a finite basic action that cannot be farmed',()=>{
  let s=battle();s.supplies.guard=0;
  assert.throws(()=>step(s,{type:'battle',id:'guard'}),/횟수/);assert.doesNotThrow(()=>step(s,{type:'battle',id:'fireball'}));
});

test('passing a reward is a max-health growth choice that cannot be claimed twice',()=>{
  let s=battle();s.battle.hp=1;s=step(s,{type:'battle',id:'fireball'}).state;
  const before=s.player.maxHp;s=step(s,{type:'restReward'}).state;
  assert.equal(s.player.maxHp,before+20);assert.throws(()=>step(s,{type:'restReward'}));
});



test('death resets uses, focus, guard, stance and learned skills with the whole journey',()=>{
  let s=battle();learnSkill(s,'comet');s.build.uses.comet=0;s.supplies={guard:0,focus:1};s.player.hp=1;s.player.armor=0;s.battle.index=2;s.battle.hp=s.battle.maxHp=999;
  s=step(s,{type:'battle',id:'fireball'}).state;const clean=newRun(1);
  assert.equal(s.scene,'death');assert.deepEqual(s.build,clean.build);assert.deepEqual(s.supplies,clean.supplies);assert.equal(s.battle,null);
});


test('legacy enemy balance migrates once while preserving the remaining health proportion',()=>{
 let s=battle();s.node=7;s.battle.enemyId='spring';s.battle.maxHp=142;s.battle.hp=71;delete s.rulesVersion;
 s=normalizeRun(s);assert.equal(s.battle.maxHp,enemyStats(s).maxHp);assert.equal(s.battle.hp,Math.ceil(71*s.battle.maxHp/142));assert.ok(validRun(s));
 assert.deepEqual(normalizeRun(s),s);s.battle.maxHp=99999;delete s.rulesVersion;assert.equal(validRun(normalizeRun(s)),false);
});


test('control cast during a priority action is retained for the following enemy response',()=>{
 let s=battle();s.node=7;s.battle.enemyId='spring';s.battle.hp=s.battle.maxHp=enemyStats(s).maxHp;s.player.books=['autumn'];learnSkill(s,'gale');
 s.battle.priority=1;s=step(s,{type:'battle',id:'gale'}).state;assert.ok(s.battle.stanceSkip);
 const before=s.player.hp,result=step(s,{type:'battle',id:'fireball'});assert.equal(result.state.player.hp,before);assert.ok(result.events.some(e=>e.type==='stun'));assert.equal(result.state.battle.stanceSkip,false);assert.ok(validRun(result.state));
});
