import { CHAPTERS, ENEMIES, REWARDS, ROUTE, SEASONS, SPELLS } from './content.js';

export const VERSION = 1;
export const RUN_KEY = 'tcw.journey.v1';
export const SETTINGS_KEY = 'tcw.settings.v1';
const clone = value => structuredClone(value);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function newRun(seed = Date.now() >>> 0) {
  seed = (seed >>> 0) || 712423;
  return {
    version: VERSION, id: 'journey-' + seed.toString(16), rng: seed, revision: 0,
    scene: 'story', stage: 0, node: 0, completed: [], flags: {}, inventory: [], perks: [], lastResult: '',
    player: { hp: 92, maxHp: 92, mana: 6, maxMana: 6, fireball: 1, power: 0, armor: 0, regen: 0, burn: 0, potions: 2, coins: 0, books: [] },
    battle: null, reward: null,
  };
}

function random(state) {
  let x = state.rng >>> 0;
  x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
  state.rng = x >>> 0;
  return state.rng / 4294967296;
}
export function chapter(state) { return CHAPTERS[state.stage]; }
export function currentNode(state) { return chapter(state)?.nodes[state.node]; }
export function knownSpells(state) { return ['fireball', ...state.player.books.map(book => SEASONS[book].spell)]; }
export function fireDamage(state) { return 14 + (state.player.fireball - 1) * 5 + state.player.power; }
export function enemyStats(state, id = state.battle?.enemyId) {
  const base = ENEMIES[id];
  if (!base) throw new Error('존재하지 않는 적이에요.');
  const season=ROUTE[state.stage];
  const names={thorn:{spring:'뒤엉킨 가시뿌리',summer:'번지는 가시덩굴',autumn:'낙엽 속 가시뿌리',winter:'서리 감긴 가시뿌리'},mushroom:{spring:'이끼등불 버섯',summer:'초록등불 버섯',autumn:'낙엽등불 버섯',winter:'푸른등불 버섯'}};
  return { ...base, name:names[id]?.[season]||base.name, maxHp: Math.round(base.hp + state.stage * (base.boss ? 41 : 17)), attack: base.attack + state.stage * 2 };
}
export function intent(state) {
  if (!state.battle) return null;
  const enemy = enemyStats(state), b = state.battle;
  const move = enemy.pattern[b.index % enemy.pattern.length];
  const enraged = enemy.boss && b.hp <= b.maxHp * 0.35;
  const damage = Math.round(enemy.attack * move.multiplier * (enraged ? 1.15 : 1));
  return { ...move, damage, hits: move.hits || 0, enraged };
}

function effect(state, values = {}) {
  const p = state.player;
  if (values.maxHp) p.maxHp = clamp(p.maxHp + values.maxHp, 1, 999);
  if (values.maxMana) p.maxMana = clamp(p.maxMana + values.maxMana, 1, 30);
  for (const [key, max] of [['power',300],['fireball',20],['armor',20],['regen',20],['burn',30],['potions',20],['coins',100000]]) {
    if (values[key]) p[key] = clamp(p[key] + values[key], key === 'fireball' ? 1 : 0, max);
  }
  if (values.damage) p.hp = Math.max(0, p.hp - values.damage);
  if (values.heal) p.hp = clamp(p.hp + values.heal, 0, p.maxHp);
  if (values.refill) p.mana = p.maxMana;
}

function beginNode(state, events) {
  const node = currentNode(state);
  if (!node) throw new Error('다음 장면을 찾지 못했어요.');
  if (node.type === 'battle') {
    const enemy = enemyStats(state, node.enemy);
    state.scene = 'battle';
    state.battle = { enemyId: node.enemy, hp: enemy.maxHp, maxHp: enemy.maxHp, index: 0, turn: 1, shield: 0, enemyShield: 0, poison: 0, burn: 0, burnTurns: 0, cooldowns: {}, log: [] };
    if (enemy.boss) events.push({ type: 'boss', text: enemy.name });
  } else state.scene = 'story';
}

