import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun, step, knownSpells, validRun, actionAvailability, primarySkill } from '../src/engine.js';
import { SKILLS, skillReadiness } from '../src/skills.js';
import { NORMAL_ENEMIES } from '../src/content.js';
import { choosePolicy } from './policy.mjs';
import { createSpringRun, encodeSpringSave, decodeSpringSave, springStory } from '../trial/journey.js';
import { combatArt, episodeArt } from '../trial/assets.js';

function reach(state, predicate, path=2){
  for(let n=0;n<200&&!predicate(state)&&state.scene!=='death';n++)state=step(state,choosePolicy(state,path,{rerolls:false})).state;
  assert.ok(predicate(state),'legal decisions must reach the requested checkpoint');return state;
}

test('the first knight victory offers a real magic-versus-blade decision without granting either',()=>{
  for(let seed=1;seed<=30;seed++){
    const s=reach(newRun(seed,'spellblade'),s=>s.scene==='reward');
    assert.equal(s.node,2);assert.match(s.reward.offers[0],/^skill:runeEdge:/);
    assert.equal(SKILLS[s.reward.offers[1].split(':')[1]].kind,'blade');
    assert.deepEqual(knownSpells(s),['arcslash']);
    const blade=step(s,{type:'take',index:1}).state;
    assert.equal(blade.build.actives.runeEdge,undefined);
    const magic=step(s,{type:'take',index:0}).state;
    assert.equal(magic.build.actives.runeEdge,1);assert.equal(magic.player.level,blade.player.level);
    const redraw=step(s,{type:'reroll'}).state;
    assert.ok(redraw.reward.offers.every(id=>!s.reward.offers.includes(id)));
    assert.equal(redraw.reward.rerolls,0);assert.deepEqual(knownSpells(redraw),['arcslash']);
  }
});

test('passive readiness distinguishes an attacking spell from a heal and a summon',()=>{
  const s=newRun(12,'spellblade');
  assert.deepEqual(skillReadiness(s,'pairedRunes'),{ready:false,note:'공격 마법 필요'});
  s.build.actives.mend=1;assert.equal(skillReadiness(s,'pairedRunes').ready,false);
  s.build.actives.runeEdge=1;assert.equal(skillReadiness(s,'pairedRunes').ready,true);
  assert.equal(skillReadiness(s,'wispChorus').ready,false);
  s.build.actives.boneWisp=1;assert.equal(skillReadiness(s,'wispChorus').ready,true);
  assert.equal(skillReadiness(s,'blastSalt').ready,false);
  s.build.actives.detonate=1;assert.equal(skillReadiness(s,'blastSalt').ready,true);
  assert.deepEqual(skillReadiness(s,'ironSkin'),{ready:true,note:''});
});

for(const talent of ['mage','spellblade'])test(talent+': summer travels, random enemy identity and death preserve the save boundary',()=>{
  let s=reach(createSpringRun(12,talent),s=>s.scene==='chapter');
  const springBook=structuredClone(s.player.books);
  s=step(s,{type:'travel'}).state;
  assert.equal(s.stage,1);assert.equal(s.node,0);assert.deepEqual(s.player.books,springBook);
  assert.deepEqual(decodeSpringSave(encodeSpringSave(s)).state,s);
  s=reach(s,s=>s.scene==='battle');
  assert.ok(NORMAL_ENEMIES.includes(s.battle.enemyId));
  const enemyId=s.battle.enemyId;
  assert.ok(combatArt(talent,enemyId,1).startsWith(talent==='mage'?'mageSummer':'knightSummer'));
  assert.deepEqual(decodeSpringSave(encodeSpringSave(s)).state,s);
  s=reach(s,s=>s.scene==='reward');
  const loaded=decodeSpringSave(encodeSpringSave(s,{enemyId}));
  assert.equal(loaded.enemyId,enemyId);assert.deepEqual(loaded.state,s);
  assert.throws(()=>step(s,{type:'reroll'}));
  // A dead summer run must become a clean first spring, never a summer checkpoint.
  s=step(s,{type:'restReward'}).state;
  s=reach(s,s=>s.scene==='battle');s.player.hp=1;s.player.armor=0;s.battle.hp=s.battle.maxHp=999;
  for(let n=0;n<60&&s.scene==='battle';n++)s=step(s,{type:'battle',id:actionAvailability(s,'guard')?primarySkill(s):'guard'}).state;
  assert.equal(s.scene,'death');assert.equal(s.stage,0);
  const expected=newRun(s.rng,talent);expected.scene='death';assert.deepEqual(s,expected);
  assert.deepEqual(decodeSpringSave(encodeSpringSave(s)).state,expected);
  assert.ok(validRun({...s,scene:'story'}));
});

test('summer presentation uses the selected starting skill and only the current seasonal art set',()=>{
  const s=createSpringRun(12,'spellblade');s.stage=1;s.node=9;
  assert.equal(springStory(s).choices[0].label,'기본 공격을 다듬는다');
  assert.equal(springStory(s).choices[0].reward,'train');
  for(const enemy of NORMAL_ENEMIES)assert.ok(combatArt('mage',enemy,1));
  assert.equal(combatArt('mage','summer',1),'mageSummerGuardian');
  assert.equal(combatArt('mage','autumn',8),null);
  assert.equal(episodeArt('mage',1).length,6);
  assert.ok(!episodeArt('mage',1).includes('mageThorn'));
});
