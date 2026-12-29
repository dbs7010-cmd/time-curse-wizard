import test from 'node:test';
import assert from 'node:assert/strict';
import { ENEMIES } from '../src/content.js';
import { step, intent, enemyStats, chapter } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import { runRecap } from '../src/recap.js';
import { fallMemory, marksMove, clearsMemory } from '../src/lastfall.js';

// 2026-12-29 (HQ 06:36): each guardian's second act has one habit of its own that asks for a different answer.
function act2(id,moveName,seed=41,talent='mage'){
  let s=newRun(seed,talent);s=step(s,{type:'choose',index:0}).state;
  s.node=chapter(s).nodes.length-1;s.battle.enemyId=id;s.battle.maxHp=enemyStats(s).maxHp;s.battle.hp=Math.floor(s.battle.maxHp*.4);
  s.player.hp=s.player.maxHp=999;s.supplies.guard=9;
  s.battle.index=ENEMIES[id].phaseTwo.findIndex(m=>m.name===moveName);s.battle.telegraphed=true;s.battle.enemyShield=0;
  assert.equal(intent(s).name,moveName);return s;
}
test('every guardian\'s second act has a habit with its own tag',()=>{
  for(const id of ['spring','summer','autumn','winter'])assert.ok(ENEMIES[id].phaseTwo.some(m=>m.tag),id);
});
test('봄 · an unbroken bloom heals the guardian, never back over the half line',()=>{
  const s=act2('spring','꽃이 만개한다'),before=s.battle.hp,next=step(s,{type:'battle',id:'guard'}).state;
  assert.ok(next.battle.hp>before,'bloom did not heal');assert.ok(next.battle.hp<=Math.floor(next.battle.maxHp*.5));
});
test('여름 · a glare taken unguarded halves the next attack; guarding it does not',()=>{
  const hit=step(act2('summer','눈부신 정오'),{type:'battle',id:'fireball'}).state;assert.equal(hit.battle.dazzled,1);
  const blocked=step(act2('summer','눈부신 정오'),{type:'battle',id:'guard'}).state;assert.ok(!blocked.battle.dazzled);
});
test('겨울 · guarding the ice mirror thickens its armour',()=>{
  // 마력 장막 can dodge the blow outright, so look across seeds: whenever the guarded blow lands, the shield grows.
  let fed=0;for(let seed=41;seed<56;seed++){const g=step(act2('winter','얼음 거울',seed),{type:'battle',id:'guard'}).state;if(g.battle.enemyShield>0)fed++;
    assert.equal(step(act2('winter','얼음 거울',seed),{type:'battle',id:'fireball'}).state.battle.enemyShield,0);}
  assert.ok(fed>0,'guard should feed the shield');
});

// 2026-12-29 (HQ 07:26): a second answer for each habit, so one-shot and shield builds are not locked out.
test('봄 · one heavy blow also knocks the bloom off',()=>{
  const s=act2('spring','꽃이 만개한다');s.battle.maxHp=120;s.battle.hp=50;
  const next=step(s,{type:'battle',id:'fireball'}).state;
  assert.ok(next.battle.log.some(l=>l.includes('꽃잎이 떨어졌다')),next.battle.log.slice(-3).join(' / '));
  assert.ok(!next.battle.log.some(l=>l.includes('만개했다')));
});
test('봄 · a burning guardian blooms for half',()=>{
  const plain=step(act2('spring','꽃이 만개한다'),{type:'battle',id:'guard'}).state,burnt=act2('spring','꽃이 만개한다');burnt.battle.burn=3;burnt.battle.burnTurns=3;
  const before=burnt.battle.hp,after=step(burnt,{type:'battle',id:'guard'}).state;
  assert.ok(after.battle.log.some(l=>l.includes('시든 꽃')));assert.ok(after.battle.hp-before<plain.battle.hp-Math.floor(plain.battle.maxHp*.4)+1);
});
test('여름 · the glare lasts one turn: a guard turn waits it out',()=>{
  const hit=step(act2('summer','눈부신 정오'),{type:'battle',id:'fireball'}).state;assert.equal(hit.battle.dazzled,1);
  const waited=step(hit,{type:'battle',id:'guard'}).state;assert.ok(!waited.battle.dazzled);
});
test('겨울 · a guard that strikes back shatters the mirror instead of feeding it',()=>{
  let broke=0;for(let seed=41;seed<56;seed++){const g=step(act2('winter','얼음 거울',seed,'guardian'),{type:'battle',id:'guard'}).state;if(g.battle.log.some(l=>l.includes('거울이 깨졌다')))broke++;}
  assert.ok(broke>0,'guardian riposte should shatter the mirror');
});

test('a fall to a second-act habit names that move and its answer on the recap',()=>{
  const s=act2('summer','눈부신 정오');const r=runRecap(s,[]);
  assert.equal(r.hint.move,'눈부신 정오');assert.ok(r.hint.act2);assert.match(r.hint.answer,/^막기 · /);
});

test('a fall to a burn names the burn and how to avoid it',()=>{
  const s=act2('summer','날개를 접는다');s.player.hp=3;s.battle.poison=4;s.battle.poisonKind='ember';
  const r=runRecap(s,[]);assert.equal(r.hint.move,'화상');assert.equal(r.hint.fact,'화상 피해로 쓰러짐');assert.match(r.hint.answer,/약초로 해독/);
});

