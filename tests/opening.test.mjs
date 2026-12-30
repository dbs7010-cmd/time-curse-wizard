import test from 'node:test';import assert from 'node:assert/strict';
import {newRun,step,intent,validRun,normalizeRun,enemyStats,refreshOdds,TELL_RULES} from '../src/engine.js';
import {DIFFICULTIES,GROWTH_SPRING,gradeOdds} from '../src/content.js';import {TELEMETRY} from '../src/telemetry.js';
import {choosePolicy} from './policy.mjs';
const until=(s,ok)=>{for(let n=0;n<4000&&!ok(s);n++)s=step(s,s.battle?.fallen?{type:'revive'}:choosePolicy(s)).state;return s;};
const fight=(talent='mage',difficulty=3,pick)=>{for(let seed=1;seed<60;seed++){let s=until(newRun(seed*37,talent,difficulty,1),x=>x.scene==='battle'||x.scene==='death');for(let n=0;n<12&&s.scene==='battle';n++){const m=intent(s);if(s.battle.telegraphed&&pick(m,s))return s;s=step(s,{type:'battle',id:'guard'}).state;}}throw new Error('no such move');};

test('guarding a big blow opens the enemy for one turn, and the next attack lands harder',()=>{
  const s=fight('mage',3,m=>m.heavy),open=step(s,{type:'battle',id:'guard'});
  assert.equal(open.state.battle.opening,1);assert.ok(open.events.some(e=>e.type==='opening'));assert.ok(validRun(open.state));
  const deal=x=>step(x,{type:'battle',id:'fireball'}).events.filter(e=>e.type==='hit'&&e.target==='enemy'&&!e.label).reduce((n,e)=>n+e.amount+(e.absorbed||0),0);
  const shut=structuredClone(open.state);shut.battle.opening=0;shut.battle.hp=open.state.battle.hp=open.state.battle.maxHp;
  assert.ok(deal(open.state)>deal(shut));
  assert.equal(step(open.state,{type:'battle',id:'fireball'}).state.battle?.opening||0,0);
});
test('taking the big blow unguarded opens nothing',()=>{
  const s=fight('mage',3,m=>m.heavy),r=step(s,{type:'battle',id:'fireball'});assert.ok(!r.state.battle?.opening);
});
test('breaking a wind-up opens the enemy and drops the gathered blow',()=>{
  const s=fight('spellblade',3,(m,x)=>m.preparing&&!x.battle.enemyShield);s.battle.hp=s.battle.maxHp;
  const r=step(s,{type:'battle',id:'arcslash'}).state;assert.equal(r.battle.opening,1);assert.ok(!r.battle.charged);
});
test('어려움 adds no health over v8 and leaves 보통 its own health',()=>{
  assert.equal(DIFFICULTIES[3].growth.hp,1.12);assert.equal(DIFFICULTIES[2].growth.hp,undefined);assert.ok(TELL_RULES.opening>1);
});
test('a first fight saved under balance v8 keeps its health share',()=>{
  const s=until(newRun(11,'mage',2,1),x=>x.scene==='battle');assert.equal(s.stage+':'+s.node,'0:1');
  const now=s.battle.maxHp,old=structuredClone(s);old.balanceVersion=8;old.battle.maxHp=Math.round(now*.68/GROWTH_SPRING.mage[1][0]);old.battle.hp=Math.round(old.battle.maxHp/2);
  const back=normalizeRun(old);assert.equal(back.battle.maxHp,enemyStats(s).maxHp);assert.ok(Math.abs(back.battle.hp/now-.5)<.03);assert.ok(validRun(back));
});
test('the odds shown for a refresh are those of the draw itself, and asking changes nothing',()=>{
  const s=until(newRun(5,'mage',2,1),x=>x.scene==='reward'&&x.stage===1&&x.reward.kind==='skill'),before=JSON.stringify(s),odds=refreshOdds(s,{gems:true,draws:600});
  assert.equal(JSON.stringify(s),before);assert.deepEqual(odds.grades,gradeOdds((s.reward.refreshes||0)+1+(s.reward.elite?1:0)));
  const chance=new Map(odds.cards.map(c=>[c.id,c.chance])),seen={};let cards=0;
  for(let i=1;i<=300;i++){const r=step({...structuredClone(s),rng:i*7919},{type:'reroll',gems:true}).state;for(const id of r.reward.offers){seen[id]=(seen[id]||0)+1;cards++;}}
  for(const [id,n] of Object.entries(seen))assert.ok(Math.abs(n/300-(chance.get(id)||0))<.13,id+' '+n/300+' vs '+chance.get(id));
  assert.equal(cards,900);
});
test('late rewards of a growth run show three different cards, not the same filler',()=>{
  for(const talent of ['mage','spellblade'])for(let seed=1;seed<8;seed++){let s=newRun(seed*101,talent,1,1);for(let n=0;n<3000&&!['death','threshold','finale'].includes(s.scene);n++){if(s.scene==='reward'&&s.reward.kind==='skill'&&s.stage===2)assert.ok(new Set(s.reward.offers).size>=3&&!s.reward.offers.includes('ember'),s.reward.offers.join());s=step(s,s.battle?.fallen?{type:'giveUp'}:choosePolicy(s)).state;}}
});
test('the test-only copy button is off in a release candidate',()=>assert.equal(TELEMETRY.qaExport,false));
