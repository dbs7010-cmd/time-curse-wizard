import test from 'node:test';
import assert from 'node:assert/strict';
import { step, validRun, intent as intentOf, startShardOffers } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import { ENEMIES } from '../src/content.js';
import { TALENT_RULES, learnSkill } from '../src/combat-skills.js';
import { SKILLS, skillPool } from '../src/skills.js';

const normal=Object.keys(ENEMIES).find(id=>!ENEMIES[id].boss),boss=Object.keys(ENEMIES).find(id=>ENEMIES[id].boss);
function battle(talent,patch={},pick=null){
  let s=newRun(77,talent);if(pick!==null){s.build.actives[s.build.basic]=3;const at=startShardOffers(s).indexOf('derive:'+pick);s=step(s,{type:'startShard',index:at}).state;}while(s.scene!=='battle')s=step(s,s.scene==='story'?{type:'choose',index:0}:{type:'continue'}).state;
  Object.assign(s.battle,patch);return s;
}
test('a necromancer raises a fallen normal enemy by picking the corpse card, one of the two choices, at most two',()=>{
  let s=battle('necromancer',{},'boneCharge');s.minions=[];s.battle.hp=1;s=step(s,{type:'battle',id:'boneCharge'}).state;assert.equal(s.scene,'reward');assert.ok(s.reward.corpse);
  assert.equal(s.reward.offers.at(-1),'corpse:raise');assert.ok(validRun(s));
  assert.throws(()=>step(s,{type:'raise'}),/보상 카드/);
  const rerolled=step(s,{type:'reroll'}).state;assert.equal(rerolled.reward.offers.at(-1),'corpse:raise');assert.notEqual(rerolled.reward.offers[0],s.reward.offers[0]);
  const raised=step(s,{type:'take',index:s.reward.offers.length-1}).state;assert.equal(raised.minions.length,1);assert.notEqual(raised.scene,'reward');assert.ok(validRun(raised));
  const full=structuredClone(s);full.minions=[{id:normal,name:'약',level:1,maxHp:10,hp:2,attack:3},{id:normal,name:'강',level:5,maxHp:90,hp:90,attack:9},{id:normal,name:'중',level:3,maxHp:50,hp:50,attack:6}]; // 시체 돌격 holds three
  const swapped=step(full,{type:'take',index:full.reward.offers.length-1}).state;assert.equal(swapped.minions.length,3);assert.ok(swapped.minions.some(m=>m.name==='강'));assert.ok(!swapped.minions.some(m=>m.name==='약'));
  const skill=step(s,{type:'take',index:0}).state;assert.equal((skill.minions||[]).length,0,'taking the skill leaves the body');
});
test('bosses cannot rise and other talents cannot raise',()=>{
  let n=battle('necromancer');n.battle.hp=1;n=step(n,{type:'battle',id:'boneCharge'}).state;n.reward.corpse=boss;assert.equal(validRun(n),false);
  let m=battle('mage');m.battle.hp=1;m=step(m,{type:'battle',id:'fireball'}).state;assert.equal(m.reward.corpse,undefined);m.reward.corpse=normal;assert.throws(()=>step(m,{type:'raise'}));
});
test('a corpse takes part of each blow, strikes when sent in by 시체 돌격, and is lost for good when it falls',()=>{
  let s=battle('necromancer');s.minions=[{id:normal,name:'시험',level:1,maxHp:1,hp:1,attack:3}];s.battle.hp=999;s.battle.maxHp=999;s.battle.index=0;
  const r=step(s,{type:'battle',id:'boneCharge'});
  assert.ok(r.events.some(e=>e.type==='hit'&&e.spell==='corpse'));
  if(r.events.some(e=>e.type==='minionHit')){assert.ok(r.events.some(e=>e.type==='minionLost'));assert.equal(r.state.minions.length,0);}
});
test('surviving corpses grow after a win, up to the level cap',()=>{
  let s=battle('necromancer');s.minions=[{id:normal,name:'시험',level:1,maxHp:100,hp:100,attack:100}];s.battle.hp=1;
  const r=step(s,{type:'battle',id:'boneCharge'}).state;assert.equal(r.scene,'reward');assert.equal(r.minions[0].level,2);assert.ok(r.minions[0].attack>100);assert.ok(r.reward.corpse);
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
  const r=step(s,{type:'battle',id:'toxicMist'}).state;assert.ok(r.battle.toxin>0&&r.battle.toxin<8);assert.ok(r.battle.evade>=1);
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
  let r;for(let i=0;i<6;i++){r=step(s,{type:'battle',id:'boneCharge'});if(r.events.some(e=>e.type==='enemyAttack'||e.type==='minionHit'))break;s=r.state;}
  assert.ok(r.events.some(e=>e.type==='minionHit'));
  assert.equal(r.state.player.hp,s.player.hp,'the hero takes nothing while a corpse stands');
  const n=r.state;n.player.hp=n.player.maxHp;n.minions.at(-1).hp=10;n.build.actives.drainThread=1;n.build.uses.drainThread=5;
  const healed=step(n,{type:'battle',id:'drainThread'}).state;assert.ok(healed.minions.at(-1).hp>10);
});
test('toxic mist evasion lasts four enemy turns, so the poison build can outlast late guardians',()=>{
  let s=battle('alchemist');s.battle.hp=9999;s.battle.maxHp=9999;s.build.actives.toxicMist=1;s.battle.index=0;s.build.uses.toxicMist=5;
  const r=step(s,{type:'battle',id:'toxicMist'}).state;
  assert.equal(SKILLS.toxicMist.evade,4);assert.equal(r.battle.evade,3,'one enemy turn already spent after casting');
});
test('corpses never strike on their own: only 시체 돌격 sends them in',()=>{
  let s=battle('necromancer');s.minions=[{id:normal,name:'시험',level:1,maxHp:400,hp:400,attack:5}];s.battle.hp=999;s.battle.maxHp=999;
  const guarded=step(s,{type:'battle',id:'guard'});assert.ok(!guarded.events.some(e=>e.type==='hit'&&e.spell==='corpse'));
  const sent=step(s,{type:'battle',id:'boneCharge'});assert.ok(sent.events.some(e=>e.type==='hit'&&e.spell==='corpse'));
});
test('뼈 방벽: with a corpse standing, the necromancer takes nothing from the blow',()=>{
  let s=battle('necromancer');s.player.evade=0;s.minions=[{id:normal,name:'방패',level:1,maxHp:999,hp:999,attack:1}];s.battle.hp=9999;s.battle.maxHp=9999;
  for(let i=0;i<6&&intentOf(s).preparing;i++)s=step(s,{type:'battle',id:'boneCharge'}).state;
  const before=s.player.hp,r=step(s,{type:'battle',id:'guard'});
  assert.ok(r.events.some(e=>e.type==='minionHit'));assert.equal(r.state.player.hp,before);
});

