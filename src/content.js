import { BESTIARY, SEASON_ROSTERS } from './bestiary.js';
import { applySchool } from './schools.js';
export { SEASON_ROSTERS };
export const SEASONS = {
  spring: { name: '봄', subtitle: '꽃이 기억하지 못하는 길', mark: '❀', color: '#bed5a6', book: '싹을 틔우는 마법서', spell: 'bloom' },
  summer: { name: '여름', subtitle: '햇빛이 머무는 숲', mark: '☀', color: '#c8dc91', book: '햇살을 엮는 마법서', spell: 'sunburst' },
  autumn: { name: '가을', subtitle: '바람이 넘기는 페이지', mark: '❧', color: '#e4b47b', book: '낙엽을 읽는 마법서', spell: 'gale' },
  winter: { name: '겨울', subtitle: '눈 아래 잠든 문장', mark: '❅', color: '#b1d4e2', book: '눈을 깨우는 마법서', spell: 'frost' },
};
export const ROUTE = ['spring', 'summer', 'autumn', 'winter', 'winter', 'autumn', 'summer', 'spring'];
export const SPELLS = {
  fireball: { name: '파이어볼', icon: 'fire', cost: 2, description: '작지만 꺼지지 않는 불씨', short: '불꽃 피해', cooldown: 0 },
  bloom: { name: '봄의 숨결', icon: 'leaf', cost: 3, description: '체력 회복 · 해독', short: '회복 · 해독', cooldown: 3 },
  sunburst: { name: '햇살의 잔향', icon: 'sun', cost: 4, description: '강한 불꽃 · 3턴 화상', short: '피해 · 화상', cooldown: 2 },
  gale: { name: '낙엽의 소용돌이', icon: 'wind', cost: 3, description: '바람 피해 · 적 행동 1회 저지', short: '피해 · 행동 저지', cooldown: 4 },
  frost: { name: '눈꽃의 장막', icon: 'snow', cost: 3, description: '얼음 피해 · 보호막 16', short: '피해 · 보호막', cooldown: 3 },
};
export const REWARDS = {
  ember: { title: '공격', icon: 'fire', kind: '성장', text: '공격 +3', effect: { power: 3 } },
  heart: { title: '최대 체력', icon: 'heart', kind: '성장', text: '최대 체력 +14', effect: { maxHp: 14, heal: 14 } },
  cinder: { title: '남겨진 온기', icon: 'spark', kind: '화상', text: '공격의 화상 피해 +2', effect: { burn: 2 } },
  bark: { title: '숲의 감싸임', icon: 'shield', kind: '방어', text: '받는 타격마다 피해 1 감소', effect: { armor: 1 } },
  well: { title: '맑은 샘', icon: 'drop', kind: '집중', text: '방어 한도 +2 · 모래 +4 · 방어 +4', effect: { maxMana: 2, refill: true } },
  dew: { title: '재생', icon: 'leaf', kind: '성장', text: '턴이 끝날 때 체력 1 회복', effect: { regen: 1 } },
  potion: { title: '약초 꾸러미', icon: 'potion', kind: '회복약', text: '회복약 +1', effect: { potions: 1 }, shopOnly: true },
};
// Plain stat items are retired from every pool (old saves keep them); sigils take their place.
for(const id of ['ember','heart','cinder','bark','well','dew'])REWARDS[id].retired=true;

export const RANDOM_EVENTS = [
  {title:'비를 피한 오래된 처마',illustration:'roadside-shelter',seasons:{spring:{title:'물레방아 옆 헛간',text:['물레방아 옆 헛간에서 비를 피한다. 선반에 누가 두고 간 약초 주머니가 있다.','잠시 쉬어갈까, 주머니를 챙겨 먼저 나설까.']},summer:{title:'수차 아래 그늘',text:['한낮 볕을 피해 수차 아래 그늘에 앉는다. 기둥에 약초 주머니가 걸려 있다.','잠시 쉬어갈까, 주머니를 챙겨 먼저 나설까.']},autumn:{title:'풍차 아래 처마',text:['풍차 처마 밑에서 소나기를 피한다. 방앗간 주인이 팔다 남은 약초 주머니를 내민다.','잠시 쉬어갈까, 주머니를 챙겨 먼저 나설까.']},winter:{title:'눈길의 대피 움막',text:['눈보라를 피해 길가 움막에 들어선다. 화로 옆에 약초 주머니가 걸려 있다.','잠시 쉬어갈까, 주머니를 챙겨 먼저 나설까.']}},background:'village',vignette:'rest',text:['숲길 옆 빈 쉼터에 빗물이 떨어진다. 누군가 두고 간 약초 주머니가 있다.','잠시 쉬어갈까, 주머니를 챙겨 먼저 길을 나설까.'],choices:[
    {label:'따뜻한 차를 마시며 쉰다',detail:'체력 24 회복 · 모래 +4 · 방어 +4',effect:{heal:24,refill:true},result:'잠시 앉아 몸을 쉬었다.'},
    {label:'약초 주머니 값을 치른다',detail:'은화 8 소모 · 약초 +1 · 체력 8 회복',requires:{coins:8},effect:{coins:-8,potions:1,heal:8},result:'선반에 은화를 두고 약초 주머니를 챙겼다.'},
  ]},
  {title:'나뭇가지에 걸린 작은 별',illustration:'roadside-star',seasons:{spring:{title:'꽃가지에 걸린 별',text:['꽃가지 사이에 버려진 천문 도구가 걸려 희미하게 빛난다. 손을 뻗으면 유리 조각을 꺼낼 수 있을 듯하다.']},summer:{title:'등불 줄에 엉킨 별',text:['축제 등불 줄에 작은 천문 도구가 엉켜 빛난다. 벼랑 끝이라 손을 뻗기 아슬하다.']},autumn:{title:'마른 가지 위의 별',text:['기록실 뒤 마른 나무에 오래된 천문 도구가 걸려 빛난다. 가지가 약해 오르기 위험하다.']},winter:{title:'얼음 속의 별',text:['관측소에서 굴러떨어진 천문 도구가 얼음 사이에 박혀 빛난다. 맨손으로 깨내야 한다.']}},background:'forest',vignette:'study',text:['버려진 천문 도구 하나가 가지 사이에서 희미하게 빛난다. 무리해서 손을 뻗으면 유리 조각을 꺼낼 수 있을 듯하다.'],choices:[
    {label:'빛이 잦아들 때까지 기다린다',detail:'은화 +8 · 모래 +4 · 방어 +4',effect:{coins:8,refill:true},result:'빛이 잦아든 틈에 유리 조각을 조심히 꺼냈다.'},
    {label:'바로 손을 뻗는다',detail:'체력 8 소모 · 은화 +20',effect:{damage:8,coins:20},result:'손을 베었지만 빛나는 조각을 통째로 꺼냈다.'},
  ]},
  {title:'바람에 뒤집힌 수레',illustration:'roadside-cart',seasons:{spring:{title:'진흙에 빠진 수레',text:['돌다리 앞 진흙길에 수레바퀴가 빠져 있다. 주인이 흩어진 짐을 주우며 나를 쳐다본다.']},summer:{title:'비탈에 기운 짐수레',text:['협곡 비탈에서 짐수레가 옆으로 기울어 있다. 굴러간 물통을 쫓던 주인이 나를 본다.']},autumn:{title:'낙엽에 미끄러진 수레',text:['젖은 낙엽에 미끄러진 수레에서 책 꾸러미가 쏟아졌다. 종이를 주워 담던 주인이 나를 본다.']},winter:{title:'눈에 묻힌 썰매',text:['눈 더미에 썰매 한쪽이 묻혀 있다. 언 손으로 짐을 파내던 주인이 나를 본다.']}},background:'village',vignette:'workshop',portrait:'travelling-merchant',text:['작은 수레가 길 한가운데 비스듬히 멈춰 있다. 주인이 흩어진 짐을 주우며 나를 쳐다본다.'],choices:[
    {label:'짐을 함께 들어 올린다',detail:'체력 20 회복',effect:{heal:20},flag:'helped-cart',result:'함께 수레를 들어 올렸다. 주인이 고맙다며 먹을 것을 나눠 준다.'},
    {label:'짐을 주워 주고 길을 묻는다',detail:'은화 +14 · 모래 +4 · 방어 +4',effect:{coins:14,refill:true},result:'흩어진 짐을 주워 주자 주인이 은화를 쥐여 주고 지름길을 알려 준다.'},
  ]},
];

