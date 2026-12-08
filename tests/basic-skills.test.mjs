import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun, step, validRun } from '../src/engine.js';
import { learnSkill } from '../src/combat-skills.js';
import { SKILLS, BASIC_SKILLS, skillLevel, skillRole, guardFactor, focusBoost, potionHeal, rewardInfo, skillPool } from '../src/skills.js';
import { guardCapacity, focusCapacity } from '../src/resources.js';
import { choosePolicy } from './policy.mjs';

test('guard, focus and herb are basic skills with a family each', () => {
  for (const id of BASIC_SKILLS) { assert.equal(SKILLS[id].type, 'basic'); assert.equal(SKILLS[id].maxLevel, 3); }
  assert.deepEqual(BASIC_SKILLS.map(skillRole), ['guard', 'attack', 'heal']);
  assert.equal(skillRole('fireball'), 'attack');
  assert.equal(skillRole('mend'), 'heal');
  assert.equal(skillRole('wardWeave'), 'guard');
});

test('upgrading a basic skill raises its level, effect and uses', () => {
  const s = newRun(7, 'mage');
  assert.equal(skillLevel(s, 'guard'), 1);
  const guard = guardCapacity(s), focus = focusCapacity(s), potions = s.player.potions;
  assert.equal(guardFactor(s), .3); assert.equal(focusBoost(s), .2); assert.equal(potionHeal(s), 34);
  for (const id of BASIC_SKILLS) learnSkill(s, id);
  assert.deepEqual(s.build.basics, { guard: 2, focus: 2, potion: 2 });
  assert.equal(guardCapacity(s), guard + 3); assert.equal(s.supplies.guard, guard + 3);
  assert.equal(focusCapacity(s), focus + 1); assert.equal(s.supplies.focus, focus + 1);
  assert.equal(s.player.potions, potions + 1);
  assert.equal(guardFactor(s), .25); assert.ok(Math.abs(focusBoost(s) - .3) < 1e-9); assert.equal(potionHeal(s), 44);
  learnSkill(s, 'guard');
  assert.throws(() => learnSkill(s, 'guard'));
  assert.ok(validRun(s));
  assert.ok(!skillPool(s, 'basic').includes('guard'));
  assert.equal(rewardInfo(s, 'skill:focus').level, 2);
});

test('saves with impossible basic levels are rejected', () => {
  const s = newRun(7, 'mage');
  assert.ok(validRun(s));
  assert.ok(!validRun({ ...s, build: { ...s.build, basics: { guard: 4 } } }));
  assert.ok(!validRun({ ...s, build: { ...s.build, basics: { fireball: 2 } } }));
});

test('basic upgrades are offered only after the first spring', () => {
  let seen = false;
  for (let seed = 1; seed <= 20 && !seen; seed++) {
    let s = newRun(seed, 'mage');
    for (let n = 0; n < 600 && s.scene !== 'death' && s.scene !== 'threshold'; n++) {
      if (s.scene === 'reward') {
        const basic = s.reward.offers.some(id => BASIC_SKILLS.includes(id.replace('skill:', '')));
        if (s.stage === 0) assert.ok(!basic);
        else if (basic) { seen = true; break; }
      }
      s = step(s, choosePolicy(s, 2, { rerolls: 'free' })).state;
    }
  }
  assert.ok(seen);
});
