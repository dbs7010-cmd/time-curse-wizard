// 2026-12-30 (엉성이님 06:53: 기본공격이 랜덤으로 매판마다 나오는거고 방어도 랜덤으로 나와서 조합하는 재미가있는건데 왜 강제하냐):
// a run opens with three random basic-attack cards, then three random defence cards. At Lv3 (or by spring's 9th square)
// the derive offers the attack in hand beside two others, and the derived attack climbs Lv1~5. A pick sets only what it
// names: no path is locked, health never changes, later cards never move the attack or the defence.
import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun as engineRun, step, startShardOffers, validRun, normalizeRun, DERIVE_BY_NODE } from '../src/engine.js';
// 2026-12-30 (민건님 17:52): new runs are growth runs; these tests cover the v2 start picks a v2 save still has.
const newRun=(seed,talent,difficulty,part,opts={})=>engineRun(seed,talent,difficulty,part,{growth:false,...opts});
import { TALENTS, PATHS, TALENT_GUARDS, talentOf, guardOf, levelCap, basicOffset, basicPool, guardPool, BASIC_FIRST_MAX, BASIC_DERIVED_MAX, isFree } from '../src/skills.js';
import { learnSkill } from '../src/combat-skills.js';
import { choosePolicy } from './policy.mjs';

const pickAt=(s,id)=>{const at=startShardOffers(s).indexOf(id);assert.ok(at>=0,id+' offered');return step(s,{type:'startShard',index:at}).state;};

test('start: three basic-attack cards, at least two of the talent\'s own, drawn anew for each run',()=>{
  for(const talent of Object.keys(TALENTS)){
    const seen=new Set(),{own,shared}=basicPool(talent);
    for(let seed=1;seed<=40;seed++){const cards=startShardOffers(newRun(seed,talent)).map(id=>id.slice(6));
      assert.equal(cards.length,3);assert.equal(new Set(cards).size,3);assert.ok(cards.filter(id=>own.includes(id)).length>=2,talent+' own');assert.ok(cards.every(id=>own.includes(id)||shared.includes(id)));cards.forEach(id=>seen.add(id));
      assert.deepEqual(startShardOffers(newRun(seed,talent)),startShardOffers(newRun(seed,talent)),'looking twice shows the same cards');}
    assert.ok(seen.size>own.length,talent+': shared attacks show up too');
    for(const id of own)assert.ok(seen.has(id),talent+' '+id);
  }
});

test('a basic-attack pick sets only the attack; health, path and defence stay; the defence pick follows',()=>{
  for(const talent of Object.keys(TALENTS)){
    const s=newRun(9,talent),hp=s.player.maxHp;
    for(const id of startShardOffers(s)){const t=step(s,{type:'startShard',index:startShardOffers(s).indexOf(id)}).state,key=id.slice(6);
      assert.equal(talentOf(t).start,key);assert.equal(t.build.actives[key],1);assert.equal(Object.keys(t.build.actives).length,1);assert.equal(t.player.maxHp,hp);assert.equal(t.build.path,undefined);assert.ok(isFree(t));
      assert.equal(guardOf(t).kind,TALENT_GUARDS[talent].kind,'no defence change from an attack');
      const guards=startShardOffers(t);assert.equal(guards.length,3);assert.ok(guards.every(g=>g.startsWith('guardKind:')));
      const g=step(t,{type:'startShard',index:1}).state;assert.equal(guardOf(g).kind,guards[1].slice(10));assert.equal(talentOf(g).start,key);assert.equal(g.player.maxHp,hp);assert.deepEqual(startShardOffers(g),[]);assert.ok(validRun(g));}
  }
});

test('defence cards: own and shared, and a corpse, wisp or device defence only with corpses, wisps or devices',()=>{
  for(const talent of Object.keys(TALENTS))for(let seed=1;seed<=30;seed++){
    for(const id of startShardOffers(newRun(seed,talent))){const t=pickAt(newRun(seed,talent),id),cards=startShardOffers(t).map(g=>g.slice(10)),{own,shared}=guardPool(talent);
      assert.ok(cards.every(k=>own.includes(k)||shared.includes(k)));
      if(cards.includes('boneWall'))assert.equal(talentOf(t).start,'boneCharge');if(cards.includes('wispGuard'))assert.equal(talentOf(t).start,'wispCall');if(cards.includes('deviceWall'))assert.equal(talent,'alchemist');}
  }
});