export const ENEMIES = {
  thorn: { name: '뒤엉킨 가시뿌리', sprite: 1, hp: 40, attack: 9, description: '길을 막은 뿌리가 내 쪽으로 몸을 일으킨다.', pattern: [
    { name: '잔가지 채찍', multiplier: 1, hits: 1 }, { name: '뿌리를 움켜쥔다', multiplier: 0, shield: 5, preparing: true }, { name: '가시 돌진', multiplier: 2, hits: 1, heavy: true },
  ] },
  mushroom: { name: '이끼등불 버섯', sprite: 2, hp: 58, attack: 11, description: '갓 아래의 등불이 낯선 색으로 깜박인다.', pattern: [
    { name: '포자 흩뿌리기', multiplier: 0.7, hits: 1, poison: 2 }, { name: '모자 내려치기', multiplier: 1.35, hits: 1, heavy: true }, { name: '이끼 탄환', multiplier: 0.55, hits: 2 },
  ] },
  spring: { name: '꽃뿔의 수호자', sprite: 3, facing: 'right', hp: 154, attack: 14, boss: true, description: '꽃을 피운 뿔 사이, 보랏빛 저주의 조각이 흔들린다.', pattern: [
    { name: '꽃잎의 예고', multiplier: 0, shield: 8, preparing: true }, { name: '꽃뿔 돌진', multiplier: 2, hits: 1, heavy: true }, { name: '흩날리는 가시', multiplier: 0.5, hits: 3 }, { name: '뿌리의 파동', multiplier: 1.1, hits: 1 },
  ] },
  summer: { name: '햇살깃의 수호자', sprite: 4, facing: 'right', hp: 185, attack: 14, boss: true, description: '금빛 날개가 숲의 그림자를 길게 펼친다.', pattern: [
    { name: '깃을 세운다', multiplier: 0, shield: 8, preparing: true }, { name: '한낮의 섬광', multiplier: 1.9, hits: 1, heavy: true }, { name: '금빛 깃비', multiplier: 0.65, hits: 3 }, { name: '푸른 바람', multiplier: 1.0, hits: 1 },
  ] },
  autumn: { name: '낙엽관의 수호자', sprite: 5, facing: 'left', hp: 205, attack: 15, boss: true, description: '오래된 낙엽이 망토처럼 숲을 감싼다.', pattern: [
    { name: '낙엽을 모은다', multiplier: 0, shield: 10, preparing: true }, { name: '붉은 바람', multiplier: 2.0, hits: 1, heavy: true }, { name: '마른 잎의 칼날', multiplier: 0.65, hits: 2, poison: 2 }, { name: '가지의 울림', multiplier: 1.0, hits: 1 },
  ] },
  winter: { name: '서리날개의 수호자', sprite: 6, facing: 'right', hp: 225, attack: 16, boss: true, description: '깊은 눈 속에서 푸른 눈동자가 열린다.', pattern: [
    { name: '눈보라의 전조', multiplier: 0, shield: 10, preparing: true }, { name: '서리날개', multiplier: 2.0, hits: 1, heavy: true }, { name: '얼음 깃털', multiplier: 0.6, hits: 3 }, { name: '고요의 파동', multiplier: 1.1, hits: 1 },
  ] },
};

// Original balance, not a claimed reconstruction of the reference's formulas.
// Extra growth begins after summer, when the twelve-step route has supplied more loot.
// Five difficulty levels. Only enemies change; the hero never gets permanent growth.
// climb: extra enemy attack per season stage, so harder levels keep rising to the end.
// Free-player survival targets (one story = four lands, no gems): 어려움 15–20%, 종말 under 5%.
export const DIFFICULTIES=[null,
  {name:'쉬움',hp:.85,attack:.85,climb:0},
  // 2026-12-29 (user: 너무 쉽다 겜이): a warned heavy blow taken unguarded hits ×2. Bot over 1장, 90 runs:
  // reading the tells 92% (was 96%), pressing any attack 39% (was 88%).
  {name:'보통',hp:1,attack:1,climb:.08,heavy:2,growth:{attack:1.1}},
  // 2026-12-15 (user: 너무 쉬워, 어려움부터 확 올라가야 함): a steep step from 어려움 on.
  // 2026-12-15 one story = four lands, so the step is steeper per land; ten nodes a land and mid-boss guardians (bot: ~16% / ~10% / ~4%).
  // 2026-12-31 (민건님 01:51: 보통→어려움 급락의 원인부터, balance v8): `growth` is a growth run's own row. Measured one factor at
  // a time (100 bot runs, mage): 보통's attack alone 21→83%, its health alone 21→49%, its climb alone 21→41%. The flat ×1.63 hurt on
  // every blow, guarded or not, while 어려움 had lost 보통's rule that an unguarded heavy blow hits double. So the flat
  // attack comes down and the doubled heavy blow comes back: the level is harder on a missed cue, not on every turn.
  // 2026-12-31 (민건님 04:17: 어려움 30~40%, 체력 증가나 힌트 제거 없이): the same day's v8 row let the bot clear 50~58%. No health
  // was added. What grew is what the enemy warns of: it reaches for a warned move more often (`bold`), a warned blow taken
  // unguarded costs ×2.5 and its blows weigh more, while guarding it or breaking the wind-up opens the enemy (TELL_RULES.opening).
  // `charged` 1.5 (was 2) keeps a wind-up from felling a healthy hero in one blow. Bot runs (400 for 어려움, 200 above), 어려움/악몽/종말: mage 31/19/6,
  // spellblade 37/21/6; never guarding clears 0~3%.
  // `rise` (2026-12-31, 민건님 09:03, 마법기사가 봄 수호자에서 25% 쓰러짐): two spellblade moves did less than its basic attack
  // (skills.js flurry, ROTATION.ultCut). With those mended, spring falls 21→6% and the run would clear 45%, so its foes gain
  // that much more per season instead: the later lands ask for the build, the first gate no longer turns on one weak card.
  // Bot, 어려움/악몽/종말: spellblade 36/21/6; second story 종말/극악 58/38 (57/32 before).
  {name:'어려움',hp:1.25,attack:1.63,climb:.16,growth:{hp:1.12,attack:1.62,climb:.11,heavy:2.5,charged:1.5,bold:.3,by:{mage:1.02,spellblade:1.06,guardian:1.27},rise:{spellblade:.08}}},
  {name:'악몽',hp:1.28,attack:1.7,climb:.17,growth:{hp:1.18,attack:1.72,climb:.13,heavy:2.5,charged:1.5,bold:.35,by:{guardian:1.3},rise:{spellblade:.12}}},
  // The second story's lands are harsher on their own, so its two levels use their own scale.
  // `two.growth` (2026-12-31, 민건님 19:37, 2장 최종 수호자를 공격만 해도 이김): the first story's rule that a warned blow taken
  // unguarded costs ×2.5 was missing here, so attacking through every tell did as well as reading it. The rule is back and the
  // flat attack came down for it (growthAttack 1.1→.85, 1.16→.89); no enemy health changed.
  {name:'종말',hp:1.36,attack:1.86,climb:.18,growth:{hp:1.26,attack:1.85,climb:.145,heavy:2.5,charged:1.5,bold:.45,by:{guardian:1.2},rise:{spellblade:.13}},two:{hp:1.26,attack:1.6,climb:.15,growthAttack:.85,rise:{spellblade:.1},growth:{heavy:2.5,charged:1.5,bold:.45,by:{guardian:1.2,necromancer:.9}}}},
  // 2026-12-15 (user): the second story offers only 종말 and 극악; 극악 opens after its 종말.
  {name:'극악',hp:1.45,attack:2.0,climb:.2,partTwo:true,two:{hp:1.34,attack:1.76,climb:.17,growthAttack:.89,rise:{spellblade:.12},growth:{heavy:2.5,charged:1.5,bold:.45,by:{guardian:1.12,necromancer:.9,spellblade:.94}}}}];
