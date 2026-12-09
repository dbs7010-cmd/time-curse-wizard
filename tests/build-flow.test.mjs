import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun, step, validRun, currentNode, shopPrice, SHOP_PRICES } from '../src/engine.js';
import { REWARDS } from '../src/content.js';
import { EQUIPMENT } from '../src/builds.js';

const at=(stage,node,talent='mage')=>{const s=newRun(5150,talent);s.stage=stage;s.node=node;s.scene='story';if(stage>0)s.player.books=['spring'];return s;};
const pickBy=(s,label)=>currentNode(s).choices.findIndex(c=>c.label===label);

test('rushing into the first forest skips the herbalist and gives the first move in the first fight',()=>{
  let s=newRun(5150);
  s=step(s,{type:'choose',index:pickBy(s,'바로 숲으로 간다')}).state;s=step(s,{type:'continue'}).state;
  assert.equal(s.scene,'battle');assert.equal(s.node,2);assert.equal(s.battle.priority,1);assert.ok(validRun(s));
  assert.equal(s.flags.firstStrike,undefined);
});

test('training upgrades only skills the hero owns, and cannot be breathed away or refreshed',()=>{
  let s=at(1,9);s=step(s,{type:'choose',index:pickBy(s,'가진 기술을 수련한다')}).state;s=step(s,{type:'continue'}).state;
  assert.equal(s.scene,'reward');assert.equal(s.reward.kind,'train');assert.ok(validRun(s));
  for(const id of s.reward.offers){const k=id.split(':')[1];assert.ok(s.build.actives[k]||k==='guard',id);}
  assert.throws(()=>step(s,{type:'restReward'}));assert.throws(()=>step(s,{type:'reroll',paid:true}));
  const before=s.build.actives.fireball;const index=s.reward.offers.findIndex(id=>id.split(':')[1]==='fireball');
  if(index>=0){const next=step(s,{type:'take',index}).state;assert.equal(next.build.actives.fireball,before+1);assert.equal(next.node,10);}
});

test('a carved stone teaches a passive of the hero\'s talent for a little health',()=>{
  let s=at(1,4);const hp=s.player.hp;s=step(s,{type:'choose',index:pickBy(s,'문양을 손끝에 새긴다')}).state;assert.equal(s.player.hp,hp-8);
  s=step(s,{type:'continue'}).state;assert.equal(s.reward.kind,'passive');assert.equal(s.reward.offers.length,3);
  const next=step(s,{type:'take',index:0}).state;assert.equal(Object.keys(next.build.passives).length,1);assert.equal(next.node,5);
});

test('the pedlar sells talent gear, items and potions for silver; several buys, then leave',()=>{
  let s=at(1,0);s.player.coins=60;
  s=step(s,{type:'choose',index:pickBy(s,'마을 행상에게 들른다')}).state;s=step(s,{type:'continue'}).state;
  assert.equal(s.reward.kind,'shop');assert.ok(s.reward.offers.includes('potion'));assert.ok(validRun(s));
  assert.ok(s.reward.offers.filter(id=>EQUIPMENT[id]).every(id=>['mage','common'].includes(EQUIPMENT[id].talent)));assert.ok(s.reward.offers.every(id=>id==='potion'||EQUIPMENT[id]),'the pedlar sells gear and herbs, no sigils');
  const gear=s.reward.offers.findIndex(id=>EQUIPMENT[id]);
  s=step(s,{type:'take',index:gear}).state;assert.equal(s.player.coins,60-SHOP_PRICES.gear);assert.equal(s.scene,'reward');assert.ok(validRun(s));
  assert.ok(s.build.passives[EQUIPMENT[s.reward.offers[gear]].passive]);assert.throws(()=>step(s,{type:'take',index:gear}));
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