function die(state, events) {
  events.push({ type: 'death', text: '불씨가 꺼지고, 시간은 첫 번째 봄으로 돌아간다.' });
  const reset = newRun((state.rng ^ 0x9e3779b9) >>> 0);
  reset.scene = 'death';
  return reset;
}

function win(state, events) {
  const boss = Boolean(enemyStats(state).boss);
  const pool = Object.keys(REWARDS);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random(state) * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  state.player.coins += boss ? 20 : 7;
  state.reward = { offers: pool.slice(0, 3), boss };
  state.battle = null;
  state.scene = 'reward';
  events.push({ type: 'victory', text: boss ? '수호자의 저주가 잦아든다.' : '숲에 고요가 돌아온다.' });
}

export function actionAvailability(state, id) {
  if (state.scene !== 'battle' || !state.battle) return '지금은 전투 중이 아니에요.';
  if (id === 'guard' || id === 'focus') return '';
  if (id === 'potion') return state.player.potions <= 0 ? '남은 약초가 없어요.' : state.player.hp >= state.player.maxHp && state.battle.poison === 0 ? '체력이 가득해요.' : '';
  if (!knownSpells(state).includes(id)) return '아직 배우지 않은 마법이에요.';
  if (state.battle.cooldowns[id] > 0) return state.battle.cooldowns[id] + '턴 후 사용 가능';
  if (state.player.mana < SPELLS[id].cost) return '마나가 부족해요. 집중하거나 방어하세요.';
  if (id === 'bloom' && state.player.hp >= state.player.maxHp && !state.battle.poison) return '체력이 가득해요.';
  return '';
}

function battleAction(state, id, events) {
  const unavailable = actionAvailability(state, id);
  if (unavailable) throw new Error(unavailable);
  const p = state.player, b = state.battle;
  const move = intent(state);
  const lines = [];
  let guard = false, skip = false;
  for (const key of Object.keys(b.cooldowns)) b.cooldowns[key] = Math.max(0, b.cooldowns[key] - 1);
  const heal = amount => { const before = p.hp; p.hp = Math.min(p.maxHp, p.hp + amount); if (p.hp > before) events.push({ type: 'heal', amount: p.hp - before, hp: p.hp }); };
  const hurtEnemy = (amount, spell) => {
    const absorbed = Math.min(b.enemyShield, amount); b.enemyShield -= absorbed;
    const damage = Math.max(0, amount - absorbed); b.hp = Math.max(0, b.hp - damage);
    events.push({ type: 'hit', target: 'enemy', amount: damage, hp: b.hp, spell });
    return damage;
  };
  if (id === 'guard') {
    guard = true; p.mana = Math.min(p.maxMana, p.mana + 2);
    events.push({ type: 'guard' }); lines.push('몸을 낮춰 공격에 대비했다.');
  } else if (id === 'focus') {
    p.mana = Math.min(p.maxMana, p.mana + 4); b.shield += 3;
    events.push({ type: 'focus' }); lines.push('불씨에 집중해 마나를 4 회복했다.');
  } else if (id === 'potion') {
    p.potions--; heal(34); b.poison = 0;
    events.push({ type: 'item' }); lines.push('약초로 체력을 회복하고 독을 씻었다.');
  } else {
    const spell = SPELLS[id]; p.mana -= spell.cost;
    if (spell.cooldown) b.cooldowns[id] = spell.cooldown;
    events.push({ type: 'cast', spell: id });
    if (id === 'bloom') {
      heal(25 + Math.floor(p.power / 2)); b.poison = 0; lines.push('봄의 숨결이 상처를 감쌌다.');
    } else {
      const base = id === 'fireball' ? fireDamage(state) : id === 'sunburst' ? 30 + p.power : id === 'gale' ? 19 + p.power : 22 + p.power;
      const critical = random(state) < 0.12;
      const amount = Math.max(1, Math.round((base + Math.floor(random(state) * 5) - 2) * (critical ? 1.5 : 1)));
      const damage = hurtEnemy(amount, id);
      lines.push(spell.name + (critical ? ' · 선명한 일격! ' : ' · ') + damage + ' 피해');
      if (p.burn || id === 'sunburst') { b.burn = p.burn + (id === 'sunburst' ? 7 : 0); b.burnTurns = 3; }
      if (id === 'gale') skip = true;
      if (id === 'frost') { b.shield += 16; events.push({ type: 'guard' }); }
    }
  }
  if (b.hp <= 0) { win(state, events); return state; }
  if (b.burn > 0 && b.burnTurns > 0) {
    const damage = hurtEnemy(b.burn, 'burn'); b.burnTurns--; lines.push('남은 불씨가 ' + damage + ' 피해를 주었다.');
    if (!b.burnTurns) b.burn = 0;
    if (b.hp <= 0) { win(state, events); return state; }
  }
  if (skip) { events.push({ type: 'stun' }); lines.push('소용돌이가 적의 행동을 막았다.'); }
  else if (move.preparing) {
    b.enemyShield += move.shield || 0;
    events.push({ type: 'enemyPrepare' }); lines.push('적이 힘을 모은다. 다음 공격을 조심하자.');
  } else {
    events.push({ type: 'enemyAttack', heavy: Boolean(move.heavy) });
    let total = 0;
    for (let i = 0; i < move.hits; i++) {
      let damage = Math.max(1, move.damage - p.armor);
      if (guard) damage = Math.max(0, Math.ceil(damage * 0.3));
      const absorbed = Math.min(b.shield, damage); b.shield -= absorbed; damage -= absorbed;
      p.hp = Math.max(0, p.hp - damage); total += damage;
    }
    if (move.poison && !guard) b.poison = Math.max(b.poison, move.poison);
    events.push({ type: 'hit', target: 'player', amount: total, hp: p.hp });
    lines.push(move.name + ' · ' + total + ' 피해' + (guard ? ' (방어)' : ''));
    if (p.hp <= 0) return die(state, events);
  }
  if (b.poison > 0) {
    const damage = 3; p.hp = Math.max(0, p.hp - damage); b.poison--;
    events.push({ type: 'hit', target: 'player', amount: damage, hp: p.hp, poison: true });
    lines.push('포자독 · 3 피해');
    if (p.hp <= 0) return die(state, events);
  }
  if (p.regen) heal(p.regen);
  b.index++; b.turn++; b.log = [...b.log, ...lines].slice(-8);
  return state;
}