// Highest difficulty of the first story, and the two of the second.
export const PART_ONE_TOP=5,PART_TWO_LEVELS=[5,6];
export const DEFAULT_DIFFICULTY=2;
// Fight pace: enemies have more health and hit softer, so a fight lasts several exchanges
// (about 7–10 turns) while the damage a hero takes over a whole fight stays similar.
// A gem refresh makes upgrades of owned skills this many times likelier (free refreshes do not).
export const GEM_REFRESH={ownedBoost:3};
// 2026-12-28 (사용자 "능력치 + 1~3 · 일반~레어~레전더리 · 새로고침 하면 더 좋은 거 뜨게 확률"): an ability card from a
// battle or story reward rolls its grade: 일반 +1 / 레어 +2 / 레전더리 +3 levels. Each refresh of that reward (free or gems),
// and a fierce foe's reward, raises the rare and legendary chances up to a cap. Shown in game under 확률.
export const ABILITY_GRADES={base:{rare:.25,legend:.05},step:{rare:.1,legend:.05},cap:{rare:.45,legend:.2}};
export function gradeOdds(steps=0){const n=Math.max(0,Math.min(10,Math.floor(steps)||0)),{base,step,cap}=ABILITY_GRADES;const legend=Math.min(cap.legend,base.legend+step.legend*n),rare=Math.min(cap.rare,base.rare+step.rare*n);return {common:Math.round((1-rare-legend)*100)/100,rare,legend};}
export const FIGHT_PACE={hp:2.6,attack:.55,firstHp:1.7,firstAttack:.5};
// 2026-12-30 (엉성이님 핵심 루프 v2 6단계, 목표 '2': 일반 4~5턴·보스 10~12턴): a v2 run's foes take their health from the
// path the hero derived into, so every build meets the same fight length; their attack falls by the square root of it, so a
// longer fight is not that much deadlier. An optional third number trims their attack further for a build that falls
// too often at that length. [normal, guardian] health multipliers, measured
// on 보통 (8 runs × 15 builds, /tmp turns script) and tuned toward 4.5 and 11 turns. Before the derive: 1.
export const V2_PACE={
  mage:{fire:[1.8,2.4],arcane:[1.9,1.9,.72],frost:[1.75,1.83]},
  spellblade:{blade:[1.34,1.9],link:[.84,.85],counter:[.74,.7]},
  guardian:{wall:[2.07,1.6],thorns:[1.7,1.85],charge:[1.34,1.16]},
  necromancer:{corpse:[2.6,2.66],dark:[1.1,.75],wisp:[1.16,1.63]},
  alchemist:{blast:[.81,1.01],venom:[1.05,1.46],machine:[1.02,1.45]},
};
// 2026-12-30 (엉성이님 06:53): a free run (random basic attack and defence, no path) is paced by talent and basic attack,
// after the derive. An attack missing here uses its own line's V2_PACE row.
// Measured on 보통 (4 runs × each talent and attack, /tmp free-pick tune script), toward 4.5 and 11 turns; the third number
// trims enemy attack for an attack that fell too often in spring.
export const FREE_PACE={
  mage:{fireball:[2.14,2.31],arcaneBolt:[2.52,2.19,0.98],iceLance:[2.07,1.72],venomDart:[1.49,1.95],darkBolt:[1.83,2.03],chargeStrike:[1.94,2.37],shieldbash:[1.6,1.79]},
  guardian:{shieldbash:[1.97,1.85],thornBash:[1.54,1.59],chargeStrike:[1.6,1.42],fireball:[0.75,0.66,0.85],iceLance:[0.72,0.65],venomDart:[0.6,0.55,0.99],darkBolt:[0.51,0.47]},
  spellblade:{arcslash:[1.94,1.84],spellEdge:[1.17,0.98],counterCut:[1.01,1.26,0.85],iceLance:[1,1.2,0.85],venomDart:[1.25,1.28,0.48],darkBolt:[1.29,1.58,0.72],chargeStrike:[0.84,0.72,0.78],shieldbash:[1.25,1.27,0.84]},
  necromancer:{boneCharge:[6.12,5.14],darkBolt:[1.51,1.26],wispCall:[2.39,3.28],iceLance:[0.56,0.63,0.72],chargeStrike:[0.66,0.49,0.61],shieldbash:[1,0.62,0.72]},
  alchemist:{sparkcoil:[1.13,1.27,0.75],venomDart:[1.1,0.98,0.8],deviceCommand:[1.33,1.32,0.56],iceLance:[0.56,0.43,0.61],darkBolt:[0.46,0.38,0.72],chargeStrike:[0.66,0.41,0.72],shieldbash:[0.8,0.52,0.78]},
};
// 2026-12-30 23:35 (엉성이님 "벨런스 잡고", target '2': 일반 4~5턴 · 보스 10~12턴): a growth run's foes, by talent:
// [normal, guardian] health multipliers and an optional trim of their attack. Measured with scripts/qa/growth-sim.mjs
// (보통, reading policy, 40 runs a talent to the end of part 1).
export const GROWTH_PACE={mage:[1.8,1.5,.88],spellblade:[1.6,1.75,.9],guardian:[1.45,1.25],necromancer:[2.1,2.8,.72],alchemist:[1,1.25,.8]};
// 2026-12-31 (민건님 01:51, balance v8: 첫 전투 4~5턴, 어려움 급락의 원인부터): spring's road by square for a growth run.
// The first fights had 60% too much health for a hero with one attack and hit for 3% of its health, so they were long and
// safe at once: less health, harder blows. [health, attack] on squares 1 and 4.
export const GROWTH_SPRING={mage:{1:[.8,1.65],4:[1,1.35]},spellblade:{1:[.64,1.7],4:[.72,1.35]},guardian:{1:[.7,1.7],4:[.9,1.3]},necromancer:{1:[.45,1.6],4:[.62,1.25]},alchemist:{1:[.7,1.6],4:[.9,1.25]}};
// The pace before v8, kept only to read battles saved under v7.
export const GROWTH_PACE_V7={mage:[1.8,1.55,.9],spellblade:[1.6,1.8,.85],guardian:[1.45,1.25],necromancer:[2.1,2.8,.72],alchemist:[1,1.25,.8]};
export const ENCOUNTER_SCALING={normal:{hp:14,hpCurve:3,attack:2,attackCurve:2},guardian:{hp:35,hpCurve:9,attack:2,attackCurve:2}};
// Every ordinary creature of every season (bestiary.js adds one per drawn monster).
export const NORMAL_ENEMIES=['thorn','mushroom','needleRoot','huskRoot','leechSpore','dartSpore',...Object.keys(BESTIARY)];
Object.assign(ENEMIES,{
 needleRoot:{name:'바늘가지 뿌리',sprite:1,hp:36,attack:8,description:'가는 가지 수십 개가 바늘처럼 곤두서 있다.',pattern:[
  {name:'바늘가지',multiplier:.6,hits:3},{name:'가지를 꼰다',multiplier:0,shield:4,preparing:true},{name:'꼬인 가지 돌진',multiplier:2,hits:1,heavy:true},
 ]},
 huskRoot:{name:'수피 감긴 뿌리',sprite:1,hp:42,attack:8,description:'두꺼운 수피를 갑옷처럼 겹겹이 두른 뿌리다.',pattern:[
  {name:'수피를 포갠다',multiplier:0,shield:16,preparing:true},{name:'수피 내려치기',multiplier:1.1,hits:1},{name:'쪼개진 뿌리',multiplier:1.8,hits:1,heavy:true,pierce:.15},
 ]},
 leechSpore:{name:'흡수등불 버섯',sprite:2,hp:52,attack:10,description:'갓 아래 등불이 붉게 맥동한다.',pattern:[
  {name:'흡수 포자',multiplier:.9,hits:1,drain:.5},{name:'마른 포자',multiplier:.65,hits:1,poison:2},{name:'등불을 부풀린다',multiplier:0,shield:5,preparing:true},
 ]},
 dartSpore:{name:'탄환갓 버섯',sprite:2,hp:44,attack:9,description:'갓 가장자리에 단단한 이끼 덩이가 맺혀 있다.',pattern:[
  {name:'포자 연사',multiplier:.6,hits:3},{name:'굵은 이끼 탄환',multiplier:1.8,hits:1,heavy:true},{name:'탄환을 모은다',multiplier:0,shield:4,preparing:true},
 ]},
});

// At low health each guardian changes decisions, rather than only inflating damage.
// 2026-12-29 (HQ 06:36: 보스별 예고 연출·공략 변화, 공격 배수만 올리지 말 것): each guardian's second act
// adds one habit of its own, with its own tag, that asks for a different answer:
// 봄 · 만개 = break the bloom (two blows or one heavy blow) or it heals, half if it burns;
// 여름 · 정오 = guard the glare or the next turn's attack is halved (a guard turn waits it out);
// 가을 · 흡수 = guard to starve the drain, or keep it burning/poisoned for half; 망령 = break or scatter;
// 겨울 · 얼음 거울 = meet it head on, or answer with a guard that strikes back (되받기, 수호자) to shatter it.
ENEMIES.spring.phaseTwo=[
 {name:'꽃이 만개한다',multiplier:0,shield:10,preparing:true,bloom:.06,tag:['끊기','연타나 큰 한 방 · 놔두면 회복','break']},
 {name:'엇갈린 꽃뿔',multiplier:1.45,hits:2,heavy:true},
 {name:'가시의 물결',multiplier:.65,hits:3},
];
ENEMIES.summer.phaseTwo=[
 {name:'쏟아지는 금빛',multiplier:.75,hits:3},
 {name:'눈부신 정오',multiplier:1.9,hits:1,heavy:true,blind:.5,tag:['막기','맞으면 한 턴 공격 절반','guard']},
 {name:'날개를 접는다',multiplier:0,shield:12,preparing:true},
];
ENEMIES.autumn.phaseTwo=[
 {name:'메마른 흡수',multiplier:1.15,hits:1,drain:.5,tag:['흡수','막기 · 불·독이면 절반','guard']},
 {name:'망령을 부른다',multiplier:0,shield:6,preparing:true},
 {name:'가을의 마지막 바람',multiplier:1.8,hits:1,heavy:true,poison:2},
 {name:'흩어진 잎날',multiplier:.5,hits:3},
];
ENEMIES.winter.phaseTwo=[
 {name:'서리가 맺힌다',multiplier:0,shield:14,preparing:true},
 {name:'얼음을 뚫는 날개',multiplier:2.2,hits:1,heavy:true,pierce:.25},
 {name:'쌍서리 깃',multiplier:.7,hits:2},
 {name:'얼음 거울',multiplier:.8,hits:1,frostGuard:2,tag:['맞서기','막으면 갑옷 · 되받기는 깸','open']},
];

