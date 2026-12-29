import test from 'node:test';
import assert from 'node:assert/strict';
import { step } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import { UNLOCKS, isUnlocked, opensFrom, skillPool, SKILLS } from '../src/skills.js';
import { choosePolicy } from './policy.mjs';

test('every linked pick names real skills of its own talent',()=>{
  for(const [id,need] of Object.entries(UNLOCKS)){assert.ok(SKILLS[id],id);for(const k of need)if(k!=='raised'){assert.ok(SKILLS[k],k);assert.equal(SKILLS[k].talent,SKILLS[id].talent,id+'<'+k);}}
});

test('a payoff never turns up before the pick that opens it',()=>{
  for(const talent of ['mage','spellblade','guardian','necromancer','alchemist'])for(let seed=1;seed<=4;seed++){
    let s=newRun(seed*13,talent,1);
    for(let n=0;n<900&&!['finale','death'].includes(s.scene);n++){
      if(s.scene==='reward'&&['skill','item','passive'].includes(s.reward.kind))for(const id of s.reward.offers){const k=id.split(':')[1]||id;if(UNLOCKS[k]&&!s.build.actives[k]&&!s.build.passives[k])assert.ok(isUnlocked(s,k),talent+' offered '+id+' in '+s.reward.kind+' too early');}
      s=step(s,choosePolicy(s,seed%3,{rerolls:'free'})).state;
    }
  }
});

test('raising a corpse opens 시체 방패',()=>{
  const s=newRun(5,'necromancer');s.minions=[];s.build.path='corpse';
  assert.equal(isUnlocked(s,'corpseThrone'),false);assert.ok(!skillPool(s,'passive').includes('corpseThrone'));
  s.flags.raised=true;assert.ok(isUnlocked(s,'corpseThrone'));assert.ok(skillPool(s,'passive').includes('corpseThrone'));
  const m=newRun(5,'mage');m.build.path='fire';assert.ok(opensFrom(m,'ashBrand').includes('comet'));
});
