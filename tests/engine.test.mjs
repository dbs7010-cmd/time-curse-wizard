import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, REWARDS, ROUTE } from '../src/content.js';
import { actionAvailability, currentNode, intent, knownSpells, newRun, step, validRun } from '../src/engine.js';

export function chooseAction(s) {
  if(s.scene==='story')return {type:'choose',index:s.stage===0&&s.node===1?1:0};
  if(s.scene==='reward') {
    const ranking=['ember','dew','heart','bark','cinder','well'];
    const best=ranking.find(id=>s.reward.offers.includes(id));
    return {type:'take',index:s.reward.offers.indexOf(best)};
  }
  if(s.scene==='chapter')return {type:'travel'};
  if(s.scene==='battle') {
    const p=s.player, move=intent(s);
    if(p.hp<p.maxHp*.45) {
      if(!actionAvailability(s,'bloom'))return {type:'battle',id:'bloom'};
      if(!actionAvailability(s,'potion'))return {type:'battle',id:'potion'};
    }
    if(move.heavy)return {type:'battle',id:'guard'};
    if(!actionAvailability(s,'gale')&&move.hits>=3)return {type:'battle',id:'gale'};
    if(!actionAvailability(s,'sunburst')&&s.battle.hp>45)return {type:'battle',id:'sunburst'};
    return {type:'battle',id:p.mana>=2?'fireball':'focus'};
  }
  throw new Error('No action for '+s.scene);
}

function reachBattle(seed=3) {
  let s=newRun(seed);
  while(s.scene==='story')s=step(s,chooseAction(s)).state;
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
  for(const seed of [1,3,13,23,42,101,999,2026,60123,88231]) {
    let s=newRun(seed), turns=0, battles=0, upgraded=false;
    while(s.scene!=='chapter'&&s.scene!=='death'&&turns++<350) {
      const action=chooseAction(s);if(s.scene==='reward')battles++;
      s=step(s,action).state;upgraded ||= s.player.fireball>1;
      assert.ok(validRun(s),'invalid state in first spring: '+s.scene);
    }
    assert.equal(s.scene,'chapter','spring loss with seed '+seed);
    assert.equal(battles,3);assert.ok(upgraded);assert.ok(s.player.hp>0);
    assert.deepEqual(s.player.books,['spring']);assert.ok(knownSpells(s).includes('bloom'));
    assert.deepEqual(s.completed,[0]);
  }
});

test('death erases books, growth, money, inventory, flags and progress; restart is a clean spring',()=>{
  let s=reachBattle(101);
  Object.assign(s.player,{maxHp:180,hp:180,power:38,coins:91,potions:9,fireball:4,books:['spring','summer','autumn','winter']});
  s.inventory=['herbal-gift'];s.flags={'herbal-gift':true};s.perks=['ember','cinder'];
  for(let i=0;i<200&&s.scene==='battle';i++)s=step(s,{type:'battle',id:'focus'}).state;
  assert.equal(s.scene,'death');const expected=newRun(1);assert.deepEqual(s.player,expected.player);
  for(const key of ['inventory','perks','completed'])assert.deepEqual(s[key],[]);
  assert.deepEqual(s.flags,{});assert.equal(s.stage,0);assert.equal(s.node,0);assert.equal(s.battle,null);assert.equal(s.reward,null);
  const restarted=step(s,{type:'restart',seed:13}).state;assert.deepEqual(restarted,newRun(13));
  assert.equal(validRun(s),false,'a death screen may never be persisted as a living run');
});

test('guard makes a telegraphed heavy attack safer and restores mana',()=>{
  let s=reachBattle(42);s.battle.index=2;s.player.mana=0;
  const dangerous=intent(s);assert.ok(dangerous.heavy);
  const guard=step(s,{type:'battle',id:'guard'}).state;
  const focus=step(s,{type:'battle',id:'focus'}).state;
  assert.ok(guard.player.hp>focus.player.hp);assert.equal(guard.player.mana,2);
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
  assert.ok(REWARDS[reward.reward.offers[0]]);
});

test('cooldowns, mana and inventory prevent invalid actions without consuming a turn',()=>{
  const s=reachBattle(21);s.player.books=['spring'];s.player.hp=50;s.player.mana=6;
  const healed=step(s,{type:'battle',id:'bloom'}).state;
  assert.equal(healed.battle.cooldowns.bloom,3);assert.match(actionAvailability(healed,'bloom'),/턴/);
  const dry=structuredClone(s);dry.player.mana=0;assert.throws(()=>step(dry,{type:'battle',id:'fireball'}));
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
  for(const seed of [3,23,101,2026,60123]) {
    let s=newRun(seed),count=0;
    while(!['threshold','death'].includes(s.scene)&&count++<1800) {
      s=step(s,chooseAction(s)).state;
      assert.ok(validRun(s),'invalid seasonal state '+s.stage+' '+s.scene);
    }
    assert.equal(s.scene,'threshold','route loss at '+s.stage+' with seed '+seed);
    assert.deepEqual(s.completed,[0,1,2,3,4,5,6,7]);
    assert.deepEqual(s.player.books,['spring','summer','autumn','winter']);
    assert.deepEqual(knownSpells(s),['fireball','bloom','sunburst','gale','frost']);
  }
});
