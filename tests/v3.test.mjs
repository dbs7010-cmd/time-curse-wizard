import test from 'node:test';
import assert from 'node:assert/strict';
import { step, knownSpells, validRun, normalizeRun, intent, enemyStats } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import {TALENTS,SKILLS,PATHS,skillPool,rewardInfo} from '../src/skills.js';
import {learnSkill} from '../src/combat-skills.js';
import {FIGHT_PACE} from '../src/content.js';
import {CommerceServices,emptyProfile,validProfile,normalizeProfile} from '../src/services.js';
// Mechanic checks use the original one-to-one fight pace so their numbers stay readable;
// the lengthened pace itself is covered by the balance and journey tests.
Object.assign(FIGHT_PACE,{hp:1,attack:1,firstHp:1,firstAttack:1});

function fight(talent,seed=23){let s=newRun(seed,talent);for(const action of [{type:'choose',index:0}])s=step(s,action).state;s.node=7;s.battle.enemyId='spring';s.battle.hp=s.battle.maxHp=enemyStats(s).maxHp;s.battle.index=1;s.battle.priority=0;s.battle.telegraphed=true;s.player.evade=0;return s;}
const damage=result=>result.events.filter(e=>e.type==='hit'&&e.target==='enemy').reduce((sum,e)=>sum+e.amount,0);

for(const [talent,data] of Object.entries(TALENTS))test(data.name+': distinct start, own and shared pools, three paths, complete death reset',()=>{
  let s=newRun(99,talent);assert.deepEqual(knownSpells(s),[data.start]);assert.equal(s.player.hp,data.hp);
  s.build.path=Object.keys(PATHS[talent])[0]; // own actives come with the path (the basic attack itself is never offered)
  for(const type of ['active','passive']){const pool=skillPool(s,type);assert.ok(pool.some(id=>SKILLS[id].talent==='common'));assert.ok(pool.some(id=>SKILLS[id].talent===talent));if(type==='passive')assert.ok(pool.every(id=>SKILLS[id].talent==='common'||SKILLS[id].talent===talent));else{assert.ok(pool.every(id=>SKILLS[id].talent==='common'||SKILLS[id].talent===talent),'only the talent\'s own and shared skills appear');assert.ok(pool.every(id=>!Object.values(TALENTS).some(t=>t!==data&&t.start===id)),'no talent\'s basic attack is offered');}}
  for(const path of data.paths){assert.ok(Object.values(SKILLS).some(x=>x.talent===talent&&x.path===path&&x.type==='active'));assert.ok(Object.values(SKILLS).some(x=>x.talent===talent&&x.path===path&&x.type==='passive'));}
  s=fight(talent);s.revives=2;s.player.hp=1;s.player.armor=0;s.battle.index=1;s.battle.shield=0;s.player.books=['spring'];s.relations={herbalist:4};s.flags={old:true};s.events={'1:2':1};
  const dead=step(s,{type:'battle',id:data.start}).state;assert.equal(dead.scene,'death');assert.deepEqual(dead.player,engineNewRun(1,talent).player);assert.deepEqual(dead.build,engineNewRun(1,talent).build);assert.deepEqual(dead.relations,{});assert.deepEqual(dead.events,{});
  const profile={...emptyProfile(),unlockedTalents:['mage',talent],gems:12,removeAds:true};const before=structuredClone(profile);step(dead,{type:'restart',seed:100});assert.deepEqual(profile,before);
});

