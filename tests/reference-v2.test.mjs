import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newRun,step,intent,actionAvailability,knownSpells,currentNode,validRun,normalizeRun,enemyStats,primarySkill} from '../src/engine.js';
import {CHAPTERS} from '../src/content.js';
import {learnSkill} from '../src/combat-skills.js';
import {SKILLS,skillPool} from '../src/skills.js';
import {encodeSpringSave,decodeSpringSave} from '../trial/journey.js';
import {maxUses,guardCapacity,normalizeResources} from '../src/resources.js';
import {choosePolicy} from './policy.mjs';

function battle(){let s=newRun(1);while(s.scene!=='battle')s=step(s,choosePolicy(s,2)).state;s.build.actives.wardWeave=1;normalizeResources(s);return s;}

test('instant ward spends a charge without advancing the enemy, damage over time, cooldowns or priority',()=>{
  const s=battle();s.battle.priority=1;s.battle.poison=2;s.battle.burn=3;s.battle.burnTurns=3;s.battle.cooldowns.fireball=1;s.battle.stanceGuard=true;
  const before=structuredClone(s),forecast=intent(s),result=step(s,{type:'battle',id:'wardWeave'}),after=result.state;
  assert.equal(after.build.uses.wardWeave,before.build.uses.wardWeave-1);
  for(const key of ['hp','turn','index','poison','burn','burnTurns','priority','stanceGuard'])assert.equal(after.battle[key],before.battle[key],key);
  assert.equal(after.player.hp,before.player.hp);assert.equal(after.battle.cooldowns.fireball,1);assert.equal(after.battle.cooldowns.wardWeave,2);
  assert.deepEqual(intent(after),forecast);assert.ok(after.battle.shield>before.battle.shield);
  assert.ok(result.events.some(e=>e.type==='quick'));assert.ok(!result.events.some(e=>['enemyAttack','enemyPrepare','hit','priority'].includes(e.type)));
  assert.ok(actionAvailability(after,'wardWeave'));assert.equal(after.revision,before.revision+1);
});

test('an instant defense cannot repeatedly tick away its own cooldown or consume a saved extra action',()=>{
  let s=battle();s.battle.priority=1;
  s=step(s,{type:'battle',id:'wardWeave'}).state;assert.equal(s.battle.priority,1);
  assert.throws(()=>step(s,{type:'battle',id:'wardWeave'}));
  s=step(s,{type:'battle',id:'fireball'}).state;
  assert.equal(s.battle.priority,0);assert.equal(s.battle.cooldowns.wardWeave,2);assert.equal(s.battle.turn,1);
});

test('crossing a chapter restores health and every learned limited skill, with growth unchanged',()=>{
  let s=newRun(12);
  while(!['chapter','death'].includes(s.scene))s=step(s,choosePolicy(s,2,{rerolls:'free'})).state;
  assert.equal(s.scene,'chapter');s.player.hp=1;s.supplies.guard=0;s.supplies.focus=0;
  for(const id of Object.keys(s.build.uses))s.build.uses[id]=0;
  const build=structuredClone(s.build),books=[...s.player.books],level=s.player.level;
  s=step(s,{type:'travel'}).state;
  assert.equal(s.player.hp,s.player.maxHp);assert.equal(s.supplies.guard,guardCapacity(s));assert.equal(s.supplies.focus,3);
  assert.deepEqual(s.build.actives,build.actives);assert.deepEqual(s.build.passives,build.passives);assert.deepEqual(s.player.books,books);assert.equal(s.player.level,level);
  for(const id of knownSpells(s))if(id!==primarySkill(s))assert.equal(s.build.uses[id],maxUses(s,id));
});

test('each seasonal segment has twelve steps, with a camp before its final guardian',()=>{
  for(const chapter of CHAPTERS){assert.equal(chapter.nodes.length,12);assert.equal(chapter.nodes[10].type,'story');assert.equal(chapter.nodes[11].enemy,chapter.season);}
});

test('skill rewards have two options, gear rewards three; passive growth reaches seven but active growth keeps its own cap',()=>{
  let s=newRun(10),seen=new Set();
  while(s.scene!=='chapter'&&s.scene!=='death'){
    if(s.reward&&['skill','item'].includes(s.reward.kind)&&!s.reward.offers.some(id=>id.startsWith('path:'))){seen.add(s.reward.kind);assert.equal(s.reward.offers.length,s.reward.kind==='skill'?2:3);assert.equal(new Set(s.reward.offers).size,s.reward.offers.length);const next=step(s,{type:'reroll'}).state;assert.equal(next.reward.kind,s.reward.kind);assert.equal(next.reward.offers.length,s.reward.offers.length);}
    s=step(s,choosePolicy(s,2)).state;
  }assert.deepEqual(seen,new Set(['skill','item']));
  const grown=newRun(1);for(let n=0;n<7;n++)learnSkill(grown,'focusLens');assert.equal(grown.build.passives.focusLens,7);assert.equal(SKILLS.focusLens.maxLevel,7);assert.ok(!skillPool(grown,'passive').some(skill=>skill.id==='focusLens'));assert.throws(()=>learnSkill(grown,'focusLens'));assert.equal(SKILLS.fireball.maxLevel,4);
});

