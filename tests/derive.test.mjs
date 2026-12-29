// 2026-12-30 (엉성이님 핵심 루프 v2, '이대로 코드 시작해'): a run starts with the talent's first basic attack (Lv1~3). At Lv3,
// or by spring's 9th square, it derives into one of three basic attacks (the first one's own line included). That pick
// alone fixes the path, its defence and the health change; the derived attack climbs Lv1~5. Nothing later moves them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun, step, startShardOffers, validRun, normalizeRun, actionAvailability, DERIVE_BY_NODE } from '../src/engine.js';
import { TALENTS, PATHS, PATH_HP, talentOf, guardOf, levelCap, basicOffset, BASIC_FIRST_MAX, BASIC_DERIVED_MAX } from '../src/skills.js';
import { learnSkill } from '../src/combat-skills.js';
import { sandCostFor } from '../src/resources.js';
import { choosePolicy } from './policy.mjs';

const ready=(talent,seed=5,part=1)=>{const s=newRun(seed,talent,2,part);s.build.actives[TALENTS[talent].start]=BASIC_FIRST_MAX;return s;};
const derive=(talent,i,seed=5)=>step(ready(talent,seed),{type:'startShard',index:i});

test('a run starts with the first basic attack alone; it climbs to Lv3 and no further before the derive',()=>{
  for(const talent of Object.keys(TALENTS)){
    const s=newRun(5,talent),first=TALENTS[talent].start;
    assert.deepEqual(Object.keys(s.build.actives),[first]);assert.equal(s.build.path,undefined);assert.deepEqual(startShardOffers(s),[]);
    assert.equal(levelCap(s,first),BASIC_FIRST_MAX);learnSkill(s,first);learnSkill(s,first);assert.equal(s.build.actives[first],3);
    assert.throws(()=>learnSkill(s,first),/최대/);assert.equal(s.build.path,undefined,'levelling alone sets no path');
  }
});

test('at Lv3 the next story page offers the three derived attacks; by spring square 9 it opens at any level',()=>{
  for(const talent of Object.keys(TALENTS)){
    assert.deepEqual(startShardOffers(ready(talent)),Object.keys(PATHS[talent]).map(k=>'path:'+k));
    const late=newRun(5,talent);late.node=DERIVE_BY_NODE;assert.equal(startShardOffers(late).length,3,talent+' by square 9');
    const early=newRun(5,talent);early.node=DERIVE_BY_NODE-1;assert.equal(startShardOffers(early).length,0);
    assert.equal(startShardOffers(newRun(5,talent,2,2)).length,3,talent+' part 2 start');
  }
});

test('the derive sets path, attack, defence and health; the derived attack restarts at Lv1, hits like Lv3, climbs to Lv5',()=>{
  for(const talent of Object.keys(TALENTS)){const guards=new Set();
    Object.keys(PATHS[talent]).forEach((key,i)=>{const before=ready(talent),r=derive(talent,i),s=r.state,id=PATHS[talent][key].start;
      assert.equal(s.build.path,key);assert.equal(talentOf(s).start,id);assert.equal(s.build.actives[id],1);assert.equal(Object.keys(s.build.actives)[0],id,'the derived attack keeps the first slot');
      assert.equal(s.player.maxHp,before.player.maxHp+(PATH_HP[key]||0));assert.equal(levelCap(s,id),BASIC_DERIVED_MAX);assert.deepEqual(startShardOffers(s),[]);
      assert.ok(validRun(s));guards.add(guardOf(s).name);assert.ok(r.events.some(e=>e.type==='upgrade'&&e.path===key));
      for(let n=1;n<BASIC_DERIVED_MAX;n++)learnSkill(s,id);assert.equal(s.build.actives[id],5);assert.throws(()=>learnSkill(s,id),/최대/);assert.ok(validRun(s));});
    assert.ok(guards.size>=2,talent);}
  // Same attack, same line: the fire mage's 파이어볼 at derived Lv1 hits as the first 파이어볼 at Lv3.
  const b=derive('mage',0).state;assert.equal(talentOf(b).start,'fireball');assert.equal(b.build.actives.fireball+basicOffset(b,'fireball'),3);assert.equal(basicOffset(ready('mage'),'fireball'),0);
});

test('no refresh, no second pick; an old script that skips the page gets the first attack own line',()=>{
  assert.throws(()=>step(ready('mage'),{type:'rerollShard'}),/새로고침/);
  const once=derive('mage',2).state;assert.throws(()=>step(once,{type:'startShard',index:0}),/선택 불가/);
  const s=ready('spellblade');const skipped=step(s,{type:'choose',index:0}).state;
  assert.equal(talentOf(skipped).start,TALENTS.spellblade.start);assert.equal(skipped.build.path,'blade');assert.ok(validRun(skipped));
});

test('played runs: every build derives before the spring guardian, and nothing changes path or defence afterwards',()=>{
  let checked=0;
  for(let seed=1;seed<=20;seed++)for(const talent of Object.keys(TALENTS))for(const b of [0,1,2]){
    let s=newRun(seed*7+1,talent),path=null,guard=null,basic=null;
    for(let n=0;n<220&&s.scene!=='death'&&s.stage<2;n++){
      if(s.scene==='battle'&&s.stage===0&&s.node===9&&!path)assert.fail(talent+' seed '+seed+': guardian before the derive');
      let r;try{r=step(s,choosePolicy(s,b,{basic:b,revive:true}));}catch{break;}const t=r.state;if(t.scene==='death'||t.stage>=2)break;
      if(!path&&t.build.path){path=t.build.path;guard=guardOf(t).name;basic=talentOf(t).start;assert.equal(path,Object.keys(PATHS[talent])[b]);}
      else if(path){assert.equal(t.build.path,path);assert.equal(guardOf(t).name,guard);assert.equal(talentOf(t).start,basic);checked++;}
      s=t;}
  }
  assert.ok(checked>=1000,'checked '+checked);
});

test('only the corpse line brings a corpse at the derive',()=>{
  assert.equal(derive('necromancer',0).state.minions.length,1);for(const i of [1,2])assert.equal(derive('necromancer',i).state.minions.length,0);
  assert.equal(newRun(5,'necromancer').minions.length,0,'no corpse before the derive');
});

test('a basic attack never costs sand or waits, before and after the derive',()=>{
  for(const talent of Object.keys(TALENTS))for(const s0 of [newRun(5,talent),derive(talent,1).state]){
    let s=s0;while(s.scene!=='battle')s=step(s,{type:'choose',index:0}).state;
    const id=talentOf(s).start;assert.equal(sandCostFor(s,id),0);s.battle.hp=s.battle.maxHp=9999;
    s=step(s,{type:'battle',id}).state;assert.ok(!s.battle.cooldowns?.[id]);assert.equal(actionAvailability(s,id),'');
  }
});

test('a save from before the derive rule keeps its attack, defence and health with no prompt',()=>{
  const old=step(newRun(5,'mage'),{type:'choose',index:0}).state;delete old.basicPick;old.build.actives.fireball=3;
  const m=normalizeRun(structuredClone(old));assert.deepEqual(startShardOffers(m),[]);assert.equal(talentOf(m).start,'fireball');assert.ok(validRun(m));
  const forged=derive('mage',0).state;forged.build.basic='iceLance';assert.equal(validRun(forged),false);
  const deep=derive('mage',1).state;deep.build.actives.arcaneBolt=6;assert.equal(validRun(deep),false,'past Lv5 is not a valid save');
  const pre=newRun(5,'mage');pre.build.actives.fireball=4;assert.equal(validRun(pre),false,'the first attack stops at Lv3');
});