const scenarios=[
 ['mage','echoRune','arcaneCollapse','arcane'],['mage','frostHeart','iceShatter','frozen'],['mage','embers','ashBrand','burn'],
 ['spellblade','edgeDrive','finishCut','blade'],['spellblade','mirrorEdge','riposte','damage'],['spellblade','pairedRunes','runeBurst','link'],
 ['guardian','chargeWeight','heavyBlow','charge'],['guardian','reservoir','bulwark','shield'],['guardian','thorns','thornBash','damage'],
 ['necromancer','graveInk','wither','curse'],['necromancer','wispChorus','wispVolley','wisp'],['necromancer','wispChorus','boneWisp','damage'],
 ['alchemist','gearTrain','sparkcoil','damage'],['alchemist','blastSalt','detonate','damage'],['alchemist','venomGland','venomDart','venom'],
];
for(const [talent,passive,active,kind] of scenarios)test(talent+' / '+SKILLS[passive].path+': '+SKILLS[passive].name+' changes the actual combat result',()=>{
  const base=fight(talent);if(SKILLS[active]&&!base.build.actives[active])learnSkill(base,active);
  base.player.mana=base.player.maxMana=10;base.player.maxHp=Math.max(base.player.maxHp,90);base.player.hp=Math.min(base.player.maxHp,Math.max(base.player.hp,65));
  if(kind==='arcane')base.battle.arcane=6;if(['blade','link','charge'].includes(kind)){base.build.path=kind;base.battle.stack=5;}if(kind==='wisp')base.battle.summons=3;if(kind==='venom')base.battle.toxin=6;if(kind==='frozen'){base.battle.frozen=2;base.battle.chill=3;}if(kind==='alternate')base.battle.lastKind='magic';if(kind==='heal')base.battle.curse=8;if(kind==='charge'||active==='detonate')base.battle.charges=2;
  base.battle.hp=base.battle.maxHp=999;if(kind==='shield'){base.player.maxHp=base.player.hp=200;}if(kind==='damage')base.battle.shield=0;
  const enhanced=structuredClone(base);enhanced.flags={...enhanced.flags,lines:Object.fromEntries('fire arcane frost blade link counter wall thorns charge corpse dark wisp blast venom machine'.split(' ').map(k=>[k,true]))};learnSkill(enhanced,passive);learnSkill(enhanced,passive);
  const ordinary=step(base,{type:'battle',id:active}),synergy=step(enhanced,{type:'battle',id:active});
  if(['damage','arcane','frozen','alternate','blade','link','charge','wisp'].includes(kind))assert.ok(damage(synergy)>damage(ordinary));
  else if(kind==='burn')assert.ok(synergy.state.battle.burn>ordinary.state.battle.burn);
  else if(kind==='survival'||kind==='heal')assert.ok(synergy.state.player.hp>ordinary.state.player.hp);
  else if(kind==='shield')assert.ok(synergy.state.battle.shield+synergy.state.player.hp>ordinary.state.battle.shield+ordinary.state.player.hp,'a bigger shield leaves more shield or more health');
  else if(kind==='curse')assert.ok(synergy.state.battle.curse>ordinary.state.battle.curse);
  else if(kind==='venom')assert.ok(synergy.state.battle.hp<ordinary.state.battle.hp,'stronger poison takes more');
});

test('the bar holds a basic attack and three free slots; a full bar needs an explicit replacement',()=>{
  const s=newRun(9);for(const id of ['comet','mend','splitSpark'])learnSkill(s,id);
  assert.equal(knownSpells(s).length,4);assert.throws(()=>learnSkill(s,'wardWeave'));assert.throws(()=>learnSkill(s,'wardWeave','fireball'));
  learnSkill(s,'wardWeave','mend');assert.equal(knownSpells(s).length,4);assert.ok(!s.build.actives.mend);assert.ok(s.build.actives.fireball);
  assert.throws(()=>learnSkill(s,'wither'));
  learnSkill(s,'drainThread','comet');assert.equal(s.build.actives.drainThread,1,'another talent\'s skill can fill a free slot');
  assert.throws(()=>learnSkill(s,'arcslash','drainThread'),'another talent\'s basic attack cannot');
});
test('legacy progress migrates without changing health, money or books',()=>{
  const old=newRun(1);delete old.build;delete old.talent;delete old.player.level;delete old.player.xp;old.player.hp=64;old.player.coins=15;old.player.books=['spring'];
  const restored=normalizeRun(old);assert.equal(restored.player.hp,64);assert.equal(restored.player.coins,15);assert.deepEqual(restored.player.books,['spring']);assert.ok(restored.build.actives.bloom);assert.ok(validRun(restored));
});
test('a long guardian fight exposes increasing pressure while preparation stays a safe window',()=>{
  const early=fight('mage'),late=structuredClone(early);early.battle.turn=16;late.battle.turn=32;
  assert.ok(intent(late).damage>intent(early).damage);
  assert.ok(step(late,{type:'battle',id:'fireball'}).state.player.hp<step(early,{type:'battle',id:'fireball'}).state.player.hp);
  late.battle.index=0;assert.equal(intent(late).damage,0);assert.ok(intent(late).preparing);
});
test('a guard preserves a sword chain and a magic attack changes its direction',()=>{
  let s=fight('spellblade');learnSkill(s,'edgeDrive');learnSkill(s,'runeEdge');s.battle.bladeStreak=2;
  s=step(s,{type:'battle',id:'guard'}).state;assert.equal(s.battle.bladeStreak,2);
  s=step(s,{type:'battle',id:'runeEdge'}).state;assert.equal(s.battle.bladeStreak,0);assert.ok(s.battle.runeBonus);
});
test('unavailable, failed and cancelled ads never claim a reward; completion needs verification',async()=>{
  assert.equal((await new CommerceServices().rewardedRefresh()).status,'unavailable');
  assert.equal((await new CommerceServices({ads:{showRewarded:async()=>{throw new Error('network');}}}).rewardedRefresh()).status,'failed');
  assert.equal((await new CommerceServices({ads:{showRewarded:async()=>({completed:true,verified:false})}}).rewardedRefresh()).status,'cancelled');
  assert.equal((await new CommerceServices({ads:{showRewarded:async()=>({completed:true,verified:true,proof:'test-proof'})}}).rewardedRefresh()).status,'earned');
});
test('verified restore and failed restore are adapter tests, not real-store purchases',async()=>{
  const profile={...emptyProfile(),unlockedTalents:['mage','guardian'],removeAds:true};assert.ok(validProfile(profile));
  const restored=await new CommerceServices({store:{restoreVerifiedEntitlements:async()=>profile}}).restore();assert.equal(restored.status,'restored');assert.deepEqual(restored.profile,normalizeProfile(profile));
  assert.equal((await new CommerceServices().restore()).status,'unavailable');
  assert.equal((await new CommerceServices({store:{restoreVerifiedEntitlements:async()=>{throw new Error('network');}}}).restore()).status,'failed');
});