test('no path card: the first win offers ordinary cards; a learned skill changes neither health nor defence',()=>{
  let s=battle('necromancer',{},'boneCharge');s.battle.hp=1;s=step(s,{type:'battle',id:'boneCharge'}).state;
  assert.ok(!s.reward.offers.some(id=>id.startsWith('path:')));assert.ok(validRun(s));
  const t=structuredClone(s),hp=t.player.maxHp,guard=t.build.guardKind;learnSkill(t,'wither');assert.equal(t.build.path,undefined);assert.ok(t.build.actives.boneCharge&&t.build.actives.wither);
  learnSkill(t,'boneWisp');assert.equal(t.player.maxHp,hp);assert.equal(t.build.guardKind,guard);assert.ok(validRun(t));
});
test('a corpse fights with the moves of the enemy it was, in order, and 시체 폭발 spends it',async()=>{
  const {corpseMoves,corpseNext}=await import('../src/combat-skills.js');
  let s=battle('necromancer');s.build.path='corpse';s.battle.hp=s.battle.maxHp=500;s.battle.priority=1;
  s.minions=[{id:'thorn',name:'가시',level:1,maxHp:30,hp:30,attack:8}];
  const first=corpseNext(s.minions[0]).name;let r=step(s,{type:'battle',id:'boneCharge'});
  assert.ok(r.state.battle.log.some(l=>l.includes(first)));assert.equal(r.state.minions[0].next,1);
  assert.equal(corpseMoves(s.minions[0]).every(m=>!m.preparing),true);
  s=r.state;learnSkill(s,'corpseBlast');s.battle.priority=1;const before=s.battle.hp;r=step(s,{type:'battle',id:'corpseBlast'});
  assert.equal(r.state.minions.length,0);assert.ok(before-r.state.battle.hp>=30);
});

// 2026-12-30 (엉성이님 06:53: 시체 네크 아니면 시체 없다): only 시체 돌격 (or a corpse skill) brings corpses.
test('a necromancer has corpses only with a corpse build: 시체 돌격 starts with one, other attacks with none',()=>{
  const corpse=engineNewRun(5,'necromancer',undefined,undefined,{basic:'boneCharge'});assert.equal(corpse.minions.length,1);assert.ok(corpse.minions[0].hp>0&&corpse.minions[0].attack>0);assert.ok(validRun(corpse));
  for(const basic of ['darkBolt','wispCall']){const n=engineNewRun(5,'necromancer',undefined,undefined,{basic,guard:'wispGuard'});assert.equal(n.minions.length,0,basic);
    let b=n;while(b.scene!=='battle')b=step(b,{type:'choose',index:0}).state;b.battle.hp=1;const r=step(b,{type:'battle',id:basic}).state;assert.equal(r.scene,'reward');assert.ok(!r.reward.offers.includes('corpse:raise'),basic+': no corpse card');assert.equal(r.reward.corpse,undefined);}
  // Leaving 시체 돌격 at the derive leaves the corpses behind unless a corpse skill is held.
  const d=engineNewRun(5,'necromancer',undefined,undefined,{basic:'boneCharge',guard:'boneWall'});d.build.actives.boneCharge=3;const at=startShardOffers(d).findIndex(id=>id!=='derive:boneCharge');
  const away=step(d,{type:'startShard',index:at}).state;assert.equal(away.minions.length,0);assert.ok(validRun(away));
  assert.equal((engineNewRun(5,'mage').minions||[]).length,0);
});

// 2026-12-30 (엉성이님 00:41: 연금술사 방어형 첫 조각이 이어지게): once an alchemist picks a road, the item reward always
// shows that road's ability item; 시약 거름망 can still appear beside it, it just no longer takes the lead slot unused.
test('an alchemist on a road always sees that road ability among the item cards',()=>{
  for(const [road,start,item] of [['machine','deviceCommand','gear:gearTrain'],['venom','venomDart','gear:venomGland']])for(let seed=1;seed<=25;seed++){
    const s=newRun(seed,'alchemist',2,1);s.build.path=road;s.build.actives[start]=1;s.scene='reward';s.reward={offers:['gear:might'],kind:'item',boss:false,rerolls:1};
    const r=step(s,{type:'reroll'}).state;assert.ok(r.reward.offers.includes(item),road+' seed '+seed+': '+r.reward.offers.join(','));
  }
  const m=newRun(3,'mage',2,1);assert.equal((m.minions||[]).length,0);
});
