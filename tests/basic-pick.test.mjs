// 2026-12-30 (엉성이님 '1단계 시작해', 겨울의 탑 기준 개편 1단계): a run opens with one of three basic attacks, and that
// pick alone fixes the path, its defence and its starting health. Nothing later changes them without the player.
import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun, step, startShardOffers, validRun, normalizeRun, actionAvailability } from '../src/engine.js';
import { TALENTS, PATHS, PATH_HP, talentOf, guardOf } from '../src/skills.js';
import { learnSkill } from '../src/combat-skills.js';
import { sandCostFor } from '../src/resources.js';
import { choosePolicy } from './policy.mjs';

const pick=(talent,i,seed=5,part=1)=>step(newRun(seed,talent,2,part),{type:'startShard',index:i});

test('every talent opens with its three basic attacks, one per path; the pick sets path, attack, defence and health',()=>{
  for(const talent of Object.keys(TALENTS)){
    const fresh=newRun(5,talent),offers=startShardOffers(fresh);
    assert.deepEqual(offers,Object.keys(PATHS[talent]).map(k=>'path:'+k),talent);
    const guards=new Set();
    offers.forEach((id,i)=>{const key=id.slice(5),r=pick(talent,i),s=r.state;
      assert.equal(s.build.path,key);assert.equal(talentOf(s).start,PATHS[talent][key].start);assert.ok(s.build.actives[PATHS[talent][key].start]);
      assert.equal(s.player.maxHp,fresh.player.maxHp+(PATH_HP[key]||0),talent+' '+key);assert.equal(s.player.hp,s.player.maxHp);
      assert.equal(Object.keys(s.build.actives).length,1,'the pick replaces the start, it does not add one');
      assert.deepEqual(startShardOffers(s),[],'picked once');assert.ok(validRun(s));guards.add(guardOf(s).name);
      assert.ok(r.events.some(e=>e.type==='upgrade'&&e.path===key));});
    assert.ok(guards.size>=2,talent+' paths bring different defences');
  }
});

test('the pick has no refresh and cannot be taken twice; story waits for it on screen, an old script gets the talent attack',()=>{
  const s=newRun(5,'mage');assert.throws(()=>step(s,{type:'rerollShard'}),/새로고침/);
  const once=pick('mage',2).state;assert.throws(()=>step(once,{type:'startShard',index:0}),/선택 불가/);
  const skipped=step(newRun(5,'spellblade'),{type:'choose',index:0}).state;
  assert.equal(talentOf(skipped).start,TALENTS.spellblade.start);assert.ok(skipped.build.path);assert.ok(validRun(skipped));
});

test('a line card adds its skills but never moves the path, defence or health (1,000 random choices)',()=>{
  let checked=0;
  for(let seed=1;seed<=40;seed++)for(const talent of Object.keys(TALENTS)){
    let s=newRun(seed*7+1,talent);s=step(s,{type:'startShard',index:seed%3}).state;
    const path=s.build.path,basic=talentOf(s).start,guard=guardOf(s).name;
    for(let n=0;n<160&&!['death','threshold','finale'].includes(s.scene)&&s.stage<2;n++){
      const before=s.player.maxHp,a=choosePolicy(s,(seed+n)%3,{rerolls:'free',revive:true});let r;try{r=step(s,a);}catch{break;}
      const t=r.state;if(['death'].includes(t.scene)||t.stage>=2)break;assert.equal(t.build.path,path);assert.equal(talentOf(t).start,basic);assert.equal(guardOf(t).name,guard);
      // Health may grow from a visible source only: a level up, a skip, a camp, an item or an ability. Never a path change.
      if(t.player.maxHp!==before)assert.ok(r.events.length>0,'a health change always comes with an event');
      s=t;checked++;}
  }
  assert.ok(checked>=1000,'checked '+checked);
});

test('only 시체 돌격 brings the starting corpse',()=>{
  assert.equal(pick('necromancer',0).state.minions.length,1);
  for(const i of [1,2])assert.equal(pick('necromancer',i).state.minions.length,0);
});

test('the picked basic attack costs no sand and never waits; another path start taken as a skill waits a turn',()=>{
  for(const talent of Object.keys(TALENTS))for(const i of [0,1,2]){
    let s=pick(talent,i).state;while(s.scene!=='battle')s=step(s,{type:'choose',index:0}).state;
    const id=talentOf(s).start;assert.equal(sandCostFor(s,id),0,talent+' '+id);s.battle.hp=s.battle.maxHp=9999;
    s=step(s,{type:'battle',id}).state;assert.ok(!s.battle.cooldowns?.[id],talent+' '+id+' has no cooldown');assert.equal(actionAvailability(s,id),'',talent+' '+id);
  }
  let s=pick('mage',0).state;while(s.scene!=='battle')s=step(s,{type:'choose',index:0}).state;s.battle.hp=s.battle.maxHp=9999;
  learnSkill(s,'arcaneBolt');s=step(s,{type:'battle',id:'arcaneBolt'}).state;assert.ok(s.battle.cooldowns.arcaneBolt>=1);
});

test('a run that starts in part 2 picks too; a part 1 run carries its pick across',()=>{
  const two=newRun(5,'guardian',2,2);assert.equal(startShardOffers(two).length,3);
  const s=step(two,{type:'startShard',index:2}).state;assert.equal(s.build.path,'charge');assert.ok(validRun(s));
  const one=pick('guardian',1).state;one.stage=5;one.node=0;one.scene='story';assert.deepEqual(startShardOffers(one),[]);
});

test('a save from before the pick keeps its attack, defence and health with no prompt',()=>{
  // An old mid-run save: in its first fight, no path, the talent's own attack and health.
  const old=step(newRun(5,'mage'),{type:'choose',index:0}).state;old.player.maxHp-=PATH_HP[old.build.path];old.player.hp=Math.min(old.player.hp,old.player.maxHp);delete old.basicPick;delete old.build.path;delete old.build.basic;delete old.flags.lines;
  assert.ok(validRun(old));
  const m=normalizeRun(structuredClone(old));assert.deepEqual(startShardOffers(m),[]);assert.equal(talentOf(m).start,'fireball');
  assert.equal(guardOf(m).name,guardOf(old).name);assert.equal(m.player.maxHp,old.player.maxHp);assert.ok(validRun(m));
  const atStart=newRun(6,'alchemist');delete atStart.basicPick;assert.deepEqual(startShardOffers(normalizeRun(atStart)),[],'an old run at its first page is not prompted either');
  const forged=pick('mage',0).state;forged.build.basic='iceLance';assert.equal(validRun(forged),false,'a basic attack from another path is not a valid save');
  const odd=newRun(5,'mage');odd.basicPick=2;assert.equal(validRun(odd),false);
});