// 2026-12-15 (user: 보스 패턴 규칙을 알려 줘야): each guardian's habit in one line, shown on
// its trail, on the title card before the fight, and on its health bar. The final demon too.
export const BOSS_RULES={
  spring:{rule:'꽃잎을 두르면 가시가 돋는다. 그때 때리면 되찔린다.',short:'꽃잎 = 가시'},
  summer:{rule:'날개를 펼쳐 빛을 모으면 큰 섬광이 온다. 막거나 끊어라.',short:'빛 모으기 = 큰 섬광'},
  autumn:{rule:'낙엽을 모으면 망령이 함께 덤빈다. 연타로 흩어라.',short:'낙엽 = 망령'},
  winter:{rule:'반쯤 다치면 서리를 두르고, 막을 뚫는 날개를 친다.',short:'반쯤 다치면 막 뚫기'},
  final:{rule:'가면이 갈라지면 시간이 거꾸로 돈다. 생명을 빨아들인다.',short:'가면 = 흡수'},
};
// The guardian's trail (flow v4 node 6), one line per land.
export const BOSS_TRAILS=[
 '부러진 나뭇가지마다 분홍 꽃잎이 박혀 있다. 꽃잎 끝이 가시처럼 단단하다.',
 '협곡 벽에 그을린 자국이 길게 나 있다. 빛이 한 점에 모였다 터진 자리다.',
 '낙엽 더미 아래서 작은 뼈들이 달그락거린다. 수호자가 깨운 것들이다.',
 '눈 위에 날개 자국이 찍혀 있다. 끝으로 갈수록 얼음이 송곳처럼 서 있다.',
 '빙하에 날개 자국이 더 깊게 패어 있다. 금이 간 자리마다 보랏빛이 샌다.',
 '낙엽 아래 뼈가 전보다 많다. 관 모양으로 쌓여 있다.',
 '협곡 벽의 그을음이 절반은 보랏빛이다.',
 '꽃잎이 길 전체를 덮었다. 밟을 때마다 가시가 발을 찌른다.',
];
export const CHAPTERS = [{
  season: 'spring', title: '다시, 처음의 봄', location: '물레방앗간 마을', reverse: false,
  intro: '열세 살 봄, 시간의 탑에서 저주를 받았다. 스물세 살이 되어 탑 아래 마을에서 다시 길을 나선다.',
  nodes: [
    { type: 'story', location: '물레방앗간 마을', title: '물레방앗간 마을', background: 'village', text: ['열세 살의 봄, 시간의 저주를 받았다. 스승의 연구와 그해의 사고에는 아직 풀리지 않은 비밀이 있다. 이제 스물세 살, 다시 길 위에 선다.', '내게 한 해가 흐르는 동안, 바깥세상에는 백 년이 흐른다. 인간이 악마에게서 빼앗은 마법, 그리고 시간의 악마가 남긴 그림자. 단서는 시간의 탑을 향한다.', '낡은 지도와 약초 두 묶음, 그리고 처음 손에 익힌 파이어볼. 숲에 잠든 사계절의 마법서 네 권을 찾아야 한다.'], choices: [
      { label: '약초사에게 들른다', detail: '숲 사정을 묻는다 · 회복약이나 방어를 챙긴다', result: '마을 끝 약초사의 뜰로 간다. 약초사가 바구니를 내려놓고 나를 본다.' },
      { label: '바로 숲으로 간다', detail: '약초사를 지나친다 · 첫 전투에서 먼저 움직인다', effect: { first: true }, skip: 1, result: '물레방아 옆길로 곧장 숲에 들어선다. 길 한가운데서 마른 뿌리가 꿈틀거린다. 녀석보다 내가 먼저 알아챘다.' },
    ] },
    { type: 'story', location: '약초사의 뜰', title: '길을 떠나는 사람에게', background: 'village', npc: 7, portrait: 'herbalist', text: ['“탑 쪽 언덕에서 내려오는 사람은 처음 보네. 숲에 가려고? 요즘 가시뿌리가 길까지 나와. 안쪽의 꽃뿔 수호자도 사나워졌고.”', '약초사가 말린 약초 한 묶음과 바늘쌈지를 꺼내 놓는다. “둘 중 하나는 챙겨 가.”'], choices: [
      { label: '약초를 받는다', detail: '회복약 +1', effect: { potions: 1 }, flag: 'herbal-gift', result: '약초 묶음을 가방에 넣었다. 숲 어귀에 닿자 마른 뿌리가 길을 막고 일어선다.' },
      { label: '여행복을 손봐 달라고 한다', detail: '방어 +1', effect: { armor: 1 }, flag: 'mended-coat', result: '약초사가 해진 소매와 단추를 단단히 꿰매 준다. 숲 어귀에 닿자 마른 뿌리가 길을 막고 일어선다.' },
    ] },
    { type: 'battle', enemy: 'thorn', background: 'forest', location: '숲의 입구', title: '길을 막은 뿌리' },
    { type: 'story', location: '낮은 돌다리', title: '물소리와 꽃잎', background: 'village', portrait: 'former-lover', text: ['맑은 물 위로 흰 꽃잎이 흘러간다. 다리 건너 이끼숲에서는 포자가 반짝이고, 강기슭의 지름길에는 움직이는 가시뿌리가 보인다.', '따뜻한 강둑에서 쉰 뒤 다리를 건널까. 아니면 시린 물을 건너 지름길로 갈까.'], choices: [
      { label: '쉬었다가 다리를 건넌다', detail: '체력 16 회복 · 모래 +4 · 방어 +4 · 다음 적: 이끼등불 버섯', effect: { heal: 16, refill: true }, result: '강둑에서 잠깐 쉬고 다리를 건넜다. 이끼 사이로 등불 같은 빛이 흔들린다.' },
      { label: '강기슭 지름길로 간다', detail: '체력 6 소모 · 은화 +12 · 방어 한도 +1 · 다음 적: 가시뿌리', effect: { damage: 6, coins: 12, maxMana: 1, refill: true }, nextEnemy: 'thorn', result: '물속 돌을 밟다 미끄러져 무릎을 긁혔다. 대신 마력이 스민 돌과 은화 몇 닢을 건졌다. 강기슭 덤불에서 가시뿌리가 움직인다.' },
    ] },
    { type: 'battle', enemy: 'mushroom', alternates: ['thorn'], background: 'forest', location: '돌다리 너머의 숲', title: '선택한 길의 기척' },
    { type: 'story', location: '꽃잎의 공터', title: '꽃잎의 공터', background: 'forest', vignette: 'study', text: ['꽃잎이 깔린 공터다. 수호자에게 가기 전에 손을 풀어 둔다.'], choices: [
      { label: '기술을 다듬는다', detail: '가진 기술 하나 한 등급 강화', reward: 'train', result: '같은 동작을 몇십 번 되풀이했다. 이제 생각보다 손이 먼저 나간다.' },
      { label: '여행복 안에 이끼를 덧댄다', detail: '최대 체력 +18 · 체력 18 회복', effect: { maxHp: 18, heal: 18 }, result: '마른 이끼를 여행복 안쪽에 덧댔다. 바람이 덜 들어온다.' },
    ] },
    { type: 'story', location: '오래된 나무 그늘', title: '수호자의 숲 앞에서', background: 'forest', vignette: 'rest', text: ['커다란 나무 아래서 마지막으로 짐을 정리한다. 가지 너머로 꽃사슴의 실루엣이 보인다.', '급하게 몰아치기보다, 적이 힘을 모으는 순간과 공격하는 순간을 살피는 것이 좋겠다.'], choices: [
      { label: '차를 끓여 마시고 쉰다', detail: '체력 38 회복 · 모래 +4 · 방어 +4', effect: { heal: 38, refill: true }, result: '차 한 잔에 몸이 풀렸다. 이제 수호자에게 간다.' },
      { label: '지나가던 행상을 부른다', detail: '은화로 물품·회복약을 산다 · 체력 12 회복', effect: { heal: 12 }, reward: 'shop', result: '등짐을 진 행상이 보따리를 풀었다. “은화만 있다면 쓸 만한 게 있지.”' },
    ] },
    { type: 'battle', enemy: 'spring', background: 'forest', location: '꽃뿔의 정원', title: '봄의 수호자' },
  ],
}];

// Seasonal content is enabled after the complete spring loop was verified.
const seasonalStories = {
  summer: {
    arrival: '수차의 협곡', back: '멈춘 수차의 협곡', place: '수차의 협곡 도시',
    event: '협곡 아래의 샘', eventText: ['바위 그늘 안쪽에 맑은 샘이 있다. 차가운 물 옆에 여행자가 놓고 간 천 주머니가 보인다.'],
    gift: '샘물을 마시고 쉰다', giftResult: '차가운 샘물에 열기가 가라앉았다.',
    risk: '주머니를 찾아 바위를 오른다', riskResult: '바위에 조금 긁혔지만 은화와 튼튼한 천 조각을 찾았다.',
    training: '한낮의 공터',
    camp: '축제 불빛이 켜지기 전', bossPlace: '금빛 깃의 벼랑',
  },
  autumn: {
    arrival: '풍차 언덕', back: '문패가 바뀐 기록실', place: '풍차 언덕의 기록실',
    event: '낙엽에 덮인 돌의자', eventText: ['돌의자 위에 낙엽이 쌓여 있다. 그 옆에 길을 잃은 작은 상자 하나가 놓였다.'],
    gift: '낙엽을 털고 앉는다', giftResult: '조용한 바람 속에서 몸을 쉬었다.',
    risk: '가시덤불 속 상자를 꺼낸다', riskResult: '손등에 작은 상처가 생겼지만 은화와 두꺼운 천을 건졌다.',
    training: '낙엽 깔린 공터',
    camp: '기록실 뒤뜰', bossPlace: '낙엽관의 정원',
  },
  winter: {
    arrival: '눈 덮인 산길', back: '두꺼워진 빙하', place: '눈 덮인 관측소',
    event: '얼음 사이의 따뜻한 돌', eventText: ['얼지 않은 물 한 줄기가 바위 사이를 흐른다. 눈 쌓인 바위 너머에 누군가 떨어뜨린 가방이 걸려 있다.'],
    gift: '온기 곁에서 손을 녹인다', giftResult: '손끝에 감각이 돌아왔다.',
    risk: '눈길을 건너 가방을 건진다', riskResult: '미끄러운 길에서 조금 다쳤지만 은화와 방한 천을 구했다.',
    training: '소리 없는 눈밭',
    camp: '관측소 처마 아래', bossPlace: '서리날개의 지붕',
  },
  spring: {
    arrival: '다시 물레방앗간 마을', back: '다시 물레방앗간 마을', place: '물레방앗간 마을',
    event: '물 위로 흐르는 꽃잎', eventText: ['돌다리 아래로 꽃잎이 흘러간다. 마을은 저마다의 아침을 시작하고 있다.'],
    gift: '햇볕 아래에서 쉬어간다', giftResult: '물소리 속에서 몸의 긴장이 풀렸다.',
    risk: '가시 사이의 주머니를 건진다', riskResult: '가지에 긁혔지만 마지막 길에 쓸 은화와 천을 챙겼다.',
    training: '처음 손을 풀던 공터',
    camp: '마지막 숲길 앞에서', bossPlace: '다시 찾은 꽃뿔의 정원',
  },
};

