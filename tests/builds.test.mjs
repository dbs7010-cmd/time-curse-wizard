import test from 'node:test';
import assert from 'node:assert/strict';
import {newRun,step,intent,enemyStats,chapter,validRun} from '../src/engine.js';
import {learnSkill,TALENT_RULES} from '../src/combat-skills.js';
import {SYNERGIES,EQUIPMENT,activeSynergies,hasSynergy,equipmentPool} from '../src/builds.js';
import {NORMAL_ENEMIES,SEASON_ROSTERS,FIGHT_PACE} from '../src/content.js';
import {rewardInfo,skillPool,TALENTS} from '../src/skills.js';
// Mechanic checks use the original one-to-one fight pace so their numbers stay readable;
// the lengthened pace itself is covered by the balance and journey tests.
Object.assign(FIGHT_PACE,{hp:1,attack:1,firstHp:1,firstAttack:1});

function fight(talent='mage',boss=true){let s=newRun(3014,talent);for(const a of [{type:'choose',index:0},{type:'continue'},{type:'choose',index:1},{type:'continue'}])s=step(s,a).state;if(boss){s.node=7;s.battle.enemyId='spring';s.battle.hp=s.battle.maxHp=enemyStats(s).maxHp;}s.battle.index=0;s.battle.telegraphed=true;return s;}
function assembled(id){const synergy=SYNERGIES.find(s=>s.id===id),s=fight(synergy.talent);for(const [skill,level] of synergy.requires)for(let i=0;i<level;i++)learnSkill(s,skill);assert.ok(hasSynergy(s,id));return s;}
const act=(s,id)=>step(s,{type:'battle',id});
const hits=r=>r.events.filter(e=>e.type==='hit'&&e.target==='enemy');

test('all fifteen conjunctions require both skills at Lv.2 and disappear with a complete death reset',()=>{
 assert.equal(SYNERGIES.length,15);
 for(const combo of SYNERGIES){let s=fight(combo.talent);const [a,b]=combo.requires;learnSkill(s,a[0]);learnSkill(s,a[0]);learnSkill(s,b[0]);assert.equal(hasSynergy(s,combo.id),false);learnSkill(s,b[0]);assert.ok(hasSynergy(s,combo.id));s.player.hp=1;s.player.armor=0;s.player.regen=0;s.battle.shield=0;s.battle.index=1;s=act(s,TALENTS[s.talent].start).state;assert.equal(s.scene,'death');assert.equal(activeSynergies(s).length,0);assert.deepEqual(s.inventory,[]);}
});

