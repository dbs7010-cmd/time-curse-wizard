import test from 'node:test';
import { passiveLevel } from '../src/skills.js';
import { tagHeal } from '../src/tags.js';
import assert from 'node:assert/strict';
import { step, intent, enemyStats, chapter, validRun } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import {learnSkill,TALENT_RULES} from '../src/combat-skills.js';
import {SYNERGIES,EQUIPMENT,activeSynergies,hasSynergy,equipmentPool,RETIRED_ABILITIES} from '../src/builds.js';
import {NORMAL_ENEMIES,SEASON_ROSTERS,FIGHT_PACE} from '../src/content.js';
import {rewardInfo,skillPool,TALENTS} from '../src/skills.js';
// Mechanic checks use the original one-to-one fight pace so their numbers stay readable;
// the lengthened pace itself is covered by the balance and journey tests.
Object.assign(FIGHT_PACE,{hp:1,attack:1,firstHp:1,firstAttack:1});

function fight(talent='mage',boss=true){let s=newRun(3014,talent);delete s.omen;for(const a of [{type:'choose',index:0}])s=step(s,a).state;if(boss){s.node=9;s.battle.enemyId='spring';s.battle.hp=s.battle.maxHp=enemyStats(s).maxHp;}s.battle.index=0;s.battle.telegraphed=true;return s;}
function assembled(id){const synergy=SYNERGIES.find(s=>s.id===id),s=fight(synergy.talent);for(const [skill,level] of synergy.requires)for(let i=0;i<level;i++)learnSkill(s,skill);assert.ok(hasSynergy(s,id));return s;}
const act=(s,id)=>step(s,{type:'battle',id});
const hits=r=>r.events.filter(e=>e.type==='hit'&&e.target==='enemy');

test('evasion avoids the attack and cannot also trigger a counter or consume a shield',()=>{const s=fight('guardian');learnSkill(s,'bastion');learnSkill(s,'thorns');for(let i=0;i<3;i++)learnSkill(s,'evasion');s.rng=1;s.battle.index=1;const r=act(s,'bastion');assert.ok(r.events.some(e=>e.type==='dodge'));assert.ok(!hits(r).some(e=>e.spell==='counter'));assert.equal(r.state.player.hp,s.player.hp);assert.equal(r.state.battle.shield,10);}); // 6 × 방어 16/10
test('leech uses actual damage and cannot heal from overkill or counter damage',()=>{const s=fight();for(let i=0;i<3;i++)learnSkill(s,'runeLeech');s.player.hp=40;s.battle.hp=1;const r=act(s,'fireball');assert.equal(r.state.scene,'reward');assert.equal(hits(r)[0].amount,1);assert.equal(r.state.player.hp,40);});
test('post-battle recovery provides an alternative to an active healing spell',()=>{const s=fight('mage',false);learnSkill(s,'recovery');learnSkill(s,'recovery');s.player.hp=40;s.battle.hp=1;const r=act(s,'fireball');assert.equal(r.state.scene,'reward');assert.equal(r.state.player.hp,40+Math.round(Math.ceil(s.player.maxHp*.02*passiveLevel(s,'recovery'))*tagHeal(s)));});
test('high armor cannot erase all damage from repeated small hits',()=>{const s=fight();s.player.hp=80;s.player.armor=20;s.battle.index=2;assert.ok(act(s,TALENTS[s.talent].start).state.player.hp<80);});

for(const [stage,season] of ['spring','summer','autumn','winter'].entries())test(season+': low-health guardian uses a distinct, visible second-phase pattern',()=>{const s=fight();s.stage=stage;s.node=chapter(s).nodes.length-1;s.battle.enemyId=season;s.battle.maxHp=s.battle.hp=enemyStats(s).maxHp;const before=intent(s);s.battle.hp=Math.floor(s.battle.maxHp*.35);const after=intent(s);assert.ok(after.enraged);assert.notEqual(after.name,before.name);assert.ok(validRun(s));});
test('crossing the phase boundary respects the attack already announced to the player',()=>{const s=fight();s.battle.hp=Math.floor(s.battle.maxHp*.5)+6;s.battle.index=3;const announced=intent(s);const r=act(s,'fireball');assert.ok(r.events.some(e=>e.type==='enemyAttack'&&e.text===announced.name));assert.ok(intent(r.state).enraged);});
test('winter telegraphs barrier piercing and deals some damage through a large shield',()=>{const s=fight();s.stage=3;s.node=chapter(s).nodes.length-1;s.battle.enemyId='winter';s.battle.maxHp=enemyStats(s).maxHp;s.battle.hp=Math.floor(s.battle.maxHp*.3);s.battle.index=1;s.battle.shield=80;assert.equal(intent(s).pierce,.25);const r=act(s,'guard');assert.ok(r.state.player.hp<s.player.hp);assert.ok(r.state.battle.shield>0);});
test('autumn absorption heals only from damage that reached the player',()=>{const s=fight();s.stage=2;s.node=chapter(s).nodes.length-1;s.battle.enemyId='autumn';s.battle.maxHp=enemyStats(s).maxHp;s.battle.hp=Math.floor(s.battle.maxHp*.3);s.battle.index=0;const r=act(s,TALENTS[s.talent].start),dealt=r.events.filter(e=>e.type==='hit'&&e.target==='enemy').reduce((a,e)=>a+e.amount,0);assert.ok(r.events.some(e=>e.type==='enemyHeal'));assert.ok(r.state.battle.hp>s.battle.hp-dealt);});
test('all talents can draw shared sustain and evasion without changing their identity',()=>{for(const talent of ['mage','spellblade','guardian','necromancer','alchemist'])for(const id of ['evasion','might','vitality','ironhide','renewal','precision'])assert.ok(skillPool(newRun(23,talent),'passive').includes(id));});


test('a curse absorbed by a barrier cannot generate healing from zero actual damage',()=>{const s=fight('necromancer');s.battle.curse=5;s.battle.enemyShield=80;s.player.hp=40;learnSkill(s,'siphonSeal');assert.equal(act(s,'guard').state.player.hp,40);});
test('each later season draws from its own roster of ten creatures while keeping the first spring route stable',()=>{
 const seen=new Set();for(let seed=1;seed<=100;seed++){let s=newRun(seed*9973+23);s.stage=1;s.node=0;s.battle=null;s.scene='story';s.events['1:0']=6;s=step(s,{type:'choose',index:0}).state;seen.add(s.battle.enemyId);assert.ok(NORMAL_ENEMIES.includes(s.battle.enemyId));assert.ok(validRun(s));assert.deepEqual(step(structuredClone(s),{type:'battle',id:'fireball'}),step(s,{type:'battle',id:'fireball'}));}
 assert.equal(seen.size,10);for(const id of seen)assert.ok(SEASON_ROSTERS.summer.includes(id));assert.equal(fight('mage',false).battle.enemyId,'thorn');
});