test('mage and magic knight are free, including a profile created before this policy change',()=>{
 const defaults=emptyProfile();assert.deepEqual(defaults.unlockedTalents,['mage','spellblade']);
 const legacy={...defaults,unlockedTalents:['mage','guardian'],gems:41};
 const updated=normalizeProfile(legacy);assert.deepEqual(updated.unlockedTalents,['mage','spellblade','guardian']);assert.equal(updated.gems,41);
});

test('ad-removal and an unexpired travel pass skip only the ad condition, with no permanent run growth',async()=>{
  const {refreshWithoutAd}=await import('../src/services.js');const profile=emptyProfile();
  assert.equal(refreshWithoutAd(profile,100),false);assert.equal(refreshWithoutAd({...profile,removeAds:true},100),true);
  assert.equal(refreshWithoutAd({...profile,monthlyPass:{expiresAt:200}},100),true);
  assert.equal(refreshWithoutAd({...profile,monthlyPass:{expiresAt:50}},100),false);
  assert.equal(validProfile({...profile,monthlyPass:{expiresAt:'never'}}),false);
});
test('store catalog, cancellation, verification and failure remain explicit adapter boundaries',async()=>{
  assert.deepEqual(await new CommerceServices().products(),[]);assert.equal((await new CommerceServices().purchase('tcw.travel30')).status,'unavailable');
  const profile={...emptyProfile(),gems:1200,monthlyPass:{expiresAt:200}};
  const services=new CommerceServices({store:{products:async()=>[{id:'tcw.travel30',localizedPrice:'₩12,900'}],purchaseVerified:async()=>({verified:true,profile})}});
  assert.equal((await services.products())[0].localizedPrice,'₩12,900');assert.equal((await services.purchase('tcw.travel30')).status,'purchased');
  assert.equal((await new CommerceServices({store:{purchaseVerified:async()=>({cancelled:true})}}).purchase('tcw.travel30')).status,'cancelled');
  assert.equal((await new CommerceServices({store:{purchaseVerified:async()=>({profile,verified:false})}}).purchase('tcw.travel30')).status,'failed');
  assert.equal((await new CommerceServices({store:{purchaseVerified:async()=>{throw new Error('offline');}}}).purchase('tcw.travel30')).status,'failed');
});
test('gem rewards and paid talent unlocks need a backend ledger; a mock verified ad alone cannot grant currency',async()=>{
  const ads={showRewarded:async()=>({completed:true,verified:true,proof:'qa-only'})};
  assert.equal((await new CommerceServices({ads}).dailyGems()).status,'unavailable');
  const services=new CommerceServices({ads,ledger:{claimAdReward:async()=>({...emptyProfile(),gems:10}),unlockTalent:async()=>({...emptyProfile(),unlockedTalents:['mage','spellblade','guardian']})}});
  assert.equal((await services.dailyGems()).profile.gems,10);assert.equal((await services.unlockTalent('guardian')).status,'unlocked');
  assert.equal((await services.unlockTalent('mage')).status,'invalid');assert.equal((await new CommerceServices().unlockTalent('guardian')).status,'unavailable');
});

test('enemy intent preserves actionable light, medium, heavy and preparation labels with per-hit damage',()=>{
 const s=fight('mage');s.node=2;s.battle.enemyId='thorn';s.battle.maxHp=s.battle.hp=40;
 s.battle.index=0;assert.equal(intent(s).tier,'중공');
 s.battle.index=1;assert.equal(intent(s).tier,'준비');
 s.battle.index=2;assert.equal(intent(s).tier,'강공');
 s.node=4;s.battle.enemyId='mushroom';s.battle.hp=s.battle.maxHp=58;s.battle.index=2;
 assert.equal(intent(s).tier,'약공');assert.equal(intent(s).hits,2);assert.ok(intent(s).damage>0);
});

test('a turn retains two concise outcome lines while the detailed battle archive is kept',()=>{
 let s=fight('mage');s=step(s,{type:'battle',id:'fireball'}).state;
 assert.equal(s.battle.turnLog.length,2);assert.ok(s.battle.turnLog[0].text.startsWith('파이어볼'));assert.ok(!/강공|중공|약공/.test(s.battle.turnLog[1].text));
 assert.ok(s.battle.turnLog.every(entry=>entry.text.length<35));assert.ok(s.battle.log.length>0);
});