// Story beats per stage, following docs/story/STORY_CORE.md. Time shows only as scenes
// (worn buildings, strangers, inherited memories), never as counted years.
// The lover, the curse's motive and the accident at 13 are left for the ending.
export const STORY_BEATS=[
 {arrival:['탑 앞 언덕을 내려와 물레방앗간 마을에 들어선다. 열세 살 때 스승들과 지나간 마을인데, 아는 얼굴은 하나도 없다.','숲 어귀에 가시뿌리가 나와 길을 막는다고 한다. 약초사에게 숲 사정을 묻고 갈까, 바로 숲으로 들어갈까.'],
  stone:['숲속 표석에 희미한 문양이 남아 있다. 스승의 노트 첫 장에 그려진 것과 같다. 그림 아래 한 줄만 적혀 있다. “조각은 넷. 계절마다 하나.”','손끝에 새기면 능력 하나가 몸에 남는다. 대신 손끝이 상한다.'],
  training:['꽃잎이 깔린 공터다. 수호자에게 가기 전에 손을 풀어 둔다.'],
  camp:['큰 나무 너머에 꽃뿔 수호자가 서 있다. 뿔 사이에 보랏빛 조각이 박혀 있다. 열세 살 봄, 탑 꼭대기에서 나를 붙잡던 빛과 같은 색이다.','손끝의 문양이 조각 쪽으로 저릿하게 당긴다.']},
 {arrival:['수차의 협곡. 여름 볕 아래 수차가 줄지어 돌고, 사람들은 물을 긷는 데도 주문을 쓴다.','어디서 왔느냐고 묻는 사람은 없다. 소매의 리본은 벌써 볕에 색이 조금 바랬다.'],
  stone:['표석에 봄과 같은 문양이 있다. 그 옆에 거리의 주문 간판과 같은 문자가 새겨져 있다.','악마의 말을 옮겨 적은 문자라고 한다. 사람들이 쓰는 주문은 거기서 나왔다.'],
  training:['한낮의 공터. 축제 준비로 협곡 위에 등불 줄이 걸린다. 해가 지기 전에 손을 풀어 둔다.'],
  camp:['협곡 위로 금빛 깃의 수호자가 내려앉는다. 깃 사이로 보랏빛이 비친다. 꽃뿔의 뿔에 있던 것과 같은 색이다.','꽃뿔의 조각이 깨진 날 밤, 몸이 한결 가벼웠다. 두 번째 조각이다.']},
 {arrival:['풍차 언덕. 가을바람에 풍차가 돌고, 기록실 창에서 종이 냄새가 난다.','사서가 누구를 찾느냐고 묻는다. 스승들의 이름을 댄다.'],
  stone:['표석 옆에 기록실의 옛 지도가 걸려 있다. 문양이 있는 자리마다 점이 찍혀 있다. 봄 숲, 여름 협곡, 이 언덕.','점 옆에 스승들의 이름과 아주 오래된 날짜가 적혀 있다. 이 표석은 스승들이 놓은 것이다.'],
  training:['낙엽 깔린 공터에서 노트를 편다. 지나온 표석의 문양을 차례로 따라 그려 본다. 아직 뜻은 모른다.'],
  camp:['기록실 뒤뜰에 낙엽관의 수호자가 있다. 마른 가지로 엮은 관 한가운데 보랏빛 조각이 박혀 있다.','봄, 여름, 가을. 조각이 하나 깨질 때마다 손끝의 문양이 식었다. 남은 것은 겨울 하나다.']},
 {arrival:['눈 덮인 산길. 길 끝에 관측소가 있다. 바람도 소리도 없다.','열세 살 봄, 탑 꼭대기의 공기가 이랬다. 아무것도 움직이지 않았다.'],
  stone:['관측소에 옛 연구자의 일지가 있다. 악마의 몸에서 떼어 낸 조각 넷을 수호자에게 박아 책을 지키게 했다고 적혀 있다.','조각이 수호자를 묶고, 수호자가 책을 지키고, 책이 악마를 탑에 묶는다.'],
  training:['눈밭에서 손을 푼다. 숨소리만 들린다. 소매의 리본만 눈 위에서 붉다.'],
  camp:['서리날개의 수호자가 관측소 지붕에 앉아 있다. 날개 속에 네 번째 조각이 비친다.','일지 마지막 장이 찢겨 있다. 남은 첫 줄만 읽힌다. “넷이 모두 깨지면 저주는”']},
 {arrival:['몇 해가 지났다. 탑 꼭대기의 보랏빛 불이 커졌다는 소문이 마을까지 내려온다. 네 번째 책 마지막 장에 새 줄이 떠올라 있다. “지나온 계절을 되짚어 탑으로 돌아오라.”','스승의 노트와 같은 글씨다. 같은 눈길인데 빙하가 훨씬 두꺼워졌다.'],
  stone:['빙하 속에 다른 일지가 얼어 있다. 악마 쪽에서 적은 기록이다. 마법은 원래 그들의 것이었고, 인간이 빼앗았다고 한다.','이해는 된다. 그래도 내 시간을 가져간 것은 그쪽이다.'],
  training:['빙하 아래서 손을 푼다. 가방 안의 책 네 권이 무겁다.'],
  camp:['서리날개가 다시 길을 막는다. 날개 속 조각이 커져 날개 끝까지 금이 가 있다.','책을 가져간 뒤로 조각이 자랐다.']},
 {arrival:['기록실 문패가 바뀌었다. 안내인이 할머니께 들었다며, 스승들 이름을 묻던 청년 이야기를 한다. 그 청년이 나라는 말은 하지 않았다.','옛 마을 일지를 빌렸다. 봄마다 끝이 잘린 리본을 맨 여자가 돌다리에 나와 앉았다는 줄이 몇 해나 이어진다.'],
  stone:['표석 앞에서 노트를 편다. 지나온 표석들을 이은 선이 한 바퀴를 돈다. 이제야 노트 여백의 글이 읽힌다.','“서로 다른 시간에 놓인 자리를 하나로 묶는다.” 표석은 길표시가 아니다. 돌아갈 자리를 묶어 두는 술식이다.'],
  training:['손끝에 새긴 문양을 하나씩 되짚는다. 몸에 남은 것은 스승들의 술식이었다.'],
  camp:['낙엽관의 수호자가 더 깊은 낙엽 속에서 일어선다. 관 전체가 보랏빛으로 물들어 있다.','스승들이 끝내지 못한 술식은 남은 표석에서 끝난다.']},
 {arrival:['협곡의 수차가 절반은 멈춰 있다. 마법 도구 가게는 주인이 바뀌었다.','사람들은 여전히 주문을 쓴다. 간판의 문자가 어디서 왔는지 아는 사람은 없다.'],
  stone:['책을 가져갈 때마다 수호자의 조각이 자랐다. 책이 악마를 탑에 묶고 있었다면, 지금 탑의 문은 헐거워졌다.','악마를 쓰러뜨리는 것과 저주를 푸는 것은 같은 일일까. 돌아갈 자리는 표석에 묶여 있다.'],
  training:['등불 줄이 걸린 공터다. 줄은 예전보다 길어졌다. 그 아래서 손을 푼다.'],
  camp:['금빛 깃의 수호자가 다시 내려앉는다. 깃 절반이 보랏빛이다.','소매의 리본은 이제 거의 흰색이다. 남은 곳은 봄 하나다.']},
 {arrival:['처음 떠난 마을로 돌아왔다. 약초사의 뜰은 약방이 되었고, 문 옆 판자에 “언덕에서 내려온 이에게 약초 한 묶음”이라고 적혀 있다.','돌다리 옆 작은 비석에 그녀의 이름이 있다. 다리 위에서 같은 리본을 맨 아이가 묻는다. “처음 보는 얼굴이네.”'],
  stone:['처음 지나친 표석이다. 이제는 문양의 뜻을 안다. 술식의 마지막 자리다.','손끝을 대면 이 숲, 이 다리의 시간이 몸에 묶인다.'],
  training:['꽃잎이 깔린 공터. 처음 손을 풀던 자리에서 네 계절 동안 익힌 것을 다시 다듬는다.'],
  camp:['꽃뿔의 수호자. 보랏빛 조각이 뿔 전체로 번져 있다.','탑 꼭대기에는 아직 그날의 시간이 멈춰 있다. 돌다리의 그날 아침도 거기 있다.']},
];
// The guardian's opening line, by stage: the violet shard grows as the books are taken.
export const BOSS_INTROS=[
 '꽃을 피운 뿔 사이, 보랏빛 저주의 조각이 흔들린다.',
 '금빛 깃 사이에서 보랏빛 조각이 번뜩인다.',
 '낙엽관 한가운데, 보랏빛 조각이 마른 잎 사이로 드러난다.',
 '얼어붙은 날개 속에서 보랏빛 조각이 희미하게 빛난다.',
 '갈라진 날개 사이로, 커진 보랏빛 조각이 드러난다.',
 '보랏빛으로 물든 관이 낙엽 속에서 솟는다.',
 '깃 절반이 보랏빛으로 물든 수호자가 협곡을 가린다.',
 '뿔 전체가 보랏빛으로 물든 수호자가 정원 한가운데 서 있다.',
];
// 2026-12-10 flow v3 (user: "뚝뚝 끊기는 흐름, 의미 없는 선택"): every season is
// fork → battle → fork → battle → fork → battle → fork → guardian. A fork offers two of
// skill / ability / time shard / rest / pedlar and leads straight on (no result screen).
// The fork's text is the season's story beat; the choices are plain.
// User 2026-12-10: a choice reads as a step in the story; what it brings shows only after picking.
// 2026-12-11: a label fits where the fork stands (town or forest), so a forest clearing never offers a lit window.
export const FORK_OPTIONS={
  skill:{labels:{town:['불 켜진 창가로 간다','낡은 책방에 들른다'],spring:['오솔길로 들어간다','노트를 펴고 문양을 따라 그린다'],summer:['그늘진 골목으로 들어간다','노트를 펴고 문양을 따라 그린다'],autumn:['낙엽 쌓인 길로 들어간다','노트를 펴고 문양을 따라 그린다'],winter:['눈 위의 발자국을 따라간다','노트를 펴고 문양을 따라 그린다']},reward:'skill'},
  ability:{labels:{town:['물가를 따라 걷는다','언덕 위로 오른다'],spring:['물소리를 따라 걷는다','바람 부는 쪽으로 간다'],summer:['수로를 따라 걷는다','바람 부는 쪽으로 간다'],autumn:['풍차 쪽으로 걷는다','바람 부는 쪽으로 간다'],winter:['얼어붙은 개울을 따라 걷는다','눈보라를 등지고 걷는다']},reward:'item'},
  shard:{labels:{town:['무너진 돌담 쪽으로 간다','반짝이는 것을 줍는다'],spring:['빛이 새는 틈을 살핀다','반짝이는 것을 줍는다'],summer:['빛이 새는 틈을 살핀다','반짝이는 것을 줍는다'],autumn:['빛이 새는 틈을 살핀다','반짝이는 것을 줍는다'],winter:['얼음 속 빛을 살핀다','반짝이는 것을 줍는다']},reward:'shard'},
  rest:{labels:{town:['처마 밑에 앉아 쉰다','우물물을 마신다'],spring:['나무 그늘에 앉는다','모닥불 곁에 머문다'],summer:['나무 그늘에 앉는다','물을 마시고 숨을 고른다'],autumn:['낙엽 위에 앉아 쉰다','모닥불 곁에 머문다'],winter:['모닥불 곁에 머문다','바람 없는 바위 뒤에서 쉰다']},rest:.4},
  recharge:{labels:{town:['모래시계를 뒤집는다'],spring:['모래시계를 뒤집는다'],summer:['모래시계를 뒤집는다'],autumn:['모래시계를 뒤집는다'],winter:['모래시계를 뒤집는다']},recharge:true},
  shop:{labels:{town:['장터 쪽으로 간다','등짐 진 사람을 따라간다'],spring:['등짐 진 사람을 따라간다','마차 소리를 따라간다'],summer:['등짐 진 사람을 따라간다','마차 소리를 따라간다'],autumn:['등짐 진 사람을 따라간다','마차 소리를 따라간다'],winter:['썰매 자국을 따라간다','등짐 진 사람을 따라간다']},reward:'shop'},
};
// Pairs a fork can show (index stored per run in state.events). The last four hold a rest.
export const FORK_PAIRS=[['skill','ability'],['skill','shard'],['ability','shard'],['skill','shop'],['ability','shop'],['shard','shop'],['rest','skill'],['rest','ability'],['rest','shard'],['rest','shop'],['rest','recharge']];
const SPRING_BRIDGE=['돌다리 위에서 리본을 맨 소녀가 물에 뜬 꽃잎을 건지고 있다. 나를 보더니 고개를 갸웃한다. “어디서 본 것 같은데.”','숲에 간다고 하자 그녀는 리본 끝을 잘라 내 소매에 묶어 준다. “돌아오면 어느 길로 갔는지 말해 줘.”'];
const SPRING_HERBALIST=['약초사에게 숲 길을 묻는다. “숲 어귀까지 가시뿌리가 나와서 약초를 못 캐. 가는 길에 좀 치워 줘.”','약초사가 약초 한 묶음과 바늘쌈지를 꺼낸다. “빈손으로 보낼 순 없지.”'];
STORY_BEATS[0].stone=STORY_BEATS[0].stone.slice(0,1);
for(let stage=0;stage<ROUTE.length;stage++){
  const season=ROUTE[stage],data=seasonalStories[season],beat=STORY_BEATS[stage],reverse=stage>=4;
  const chapter=CHAPTERS[stage]??=(CHAPTERS[stage]={season,title:reverse?data.back:data.arrival,location:data.place,reverse});
  const fork=(title,location,text,background='forest')=>({type:'story',fork:true,location,title,background,text});
  const [land,deep]={spring:['숲','깊은 숲'],summer:['협곡','협곡 아래 물길'],autumn:['언덕','언덕 너머 들판'],winter:['설원','깊은 눈길']}[season];
  // 2026-12-16 (user: "개연성"): every fight opens with why it starts here, whatever foe turns up.
  const fight=(enemy,location,title,intro)=>({type:'battle',enemy,background:'forest',location,title,...(intro?{intro}:{})});
  const first=stage===0
    ?{type:'story',location:'약초사의 뜰',title:'물레방앗간 마을',background:'village',npc:7,text:[beat.arrival[0],...SPRING_HERBALIST],choices:[
      {label:'약초를 받는다',detail:'회복약 +1',effect:{potions:1},flag:'herbal-gift',result:'약초 묶음을 가방에 넣고 숲으로 향했다.'},
      {label:'소매를 꿰매 달라고 한다',detail:'방어 +1',effect:{armor:1},flag:'mended-coat',result:'약초사가 소매를 단단히 꿰매 준다. 고맙다고 하고 숲으로 향했다.'}]}
    :fork(chapter.title,data.place,beat.arrival,'village');
  const nodes=[
    first,
    {...fight('thorn',stage===0?'숲의 입구':land+' 어귀',stage===0?'길을 막은 뿌리':'계절 속의 기척',land+' 어귀에 들어서자 길 앞에서 무언가가 몸을 일으킨다.'),...(stage===0?{intro:'숲 어귀, 약초사가 말한 가시뿌리가 땅을 뚫고 일어선다.'}:{})},
    stage===0?{...fork('물소리와 꽃잎','낮은 돌다리',SPRING_BRIDGE,'forest'),scene:'scene-spring-bridge',portrait:'former-lover'}:fork('오래된 표석','길가의 표석',beat.stone),
    fight('mushroom',stage===0?'돌다리 너머의 숲':deep,stage===0?'이끼숲의 기척':'숲속에서 깜박이는 빛',stage===0?'돌다리를 건너 이끼숲에 들어서자 발밑이 꿈틀거린다.':deep+'에 들어서자 발밑이 꿈틀거린다.'),
    stage===0?fork('오래된 표석','숲속의 표석',beat.stone):{...fork(data.training,'길가의 작은 공터',beat.training),maybeEvent:true},
    fight(stage===0?'needleRoot':'thorn',stage===0?'얽힌 가지의 길':land+'의 좁은 길','좁은 길의 그림자','좁은 길을 지나는데 무언가가 앞을 막아선다.'),
    // 2026-12-15 (user: 계절 호흡을 길게, 수호자는 중간보스답게): the guardian's trail, with its
    // rule in plain words, then one more fight before the camp.
    {...fork('수호자의 흔적',stage===0?'꽃뿔이 지나간 길':data.bossPlace+' 아래',[BOSS_TRAILS[stage],'노트에 적어 둔다. '+BOSS_RULES[season].rule]),scene:'scene-'+season+'-trail'},
    fight('mushroom',stage===0?'정원으로 가는 길':deep+' 끝','수호자 곁의 기척','수호자가 가까워지자 그 곁을 지키던 것이 달려든다.'),
    {...fork('수호자를 만나기 전에',stage===0?'오래된 나무 그늘':data.camp,beat.camp),camp:true},
    fight(season,stage===0?'꽃뿔의 정원':data.bossPlace,SEASONS[season].name+'의 수호자'),
  ];
  for(const i of ELITE_NODES(stage))nodes[i]={...nodes[i],elite:true,title:'사나운 기척'};
  chapter.nodes=nodes;
}
// Node types of the 12-node layout before flow v3, to move old saves onto the new one.
// Flow v4 (2026-12-15): 10 nodes a season. Old nodes 6 (camp) and 7 (guardian) move to 8 and 9.
export const CAMP_HEAL=.3; // the camp before every guardian always mends this share of max HP first
export const LEGACY_LAYOUT=['ssbsbsbssssb','sbsbsbssbssb'];

