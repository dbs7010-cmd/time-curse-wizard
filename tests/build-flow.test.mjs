import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun, step, validRun, currentNode, shopPrice, SHOP_PRICES } from '../src/engine.js';
import { REWARDS } from '../src/content.js';
import { EQUIPMENT } from '../src/builds.js';
import { SKILLS, rewardSkill } from '../src/skills.js';

const at=(stage,node,talent='mage')=>{const s=newRun(5150,talent);s.stage=stage;s.node=node;s.scene='story';if(stage>0)s.player.books=['spring'];return s;};
const pickBy=(s,label)=>currentNode(s).choices.findIndex(c=>c.label===label);

test('rushing into the first forest skips the herbalist and gives the first move in the first fight',()=>{
  let s=newRun(5150);
  s=step(s,{type:'choose',index:pickBy(s,'바로 숲으로 간다')}).state;s=step(s,{type:'continue'}).state;
  assert.equal(s.scene,'battle');assert.equal(s.node,2);assert.equal(s.battle.priority,1);assert.ok(validRun(s));
  assert.equal(s.flags.firstStrike,undefined);
});

test('training raises the basic attack one grade on the spot, with no pick screen',()=>{
  let s=at(1,9);const before=s.build.actives.fireball;
  s=step(s,{type:'choose',index:pickBy(s,'기본 공격을 다듬는다')}).state;
  assert.equal(s.scene,'outcome');assert.ok(validRun(s));assert.equal(s.build.actives.fireball,before+1);
  assert.deepEqual(s.outcome.upgrade,{id:'fireball',from:before,to:before+1});
  s=step(s,{type:'continue'}).state;assert.notEqual(s.scene,'reward');assert.equal(s.node,10);
});

test('a carved stone offers time shards for a little health',()=>{
  let s=at(1,4);const hp=s.player.hp;s=step(s,{type:'choose',index:pickBy(s,'문양을 손끝에 새긴다')}).state;assert.equal(s.player.hp,hp-8);
  s=step(s,{type:'continue'}).state;assert.equal(s.reward.kind,'shard');assert.equal(s.reward.offers.length,3);assert.ok(s.reward.offers.every(id=>id.startsWith('shard:')));assert.ok(validRun(s));
  const ability=s.reward.offers[0].slice(6),before=s.build.passives[ability]||0;const next=step(s,{type:'take',index:0}).state;assert.equal(next.build.passives[ability],Math.min(7,before+3));assert.deepEqual(next.shards,[ability]);assert.equal(next.node,5);assert.ok(validRun(next));
  const battle=s.reward.offers.findIndex(id=>!SKILLS[id.slice(6)]);if(battle>=0){const kept=step(s,{type:'take',index:battle}).state;assert.ok(validRun(kept));assert.equal(kept.shards.length,1);}
});

test('the pedlar sells items and potions for silver; an item raises an ability and can come again',()=>{
  let s=at(1,0);s.player.coins=60;
  s=step(s,{type:'choose',index:pickBy(s,'마을 행상에게 들른다')}).state;s=step(s,{type:'continue'}).state;
  assert.equal(s.reward.kind,'shop');assert.ok(s.reward.offers.includes('potion'));assert.ok(validRun(s));
  assert.ok(s.reward.offers.every(id=>id==='potion'||EQUIPMENT[id]),'the pedlar sells items and herbs');
  assert.ok(s.reward.offers.filter(id=>EQUIPMENT[id]).every(id=>['mage','common'].includes(EQUIPMENT[id].talent)));
  const gear=s.reward.offers.findIndex(id=>EQUIPMENT[id]),item=EQUIPMENT[s.reward.offers[gear]],before=s.build.passives[item.passive]||0;
  s=step(s,{type:'take',index:gear}).state;assert.equal(s.player.coins,60-SHOP_PRICES.gear);assert.equal(s.scene,'reward');assert.ok(validRun(s));
  assert.equal(s.build.passives[item.passive],before+1);assert.throws(()=>step(s,{type:'take',index:gear}));
  const potions=s.player.potions,p=s.reward.offers.indexOf('potion');s=step(s,{type:'take',index:p}).state;assert.equal(s.player.potions,potions+1);
  s.player.coins=0;const left=s.reward.offers.findIndex((id,i)=>!s.reward.sold.includes(i));assert.throws(()=>step(s,{type:'take',index:left}),/은화/);
  s=step(s,{type:'leave'}).state;assert.equal(s.node,1);assert.equal(s.scene,'battle');
  assert.equal(shopPrice('potion'),SHOP_PRICES.potion);assert.ok(REWARDS.potion.shopOnly);
});

test('potions from the pedlar never appear in ordinary item rewards, and removed choices stay hidden',()=>{
  for(let seed=1;seed<40;seed++){let s=newRun(seed);s.stage=1;s.node=6;s.scene="story";s.player.books=["spring"];s=step(step(s,{type:"choose",index:0}).state,{type:'continue'}).state;
    while(s.scene==='battle')s=step(s,{type:'battle',id:'fireball'}).state;if(s.scene==='reward')assert.ok(!s.reward.offers.includes('potion'));}
  const camp=at(1,10);assert.ok(currentNode(camp).choices.some(c=>c.legacy));assert.throws(()=>step(camp,{type:'choose',index:currentNode(camp).choices.findIndex(c=>c.legacy)}));
});
