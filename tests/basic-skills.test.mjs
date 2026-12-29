import test from 'node:test';
import assert from 'node:assert/strict';
import { step, validRun, knownSpells } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import { learnSkill } from '../src/combat-skills.js';
import { SKILLS, BASIC_SKILLS, ACTIVE_LIMIT, skillLevel, skillRole, guardFactor, focusBoost, rewardInfo, skillPool } from '../src/skills.js';
import { guardCapacity } from '../src/resources.js';
import { choosePolicy } from './policy.mjs';

test('the bar is basic attack, guard and three free slots; focus is retired', () => {
  const s = newRun(7, 'mage');
  assert.deepEqual(BASIC_SKILLS, ['guard']); assert.equal(ACTIVE_LIMIT, 4);
  assert.deepEqual(knownSpells(s), ['fireball']);
  assert.equal(SKILLS.guard.type, 'basic'); assert.ok(SKILLS.focus.retired); assert.ok(!skillPool(s, 'active').includes('focus'));
  assert.deepEqual(['guard', 'fireball', 'mend', 'wardWeave'].map(skillRole), ['guard', 'attack', 'heal', 'guard']);
});

test('upgrading guard raises its level, protection and uses', () => {
  const s = newRun(7, 'mage');
  const cap = guardCapacity(s);
  assert.equal(skillLevel(s, 'guard'), 1); assert.equal(guardFactor(s), .3);
  learnSkill(s, 'guard');
  assert.deepEqual(s.build.basics, { guard: 2 }); assert.equal(guardCapacity(s), cap + 3); assert.equal(s.supplies.guard, cap + 3); assert.equal(guardFactor(s), .25);
  learnSkill(s, 'guard'); assert.equal(guardFactor(s), .2); assert.throws(() => learnSkill(s, 'guard'));
  assert.ok(validRun(s)); assert.ok(!skillPool(s, 'basic').includes('guard'));
});

test('saves with impossible guard levels are rejected', () => {
  const s = newRun(7, 'mage');
  assert.ok(!validRun({ ...s, build: { ...s.build, basics: { guard: 5 } } }));
  assert.ok(!validRun({ ...s, build: { ...s.build, basics: { fireball: 2 } } }));
});

test('guard upgrades come after the first spring and other talents\' skills never appear', () => {
  let basic = false, foreign = false;
  for (let seed = 1; seed <= 20 && !(basic && foreign); seed++) {
    let s = newRun(seed, 'mage');
    for (let n = 0; n < 700 && s.scene !== 'death' && s.scene !== 'finale'; n++) {
      if (s.scene === 'reward' && ['skill','item'].includes(s.reward.kind)) for (const id of s.reward.offers) {
        const info = rewardInfo(s, id);
        if (s.stage === 0) { assert.ok(id !== 'skill:guard'); assert.ok(!info.foreign); }
        else { basic ||= id === 'skill:guard'; assert.ok(!info.foreign); foreign = true; }
      }
      s = step(s, choosePolicy(s, 2, { rerolls: 'free' })).state;
    }
  }
  assert.ok(basic); assert.ok(foreign);
});
