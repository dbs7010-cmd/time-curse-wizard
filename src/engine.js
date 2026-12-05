import { CHAPTERS, ENEMIES, REWARDS, ROUTE, SEASONS,RANDOM_EVENTS } from './content.js';
import { SKILLS as SPELLS,TALENTS,talentOf,passiveLevel,rewardInfo,rewardSkill,skillPool,skillOfferId } from './skills.js';
import { normalizeCombat,gainShield,chargeLimit,resolveSkill,learnSkill } from './combat-skills.js';

export const VERSION = 1;
export const RUN_KEY = 'tcw.journey.v1';
export const SETTINGS_KEY = 'tcw.settings.v1';
const clone = value => structuredClone(value);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function newRun(seed = Date.now() >>> 0, talent = 'mage') {
  seed = (seed >>> 0) || 712423;
  if(!TALENTS[talent])throw new Error('존재하지 않는 재능이에요.');
  const base=TALENTS[talent];
  return {
    version: VERSION, id: 'journey-' + seed.toString(16), rng: seed, revision: 0,talent,trial:false,
    scene: 'story', stage: 0, node: 0, completed: [], flags: {}, inventory: [], perks: [], lastResult: '',
    player: { hp: base.hp, maxHp: base.hp, mana: base.mana, maxMana: base.mana, fireball: 1, power: 0, armor: base.armor, regen: 0, burn: 0, potions: 2, coins: 0, books: [],level:1,xp:0 },
    build:{actives:{[base.start]:1},passives:{}},events:{},relations:{},
    battle: null, reward: null, outcome: null, pendingEnemy: null,
  };
}

function random(state) {
  let x = state.rng >>> 0;
  x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
  state.rng = x >>> 0;
  return state.rng / 4294967296;
}
export function chapter(state) { return CHAPTERS[state.stage]; }
export function currentNode(state) { const node=chapter(state)?.nodes[state.node];const event=state.events?.[state.stage+':'+state.node];return node?.random&&event!==undefined?{...node,...RANDOM_EVENTS[event]}:node; }
export function knownSpells(state) { return state.build?Object.keys(state.build.actives):['fireball', ...state.player.books.map(book => SEASONS[book].spell)]; }
export function primarySkill(state) {return talentOf(state).start;}
export function fireDamage(state) { return 14 + (state.player.fireball - 1) * 3 + state.player.power; }
export function normalizeRun(input){
  if(!input||typeof input!=='object')return input;
  const s=clone(input);s.talent??='mage';s.events??={};s.relations??={};
  if(s.player){s.player.level??=1;s.player.xp??=0;}
  if(!s.build&&s.player)s.build={actives:Object.fromEntries(['fireball',...(s.player.books||[]).map(book=>SEASONS[book]?.spell).filter(Boolean)].map(id=>[id,1])),passives:{}};
  if(s.battle)normalizeCombat(s.battle,s.talent);
  return s;
}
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
  const pressure=enemy.boss?Math.min(6,Math.max(0,Math.floor((b.turn-12)/4)+1)):0;
  const damage = Math.round(enemy.attack * move.multiplier * (enraged ? 1.15 : 1))+(move.hits?pressure:0);
  const tier=move.preparing?'준비':move.heavy?'강공':move.multiplier<1?'약공':'중공';
  return { ...move, damage, hits: move.hits || 0, enraged,pressure,tier };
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
  const raw=chapter(state)?.nodes[state.node],key=state.stage+':'+state.node;
  if(raw?.random&&state.events[key]===undefined)state.events[key]=Math.floor(random(state)*RANDOM_EVENTS.length);
  const node = currentNode(state);
  if (!node) throw new Error('다음 장면을 찾지 못했어요.');
  if (node.type === 'battle') {
    let id = state.pendingEnemy || node.enemy;
    if(!state.pendingEnemy&&state.stage>0&&['thorn','mushroom'].includes(id)&&random(state)<.35)id=id==='thorn'?'mushroom':'thorn';
    if(id !== node.enemy && !node.alternates?.includes(id)&&!(state.stage>0&&['thorn','mushroom'].includes(id))) throw new Error('이 길에서 만날 수 없는 적이에요.');
    const enemy = enemyStats(state, id);
    state.pendingEnemy = null;
    state.scene = 'battle';
    state.battle = { enemyId: id, hp: enemy.maxHp, maxHp: enemy.maxHp, index: 0, turn: 1, shield: 0, enemyShield: 0, poison: 0, burn: 0, burnTurns: 0, cooldowns: {}, log: [] };
    normalizeCombat(state.battle,state.talent);
    if (enemy.boss) events.push({ type: 'boss', text: enemy.name });
  } else state.scene = 'story';
}