export function step(previous, action) {
  if (action.type === 'restart') return { state: newRun(action.seed), events: [{ type: 'rewind' }] };
  const state = clone(previous), events = [];
  state.revision++;
  if (action.type === 'choose') {
    if (state.scene !== 'story') throw new Error('지금은 선택할 수 없어요.');
    const choice = currentNode(state)?.choices[action.index];
    if (!choice) throw new Error('존재하지 않는 선택이에요.');
    if (choice.requires?.coins > state.player.coins) throw new Error('은화가 부족해요.');
    effect(state, choice.effect);
    if (choice.flag) { state.flags[choice.flag] = true; state.inventory.push(choice.flag); }
    state.lastResult = choice.result || '';
    events.push({ type: 'choice' });
    if(choice.effect?.fireball||choice.effect?.power)events.push({type:'upgrade'});
    if(choice.effect?.potions)events.push({type:'itemGain',amount:choice.effect.potions});
    if (state.player.hp <= 0) return { state: die(state, events), events };
    state.node++; beginNode(state, events);
  } else if (action.type === 'battle') {
    if (state.scene !== 'battle') throw new Error('지금은 전투 중이 아니에요.');
    return { state: battleAction(state, action.id, events), events };
  } else if (action.type === 'take') {
    if (state.scene !== 'reward' || !state.reward) throw new Error('이미 보상을 선택했어요.');
    const id = state.reward.offers[action.index];
    if (!REWARDS[id]) throw new Error('존재하지 않는 보상이에요.');
    const boss = state.reward.boss;
    effect(state, REWARDS[id].effect); state.perks.push(id); events.push({ type: 'reward' });
    if(['ember','cinder','well'].includes(id))events.push({type:'upgrade'});
    state.reward = null;
    if (boss) {
      const season = chapter(state).season;
      if (!state.player.books.includes(season)) { state.player.books.push(season); events.push({ type: 'book', season }); }
      if (!state.completed.includes(state.stage)) state.completed.push(state.stage);
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + Math.ceil(state.player.maxHp * 0.32));
      state.player.mana = state.player.maxMana;
      state.scene = 'chapter';
    } else { state.node++; beginNode(state, events); }
  } else if (action.type === 'travel') {
    if (state.scene !== 'chapter') throw new Error('아직 다음 계절로 갈 수 없어요.');
    if (!CHAPTERS[state.stage + 1]) state.scene = 'threshold';
    else { state.stage++; state.node = 0; state.lastResult = ''; beginNode(state, events); }
    events.push({ type: 'chapter' });
  } else throw new Error('알 수 없는 행동이에요.');
  return { state, events };
}