// One line when a season's guardian falls, before the road moves on (story-arc threads:
// ribbon, violet shard, teachers' stones). Plain facts, first person, no lesson.
export const SEASON_ENDS=[
 '돌다리를 지난다. 그녀가 손을 흔든다. 돌아오겠다고 말하고 마을을 떠난다.',
 '협곡에 축제 등불이 켜진다. 그 불빛 아래서 책을 가방에 넣는다.',
 '사서가 옛 지도를 베껴 준다. 다음 점은 북쪽 눈길 끝에 찍혀 있다.',
 '관측소를 나서는데 등 뒤에서 얼음 갈라지는 소리가 난다.',
 '산길 아래로 풍차 언덕이 보인다. 풍차 수가 줄었다.',
 '노트 여백에 지나온 표석을 하나씩 지운다. 남은 자리는 둘이다.',
 '협곡을 떠난다. 등불 줄 끝에 빛바랜 리본 하나가 묶여 있다.',
 '마지막 표석에서 손을 뗀다. 언덕 위, 탑의 문이 열려 있다.',
];
// Title card when the road enters the next land (the first spring has its own, in app.js).
// 2026-12-14 user "반복감": each land has its own rule, and later lands hold fiercer foes (elite).
// One short line, shown on the land's title card and the season-end screen.
export const SEASON_RULES=[
  null,
  // 2026-12-28 (user "A와 B 둘 다"): the first chapter's curve rose to the summer guardian and fell after it.
  // Summer eases (later heat, foes a little lighter); winter foes grow a little so the chapter does not end at its easiest.
  {name:'한낮의 열기',text:'10턴째부터 적의 공격이 세진다',heatTurn:10,heat:1.1,foe:{hp:.9,attack:.92}},
  {name:'수확 철',text:'전투 은화 1.5배, 행상이 자주 선다',coinMul:1.5,shopBias:true},
  {name:'혹한',text:'쉬어도 덜 회복한다. 적의 첫 공격은 얼어 약하다',restMul:.5,frostOpen:true,foe:{hp:1.08,attack:1.05}},
  {name:'얼음 폭풍',text:'쉬어도 덜 회복한다. 사나운 적이 둘',restMul:.5},
  {name:'시든 들판',text:'전투 은화 1.5배, 사나운 적이 둘',coinMul:1.5,shopBias:true},
  {name:'가뭄',text:'7턴째부터 적의 공격이 세진다. 사나운 적이 둘',heatTurn:7,heat:1.15},
  {name:'마지막 봄',text:'사나운 적이 둘'},
];
// Which battle nodes hold a fiercer foe: the last fight before the guardian from the second land,
// and two from the way back.
export function ELITE_NODES(stage){return stage===0?[]:stage<4?[7]:[5,7];}
// 2026-12-28 (user "A와 B 둘 다"): a fierce foe is a real fight (it played like any other), and its reward leans to upgrades.
// 2026-12-28 (user: 일반 전투 긴장감): road foes (not guardians) are a little sturdier and hit harder,
// so a normal fight costs a real share of health and an unread heavy blow hurts.
export const ROAD_FOE={hp:1.1,attack:1.18};
export const ELITE={hp:1.45,attack:1.12,coins:8,ownedBoost:2.5};
export const ELITE_V5={hp:1.2};
export const LAND_CARDS=['첫 번째 땅','두 번째 땅','세 번째 땅','네 번째 땅','돌아오는 길','돌아오는 길','돌아오는 길','돌아오는 길'];

