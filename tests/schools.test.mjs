import test from 'node:test';
import assert from 'node:assert/strict';
import {newRun,step,intent,enemyStats,validRun} from '../src/engine.js';
import {ENEMIES,NORMAL_ENEMIES,SEASON_ROSTERS} from '../src/content.js';
import {SCHOOL_RULES} from '../src/schools.js';
import {learnSkill} from '../src/combat-skills.js';

function battle(enemyId,talent='mage'){
  let s=newRun(3014,talent);for(const a of [{type:'choose',index:0},{type:'continue'},{type:'choose',index:1},{type:'continue'}])s=step(s,a).state;
  s.battle.enemyId=enemyId;s.battle.hp=s.battle.maxHp=999;s.battle.priority=0;s.player.hp=s.player.maxHp=999;
  return s;
}
const at=(s,pick)=>{s.battle.index=enemyStats(s).pattern.findIndex(pick);assert.ok(s.battle.index>=0);s.battle.telegraphed=true;return s;};
const act=(s,id)=>step(s,{type:'battle',id});

test('every enemy fights in one of the five talent schools, and each season meets several of them',()=>{
  for(const [id,e] of Object.entries(ENEMIES))assert.ok(['mage','spellblade','guardian','necromancer','alchemist'].includes(e.school),id);
  for(const roster of Object.values(SEASON_ROSTERS))assert.ok(new Set(roster.map(id=>ENEMIES[id].school)).size>=4);
  assert.equal(new Set(NORMAL_ENEMIES.map(id=>ENEMIES[id].school)).size,5);
  let s=newRun(3014);for(const a of [{type:'choose',index:0},{type:'continue'}])s=step(s,a).state;assert.ok(validRun(s));
});

test('mage school: the third spell bursts and the prose warns of it',()=>{
  const s=at(battle('stormBeetle'),m=>!m.preparing&&!m.heavy);const plain=intent(s).damage;
  s.battle.eCharge=2;const burst=intent(s);assert.ok(burst.burst);assert.ok(burst.damage>=Math.floor(plain*SCHOOL_RULES.arcaneBurst)-1);assert.match(burst.tell,/마력/);
  const after=act(s,'guard').state;assert.equal(after.battle.eCharge,0);
});

test('spellblade school: switching blade and spell carries the momentum',()=>{
  const s=at(battle('briarHare'),m=>m.edge==='magic');const plain=intent(s).damage;
  s.battle.eLast='blade';const linked=intent(s);assert.ok(linked.linked);assert.ok(linked.damage>plain);
  assert.equal(act(s,'guard').state.battle.eLast,'magic');
});

test('guardian school: a thorny shell stings once per action while it holds',()=>{
  let s=at(battle('mossBoar'),m=>m.preparing);s=act(s,'guard').state;
  assert.ok(s.battle.enemyShield>0&&s.battle.eThorns>0);
  const hp=s.player.hp,r=act(s,'fireball');assert.ok(r.events.some(e=>e.thorns));assert.ok(r.state.player.hp<hp);
});

test('necromancer school: wisps join each attack, several hits scatter one, herbs clear the hex',()=>{
  let s=at(battle('petalMoth'),m=>m.raise);s=act(s,'guard').state;assert.equal(s.battle.eMinions,1);
  s=at(s,m=>m.hex&&!m.preparing);const r=act(s,'fireball');assert.ok(r.events.some(e=>e.minion));assert.ok(r.state.battle.hex>0);
  const t=structuredClone(r.state);learnSkill(t,'splitSpark');t.battle.telegraphed=false;assert.equal(act(t,'splitSpark').state.battle.eMinions,0);
  const herb=structuredClone(r.state);herb.player.potions=1;herb.battle.telegraphed=false;assert.equal(act(herb,'potion').state.battle.hex,0);
});

test('alchemist school: a device fires after each blow and the heavy blow detonates soaked reagents',()=>{
  let s=at(battle('brookToad'),m=>m.reagent);s=act(s,'fireball').state;assert.equal(s.battle.eReagent,1);
  s=at(s,m=>m.detonate);const soaked=intent(s).damage;const dry=structuredClone(s);dry.battle.eReagent=0;assert.ok(soaked>intent(dry).damage);
  s=act(s,'guard').state;assert.equal(s.battle.eReagent,0);
  s.battle.eDevices=1;s=at(s,m=>!m.preparing);const r=act(s,'guard');assert.ok(r.events.some(e=>e.device));
});

test('the final demon draws on all five schools across its two phases',()=>{
  const f=ENEMIES.final,moves=[...f.pattern,...f.phaseTwo];
  for(const key of ['arcane','thorns','raise','device','detonate'])assert.ok(moves.some(m=>m[key]),key);
  assert.ok(SCHOOL_RULES.minionCap===2);
});

import {BRANCHES,SIGILS} from '../src/branches.js';
import {REWARDS} from '../src/content.js';
import {rewardInfo} from '../src/skills.js';

test('stat items are retired: battle item rewards now offer sigils that change rules',()=>{
  for(const id of ['ember','heart','cinder','bark','well','dew'])assert.ok(REWARDS[id].retired);
  for(const id of Object.keys(SIGILS))assert.ok(REWARDS[id].sigil);
});

test('the first upgrade of a mage skill picks a branch, and the branch changes how it plays',()=>{
  let s=battle('thorn');s.battle.enemyShield=0;s.battle.telegraphed=false;
  assert.ok(rewardInfo(s,'skill:fireball').branches.length===3);
  s.scene='reward';s.battle=null;s.reward={offers:['skill:fireball','skill:comet'],kind:'skill',boss:false,rerolls:1};
  s=step(s,{type:'take',index:0,branch:'split'}).state;assert.equal(s.build.branch.fireball,'split');assert.ok(validRun(s));
  assert.equal(rewardInfo(s,'skill:fireball').branches,null);
  const t=battle('thorn');t.build.actives.fireball=2;t.build.branch={fireball:'split'};t.battle.telegraphed=false;
  const r=act(t,'fireball');assert.equal(r.events.filter(e=>e.type==='hit'&&e.target==='enemy'&&e.spell==='fireball').length,3);assert.ok(r.state.battle.burnTurns>0);
  const bad=structuredClone(s);bad.build.branch={fireball:'nope'};assert.equal(validRun(bad),false);
});

test('sigils change when an action is worth taking',()=>{
  const plain=battle('thorn');plain.battle.telegraphed=true;plain.rng=7;
  const sharp=structuredClone(plain);sharp.perks=['sigilForesight'];
  const dmg=r=>r.events.filter(e=>e.type==='hit'&&e.target==='enemy').reduce((n,e)=>n+e.amount,0);
  assert.ok(dmg(act(sharp,'fireball'))>dmg(act(plain,'fireball')));
  const shell=battle('thorn');shell.battle.enemyShield=30;shell.battle.telegraphed=false;const broke=structuredClone(shell);broke.perks=['sigilBreaker'];
  assert.ok(act(broke,'fireball').state.battle.enemyShield<act(shell,'fireball').state.battle.enemyShield);
});
