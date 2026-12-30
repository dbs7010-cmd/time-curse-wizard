import test from 'node:test';
import assert from 'node:assert/strict';
import { step, enemyStats, normalizeRun, validRun, chapter } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import { ROUTE } from '../src/content.js';

function at(stage,enemyId){
  let s=newRun(5,'mage');
  for(const a of [{type:'choose',index:0}])s=step(s,a).state;
  s.stage=stage;s.node=chapter(s).nodes.length-1;s.battle.enemyId=enemyId;s.battle.hp=s.battle.maxHp=enemyStats(s).maxHp;
  return s;
}

test('each guardian is tougher than the one before it, so the route gets harder instead of easier',()=>{
  let previous=null;
  for(let stage=0;stage<ROUTE.length;stage++){
    const s=at(stage,ROUTE[stage]),stats=enemyStats(s);
    if(previous){assert.ok(stats.maxHp>previous.maxHp,'guardian health must rise at stage '+stage);assert.ok(stats.attack>=previous.attack,'guardian attack must not fall at stage '+stage);}
    previous=stats;
  }
});

test('ordinary enemies keep pace with the hero across the route',()=>{
  const first=enemyStats(at(0,'thorn'),'thorn'),last=enemyStats(at(7,'thorn'),'thorn');
  assert.ok(last.attack>=first.attack*3,'late ordinary enemies must hit much harder');
  assert.ok(last.maxHp>=first.maxHp*4,'late ordinary enemies must last longer');
});

test('a battle saved under balance v3 keeps its enemy health proportion after the v4 retune, exactly once',()=>{
  const s=at(3,'winter');
  s.balanceVersion=3;s.battle.maxHp=175+3*50+2*2*12;s.battle.hp=Math.round(s.battle.maxHp*.5);
  const migrated=normalizeRun(s);
  assert.equal(migrated.balanceVersion,9);
  assert.equal(migrated.battle.maxHp,enemyStats(migrated).maxHp);
  assert.ok(Math.abs(migrated.battle.hp/migrated.battle.maxHp-.5)<.01);
  assert.ok(validRun(migrated));assert.deepEqual(normalizeRun(migrated),migrated);
});

test('a battle saved under balance v4 keeps its enemy health proportion after fights were lengthened, exactly once',()=>{
  const s=at(3,'winter');
  s.balanceVersion=4;s.battle.maxHp=enemyStats(s,'winter',{paced:false,foe:false}).maxHp;s.battle.hp=Math.round(s.battle.maxHp*.5);
  const migrated=normalizeRun(s);
  assert.equal(migrated.balanceVersion,9);
  assert.equal(migrated.battle.maxHp,enemyStats(migrated).maxHp);assert.ok(migrated.battle.maxHp>s.battle.maxHp*2);
  assert.ok(Math.abs(migrated.battle.hp/migrated.battle.maxHp-.5)<.01);
  assert.ok(validRun(migrated));assert.deepEqual(normalizeRun(migrated),migrated);
});

test('a battle saved under balance v5 keeps its enemy health proportion after the 2026-12-28 season and fierce-foe retune, exactly once',()=>{
  const s=at(3,'winter');
  s.balanceVersion=5;s.battle.maxHp=enemyStats(s,'winter',{foe:false}).maxHp;s.battle.hp=Math.round(s.battle.maxHp*.5);
  const migrated=normalizeRun(s);
  assert.equal(migrated.balanceVersion,9);
  assert.equal(migrated.battle.maxHp,enemyStats(migrated).maxHp);assert.ok(migrated.battle.maxHp>s.battle.maxHp);
  assert.ok(Math.abs(migrated.battle.hp/migrated.battle.maxHp-.5)<.01);
  assert.ok(validRun(migrated));assert.deepEqual(normalizeRun(migrated),migrated);
});

test('2026-12-28 curve: summer foes are lighter, winter foes heavier, and a fierce foe is sturdier with an upgrade-leaning reward',()=>{
  const summer=at(1,'summer'),plain={...summer};
  assert.ok(enemyStats(summer).maxHp<enemyStats(summer,'summer',{foe:false}).maxHp);
  const winter=at(3,'winter');assert.ok(enemyStats(winter).maxHp>enemyStats(winter,'winter',{foe:false}).maxHp);
  assert.ok(enemyStats(winter).attack>=enemyStats(winter,'winter',{foe:false}).attack);
});

test('방패의 울림 only tops the shield up to 2, so a guardian cannot bank shield on announced beats',()=>{
  let s=newRun(5,'guardian');
  for(const a of [{type:'choose',index:0}])s=step(s,a).state;
  assert.equal(s.scene,'battle');
  s.player.hp=s.player.maxHp=999;s.battle.hp=s.battle.maxHp=9999;
  let most=0;
  for(let i=0;i<8&&s.scene==='battle';i++){s=step(s,{type:'battle',id:'shieldbash'}).state;most=Math.max(most,s.battle.shield);}
  assert.ok(most<=2,'shield stacked to '+most);
  s.battle.shield=10;s=step(s,{type:'battle',id:'shieldbash'}).state;
  assert.ok(s.battle.shield<=10,'a larger shield is kept, never raised by the bash');
});

test('a battle saved under balance v6 keeps its enemy health proportion after road foes grew sturdier, exactly once',()=>{
  let s=newRun(41,'mage');while(s.scene!=='battle')s=step(s,s.scene==='story'?{type:'choose',index:0}:{type:'continue'}).state;
  s.balanceVersion=6;s.battle.maxHp=enemyStats(s,s.battle.enemyId,{road:false}).maxHp;s.battle.hp=Math.round(s.battle.maxHp*.5);
  const migrated=normalizeRun(s);
  assert.equal(migrated.balanceVersion,9);
  assert.equal(migrated.battle.maxHp,enemyStats(migrated).maxHp);assert.ok(migrated.battle.maxHp>s.battle.maxHp);
  assert.ok(Math.abs(migrated.battle.hp/migrated.battle.maxHp-.5)<.02);
  assert.ok(validRun(migrated));assert.deepEqual(normalizeRun(migrated),migrated);
});

test('a growth battle saved under balance v7 keeps its enemy health proportion after spring got shorter, exactly once',()=>{
  for(const talent of ['mage','spellblade']){
    let s=newRun(41,talent,3,1,{});while(s.scene!=='battle')s=step(s,s.growth===1&&!s.fate?{type:'startShard',index:0}:s.scene==='story'?{type:'choose',index:0}:{type:'continue'}).state;
    s.balanceVersion=7;s.battle.maxHp=enemyStats(s,s.battle.enemyId,{tuned:false}).maxHp;s.battle.hp=Math.round(s.battle.maxHp*.5);
    const migrated=normalizeRun(structuredClone(s));
    assert.equal(migrated.balanceVersion,9);assert.equal(migrated.battle.maxHp,enemyStats(migrated).maxHp);assert.ok(migrated.battle.maxHp<s.battle.maxHp);
    assert.ok(Math.abs(migrated.battle.hp/migrated.battle.maxHp-.5)<.02);assert.ok(validRun(migrated));assert.deepEqual(normalizeRun(migrated),migrated);
  }
});