// What the hero sees before the enemy acts. The prose is the only clue: no tier label or
// number is shown until the action resolves. Cue words stay consistent so they can be learned:
// gathering/curling up = preparing, winding back with the whole body = heavy, several/in a row = multi-hit.
export const MOVE_TELLS={
 '잔가지 채찍':'잔가지 하나를 가볍게 휘두른다.',
 '뿌리를 움켜쥔다':'뿌리를 땅속 깊이 박고 몸을 웅크린다.',
 '가시 돌진':'온몸의 가시를 곤두세우고 뒤로 크게 물러선다.',
 '포자 흩뿌리기':'갓 아래에서 탁한 포자가 새어 나온다.',
 '모자 내려치기':'갓을 높이 치켜들고 온 무게를 싣는다.',
 '이끼 탄환':'갓 가장자리에 작은 이끼 덩이 두 개가 맺힌다.',
 '꽃잎의 예고':'꽃잎을 몸에 두르며 고개를 숙이고 웅크린다.',
 '꽃뿔 돌진':'앞발로 땅을 긁으며 뿔을 낮게 겨눈다. 온몸이 팽팽하다.',
 '흩날리는 가시':'뿔 사이의 가시 여러 개가 잇달아 떨린다.',
 '뿌리의 파동':'발굽 아래 뿌리가 한 번 꿈틀거린다.',
 '깃을 세운다':'날개를 접고 웅크려 깃을 하나하나 세운다.',
 '한낮의 섬광':'날개를 한껏 펼쳐 햇빛을 온몸으로 끌어모은다.',
 '금빛 깃비':'금빛 깃 여러 개가 공중에 잇달아 떠오른다.',
 '푸른 바람':'날개 끝으로 바람을 한 번 가른다.',
 '낙엽을 모은다':'주위의 낙엽을 끌어당겨 몸에 두르고 웅크린다.',
 '붉은 바람':'붉은 잎이 소용돌이친다. 온 힘을 모으듯 숨을 깊이 들이쉰다.',
 '마른 잎의 칼날':'마른 잎 두 장이 칼날처럼 곤두선다. 잎끝이 검게 썩어 있다.',
 '가지의 울림':'관 위의 가지가 낮게 운다.',
 '눈보라의 전조':'눈보라를 몸에 두르며 날개를 웅크린다.',
 '서리날개':'날개를 한껏 뒤로 젖힌다. 서리가 날개 끝까지 차오른다.',
 '얼음 깃털':'얼음 깃털 여러 개가 잇달아 곤두선다.',
 '고요의 파동':'푸른 눈동자가 조용히 빛난다.',
 '꽃잎을 거둔다':'흩어진 꽃잎을 다시 거둬 몸에 두르고 웅크린다.',
 '엇갈린 꽃뿔':'양쪽 뿔을 엇갈려 세우고 온몸을 낮춘다. 두 번 들이받을 기세다.',
 '가시의 물결':'가시가 물결처럼 여러 겹 잇달아 일어선다.',
 '쏟아지는 금빛':'금빛 깃 여러 개가 비처럼 잇달아 흔들린다.',
 '달아오른 깃':'깃 전체가 달아오른다. 날개를 크게 뒤로 젖힌다.',
 '꽃이 만개한다':'꽃봉오리를 두르고 뿔 사이로 힘을 모은다.',
 '눈부신 정오':'온몸의 깃이 하얗게 달아올라 눈이 부시다.',
 '망령을 부른다':'낙엽 더미에 흐린 얼굴들을 모은다.',
 '얼음 거울':'날개 앞에 얼음 막이 거울처럼 펼쳐진다.',
 '날개를 접는다':'날개를 접고 웅크려 숨을 고른다.',
 '메마른 흡수':'앙상한 가지를 뻗어 생기를 빨아들이려 한다.',
 '가을의 마지막 바람':'썩은 잎을 휘감은 바람이 온 힘을 모아 부풀어 오른다.',
 '흩어진 잎날':'잎날 여러 장이 잇달아 흩날린다.',
 '서리가 맺힌다':'온몸에 서리를 두르며 웅크린다.',
 '얼음을 뚫는 날개':'날개 끝을 송곳처럼 모아 뒤로 크게 젖힌다. 어떤 막이든 뚫을 기세다.',
 '쌍서리 깃':'서리 깃 두 개가 나란히 곤두선다.',
 '바늘가지':'가는 가지 여러 개가 잇달아 뻗어 나온다.',
 '가지를 꼰다':'가지들을 꼬아 몸에 두르고 웅크린다.',
 '꼬인 가지 돌진':'꼬인 가지 전체를 뒤로 크게 당긴다. 온몸이 팽팽하다.',
 '수피를 포갠다':'두꺼운 수피를 겹겹이 포개며 웅크린다.',
 '수피 내려치기':'수피 덮인 뿌리 하나를 들어 올린다.',
 '쪼개진 뿌리':'수피가 쩍 갈라진다. 뿌리 끝을 송곳처럼 모아 온몸으로 당긴다.',
 '흡수 포자':'등불이 붉게 맥동한다. 무언가를 빨아들이려는 듯하다.',
 '마른 포자':'갓 아래에서 탁한 포자가 새어 나온다.',
 '등불을 부풀린다':'등불을 부풀리며 몸을 웅크린다.',
 '포자 연사':'갓 가장자리에 탄환 여러 개가 잇달아 맺힌다.',
 '굵은 이끼 탄환':'이끼를 한가운데로 잔뜩 끌어모아 갓을 뒤로 크게 젖힌다.',
 '탄환을 모은다':'갓을 오므리며 몸을 웅크린다.',
};
export const TELL_GUIDE=[
 '웅크리거나 무언가를 두르면 힘을 모으는 중이다. 이때 집중하면 먼저 움직일 수 있다.',
 '온몸·크게·한껏 같은 큰 동작은 무거운 일격의 전조다.',
 '여러·잇달아·두 개는 작은 타격이 이어진다는 뜻이다.',
 '탁하거나 썩은 기운은 독, 빨아들이려 하면 흡수, 송곳·뚫을 기세는 막을 뚫는 공격이다.',
];
Object.assign(ENEMIES,BESTIARY);

