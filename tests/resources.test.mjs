import test from 'node:test';
import assert from 'node:assert/strict';
import {newRun,step,intent,enemyStats,chapter,normalizeRun,validRun,actionAvailability} from '../src/engine.js';
import {learnSkill} from '../src/combat-skills.js';
import {maxUses,restock,guardCapacity} from '../src/resources.js';

function battle(){let s=newRun(3014);for(const a of [{type:'choose',index:0},{type:'continue'},{type:'choose',index:1},{type:'continue'}])s=step(s,a).state;return s;}

test('limited skills spend one use across cooldowns and reloads; the basic spell stays available',()=>{
  let s=battle();learnSkill(s,'comet');s.battle.index=1;
  const capacity=maxUses(s,'comet');s=step(s,{type:'battle',id:'comet'}).state;
  assert.equal(s.build.uses.comet,capacity-1);assert.match(actionAvailability(s,'comet'),/턴/);
  s=normalizeRun(JSON.parse(JSON.stringify(s)));assert.equal(s.build.uses.comet,capacity-1);
  s.battle.cooldowns.comet=0;s.build.uses.comet=0;
  assert.throws(()=>step(s,{type:'battle',id:'comet'}),/횟수/);
  assert.doesNotThrow(()=>step(s,{type:'battle',id:'fireball'}));
});

test('rest supplies two uses, but a new season restores the full capacity',()=>{
  let s=battle();learnSkill(s,'splitSpark');s.build.uses.splitSpark=0;s.supplies={guard:0,focus:0};
  restock(s);assert.equal(s.build.uses.splitSpark,2);assert.deepEqual(s.supplies,{guard:4,focus:1});
  s.scene='chapter';s.battle=null;s.completed=[0];s.node=chapter(s).nodes.length-1;
  s=step(s,{type:'travel'}).state;
  assert.equal(s.stage,1);assert.equal(s.build.uses.splitSpark,maxUses(s,'splitSpark'));
  assert.deepEqual(s.supplies,{guard:guardCapacity(s),focus:3});assert.ok(validRun(s));
});

test('upgrading a skill adds only its new capacity; replacement cannot refill a retained skill',()=>{
  const s=battle();learnSkill(s,'comet');s.build.uses.comet=0;learnSkill(s,'comet');
  assert.equal(maxUses(s,'comet'),4);assert.equal(s.build.uses.comet,1);
  for(const id of ['mend','wardWeave','splitSpark'])learnSkill(s,id);
  learnSkill(s,'ashBrand','wardWeave');assert.equal(s.build.uses.wardWeave,undefined);
  assert.equal(s.build.uses.comet,1);assert.ok(validRun(s));
});

test('preparation grants one priority action without ticking enemy intent, damage over time or cooldowns',()=>{
  let s=battle();s.node=chapter(s).nodes.length-1;s.battle.enemyId='spring';s.battle.hp=s.battle.maxHp=enemyStats(s).maxHp;
  learnSkill(s,'comet');s.battle.burn=2;s.battle.burnTurns=3;s.battle.poison=3;
  s=step(s,{type:'battle',id:'focus'}).state;
  assert.equal(s.battle.priority,1);assert.equal(intent(s).tier,'강공');
  const before=structuredClone(s),result=step(s,{type:'battle',id:'comet'});s=result.state;
  assert.equal(s.battle.priority,0);assert.equal(s.battle.index,before.battle.index);assert.equal(s.battle.turn,before.battle.turn);
  assert.equal(s.battle.burnTurns,before.battle.burnTurns);assert.equal(s.battle.poison,before.battle.poison);
  assert.equal(s.battle.cooldowns.comet,2);assert.equal(s.player.hp,before.player.hp);
  assert.ok(!result.events.some(e=>e.type==='enemyAttack'));assert.ok(validRun(s));
  s=step(s,{type:'battle',id:'guard'}).state;assert.equal(s.battle.turn,before.battle.turn+1);assert.notEqual(intent(s).tier,'강공');
});