test('an event fight stays on its event step until reward, while avoidance skips the fight and cannot forge a different enemy',()=>{
  let s=newRun(1);s.node=7;
  const avoided=step(step(s,{type:'choose',index:1}).state,{type:'continue'}).state;assert.equal(avoided.node,8);assert.equal(avoided.scene,'story');
  s=step(step(s,{type:'choose',index:0}).state,{type:'continue'}).state;assert.equal(s.node,7);assert.equal(s.battle.fromEvent,true);assert.equal(s.battle.enemyId,'needleRoot');assert.ok(validRun(s));
  const forged=structuredClone(s);forged.battle.enemyId='spring';assert.equal(validRun(forged),false);
  while(s.scene==='battle')s=step(s,choosePolicy(s,2)).state;
  assert.equal(s.reward.kind,'item');assert.ok(decodeSpringSave(encodeSpringSave(s,{enemyId:'needleRoot'})));
  s=step(s,{type:'take',index:0}).state;assert.equal(s.node,8);assert.equal(s.scene,'story');assert.ok(validRun(s));
});

test('a seven-level capacitor can legally retain more than six charges after its device fires',()=>{
  let s=newRun(1,'alchemist');while(s.scene!=='battle')s=step(s,choosePolicy(s,2)).state;
  for(let n=0;n<7;n++)learnSkill(s,'capacitor');
  for(let n=0;n<9;n++)s=step(s,{type:'battle',id:'guard'}).state;
  assert.equal(s.battle.charges,9);assert.ok(validRun(s));assert.deepEqual(normalizeRun(JSON.parse(JSON.stringify(s))),s);
  const forged=structuredClone(s);forged.battle.charges=11;assert.equal(validRun(forged),false);
});

test('late legacy battles retain their health proportion when enemy growth changes, exactly once',()=>{
  const legacy=battle();legacy.stage=3;legacy.node=11;legacy.battle.enemyId='winter';legacy.battle.maxHp=325;legacy.battle.hp=130;delete legacy.balanceVersion;
  const migrated=normalizeRun(legacy);assert.equal(migrated.battle.maxHp,enemyStats(migrated).maxHp);assert.equal(migrated.battle.hp,Math.ceil(migrated.battle.maxHp*.4));assert.ok(validRun(migrated));assert.deepEqual(normalizeRun(migrated),migrated);
  const invalid=structuredClone(legacy);invalid.battle.maxHp=99999;assert.equal(validRun(normalizeRun(invalid)),false);
});

test('sixteen actual pre-expansion saves preserve their scene, health, random state, pending choice and mixed rewards',()=>{
  const fixture=JSON.parse(readFileSync(new URL('./fixtures/pre-v2-saves.json',import.meta.url)));
  assert.equal(fixture.sourceCommit,'6e6a14b');assert.equal(fixture.saves.length,16);
  for(const {stage,node,scene,saved} of fixture.saves){
    const restored=decodeSpringSave(JSON.stringify(saved));assert.ok(restored,stage+':'+node+' '+scene);const s=restored.state;
    assert.equal(s.contentVersion,2);assert.equal(s.scene,scene);assert.equal(currentNode(s).legacyIndex,node);
    // A death save is rebuilt as a fresh run under the current rules, from the same seed.
    if(scene==='death'){assert.equal(s.rng,saved.state.rng);assert.equal(s.talent,saved.state.talent);continue;}
    {const {crit,evade,...player}=s.player;assert.equal(crit,12);assert.equal(evade,5);assert.deepEqual(player,saved.state.player);}assert.equal(s.rng,saved.state.rng);// The retired focus skill is dropped from old builds; nothing else in the build changes.
    const old=saved.state.build,strip=b=>{const {focus:_a,...actives}=b.actives,{focus:_u,...uses}=b.uses||{};return {...b,actives,uses};};
    assert.equal(s.build.actives.focus,undefined);
    // The talent's own ability (2026-12-10) is added at Lv1; nothing else changes.
    if(Object.keys(strip(old).actives).length<=4)assert.deepEqual(strip(s.build),{...strip(old),passives:{resonance:1,...strip(old).passives}});
    else{assert.equal(Object.keys(s.build.actives).length,4);assert.ok(Object.entries(s.build.actives).every(([id,level])=>old.actives[id]===level));assert.deepEqual(s.build.passives,{resonance:1,...old.passives});}if(saved.state.battle){
      // Balance v4 retuned enemy growth: the enemy keeps its health proportion, everything else is untouched.
      // Necromancer/alchemist build fields are added with their empty defaults.
      const {hp,maxHp,toxin,weaken,evade,reagentA,reagentB,telegraphed,calmed,fbStack,seeds,lastSpell,eThorns,eCharge,eLast,hex,eMinions,eDevices,eReagent,poisonKind,...rest}=s.battle;assert.deepEqual({toxin,weaken,evade,reagentA,reagentB,telegraphed,calmed,fbStack,seeds,lastSpell,eThorns,eCharge,eLast,hex,eMinions,eDevices,eReagent,poisonKind},{toxin:0,weaken:0,evade:0,reagentA:false,reagentB:false,telegraphed:false,calmed:false,fbStack:0,seeds:0,lastSpell:'',eThorns:0,eCharge:0,eLast:'',hex:0,eMinions:0,eDevices:0,eReagent:0,poisonKind:''});const {hp:oldHp,maxHp:oldMax,...oldRest}=saved.state.battle;
      assert.deepEqual(rest,oldRest);assert.ok(Math.abs(hp/maxHp-oldHp/oldMax)<.02,'enemy health proportion kept');
    }else assert.equal(s.battle,saved.state.battle);assert.deepEqual(s.reward,saved.state.reward);assert.deepEqual(s.outcome,saved.state.outcome);assert.deepEqual(normalizeRun(s),s);
    assert.deepEqual(decodeSpringSave(encodeSpringSave(s,{enemyId:restored.enemyId})).state,s);
  }
});