function die(state, events) {
  events.push({ type: 'death', text: '불씨가 꺼지고, 시간은 첫 번째 봄으로 돌아간다.' });
  const reset = newRun((state.rng ^ 0x9e3779b9) >>> 0,state.talent||'mage');
  reset.trial=Boolean(state.trial);
  reset.scene = 'death';
  return reset;
}

function offers(state,exclude=[]) {
  const pick=pool=>{let list=pool.filter(id=>!exclude.includes(id));if(!list.length)list=pool;const weights=list.map(id=>{const data=rewardInfo(state,id);return data?.rarity==='희귀'?(state.stage>1?.6:.35):data?.rarity==='고급'?.7:1;});let value=random(state)*weights.reduce((a,b)=>a+b,0);for(let i=0;i<list.length;i++){value-=weights[i];if(value<=0)return list[i];}return list.at(-1);};
  const active=skillPool(state,'active').map(skillOfferId),passive=skillPool(state,'passive').map(skillOfferId),stats=Object.keys(REWARDS);
  return [...new Set([pick(active.length?active:stats),pick(passive.length?passive:stats),pick(stats),...stats.filter(id=>!exclude.includes(id))])].slice(0,3);
}
function win(state, events) {
  const boss = Boolean(enemyStats(state).boss);
  state.player.xp+=boss?14:6;
  while(state.player.xp>=12+state.player.level*4){state.player.xp-=12+state.player.level*4;state.player.level++;effect(state,{maxHp:4,heal:4,power:1});events.push({type:'upgrade'});}
  state.player.coins += boss ? 20 : 7;
  state.reward = { offers: offers(state), boss, rerolls: 1 };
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
  if(SPELLS[id].healthCost&&state.player.hp<=SPELLS[id].healthCost)return '대가를 치를 체력이 부족해요.';
  if(id==='mend'&&state.player.hp>=state.player.maxHp&&!state.battle.poison)return '체력이 가득해요.';
  if (id === 'bloom' && state.player.hp >= state.player.maxHp && !state.battle.poison) return '체력이 가득해요.';
  return '';
}