test('guard prepared in a priority window protects against the following enemy response',()=>{
  let s=battle();s.node=chapter(s).nodes.length-1;s.battle.enemyId='spring';s.battle.hp=s.battle.maxHp=enemyStats(s).maxHp;
  s=step(s,{type:'battle',id:'focus'}).state;
  s=step(s,{type:'battle',id:'guard'}).state;assert.ok(s.battle.stanceGuard);
  const unguarded=structuredClone(s);unguarded.battle.stanceGuard=false;
  const guarded=step(s,{type:'battle',id:'fireball'}).state,plain=step(unguarded,{type:'battle',id:'fireball'}).state;
  assert.ok(guarded.player.hp>plain.player.hp);assert.equal(guarded.battle.stanceGuard,false);
});

test('focus against an actual attack grants no priority, and finite basic actions cannot be farmed',()=>{
  let s=battle();s.battle.index=0;s=step(s,{type:'battle',id:'focus'}).state;
  assert.equal(s.battle.priority,0);assert.equal(s.supplies.focus,2);
  s.supplies.focus=0;s.supplies.guard=0;
  assert.throws(()=>step(s,{type:'battle',id:'focus'}),/횟수/);assert.throws(()=>step(s,{type:'battle',id:'guard'}),/횟수/);
});

test('passing a reward is a max-health growth choice that cannot be claimed twice',()=>{
  let s=battle();s.battle.hp=1;s=step(s,{type:'battle',id:'fireball'}).state;
  const before=s.player.maxHp;s=step(s,{type:'restReward'}).state;
  assert.equal(s.player.maxHp,before+10);assert.throws(()=>step(s,{type:'restReward'}));
});

test('invalid resource counts are rejected and legacy saves receive resources once',()=>{
  let s=battle();learnSkill(s,'comet');delete s.build.uses;delete s.supplies;
  s=normalizeRun(s);s.build.uses.comet--;const next=normalizeRun(s);
  assert.equal(next.build.uses.comet,s.build.uses.comet);assert.ok(validRun(next));
  next.build.uses.comet=999;assert.equal(validRun(next),false);
  next.build.uses.comet=1;next.supplies.focus=-1;assert.equal(validRun(next),false);
});

test('death resets uses, focus, guard, stance and learned skills with the whole journey',()=>{
  let s=battle();learnSkill(s,'comet');s.build.uses.comet=0;s.supplies={guard:0,focus:1};s.player.hp=1;s.player.armor=0;s.battle.index=2;
  s=step(s,{type:'battle',id:'focus'}).state;const clean=newRun(1);
  assert.equal(s.scene,'death');assert.deepEqual(s.build,clean.build);assert.deepEqual(s.supplies,clean.supplies);assert.equal(s.battle,null);
});


test('legacy enemy balance migrates once while preserving the remaining health proportion',()=>{
 let s=battle();s.node=11;s.battle.enemyId='spring';s.battle.maxHp=142;s.battle.hp=71;delete s.rulesVersion;
 s=normalizeRun(s);assert.equal(s.battle.maxHp,enemyStats(s).maxHp);assert.equal(s.battle.hp,77);assert.ok(validRun(s));
 assert.deepEqual(normalizeRun(s),s);s.battle.maxHp=99999;delete s.rulesVersion;assert.equal(validRun(normalizeRun(s)),false);
});


test('control cast during a priority action is retained for the following enemy response',()=>{
 let s=battle();s.node=11;s.battle.enemyId='spring';s.battle.hp=s.battle.maxHp=enemyStats(s).maxHp;s.player.books=['autumn'];learnSkill(s,'gale');
 s=step(s,{type:'battle',id:'focus'}).state;s=step(s,{type:'battle',id:'gale'}).state;assert.ok(s.battle.stanceSkip);
 const before=s.player.hp,result=step(s,{type:'battle',id:'fireball'});assert.equal(result.state.player.hp,before);assert.ok(result.events.some(e=>e.type==='stun'));assert.equal(result.state.battle.stanceSkip,false);assert.ok(validRun(result.state));
});