export function validRun(s) {
  try {
    if (!s || s.version !== VERSION || typeof s.id !== 'string' || !/^journey-[0-9a-f]+$/.test(s.id)) return false;
    if (!Number.isInteger(s.stage) || s.stage < 0 || s.stage >= CHAPTERS.length || !Number.isInteger(s.node) || !CHAPTERS[s.stage].nodes[s.node]) return false;
    if (!['story','battle','reward','chapter','threshold'].includes(s.scene) || !Number.isInteger(s.rng) || s.rng <= 0 || s.rng > 0xffffffff || !Number.isSafeInteger(s.revision) || s.revision < 0) return false;
    const p = s.player;
    const limits = { hp:[1,999],maxHp:[1,999],mana:[0,30],maxMana:[1,30],fireball:[1,20],power:[0,300],armor:[0,20],regen:[0,20],burn:[0,30],potions:[0,20],coins:[0,100000] };
    for (const [key,[min,max]] of Object.entries(limits)) if (!Number.isInteger(p[key]) || p[key] < min || p[key] > max) return false;
    if (p.hp > p.maxHp || p.mana > p.maxMana || !Array.isArray(p.books) || new Set(p.books).size !== p.books.length || p.books.some(v => !SEASONS[v])) return false;
    if (!Array.isArray(s.completed) || s.completed.some(i => !Number.isInteger(i) || i < 0 || i > s.stage) || !Array.isArray(s.inventory) || s.inventory.some(v => typeof v !== 'string') || !Array.isArray(s.perks) || s.perks.some(v => !REWARDS[v]) || !s.flags || typeof s.flags !== 'object' || typeof s.lastResult !== 'string') return false;
    if (s.scene === 'story' && currentNode(s).type !== 'story') return false;
    if (s.scene === 'battle') {
      const b = s.battle;
      if (!b || currentNode(s).type !== 'battle' || b.enemyId !== currentNode(s).enemy || b.maxHp !== enemyStats(s,b.enemyId).maxHp || !Number.isInteger(b.hp) || b.hp <= 0 || b.hp > b.maxHp) return false;
      for (const key of ['index','turn','shield','enemyShield','poison','burn','burnTurns']) if (!Number.isInteger(b[key]) || b[key] < 0 || b[key] > 100000) return false;
      if (!b.cooldowns || typeof b.cooldowns !== 'object' || Object.entries(b.cooldowns).some(([key,value]) => !SPELLS[key] || !Number.isInteger(value) || value < 0 || value > 8) || !Array.isArray(b.log) || b.log.some(v => typeof v !== 'string')) return false;
    } else if (s.battle !== null) return false;
    if (s.scene === 'reward' && (!s.reward || !Array.isArray(s.reward.offers) || s.reward.offers.length !== 3 || s.reward.offers.some(id => !REWARDS[id]) || typeof s.reward.boss !== 'boolean')) return false;
    if (s.scene !== 'reward' && s.reward !== null) return false;
    if (['chapter','threshold'].includes(s.scene) && !s.completed.includes(s.stage)) return false;
    return true;
  } catch (_) { return false; }
}
