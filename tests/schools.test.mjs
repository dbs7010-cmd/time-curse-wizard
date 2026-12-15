import test from 'node:test';
import assert from 'node:assert/strict';
import {newRun,step,intent,enemyStats,validRun} from '../src/engine.js';
import {ENEMIES,NORMAL_ENEMIES,SEASON_ROSTERS} from '../src/content.js';
import {SCHOOL_RULES} from '../src/schools.js';
import {learnSkill} from '../src/combat-skills.js';

function battle(enemyId,talent='mage'){
  let s=newRun(3014,talent);for(const a of [{type:'choose',index:0}])s=step(s,a).state;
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
import {rewardInfo,skillOffers,SKILLS,SKILL_USES} from '../src/skills.js';

test('stat items are retired: battle item rewards now offer sigils that change rules',()=>{
  for(const id of ['ember','heart','cinder','bark','well','dew'])assert.ok(REWARDS[id].retired);
  for(const id of Object.keys(SIGILS))assert.ok(REWARDS[id].sigil);
});

test('branches kept for old saves have three forms; common skills have none',()=>{
  for(const [id,data] of Object.entries(SKILLS)){
    const talentActive=data.type==='active'&&data.talent!=='common'&&!data.retired;
    if(!talentActive)assert.ok(!BRANCHES[id]||data.retired,id);
    if(BRANCHES[id]){assert.equal(Object.keys(BRANCHES[id]).length,3,id);for(const b of Object.values(BRANCHES[id]))assert.ok(b.name&&b.text&&b.text.length<=24,id);}
  }
  assert.ok(Object.keys(BRANCHES).length>=24);
});

// Helpers for branch behaviour: a talent fight with a sturdy enemy and the skill at Lv.2 in a branch.
function branched(talent,id,key,enemy='thorn'){
  const s=battle(enemy,talent);s.build.actives[id]=2;if(SKILL_USES[id])s.build.uses[id]=9;s.build.branch={[id]:key};s.battle.telegraphed=false;s.battle.cooldowns={};s.rng=11;return s;
}
const plainOf=(talent,id)=>{const s=battle('thorn',talent);s.build.actives[id]=2;if(SKILL_USES[id])s.build.uses[id]=9;s.battle.telegraphed=false;s.battle.cooldowns={};s.rng=11;return s;};
const dealt=r=>r.events.filter(e=>e.type==='hit'&&e.target==='enemy').reduce((n,e)=>n+e.amount,0);
const enemyHits=(r,id)=>r.events.filter(e=>e.type==='hit'&&e.target==='enemy'&&e.spell===id).length;

