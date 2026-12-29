import test from 'node:test';
import assert from 'node:assert/strict';
import { step, validRun } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import { scoreParts, runScore, SCORE } from '../src/score.js';
import { choosePolicy } from './policy.mjs';

test('a run scores its foes, guardians (later lands worth more), the ending and achievements, times the difficulty',()=>{
  const s=newRun(3,'mage',3);assert.equal(runScore(s),0);
  s.flags.kills=4;s.completed=[0,1];assert.equal(runScore(s),Math.round((40+100+200)*1.6));
  s.scene='finale';s.stage=3;s.completed=[0,1,2,3];assert.equal(scoreParts(s,{achievements:2}).total,Math.round((40+1000+SCORE.ending+400)*1.6));
});

test('ordinary wins count toward the score as the run goes',()=>{
  let s=newRun(11,'spellblade',1);
  for(let n=0;n<200&&!(s.flags.kills>=2);n++)s=step(s,choosePolicy(s,1)).state;
  assert.ok(s.flags.kills>=2);assert.ok(runScore(s)>0);
});

import { trackRun, rankCheck, RANK_RULES } from '../src/score.js';
test('real runs pass the ranking check at every save; forged jumps, skipped lands and rushed runs do not',()=>{
  let passed=0,ended=false;
  for(const [seed,talent] of [[5,'mage'],[9,'guardian'],[21,'necromancer']]){
    let s=newRun(seed,talent,1),track=null,t=0;
    for(let n=0;n<3000&&s.scene!=='finale'&&!s.dead;n++){
      s=step(s,choosePolicy(s,1)).state;t+=RANK_RULES.msPerLand;track=trackRun(track,s,t);
      if(s.dead||s.scene==='dead'||s.scene==='death')break;
      const r=rankCheck(s,track,t);assert.ok(r.ok,talent+' stage '+s.stage+' node '+s.node+' '+r.reason);passed++;
    }
    if(s.scene==='finale')ended=true;
  }
  assert.ok(passed>50);
  const s=newRun(3,'mage',3);const forged={...s,stage:3,scene:'finale',completed:[0,1,2,3],flags:{...s.flags,kills:20}};
  assert.equal(rankCheck(forged,trackRun(null,forged,0),10*60_000).reason,'skipped');
  let tr=null;for(let st=0;st<=3;st++)tr=trackRun(tr,{...forged,stage:st},st*1000);
  assert.equal(rankCheck(forged,tr,5000).reason,'fast');
  assert.ok(rankCheck(forged,tr,10*60_000).ok);
  assert.equal(rankCheck({...forged,flags:{kills:99}},tr,10*60_000).reason,'kills');
  assert.equal(rankCheck({...forged,completed:[0,3]},tr,10*60_000).reason,'order');
  assert.equal(rankCheck(forged,tr,10*60_000,['spellblade']).reason,'talent');
});

import { revivesLeft, reviveHp } from '../src/engine.js';
test('a fallen hero can rise twice a run, then the run ends for good; giving up ends it at once',()=>{
  let s=newRun(7,'mage',5),rose=0;
  for(let i=0;i<4000&&s.scene!=='death'&&s.scene!=='finale';i++){
    if(s.battle?.fallen){assert.equal(s.player.hp,0);if(revivesLeft(s)>0){s=step(s,{type:'revive'}).state;rose++;assert.equal(s.player.hp,Math.max(1,Math.ceil(s.player.maxHp*reviveHp(s))));continue;}}
    s=step(s,choosePolicy(s,0,{revive:true})).state;
  }
  assert.ok(rose<=2);
  if(s.scene==='death')assert.equal(rose,2);
  let t=newRun(9,'mage',5);for(let i=0;i<4000&&!t.battle?.fallen&&!['death','finale'].includes(t.scene);i++)t=step(t,choosePolicy(t,0)).state;
  if(t.battle?.fallen){assert.throws(()=>step(t,{type:'battle',id:'fireball'}));assert.equal(step(t,{type:'giveUp'}).state.scene,'death');}
});

test('the blow that fells a hero ends the enemy turn: a revived hero faces its next move, not the same blow again',()=>{
  let checked=0;
  for(const [seed,talent,difficulty] of [[7,'mage',5],[9,'mage',5],[11,'spellblade',5],[13,'spellblade',4],[15,'necromancer',5],[17,'alchemist',5]]){
    let s=newRun(seed,talent,difficulty);
    for(let i=0;i<4000&&!['death','finale'].includes(s.scene);i++){
      if(s.battle?.fallen){if(revivesLeft(s)>0){s=step(s,{type:'revive'}).state;continue;}break;}
      const before=structuredClone(s),next=step(s,choosePolicy(s,0,{revive:true})).state;
      if(next.battle?.fallen&&!before.battle?.fallen&&before.battle){
        assert.equal(next.battle.turn,before.battle.turn+1,'the turn moves on after the fatal blow');
        assert.equal(next.battle.charged,false,'a charged blow is spent once it lands');
        assert.equal(next.battle.telegraphed,true,'the next move is shown at once');
        checked++;
      }
      s=next;
    }
  }
  assert.ok(checked>0,'at least one fall was checked');
});

import { PART_TWO_START } from '../src/engine.js';
import { CORE_ABILITY } from '../src/skills.js';
test('proposal C: only a new second-story spellblade starts with its core ability grown',()=>{
  const two=newRun(5,'spellblade',5,2);assert.equal(two.build.passives[CORE_ABILITY.spellblade],PART_TWO_START.spellblade.core);assert.ok(validRun(two));
  assert.equal(newRun(5,'spellblade',5,1).build.passives[CORE_ABILITY.spellblade],1,'the first story is unchanged');
  for(const talent of ['mage','guardian','necromancer','alchemist'])assert.equal(newRun(5,talent,5,2).build.passives[CORE_ABILITY[talent]],1,talent+' is unchanged');
});
