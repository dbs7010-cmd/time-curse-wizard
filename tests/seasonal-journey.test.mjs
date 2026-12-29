import test from 'node:test';
import assert from 'node:assert/strict';
import { step, currentNode, knownSpells, validRun } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import { ROUTE,SEASONS } from '../src/content.js';
import { maxUses } from '../src/resources.js';
import { choosePolicy } from './policy.mjs';
import { encodeSpringSave,decodeSpringSave,springStory } from '../trial/journey.js';
import { ART,combatArt,episodeArt,villageArt,forestArt } from '../trial/assets.js';

for(const talent of ['mage','spellblade'])test(talent+': both parts keep legal art and round-trip saves across all eight lands',()=>{
  // Enemies now pick seeded, readable actions instead of fixed loops, so a run can be lost;
  // this checks art/save legality over a full eight-season run, not the win rate.
  // Every attempted run is checked step by step; the first seed the bot carries through all
  // eight seasons also checks the threshold, so retuning enemies does not need a new seed.
  let s,enemyId=null,seen=[];const books=[];
  for(const part of [1,2]){const goal=part===1?'finale':'threshold';const before=seen.length;
  for(let seed=1;seed<=40&&s?.scene!==goal;seed++){
  s=newRun(seed,talent,1,part);enemyId=null;seen.length=before;
  for(let n=0;n<900&&s.scene!==goal&&s.scene!=='death';n++){
    assert.ok(validRun(s));
    const saved=decodeSpringSave(encodeSpringSave(s,{enemyId}));assert.deepEqual(saved.state,s);
    const keys=episodeArt(talent,s.stage);assert.ok(keys.length<=6);assert.ok(keys.every(key=>ART[key]));
    assert.ok(keys.includes(villageArt(s.stage))&&keys.includes(forestArt(s.stage)));
    if(s.battle){enemyId=s.battle.enemyId;assert.ok(keys.includes(combatArt(talent,enemyId,s.stage)));}
    if(s.scene==='chapter'&&seen.length===s.stage)seen.push(ROUTE[s.stage]);
    if(s.scene==='story'&&s.stage>0){
      const copy=springStory(s);assert.ok(copy.text.every(line=>typeof line==='string'&&line.length>0));
      assert.deepEqual(copy.choices.map(c=>c.effect),currentNode(s).choices.map(c=>c.effect));
      if(s.stage>=4&&s.node===0)assert.equal(copy.text[0],currentNode(s).text[0]);
    }
    s=step(s,choosePolicy(s,2,{rerolls:'free'})).state;
  }
  }
  assert.equal(s.scene,goal);books.push(s.player.books.length);}
  assert.deepEqual(seen,ROUTE);assert.deepEqual(books,[4,4]);
  assert.deepEqual(s.completed,[4,5,6,7]);
  assert.deepEqual(decodeSpringSave(encodeSpringSave(s,{enemyId})).state,s);
  assert.equal(combatArt(talent,'winter',4),combatArt(talent,'winter',3));
  assert.equal(combatArt(talent,'autumn',5),combatArt(talent,'autumn',2));
  assert.equal(combatArt(talent,'summer',6),combatArt(talent,'summer',1));
  assert.equal(combatArt(talent,'spring',7),combatArt(talent,'spring',0));
  assert.equal(combatArt(talent,'winter',2),null);
});

test('skills are chosen only after battles: a chapter stop cannot teach a book spell',()=>{
  let s=newRun(2); // a seed whose spring the bot clears (2026-12-30 free picks)
  for(let n=0;n<400&&!(s.scene==='chapter'&&s.stage===3);n++)s=step(s,choosePolicy(s,2,{rerolls:'free'})).state;
  assert.equal(s.scene,'chapter');
  const before=structuredClone(s);
  assert.throws(()=>step(s,{type:'studyBook',season:'winter',replace:knownSpells(s).find(id=>id!=='fireball')}));
  assert.deepEqual(s,before);
});

