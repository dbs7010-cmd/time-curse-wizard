import test from 'node:test';
import assert from 'node:assert/strict';
import { step, enemyStats, validRun, normalizeRun } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import { DIFFICULTIES, DEFAULT_DIFFICULTY } from '../src/content.js';
import { createSpringRun, encodeSpringSave, decodeSpringSave } from '../trial/journey.js';

test('difficulty levels from 쉬움 to 종말 (and 극악 for the second story) only scale enemies', () => {
  assert.deepEqual(DIFFICULTIES.slice(1).map(d => d.name), ['쉬움', '보통', '어려움', '악몽', '종말', '극악']);
  const runs = [1, 2, 3, 4, 5, 6].map(level => newRun(42, 'mage', level));
  for (let i = 1; i < runs.length; i++) {
    assert.ok(enemyStats(runs[i], 'spring').maxHp > enemyStats(runs[i - 1], 'spring').maxHp);
    assert.ok(enemyStats(runs[i], 'spring').attack >= enemyStats(runs[i - 1], 'spring').attack);
    assert.deepEqual(runs[i].player, runs[0].player, 'the hero starts the same on every level');
  }
  assert.equal(newRun(42, 'mage').difficulty, DEFAULT_DIFFICULTY);
  assert.throws(() => newRun(42, 'mage', 7));
});

test('difficulty survives saves, restarts and death resets, and bad values are rejected', () => {
  const run = createSpringRun(77, 'spellblade', 5);
  assert.equal(decodeSpringSave(encodeSpringSave(run)).state.difficulty, 5);
  assert.equal(step(run, { type: 'restart', seed: 9 }).state.difficulty, 5);
  assert.equal(validRun({ ...run, difficulty: 0 }), false);
  assert.equal(validRun({ ...run, difficulty: 2.5 }), false);
  const old = structuredClone(run); delete old.difficulty;
  assert.equal(normalizeRun(old).difficulty, DEFAULT_DIFFICULTY);
  const dying = structuredClone(run); dying.player.hp = 1;
  const death = JSON.stringify({ format: 1, death: true, state: { ...dying, scene: 'story' }, enemyId: null });
  assert.equal(decodeSpringSave(death).state.difficulty, 5);
});

test('after the first spring a refresh needs an ad or gems; gems are only spent through the server ledger', async () => {
  const { CommerceServices } = await import('../src/services.js');
  assert.equal((await new CommerceServices().gemRefresh()).status, 'unavailable');
  assert.equal((await new CommerceServices({ ledger: { spendGems: async () => ({ spent: false }) } }).gemRefresh()).status, 'failed');
  const profile = { version: 1, gems: 3, unlockedTalents: ['mage', 'spellblade'], removeAds: false, monthlyPass: null };
  const ok = await new CommerceServices({ ledger: { spendGems: async () => ({ spent: true, profile }) } }).gemRefresh();
  assert.equal(ok.status, 'spent'); assert.equal(ok.profile.gems, 3);
  let s = newRun(5, 'mage', 4); s.stage = 1; s.scene = 'reward'; s.reward = { kind: 'skill', offers: ['focus'], rerolls: 1 };
  assert.throws(() => step(s, { type: 'reroll' }));
});

test('one free refresh per reward; gem refreshes are unlimited after the first spring',async()=>{
  const {newRun:fresh,step:go}=await import('../src/engine.js');
  let s=fresh(9,'mage');let k=0;while(!(s.scene==='reward'&&s.stage>0&&['skill','item'].includes(s.reward.kind))&&k++<3000){const {choosePolicy}=await import('./policy.mjs');s=go(s,choosePolicy(s,0)).state;if(s.scene==='death')break;}
  if(s.scene!=='reward')return;
  assert.throws(()=>go(s,{type:'reroll'}),/보석/);
  let r=go(s,{type:'reroll',paid:true}).state;assert.equal(r.reward.rerolls,0);
  assert.throws(()=>go(r,{type:'reroll',paid:true}),/무료 새로고침 1회/);
  for(let i=0;i<5;i++)r=go(r,{type:'reroll',gems:true}).state;
  assert.equal(r.scene,'reward');const plain=o=>o.filter(id=>!id.startsWith('guardForm:')).length;assert.equal(plain(r.reward.offers),plain(s.reward.offers));
});

test('a gem refresh always shows an upgrade of an owned skill when one exists',async()=>{
  const {newRun:fresh,step:go}=await import('../src/engine.js');const {choosePolicy}=await import('./policy.mjs');const {rewardInfo}=await import('../src/skills.js');
  let s=fresh(9,'mage'),k=0;while(!(s.scene==='reward'&&s.stage>0&&s.reward.kind==='skill')&&k++<4000){s=go(s,choosePolicy(s,0)).state;if(s.scene==='death')break;}
  assert.equal(s.scene,'reward');
  for(let i=0;i<12;i++){s=go(s,{type:'reroll',gems:true}).state;assert.ok(s.reward.offers.some(id=>rewardInfo(s,id)?.level>0),JSON.stringify(s.reward.offers));}
});
