import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, REWARDS, ROUTE } from '../src/content.js';
import { rewardInfo } from '../src/skills.js';
import { choosePolicy } from './policy.mjs';
import { actionAvailability, currentNode, intent, knownSpells, newRun, step, validRun, primarySkill } from '../src/engine.js';

export function chooseAction(s) { return choosePolicy(s,1); }

function reachBattle(seed=3) {
  let s=newRun(seed);
  while(['story','outcome'].includes(s.scene))s=step(s,chooseAction(s)).state;
  // Most checks here are about the enemy's blow itself, so start from a turn where it has already been announced.
  if(s.battle)s.battle.telegraphed=true;
  return s;
}

test('LOCKED: initial state has one spell and no permanent growth',()=>{
  const s=newRun(23);
  assert.equal(s.stage,0);assert.equal(s.node,0);assert.equal(s.scene,'story');
  assert.deepEqual(knownSpells(s),['fireball']);assert.deepEqual(s.player.books,[]);
  assert.deepEqual(s.inventory,[]);assert.deepEqual(s.perks,[]);assert.deepEqual(s.completed,[]);
  assert.equal(s.player.power,0);assert.equal(s.player.coins,0);assert.ok(validRun(s));
  assert.deepEqual(ROUTE,['spring','summer','autumn','winter','winter','autumn','summer','spring']);
});

test('whole first spring is winnable through ordinary choices, rewards and the boss',()=>{
  // Enemy actions are drawn from the run seed, so a careless or unlucky run can die.
  // A competent policy should still clear the first spring most of the time.
  let wins=0;
  for(const seed of [1,3,13,23,42,101,999,2026,60123,88231]) {
    let s=newRun(seed), turns=0, battles=0, upgraded=false;
    while(s.scene!=='chapter'&&s.scene!=='death'&&turns++<350) {
      const action=chooseAction(s);if(s.scene==='reward'&&['skill','item'].includes(s.reward.kind))battles++;
      s=step(s,action).state;upgraded ||= Object.values(s.build.actives).some(level=>level>1)||Object.keys(s.build.passives).length>0;
      if(s.scene!=='death')assert.ok(validRun(s),'invalid state in first spring: '+s.scene);
    }
    if(s.scene==='death')continue;
    wins++;
    assert.equal(s.scene,'chapter','spring loss with seed '+seed);
    assert.equal(battles,5);assert.ok(upgraded);assert.ok(s.player.hp>0);
    assert.deepEqual(s.player.books,['spring']);assert.ok(knownSpells(s).includes('bloom')||knownSpells(s).length===4,'spring book fills a free slot when one is open');
    assert.deepEqual(s.completed,[0]);
  }
  assert.ok(wins>=8,'first spring should be clearable for most seeds, got '+wins+'/10');
});

test('death erases books, growth, money, inventory, flags and progress; restart is a clean spring',()=>{
  let s=reachBattle(101);
  Object.assign(s.player,{maxHp:180,hp:180,power:38,coins:91,potions:9,fireball:4,books:['spring','summer','autumn','winter']});
  s.inventory=['herbal-gift'];s.flags={'herbal-gift':true};s.perks=['ember','cinder'];
  s.player.hp=1;s.player.armor=0;s.player.regen=0;s.battle.index=2;s.battle.hp=s.battle.maxHp=999;
  s=step(s,{type:'battle',id:'fireball'}).state;
  assert.equal(s.scene,'death');const expected=newRun(1);assert.deepEqual(s.player,expected.player);
  for(const key of ['inventory','perks','completed'])assert.deepEqual(s[key],[]);
  assert.deepEqual(s.flags,{});assert.equal(s.stage,0);assert.equal(s.node,0);assert.equal(s.battle,null);assert.equal(s.reward,null);
  const restarted=step(s,{type:'restart',seed:13}).state;assert.deepEqual(restarted,newRun(13));
  assert.equal(validRun(s),false,'a death screen may never be persisted as a living run');
});

test('guard makes a telegraphed heavy attack safer and spends a finite use',()=>{
  let s=reachBattle(42);s.battle.index=2;s.player.mana=0;
  const dangerous=intent(s);assert.ok(dangerous.heavy);
  const guard=step(s,{type:'battle',id:'guard'}).state;
  const focus=step(s,{type:'battle',id:'fireball'}).state;
  assert.ok(guard.player.hp>focus.player.hp);assert.equal(guard.supplies.guard,s.supplies.guard-1);assert.equal(guard.player.mana,0);
});

test('refresh does not reroll attacks, rewards or allow repeated reward claims',()=>{
  const s=reachBattle(5), restored=JSON.parse(JSON.stringify(s));
  assert.deepEqual(step(s,{type:'battle',id:'fireball'}),step(restored,{type:'battle',id:'fireball'}));
  let reward=s;
  while(reward.scene==='battle')reward=step(reward,chooseAction(reward)).state;
  assert.equal(reward.scene,'reward');const fixed=JSON.parse(JSON.stringify(reward));
  assert.deepEqual(reward.reward,fixed.reward);
  const result=step(reward,{type:'take',index:0}).state;
  assert.throws(()=>step(result,{type:'take',index:0}));
  assert.ok(rewardInfo(reward,reward.reward.offers[0]));
});

