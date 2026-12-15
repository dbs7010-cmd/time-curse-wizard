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

test('the first knight victory offers a real choice of basic attack: blade, spell-blade or counter',()=>{
  for(let seed=1;seed<=30;seed++){
    const s=reach(newRun(seed,'spellblade'),s=>s.scene==='reward');
    assert.equal(s.node,1);assert.deepEqual(s.reward.offers,['path:blade','path:link','path:counter']);
    assert.deepEqual(knownSpells(s),['arcslash']);
    assert.deepEqual(knownSpells(step(s,{type:'take',index:0}).state),['arcslash']);
    assert.deepEqual(knownSpells(step(s,{type:'take',index:1}).state),['spellEdge']);
    assert.deepEqual(knownSpells(step(s,{type:'take',index:2}).state),['counterCut']);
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
  // The first seed whose spring the bot clears (this checks saves, not the win rate).
  let s;for(let seed=12;seed<60&&s?.scene!=='chapter';seed++){s=createSpringRun(seed,talent);for(let n=0;n<200&&!['chapter','death'].includes(s.scene);n++)s=step(s,choosePolicy(s,2,{rerolls:false})).state;}
  assert.equal(s.scene,'chapter');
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
  s=reach(s,s=>s.scene==='battle');s.revives=2;s.player.hp=1;s.player.armor=0;s.battle.hp=s.battle.maxHp=999;
  for(let n=0;n<60&&s.scene==='battle';n++)s=step(s,{type:'battle',id:actionAvailability(s,'guard')?primarySkill(s):'guard'}).state;
  assert.equal(s.scene,'death');assert.equal(s.stage,0);
  const expected=newRun(s.rng,talent);expected.scene='death';assert.deepEqual(s,expected);
  assert.deepEqual(decodeSpringSave(encodeSpringSave(s)).state,expected);
  assert.ok(validRun({...s,scene:'story'}));
});

test('summer presentation uses the selected starting skill and only the current seasonal art set',()=>{
  const s=createSpringRun(12,'spellblade');s.stage=1;s.node=2;
  assert.equal(springStory(s).choices.length,2);
  for(const enemy of NORMAL_ENEMIES)assert.ok(combatArt('mage',enemy,1));
  assert.equal(combatArt('mage','summer',1),'mageSummerGuardian');
  assert.equal(combatArt('mage','autumn',8),null);
  assert.equal(episodeArt('mage',1).length,6);
  assert.ok(!episodeArt('mage',1).includes('mageThorn'));
});