test('집광 lets a comet after a guard damage a shielded target',()=>{const s=assembled('glassFocus');s.battle.focused=true;s.battle.enemyShield=80;const r=act(s,'comet');assert.ok(hits(r)[0].amount>0);assert.equal(r.state.battle.enemyShield,88);});
test('삼중 공명 refunds only once in a battle while reducing the third cast cooldown',()=>{let s=assembled('braidEcho');s.battle.casts=2;const before=s.build.uses.splitSpark;s=act(s,'splitSpark').state;assert.equal(s.build.uses.splitSpark,before);assert.equal(s.battle.cooldowns.splitSpark,0);s.battle.casts=5;s.battle.hp=s.battle.maxHp;s.battle.index=0;s=act(s,'splitSpark').state;assert.equal(s.build.uses.splitSpark,before-1);});
test('불씨 순환 reduces incoming damage while the same existing burn is active',()=>{const s=assembled('bankedEmbers');s.battle.burn=8;s.battle.burnTurns=3;s.battle.index=1;const weaker=structuredClone(s);weaker.build.passives.embers=1;assert.ok(act(s,'guard').state.player.hp>act(weaker,'guard').state.player.hp);});
test('잔영 검로 produces a separate extra hit and resets its chain',()=>{const s=assembled('afterimage');s.battle.bladeStreak=2;const r=act(s,'flurry');assert.ok(hits(r).some(e=>e.spell==='echo'));assert.equal(r.state.battle.bladeStreak,0);});
test('거울의 응수 heals once for a reflected enemy action',()=>{const s=assembled('mirrorReply');s.player.hp=60;s.battle.index=2;const r=act(s,'guard');assert.equal(r.events.filter(e=>e.type==='heal'&&e.amount===3).length,1);});
test('교차 문장 awards protection for alternating a blade into rune magic',()=>{const s=assembled('crossedRunes');s.battle.lastKind='blade';assert.equal(act(s,'runeEdge').state.battle.shield,14,'rune shield 4 + link 2 + crossed runes 5 (after enemy hit)');});
test('수피의 숨 heals a surviving caster when an enemy action breaks the barrier',()=>{const s=assembled('barkBreath');s.player.hp=60;s.battle.shield=1;s.battle.index=1;const r=act(s,TALENTS[s.talent].start);assert.ok(r.events.some(e=>e.type==='heal'&&e.amount===3));assert.equal(r.state.battle.shield,0);});
test('잔물결 retains three quarters of the shield after its damaging conversion',()=>{const s=assembled('stillWater');s.battle.shield=20;assert.equal(act(s,'returnStrike').state.battle.shield,15);});
test('상처의 가시 increases reflection while injured without needing health damage through the barrier',()=>{const s=assembled('woundedThorns');s.player.hp=35;s.battle.index=2;const r=act(s,'bastion');assert.ok(hits(r).filter(e=>e.spell==='counter').every(e=>e.amount>=11),'bastion 8 + wounded 3, plus 반격 when the blow lands on the shield');assert.equal(hits(r).filter(e=>e.spell==='counter').length,3);});
test('깊은 각인 raises the curse ceiling, with ordinary turns still decaying stacks',()=>{let s=assembled('deepInscription');s.battle.curse=9;s=act(s,'bloodPact').state;assert.equal(s.battle.curse,14);s.battle.index=0;s=act(s,'guard').state;assert.equal(s.battle.curse,13);});
test('돌려받는 숨 turns otherwise wasted drain healing into a bounded shield',()=>{const s=assembled('borrowedBreath');const r=act(s,'drainThread');assert.ok(r.state.battle.shield>0&&r.state.battle.shield<=8);assert.equal(r.state.player.hp,s.player.hp);});
test('밤의 합창 attacks a second time after surviving a heavy attack',()=>{const s=assembled('nightChoir');s.battle.summons=1;s.battle.index=1;const r=act(s,'guard'),summons=hits(r).filter(e=>e.spell==='summon');assert.equal(summons.length,2);assert.equal(summons[1].amount,5);});
test('조립식 둥지 couples installing a new device to protection',()=>{const s=assembled('modularNest');s.battle.charges=2;const r=act(s,'deployTurret');assert.equal(r.state.battle.devices,2);assert.equal(r.state.battle.shield,6);});
test('연소 반응 consumes existing burn time into direct explosion damage',()=>{const s=assembled('combustion');s.battle.charges=3;s.battle.burn=6;s.battle.burnTurns=3;const plain=structuredClone(s);plain.battle.burn=0;plain.battle.burnTurns=0;const r=act(s,'detonate'),p=act(plain,'detonate');assert.ok(hits(r)[0].amount-hits(p)[0].amount>=9);assert.equal(r.state.battle.burn,p.state.battle.burn);});
test('폐쇄 회로 protects its caster when a boosted device consumes charge',()=>{const s=assembled('closedCircuit');s.battle.devices=2;s.battle.charges=0;const r=act(s,'overclock');assert.equal(r.state.battle.shield,21);assert.ok(hits(r).some(e=>e.spell==='device'&&e.amount===18));});

for(const [talent,data] of Object.entries(Object.values(EQUIPMENT).filter(item=>!item.retired).reduce((all,item)=>{(all[item.talent]??=[]).push(item);return all;},{})))test(talent+': an item gives one stat and one ability level, can come again, and does not survive death',()=>{
 for(const item of data){let s=fight(talent==='common'?'mage':talent,false);assert.ok(equipmentPool(s).includes(item.id));assert.equal(equipmentPool(s).length,Object.values(EQUIPMENT).filter(e=>!e.retired&&(e.talent===s.talent||e.talent==='common')).length);const other=fight(talent==='mage'?'guardian':'mage');if(talent!=='common')assert.equal(rewardInfo(other,item.id),null);
  s.scene='reward';s.battle=null;s.reward={offers:[item.id,'heart','ember'],boss:false,rerolls:1};const power=s.player.power,maxHp=s.player.maxHp,level=s.build.passives[item.passive]||0;
  s=step(s,{type:'take',index:0}).state;assert.ok(s.inventory.includes(item.id));assert.equal(s.build.passives[item.passive],level+1);assert.equal(Object.keys(s.build.actives).length,1);
  assert.equal(s.player.power,power+(item.effect.power||0)+(item.passive==='might'?4:0));assert.equal(s.player.maxHp,maxHp+(item.effect.maxHp||0)+(item.passive==='vitality'?20:0));assert.ok(validRun(s));
  assert.ok(equipmentPool(s).includes(item.id));assert.ok(rewardInfo(s,item.id));
  s=step(s,{type:'choose',index:0}).state;s=step(s,{type:'continue'}).state;s.player.hp=1;s.player.armor=0;s.player.regen=0;s.battle.index=1;s.battle.telegraphed=true;s=act(s,TALENTS[s.talent].start).state;assert.equal(s.scene,'death');assert.deepEqual(s.inventory,[]);assert.deepEqual(s.build.passives,newRun(1,s.talent).build.passives);}
});