// The ninth step: the Demon of Time at the top of the tower (docs/story/STORY_CORE.md).
// Why it cursed the boy at thirteen is deliberately left unsaid in the game.
ENEMIES.final={name:'시간의 악마',sprite:6,facing:'left',hp:360,attack:19,boss:true,final:true,description:'가면과 황동 시간 고리를 두른 시간의 악마. 오래 갇혀 있던 탑 꼭대기에서 눈을 뜬다.',pattern:[
 {name:'진자의 예고',multiplier:0,shield:14,preparing:true,tell:'탑의 진자가 멈추고, 가면 뒤에서 숨을 모은다.'},
 {name:'황동 고리 낙하',multiplier:2.1,hits:1,heavy:true,tell:'황동 고리를 머리 위로 한껏 치켜든다.'},
 {name:'흩어진 초침',multiplier:.5,hits:4,tell:'부서진 초침 여러 개가 잇달아 떠오른다.'},
 {name:'갑주의 일격',multiplier:1.1,hits:1,tell:'어두운 갑주가 한 걸음 다가온다.'},
],phaseTwo:[
 {name:'금 간 가면',multiplier:0,shield:18,preparing:true,tell:'갈라진 가면을 손으로 감싸며 몸을 웅크린다.',bloom:.05,tag:['끊기','연타나 큰 한 방 · 놔두면 되감김','break']},
 {name:'멈춘 시간의 무게',multiplier:2.3,hits:1,heavy:true,pierce:.25,tell:'탑 전체의 무게를 온몸에 싣는다.'},
 {name:'거꾸로 도는 고리',multiplier:.75,hits:3,tell:'고리 여러 개가 잇달아 거꾸로 돈다.'},
 {name:'잔향 흡수',multiplier:1,hits:1,drain:.5,tell:'가면의 틈으로 주변의 빛을 빨아들이려 한다.'},
]};
for(const enemy of [...Object.values(BESTIARY),ENEMIES.final])for(const move of [...enemy.pattern,...(enemy.phaseTwo||[])]){if(MOVE_TELLS[move.name]&&MOVE_TELLS[move.name]!==move.tell)throw new Error('같은 이름의 행동에 다른 묘사: '+move.name);MOVE_TELLS[move.name]=move.tell;}
for(const enemy of Object.values(ENEMIES))for(const move of [...enemy.pattern,...(enemy.phaseTwo||[])])move.tell??=MOVE_TELLS[move.name]||'다음 움직임을 살핀다.';
// Every enemy fights in one of the hero's five schools (see schools.js); the final demon uses all of them.
const ARCHETYPE_SCHOOL={brute:'guardian',shell:'guardian',storm:'mage',swarm:'necromancer',leech:'necromancer',venom:'alchemist',skirm:'spellblade'};
const ENEMY_SCHOOL={thorn:'guardian',mushroom:'alchemist',needleRoot:'spellblade',huskRoot:'guardian',leechSpore:'necromancer',dartSpore:'mage',
  spring:'guardian',summer:'mage',autumn:'necromancer',winter:'spellblade'};
for(const [id,enemy] of Object.entries(ENEMIES)){
  if(id==='final'){enemy.school='mage';enemy.pattern=applySchool(enemy.pattern,'mage','guardian');enemy.phaseTwo=applySchool(enemy.phaseTwo,'necromancer','alchemist');continue;}
  enemy.school=ENEMY_SCHOOL[id]||ARCHETYPE_SCHOOL[enemy.archetype]||'guardian';
  enemy.pattern=applySchool(enemy.pattern,enemy.school);if(enemy.phaseTwo)enemy.phaseTwo=applySchool(enemy.phaseTwo,enemy.school);
}

// Epilogue (user-approved 2026-12-08: candidates A+B mixed, with the demon's last words).
// Rules from docs/story/STORY_CORE.md: no numbers of years, the girl has no name,
// and the lifted curse is shown, never stated.
// 2026-12-15 (user): one story ends with the winter guardian. First person, plain facts.
// Each line has its scene (app.js PART_ONE_SCENES). The tower's light is part 2's thread.
export const ENDING_ONE={lines:[
  '서리날개가 쓰러진다. 날개 속 네 번째 조각이 깨지고, 보랏빛 가루가 눈 위에 흩어진다.',
  '가방 속 책 네 권이 한꺼번에 펼쳐진다. 찢긴 일지의 다음 줄이 마지막 장마다 적혀 있다. “넷이 모두 깨지면 저주는 탑 밖으로 나오지 못한다.”',
  '손끝에 새긴 문양이 하나씩 식는다. 열세 살 봄부터 몸에 걸려 있던 무게가 빠져나간다.',
  '관측소 창으로 멀리 탑이 보인다. 꼭대기에 보랏빛 불 하나가 남아 있다. 그곳의 시간은 아직 멈춰 있다.',
  '눈길을 내려와 마을로 향한다. 돌다리에 가면 그녀에게 할 말이 있다.'],
  labels:['서리날개의 지붕','네 권의 책','눈 덮인 관측소','관측소의 창','마을로 가는 길']};
export const ENDING={
  lastWords:'빼앗은 것은 너희였지.',
  lines:[
    '가면이 벗겨진다. 시간의 악마는 오래 갇혀 있던 목소리로 한마디만 한다. “빼앗은 것은 너희였지.”',
    '진자가 거꾸로 흔들리기 시작한다. 탑이 붙잡고 있던 계절들이 한꺼번에 풀려 나간다. 눈길과 낡은 기록실과 여름의 불빛이 한 장면씩 스쳐 간다.',
    '눈을 뜨자 돌다리 위다. 마을을 떠나던 그 봄날 아침. 소매에 묶인 리본은 끝이 잘려 있다.',
    '다리 건너에서 리본을 맨 소녀가 손을 흔든다. “돌아왔네. 어느 길이었는지 말해 줘.”',
    '그는 대답 대신 소매의 리본을 풀어 그녀 손에 쥐여 준다. 이번에는 길을 떠나지 않고, 다리를 건넌다.'
  ]
};

// 2026-12-29 19:25 (user: 제안대로 — 엔딩 2개): after the demon falls the player picks: let the pendulum go
// and cross the bridge (ENDING, the approved epilogue), or hold it and stay in the tower. STORY_CORE rules hold:
// no numbers of years, the girl has no name, the curse is shown and never stated.
export const ENDING_STAY={lines:[
  '가면이 벗겨진다. 시간의 악마는 오래 갇혀 있던 목소리로 한마디만 한다. “빼앗은 것은 너희였지.”',
  '진자가 멈춰 있다. 손을 떼면 탑이 붙잡고 있던 계절들이 한꺼번에 풀려 나간다. 그는 손을 떼지 않는다.',
  '손끝의 문양이 다시 달아오른다. 창밖에서 흩날리던 눈이 공중에 멈춘다.',
  '탑 아래 돌다리에서 리본을 맨 아이가 탑을 올려다본다. 할머니께 들은 이야기 속 마법사를 찾는 눈이다.',
  '그는 소매의 잘린 리본을 진자에 묶는다. 봄의 땅에는 올해도 봄이 온다.'],
  labels:['탑 꼭대기','멈춘 진자','멈춘 눈','돌다리의 아이','진자의 리본']};
export const ENDING_CHOICES=[{id:'return',label:'다리를 건넌다'},{id:'stay',label:'탑에 남는다'}];

// 2026-12-15 (user: 겜이 너무 단조로워): every run draws one omen, a good side and a bad side together,
// so no two runs play the same. Shown on the first season card and in the info window.
export const OMENS={
  redMoon:{name:'붉은 달',good:'보상 카드 한 장 더',bad:'적 공격 +15%'},
  drySand:{name:'마른 모래',good:'기술 피해 +20%',bad:'모래 12칸'},
  goldWind:{name:'금빛 바람',good:'은화 2배',bad:'적 체력 +12%'},
  backflow:{name:'되감긴 물시계',good:'전투를 시작할 때 체력 8% 회복',bad:'쉬어도 절반만 회복'},
};
export const OMEN_KEYS=Object.keys(OMENS);
export const OMEN_RULES={redMoonAttack:1.15,drySand:12,drySandBoost:.2,goldCoins:2,goldHp:1.12,backflowHeal:.08,backflowRest:.5};
