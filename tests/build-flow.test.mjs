import test from 'node:test';
import assert from 'node:assert/strict';
import { step, validRun, currentNode, normalizeRun, shopPrice, SHOP_PRICES } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import { REWARDS, CHAPTERS, FORK_PAIRS } from '../src/content.js';
import { EQUIPMENT } from '../src/builds.js';
import { SKILLS } from '../src/skills.js';

// A fork whose pair is fixed: FORK_PAIRS index → the two options shown.
const fork=(stage,node,pair,talent='mage')=>{const s=newRun(5150,talent);delete s.omen;s.stage=stage;s.node=node;s.scene='story';s.build.path='fire';s.build.actives={fireball:1};if(stage>0)s.player.books=['spring'];s.events[stage+':'+node]=pair;return s;};
const pick=(s,key)=>currentNode(s).choices.findIndex(c=>c.fork===key);
const pairOf=(a,b)=>FORK_PAIRS.findIndex(p=>p.includes(a)&&p.includes(b));

test('every season runs fork → battle ×4 (the guardian\'s trail before the fourth) → camp → guardian',()=>{
  for(const chapter of CHAPTERS){
    assert.deepEqual(chapter.nodes.map(n=>n.type),['story','battle','story','battle','story','battle','story','battle','story','battle']);
    assert.ok(chapter.nodes[8].camp);assert.equal(chapter.nodes[6].title,'수호자의 흔적');assert.equal(chapter.nodes.at(-1).enemy,chapter.season);
  }
});

test('the first choice leads straight into the first fight, with no result screen',()=>{
  let s=newRun(5150);assert.equal(currentNode(s).choices.length,2);
  const potions=s.player.potions;s=step(s,{type:'choose',index:0}).state;
  assert.equal(s.scene,'battle');assert.equal(s.node,1);assert.equal(s.player.potions,potions+1);assert.ok(validRun(s));
});

test('a fork shows two of skill, ability, shard, rest and pedlar, and each leads on at once',()=>{
  let s=fork(1,2,pairOf('skill','ability'));assert.deepEqual(currentNode(s).choices.map(c=>c.fork).sort(),['ability','skill']);
  const skill=step(s,{type:'choose',index:pick(s,'skill')}).state;assert.equal(skill.scene,'reward');assert.equal(skill.reward.kind,'skill');assert.equal(skill.reward.offers.filter(id=>!id.startsWith('guardForm:')).length,3,'v2: three cards');assert.ok(validRun(skill));
  const item=step(s,{type:'choose',index:pick(s,'ability')}).state;assert.equal(item.reward.kind,'item');assert.equal(item.reward.offers.length,3);assert.ok(validRun(item));
  const taken=step(item,{type:'take',index:0}).state;assert.equal(taken.scene,'battle');assert.equal(taken.node,3);
  s=fork(1,4,pairOf('shard','rest'));s.player.hp=50;
  const rest=step(s,{type:'choose',index:pick(s,'rest')}).state;assert.equal(rest.player.hp,Math.min(rest.player.maxHp,50+Math.ceil(rest.player.maxHp*.4)));assert.equal(rest.scene,'battle');assert.equal(rest.node,5);assert.ok(validRun(rest));
  const shard=step(s,{type:'choose',index:pick(s,'shard')}).state;assert.equal(shard.reward.kind,'shard');assert.ok(shard.reward.offers.every(id=>id.startsWith('shard:')));assert.ok(validRun(shard));
});

test('forks are drawn once per run: the camp always offers a rest, the pedlar needs silver',()=>{
  for(let seed=1;seed<30;seed++){
    let s=newRun(seed);s=step(s,{type:'choose',index:0}).state;
    for(let n=0;n<400&&s.stage===0;n++){
      if(s.scene==='story'){const node=currentNode(s);assert.equal(node.choices.length,2);if(node.camp)assert.ok(node.choices.some(c=>c.fork==='rest'));if(node.choices.some(c=>c.fork==='shop'))assert.ok(s.player.coins>=SHOP_PRICES.gear);
        const again=normalizeRun(JSON.parse(JSON.stringify(s)));assert.deepEqual(currentNode(again).choices,node.choices);s=step(s,{type:'choose',index:0}).state;}
      else if(s.scene==='battle'){s.battle.hp=1;s=step(s,{type:'battle',id:Object.keys(s.build.actives)[0]}).state;}
      else if(s.scene==='reward')s=step(s,s.reward.kind==='shop'?{type:'leave'}:{type:'take',index:0}).state;
      else break;
    }
  }
});

test('the pedlar sells abilities and potions for silver; an ability can come again',()=>{
  let s=fork(1,2,pairOf('skill','shop'));s.player.coins=60;
  s=step(s,{type:'choose',index:pick(s,'shop')}).state;
  assert.equal(s.reward.kind,'shop');assert.ok(s.reward.offers.includes('potion'));assert.ok(validRun(s));
  assert.ok(s.reward.offers.every(id=>id==='potion'||EQUIPMENT[id]));
  assert.ok(s.reward.offers.filter(id=>EQUIPMENT[id]).every(id=>['mage','common'].includes(EQUIPMENT[id].talent)));
  const gear=s.reward.offers.findIndex(id=>EQUIPMENT[id]),item=EQUIPMENT[s.reward.offers[gear]],before=s.build.passives[item.passive]||0;
  s=step(s,{type:'take',index:gear}).state;assert.equal(s.player.coins,60-SHOP_PRICES.gear);assert.equal(s.scene,'reward');assert.ok(validRun(s));
  assert.equal(s.build.passives[item.passive],before+1);assert.throws(()=>step(s,{type:'take',index:gear}));
  const potions=s.player.potions,p=s.reward.offers.indexOf('potion');s=step(s,{type:'take',index:p}).state;assert.equal(s.player.potions,potions+1);
  s.player.coins=0;const left=s.reward.offers.findIndex((id,i)=>!s.reward.sold.includes(i));assert.throws(()=>step(s,{type:'take',index:left}),/은화/);
  s=step(s,{type:'leave'}).state;assert.equal(s.node,3);assert.equal(s.scene,'battle');
  assert.equal(shopPrice('potion'),SHOP_PRICES.potion);assert.ok(REWARDS.potion.shopOnly);
});

test('potions from the pedlar never appear in ordinary rewards',()=>{
  for(let seed=1;seed<40;seed++){let s=fork(1,2,pairOf('skill','ability'));s.rng=seed;s=step(s,{type:'choose',index:0}).state;
    assert.ok(!s.reward.offers.includes('potion'));}
});

test('a save from the 12-step layout lands on the matching fork or battle once',()=>{
  const old=newRun(77);old.contentVersion=2;old.stage=1;old.node=9;old.scene='story';old.player.books=['spring'];old.events={'1:2':1};
  const s=normalizeRun(old);assert.equal(s.node,8);assert.equal(s.contentVersion,4);assert.ok(currentNode(s).camp);assert.deepEqual(s.events,{});assert.ok(validRun(s));
  const fight=newRun(77);fight.contentVersion=2;fight.stage=1;fight.node=11;fight.scene='chapter';fight.player.books=['spring','summer'];
  assert.equal(normalizeRun(fight).node,9);
});

test('a flow-v3 save (8 nodes) moves its camp and guardian to nodes 8 and 9, keeping their fork draws',()=>{
  const old=newRun(78);old.contentVersion=3;old.stage=1;old.node=7;old.scene='story';old.events={'1:2':1,'1:6':10};
  const s=normalizeRun(old);assert.equal(s.node,9);assert.equal(s.contentVersion,4);assert.deepEqual(s.events,{'1:2':1,'1:8':10});
});
