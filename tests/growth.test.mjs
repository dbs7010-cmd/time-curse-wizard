// 2026-12-30 (민건님 17:52 · 사용자 17:54): the growth loop. A new run starts with the talent's own basic attack and
// defence, picks one 시간의 흔적 (an omen with two stats rolled for the run), learns skills and items only from battle
// rewards, and two related traits at Lv7 can fuse (공명) into a combo that changes what the player does.
import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun, step, startShardOffers, validRun, normalizeRun, comboActions } from '../src/engine.js';
import { TALENTS, TALENT_GUARDS, talentOf, guardOf, levelCap, passiveLevel, rewardInfo, SKILLS } from '../src/skills.js';
import { EQUIPMENT } from '../src/builds.js';
import { FATE_KEYS, fateStats, itemStats } from '../src/fate.js';
import { hasCombo, pairReady, COMBOS } from '../src/combos.js';
import { readyRecipes } from '../src/fusion.js';

const fate=(s,i=0)=>step(s,{type:'startShard',index:i}).state;
function toReward(s){for(let i=0;i<60&&s.scene!=='reward';i++){s=step(s,s.scene==='battle'?{type:'battle',id:talentOf(s).start}:s.scene==='story'?{type:'choose',index:0}:{type:'continue'}).state;if(s.scene==='death')throw new Error('fell');}return s;}

test('a new run holds the talent\'s own basic attack and defence and asks only for 시간의 흔적',()=>{
  for(const talent of Object.keys(TALENTS)){
    const s=newRun(5,talent);assert.equal(s.growth,1);
    assert.deepEqual(Object.keys(s.build.actives),[TALENTS[talent].start],'only the basic attack');
    assert.equal(guardOf(s).kind,TALENT_GUARDS[talent].kind,'the talent\'s own defence');
    const cards=startShardOffers(s);assert.equal(cards.length,3);assert.ok(cards.every(id=>id.startsWith('fate:')),cards.join());
    assert.deepEqual(cards.map(id=>id.slice(5)).sort(),[...FATE_KEYS].sort());
    assert.deepEqual(startShardOffers(newRun(5,talent)),cards,'the same run shows the same cards');
    const t=fate(s,1),key=cards[1].slice(5);assert.equal(t.fate,key);assert.equal(t.omen,key);assert.deepEqual(startShardOffers(t),[]);assert.ok(validRun(t));
    assert.deepEqual(Object.keys(t.build.actives),[TALENTS[talent].start],'no skill is handed out at the start');
    assert.equal(t.minions?.length||0,talent==='necromancer'?1:0,'only the corpse attack starts with a corpse');
    assert.ok(validRun(normalizeRun(structuredClone(t))),'save and load');
  }
});

test('two runs roll different stats on the same 흔적; the card shows exactly what is added',()=>{
  const a=newRun(11,'mage'),b=newRun(12,'mage');
  assert.notDeepEqual(FATE_KEYS.map(k=>fateStats(a,k)),FATE_KEYS.map(k=>fateStats(b,k)));
  const at=startShardOffers(a).indexOf('fate:drySand'),stats=fateStats(a,'drySand'),before={...a.player},t=fate(a,at);
  for(const [k,n] of Object.entries(stats))assert.equal(t.player[k],before[k]+n,k);
  assert.equal(Object.keys(stats).length,2);
});

test('an old script that skips the cards takes the first 흔적 and walks on',()=>{
  const s=newRun(8,'spellblade'),first=startShardOffers(s)[0].slice(5),t=step(s,{type:'choose',index:0}).state;
  assert.equal(t.fate,first);assert.ok(validRun(t));
});

test('the first victory brings three reward cards: skills and an item that adds stats and a trait level',()=>{
  for(const talent of Object.keys(TALENTS)){
    let s=toReward(fate(newRun(21,talent)));assert.equal(s.reward.offers.length,3,talent);
    // A necromancer's third card can be the fallen enemy's corpse; a refresh then shows the item card.
    if(!s.reward.offers.some(id=>EQUIPMENT[id])&&s.reward.offers.includes('corpse:raise'))s=step(s,{type:'reroll'}).state;
    const item=s.reward.offers.find(id=>EQUIPMENT[id]),skill=s.reward.offers.find(id=>rewardInfo(s,id)?.type==='active');assert.ok(item&&skill,talent+' '+s.reward.offers);
    const it=EQUIPMENT[item],lv=s.build.passives[it.passive]||0,stats=itemStats(it),before={...s.player};
    const t=step(s,{type:'take',index:s.reward.offers.indexOf(item)}).state;assert.ok(t.build.passives[it.passive]>lv);
    for(const [k,n] of Object.entries(stats))if(k!=='maxHp')assert.equal(t.player[k],Math.min(k==='crit'?60:k==='evade'?40:k==='armor'?20:300,before[k]+n),talent+' '+k);else assert.equal(t.player.maxHp,before.maxHp+n);
    const u=step(s,{type:'take',index:s.reward.offers.indexOf(skill)}).state;assert.ok(Object.keys(u.build.actives).length===2,'a skill learned from the reward');assert.ok(validRun(u));
  }
});