test('a blow that alone is enough is the cause, even with a burn on',()=>{
  const s=act2('summer','눈부신 정오');s.player.hp=3;s.battle.poison=4;s.battle.poisonKind='ember';
  assert.equal(runRecap(s,[]).hint.move,'눈부신 정오');
});

test('after a fall, the recap names the blow that felled the hero, not the next move',()=>{
  let s=act2('summer','눈부신 정오');s.player.hp=2;
  s=step(s,{type:'battle',id:'fireball'}).state;assert.ok(s.battle.fallen);
  const r=runRecap(s,[]);assert.equal(r.hint.move,'눈부신 정오');assert.ok(r.hint.act2);
});

// 2026-12-29 (HQ 10:26): the last fall is kept only when the battle recorded its cause.
test('last fall · a blow is kept by name and marks only that move from that foe',()=>{
  let s=act2('summer','눈부신 정오');s.player.hp=2;s=step(s,{type:'battle',id:'fireball'}).state;
  const m=fallMemory(s);assert.deepEqual(m,{enemyId:'summer',move:'눈부신 정오'});
  assert.ok(marksMove(m,'summer',{name:'눈부신 정오'}));assert.ok(!marksMove(m,'summer',{name:'쏟아지는 금빛'}));assert.ok(!marksMove(m,'winter',{name:'눈부신 정오'}));
});
test('last fall · a burn tick is kept as 화상 and marks the foe\'s burning moves',()=>{
  let s=act2('summer','날개를 접는다');s.player.hp=3;s.battle.poison=5;s.battle.poisonKind='ember';s=step(s,{type:'battle',id:'guard'}).state;
  const m=fallMemory(s);assert.deepEqual(m,{enemyId:'summer',status:'ember'});
  const burning=[...ENEMIES.summer.pattern,...ENEMIES.summer.phaseTwo].filter(x=>marksMove(m,'summer',x)).map(x=>x.name);
  assert.ok(burning.length>0&&burning.every(n=>[...ENEMIES.summer.pattern,...ENEMIES.summer.phaseTwo].find(x=>x.name===n).ember));
});
test('last fall · no recorded cause, nothing kept',()=>{
  const s=act2('summer','눈부신 정오');s.battle.fallen=true;assert.equal(fallMemory(s),null);
});
test('last fall · beating that foe clears it, losing or another foe does not',()=>{
  const m={enemyId:'summer',move:'눈부신 정오'},prev={battle:{enemyId:'summer'}};
  assert.ok(clearsMemory(m,prev,{scene:'reward'}));assert.ok(!clearsMemory(m,prev,{scene:'death'}));assert.ok(!clearsMemory(m,{battle:{enemyId:'winter'}},{scene:'reward'}));
});

test('last fall · a final fall with no revives left still reports its cause in the events',()=>{
  let s=act2('summer','눈부신 정오');s.player.hp=2;s.revives=9;const r=step(s,{type:'battle',id:'fireball'});
  assert.equal(r.state.scene,'death');const f=r.events.find(e=>e.type==='felled');assert.equal(f?.move,'눈부신 정오');
});

// 2026-12-29 (HQ 16:14): a final fall to a tick after guarding the glare names the tick on both screens.
test('final fall · a burn after guarding the glare: recap and memory both say 화상',()=>{
  let s=act2('summer','눈부신 정오');s.player.hp=3;s.revives=9;s.battle.poison=6;s.battle.poisonKind='ember';
  const r=step(s,{type:'battle',id:'guard'});assert.equal(r.state.scene,'death');
  const fe=r.events.find(e=>e.type==='felled');assert.equal(fe?.kind,'ember');
  const {type,...f}=fe;const recap=runRecap(s,[],{known:true,felled:f});assert.equal(recap.hint.move,'화상');
  assert.deepEqual(fallMemory({battle:{enemyId:'summer',felled:f}}),{enemyId:'summer',status:'ember'});
});
test('final fall · a curse tick is named 저주, and no cause is said as no cause',()=>{
  const s=act2('summer','눈부신 정오');assert.equal(runRecap(s,[],{known:true,felled:{kind:'hex'}}).hint.move,'저주');
  assert.ok(runRecap(s,[],{known:true,felled:null}).hint.unknown);
});

test('a fall to a lingering status says the fact and the herb/guard counter, never a bare 막기',()=>{
  const s=act2('summer','눈부신 정오');
  for(const [kind,w] of [['ember','화상'],['poison','독'],['hex','저주']]){
    const r=runRecap(s,[],{known:true,felled:{kind}});
    assert.equal(r.hint.fact,w+' 피해로 쓰러짐');assert.match(r.hint.answer,/^약초로 해독/);assert.doesNotMatch(r.hint.answer,/이 안 남음/);
  }
});

test('felled through a guard: the recap says so and does not tell the player to guard',()=>{
  const r=runRecap(act2('summer','눈부신 정오'),[],{known:true,felled:{kind:'blow',move:'눈부신 정오',guarded:true}});
  assert.equal(r.hint.fact,'눈부신 정오 · 막고도 쓰러짐');assert.equal(r.hint.answer,'');
});
