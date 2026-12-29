// 2026-12-30 (엉성이님 핵심 루프 v2 4·5단계): fusion at max level and enhancement +1~+3 (설계 2절, 5절).
// 78 recipes; a fused skill keeps its slot and its ingredients, hits harder and gains its effect; each enhancement adds
// 10% and +3 doubles the effect. A save from before v2 never sees any of it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun, step, validRun } from '../src/engine.js';
import { SKILLS, PATHS, TALENTS, CORE_ABILITY, talentOf, guardFactor, rewardInfo } from '../src/skills.js';
import { RECIPES, recipeCount, recipeReady, readyRecipes, fusionPower, fusedOf, ENHANCE_MAX, mergeCard } from '../src/fusion.js';

const derived=(talent,i)=>{const s=newRun(11,talent);s.build.actives[TALENTS[talent].start]=3;return step(s,{type:'startShard',index:i}).state;};
const toBattle=s=>{while(s.scene!=='battle')s=step(s,{type:'choose',index:0}).state;return s;};
const pathKey=s=>s.build.path;
function maxAwaken(s){s.build.actives[talentOf(s).start]=5;s.build.passives[PATHS[s.talent][pathKey(s)].ability]=5;return s;}
// Win the current battle at once and return the reward state.
function winNow(s){s=toBattle(s);s.battle.hp=1;let t=s;for(let n=0;n<6&&t.scene==='battle';n++)t=step(t,{type:'battle',id:talentOf(t).start}).state;return t;}

test('78 recipes: 15 awakened basic attacks, 45 legendary skills, 15 awakened defences, 3 common fusions',()=>{
  assert.deepEqual(recipeCount(),{awaken:15,legend:45,guard:15,common:3});assert.equal(Object.keys(RECIPES).length,78);
  for(const [rid,r] of Object.entries(RECIPES)){assert.ok(r.name&&r.text&&r.fx.length,rid);if(r.kind!=='guard')assert.ok(SKILLS[r.skill],rid+' skill');assert.ok(SKILLS[r.trait],rid+' trait');}
});

test('an awakening needs the derived attack at Lv5 and its path trait at Lv5; then it takes the first reward slot',()=>{
  for(const talent of Object.keys(TALENTS))for(let i=0;i<3;i++){
    const s=derived(talent,i),rid='awaken:'+pathKey(s);
    assert.equal(recipeReady(s,rid),false,rid+' not yet');s.build.actives[talentOf(s).start]=5;assert.equal(recipeReady(s,rid),false,rid+' trait missing');
    s.build.passives[PATHS[talent][pathKey(s)].ability]=5;assert.equal(recipeReady(s,rid),true,rid);
  }
  const s=maxAwaken(derived('mage',0)),r=winNow(s);
  assert.equal(r.scene,'reward');assert.equal(r.reward.offers[0],'merge:awaken:'+pathKey(s));assert.ok(validRun(r));
  const info=rewardInfo(r,r.reward.offers[0]);assert.equal(info.kind,'합성');assert.equal(info.title,RECIPES['awaken:'+pathKey(s)].name);
  const t=step(r,{type:'take',index:0}).state;assert.equal(t.build.fused['awaken:'+pathKey(s)],0);assert.ok(validRun(t));
  assert.equal(t.build.actives[talentOf(t).start],5,'the ingredients stay');assert.equal(t.build.passives[PATHS.mage[pathKey(s)].ability],5);
});

test('a fused basic attack hits harder and its effect lands in the real fight',()=>{
  const plain=toBattle(maxAwaken(derived('mage',0)));plain.battle.hp=9999;plain.battle.maxHp=9999;
  const fused=structuredClone(plain);fused.build.fused={['awaken:'+pathKey(plain)]:0};
  assert.ok(fusionPower(fused,talentOf(fused).start)>=1.3);assert.equal(fusionPower(plain,talentOf(plain).start),1);
  const id=talentOf(plain).start,a=step(plain,{type:'battle',id}).state,b=step(fused,{type:'battle',id}).state;
  assert.ok(9999-b.battle.hp>9999-a.battle.hp,'fused '+(9999-b.battle.hp)+' > plain '+(9999-a.battle.hp));
  if(pathKey(plain)==='fire')assert.ok(b.battle.burn>a.battle.burn,'태양 불씨 adds burn');
});

