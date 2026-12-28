import test from 'node:test';
import assert from 'node:assert/strict';
import { ENEMIES } from '../src/content.js';
import { newRun, step, intent, enemyStats, chapter } from '../src/engine.js';

// 2026-12-29 (HQ 06:36): each guardian's second act has one habit of its own that asks for a different answer.
function act2(id,moveName,seed=41){
  let s=newRun(seed,'mage');s=step(s,{type:'choose',index:0}).state;
  s.node=chapter(s).nodes.length-1;s.battle.enemyId=id;s.battle.maxHp=enemyStats(s).maxHp;s.battle.hp=Math.floor(s.battle.maxHp*.4);
  s.player.hp=s.player.maxHp=999;s.supplies.guard=9;
  s.battle.index=ENEMIES[id].phaseTwo.findIndex(m=>m.name===moveName);s.battle.telegraphed=true;s.battle.enemyShield=0;
  assert.equal(intent(s).name,moveName);return s;
}
test('every guardian\'s second act has a habit with its own tag',()=>{
  for(const id of ['spring','summer','autumn','winter'])assert.ok(ENEMIES[id].phaseTwo.some(m=>m.tag),id);
});
test('봄 · an unbroken bloom heals the guardian, never back over the half line',()=>{
  const s=act2('spring','꽃이 만개한다'),before=s.battle.hp,next=step(s,{type:'battle',id:'guard'}).state;
  assert.ok(next.battle.hp>before,'bloom did not heal');assert.ok(next.battle.hp<=Math.floor(next.battle.maxHp*.5));
});
test('여름 · a glare taken unguarded halves the next attack; guarding it does not',()=>{
  const hit=step(act2('summer','눈부신 정오'),{type:'battle',id:'fireball'}).state;assert.equal(hit.battle.dazzled,1);
  const blocked=step(act2('summer','눈부신 정오'),{type:'battle',id:'guard'}).state;assert.ok(!blocked.battle.dazzled);
});
test('겨울 · guarding the ice mirror thickens its armour',()=>{
  // 마력 장막 can dodge the blow outright, so look across seeds: whenever the guarded blow lands, the shield grows.
  let fed=0;for(let seed=41;seed<56;seed++){const g=step(act2('winter','얼음 거울',seed),{type:'battle',id:'guard'}).state;if(g.battle.enemyShield>0)fed++;
    assert.equal(step(act2('winter','얼음 거울',seed),{type:'battle',id:'fireball'}).state.battle.enemyShield,0);}
  assert.ok(fed>0,'guard should feed the shield');
});