function battleAction(state, id, events) {
  const unavailable = actionAvailability(state, id);
  if (unavailable) throw new Error(unavailable);
  const p = state.player, b = state.battle,manaBefore=p.mana;
  const move = intent(state);
  const lines = [];
  let guard = false, skip = false, counter = 0;
  for (const key of Object.keys(b.cooldowns)) b.cooldowns[key] = Math.max(0, b.cooldowns[key] - 1);
  const heal = amount => { const before = p.hp; p.hp = Math.min(p.maxHp, p.hp + amount); if (p.hp > before) { events.push({ type: 'heal', amount: p.hp - before, hp: p.hp }); lines.push('체력 '+(p.hp-before)+' 회복'); } };
  const hurtEnemy = (amount, spell, critical = false, details={}) => {
    const absorbed = Math.min(b.enemyShield, amount); b.enemyShield -= absorbed;
    const damage = Math.max(0, amount - absorbed); b.hp = Math.max(0, b.hp - damage);
    events.push({ type: 'hit', target: 'enemy', amount: damage, hp: b.hp, spell, critical, absorbed, ...details, label:{burn:'잔불',curse:'저주',summon:'소환수',device:'장치',counter:'반격',echo:'되울림'}[spell] });
    return damage;
  };
  if (id === 'guard') {
    guard = true; p.mana = Math.min(p.maxMana, p.mana + 2);
    if(state.talent==='guardian'){gainShield(state,5);counter+=2;}
    counter+=passiveLevel(state,'mirrorEdge')*3;
    if(passiveLevel(state,'capacitor'))b.charges=Math.min(chargeLimit(state),b.charges+1);
    events.push({ type: 'guard' }); lines.push('몸을 낮춰 공격에 대비했다.');
  } else if (id === 'focus') {
    p.mana = Math.min(p.maxMana, p.mana + 4); gainShield(state,3);b.focused=true;
    if(passiveLevel(state,'capacitor'))b.charges=Math.min(chargeLimit(state),b.charges+1);
    events.push({ type: 'focus' }); lines.push('불씨에 집중해 마나를 4 회복했다.');
  } else if (id === 'potion') {
    p.potions--; heal(34); b.poison = 0;
    events.push({ type: 'item' }); lines.push('약초로 체력을 회복하고 독을 씻었다.');
  } else {
    const result=resolveSkill(state,id,{random:()=>random(state),hurtEnemy,heal,events,lines});
    guard=result.guard;skip=result.skip;counter=result.counter;
  }

  if (b.hp <= 0) { win(state, events); return state; }
  if (b.burn > 0 && b.burnTurns > 0) {
    const damage = hurtEnemy(b.burn, 'burn'); b.burnTurns--; lines.push('남은 불씨가 ' + damage + ' 피해를 주었다.');
    if (!b.burnTurns) b.burn = 0;
    if (b.hp <= 0) { win(state, events); return state; }
  }
  if(b.curse>0){const damage=hurtEnemy(b.curse,'curse');lines.push('저주 · '+damage+' 피해');if(state.talent==='necromancer'||passiveLevel(state,'siphonSeal'))heal((state.talent==='necromancer'?1:0)+Math.floor(damage*.10*passiveLevel(state,'siphonSeal')));if(b.hp<=0){win(state,events);return state;}}
  if(b.summons>0){const damage=hurtEnemy(b.summons*(3+2*passiveLevel(state,'wispChorus'))+Math.floor(p.power/5),'summon');lines.push('망령 · '+damage+' 피해');if(b.hp<=0){win(state,events);return state;}}
  if(b.devices>0&&b.charges>0){b.charges--;const damage=hurtEnemy(Math.round(b.devices*(3+2*passiveLevel(state,'gearTrain'))*(b.deviceBoost>0?1.6:1)),'device');if(b.deviceBoost>0)b.deviceBoost--;lines.push('자동 장치 · '+damage+' 피해');if(b.hp<=0){win(state,events);return state;}}
  if (skip) { events.push({ type: 'stun' }); lines.push('소용돌이가 적의 행동을 막았다.'); }
  else if (move.preparing) {
    b.enemyShield += move.shield || 0;
    events.push({ type: 'enemyPrepare' }); lines.push('적이 힘을 모은다. 다음 공격을 조심하자.');
  } else {
    events.push({ type: 'enemyAttack', heavy: Boolean(move.heavy), text: move.name, hits: move.hits });
    let total = 0;
    for (let i = 0; i < move.hits; i++) {
      let damage = Math.max(1, move.damage - p.armor);
      if (guard) damage = Math.max(0, Math.ceil(damage * 0.3));
      const absorbed = Math.min(b.shield, damage); b.shield -= absorbed; damage -= absorbed;
      p.hp = Math.max(0, p.hp - damage); total += damage;
      events.push({ type: 'hit', target: 'player', amount: damage, hp: p.hp, absorbed, hit: i, hits: move.hits, guarded: guard });
      if(p.hp<=0)break;
      const reflected=counter+passiveLevel(state,'thorns')*2;
      if(reflected){const damage=hurtEnemy(reflected,'counter');lines.push('반격 · '+damage+' 피해');if(b.hp<=0)break;}
    }
    if (move.poison && !guard) b.poison = Math.max(b.poison, move.poison);
    lines.push(move.name + ' · ' + total + ' 피해' + (guard ? ' (방어)' : ''));
    if (p.hp <= 0) return die(state, events);
    if (b.hp <= 0) {win(state,events);return state;}
  }
  if (b.poison > 0) {
    const damage = 3; p.hp = Math.max(0, p.hp - damage); b.poison--;
    events.push({ type: 'hit', target: 'player', amount: damage, hp: p.hp, poison: true });
    lines.push('포자독 · 3 피해');
    if (p.hp <= 0) return die(state, events);
  }
  if (p.regen) heal(p.regen);
  const outgoing=events.filter(e=>e.type==='hit'&&e.target==='enemy').reduce((n,e)=>n+e.amount,0),incoming=events.filter(e=>e.type==='hit'&&e.target==='player').reduce((n,e)=>n+e.amount,0);
  const actionName=SPELLS[id]?.name||{guard:'방어',focus:'집중',potion:'약초'}[id];
  b.turnLog=[{side:'hero',icon:SPELLS[id]?.icon||{guard:'shield',focus:'spark',potion:'potion'}[id],text:actionName+(outgoing?' · '+outgoing:id==='focus'?' · 마나 +'+(p.mana-manaBefore):'')},{side:'enemy',icon:skip?'wind':move.preparing?'clock':move.heavy?'fire':'sword',text:skip?'행동 저지':move.preparing?'준비':move.tier+' · '+incoming}];
  b.index++; b.turn++; b.log = [...b.log, ...lines].slice(-40);
  return state;
}

