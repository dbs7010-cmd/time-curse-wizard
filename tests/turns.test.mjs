import test from 'node:test';
import assert from 'node:assert/strict';
import { step, intent } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import { TALENTS, guardOf, TALENT_GUARDS } from '../src/skills.js';

function battle(talent,pick=null){let s=newRun(77,talent);if(pick!==null){s.build.actives[TALENTS[talent].start]=3;s=step(s,{type:'startShard',index:pick}).state;}while(s.scene!=='battle')s=step(s,s.scene==='story'?{type:'choose',index:0}:{type:'continue'}).state;s.battle.hp=s.battle.maxHp=9999;s.battle.priority=0;return s;}

test('turn-based: the enemy move is shown from the first turn, and every action is answered by exactly one enemy move',()=>{
  for(const talent of Object.keys(TALENTS)){
    let s=battle(talent);assert.equal(s.battle.telegraphed,true,talent+' shows its first move at once');
    for(let i=0;i<8&&s.scene==='battle';i++){
      const r=step(s,{type:'battle',id:TALENTS[talent].start});
      assert.ok(!r.events.some(e=>e.type==='enemyTell'),'no empty reveal turn');
      assert.ok(r.events.some(e=>['enemyAttack','enemyPrepare','stun'].includes(e.type)),talent+' turn '+i+': the enemy acts');
      assert.equal(r.state.battle?.telegraphed??true,true);s=r.state;s.player.hp=s.player.maxHp;
    }
  }
});
test('each talent has its own defense skill with its own effect',()=>{
  assert.equal(new Set(Object.values(TALENT_GUARDS).map(g=>g.name)).size,5);
  const after=talent=>{const s=battle(talent);return step(s,{type:'battle',id:'guard'}).state;};
  const g=step(battle('guardian'),{type:'battle',id:'guard'});
  assert.ok(g.state.battle.shield>=4||g.events.some(e=>e.absorbed>0),'버티기 builds shield');
  assert.ok(after('alchemist').battle.evade>=1,'연막 gives evasion');
  // 2026-12-30: the defence comes with the picked basic attack; the 비전 bolt brings 마력 장막.
  assert.ok(step(battle('mage',1),{type:'battle',id:'guard'}).state.battle.casts>=1,'마력 장막 fills resonance');
  assert.equal(guardOf({talent:'necromancer'}).name,'뼈 방벽');
});
test('the necromancer starts with 시체 돌격, and an old 시드는 매듭 save becomes it',async()=>{
  const {normalizeRun,validRun}=await import('../src/engine.js');
  const s=newRun(5,'necromancer');assert.deepEqual(s.build.actives,{boneCharge:1});
  const old=structuredClone(s);old.build.actives={wither:2};const m=normalizeRun(old);
  assert.deepEqual(m.build.actives,{boneCharge:2});assert.ok(validRun(m));
});
