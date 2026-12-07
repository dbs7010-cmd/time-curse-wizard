import test from 'node:test';
import assert from 'node:assert/strict';
import { ENEMIES, SEASON_ROSTERS, ROUTE, MOVE_TELLS } from '../src/content.js';
import { newRun, step, enemyStats, validRun, chapter, normalizeRun } from '../src/engine.js';
import INDEX from '../art-runtime/index.js';

test('every season has ten distinct ordinary creatures, each with its own drawing and returned form',()=>{
  const all=Object.values(SEASON_ROSTERS).flat();
  assert.equal(new Set(all).size,40);
  for(const [season,ids] of Object.entries(SEASON_ROSTERS)){
    assert.equal(ids.length,10);
    for(const id of ids){
      const e=ENEMIES[id];assert.ok(e&&!e.boss,id);assert.ok(e.description,id);assert.equal(e.pattern.length,3,id);
      assert.ok(INDEX.monsters[season+'-'+id],id+' drawing');assert.ok(INDEX.monsters[season+'-'+id+'-returned'],id+' returned drawing');
      for(const move of e.pattern){assert.ok(move.tell&&move.tell.length<=45,move.name);assert.equal(MOVE_TELLS[move.name],move.tell);}
    }
  }
});

test('battles of a returning season use that season\'s creatures, stronger, under an older name',()=>{
  for(let seed=1;seed<=30;seed++){
    let s=newRun(seed*7919+11,'mage');
    s.stage=4;s.node=chapter(s).nodes.findIndex(n=>n.type==='battle'&&!ENEMIES[n.enemy].boss);s.battle=null;s.scene='story';
    s.node-=1;s=step(s,{type:'choose',index:0}).state;s=step(s,{type:'continue'}).state;
    if(s.scene!=='battle')continue;
    const id=s.battle.enemyId;assert.ok(SEASON_ROSTERS[ROUTE[4]].includes(id),id);
    assert.ok(enemyStats(s).name.startsWith('세월 묵은 '));assert.ok(validRun(s));
    const first={...s,stage:3};assert.ok(enemyStats(s).maxHp>enemyStats(first).maxHp);
  }
});

test('a save paused at a later ambush outcome from before the bestiary still loads and meets the season\'s creature',()=>{
  let s=newRun(41,'mage');s.stage=2;s.node=chapter(s).nodes.findIndex(n=>n.encounters);s.battle=null;s.scene='story';
  s=step(s,{type:'choose',index:0}).state;assert.equal(s.scene,'outcome');
  const old=structuredClone(s);old.outcome.encounter='needleRoot';
  const migrated=normalizeRun(old);assert.ok(validRun(migrated));
  const next=step(migrated,{type:'continue'}).state;assert.equal(next.battle.enemyId,'leafMantis');
});