test('the free refresh shows new cards once in the first spring; then it needs gems; a reload keeps the same state',()=>{
  let s=toReward(fate(newRun(31,'mage')));const before=[...s.reward.offers];
  const t=step(s,{type:'reroll'}).state;assert.notDeepEqual(t.reward.offers,before);assert.equal(t.reward.rerolls,0);
  assert.throws(()=>step(t,{type:'reroll'}),/무료 새로고침/);
  const n=normalizeRun(structuredClone(t));assert.deepEqual(n.reward.offers,t.reward.offers);assert.equal(n.reward.rerolls,0);
});

test('traits climb Lv1~7 on their own numbers',()=>{
  const s=fate(newRun(5,'mage'));assert.equal(levelCap(s,'embers'),7);s.build.passives.embers=6;assert.equal(passiveLevel(s,'embers'),6);
  s.build.passives.embers=7;assert.ok(validRun(s));s.build.passives.embers=8;assert.ok(!validRun(s));
});

test('two related traits at Lv7 put a 공명 card in the next battle reward; taking it switches the combo on in battle',()=>{
  let s=fate(newRun(41,'mage'));s.build.passives.embers=7;s.build.passives.frostHeart=6;
  assert.ok(!pairReady(s,'steam'));assert.deepEqual(readyRecipes(s),[]);
  s.build.passives.frostHeart=7;assert.ok(pairReady(s,'steam'));assert.ok(!hasCombo(s,'steam'),'not on until taken');
  s=toReward(s);const at=s.reward.offers.indexOf('merge:pair:steam');assert.ok(at>=0,'공명 card offered: '+s.reward.offers);
  assert.equal(rewardInfo(s,'merge:pair:steam').title,COMBOS.steam.name);
  const t=step(s,{type:'take',index:at}).state;assert.ok(hasCombo(t,'steam'));assert.ok(validRun(t));assert.ok(validRun(normalizeRun(structuredClone(t))));
  // In battle: the combo's own button shows up when the enemy is frozen and burning (a real change of play).
  let b=t;for(let i=0;i<40&&b.scene!=='battle';i++)b=step(b,b.scene==='story'?{type:'choose',index:0}:b.scene==='reward'?{type:'restReward'}:{type:'continue'}).state;
  assert.equal(b.scene,'battle');b.battle.frozen=1;b.battle.chill=5;b.battle.burn=6;b.battle.burnTurns=3;assert.ok(comboActions(b).includes(COMBOS.steam.action),'증기 폭발 button');
  const v2=newRun(41,'mage',undefined,undefined,{growth:false});v2.build.passives.embers=2;v2.build.passives.frostHeart=2;assert.ok(hasCombo(v2,'steam'),'a v2 save keeps its own combo rule');
});

test('a v2 save (no growth flag) keeps its start picks',()=>{
  const s=newRun(5,'mage',undefined,undefined,{growth:false});assert.equal(s.growth,undefined);assert.ok(startShardOffers(s).every(id=>id.startsWith('basic:')));
});

test('the 흔적 cards can be redrawn once, free: new numbers, then no more; the pick and the save keep working',async()=>{
  const {fateRefreshesLeft}=await import('../src/fate.js');
  const s=newRun(5,'mage');assert.equal(fateRefreshesLeft(s),1);const before=startShardOffers(s).map(id=>JSON.stringify(fateStats(s,id.slice(5))));
  const t=step(s,{type:'rerollFate'}).state;assert.equal(fateRefreshesLeft(t),0);assert.notDeepEqual(startShardOffers(t).map(id=>JSON.stringify(fateStats(t,id.slice(5)))),before);
  assert.throws(()=>step(t,{type:'rerollFate'}),/새로고침/);assert.ok(validRun(t));assert.ok(validRun(normalizeRun(structuredClone(t))));
  const u=fate(t,2),key=startShardOffers(t)[2].slice(5),st=fateStats(t,key);assert.equal(u.fate,key);for(const [k,n] of Object.entries(st))assert.equal(u.player[k],t.player[k]+n);
  assert.throws(()=>step(u,{type:'rerollFate'}),/흔적/);assert.ok(validRun(u));
  const old=newRun(5,'mage');assert.deepEqual(startShardOffers(old).map(id=>JSON.stringify(fateStats(old,id.slice(5)))),before,'the first draw is unchanged');
});
