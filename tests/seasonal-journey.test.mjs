import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun,step,currentNode,knownSpells,validRun } from '../src/engine.js';
import { ROUTE,SEASONS } from '../src/content.js';
import { maxUses } from '../src/resources.js';
import { choosePolicy } from './policy.mjs';
import { encodeSpringSave,decodeSpringSave,springStory } from '../trial/journey.js';
import { ART,combatArt,episodeArt,villageArt,forestArt } from '../trial/assets.js';

for(const talent of ['mage','spellblade'])test(talent+': all eight seasons keep legal art and round-trip saves, ending before an invented finale',()=>{
  // Enemies now pick seeded, readable actions instead of fixed loops, so a run can be lost;
  // this checks art/save legality over a full eight-season run, not the win rate.
  // Every attempted run is checked step by step; the first seed the bot carries through all
  // eight seasons also checks the threshold, so retuning enemies does not need a new seed.
  let s,enemyId=null,seen=[];
  for(let seed=1;seed<=40&&s?.scene!=='threshold';seed++){
  s=newRun(seed,talent);enemyId=null;seen=[];
  for(let n=0;n<900&&s.scene!=='threshold'&&s.scene!=='death';n++){
    assert.ok(validRun(s));
    const saved=decodeSpringSave(encodeSpringSave(s,{enemyId}));assert.deepEqual(saved.state,s);
    const keys=episodeArt(talent,s.stage);assert.ok(keys.length<=6);assert.ok(keys.every(key=>ART[key]));
    assert.ok(keys.includes(villageArt(s.stage))&&keys.includes(forestArt(s.stage)));
    if(s.battle){enemyId=s.battle.enemyId;assert.ok(keys.includes(combatArt(talent,enemyId,s.stage)));}
    if(s.scene==='chapter')seen.push(ROUTE[s.stage]);
    if(s.scene==='story'&&s.stage>0){
      const copy=springStory(s);assert.ok(copy.text.every(line=>typeof line==='string'&&line.length>0));
      assert.deepEqual(copy.choices.map(c=>c.effect),currentNode(s).choices.map(c=>c.effect));
      if(s.stage>=4&&s.node===0)assert.equal(copy.text[0],currentNode(s).text[0]);
    }
    s=step(s,choosePolicy(s,2,{rerolls:'free'})).state;
  }
  }
  assert.deepEqual(seen,ROUTE);assert.equal(s.scene,'threshold');
  assert.deepEqual(s.player.books,['spring','summer','autumn','winter']);
  assert.deepEqual(s.completed,[0,1,2,3,4,5,6,7]);
  assert.deepEqual(decodeSpringSave(encodeSpringSave(s,{enemyId})).state,s);
  assert.equal(combatArt(talent,'winter',4),combatArt(talent,'winter',3));
  assert.equal(combatArt(talent,'autumn',5),combatArt(talent,'autumn',2));
  assert.equal(combatArt(talent,'summer',6),combatArt(talent,'summer',1));
  assert.equal(combatArt(talent,'spring',7),combatArt(talent,'spring',0));
  assert.equal(combatArt(talent,'winter',2),null);
});

test('an owned book can be learned at a chapter stop through an explicit replacement, never mid-battle',()=>{
  let s=newRun(1);
  for(let n=0;n<400&&!(s.scene==='chapter'&&s.stage===3);n++)s=step(s,choosePolicy(s,2,{rerolls:'free'})).state;
  assert.equal(s.stage,3);assert.equal(s.scene,'chapter');assert.equal(knownSpells(s).length,4);
  assert.ok(s.player.books.includes('winter'));assert.ok(!s.build.actives.frost);
  const before=structuredClone(s);
  assert.throws(()=>step(s,{type:'studyBook',season:'winter'}));
  assert.throws(()=>step(s,{type:'studyBook',season:'winter',replace:'fireball'}));
  assert.throws(()=>step(s,{type:'studyBook',season:'unknown',replace:'comet'}));
  assert.deepEqual(s,before);
  const replaced=knownSpells(s).find(id=>id!=='fireball');
  s=step(s,{type:'studyBook',season:'winter',replace:replaced}).state;
  assert.equal(s.build.actives.frost,1);assert.ok(!s.build.actives[replaced]);assert.equal(knownSpells(s).length,4);
  assert.equal(s.build.uses.frost,maxUses(s,'frost'));assert.deepEqual(s.player,before.player);
  assert.throws(()=>step(s,{type:'studyBook',season:'winter',replace:'ashBrand'}));
  s=step(s,{type:'travel'}).state;
  while(s.scene!=='battle')s=step(s,choosePolicy(s,2)).state;
  assert.throws(()=>step(s,{type:'studyBook',season:'winter',replace:'ashBrand'}));
});

test('seasonal book learning never grants a missing book or upgrades an existing spell',()=>{
  let s=newRun(2);
  while(s.scene!=='chapter')s=step(s,choosePolicy(s,2)).state;
  assert.throws(()=>step(s,{type:'studyBook',season:'winter'}));
  assert.throws(()=>step(s,{type:'studyBook',season:'spring'}));
  assert.deepEqual(s.player.books,['spring']);assert.equal(s.build.actives[SEASONS.spring.spell],1);
});