export function step(previous, action) {
  if (action.type === 'restart') {const state=newRun(action.seed,action.talent||previous?.talent||'mage');state.trial=Boolean(previous?.trial&&state.talent===previous.talent);return {state,events:[{type:'rewind'}]};}
  const state = normalizeRun(previous), events = [];
  state.revision++;
  if (action.type === 'choose') {
    if (state.scene !== 'story') throw new Error('지금은 선택할 수 없어요.');
    const choice = currentNode(state)?.choices[action.index];
    if (!choice) throw new Error('존재하지 않는 선택이에요.');
    if (choice.requires?.coins > state.player.coins) throw new Error('은화가 부족해요.');
    const before = {...state.player};
    effect(state, choice.effect);
    if (choice.flag) { state.flags[choice.flag] = true; state.inventory.push(choice.flag);state.relations[choice.flag]=(state.relations[choice.flag]||0)+1; }
    state.lastResult = choice.result || '';
    events.push({ type: 'choice' });
    if(choice.effect?.fireball||choice.effect?.power)events.push({type:'upgrade'});
    if(choice.effect?.potions)events.push({type:'itemGain',amount:choice.effect.potions});
    if (state.player.hp <= 0) return { state: die(state, events), events };
    const deltas = {};
    for(const key of ['hp','maxHp','mana','maxMana','power','fireball','armor','regen','burn','potions','coins'])if(state.player[key]!==before[key])deltas[key]=state.player[key]-before[key];
    state.outcome = { index: action.index, deltas };
    state.pendingEnemy = choice.nextEnemy || null;
    state.scene = 'outcome';
  } else if(action.type === 'continue') {
    if(state.scene!=='outcome')throw new Error('먼저 길을 선택해주세요.');
    state.outcome=null;state.node++;beginNode(state,events);
  } else if (action.type === 'battle') {
    if (state.scene !== 'battle') throw new Error('지금은 전투 중이 아니에요.');
    return { state: battleAction(state, action.id, events), events };
  } else if(action.type === 'reroll') {
    if(state.scene!=='reward'||!state.reward)throw new Error('지금은 보상을 바꿀 수 없어요.');
    if((state.reward.rerolls??1)<1)throw new Error('이 선물은 한 번만 바꿔볼 수 있어요.');
    if(state.stage>0&&!action.adRewarded)throw new Error('이 계절에서는 보상형 광고가 완료되어야 바꿀 수 있어요. 현재 선물은 그대로 고를 수 있습니다.');
    state.reward.offers=offers(state,state.reward.offers);state.reward.rerolls=0;events.push({type:'choice'});
  } else if (action.type === 'take' || action.type === 'restReward') {
    if (state.scene !== 'reward' || !state.reward) throw new Error('이미 보상을 선택했어요.');
    const boss = state.reward.boss;
    if(action.type==='restReward')effect(state,{heal:18});
    else{
      const id=state.reward.offers[action.index];
      const reward=rewardInfo(state,id);if(!reward)throw new Error('존재하지 않는 보상이에요.');
      const skill=rewardSkill(id);
      if(skill)learnSkill(state,skill,action.replace);else{effect(state,REWARDS[id].effect);state.perks.push(id);}
      if(['ember','cinder','well'].includes(id))events.push({type:'upgrade'});
    }
    events.push({type:'reward'});
    state.reward = null;
    if (boss) {
      const season = chapter(state).season;
      if (!state.player.books.includes(season)) {
        state.player.books.push(season);effect(state,{maxMana:1,power:1,refill:true});
        const spell=SEASONS[season].spell;
        if(!state.build.actives[spell]&&Object.keys(state.build.actives).length<5)state.build.actives[spell]=1;
        events.push({ type: 'book', season });
      }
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
    if (!['story','outcome','battle','reward','chapter','threshold'].includes(s.scene) || !Number.isInteger(s.rng) || s.rng <= 0 || s.rng > 0xffffffff || !Number.isSafeInteger(s.revision) || s.revision < 0) return false;
    if(s.talent!==undefined&&!TALENTS[s.talent])return false;
    if(s.events&&Object.values(s.events).some(value=>!Number.isInteger(value)||value<0||value>=RANDOM_EVENTS.length))return false;
    if(s.player?.level!==undefined&&(!Number.isInteger(s.player.level)||s.player.level<1||s.player.level>30||!Number.isInteger(s.player.xp)||s.player.xp<0||s.player.xp>1000))return false;
    if(s.build){
      if(!s.build.actives||!s.build.passives||Object.keys(s.build.actives).length<1||Object.keys(s.build.actives).length>5||!s.build.actives[talentOf(s).start])return false;
      for(const type of ['actives','passives'])for(const [id,level] of Object.entries(s.build[type]))if(!SPELLS[id]||SPELLS[id].type!==(type==='actives'?'active':'passive')||!Number.isInteger(level)||level<1||level>3||(SPELLS[id].talent!=='common'&&SPELLS[id].talent!==(s.talent||'mage')))return false;
    }
    const p = s.player;
    const limits = { hp:[1,999],maxHp:[1,999],mana:[0,30],maxMana:[1,30],fireball:[1,20],power:[0,300],armor:[0,20],regen:[0,20],burn:[0,30],potions:[0,20],coins:[0,100000] };
    for (const [key,[min,max]] of Object.entries(limits)) if (!Number.isInteger(p[key]) || p[key] < min || p[key] > max) return false;
    if (p.hp > p.maxHp || p.mana > p.maxMana || !Array.isArray(p.books) || new Set(p.books).size !== p.books.length || p.books.some(v => !SEASONS[v])) return false;
    if (!Array.isArray(s.completed) || s.completed.some(i => !Number.isInteger(i) || i < 0 || i > s.stage) || !Array.isArray(s.inventory) || s.inventory.some(v => typeof v !== 'string') || !Array.isArray(s.perks) || s.perks.some(v => !REWARDS[v]) || !s.flags || typeof s.flags !== 'object' || typeof s.lastResult !== 'string') return false;
    if (s.scene === 'story' && currentNode(s).type !== 'story') return false;
    if(s.pendingEnemy!=null && (!ENEMIES[s.pendingEnemy]||s.scene!=='outcome'))return false;
    if(s.scene==='outcome'){
      const outcome=s.outcome,node=currentNode(s);
      if(node.type!=='story'||!outcome||!Number.isInteger(outcome.index)||!node.choices[outcome.index]||!outcome.deltas||typeof outcome.deltas!=='object')return false;
      if(Object.entries(outcome.deltas).some(([key,value])=>!Object.hasOwn(limits,key)||!Number.isInteger(value)||Math.abs(value)>100000))return false;
      if((node.choices[outcome.index].nextEnemy||null)!==(s.pendingEnemy||null))return false;
    }else if(s.outcome!=null)return false;
    if (s.scene === 'battle') {
      const b = s.battle;
      if (!b || currentNode(s).type !== 'battle' || (b.enemyId !== currentNode(s).enemy && !currentNode(s).alternates?.includes(b.enemyId) && !(s.stage>0&&['thorn','mushroom'].includes(currentNode(s).enemy)&&['thorn','mushroom'].includes(b.enemyId))) || b.maxHp !== enemyStats(s,b.enemyId).maxHp || !Number.isInteger(b.hp) || b.hp <= 0 || b.hp > b.maxHp) return false;
      for (const key of ['index','turn','shield','enemyShield','poison','burn','burnTurns']) if (!Number.isInteger(b[key]) || b[key] < 0 || b[key] > 100000) return false;
      for(const [key,max] of Object.entries({curse:12,summons:3,devices:3,charges:6,deviceBoost:3,casts:100000,bladeStreak:3}))if(b[key]!==undefined&&(!Number.isInteger(b[key])||b[key]<0||b[key]>max))return false;
      if (!b.cooldowns || typeof b.cooldowns !== 'object' || Object.entries(b.cooldowns).some(([key,value]) => !SPELLS[key] || !Number.isInteger(value) || value < 0 || value > 8) || !Array.isArray(b.log) || b.log.some(v => typeof v !== 'string')) return false;
      if(b.turnLog!==undefined&&(!Array.isArray(b.turnLog)||b.turnLog.length>2||b.turnLog.some(line=>!line||!['hero','enemy'].includes(line.side)||typeof line.icon!=='string'||typeof line.text!=='string'||line.text.length>70)))return false;
    } else if (s.battle !== null) return false;
    if (s.scene === 'reward' && (!s.reward || !Array.isArray(s.reward.offers) || s.reward.offers.length !== 3 || new Set(s.reward.offers).size!==3 || s.reward.offers.some(id => !rewardInfo(s,id)) || typeof s.reward.boss !== 'boolean')) return false;
    if(s.reward && s.reward.rerolls!==undefined && ![0,1].includes(s.reward.rerolls))return false;
    if (s.scene !== 'reward' && s.reward !== null) return false;
    if (['chapter','threshold'].includes(s.scene) && !s.completed.includes(s.stage)) return false;
    return true;
  } catch (_) { return false; }
}