test('cooldowns, remaining uses and inventory prevent invalid actions without consuming a turn',()=>{
  const s=reachBattle(21);s.player.books=['spring'];s.build.actives.bloom=1;s.player.hp=50;s.player.mana=6;
  const healed=step(s,{type:'battle',id:'bloom'}).state;
  assert.equal(healed.battle.cooldowns.bloom,3);assert.match(actionAvailability(healed,'bloom'),/턴/);
  const dry=structuredClone(s);dry.build.uses={bloom:0};assert.throws(()=>step(dry,{type:'battle',id:'bloom'}));assert.doesNotThrow(()=>step(dry,{type:'battle',id:'fireball'}));
  dry.player.potions=0;assert.throws(()=>step(dry,{type:'battle',id:'potion'}));
  assert.equal(dry.battle.turn,1);
});

test('corrupt saves and inconsistent battle states are rejected',()=>{
  const cases=[null,{},newRun(10),reachBattle(10),newRun(10),newRun(10)];
  cases[2].player.hp=-5;cases[3].battle.hp=999999;cases[4].stage=999;cases[5].player.books=['unknown'];
  for(const s of cases)assert.equal(validRun(s),false);
});

test('the full locked eight-season route is winnable with exactly four books and reaches the final threshold',()=>{
  assert.equal(CHAPTERS.length,8);
  let clears=0;
  for(const seed of [3,23,101,2026,60123,1,13,42,999,88231]) {
    let s=newRun(seed),count=0;
    while(!['threshold','death'].includes(s.scene)&&count++<1800) {
      s=step(s,choosePolicy(s,1)).state;
      if(s.scene!=='death')assert.ok(validRun(s),'invalid seasonal state '+s.stage+' '+s.scene);
    }
    if(s.scene==='death')continue;
    clears++;
    assert.equal(s.scene,'threshold');
    assert.deepEqual(s.completed,[0,1,2,3,4,5,6,7]);
    assert.deepEqual(s.player.books,['spring','summer','autumn','winter']);
    assert.ok(knownSpells(s).length<=5);assert.ok(knownSpells(s).includes(primarySkill(s)));
  }
  assert.ok(clears>0,'the free mage must be able to finish without any ad or purchase');
});

test('a story choice applies once, persists its result, and continues without reapplying the reward',()=>{
  let s=newRun(71);s=step(s,{type:'choose',index:0}).state;
  assert.equal(s.scene,'outcome');assert.equal(s.node,0);assert.ok(validRun(s));
  assert.throws(()=>step(s,{type:'choose',index:0}));
  s=step(s,{type:'continue'}).state;s=step(s,{type:'choose',index:0}).state;
  assert.equal(s.player.potions,3);assert.equal(s.outcome.deltas.potions,1);
  const restored=JSON.parse(JSON.stringify(s));assert.ok(validRun(restored));
  const continued=step(restored,{type:'continue'}).state;
  assert.equal(continued.player.potions,3);assert.equal(continued.scene,'battle');assert.equal(continued.outcome,null);
  assert.throws(()=>step(continued,{type:'continue'}));
});

test('a free redraw is saved, changes all offered rewards and cannot be refreshed or reused',()=>{
  let s=reachBattle(23);while(s.scene==='battle')s=step(s,chooseAction(s)).state;
  // The first win picks a path; the redraw is checked on the next ordinary reward.
  if(s.reward.offers.some(id=>id.startsWith('path:'))){s=step(s,{type:'take',index:0}).state;while(s.scene!=='reward')s=step(s,chooseAction(s)).state;}
  const old=[...s.reward.offers],redraw=step(s,{type:'reroll'}).state;
  assert.equal(redraw.reward.rerolls,0);assert.ok(redraw.reward.offers.every(id=>!old.includes(id)));
  assert.deepEqual(redraw.player,s.player);assert.ok(validRun(redraw));
  assert.throws(()=>step(JSON.parse(JSON.stringify(redraw)),{type:'reroll'}));
  const rested=step(redraw,{type:'restReward'}).state;
  assert.equal(rested.reward,null);assert.ok(rested.player.hp>=redraw.player.hp);assert.deepEqual(rested.perks,redraw.perks);
  assert.throws(()=>step(rested,{type:'restReward'}));
});

test('the spring river choice changes the next enemy and survives a reload at the outcome',()=>{
  let s=newRun(25);
  while(!(s.scene==='story'&&s.node===3))s=step(s,chooseAction(s)).state;
  const left=step(step(s,{type:'choose',index:0}).state,{type:'continue'}).state;
  const result=step(s,{type:'choose',index:1}).state;
  assert.equal(result.pendingEnemy,'thorn');assert.ok(validRun(result));
  const right=step(JSON.parse(JSON.stringify(result)),{type:'continue'}).state;
  assert.equal(left.battle.enemyId,'mushroom');assert.equal(right.battle.enemyId,'thorn');
  assert.ok(validRun(right));assert.equal(right.pendingEnemy,null);
});

test('multi-hit feedback contains separate damage events and their sum matches actual health loss',()=>{
  const s=reachBattle(91);s.player.evade=0;s.battle.enemyId='spring';s.node=7;s.battle.maxHp=s.battle.hp=142;s.battle.index=2;
  const result=step(s,{type:'battle',id:'guard'}),hits=result.events.filter(e=>e.type==='hit'&&e.target==='player'&&!e.poison);
  assert.equal(hits.length,3);assert.ok(hits.every(e=>e.guarded));
  assert.equal(hits.reduce((total,e)=>total+e.amount,0),s.player.hp-result.state.player.hp);
  assert.ok(hits.every((e,i)=>e.hit===i));
});

test('legacy saves from before the video rebuild remain readable',()=>{
  const old=newRun(11);delete old.outcome;delete old.pendingEnemy;
  assert.ok(validRun(old));const result=step(old,{type:'choose',index:0}).state;assert.ok(validRun(result));
});