test('evasion avoids the attack and cannot also trigger a counter or consume a shield',()=>{const s=fight('guardian');learnSkill(s,'bastion');learnSkill(s,'thorns');for(let i=0;i<3;i++)learnSkill(s,'evasion');s.rng=1;s.battle.index=1;const r=act(s,'bastion');assert.ok(r.events.some(e=>e.type==='dodge'));assert.ok(!hits(r).some(e=>e.spell==='counter'));assert.equal(r.state.player.hp,s.player.hp);assert.equal(r.state.battle.shield,6);});
test('leech uses actual damage and cannot heal from overkill or counter damage',()=>{const s=fight();for(let i=0;i<3;i++)learnSkill(s,'runeLeech');s.player.hp=40;s.battle.hp=1;const r=act(s,'fireball');assert.equal(r.state.scene,'reward');assert.equal(hits(r)[0].amount,1);assert.equal(r.state.player.hp,40);});
test('post-battle recovery provides an alternative to an active healing spell',()=>{const s=fight('mage',false);learnSkill(s,'recovery');learnSkill(s,'recovery');s.player.hp=40;s.battle.hp=1;const r=act(s,'fireball');assert.equal(r.state.scene,'reward');assert.equal(r.state.player.hp,46);});
test('high armor cannot erase all damage from repeated small hits',()=>{const s=fight();s.player.hp=80;s.player.armor=20;s.battle.index=2;assert.ok(act(s,TALENTS[s.talent].start).state.player.hp<80);});

for(const [stage,season] of ['spring','summer','autumn','winter'].entries())test(season+': low-health guardian uses a distinct, visible second-phase pattern',()=>{const s=fight();s.stage=stage;s.node=chapter(s).nodes.length-1;s.battle.enemyId=season;s.battle.maxHp=s.battle.hp=enemyStats(s).maxHp;const before=intent(s);s.battle.hp=Math.floor(s.battle.maxHp*.35);const after=intent(s);assert.ok(after.enraged);assert.notEqual(after.name,before.name);assert.ok(validRun(s));});
test('crossing the phase boundary respects the attack already announced to the player',()=>{const s=fight();s.battle.hp=56;s.battle.index=3;const announced=intent(s);const r=act(s,'fireball');assert.ok(r.events.some(e=>e.type==='enemyAttack'&&e.text===announced.name));assert.ok(intent(r.state).enraged);});
test('winter telegraphs barrier piercing and deals some damage through a large shield',()=>{const s=fight();s.stage=3;s.node=chapter(s).nodes.length-1;s.battle.enemyId='winter';s.battle.maxHp=enemyStats(s).maxHp;s.battle.hp=Math.floor(s.battle.maxHp*.3);s.battle.index=1;s.battle.shield=80;assert.equal(intent(s).pierce,.25);const r=act(s,'guard');assert.ok(r.state.player.hp<s.player.hp);assert.ok(r.state.battle.shield>0);});
test('autumn absorption heals only from damage that reached the player',()=>{const s=fight();s.stage=2;s.node=chapter(s).nodes.length-1;s.battle.enemyId='autumn';s.battle.maxHp=enemyStats(s).maxHp;s.battle.hp=Math.floor(s.battle.maxHp*.3);s.battle.index=0;const r=act(s,TALENTS[s.talent].start);assert.ok(r.events.some(e=>e.type==='enemyHeal'));assert.ok(r.state.battle.hp>s.battle.hp);});
test('all talents can draw shared sustain and evasion without changing their identity',()=>{for(const talent of ['mage','spellblade','guardian','necromancer','alchemist'])for(const id of ['evasion','might','vitality','ironhide','renewal','precision'])assert.ok(skillPool(newRun(23,talent),'passive').includes(id));});


test('a curse absorbed by a barrier cannot generate healing from zero actual damage',()=>{const s=fight('necromancer');s.battle.curse=5;s.battle.enemyShield=80;s.player.hp=40;learnSkill(s,'siphonSeal');assert.equal(act(s,'guard').state.player.hp,40);});
test('a blow fully caught on the shield is answered by 반격 alone; the wounded-thorn bonus needs an injured guardian',()=>{const s=assembled('woundedThorns');s.player.hp=s.player.maxHp;s.battle.shield=40;s.battle.index=1;const r=act(s,TALENTS[s.talent].start);const counters=hits(r).filter(e=>e.spell==='counter');assert.ok(counters.length>0);assert.ok(counters.every(e=>e.amount===Math.min(e.amount,TALENT_RULES.shieldCounter+Math.floor(s.player.power*TALENT_RULES.shieldCounterPower))));assert.equal(r.state.player.hp,s.player.maxHp);});


test('each later season draws from its own roster of ten creatures while keeping the first spring route stable',()=>{
 const seen=new Set();for(let seed=1;seed<=100;seed++){let s=newRun(seed*9973+23);s.stage=1;s.node=0;s.battle=null;s.scene='story';s=step(s,{type:'choose',index:0}).state;s=step(s,{type:'continue'}).state;seen.add(s.battle.enemyId);assert.ok(NORMAL_ENEMIES.includes(s.battle.enemyId));assert.ok(validRun(s));assert.deepEqual(step(structuredClone(s),{type:'battle',id:'fireball'}),step(s,{type:'battle',id:'fireball'}));}
 assert.equal(seen.size,10);for(const id of seen)assert.ok(SEASON_ROSTERS.summer.includes(id));assert.equal(fight('mage',false).battle.enemyId,'thorn');
});
