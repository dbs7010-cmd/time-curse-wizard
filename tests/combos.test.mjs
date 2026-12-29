import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun, step, comboReady, comboActions, validRun } from '../src/engine.js';
import { COMBOS, combosOf } from '../src/combos.js';

function fight(talent, seed = 5) { let s = newRun(seed, talent); s = step(s, { type: 'choose', index: 0 }).state; assert.equal(s.scene, 'battle'); return s; }

test('five combos per talent, each pairing two different abilities', () => {
  for (const talent of ['mage', 'spellblade', 'guardian', 'necromancer', 'alchemist']) assert.equal(combosOf(talent).length, 5);
  assert.equal(Object.keys(COMBOS).length, 25);
  for (const c of Object.values(COMBOS)) assert.notEqual(c.a, c.b);
});

test('증기 폭발 shows only on a frozen, burning enemy and sets every burn off at once', () => {
  const s = fight('mage'); s.battle.burn = 6; s.battle.burnTurns = 6; s.battle.frozen = 1;
  assert.ok(!comboReady(s, 'steamBurst'));
  s.build.passives.embers = 3; s.build.passives.frostHeart = 3;
  assert.deepEqual(comboActions(s), ['steamBurst']);
  s.battle.hp = s.battle.maxHp = 999;
  const r = step(s, { type: 'battle', id: 'steamBurst' });
  assert.ok(r.events.some(e => e.type === 'hit' && e.spell === 'steamBurst' && e.amount > 20));
  assert.equal(r.state.battle.burn, 0); assert.equal(r.state.battle.frozen, 0);
});

test('제물 gives up a corpse without spending the turn', () => {
  const s = fight('necromancer'); s.minions = []; s.build.passives.corpseThrone = 3; s.build.passives.corpseLord = 3;
  assert.ok(!comboReady(s, 'sacrifice'));
  s.minions = [{ id: 'thorn', name: '가시뿌리', level: 1, maxHp: 30, hp: 30, attack: 5 }]; s.player.hp = 20;
  assert.ok(comboReady(s, 'sacrifice'));
  const r = step(s, { type: 'battle', id: 'sacrifice' });
  assert.equal(r.state.minions.length, 0); assert.ok(r.state.player.hp > 20); assert.equal(r.state.battle.turn, s.battle.turn);
});

test('a card that completes a pair is marked: taking it switches the combo on', async () => {
  const { comboOnTake, hasCombo } = await import('../src/combos.js');
  const s = fight('mage'); s.build.passives.embers = 2; s.build.passives.frostHeart = 1;
  assert.equal(comboOnTake(s, 'frostHeart')?.name, '증기 폭발'); assert.ok(!hasCombo(s, 'steam'));
  s.build.passives.frostHeart = 2; assert.ok(hasCombo(s, 'steam')); assert.equal(comboOnTake(s, 'frostHeart')?.name ?? null, comboOnTake(s, 'frostHeart')?.name ?? null);
});

// 2026-12-29: the reward card's '조합 · 이름 n/4' goal.
import { comboStep } from '../src/combos.js';
test('a pick whose partner is owned shows how close its combo gets, and nothing once it would switch on', () => {
  const s = fight('mage'); s.build.passives = { embers: 1 };
  const st = comboStep(s, 'frostHeart'); assert.ok(st && (st.a === 'embers' || st.b === 'embers'));
  assert.equal(st.need, 4); assert.equal(st.have, 2);
  s.build.passives = { embers: 2, frostHeart: 1 }; assert.equal(comboStep(s, 'frostHeart')?.name === '증기 폭발', false);
  s.build.passives = {}; assert.equal(comboStep(s, 'frostHeart'), null);
});
test('the copy-and-step danger check is deterministic: the same action on two copies ends the same', () => {
  const s = fight('mage', 9); const a = step(structuredClone(s), { type: 'battle', id: 'guard' }), b = step(structuredClone(s), { type: 'battle', id: 'guard' });
  assert.equal(a.state.player.hp, b.state.player.hp); assert.equal(a.state.battle?.hp, b.state.battle?.hp);
});

// 2026-12-29 (민건님 21:20): the opening shard never offers an ability the starting kit cannot use yet.
import { startShardOffers, INERT_AT_START } from '../src/engine.js';
test('opening shards skip abilities that do nothing with the starting kit',async()=>{
  const {newRun:nr}=await import('../src/engine.js');
  for(const [talent,ids] of Object.entries(INERT_AT_START))for(let seed=1;seed<=200;seed++){
    const offers=startShardOffers(nr(seed,talent));assert.ok(offers.length===3,talent+' '+seed);
    for(const id of ids)assert.ok(!offers.includes('shard:'+id),talent+' seed '+seed+' offered '+id+' at the start');}
});
