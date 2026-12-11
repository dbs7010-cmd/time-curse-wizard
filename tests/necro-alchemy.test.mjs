import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun, step, validRun } from '../src/engine.js';
import { ENEMIES } from '../src/content.js';
import { TALENT_RULES } from '../src/combat-skills.js';
import { SKILLS, skillPool } from '../src/skills.js';

const normal=Object.keys(ENEMIES).find(id=>!ENEMIES[id].boss),boss=Object.keys(ENEMIES).find(id=>ENEMIES[id].boss);
function battle(talent,patch={}){
  let s=newRun(77,talent);while(s.scene!=='battle')s=step(s,s.scene==='story'?{type:'choose',index:0}:{type:'continue'}).state;
  Object.assign(s.battle,patch);return s;
}
test('a necromancer raises a fallen normal enemy as a corpse, at most two',()=>{
  let s=battle('necromancer');s.battle.hp=1;s=step(s,{type:'battle',id:'wither'}).state;assert.equal(s.scene,'reward');assert.ok(s.reward.corpse);assert.ok(validRun(s));
  s=step(s,{type:'raise'}).state;assert.equal(s.minions.length,1);assert.equal(s.reward.corpse,null);assert.ok(validRun(s));
  s.reward.corpse=normal;s=step(s,{type:'raise'}).state;assert.equal(s.minions.length,2);
  s.reward.corpse=normal;assert.throws(()=>step(s,{type:'raise'}),/보낼 시체/);
  s.minions[0].level=4;const r=step(s,{type:'raise',replace:0}).state;assert.equal(r.minions.length,2);assert.equal(r.minions[1].level,1);assert.equal(r.minions[0].level,1);
});
test('bosses cannot rise and other talents cannot raise',()=>{
  let n=battle('necromancer');n.battle.hp=1;n=step(n,{type:'battle',id:'wither'}).state;n.reward.corpse=boss;assert.equal(validRun(n),false);
  let m=battle('mage');m.battle.hp=1;m=step(m,{type:'battle',id:'fireball'}).state;assert.equal(m.reward.corpse,undefined);m.reward.corpse=normal;assert.throws(()=>step(m,{type:'raise'}));
});
test('a corpse takes part of each blow, strikes each turn, and is lost for good when it falls',()=>{
  let s=battle('necromancer');s.minions=[{id:normal,name:'시험',level:1,maxHp:1,hp:1,attack:3}];s.battle.hp=999;s.battle.maxHp=999;s.battle.index=0;
  const r=step(s,{type:'battle',id:'wither'});
  assert.ok(r.events.some(e=>e.type==='hit'&&e.spell==='corpse'));
  if(r.events.some(e=>e.type==='minionHit')){assert.ok(r.events.some(e=>e.type==='minionLost'));assert.equal(r.state.minions.length,0);}
});
test('surviving corpses grow after a win, up to the level cap',()=>{
  let s=battle('necromancer');s.minions=[{id:normal,name:'시험',level:1,maxHp:100,hp:100,attack:100}];s.battle.hp=1;
  const r=step(s,{type:'battle',id:'wither'}).state;assert.equal(r.scene,'reward');assert.equal(r.minions[0].level,2);assert.ok(r.minions[0].attack>100);assert.ok(r.reward.corpse);
});
test('the alchemist coil lays red then blue reagent, and detonating both bursts',()=>{
  let s=battle('alchemist');s.battle.hp=9999;s.battle.maxHp=9999;s.build.actives.detonate=1;
  s=step(s,{type:'battle',id:'sparkcoil'}).state;assert.equal(s.battle.reagentA,true);assert.equal(s.battle.reagentB,false);
  s=step(s,{type:'battle',id:'sparkcoil'}).state;assert.equal(s.battle.reagentB,true);
  const plain=structuredClone(s);plain.battle.reagentA=plain.battle.reagentB=false;
  const hit=r=>r.events.filter(e=>e.type==='hit'&&e.target==='enemy'&&e.spell==='detonate').reduce((a,e)=>a+e.amount,0);
  const burst=step(s,{type:'battle',id:'detonate'}),flat=step(plain,{type:'battle',id:'detonate'});
  assert.ok(hit(burst)>hit(flat)*2,'burst '+hit(burst)+' vs '+hit(flat));assert.equal(burst.state.battle.reagentA,false);
});
test('toxic mist leaves poison that ticks down and grants evasion; rot weakens',()=>{
  let s=battle('alchemist');s.battle.hp=9999;s.battle.maxHp=9999;s.build.actives.toxicMist=1;s.build.uses.toxicMist=5;
  const r=step(s,{type:'battle',id:'toxicMist'}).state;assert.ok(r.battle.toxin>0&&r.battle.toxin<6);assert.ok(r.battle.evade>=1);
  let n=battle('necromancer');n.battle.hp=9999;n.battle.maxHp=9999;n.build.actives.rot=1;n.build.uses.rot=4;
  const w=step(n,{type:'battle',id:'rot'}).state;assert.ok(w.battle.weaken>=1);assert.ok(w.battle.curse>=1);
});
test('the new build skills stay with their own talent',()=>{
  const mage=newRun(5,'mage');mage.stage=3;const pool=skillPool(mage,'active');
  for(const id of ['rot','graveCall','toxicMist','emberVial']){assert.ok(SKILLS[id].bound);assert.ok(!pool.includes(id),id);}
  assert.ok(TALENT_RULES.corpseLimit===2);
});
test('시체 군주: corpses take the whole blow, the next one stepping in, and surplus healing mends them',()=>{
  let s=battle('necromancer');s.build.passives.corpseThrone=1;s.battle.hp=9999;s.battle.maxHp=9999;
  s.minions=[{id:normal,name:'앞',level:1,maxHp:3,hp:3,attack:1},{id:normal,name:'뒤',level:1,maxHp:400,hp:400,attack:1}];
  let r;for(let i=0;i<6;i++){r=step(s,{type:'battle',id:'wither'});if(r.events.some(e=>e.type==='enemyAttack'||e.type==='minionHit'))break;s=r.state;}
  assert.ok(r.events.some(e=>e.type==='minionHit'));
  assert.equal(r.state.player.hp,s.player.hp,'the hero takes nothing while a corpse stands');
  const n=r.state;n.player.hp=n.player.maxHp;n.minions.at(-1).hp=10;n.build.actives.drainThread=1;n.build.uses.drainThread=5;
  const healed=step(n,{type:'battle',id:'drainThread'}).state;assert.ok(healed.minions.at(-1).hp>10);
});
test('toxic mist evasion lasts four enemy turns, so the poison build can outlast late guardians',()=>{
  let s=battle('alchemist');s.battle.hp=9999;s.battle.maxHp=9999;s.build.actives.toxicMist=1;s.build.uses.toxicMist=5;
  const r=step(s,{type:'battle',id:'toxicMist'}).state;
  assert.equal(SKILLS.toxicMist.evade,4);assert.equal(r.battle.evade,3,'one enemy turn already spent after casting');
});
