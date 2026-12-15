import test from 'node:test';
import { atkScale } from '../src/combat-skills.js';
import assert from 'node:assert/strict';
import { newRun, step } from '../src/engine.js';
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

test('a mage picks one of three paths after the first win; each has its own basic attack and defense',async()=>{
  const {guardOf,talentOf}=await import('../src/skills.js');const {validRun}=await import('../src/engine.js');
  let s=newRun(5,'mage');for(let n=0;n<200&&s.scene!=='reward';n++){if(s.scene==='battle'){s.battle.hp=1;s=step(s,{type:'battle',id:'fireball'}).state;}else s=step(s,s.scene==='story'?{type:'choose',index:0}:{type:'continue'}).state;}
  assert.deepEqual(s.reward.offers,['path:fire','path:arcane','path:frost']);assert.ok(validRun(s));
  const starts=[0,1,2].map(i=>{const t=step(s,{type:'take',index:i}).state;assert.ok(validRun(t));return [talentOf(t).start,guardOf(t).name,Object.keys(t.build.actives)[0]];});
  assert.deepEqual(starts.map(x=>x[0]),['fireball','arcaneBolt','iceLance']);assert.deepEqual(starts.map(x=>x[0]),starts.map(x=>x[2]));
  assert.equal(new Set(starts.map(x=>x[1])).size,3);
});