test('a legendary skill needs the skill at Lv5, its path trait at Lv3 and another skill of the same path',()=>{
  const s=derived('mage',0);assert.equal(pathKey(s),'fire');s.build.actives.comet=5;s.build.passives.embers=3;
  assert.equal(recipeReady(s,'legend:comet'),false,'needs a second fire skill');s.build.actives.splitSpark=1;assert.equal(recipeReady(s,'legend:comet'),true);
  s.build.passives.embers=2;assert.equal(recipeReady(s,'legend:comet'),false);
});

test('enhancement: the same card again adds +1~+3 by its grade, up to +3, which doubles the effect; then it stops',()=>{
  const s=maxAwaken(derived('mage',0)),rid='awaken:'+pathKey(s);s.build.fused={[rid]:0};
  assert.equal(readyRecipes(s).includes(rid),false,'a fused recipe is not offered as a fusion again');
  assert.equal(mergeCard(s,()=>.1),'merge:'+rid,'an enhancement shows up now and then');assert.equal(mergeCard(s,()=>.9),null);
  const p0=fusionPower(s,talentOf(s).start);s.build.fused[rid]=2;assert.ok(fusionPower(s,talentOf(s).start)>p0);
  assert.equal(rewardInfo(s,'merge:'+rid).title,RECIPES[rid].name+' +3');s.build.fused[rid]=ENHANCE_MAX;assert.equal(rewardInfo(s,'merge:'+rid),null,'+3 is the top');
  assert.equal(mergeCard(s,()=>.1),null);assert.ok(validRun(s));s.build.fused[rid]=4;assert.equal(validRun(s),false);
});

test('an awakened defence blocks one step more; a boss reward adds the fusion as a fourth card',()=>{
  const s=derived('guardian',0),rid='guard:'+pathKey(s);s.build.basics={guard:3};s.build.passives[CORE_ABILITY.guardian]=5;
  assert.equal(recipeReady(s,rid),true);const before=guardFactor(s);s.build.fused={[rid]:0};assert.ok(guardFactor(s)<before);
  const b=maxAwaken(derived('mage',1));
  const r=structuredClone(winNow(b));r.reward.boss=true;r.reward.offers=[...r.reward.offers.filter(id=>!id.startsWith('merge:')).slice(0,3),'merge:awaken:'+pathKey(b)];assert.ok(validRun(r),'four cards with the fusion last');
});

test('a save from before v2 never sees a fusion card and cannot carry one',()=>{
  const old=maxAwaken(derived('mage',0));delete old.basicPick;assert.deepEqual(readyRecipes(old),[]);assert.equal(mergeCard(old,()=>0),null);
  old.build.fused={'awaken:fire':0};assert.equal(validRun(old),false);
});

test('every fusion effect resolves on the real engine without breaking the run (all 60 skill recipes at +3)',()=>{
  let ran=0;
  for(const [rid,r] of Object.entries(RECIPES)){
    if(r.kind==='guard'||r.talent==='common')continue;
    const s0=newRun(7,r.talent);s0.build.actives[TALENTS[r.talent].start]=3;
    let s=toBattle(step(s0,{type:'startShard',index:Object.keys(PATHS[r.talent]).indexOf(r.path)}).state);
    s.build.actives[r.skill]=s.build.actives[r.skill]||1;s.build.fused={[rid]:3};s.battle.cooldowns={};assert.ok(validRun(s),rid+' set up');
    const t=step(s,{type:'battle',id:r.skill}).state;assert.ok(validRun(t),rid);ran++;
  }
  assert.equal(ran,60);
});
