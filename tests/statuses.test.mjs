import test from 'node:test';
import { atkScale } from '../src/combat-skills.js';
import assert from 'node:assert/strict';
import { step } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import { STATUSES, TALENT_STATUSES, enemyStatuses, heroStatuses } from '../src/statuses.js';

test('every talent leans on statuses from the one shared dictionary',()=>{
  for(const list of Object.values(TALENT_STATUSES))for(const id of list)assert.ok(STATUSES[id],id);
});
test('hero and enemy statuses use the same names, one number each',()=>{
  const s=newRun(1);s.scene='battle';
  s.battle={turn:1,hp:50,maxHp:50,enemyShield:6,eThorns:2,burn:4,burnTurns:2,toxin:3,curse:2,weaken:1,reagentA:true,reagentB:false,eCharge:1,
    shield:5,priority:1,casts:2,evade:1,poison:2,poisonKind:'ember',hex:2,eReagent:1,cooldowns:{}};
  const enemy=enemyStatuses(s),hero=heroStatuses(s),names=list=>list.map(x=>x.name);
  assert.deepEqual(names(enemy),['가시','화상','독','저주','약화','시약','충전']);
  assert.ok(names(hero).includes('화상')&&names(hero).includes('저주')&&names(hero).includes('보호막'));
  for(const x of [...enemy,...hero]){assert.ok(x.label.startsWith(x.name));assert.notEqual(x.n,undefined);}
});

import { learnSkill } from '../src/combat-skills.js';
const fightWith=(talent,skill)=>{const s=newRun(3,talent);s.scene='battle';s.battle={turn:1,index:0,hp:400,maxHp:400,enemyId:'thorn',enemyShield:0,eThorns:0,burn:0,burnTurns:0,toxin:0,curse:0,weaken:0,shield:0,priority:1,casts:0,cooldowns:{},log:[],summons:0,devices:0,charges:0,telegraphed:true};if(skill)learnSkill(s,skill);return s;};
test('chains: 유리별 낙하 sets off the burn another skill left',()=>{
  const s=fightWith('mage','comet');s.battle.burn=6;s.battle.burnTurns=3;
  const r=step(s,{type:'battle',id:'comet'});
  assert.equal(r.state.battle.burn,0);assert.ok(r.events.some(e=>e.type==='hit'&&e.spell==='burn'&&e.amount>=10));
});
test('chains: 생명의 실 hits harder for every curse on the enemy',()=>{
  const plain=fightWith('necromancer','drainThread'),cursed=fightWith('necromancer','drainThread');cursed.battle.curse=5;
  const dealt=s=>step(s,{type:'battle',id:'drainThread'}).events.filter(e=>e.type==='hit'&&e.target==='enemy'&&e.spell==='drainThread').reduce((n,e)=>n+e.amount,0);
  assert.ok(dealt(cursed)>=dealt(plain)+10);
});
test('chains: 압력꽃 폭발 bursts the poison and halves it',()=>{
  const s=fightWith('alchemist','detonate');s.battle.toxin=8;
  assert.equal(step(s,{type:'battle',id:'detonate'}).state.battle.toxin,4);
});

test('화상 deals its number at the end of the turn and drops by one; more burn adds on',()=>{
  const s=fightWith('mage','ashBrand');s.battle.priority=0;s.battle.burn=4;s.battle.burnTurns=4;
  const r=step(s,{type:'battle',id:'guard'});
  assert.ok(r.events.some(e=>e.type==='hit'&&e.spell==='burn'&&e.amount===Math.round(4*atkScale(s))));assert.equal(r.state.battle.burn,3);
});
test('회피 and 약화 are spent only on turns the enemy actually attacks',()=>{
  const s=fightWith('alchemist');s.battle.priority=0;s.battle.evade=3;s.battle.weaken=2;s.battle.index=1; // thorn: 가지를 꼰다 (prepares)
  const r=step(s,{type:'battle',id:'sparkcoil'});
  assert.ok(r.events.some(e=>e.type==='enemyPrepare'));assert.equal(r.state.battle.evade,3);assert.equal(r.state.battle.weaken,2);
  const r2=step(r.state,{type:'battle',id:'sparkcoil'});
  assert.ok(r2.events.some(e=>e.type==='enemyAttack'));assert.equal(r2.state.battle.evade,2);assert.equal(r2.state.battle.weaken,1);
});

// 2026-12-30 (엉성이님 06:53): the basic attack and the defence are two separate random picks; a later skill changes neither.
test('a mage picks a basic attack, then a defence, each from three random cards; a later skill keeps both',async()=>{
  const {guardOf,talentOf}=await import('../src/skills.js');const {validRun,step,startShardOffers}=await import('../src/engine.js');const {learnSkill}=await import('../src/combat-skills.js');
  const n=engineNewRun(5,'mage',undefined,undefined,{growth:false}),cards=startShardOffers(n);assert.equal(cards.length,3);assert.ok(cards.every(id=>id.startsWith('basic:')));
  const hp=n.player.maxHp,picked=cards.map((id,i)=>step(n,{type:'startShard',index:i}).state);
  assert.deepEqual(picked.map(t=>talentOf(t).start),cards.map(id=>id.slice(6)));assert.ok(picked.every(t=>t.player.maxHp===hp),'a pick never changes health');
  const t=picked[0],guards=startShardOffers(t);assert.equal(guards.length,3);assert.ok(guards.every(id=>id.startsWith('guardKind:')));
  const g=step(t,{type:'startShard',index:2}).state;assert.equal(guardOf(g).kind,guards[2].slice(10));assert.equal(talentOf(g).start,talentOf(t).start);
  learnSkill(g,'frostHeart');assert.equal(guardOf(g).kind,guards[2].slice(10));assert.equal(g.player.maxHp,hp);assert.equal(g.build.path,undefined);assert.ok(validRun(g));
});