test('the first attack climbs to Lv3; then the derive offers it beside two others, and by spring square 9 at any level',()=>{
  for(const talent of Object.keys(TALENTS)){
    let s=newRun(5,talent,2,1,{basic:TALENTS[talent].start,guard:TALENTS[talent]&&TALENT_GUARDS[talent].kind});const first=TALENTS[talent].start;
    assert.deepEqual(startShardOffers(s),[]);assert.equal(levelCap(s,first),BASIC_FIRST_MAX);learnSkill(s,first);learnSkill(s,first);assert.throws(()=>learnSkill(s,first),/최대/);
    const cards=startShardOffers(s);assert.equal(cards.length,3);assert.ok(cards.includes('derive:'+first),'the attack in hand');assert.ok(cards.every(id=>id.startsWith('derive:')));
    const early=newRun(6,talent,2,1,{basic:first,guard:TALENT_GUARDS[talent].kind});early.node=DERIVE_BY_NODE;assert.equal(startShardOffers(early).length,3,'by square 9');
    const part2=newRun(6,talent,2,2,{basic:first,guard:TALENT_GUARDS[talent].kind});assert.equal(startShardOffers(part2).length,3,'part 2 opens it at once');
  }
});

test('the derive keeps or swaps the attack: Lv1 hitting like Lv3, up to Lv5; health and defence stay; it comes once',()=>{
  for(const talent of Object.keys(TALENTS)){
    const s=newRun(5,talent,2,1,{basic:TALENTS[talent].start,guard:TALENT_GUARDS[talent].kind});s.build.actives[TALENTS[talent].start]=3;const hp=s.player.maxHp,guard=guardOf(s).kind;
    for(const id of startShardOffers(s)){const key=id.slice(7),t=step(s,{type:'startShard',index:startShardOffers(s).indexOf(id)}).state;
      assert.equal(talentOf(t).start,key);assert.equal(t.build.actives[key],1);assert.equal(basicOffset(t,key),2);assert.equal(levelCap(t,key),BASIC_DERIVED_MAX);
      assert.equal(t.player.maxHp,hp);assert.equal(guardOf(t).kind,guard);assert.ok(t.build.derived);assert.deepEqual(startShardOffers(t),[]);assert.ok(validRun(t));
      learnSkill(t,key);learnSkill(t,key);learnSkill(t,key);learnSkill(t,key);assert.equal(t.build.actives[key],5);assert.throws(()=>learnSkill(t,key),/최대/);}
  }
});

test('no refresh; an old script that skips the pick pages keeps the talent\'s own first attack and defence',()=>{
  const s=newRun(5,'spellblade');assert.throws(()=>step(s,{type:'rerollShard'}),/새로고침/);
  const own=Array.from({length:40},(_,i)=>newRun(i+1,'spellblade')).find(r=>startShardOffers(r).includes('basic:arcslash'));
  const skipped=step(own,{type:'choose',index:0}).state;assert.equal(talentOf(skipped).start,'arcslash');assert.ok(skipped.build.basicSet);assert.ok(skipped.build.guardKind);assert.ok(validRun(skipped));
});

test('played runs: every talent derives before the spring guardian, and nothing changes the attack or defence on its own',()=>{
  for(const talent of Object.keys(TALENTS))for(let seed=1;seed<=4;seed++){
    let s=newRun(seed,talent,2),attack=null,guard=null,derivedAt=null;
    for(let n=0;n<500;n++){
      if(s.scene==='battle'&&s.node===9&&s.stage===0){assert.ok(s.build.derived,talent+' '+seed+' derived before the guardian');break;}
      const before=structuredClone(s);let r;try{r=step(s,choosePolicy(s,0,{revive:true}));}catch{break;}const t=r.state;if(t.scene==='death'||t.stage>=1)break;
      if(t.build.derived&&!before.build.derived){derivedAt=n;attack=talentOf(t).start;guard=guardOf(t).kind;}
      else if(derivedAt!==null&&!r.events?.some(e=>e.guard)){assert.equal(talentOf(t).start,attack);assert.equal(guardOf(t).kind,guard);}
      s=t;
    }
  }
});

test('a save from before the free picks (a v2 path) keeps its path, attack, defence and health with no prompt',()=>{
  const s=newRun(5,'mage',2,1,{basic:'iceLance'});s.build.path='frost';delete s.build.basicSet;delete s.build.guardKind;s.build.actives={iceLance:2};s.player.maxHp+=100;
  const n=normalizeRun(structuredClone(s));assert.ok(validRun(n));assert.deepEqual(startShardOffers(n),[]);assert.equal(guardOf(n).kind,PATHS.mage.frost.guard.kind);assert.equal(n.player.maxHp,s.player.maxHp);
  const legacy=newRun(5,'mage');delete legacy.basicPick;delete legacy.build.basicSet;assert.deepEqual(startShardOffers(legacy),[]);
});
