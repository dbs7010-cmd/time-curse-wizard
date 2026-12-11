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
import {rewardInfo,skillOffers,SKILLS,SKILL_USES} from '../src/skills.js';

test('stat items are retired: battle item rewards now offer sigils that change rules',()=>{
  for(const id of ['ember','heart','cinder','bark','well','dew'])assert.ok(REWARDS[id].retired);
  for(const id of Object.keys(SIGILS))assert.ok(REWARDS[id].sigil);
});

test('each branch is its own reward, drawn with the parent icon, and once taken only that branch returns',()=>{
  let s=battle('thorn');s.battle.enemyShield=0;s.battle.telegraphed=false;
  assert.deepEqual(skillOffers(s,'fireball'),['skill:fireball:split','skill:fireball:stoke','skill:fireball:seed']);
  const card=rewardInfo(s,'skill:fireball:split');assert.equal(card.title,'갈래불');assert.equal(card.icon,SKILLS.fireball.icon);assert.equal(card.family,'파이어볼');
  assert.equal(rewardInfo(s,'skill:fireball:nope'),null);
  s.scene='reward';s.battle=null;s.reward={offers:['skill:fireball:split','skill:comet:pierce'],kind:'skill',boss:false,rerolls:1};
  s=step(s,{type:'take',index:0}).state;assert.equal(s.build.branch.fireball,'split');assert.equal(s.build.actives.fireball,2);assert.ok(validRun(s));
  assert.deepEqual(skillOffers(s,'fireball'),['skill:fireball:split']);assert.equal(rewardInfo(s,'skill:fireball:stoke'),null);
  // A new skill can arrive already in its branch form.
  const fresh=battle('thorn');fresh.scene='reward';fresh.battle=null;fresh.reward={offers:['skill:comet:shower','skill:splitSpark:chain'],kind:'skill',boss:false,rerolls:1};
  const taken=step(fresh,{type:'take',index:0}).state;assert.equal(taken.build.actives.comet,1);assert.equal(taken.build.branch.comet,'shower');
  const t=battle('thorn');t.build.actives.fireball=2;t.build.branch={fireball:'split'};t.battle.telegraphed=false;
  const r=act(t,'fireball');assert.equal(r.events.filter(e=>e.type==='hit'&&e.target==='enemy'&&e.spell==='fireball').length,3);assert.ok(r.state.battle.burnTurns>0);
  const bad=structuredClone(s);bad.build.branch={fireball:'nope'};assert.equal(validRun(bad),false);
});

test('every talent active skill has three branches; common skills have none',()=>{
  for(const [id,data] of Object.entries(SKILLS)){
    const talentActive=data.type==='active'&&data.talent!=='common'&&!data.retired;
    assert.equal(Boolean(BRANCHES[id]),talentActive,id);
    if(talentActive){assert.equal(Object.keys(BRANCHES[id]).length,3,id);for(const b of Object.values(BRANCHES[id]))assert.ok(b.name&&b.text&&b.text.length<=24,id);}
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

test('spellblade branches: more cuts, magic cuts, cuts through shells, twin runes, a parrying stance',()=>{
  assert.equal(enemyHits(act(branched('spellblade','arcslash','triple'),'arcslash'),'arcslash'),3);
  const flip=act(branched('spellblade','arcslash','flip'),'arcslash').state;assert.equal(flip.battle.lastKind,'magic');
  const shell=branched('spellblade','arcslash','sever');shell.battle.enemyShield=40;assert.equal(act(shell,'arcslash').state.battle.enemyShield,40);
  let twin=branched('spellblade','runeEdge','twinRune');twin=act(twin,'runeEdge').state;twin.battle.telegraphed=false;twin=act(twin,'arcslash').state;assert.ok(twin.battle.runeBonus);
  assert.equal(enemyHits(act(branched('spellblade','flurry','gale'),'flurry'),'flurry'),5);
  const step1=act(branched('spellblade','flurry','windStep'),'flurry').state;assert.ok(step1.battle.evade>=0);
  assert.ok(dealt(act(branched('spellblade','riposte','lunge'),'riposte'))>dealt(act(plainOf('spellblade','riposte'),'riposte')));
});

test('guardian branches never add stacking shield to the unlimited bash',()=>{
  const heavy=branched('guardian','shieldbash','heavyBash');heavy.battle.shield=0;const r=act(heavy,'shieldbash');assert.equal(r.state.battle.shield,0);
  let st=branched('guardian','shieldbash','stagger');let stunned=0;for(let i=0;i<4;i++){st.battle.telegraphed=false;const res=act(st,'shieldbash');if(res.events.some(e=>e.type==='stun'))stunned++;st=res.state;}
  assert.equal(stunned,1);
  const full=branched('guardian','returnStrike','fullRelease');full.battle.shield=40;assert.equal(act(full,'returnStrike').state.battle.shield,0);
  const keep=branched('guardian','returnStrike','keepWave');keep.battle.shield=40;assert.equal(act(keep,'returnStrike').state.battle.shield,40);
  const sap=branched('guardian','bulwark','sapWall');sap.player.hp=500;assert.ok(act(sap,'bulwark').state.player.hp>500);
});

test('necromancer branches: deeper curses, blood shields, a pack of wisps, corpses that wake at once',()=>{
  assert.equal(act(branched('necromancer','wither','deepKnot'),'wither').state.battle.curse,2);
  const shield=branched('necromancer','drainThread','bloodShield');shield.player.hp=100;const r=act(shield,'drainThread').state;assert.ok(r.battle.shield>0);assert.equal(r.player.hp,100);
  assert.equal(act(branched('necromancer','boneWisp','pack'),'boneWisp').state.battle.summons,2);
  const free=branched('necromancer','bloodPact','noCost');const hp=free.player.hp;assert.ok(!act(free,'bloodPact').events.some(e=>e.cost));assert.equal(free.player.hp,hp);
  assert.equal(act(branched('necromancer','rot','longRot'),'rot').state.battle.weaken>=3,true);
  const wake=branched('necromancer','graveCall','wake');wake.minions=[{id:'thorn',name:'가시',level:1,maxHp:20,hp:20,attack:4}];assert.ok(act(wake,'graveCall').events.some(e=>e.spell==='corpse'));
});

test('alchemist branches: both reagents at once, twin nests, clusters by charge, an instant volley',()=>{
  const dip=act(branched('alchemist','sparkcoil','dualDip'),'sparkcoil').state;assert.ok(dip.battle.reagentA&&dip.battle.reagentB);
  assert.equal(act(branched('alchemist','deployTurret','twinNest'),'deployTurret').state.battle.devices,3);
  const cl=branched('alchemist','detonate','cluster');cl.battle.charges=3;assert.equal(enemyHits(act(cl,'detonate'),'detonate'),3);
  const relay=branched('alchemist','detonate','relay');relay.battle.charges=3;relay.battle.devices=0;assert.equal(act(relay,'detonate').state.battle.charges,1);
  const now=branched('alchemist','overclock','instant');assert.ok(act(now,'overclock').events.some(e=>e.spell==='device'));
  const venom=act(branched('alchemist','emberVial','venom'),'emberVial').state;assert.ok(venom.battle.toxin>=6&&!venom.battle.burn);
});

test('sigils change when an action is worth taking',()=>{
  const plain=battle('thorn');plain.battle.telegraphed=true;plain.rng=7;
  const sharp=structuredClone(plain);sharp.perks=['sigilForesight'];
  const dmg=r=>r.events.filter(e=>e.type==='hit'&&e.target==='enemy').reduce((n,e)=>n+e.amount,0);
  assert.ok(dmg(act(sharp,'fireball'))>dmg(act(plain,'fireball')));
  const shell=battle('thorn');shell.battle.enemyShield=30;shell.battle.telegraphed=false;const broke=structuredClone(shell);broke.perks=['sigilBreaker'];
  assert.ok(act(broke,'fireball').state.battle.enemyShield<act(shell,'fireball').state.battle.enemyShield);
});
