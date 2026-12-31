import { CHAPTERS, ENEMIES, REWARDS, ROUTE, SEASONS,RANDOM_EVENTS,NORMAL_ENEMIES,ENCOUNTER_SCALING,DIFFICULTIES,DEFAULT_DIFFICULTY,SEASON_ROSTERS,FIGHT_PACE,V2_PACE,FREE_PACE,GROWTH_PACE,GROWTH_PACE_V7,GROWTH_SPRING,GEM_REFRESH,ABILITY_GRADES,gradeOdds,ENDING,BOSS_INTROS,FORK_OPTIONS,FORK_PAIRS,LEGACY_LAYOUT, SEASON_RULES, ELITE,ELITE_V5,ROAD_FOE } from './content.js';
import { hasLine,linesOf,PATH_STARTS,BASIC_FIRST_MAX,levelCap,isDerived,guardChoices,GUARD_STANCES,SKILLS as SPELLS,ROTATION,rotates,TALENTS,talentOf,passiveLevel,coreLevel,CORE_ABILITY,PATH_HP,skillLevel,rewardInfo,rewardSkill,rewardBranch,skillOffers,skillPool,skillOfferId,parseTome,tomeInfo,guardFactor,focusBoost,potionHeal,guardOf,BASIC_SKILLS,ACTIVE_LIMIT,isTalentStart,josa,legendOf,legendOptions,fusable,fuseOfferId,EPIC,LEGEND_FROM_STAGE,LEGEND_CHANCE,corpseLimit,PATHS,pathAbility,isFree,basicPool,guardPool,guardDef,lineOfAttack,BASIC_DERIVED_MAX,TALENT_GUARDS } from './skills.js';
import { SCHOOL_RULES } from './schools.js';
// Enemy tells (2026-12-11): each kind of tell has its own right answer.
// A gathered blow lands ×charged unless two blows break it; a shell halves the basic attack.
// Talent traits: a guardian's shield blow breaks a wind-up alone, and its guard holds against a flurry.
// opening (2026-12-31, 어려움 공정하게): a wind-up broken or a big blow guarded leaves the enemy open, and the hero's next
// attack lands this much harder. Reading the enemy pays in damage, not only in health kept. Growth runs only.
export const TELL_RULES={charged:2,shellBasic:.5,flurry:true,opening:1.3};
import { BRANCHES,branchOf } from './branches.js';
import { normalizeCombat,gainShield,chargeLimit,resolveSkill,learnSkill,TALENT_RULES,deviceVolley,corpseBlow,addBurn,addChill,BURN_CAP,addStack,burnLeft,atkScale,defScale,attackOf,defenseOf } from './combat-skills.js';
import { hasCombo,COMBOS,combosOf } from './combos.js';
import { applyTagStart,tagHeal,tagEvade } from './tags.js';
import { RECIPES,ENHANCE_MAX,mergeCard,fuse,recipeReady } from './fusion.js';
// 2026-12-10 (user): no hidden growth between seasons. Only a rest (heal) when a season ends.
// Guardian: a big body early that wears down through the middle seasons (max HP lost after seasons 2~5).
export const TALENT_FADE={guardian:40};
// Chance that a season's second roadside fork is a small event instead (2026-12-13: less repetition).
export const ROADSIDE_CHANCE=.3;
export const SEASON_GROWTH={power:0,maxHp:0,heal:15};
import { EQUIPMENT,equipmentPool,hasSynergy,BATTLE_SHARDS,shardAbility,shardPool,SHARD_LEVELS,PASSIVE_LIMIT } from './builds.js';
import { OMENS,OMEN_KEYS,OMEN_RULES,CAMP_HEAL } from './content.js';
import { fateOffers,applyFate,addStats,itemStats,FATE_KEYS,rerollFate,FATE_REFRESHES,FATE_SET,STAT_TRACES,TRACE_KEYS } from './fate.js';
import { routeNode,chooseRoute,routeBattleStart,routeBossStart,validRoute,inRoute } from './routes.js';
import { normalizeResources,remainingUses,maxUses,guardCapacity,restock,sandShort,sandHp,SAND_MAX,sandMax } from './resources.js';

export const VERSION = 1;
// Crit and evasion are base stats (percent), shown in battle and in the info window (2026-12-09).
export const BASE_CRIT=12,BASE_EVADE=5;
export const RUN_KEY = 'tcw.journey.v1';
export const SETTINGS_KEY = 'tcw.settings.v1';
const clone = value => structuredClone(value);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

// 2026-12-15 (user): one story is spring→winter, four guardians, then the ending. Part 2
// (the road back through the four lands to the tower) opens only after clearing 종말.
export const PART_ONE_LAST=3;
export const partOf=s=>s?.part===2?2:1;
export const lastStage=s=>partOf(s)===2?CHAPTERS.length-1:PART_ONE_LAST;
export const firstStage=s=>partOf(s)===2?PART_ONE_LAST+1:0;
// opts.basic / opts.guard start the run with that basic attack / defence already picked (tests, sims, the demo); each must
// be one the talent could be offered.
export function newRun(seed = Date.now() >>> 0, talent = 'mage', difficulty = DEFAULT_DIFFICULTY, part = 1, opts = {}) {
  if(!DIFFICULTIES[difficulty])throw new Error('없는 난이도');
  seed = (seed >>> 0) || 712423;
  if(!TALENTS[talent])throw new Error('없는 재능');
  const base=TALENTS[talent];
  const state = {
    version: VERSION, rulesVersion:2, contentVersion:4, balanceVersion:9, skillBar:2, id: 'journey-' + seed.toString(16), rng: seed, revision: 0,talent,difficulty,trial:false,
    omen: OMEN_KEYS[Math.floor(seed/7)%OMEN_KEYS.length], scene: 'story', stage: 0, node: 0, completed: [], flags: {}, inventory: [], perks: [], lastResult: '',
    player: { hp: base.hp, maxHp: base.hp, mana: base.mana, maxMana: base.mana, fireball: 1, power: 0, armor: base.armor, crit: base.crit??BASE_CRIT, evade: base.evade??BASE_EVADE, regen: 0, burn: 0, potions: 2, coins: 0, books: [],level:1,xp:0 },
    build:{actives:{[base.start]:1},passives:{[CORE_ABILITY[talent]]:1}},events:{},relations:{},
    battle: null, reward: null, outcome: null, pendingEnemy: null,
  };state.basicPick=1;if(part===2){state.part=2;state.stage=PART_ONE_LAST+1;applyPartTwoStart(state);}if(talent==='necromancer')state.minions=[];
  if(opts.basic){const {own,shared}=basicPool(talent);if(!own.includes(opts.basic)&&!shared.includes(opts.basic))throw new Error('없는 기본 공격');applyStartCard(state,'basic:'+opts.basic,[]);}
  if(opts.guard){const {own,shared}=guardPool(talent);if(!own.includes(opts.guard)&&!shared.includes(opts.guard))throw new Error('없는 방어');state.build.basicSet=true;state.build.guardKind=opts.guard;}
  // 2026-12-30 (LOYOON RE-DESIGN v1.2): a new first-story run walks the first spring's two places (src/routes.js).
  if(part!==2&&opts.routes!==false)state.routes=1;
  // 2026-12-30 (민건님 17:52): a new run is a growth run: no start picks, the talent's own attack and defence in hand,
  // a 시간의 흔적 card before the first square, skills and items from battle rewards only. opts.growth false keeps v2.
  if(opts.growth!==false&&!opts.basic&&!opts.guard){state.growth=1;state.fateSet=FATE_SET;if(talent==='necromancer'&&!(state.minions||[]).length)startCorpse(state);}
  normalizeResources(state);return state; // 2026-12-30 (엉성이님: 시체 네크 아니면 시체 없다): a corpse comes only with 시체 돌격
}

// Ability grades (ABILITY_GRADES): each ability card in a battle or story reward rolls 1 (일반), 2 (레어) or 3 (레전더리) levels.
function rollGrades(state){
  const r=state.reward;if(!r||!['item','legacy','skill'].includes(r.kind))return;
  const odds=gradeOdds((r.refreshes||0)+(r.elite?1:0)),grades={};
  // Its own hash of the run, place, refresh count and card, so the main random stream (and every recorded run) is untouched.
  // 2026-12-30 (핵심 루프 v2 3단계): on a v2 run skill cards roll the same grades (일반 +1 / 레어 +2 / 레전더리 +3).
  for(const id of r.offers)if(EQUIPMENT[id]||(state.basicPick===1&&rewardSkill(id)&&SPELLS[rewardSkill(id)]?.type!=='basic')||(state.basicPick===1&&id.startsWith('merge:')&&state.build.fused?.[id.slice(6)]!==undefined)){const roll=gradeRoll(state.id+'|'+state.rng+'|'+state.stage+'|'+state.node+'|'+(r.refreshes||0)+'|'+id);grades[id]=roll<odds.legend?3:roll<odds.legend+odds.rare?2:1;}
  if(Object.keys(grades).length)r.grades=grades;else delete r.grades;
}
// A grade belongs to a card on the screen; a card swapped out (for the corpse card) takes its grade with it.
function pruneGrades(r){if(!r?.grades)return;for(const id of Object.keys(r.grades))if(!r.offers.includes(id))delete r.grades[id];if(!Object.keys(r.grades).length)delete r.grades;}
function gradeRoll(text){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return (h>>>0)/4294967296;}
export function rewardGrade(state,id){const g=state.reward&&state.reward.kind!=='shop'?state.reward.grades?.[id]:null;return [1,2,3].includes(g)?g:1;}
// Taking an item: its trait goes up by the card's grade, and in a growth run a won item (not a bought one) adds its own stats too.
const itemAdds=(state,id)=>state.growth===1&&state.reward?.kind!=='shop'?itemStats(EQUIPMENT[id]):{};
function takeItem(state,id){
  const passive=EQUIPMENT[id].passive,grade=rewardGrade(state,id);learnSkill(state,passive);
  for(let n=1;n<grade&&(state.build.passives[passive]||0)<levelCap(state,passive);n++)learnSkill(state,passive);
  state.inventory.push(id);addStats(state,itemAdds(state,id));
}
// 2026-12-31: what taking an item really changes, measured by taking it on a copy, so the card can never disagree with the
// rules. total = item (its own stats) + trait (what the trait levels add).
const shownStats=s=>({power:s.player.power||0,armor:s.player.armor||0,crit:(s.player.crit??BASE_CRIT)+5*passiveLevel(s,'precision'),evade:(s.player.evade??BASE_EVADE)+4*passiveLevel(s,'evasion'),maxHp:s.player.maxHp});
export function itemGain(state,id){
  const gap=(a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,b[k]-a[k]]).filter(([,n])=>n)),before=shownStats(state);
  const taken=clone(state),worn=clone(state);
  try{takeItem(taken,id);}catch{return {total:{},item:{},trait:{}};} // a shop card whose trait no longer fits (trait slots full)
  addStats(worn,itemAdds(worn,id));
  const total=gap(before,shownStats(taken)),item=gap(before,shownStats(worn));
  return {total,item,trait:Object.fromEntries(Object.keys(total).map(k=>[k,total[k]-(item[k]||0)]).filter(([,n])=>n))};
}
function random(state) {
  let x = state.rng >>> 0;
  x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
  state.rng = x >>> 0;
  return state.rng / 4294967296;
}
export function chapter(state) { return CHAPTERS[state.stage]; }
export function currentNode(state) { const routed=routeNode(state);if(routed){if(!routed.fork)return routed;const pair=FORK_PAIRS[state.events?.[state.stage+':'+state.node]??0]||FORK_PAIRS[0];return {...routed,choices:pair.map(key=>forkChoice(state,key))};}const node=chapter(state)?.nodes[state.node];const event=state.events?.[state.stage+':'+state.node];
  // Some forks become a small roadside event instead (picked once per run, see beginNode).
  const roadside=node?.maybeEvent?state.events?.[state.stage+':'+state.node+'e']:undefined;
  if(roadside!==undefined){const picked=RANDOM_EVENTS[roadside];return {...node,fork:false,random:true,...picked,...(picked?.seasons?.[ROUTE[state.stage]]||{})};}
  if(node?.fork){const pair=FORK_PAIRS[event??((state.stage*3+state.node)%6)]||FORK_PAIRS[0];return {...node,choices:pair.map(key=>forkChoice(state,key))};}
  if(!node?.random||event===undefined)return node;const picked=RANDOM_EVENTS[event];return {...node,...picked,...(picked?.seasons?.[ROUTE[state.stage]]||{})}; }
function forkChoice(state,key){const {labels:all,...option}=FORK_OPTIONS[key],node=chapter(state)?.nodes?.[state.node],labels=all[node?.background==='village'||state.node===0?'town':chapter(state)?.season]||all.spring,label=labels[(state.stage+state.node)%labels.length];if(option.recharge)return {...option,label,fork:key,effect:{recharge:true},tip:'모래 가득 채움 · 지금 '+(state.supplies?.sand??sandMax(state))+'/'+sandMax(state)};if(!option.rest)return {...option,label,fork:key};const heal=Math.ceil(state.player.maxHp*option.rest*(SEASON_RULES[state.stage]?.restMul||1)*(state.omen==='backflow'?OMEN_RULES.backflowRest:1));return {...option,label,fork:key,effect:{heal},tip:'체력 '+heal+' 회복'};}
// Which two options a fork shows: a camp before the guardian always offers a rest; elsewhere a
// rest shows up only when the hero is hurt, and the pedlar only when there is silver to spend.
function pickForkPair(state,node){
  const hurt=state.player.hp<state.player.maxHp*.6,rich=state.player.coins>=SHOP_PRICES.gear;
  const ok=FORK_PAIRS.map((pair,i)=>({pair,i})).filter(({pair})=>(node.camp?pair[1]==='recharge':pair[1]!=='recharge'&&(hurt||pair[0]!=='rest'))&&(rich||!pair.includes('shop'))&&true);
  const shops=SEASON_RULES[state.stage]?.shopBias?ok.filter(({pair})=>pair.includes('shop')):[],pool=shops.length&&random(state)<.6?shops:ok;
  return (pool.length?pool:[{i:6}])[Math.floor(random(state)*(pool.length||1))].i;
}
export function knownSpells(state) { return state.build?Object.keys(state.build.actives):['fireball', ...state.player.books.map(book => SEASONS[book].spell)]; }
export function primarySkill(state) {return talentOf(state).start;}
export function fireDamage(state) { return SPELLS.fireball.base + (state.player.fireball - 1) * 3 + state.player.power; }
export function normalizeRun(input){
  if(!input||typeof input!=='object')return input;
  const s=clone(input);s.talent??='mage';if(s.player){s.player.crit??=BASE_CRIT;s.player.evade??=BASE_EVADE;}s.difficulty??=DEFAULT_DIFFICULTY;if(s.talent==='necromancer')s.minions??=[];s.events??={};s.relations??={};if(s.part===undefined&&Number.isInteger(s.stage)&&s.stage>PART_ONE_LAST)s.part=2;
  if(s.contentVersion===undefined){
    // Saves from before the 12-node layout: old node index → its place in that layout.
    const expand=(stage,node)=>stage===0?(node<=4?node:node+4):(node<=3?node:node+5);
    if(Number.isInteger(s.node))s.node=expand(s.stage,s.node);
    s.events=Object.fromEntries(Object.entries(s.events).map(([key,value])=>{const [stage,node]=key.split(':').map(Number);return [stage+':'+expand(stage,node),value];}));
    s.contentVersion=2;
  }
  if(s.contentVersion===2){
    // Flow v3 (8 nodes a season): place the old 12-node position on the new layout by the
    // battles already behind it. Story scenes land on a fork, fights and rewards on a battle.
    const layout=LEGACY_LAYOUT[s.stage===0?0:1],before=[...layout.slice(0,s.node)].filter(t=>t==='b').length;
    if(Number.isInteger(s.node)&&s.node>=0&&s.node<layout.length){
      if(['story','outcome'].includes(s.scene))s.node=[0,2,4,6][Math.min(before,3)];
      else s.node=s.node===layout.length-1?7:[1,3,5][Math.min(before,2)];
    }
    // A paused result keeps only what it still owes (a reward); ambush fights are gone.
    if(s.scene==='outcome'&&s.outcome){const {deltas,reward,upgrade}=s.outcome;s.outcome={index:0,deltas:deltas||{},...(reward?{reward}:{}),...(upgrade?{upgrade}:{})};s.pendingEnemy=null;}
    if(s.battle?.fromEvent)delete s.battle.fromEvent;
    s.events={};s.contentVersion=3; // random event nodes are gone; forks draw their pair when reached

  }
  if(s.contentVersion===3){
    // Flow v4: the camp and the guardian moved from nodes 6 and 7 to 8 and 9.
    if(Number.isInteger(s.node)&&s.node>=6)s.node+=2;
    if(s.events&&typeof s.events==='object'){const moved={};for(const [k,v] of Object.entries(s.events)){const m=/^(\d+):(\d+)(e?)$/.exec(k);moved[m&&Number(m[2])>=6?m[1]+':'+(Number(m[2])+2)+m[3]:k]=v;}s.events=moved;}
    if(s.flags&&s.node>=8)for(let st=0;st<=s.stage;st++)s.flags['camp:'+st+':8']=true;
    s.contentVersion=4;
  }
  if(s.player){s.player.level??=1;s.player.xp??=0;}
  if(!s.build&&s.player)s.build={actives:Object.fromEntries(['fireball',...(s.player.books||[]).map(book=>SEASONS[book]?.spell).filter(Boolean)].map(id=>[id,1])),passives:{}};
  if(s.build){
    // Five-slot bar (basic attack, guard, three free): focus became a free-slot skill,
    // and builds from the old five-active bar keep their basic attack and highest-level skills.
    const actives=s.build.actives||{},start=talentOf(s).start;
    // 2026-12-09: the necromancer's basic attack became 시체 돌격; an old 시드는 매듭 start turns into it.
    if(s.talent==='necromancer'&&!s.build.path&&!actives.boneCharge){const level=actives.wither||1;delete actives.wither;if(s.build.uses)delete s.build.uses.wither;if(s.build.branch?.wither)delete s.build.branch.wither;if(s.build.legend?.wither){s.build.legend.boneCharge=s.build.legend.wither;delete s.build.legend.wither;}actives.boneCharge=level;s.build.actives=actives;}
    // 2026-12-15: the basic attack no longer changes with the path. An old save whose path swapped it gets the
    // talent's own basic attack back; the path's opening skill stays as an ordinary skill.
    if(!actives[start]){const keys=Object.keys(actives);if(keys.length>=ACTIVE_LIMIT){const drop=keys.sort((x,y)=>actives[x]-actives[y])[0];delete actives[drop];if(s.build.uses)delete s.build.uses[drop];}actives[start]=1;s.build.actives=actives;}
    // 집중 was retired (2026-12-09): only the basic attack and guard are fixed, every other slot is free.
    // 2026-12-10 (user): grades past Lv3, legendary forms, branches and sigils are gone.
    for(const key of Object.keys(actives))if(actives[key]>levelCap(s,key))actives[key]=levelCap(s,key);
    if(s.build.basics)for(const key of Object.keys(s.build.basics))if(s.build.basics[key]>3)s.build.basics[key]=3;
    if(s.build.legend)for(const key of Object.keys(s.build.legend))if(key==='focus')delete s.build.legend[key];
    if(s.build.legend&&Object.keys(s.build.legend).length>1)s.build.legend=Object.fromEntries(Object.entries(s.build.legend).slice(0,1));
    delete s.build.branch;
    if(actives.focus){delete actives.focus;if(s.build.uses)delete s.build.uses.focus;if(s.build.legend)delete s.build.legend.focus;}
    const extra=Object.keys(actives).filter(id=>id!==start).sort((a,b)=>actives[b]-actives[a]).slice(ACTIVE_LIMIT-1);
    for(const id of extra){delete actives[id];if(s.build.uses)delete s.build.uses[id];}
    if(s.build.basics)for(const id of Object.keys(s.build.basics))if(!BASIC_SKILLS.includes(id))delete s.build.basics[id];
    // 2026-12-10: every talent holds its own ability (Lv1 at the start).
    s.build.passives??={};if(CORE_ABILITY[s.talent]&&!s.build.passives[CORE_ABILITY[s.talent]])s.build.passives[CORE_ABILITY[s.talent]]=1;
  }
  normalizeResources(s);
  if(s.battle&&!s.rulesVersion&&ENEMIES[s.battle.enemyId]){
    const b=s.battle,base=ENEMIES[b.enemyId],legacy=(b.enemyId==='spring'?142:LEGACY_HP[b.enemyId]??base.hp)+s.stage*(base.boss?41:17),current=enemyStats(s).maxHp;
    if(b.maxHp===legacy&&Number.isInteger(b.hp)&&b.hp>0&&b.hp<=legacy){b.hp=Math.max(1,Math.ceil(b.hp*current/legacy));b.maxHp=current;}
  }else if(s.battle&&!s.balanceVersion&&ENEMIES[s.battle.enemyId]){
    const b=s.battle,base=ENEMIES[b.enemyId],previous=(LEGACY_HP[b.enemyId]??base.hp)+s.stage*(base.boss?50:20),current=enemyStats(s).maxHp;
    if(b.maxHp===previous&&Number.isInteger(b.hp)&&b.hp>0&&b.hp<=previous){b.hp=Math.max(1,Math.ceil(b.hp*current/previous));b.maxHp=current;}
  }else if(s.battle&&s.balanceVersion===3&&ENEMIES[s.battle.enemyId]){
    // Balance v4 retuned enemy growth: a battle saved under v3 keeps its health proportion.
    const b=s.battle,previous=balanceV3MaxHp(s),current=enemyStats(s).maxHp;
    if(b.maxHp===previous&&Number.isInteger(b.hp)&&b.hp>0&&b.hp<=previous){b.hp=Math.max(1,Math.ceil(b.hp*current/previous));b.maxHp=current;}
  }else if(s.battle&&s.balanceVersion===6&&ENEMIES[s.battle.enemyId]){
    // Balance v7 (2026-12-28) made road foes sturdier: a battle saved under v6 keeps its health proportion.
    const b=s.battle,base=enemyStats(s,b.enemyId,{road:false}).maxHp,previous=b.elite?Math.round(base*ELITE.hp):base,current=b.elite?Math.round(enemyStats(s).maxHp*ELITE.hp):enemyStats(s).maxHp;
    if(b.maxHp===previous&&Number.isInteger(b.hp)&&b.hp>0&&b.hp<=previous){b.hp=Math.max(1,Math.ceil(b.hp*current/previous));b.maxHp=current;}
  }else if(s.battle&&s.balanceVersion===5&&ENEMIES[s.battle.enemyId]){
    // Balance v6 (2026-12-28) reshaped the first chapter's seasons and fierce foes: a battle saved under v5 keeps its health proportion.
    const b=s.battle,base=enemyStats(s,b.enemyId,{foe:false,road:false}).maxHp,previous=b.elite?Math.round(base*ELITE_V5.hp):base,current=b.elite?Math.round(enemyStats(s).maxHp*ELITE.hp):enemyStats(s).maxHp;
    if(b.maxHp===previous&&Number.isInteger(b.hp)&&b.hp>0&&b.hp<=previous){b.hp=Math.max(1,Math.ceil(b.hp*current/previous));b.maxHp=current;}
  }else if(s.battle&&s.balanceVersion===4&&ENEMIES[s.battle.enemyId]){
    // Balance v5 lengthened fights (sturdier enemies): a battle saved under v4 keeps its health proportion.
    const b=s.battle,previous=enemyStats(s,b.enemyId,{paced:false,foe:false,road:false}).maxHp,current=enemyStats(s).maxHp;
    if(b.maxHp===previous&&Number.isInteger(b.hp)&&b.hp>0&&b.hp<=previous){b.hp=Math.max(1,Math.ceil(b.hp*current/previous));b.maxHp=current;}
  }
  // Balance v8 (2026-12-31): spring's first fights and the levels of a growth run changed; a battle saved under v7 keeps
  // its health proportion.
  if(s.battle&&s.balanceVersion===7&&s.growth===1&&ENEMIES[s.battle.enemyId]){
    const b=s.battle,size=n=>b.elite?Math.round(n*ELITE.hp):n,previous=size(enemyStats(s,b.enemyId,{tuned:false}).maxHp),current=size(enemyStats(s,b.enemyId).maxHp);
    if(b.maxHp===previous&&Number.isInteger(b.hp)&&b.hp>0&&b.hp<=previous){b.hp=Math.max(1,Math.ceil(b.hp*current/previous));b.maxHp=current;}
  }
  // Balance v9 (2026-12-31): the first spring fight got its turns back; a battle saved under v8 keeps its health proportion.
  if(s.battle&&s.balanceVersion===8&&s.growth===1&&s.stage===0&&s.node===1&&SPRING_HP_V8[s.talent]&&ENEMIES[s.battle.enemyId]){
    const b=s.battle,current=enemyStats(s,b.enemyId).maxHp,previous=current*SPRING_HP_V8[s.talent]/GROWTH_SPRING[s.talent][1][0];
    if(Math.abs(b.maxHp-previous)<=1&&Number.isInteger(b.hp)&&b.hp>0&&b.hp<=b.maxHp){b.hp=Math.max(1,Math.ceil(b.hp*current/b.maxHp));b.maxHp=current;}
  }
  // Before the bestiary every ambush fork hid the spring needleRoot; later seasons now hide their own.
  if(s.stage>0&&s.outcome?.encounter==='needleRoot'){const e=currentNode(s)?.choices?.[s.outcome.index]?.encounter;if(e)s.outcome.encounter=e;}
  s.rulesVersion??=2;s.balanceVersion=9;s.skillBar=2;
  if(s.battle)normalizeCombat(s.battle,s.talent);
  return s;
}
// Guardian base health before balance v4, used only to migrate saves made under older rules.
const SPRING_HP_V8={mage:.68,spellblade:.6};
const LEGACY_HP={summer:156,autumn:165,winter:175};
function balanceV3MaxHp(state){
  const id=state.battle.enemyId,base=ENEMIES[id],late=Math.max(0,state.stage-1);
  const growth=base.boss?{hp:50,hpCurve:12}:{hp:20,hpCurve:4};
  return Math.round((LEGACY_HP[id]??base.hp)+state.stage*growth.hp+late*late*growth.hpCurve);
}
// Guardians change habits at half health (mid-bosses, 2026-12-15); the demon at 35%.
// Proposal C (2026-12-24, awaiting approval): a fresh second-story hero of a talent that falls behind
// starts with its core ability already grown. Applied only when a new part-2 run is made, so saved runs,
// battles in progress and the first story are untouched.
export const PART_TWO_START={spellblade:{core:3}};
function applyPartTwoStart(state){const start=PART_TWO_START[state.talent];if(start?.core)state.build.passives[CORE_ABILITY[state.talent]]=start.core;}
export const GUARDIAN_BOOST={hp:1.3,attack:1.1};
export const phaseAt=id=>id==='final'?.35:.5;
// 2026-12-29 (HQ 07:26): every second-act habit has more than one answer. A blow this share of the guardian's
// health knocks the bloom off; a burning, poisoned or cursed guardian heals half from a bloom or a drain.
export const BOSS_ACTS={bloomBlow:.09};
const foeAfflicted=b=>(b.burnTurns||0)>0||(b.toxin||0)>0||(b.curse||0)>0||(b.chill||0)>0||(b.reagentA||0)>0||(b.reagentB||0)>0;
export function enemyStats(state, id = state.battle?.enemyId, {paced=true,foe=true,road=true,tuned=true}={}) {
  const base = ENEMIES[id];
  if (!base) throw new Error('없는 적');
  const season=ROUTE[state.stage];
  const names={thorn:{spring:'뒤엉킨 가시뿌리',summer:'번지는 가시덩굴',autumn:'낙엽 속 가시뿌리',winter:'서리 감긴 가시뿌리'},mushroom:{spring:'이끼등불 버섯',summer:'초록등불 버섯',autumn:'낙엽등불 버섯',winter:'푸른등불 버섯'}};
  // Part 2 starts a fresh hero, so it scales like part 1 again; its foes are the later lands' own.
  const tier=partOf(state)===2?state.stage-PART_ONE_LAST-1:state.stage;
  const growth=ENCOUNTER_SCALING[base.boss?'guardian':'normal'],late=Math.max(0,tier-1);
  const returned=state.stage>=4&&!base.boss;
  // Guardians are the land's mid-boss (2026-12-15): sturdier and heavier than the road's foes.
  const midBoss=base.boss&&id!=='final'?GUARDIAN_BOOST:{hp:1,attack:1};
  const level=levelOf(state,tuned),spring=tuned&&springRoad(state,base.boss)||[1,1];
  const climbHp=1+(level.climbHp||0)*tier,climb=1+(level.climb||0)*tier; // harder levels keep rising season after season
  const seasonFoe=foe&&partOf(state)!==2&&SEASON_RULES[state.stage]?.foe||{hp:1,attack:1};
  const roadFoe=road&&!base.boss?ROAD_FOE:{hp:1,attack:1};
  return { ...base, name:(state.battle?.elite&&state.battle.enemyId===id?'사나운 ':returned?'세월 묵은 ':'')+(names[id]?.[season]||base.name), maxHp: Math.round((base.hp+tier*growth.hp+late*late*growth.hpCurve)*level.hp*climbHp*midBoss.hp*(state.omen==='goldWind'?OMEN_RULES.goldHp:1)*(paced?(tier?FIGHT_PACE.hp:FIGHT_PACE.firstHp):1)*seasonFoe.hp*roadFoe.hp*v2Pace(state,base.boss,tuned)*spring[0]), attack:Math.round((base.attack+tier*growth.attack+late*growth.attackCurve)*level.attack*midBoss.attack*climb*(paced?(tier?FIGHT_PACE.attack:FIGHT_PACE.firstAttack):1)*seasonFoe.attack*roadFoe.attack/Math.sqrt(v2Pace(state,base.boss,tuned))*v2PaceAttack(state,tuned)*spring[1]) };
}
// 2026-12-30 (6단계): on a v2 run the guardian's seasonal fade stops at this maximum health, so a low-health path (가시 반격)
// is not left with 14 health by winter.
const GUARDIAN_FADE_FLOOR=90;
// 2026-12-30 (엉성이님 06:53): a free run is paced by its basic attack (FREE_PACE, by talent and attack), not by a path.
// A growth run's own row of its difficulty (content.js `growth`), and spring's first squares (GROWTH_SPRING). `tuned:false`
// gives the numbers of balance v7, for battles saved then.
function levelOf(state,tuned=true){
  const picked=DIFFICULTIES[state.difficulty]||DIFFICULTIES[DEFAULT_DIFFICULTY],two=partOf(state)===2,row={...picked,...(two?picked.two:null)};
  if(!tuned||state.growth!==1)return row;
  // `by`: how much harder the level strikes a talent that holds out better than the rest (attack only).
  if(two){Object.assign(row,picked.two?.growth);row.attack*=(picked.two?.growthAttack||1)*(picked.two?.growth?.by?.[state.talent]||1);row.climb+=picked.two?.rise?.[state.talent]||0;}else{Object.assign(row,picked.growth);row.attack*=picked.growth?.by?.[state.talent]||1;row.climb+=picked.growth?.rise?.[state.talent]||0;}
  return row;
}
function springRoad(state,boss){return state.growth===1&&state.stage===0&&!boss?GROWTH_SPRING[state.talent]?.[state.node]:null;}
function paceRow(state,tuned=true){if(state.basicPick!==1)return null;if(state.growth===1)return (tuned&&partOf(state)!==2?GROWTH_PACE:GROWTH_PACE_V7)[state.talent]||null;if(isFree(state)&&!state.build?.derived){const r=FREE_PACE[state.talent]?.[talentOf(state).start];return r?[1,1,r[2]??1]:null;}if(state.build?.path)return V2_PACE[state.talent]?.[state.build.path]||null;const id=talentOf(state).start;return FREE_PACE[state.talent]?.[id]||(()=>{const l=lineOfAttack(id);return l?V2_PACE[l.talent]?.[l.key]:null;})()||null;}
function v2PaceAttack(state,tuned=true){return paceRow(state,tuned)?.[2]??1;}
function v2Pace(state,boss,tuned=true){const p=paceRow(state,tuned);return p?p[boss?1:0]:1;}
export function intent(state) {
  if (!state.battle) return null;
  const enemy = enemyStats(state), b = state.battle;
  const enraged = enemy.boss && b.hp <= b.maxHp * phaseAt(b.enemyId);
  const pattern=enraged&&enemy.phaseTwo?enemy.phaseTwo:enemy.pattern;
  const move=pattern[b.index%pattern.length];
  const pressure=enemy.boss?Math.min(6,Math.max(0,Math.floor((b.turn-12)/4)+1)):0; // every turn is one enemy action
  // School rules change the blow, and one short clause in the prose lets a careful reader see it coming.
  const R=SCHOOL_RULES;let boost=1,cue='',burst=false,linked=false;
  if(move.arcane&&!move.preparing&&(b.eCharge||0)>=2){boost*=R.arcaneBurst;burst=true;cue=' 모인 마력이 한계까지 차오른다.';}
  if(move.edge&&b.eLast&&b.eLast!==move.edge){boost*=R.edgeSwitch;linked=true;cue=cue||' 앞선 기세를 끊지 않고 잇는다.';}
  if(move.detonate&&b.eReagent>0){boost*=1+R.reagentBurst*b.eReagent;cue=cue||' 스며든 시약이 부글거린다.';}
  if(move.thorns)cue=' 몸 곳곳에 가시가 돋는다.';
  if(move.raise&&(b.eMinions||0)<R.minionCap)cue=' 발밑에서 무언가가 꿈틀댄다.';
  if(move.device&&(b.eDevices||0)<R.deviceCap)cue=' 딸깍, 무언가가 맞물린다.';
  // A wind-up that was not broken: the next blow carries it (a heavy blow to guard against).
  const charged=Boolean(b.charged&&!move.preparing);if(charged){boost*=levelOf(state).charged||TELL_RULES.charged;cue=' 모아 둔 힘을 한꺼번에 싣는다.';}
  // Season rule (SEASON_RULES): the heat makes long fights hurt; an elite foe hits harder.
  const rule=SEASON_RULES[state.stage];if(rule?.heatTurn&&b.turn>=rule.heatTurn){boost*=rule.heat;cue=cue||' 열기에 숨이 가빠진다.';}
  if(b.elite)boost*=ELITE.attack;
  // 2026-12-29 (user: 너무 쉽다 겜이): from 보통 on a blow you were warned of costs more if you
  // take it on the chin; guarding still cuts it the usual way. Ignoring the tell is what hurts.
  if((move.heavy||charged)&&!move.preparing)boost*=levelOf(state).heavy||1;
  if(state.omen==='redMoon')boost*=OMEN_RULES.redMoonAttack;
  // 2026-12-29 (민건님: 진행이 분명한 시즌 보스): a difficulty may make the second act hit harder than the default 1.15.
  const damage = Math.round(enemy.attack * move.multiplier * boost * (enraged ? (levelOf(state).enraged||1.15) : 1))+(move.hits?pressure:0);
  const minion=!move.preparing&&b.eMinions?Math.max(1,Math.round(enemy.attack*R.minionHit)):0;
  const tier=move.preparing?'준비':move.heavy||burst||charged?'강공':move.multiplier<1?'약공':'중공';
  return { ...move, heavy:Boolean(move.heavy||charged), tell:charged?'모아 둔 힘을 한꺼번에 싣는다.':(move.tell||'')+cue, damage, hits: move.hits || 0, enraged,pressure,tier,burst,linked,minion,minions:move.preparing?0:b.eMinions||0,school:enemy.school };
}

// Enemies no longer walk a fixed loop the player can memorise; each turn the next action is
// drawn from the seeded run RNG (so reloading cannot reroll it) with a few readable habits:
// no two heavy blows or two wind-ups in a row, and a wind-up always leads into a heavy blow.
const OPENING_HITS=spell=>!['burn','curse','toxin','summon','device','counter'].includes(spell);
function nextMoveIndex(state,previous){
  const enemy=enemyStats(state),b=state.battle;
  const pattern=enemy.boss&&b.hp<=b.maxHp*phaseAt(b.enemyId)&&enemy.phaseTwo?enemy.phaseTwo:enemy.pattern;
  const indices=pattern.map((_,i)=>i);
  const heavy=indices.filter(i=>pattern[i].heavy);
  if(previous?.preparing&&!previous.broken&&heavy.length)return heavy[Math.floor(random(state)*heavy.length)];
  // A broken wind-up (growth runs) no longer has to lead into a big blow.
  let pool=indices.filter(i=>!(previous?.heavy&&pattern[i].heavy)&&!(previous?.preparing&&pattern[i].preparing));
  if(!pool.length)pool=indices;
  // 어려움부터 (content.js `bold`): the enemy reaches for its warned moves more often, so there is more to read each fight.
  const bold=levelOf(state).bold||0,told=bold?pool.filter(i=>pattern[i].heavy||pattern[i].preparing):[];
  if(told.length&&random(state)<bold)pool=told;
  return pool[Math.floor(random(state)*pool.length)];
}

function effect(state, values = {}) {
  const p = state.player;
  if (values.maxHp) p.maxHp = clamp(p.maxHp + values.maxHp, 1, 999);
  if (values.maxMana) p.maxMana = clamp(p.maxMana + values.maxMana, 1, 30);
  for (const [key, max] of [['power',300],['fireball',20],['armor',20],['crit',60],['evade',40],['regen',8],['burn',30],['potions',20],['coins',100000]]) {
    if (values[key]) p[key] = values[key]>0?Math.max(p[key],clamp(p[key]+values[key],key==='fireball'?1:0,max)):clamp(p[key]+values[key],key==='fireball'?1:0,max);
  }
  if (values.damage) p.hp = Math.max(0, p.hp - values.damage);
  if (values.heal) p.hp = clamp(p.hp + values.heal, 0, p.maxHp);
  if (values.refill) {p.mana = p.maxMana;restock(state);}
  if (values.recharge) restock(state,true);
  if (values.first) state.flags.firstStrike = true;
}

// 시간의 조각: an ability shard raises that ability three levels and gives its item stat;
// a battle shard is kept and acts at the start of every battle.
function applyShard(state,id,events){
  const info=rewardInfo(state,id);if(!info)throw new Error('지금 고를 수 없는 조각');const ability=shardAbility(id);
  if(ability){const pool=state.build.passives;if(!pool[ability]&&Object.keys(pool).length>=PASSIVE_LIMIT)throw new Error('특성 최대 6종');for(let n=0;n<SHARD_LEVELS&&(pool[ability]||0)<levelCap(state,ability);n++)learnSkill(state,ability);}
  else effect(state,BATTLE_SHARDS[id.slice(6)].effect||{});
  state.shards=[...(state.shards||[]),id.slice(6)];events.push({type:'upgrade'});
}
// The journey opens with one shard picked from three. The three are fixed by the run's id (not its
// random stream), so offering them changes nothing else about the run and a reload shows the same three.
export const INERT_AT_START={alchemist:['reagentArt'],necromancer:['corpseLord']};
// 2026-12-30 (엉성이님 핵심 루프 v2): the run starts with the talent's first basic attack. When it reaches Lv3, the next
// story page offers its three derived attacks, one per path (the first attack's own line included). By spring's 9th
// square the offer opens whatever the level, so the spring guardian is fought with a derived attack; a run that starts
// in part 2 gets it on its first page. The pick fixes the path, defence and health; nothing later changes them.
// (The name stays for old callers.)
export const DERIVE_BY_NODE=8;
export function startShardOffers(state){
  // Only runs begun under this rule (basicPick 1) are offered it; an older save keeps exactly what it had.
  if(state.growth===1)return fateOffers(state);
  if(state.basicPick!==1||state.scene!=='story')return [];
  if(state.build?.path){return [];} // an older v2 save already derived
  // 2026-12-30 (엉성이님 06:53): three basic attacks, then three defences, drawn at random for this run; later the
  // derive offers the attack in hand beside two others. An older v2 save that had begun keeps its attack and defence.
  const begun=Boolean(state.build.basicSet)||state.stage>0||state.node>0||state.completed?.length>0;
  if(!begun)return drawCards(state,'basic',basicPool(state.talent)).map(id=>'basic:'+id);
  if(!state.build.guardKind&&state.build.basicSet)return drawCards(state,'guard',usefulGuards(state)).map(k=>'guardKind:'+k);
  const first=talentOf(state).start,ready=(state.build?.actives?.[first]||0)>=BASIC_FIRST_MAX||state.stage>0||(state.stage===0&&state.node>=DERIVE_BY_NODE);
  if(state.build.derived||!ready)return [];
  return drawCards(state,'derive',basicPool(state.talent),first).map(id=>'derive:'+id);
}
// Cards for the start picks come from the run's id, not from its random stream, so looking at them changes nothing.
// At least two own cards when the talent has them; the rest leans 2:1 toward own cards.
// A defence that works through corpses, wisps or devices is offered only when the build has them.
const GUARD_NEEDS={boneWall:s=>hasLine(s,'corpse'),wispGuard:s=>hasLine(s,'wisp'),deviceWall:s=>s.talent==='alchemist'};
function usefulGuards(state){const {own,shared}=guardPool(state.talent),ok=k=>!GUARD_NEEDS[k]||GUARD_NEEDS[k](state);return {own:own.filter(ok),shared:shared.filter(ok)};}
function drawCards(state,salt,{own,shared},keep=null){
  let h=2166136261;for(const c of state.id+':'+salt+':'+state.talent+':'+(state.stage||0)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}
  const r=()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return ((h>>>0)%1000003)/1000003;};
  const out=keep?[keep]:[];const free=list=>list.filter(x=>!out.includes(x));
  while(out.filter(x=>own.includes(x)).length<2&&out.length<3&&free(own).length){const left=free(own);out.push(left[Math.floor(r()*left.length)]);}
  while(out.length<3){const pool=[...free(own).flatMap(x=>[x,x]),...free(shared)];if(!pool.length)break;out.push(pool[Math.floor(r()*pool.length)]);}
  for(let i=out.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
  return out;
}
export const startBasicOffers=startShardOffers;
const homePath=state=>Object.entries(PATHS[state.talent]||{}).find(([,p])=>p.start===TALENTS[state.talent]?.start)?.[0]||Object.keys(PATHS[state.talent]||{})[0];
function pickBasic(state,key,events){
  choosePath(state,key);if(state.talent==='necromancer'&&key==='corpse'&&!(state.minions||[]).length)startCorpse(state);
  state.flags??={};state.flags.lines={...(state.flags.lines||{}),[key]:true};events.push({type:'upgrade',basic:state.build.basic,path:key});
}
// 2026-12-30 (엉성이님 06:53): a start card sets only what it names. 'basic:' swaps the attack, 'guardKind:' the defence,
// 'derive:' keeps or swaps the attack and lets it climb to Lv5. Health and every other card stay as they were.
function applyStartCard(state,id,events){
  const [kind,key]=id.split(':');const before=talentOf(state).start;
  // 2026-12-30: a 흔적 that lowers the sand cap (마른 모래 12칸) also lowers the sand in hand, so 정보 never reads 16 / 12.
  if(kind==='fate'){applyFate(state,key,events);if(state.supplies&&state.supplies.sand>sandMax(state))state.supplies.sand=sandMax(state);return;}
  if(kind==='guardKind'){if(!guardDef(key))throw new Error('없는 방어');state.build.guardKind=key;events.push({type:'upgrade',guard:key});return;}
  if(!SPELLS[key])throw new Error('없는 기본 공격');
  const rest=Object.entries(state.build.actives).filter(([k])=>k!==before&&k!==key);
  state.build.actives=Object.fromEntries([[key,1],...rest]);state.build.basic=key;if(state.build.branch)delete state.build.branch[before];
  if(kind==='basic')state.build.basicSet=true;
  if(kind==='derive'){state.build.derived=true;delete state.build.uses?.[key];}
  if(state.talent==='necromancer'){if(key==='boneCharge'&&!(state.minions||[]).length)startCorpse(state);if(!hasLine(state,'corpse'))state.minions=[];}
  events.push({type:'upgrade',basic:key});
}
function startBattle(state,id,events,fromEvent=false){
  const enemy=enemyStats(state,id);
  state.pendingEnemy=null;state.scene='battle';
  state.battle={enemyId:id,hp:enemy.maxHp,maxHp:enemy.maxHp,index:0,turn:1,shield:0,enemyShield:0,poison:0,burn:0,burnTurns:0,cooldowns:{},telegraphed:true,log:[...(state.lastResult&&!fromEvent?[state.lastResult]:[]),(id===ROUTE[state.stage]&&BOSS_INTROS[state.stage])||(!fromEvent&&currentNode(state)?.intro)||enemy.description||enemy.name+josa(enemy.name,'이','가')+' 길을 막아선다.'],...(fromEvent?{fromEvent:true}:{})};
  // 2026-12-11 user: the scene before a fight must lead into it, so its result line comes first.
  state.lastResult='';
  if(state.omen==='backflow'&&state.player.hp<state.player.maxHp){const before=state.player.hp;state.player.hp=Math.min(state.player.maxHp,state.player.hp+Math.ceil(state.player.maxHp*OMEN_RULES.backflowHeal));state.battle.log.push('물시계가 거꾸로 흐른다. 체력 '+(state.player.hp-before)+' 회복.');}
  normalizeCombat(state.battle,state.talent);
  // 화상 ability: each level also lets the burn pile 3 higher.
  state.battle.burnCap=BURN_CAP+3*passiveLevel(state,'embers');
  // 2026-12-30 (핵심 루프 v2 2단계): tag bonuses set up the fight.
  applyTagStart(state);
  if(state.flags.carryCurse){state.battle.curse=Math.min(10,(state.battle.curse||0)+state.flags.carryCurse);delete state.flags.carryCurse;}
  // Battle shards act at the start of every battle.
  for(const key of state.shards||[]){const start=BATTLE_SHARDS[key]?.start;if(!start)continue;const b=state.battle;
    if(start.shield)b.shield+=start.shield;if(start.weaken)b.weaken=Math.max(b.weaken||0,start.weaken);if(start.burn)addBurn(b,start.burn);if(start.toxin)b.toxin=Math.min(20,(b.toxin||0)+start.toxin);if(start.evade)b.evade=Math.max(b.evade||0,start.evade);if(start.priority)b.priority=1;}
  if(state.flags.firstStrike){delete state.flags.firstStrike;state.battle.priority=1;state.battle.log.push('먼저 기척을 알아챘다.');}
  // A fiercer foe (ELITE_NODES): more health and a harder hit, more silver when it falls.
  if(!fromEvent&&!enemy.boss&&currentNode(state)?.elite){const b=state.battle;b.elite=true;b.maxHp=b.hp=Math.round(b.maxHp*ELITE.hp);b.log.push('유난히 사나운 놈이다.');}
  if(SEASON_RULES[state.stage]?.frostOpen&&!enemy.boss)state.battle.weaken=Math.max(state.battle.weaken||0,1);
  routeBattleStart(state,state.battle,enemy.attack,addBurn);
  if(enemy.boss)routeBossStart(state,state.battle,addBurn);
  if(enemy.boss)events.push({type:'boss',text:enemy.name});
}

function beginNode(state, events) {
  if(inRoute(state)){const raw=routeNode(state),key=state.stage+':'+state.node;if(raw?.fork&&state.events[key]===undefined)state.events[key]=pickForkPair(state,raw);const node=currentNode(state);if(!node)throw new Error('다음 장면 없음');if(node.type==='battle')startBattle(state,node.enemy,events);else state.scene='story';return;}
  const raw=chapter(state)?.nodes[state.node],key=state.stage+':'+state.node;
  if(raw?.random&&state.events[key]===undefined)state.events[key]=Math.floor(random(state)*RANDOM_EVENTS.length);
  if(raw?.maybeEvent&&state.events[key]===undefined&&state.events[key+'e']===undefined&&random(state)<ROADSIDE_CHANCE)state.events[key+'e']=Math.floor(random(state)*RANDOM_EVENTS.length);
  if(raw?.fork&&state.events[key]===undefined&&state.events[key+'e']===undefined)state.events[key]=pickForkPair(state,raw);
  // The camp before a guardian always mends first; the fork then offers more rest or the hourglass.
  if(raw?.camp&&!state.flags['camp:'+key]){state.flags['camp:'+key]=true;const before=state.player.hp;effect(state,{heal:Math.ceil(state.player.maxHp*CAMP_HEAL*(state.omen==='backflow'?OMEN_RULES.backflowRest:1))});const got=state.player.hp-before;if(got>0){state.lastResult='숨을 돌린다. 체력 +'+got+'.';events.push({type:'heal',amount:got});}}
  const node = currentNode(state);
  if (!node) throw new Error('다음 장면 없음');
  if (node.type === 'battle') {
    let id = state.pendingEnemy || node.enemy;
    if(!state.pendingEnemy&&state.stage>0&&NORMAL_ENEMIES.includes(id)){const all=SEASON_ROSTERS[ROUTE[state.stage]]||NORMAL_ENEMIES,met=Array.isArray(state.flags.met)?state.flags.met:[],fresh=all.filter(e=>!met.includes(e)),pool=fresh.length?fresh:all;id=pool[Math.floor(random(state)*pool.length)];state.flags.met=[...met.filter(e=>e!==id),id].slice(-40);}
    if(id !== node.enemy && !node.alternates?.includes(id)&&!(state.stage>0&&NORMAL_ENEMIES.includes(id))) throw new Error('이 길에 없는 적');
    startBattle(state,id,events);
  } else state.scene = 'story';
}

// 2026-12-15 (user): a fallen hero may rise up to twice a run, by watching an ad or spending gems
// (the 계절 여행권 covers both without an ad). Paying is the app's job; the engine only counts.
// Rising costs more on the hard levels: less health back from 악몽 on (bot survival with two
// revives: 어려움 ~35%, 종말 ~10%).
export const REVIVE={max:2,hp:.25,hard:{4:.15,5:.1,6:.1}};
export const reviveHp=state=>REVIVE.hard[state?.difficulty]??REVIVE.hp;
export const revivesLeft=state=>Math.max(0,REVIVE.max-(state?.revives||0));
function die(state, events, cause=null) {
  // 2026-12-29: what felled the hero, for the fall recap (the next move is shown by then).
  if(state.battle&&cause){state.battle.felled=cause;events.push({type:'felled',...cause});}
  if(state.scene==='battle'&&state.battle&&!state.trial&&revivesLeft(state)>0){
    // The blow that felled the hero still ends the enemy's turn: move on to its next move, so a revived
    // hero does not stand in front of the same blow again (the early return skipped this bookkeeping).
    const b=state.battle,e=enemyStats(state),pattern=e.boss&&b.hp<=b.maxHp*phaseAt(b.enemyId)&&e.phaseTwo?e.phaseTwo:e.pattern,move=pattern[b.index%pattern.length];
    if(move&&!move.preparing){b.index=nextMoveIndex(state,move);b.charged=false;}b.telegraphed=true;b.turn++;
    state.player.hp=0;state.battle.fallen=true;events.push({type:'fallen',left:revivesLeft(state)});return state;}
  return dieForGood(state,events);
}
function dieForGood(state, events) {
  events.push({ type: 'death', text: '쓰러졌다. 첫 번째 봄으로 돌아간다.' });
  const reset = newRun((state.rng ^ 0x9e3779b9) >>> 0,state.talent||'mage',state.difficulty||DEFAULT_DIFFICULTY,partOf(state));
  reset.trial=Boolean(state.trial);
  reset.scene = 'death';
  return reset;
}

export const STORY_REWARDS=['train','passive','shop','shard'];
const STORY_PICKLESS=['train'];
function storyUpgrade(state,kind){
  const start=talentOf(state).start,level=id=>SPELLS[id].type==='basic'?(state.build.basics?.[id]||1):state.build.actives[id]||0;
  const open=id=>SPELLS[id]&&!legendOf(state,id)&&level(id)<Math.min(SPELLS[id].maxLevel,EPIC);
  const others=[...Object.keys(state.build.actives).filter(id=>id!==start),'guard'].filter(open);
  // 2026-12-10 (user): training lifts the basic attack only to Lv2; past that it must be found.
  const pool=kind==='train'?(level(start)<2&&open(start)?[start]:others):(others.length?others:open(start)&&level(start)<2?[start]:[]);
  if(!pool.length){effect(state,{heal:16});return null;}
  const id=pool[Math.floor(random(state)*pool.length)],from=level(id);learnSkill(state,id);
  return {id,from,to:level(id)};
}
// A growth run's trait card odds: [new trait, owned trait, partner of an owned trait (its fusion pair)].
export const GROWTH_TRAIT_ODDS=[1,2,3];
export function growthTraitWeight(state,trait){const lv=id=>state.build.passives[id]||0,own=lv(trait)>0;
  const partner=combosOf(state.talent).some(c=>!hasCombo(state,c.id)&&(c.a===trait&&lv(c.b)>0||c.b===trait&&lv(c.a)>0));
  return (partner?GROWTH_TRAIT_ODDS[2]:own?GROWTH_TRAIT_ODDS[1]:GROWTH_TRAIT_ODDS[0])*passedOdds(state,trait);}
// 2026-12-31 (민건님 01:51: 자유 빌드): the same card kept coming back after it was passed over. A growth run remembers what
// was left on the table, and each time makes that card rarer (never gone); taking it clears the count.
export const PASSED_ODDS=.45;
function passedOdds(state,skill){return state.growth===1?PASSED_ODDS**(state.passed?.[skill]||0):1;}
const cardSkill=id=>EQUIPMENT[id]?.passive||rewardSkill(id);
function rememberPassed(state,offers,taken){
  if(state.growth!==1)return;const seen=state.passed||={};
  for(const id of offers){const k=cardSkill(id);if(k&&id!==taken)seen[k]=Math.min(3,(seen[k]||0)+1);}
  const k=taken&&cardSkill(taken);if(k)delete seen[k];
}
export const CORPSE_OFFER='corpse:raise';
// The corpse card takes the last place; on a growth run it takes the place of a skill card, so the item card (stats and
// a trait level, the road to 공명) stays.
function withCorpse(state,list){
  if(state.growth!==1)return [...list.slice(0,-1),CORPSE_OFFER];
  let at=-1;for(let i=list.length-1;i>=0;i--)if(!EQUIPMENT[list[i]]&&!String(list[i]).startsWith('merge:')){at=i;break;}
  if(at<0)at=list.length-1;const out=[...list];out[at]=CORPSE_OFFER;return out;
}
// One refresh of the cards on the screen; refreshOdds below runs this same draw, so what it says is what the button does.
function redraw(state,gems){
  const corpse=state.reward.offers.includes(CORPSE_OFFER);rememberPassed(state,state.reward.offers,'');
  state.reward.offers=offers(state,state.reward.offers,undefined,gems?{ownedBoost:GEM_REFRESH.ownedBoost}:{});
  if(corpse)state.reward.offers=withCorpse(state,state.reward.offers);
}
// 2026-12-31 (민건님 04:17: 보석 새로고침 확률 표시): what the next refresh gives, before it is paid for. `grades` is exact (the
// grade a card rolls); `cards` is the share of refreshes each card turns up in, counted over `draws` runs of the real draw on
// copies with their own dice, so the run itself is untouched.
export function refreshOdds(state,{gems=true,draws=1000}={}){
  if(state?.scene!=='reward'||!state.reward||['shop','train','passive','shard'].includes(state.reward.kind))return null;
  const r=state.reward,seen={};let seed=2463534242;
  for(let i=0;i<draws;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const copy={...state,rng:seed||1,passed:{...state.passed},reward:{...r}};redraw(copy,gems);for(const id of copy.reward.offers)seen[id]=(seen[id]||0)+1;}
  return {grades:gradeOdds(Math.min(10,(r.refreshes||0)+1)+(r.elite?1:0)),cards:Object.entries(seen).map(([id,n])=>({id,chance:n/draws})).sort((a,b)=>b.chance-a.chance)};
}
function weakestCorpse(state){const m=state.minions||[];if(m.length<corpseLimit(state))return undefined;return m.map((c,i)=>({i,v:c.hp*c.level})).sort((a,b)=>a.v-b.v)[0].i;}
function choosePath(state,path){
  const before=talentOf(state).start,after=PATHS[state.talent]?.[path]?.start||before;state.build.path=path;state.build.basic=after;
  // The basic attack changes with the path; its grade carries over. Under the derive rule the derived attack starts at
  // Lv1 (it hits like the first attack's Lv3, see DERIVED_OFFSET) and climbs to Lv5.
  if(state.basicPick===1){const rest=Object.entries(state.build.actives).filter(([id])=>id!==before&&id!==after);state.build.actives=Object.fromEntries([[after,1],...rest]);if(state.build.branch)delete state.build.branch[before];delete state.build.uses?.[after];}
  else if(after!==before){const level=state.build.actives[before]||1;delete state.build.actives[before];if(state.build.branch)delete state.build.branch[before];state.build.actives[after]=level;}
  const hp=PATH_HP[path]||0;if(hp){state.player.maxHp=Math.max(40,state.player.maxHp+hp);state.player.hp=Math.max(1,Math.min(state.player.maxHp,state.player.hp+hp));}
}
// 2026-12-30: a necromancer who picks 시체 돌격 walks out with one corpse already raised, so the basic attack has
// something to command before the first reward (설계 2절).
function startCorpse(state){const plain={...state,difficulty:DEFAULT_DIFFICULTY,battle:null},id='thorn',e=enemyStats(plain,id),size=Math.min(e.maxHp,Math.round(enemyStats(plain,id,{paced:false}).maxHp*1.4)),hp=Math.max(1,Math.round(size*TALENT_RULES.corpseHp));
  state.minions.push({id,name:e.name,level:1,maxHp:hp,hp,attack:Math.max(1,TALENT_RULES.corpseBase+Math.round(e.attack*TALENT_RULES.corpseAttack))});}
function raiseCorpse(state,events,replace){
  state.minions??=[];
  if(state.minions.length>=corpseLimit(state)){if(!Number.isInteger(replace)||!state.minions[replace])throw new Error('보낼 시체 먼저 선택');state.minions.splice(replace,1);}
  // A corpse's health follows the creature's own size, not the stretched fight length.
  // and the standard difficulty: a harder world does not hand out stronger corpses.
  const plain={...state,difficulty:DEFAULT_DIFFICULTY},e=enemyStats(plain,state.reward.corpse),size=Math.min(e.maxHp,Math.round(enemyStats(plain,state.reward.corpse,{paced:false}).maxHp*1.4)),hp=Math.max(1,Math.round(size*TALENT_RULES.corpseHp));
  const offered=1+.5*(state.flags.sacrificed||0);delete state.flags.sacrificed;
  state.minions.push({id:state.reward.corpse,name:e.name,level:1,maxHp:Math.round(hp*offered),hp:Math.round(hp*offered),attack:Math.max(1,Math.round((TALENT_RULES.corpseBase+Math.round(e.attack*TALENT_RULES.corpseAttack))*offered))});
  state.reward.corpse=null;state.flags.raised=true;events.push({type:'raise',text:e.name});
}
// How often an owned skill's next grade turns up (×weight): Lv1→2, Lv2→3. The basic attack also ×basic.
export const UPGRADE_ODDS={owned:[1.4,.35,0],basic:.5,ownedV2:[1.4,.8,.55,.4,0]};
export const GUARD_OFFER_ODDS=.22;
// Pedlar prices in silver (a fight pays 7, a guardian 20).
export const SHOP_PRICES={gear:32,stat:20,potion:10};
export function shopPrice(id){return id==='potion'?SHOP_PRICES.potion:EQUIPMENT[id]||rewardSkill(id)?SHOP_PRICES.gear:SHOP_PRICES.stat;}
// When every skill and ability is already at its top, plain growth cards fill the empty places.
const FIT_WEIGHT=2.5;
// A skill or trait fits the build when its line is one the build already holds (basic attack, a skill or the trait).
function fitsBuild(state,id){const d=SPELLS[id];if(!d)return false;const line=d.route||Object.entries(PATHS[state.talent]||{}).find(([,p])=>p.ability===id)?.[0];return Boolean(line&&hasLine(state,line));}
const lineAbilities=state=>Object.entries(PATHS[state.talent]||{}).filter(([k])=>hasLine(state,k)).map(([,p])=>p.ability);
function offers(state,exclude=[],kind=state.reward?.kind||'legacy',options={}){
  const list=rawOffers(state,exclude,kind,options);if(!['skill','item','legacy'].includes(kind))return list.filter(Boolean);
  // 2026-12-30 (핵심 루프 v2 3단계): every battle reward of a v2 run holds three cards.
  const out=[...new Set(list.filter(Boolean))],size=kind==='skill'&&state.basicPick!==1&&!out.some(id=>id.startsWith('guardForm:'))&&state.omen!=='redMoon'?2:3;for(const id of ['ember','heart','dew'])if(out.length<size&&!out.includes(id))out.push(id);
  // 2026-12-30 (핵심 루프 v2 4·5단계): a fusion that is ready takes the first slot (a boss adds it as a fourth card);
  // otherwise an enhancement of a fused item shows up now and then in the last slot.
  const final=out.slice(0,size),merge=state.basicPick===1?mergeCard(state,()=>random(state)):null;
  // 2026-12-30 (엉성이님: 방어도 랜덤으로 나와서 조합): a boss reward in a free run holds one other defence card.
  if(isFree(state)&&kind==='skill'&&state.build.guardKind&&state.battle&&enemyStats(state).boss){const {own,shared}=usefulGuards(state),left=[...own,...own,...shared].filter(k=>k!==state.build.guardKind);if(left.length)final[final.length-1]='guardKind:'+left[Math.floor(random(state)*left.length)];}
  if(merge&&!exclude.includes(merge)){const boss=Boolean(state.battle&&enemyStats(state).boss);if(boss)final.push(merge);else if(merge.startsWith('merge:')&&RECIPES[merge.slice(6)]&&recipeReady(state,merge.slice(6)))final[0]=merge;else final[final.length-1]=merge;}
  return final;
}
function rawOffers(state,exclude=[],kind=state.reward?.kind||'legacy',{ownedBoost=1,inner=false}={}) {
  const pick=pool=>{let list=pool.filter(id=>!exclude.includes(id));if(!list.length)list=pool;const weights=list.map(id=>{const data=rewardInfo(state,id);let weight=data?.rarity==='희귀'?(state.stage>1?.6:.35):data?.rarity==='고급'?.7:1;if(data?.foreign&&!(isFree(state)&&data.skill===talentOf(state).start))weight*=.45;
    // 2026-12-30 (엉성이님: 전체를 보고 조합을 맞춰): in a free run every skill and trait of the talent can come, and the
    // ones that fit what the build already holds (same line) come more often.
    if(isFree(state)&&data?.skill&&fitsBuild(state,data.skill))weight*=FIT_WEIGHT;
    // With only three free slots, owned skills come back more often so builds can climb grades.
    // The three branches of one skill share its chance between them.
    if(data?.branch&&!state.build.branch?.[data.skill])weight/=3;
    // 2026-12-10 (user): each grade is harder to reach than the last, the basic attack most of all.
    if(data?.skill&&data.type==='active'){const lv=state.build.actives[data.skill]||0;if(data.skill===talentOf(state).start)weight*=UPGRADE_ODDS.basic;if(lv)weight*=(state.basicPick===1?UPGRADE_ODDS.ownedV2:UPGRADE_ODDS.owned)[lv-1]??0;else if(data.book)weight*=2;else if(Object.keys(state.build.actives).length>=ACTIVE_LIMIT)weight*=.6;}if(data?.path&&Object.entries({...state.build.actives,...state.build.passives}).some(([key,level])=>level>0&&SPELLS[key].path===data.path))weight*=1.5;
    // A gem refresh leans toward upgrades of skills the hero already owns.
    if(ownedBoost!==1&&data?.skill&&(state.build.actives[data.skill]||state.build.passives[data.skill]||state.build.basics?.[data.skill]))weight*=ownedBoost;const k=cardSkill(id);return k?weight*passedOdds(state,k):weight;});let value=random(state)*weights.reduce((a,b)=>a+b,0);for(let i=0;i<list.length;i++){value-=weights[i];if(value<=0)return list[i];}return list.at(-1);};
  // Basic-skill upgrades (guard/focus/herb) join the pool after the first spring.
  // From the second season the pool widens: guard upgrades and other talents' skills join it.
  const own=id=>['common',state.talent||'mage'].includes(SPELLS[id].talent)||(isFree(state)&&id===talentOf(state).start);
  const active=[...skillPool(state,'active').filter(id=>state.stage>0||(own(id)&&id!=='focus')),...(state.stage>0?skillPool(state,'basic'):[])].flatMap(id=>skillOffers(state,id)),passive=skillPool(state,'passive').map(skillOfferId),stats=equipmentPool(state).length?equipmentPool(state):passive; // 2026-12-10: items are back (one stat + one ability level), as the reference does it.
  // The first knight reward offers an attack-magic option beside a blade option.
  // Nothing is granted automatically; redraws and later rewards use the usual pool.
  const blades=active.filter(id=>SPELLS[rewardSkill(id)]?.kind==='blade');
  // A gem refresh always shows at least one upgrade of an owned skill when one is available.
  const ownedIds=ownedBoost!==1&&!inner?[...active,...passive].filter(id=>{const k=rewardSkill(id);return k&&(state.build.actives[k]||state.build.passives[k]||state.build.basics?.[k])&&rewardInfo(state,id);}):[];
  const withOwned=list=>!ownedIds.length||list.some(id=>ownedIds.includes(id))?list:[pick(ownedIds.filter(id=>!list.includes(id)).length?ownedIds.filter(id=>!list.includes(id)):ownedIds),...list.slice(0,-1)];
  if(ownedIds.length&&kind!=='item')return withOwned(rawOffers(state,exclude,kind,{ownedBoost,inner:true}));
  if(kind==='skill'){
    if(!isFree(state)&&state.stage===0&&state.node===1&&state.talent==='spellblade'&&!exclude.length&&!state.build.actives.runeEdge&&blades.length)return [pick(skillOffers(state,'runeEdge')),pick(blades)];
    // 2026-12-10: skill rewards hold skills only; abilities come from items and time shards.
    // 2026-12-30 (핵심 루프 v2): before the derive pick, the first attack's level-up always holds the first slot, so the
    // derive opens within spring.
    const firstId=TALENTS[state.talent]?.start,preDerive=state.basicPick===1&&!isFree(state)&&!state.build.path&&(state.build.actives[firstId]||0)<BASIC_FIRST_MAX&&rewardInfo(state,skillOffers(state,firstId)[0]);
    const pool=active,first=preDerive&&!exclude.includes(skillOffers(state,firstId)[0])?skillOffers(state,firstId)[0]:pick(active.length?active:stats),other=pool.filter(id=>id!==first);
    const second=pick(other.length?other:stats.filter(id=>id!==first));
    const guards=guardChoices(state).map(k=>'guardForm:'+k).filter(id=>!exclude.includes(id));
    // A defence swap joins as a third card now and then, once a path is chosen.
    // (A v2 run has no defence-swap card: its defence grows by level and awakening, 설계 2-3.)
    if(state.basicPick!==1&&guards.length&&state.stage>0&&random(state)<GUARD_OFFER_ODDS)return [first,second,guards[Math.floor(random(state)*guards.length)]];
    // v2: the third card is a trait (its path's trait first when one can still grow), so skills and traits share one screen.
    // 2026-12-30 (엉성이님 23:35 "합성 되는 것도 잘 찾아봐야 해"): on a growth run the trait card leans toward what can fuse:
    // a trait the hero already grows comes back more often, and the partner of an owned trait more often still (GROWTH_TRAIT_ODDS).
    // 2026-12-31 (민건님 04:17: 정해진 길): once the four slots are full only a few level-ups are left (autumn 2~3, winter 1), and
    // the same 방어 card came every time. With two or fewer skills left a skill slot turns into a trait half the time, and the
    // three cards are always three different ones, so the late seasons are about which traits to finish and fuse.
    if(state.growth===1){const items=stats.filter(id=>EQUIPMENT[id]&&rewardInfo(state,id)),out=[];
      const trait=()=>{let list=items.filter(id=>!out.includes(id)&&!exclude.includes(id));if(!list.length)list=items.filter(id=>!out.includes(id));if(!list.length)return;const w=list.map(id=>growthTraitWeight(state,EQUIPMENT[id].passive));let v=random(state)*w.reduce((a,b)=>a+b,0),got=list.at(-1);for(let i=0;i<list.length;i++){v-=w[i];if(v<=0){got=list[i];break;}}out.push(got);};
      if(items.length){for(const card of [first,second]){const skill=!EQUIPMENT[card]&&!out.includes(card);if(skill&&(active.length>2||random(state)<.5))out.push(card);else trait();}trait();return out;}}
    if(state.basicPick===1){const road=stats.filter(id=>EQUIPMENT[id]?.passive===pathAbility(state)&&rewardInfo(state,id)),rest=stats.filter(id=>rewardInfo(state,id)),third=pick(road.length&&random(state)<.5?road:rest.length?rest:other.filter(id=>id!==second));return [first,second,third];}
    return [first,second];
  }
  // Story rewards: a training ground upgrades a skill the hero already owns, a carved stone
  // teaches a passive, a pedlar sells gear for silver. All three feed the build.
  // 시간의 조각: two ability shards (the talent's own first) and one battle shard.
  if(kind==='shard'){
    // 2026-12-29 (민건님 21:20: 합리적 선택 몇 번에 허무하게 지면 안 됨): the opening pick offers no ability that the
    // starting kit cannot use yet (the alchemist's 시약 needs a blast skill first). It comes later like any other.
    const opening=state.stage===0&&state.node===0&&!state.shards,inert=opening?(INERT_AT_START[state.talent]||[]):[];
    const pool0=shardPool(state),levels=pool0.levels.filter(id=>!inert.includes(shardAbility(id))),battles=pool0.battles,own=pathAbility(state),path=levels.filter(id=>shardAbility(id)===own),mine=path.length?path:levels.filter(id=>SPELLS[shardAbility(id)]?.talent===state.talent),out=[];
    const draw=list=>{const left=list.filter(id=>!out.includes(id)&&rewardInfo(state,id));if(left.length)out.push(left[Math.floor(random(state)*left.length)]);};
    draw(mine.length?mine:levels);draw(levels);draw(battles.length?battles:levels);
    return out;
  }
  if(kind==='train'||kind==='passive'||kind==='shop'){
    const owned=id=>{const k=rewardSkill(id);return k&&(state.build.actives[k]||state.build.basics?.[k]);};
    const take=(pool,count)=>{const out=[];for(let n=0;n<count;n++){const left=pool.filter(id=>!out.includes(id));if(!left.length)break;out.push(pick(left));}return out;};
    if(kind==='train'){const pool=[...skillPool(state,'active'),...skillPool(state,'basic')].flatMap(id=>skillOffers(state,id)).filter(owned);if(pool.length)return take(pool,3);}
    if(kind==='shop')return [...take(stats.filter(id=>rewardInfo(state,id)),3),'potion'];
    return take(passive.length?passive:stats,3);
  }
  if(kind==='item'){
    // Three item cards (skills: two); when the items run out, skills fill the gap.
    // The first card raises one of the talent's own abilities when one is left (they are the stronger ones).
    // No path pick (2026-12-15): items for any ability the hero already grows come first, so a mixed build is fed.
    // 2026-12-30 (엉성이님 00:41: 연금술사 방어형 첫 조각이 이어지게): an alchemist's lead card is never 시약 거름망 while
    // no blast skill can use it, and once a road is chosen its own ability's item leads. The other cards are unchanged.
    const alch=state.talent==='alchemist',idleLead=id=>alch&&EQUIPMENT[id]?.passive==='reagentArt'&&!Object.keys(state.build.actives).some(k=>SPELLS[k]?.detonate),usable=stats.filter(id=>!idleLead(id)),road=isFree(state)?usable.filter(id=>EQUIPMENT[id]?.talent===state.talent&&lineAbilities(state).includes(EQUIPMENT[id]?.passive)):usable.filter(id=>EQUIPMENT[id]?.passive===pathAbility(state)&&EQUIPMENT[id]?.talent===state.talent);
    const path=usable.filter(id=>state.build.passives[EQUIPMENT[id]?.passive]&&EQUIPMENT[id]?.talent===state.talent),mine=road.length?road:path.length?path:usable.filter(id=>EQUIPMENT[id]?.talent===state.talent);
    // 2026-12-16 (point check: 수호자 got '장비 반격' first five times): the item taken last time is not the lead
    // card again when another fits, and the three cards come in a shuffled order.
    const last=state.inventory?.at(-1),fresh=mine.filter(id=>id!==last),lead=fresh.length?fresh:mine;
    const selected=lead.length?[pick(lead)]:[];for(let n=selected.length;n<3;n++){const left=stats.filter(id=>!selected.includes(id)),more=left.length?left:[...passive,...active].filter(id=>!selected.includes(id));if(!more.length)break;selected.push(pick(more));}
    // v2: one of the three is a skill card, so a trait reward can still grow the skill bar.
    if(state.basicPick===1&&selected.length===3){const skills=active.filter(id=>rewardInfo(state,id)&&!selected.includes(id));if(skills.length)selected[2]=pick(skills);}
    const order=[];while(selected.length)order.push(selected.splice(selected.indexOf(pick(selected)),1)[0]);return order;
  }
  if(!isFree(state)&&state.stage===0&&state.node===1&&state.talent==='spellblade'&&!exclude.length&&!state.build.actives.runeEdge&&blades.length){
    return [pick(skillOffers(state,'runeEdge')),pick(blades),pick([...passive,...stats])];
  }
  return [...new Set([pick(active.length?active:stats),pick(passive.length?passive:stats),pick(stats),...stats.filter(id=>!exclude.includes(id))])].slice(0,3);
}
// Three spellbooks at a season's end: random skills at a random grade (later seasons lean higher),
// plus a legendary fusion when an epic skill is waiting for one.
function tomeOffers(state){
  const own=id=>['common',state.talent||'mage'].includes(SPELLS[id].talent)||(isFree(state)&&id===talentOf(state).start);
  const pool=[...skillPool(state,'active').filter(id=>state.stage>0||own(id)),...skillPool(state,'basic')];
  const picks=[],fuse=fusable(state);
  // Legendary is the rare last step: from the second half of the journey, and only sometimes.
  if(state.basicPick!==1&&fuse.length&&state.stage>=LEGEND_FROM_STAGE&&random(state)<LEGEND_CHANCE)picks.push('fuse:'+fuse[Math.floor(random(state)*fuse.length)]);
  const epic=0,rare=.08+.03*state.stage;
  for(let n=0;picks.length<3&&n<30;n++){
    const left=pool.filter(id=>!picks.some(p=>p.split(':')[1]===id));if(!left.length)break;
    const id=left[Math.floor(random(state)*left.length)],roll=random(state),grade=roll<epic+rare?3:2;
    picks.push('tome:'+id+':'+grade);
  }
  return picks;
}
function learnAtGrade(state,id,grade,replace){
  const data=SPELLS[id];
  if(data.type==='basic'){state.build.basics??={};const before=state.build.basics[id]||1;state.build.basics[id]=grade;state.supplies.guard+=3*(grade-before);return;}
  const owned=state.build.actives[id]||0;
  if(!owned)learnSkill(state,id,replace);
  const before=state.build.actives[id];state.build.actives[id]=grade;
  if(false)state.build.uses[id]=Math.min(maxUses(state,id),(state.build.uses[id]??maxUses(state,id))+(grade-before));
}
// Growth with no choice attached: stats rise with level, so rewards can be about rules instead.
export const LEVEL_UP={maxHp:8,heal:8,power:1};
function win(state, events) {
  if(hasCombo(state,'contagion')&&state.battle?.curse>1)state.flags.carryCurse=Math.floor(state.battle.curse/2);
  if(state.battle.finale){
    // The tower's guardian falls; its last words open the epilogue (ENDING in content.js).
    state.player.xp+=14;state.battle=null;state.scene='finale';
    events.push({type:'victory',text:ENDING.lastWords});return;
  }
  const boss = Boolean(enemyStats(state).boss);
  if(!boss)state.flags.kills=(Number.isInteger(state.flags.kills)?state.flags.kills:0)+1; // for the run score (src/score.js)
  state.player.xp+=boss?14:6;
  while(state.player.xp>=12+state.player.level*4){state.player.xp-=12+state.player.level*4;state.player.level++;effect(state,LEVEL_UP);events.push({type:'upgrade'});}
  state.player.coins += Math.round(((boss ? 20 : 7)+(state.battle.elite?ELITE.coins:0))*(SEASON_RULES[state.stage]?.coinMul||1)*(state.omen==='goldWind'?OMEN_RULES.goldCoins:1));
  if(!boss&&passiveLevel(state,'recovery')){const before=state.player.hp;effect(state,{heal:Math.ceil(state.player.maxHp*.02*passiveLevel(state,'recovery'))});if(state.player.hp>before)events.push({type:'heal',amount:state.player.hp-before,hp:state.player.hp});}
  const node=currentNode(state),ordinal=chapter(state).nodes.slice(0,state.node+1).filter(n=>n.type==='battle').length;
  const kind=node.rewardKind||(boss||ordinal%2===1?'skill':'item');
  state.reward = { offers: offers(state,[],kind,state.battle.elite&&kind!=='item'?{ownedBoost:ELITE.ownedBoost}:{}),kind,boss,rerolls: 1,...(state.battle.elite?{elite:true}:{}) };
  rollGrades(state);
  if(state.talent==='necromancer'){
    // Corpses that survive a battle grow stronger and mend a little.
    for(const m of state.minions||[]){m.shield=0;m.next=0;if(m.level<TALENT_RULES.corpseLevelMax){m.level++;m.maxHp=Math.round(m.maxHp*(1+TALENT_RULES.corpseGrowth));m.attack=Math.round(m.attack*(1+TALENT_RULES.corpseGrowth));}m.hp=Math.min(m.maxHp,m.hp+Math.ceil(m.maxHp*TALENT_RULES.corpseMend));}
    // The fallen enemy can rise: that is one of the two choices, in place of the second card.
    if(!boss&&(!isFree(state)||hasLine(state,'corpse'))){state.reward.corpse=state.battle.enemyId;state.reward.offers=withCorpse(state,state.reward.offers);pruneGrades(state.reward);}
  }
  // The first win asks which way the talent goes (PATHS in skills.js): each path has its own basic attack.
  state.battle = null;
  state.scene = 'reward';
  events.push({ type: 'victory', text: boss ? '수호자의 저주가 잦아든다.' : '숲에 고요가 돌아온다.' });
}

// A combo button shows only while its combo is on and the moment fits.
export function comboReady(state,id){
  const data=SPELLS[id],b=state.battle;
  if(b&&data?.ultimate)return rotates(data.talent)&&data.talent===(state.talent||'mage')&&(b.ult||0)>=ROTATION.ultMax&&(state.supplies?.sand??0)>=ROTATION.ultSand;
  if(!b||data?.type!=='combo'||!hasCombo(state,data.combo))return false;
  if(id==='steamBurst')return b.frozen>0&&b.burn>0&&b.burnTurns>0;
  if(id==='clash')return (b.stack||0)>=8&&Boolean(b.telegraphed)&&Boolean(intent(state).heavy);
  if(id==='sacrifice')return (state.minions||[]).some(m=>m.hp>0);
  return false;
}
export const comboActions=state=>Object.keys(SPELLS).filter(id=>SPELLS[id].type==='combo'&&comboReady(state,id));
export function actionAvailability(state, id) {
  if (state.scene !== 'battle' || !state.battle) return '전투 중 아님';
  if (id === 'guard') return state.supplies.guard>0?'':'이번 계절 방어 소진';
  if (id === 'potion') return state.player.potions <= 0 ? '약초 없음' : state.player.hp >= state.player.maxHp && state.battle.poison === 0 ? '체력 가득' : '';
  if (SPELLS[id]?.type==='combo') return comboReady(state,id)?'':'지금 사용 불가';
  if (!knownSpells(state).includes(id)) return '배우지 않은 마법';
  if (state.battle.cooldowns[id] > 0) return state.battle.cooldowns[id] + '턴 후 사용 가능';
  if (sandShort(state,id)&&state.player.hp<=sandHp(state,id)) return '모래·체력 부족';
  if(SPELLS[id].healthCost&&state.player.hp<=SPELLS[id].healthCost)return '대가로 낼 체력 부족';
  if(id==='mend'&&state.player.hp>=state.player.maxHp&&!state.battle.poison)return '체력 가득';
  if((id==='corpseBlast'||id==='boneArmor')&&!(state.minions||[]).some(m=>m.hp>0))return '일으킨 시체 없음';
  if (id === 'bloom' && state.player.hp >= state.player.maxHp && !state.battle.poison) return '체력 가득';
  return '';
}

const TIRE=.3;
function battleAction(state, id, events) {
  const unavailable = actionAvailability(state, id);
  if (unavailable) throw new Error(unavailable);
  const p = state.player, b = state.battle,priority=b.priority>0,freeAct=b.freeAct>0&&Boolean(SPELLS[id])&&!SPELLS[id].quick,quick=Boolean(SPELLS[id]?.quick)||freeAct;if(freeAct)b.freeAct=0;
  const foe=enemyStats(state).name;
  const move = intent(state);
  const lines = [];
  // 2026-12-14 (기본공격만 눌러서 이기지 않게): sending the corpses or calling wisps turn after turn
  // tires them, 20% weaker each repeat (down to 40%). Any other action lets them recover.
  if(state.talent==='necromancer'&&(hasLine(state,'corpse')||hasLine(state,'wisp'))){const start=talentOf(state).start;b.tired=id===start&&b.lastSpell===start?Math.min(2,(b.tired||0)+1):0;
    if(b.tired)lines.push(hasLine(state,'corpse')?'시체들이 지쳐 간다.':'망령이 흐려진다.');}
  // 2026-12-28 (user: 마법기사 반복 줄이기): 빛결 베기 turn after turn dulls, 25% each repeat (down to 50%).
  // 방어 in between does not rest the blade: only another attack skill resets the dull edge.
  if(state.talent==='spellblade'&&!rotates('spellblade')){const start=talentOf(state).start;b.edgeTired=id===start&&b.lastStrike===start?Math.min(2,(b.edgeTired||0)+1):id===start||id==='guard'||id==='potion'?(b.edgeTired||0)*(id===start?0:1):0;
    if(b.edgeTired&&id===start)lines.push('빛결 베기 반복 · 위력 −'+25*b.edgeTired+'%');}
  let guard = Boolean(b.stanceGuard), skip = Boolean(b.stanceSkip), counter = b.stanceCounter||0,dazzledUsed=false,openingUsed=false,habitTail='';
  b.stanceGuard=false;b.stanceCounter=0;b.stanceSkip=false;
  if(!priority&&!quick)for (const key of Object.keys(b.cooldowns)) b.cooldowns[key] = Math.max(0, b.cooldowns[key] - 1);
  if(rotates(state.talent)&&!quick){const k=SPELLS[id]?.alternate?(b.lastKind==='magic'?'blade':'magic'):SPELLS[id]?.kind;b.ult=Math.min(ROTATION.ultMax,(b.ult||0)+(k&&b.lastKind&&k!==b.lastKind&&SPELLS[id]?.type==='active'?ROTATION.linkFill:1));}
  const heal = amount => { amount=Math.round(amount*tagHeal(state)); const before = p.hp; p.hp = Math.min(p.maxHp, p.hp + amount); if (p.hp > before) { events.push({ type: 'heal', amount: p.hp - before, hp: p.hp }); lines.push('체력 '+(p.hp-before)+' 회복'); }
    // 시체 군주: healing beyond full health flows into the raised corpses.
    const spill=Math.floor((amount-(p.hp-before))*TALENT_RULES.throneSpill);if(spill>0&&passiveLevel(state,'corpseThrone')){let mended=0;for(const m of (state.minions||[]).filter(m=>m.hp>0&&m.hp<m.maxHp)){const add=Math.min(m.maxHp-m.hp,spill);m.hp+=add;mended+=add;}if(mended){events.push({type:'minionHeal',amount:mended});lines.push('넘친 생기가 시체를 메운다. '+mended+' 회복.');}} };
  let thorned=false;
  const hurtEnemy = (amount, spell, critical = false, details={}) => {
    if(b.enemyShield>0&&!details.pierce&&spell===talentOf(state).start)amount=Math.max(1,Math.round(amount*TELL_RULES.shellBasic));
    // 여름 수호자 2막: a glare taken unguarded halves the hero's next attack (every blow of it).
    if(b.dazzled>0&&spell!=='counter'){amount=Math.max(1,Math.round(amount*.5));if(!dazzledUsed)lines.push('눈이 부셔 · 피해 절반');dazzledUsed=true;}
    if(b.opening>0&&OPENING_HITS(spell)){amount=Math.max(1,Math.round(amount*TELL_RULES.opening));if(!openingUsed)events.push({type:'openingHit'});openingUsed=true;}
    const absorbed = details.pierce?0:Math.min(b.enemyShield, amount); b.enemyShield -= absorbed;
    const damage = Math.min(b.hp,Math.max(0, amount - absorbed)); b.hp = Math.max(0, b.hp - damage);
    // A guardian-school shell strikes back once per action while it holds; it never kills outright.
    if(absorbed>0&&b.eThorns&&!thorned&&!['burn','curse','toxin','summon','corpse','device'].includes(spell)){thorned=true;const sting=Math.min(p.hp-1,b.eThorns);if(sting>0){p.hp-=sting;events.push({type:'hit',target:'player',amount:sting,hp:p.hp,thorns:true});lines.push('가시 껍질이 되찔렀다. '+sting+' 피해.');}}
    if(b.enemyShield<=0)b.eThorns=0;
    events.push({ type: 'hit', target: 'enemy', amount: damage, hp: b.hp, spell, critical, absorbed, ...details, label:details.label||{burn:'잔불',curse:'저주',summon:'소환수',device:'장치',counter:'반격',echo:'되울림'}[spell] });
    return damage;
  };
  if (id === 'guard') {
    guard = true;state.supplies.guard--;
    // Every talent defends in its own way (TALENT_GUARDS in skills.js).
    const gk=guardOf(state).kind;
    if(gk==='hold'){gainShield(state,TALENT_RULES.guardShield);counter+=TALENT_RULES.guardCounter;}
    if(gk==='veil'){b.casts=(b.casts||0)+1;if(hasLine(state,'arcane'))b.arcane=Math.min(10,(b.arcane||0)+1);}
    if(gk==='parry')counter+=Math.round(TALENT_RULES.parry*atkScale(state));
    if(gk==='flameWard')addBurn(b,TALENT_RULES.flameWard);
    if(gk==='wispGuard')counter+=3*(b.summons||0);
    // 흘려 베기 and 짙은 연막 do not block: they dodge.
    if(gk==='sidestep'){guard=false;b.evade=Math.max(b.evade||0,2);b.stepBonus=TALENT_RULES.stepBonus;}
    if(gk==='smokeVeil'){guard=false;b.evade=Math.max(b.evade||0,3);}
    if(gk==='runeWard')gainShield(state,6);
    if(gk==='thornArmor')b.heroThorns=Math.min(TALENT_RULES.thornCap,(b.heroThorns||0)+4);
    if(gk==='brace'){b.braced=.6;addStack(state,2,lines);}
    if(gk==='deviceWall')gainShield(state,8*(b.devices||0));
    // 서리 갑옷 takes no less damage: it wraps a shield instead and weakens the enemy.
    if(gk==='frostArmor'){guard=false;gainShield(state,TALENT_RULES.frostArmor);addChill(state,2,lines);}
    if(hasCombo(state,'frostShell'))addChill(state,2,lines);
    if(hasCombo(state,'thornHide'))b.heroThorns=Math.min(TALENT_RULES.thornCap,(b.heroThorns||0)+3);
    if(hasCombo(state,'venomCloud'))b.toxin=Math.min(hasLine(state,'venom')?TALENT_RULES.venomCap:20,(b.toxin||0)+3);
    if(gk==='boneWall'&&state.talent==='necromancer'&&(state.minions||[]).some(m=>m.hp>0)){b.boneWall=true;for(const m of state.minions.filter(m=>m.hp>0))m.shield=Math.max(m.shield||0,Math.round(m.maxHp*TALENT_RULES.wallShield));}
    if(state.build.guard==='riposte')counter+=Math.round(attackOf(state)*.5);
    if(state.build.guard==='poise')b.poised=.4;
    if(gk==='smoke')b.evade=Math.max(b.evade||0,TALENT_RULES.smokeTurns);
    if(legendOf(state,'guard')==='thorn')counter+=attackOf(state);
    counter+=passiveLevel(state,'mirrorEdge')*TALENT_RULES.mirrorCounter;
    if(passiveLevel(state,'capacitor'))b.charges=Math.min(chargeLimit(state),b.charges+Math.min(2,passiveLevel(state,'capacitor')));
    events.push({ type: 'guard' }); lines.push(guardOf(state).name+'.');
  } else if (SPELLS[id]?.type==='combo') {
    if(SPELLS[id].ultimate){
      // Rotation 시안 ultimates: the gauge empties and the hourglass pays its sand.
      b.ult=0;state.supplies.sand=Math.max(0,state.supplies.sand-ROTATION.ultSand);const atk=attackOf(state),name=SPELLS[id].name;let total=0;
      const hits=(n,each,spell)=>{for(let i=0;i<n;i++){events.push({type:'cast',spell});total+=hurtEnemy(Math.max(1,Math.round(each)),id,false,{pierce:true});if(b.hp<=0)break;}};
      if(id==='ultMage')hits(3,atk*1.35,'comet');
      if(id==='ultSpellblade')hits(6,atk*ROTATION.ultCut,'arcslash');
      if(id==='ultGuardian'){hits(1,atk*2.4,'chargeStrike');guard=true;skip=true;}
      if(id==='ultNecromancer'){hits(3,atk*.9,'boneCharge');for(const m of state.minions||[])if(m.hp>0)m.hp=m.maxHp;}
      if(id==='ultAlchemist'){hits(1,atk*2.9,'detonate');b.toxin=Math.min(30,(b.toxin||0)+8);}
      lines.push(name+'! '+total+' 피해.'+(skip?' 적이 멈춘다.':''));
    }
    if(id==='steamBurst'){events.push({type:'cast',spell:'comet'});const damage=hurtEnemy(Math.max(1,Math.round(burnLeft(b)*1.5*atkScale(state))),id,false,{pierce:true});b.burn=0;b.burnTurns=0;b.frozen=0;b.chill=0;lines.push('얼음 속 불씨가 한꺼번에 터진다. '+damage+' 피해.');}
    if(id==='clash'){events.push({type:'cast',spell:'chargeStrike'});const damage=hurtEnemy(Math.round(attackOf(state)*(2+.4*(b.stack||0))),id,false,{pierce:true});b.stack=0;skip=true;lines.push('맞돌진! 내려치던 팔을 들이받았다. '+damage+' 피해.');}
    if(id==='sacrifice'){const front=state.minions.find(m=>m.hp>0);state.minions=state.minions.filter(m=>m!==front);events.push({type:'minionLost',name:front.name});heal(Math.round(p.maxHp*.25));state.flags.sacrificed=(state.flags.sacrificed||0)+1;lines.push(front.name+' 시체를 바쳤다. 다음 시체가 더 강하게 일어난다.');}
  } else if (id === 'potion') {
    p.potions--; heal(potionHeal(state)); b.poison = 0; b.hex = 0;
    events.push({ type: 'item' }); lines.push('약초로 체력을 회복하고 독을 씻었다.');
  } else {
    const result=resolveSkill(state,id,{random:()=>random(state),hurtEnemy,heal,events,lines,enemyName:foe});
    guard ||= result.guard;skip ||= result.skip;counter+=result.counter;
  }

  if(hasCombo(state,'runeSeal')&&hasLine(state,'link')&&(b.stack||0)>=5){b.stack-=5;b.freeAct=1;lines.push('룬이 새겨졌다. 다음 행동은 숨 쉴 틈 없이 이어진다.');}
  if(SPELLS[id]?.detonate&&hasCombo(state,'chainReaction')&&b.devices>0&&b.hp>0){const dealt=events.filter(e=>e.type==='hit'&&e.target==='enemy'&&e.spell===id).reduce((n,e)=>n+e.amount,0);let extra=0;for(let d=0;d<b.devices&&b.hp>0;d++)extra+=hurtEnemy(Math.max(1,Math.round(dealt*.4)),'device');lines.push('장치 '+b.devices+'개가 연쇄로 터진다. '+extra+' 피해.');b.devices=0;}
  b.lastSpell=id;if(state.talent==='spellblade'&&id!=='guard'&&id!=='potion')b.lastStrike=id;
  if (b.hp <= 0) { win(state, events); return state; }
  {const strikes=events.filter(e=>e.type==='hit'&&e.target==='enemy'&&e.amount>0).length;
   if(strikes>=2&&b.eMinions>0){b.eMinions--;lines.push('흩어진 일격에 망령 하나가 부서졌다.');}
   else if(strikes>=2&&b.eDevices>0){b.eDevices--;lines.push('잇단 일격에 장치 하나가 부서졌다.');}}
  if(quick){
    b.stanceGuard=guard;b.stanceCounter=counter;b.stanceSkip=skip;
    b.turnLog=[{side:'hero',icon:SPELLS[id].icon,text:SPELLS[id].name+' · 즉시'},{side:'enemy',icon:'clock',text:'예고 유지 · 계속'}];
    b.log=[...b.log,...lines,'틈을 주지 않고 곧장 이어 간다.'].slice(-40);events.push({type:'quick'});return state;
  }
  if(priority){
    b.priority=0;
    b.stanceGuard=guard;b.stanceCounter=counter;b.stanceSkip=skip;
    const damage=events.filter(e=>e.type==='hit'&&e.target==='enemy').reduce((n,e)=>n+e.amount,0);
    const dodged=events.filter(e=>e.type==='dodge').length;
  b.turnLog=[{side:'hero',icon:SPELLS[id]?.icon||'spark',text:(SPELLS[id]?.name||{guard:'방어',focus:'집중',potion:'약초'}[id])+(damage?' · '+damage:'')},{side:'enemy',icon:'clock',text:'우선권 · 적 행동 전'}];
    b.log=[...b.log,...lines,'적보다 한발 먼저 움직였다.'].slice(-40);events.push({type:'priority'});return state;
  }
  if (b.burn > 0 && b.burnTurns > 0) {
    const damage = hurtEnemy(Math.max(1,Math.round(b.burn*atkScale(state))), 'burn'); b.burn--; b.burnTurns=b.burn; lines.push('화상이 '+foe+josa(foe,'을','를')+' 태운다. '+damage+' 피해.');
    if (b.hp <= 0) { win(state, events); return state; }
  }
  if(hasCombo(state,'manaCycle')&&(b.arcane||0)>=2)heal(Math.floor(b.arcane/2));
  if(b.curse>0){const damage=hurtEnemy(Math.max(1,Math.round(b.curse*atkScale(state)*(hasLine(state,'dark')?1.6:1))),'curse');lines.push('저주가 '+foe+josa(foe,'을','를')+' 좀먹는다. '+damage+' 피해.');if(damage>0&&(state.talent==='necromancer'||passiveLevel(state,'siphonSeal')))heal((state.talent==='necromancer'?Math.max(1,Math.ceil(damage*TALENT_RULES.curseHeal)):0)+Math.floor(damage*.15*passiveLevel(state,'siphonSeal')));if(b.hp<=0){win(state,events);return state;}}
  if(b.summons>0){const wispPath=hasLine(state,'wisp'),each=(3+TALENT_RULES.wispChorus*passiveLevel(state,'wispChorus')+(branchOf(state,'wispCall')==='wispBite'?2:0))*(wispPath?1.8*(1+TALENT_RULES.wispLevel*((skillLevel(state,'wispCall')||1)-1)):1);const damage=hurtEnemy(Math.round(b.summons*each*atkScale(state)*(1-TIRE*(b.tired||0))),'summon');if(hasCombo(state,'contagion'))b.curse=Math.min(10,(b.curse||0)+b.summons);lines.push('망령이 달려든다. '+damage+' 피해.');if(hasCombo(state,'cursedWisp'))b.curse=Math.min(14,b.curse+1);if(b.hp<=0){win(state,events);return state;}}
  // Alchemist toxin on the enemy: deals its stacks, then fades by one.
  if(b.toxin>0){const damage=hurtEnemy(Math.max(1,Math.round(b.toxin*1.4*atkScale(state)*(1+.2*passiveLevel(state,'venomGland')))),'toxin');lines.push('독이 '+foe+josa(foe,'을','를')+' 말린다. '+damage+' 피해.');if(state.build.path!=='venom')b.toxin--;if(b.hp<=0){win(state,events);return state;}}
  // Necromancer corpses: each raised corpse strikes every turn.
  // Necromancer corpses no longer strike on their own: 시체 돌격 sends them in (combat-skills.js).
  // Alchemist — 장치: devices fire every turn; a charge makes the shot full strength (and is spent).
  if(b.devices>0&&(b.charges>0||TALENT_RULES.idleDevice>0)){const charged=b.charges>0;if(charged)b.charges--;const {boosted,amount}=deviceVolley(state,charged);const damage=hurtEnemy(amount,'device');if(boosted){b.deviceBoost--;if(hasSynergy(state,'closedCircuit'))gainShield(state,Math.min(6,b.devices*3));}lines.push('자동 장치 · '+damage+' 피해');if(b.hp<=0){win(state,events);return state;}}
  // Two beats per enemy move: first it shows what it is about to do (prose only, no damage),
  // the hero answers, and only then does the move land. A stun on the first beat delays the reading.
  let attacked=false;
  const striking=Boolean(b.telegraphed);
  // The glare lasts one hero turn: hitting through it halves that turn, guarding or healing waits it out.
  if(b.dazzled>0)b.dazzled=0;
  // An opening lasts one hero turn too.
  if(b.opening>0)b.opening=0;
  let broken=false;
  const open=()=>{if(state.growth!==1)return;b.opening=1;events.push({type:'opening'});};
  const frozen=b.skipNext;if(frozen){skip=true;b.skipNext=false;}
  if (skip) { events.push({ type: 'stun' }); lines.push(frozen?foe+josa(foe,'이','가')+(b.frozen>0?' 얼어붙어 움직이지 못한다.':' 움직이지 못한다.'):id==='gale'?'소용돌이가 '+foe+josa(foe,'의','의')+' 움직임을 묶었다.':foe+josa(foe,'이','가')+' 이번 턴 움직이지 못한다.'); }
  else if (!striking) {
    b.telegraphed=true;events.push({type:'enemyTell',text:move.tell});lines.push(move.tell);
  }
  // A guardian's shield blow alone is enough to break it (talent trait).
  else if (move.preparing&&(events.filter(e=>e.type==='hit'&&e.target==='enemy'&&e.amount>0).length>=2||(state.talent==='guardian'&&id===talentOf(state).start)||(move.bloom&&events.some(e=>e.type==='hit'&&e.target==='enemy'&&e.amount>=b.maxHp*BOSS_ACTS.bloomBlow)))) {
    // 끊기 (2026-12-11): two or more blows while it gathers itself break the wind-up.
    // 봄 2막 (2026-12-29 HQ 07:26: 단발 빌드도 답이 있게): one heavy blow also knocks the bloom off.
    broken=state.growth===1;open();events.push({type:'enemyPrepare'});if(move.bloom)events.push({type:'habit',ok:true});lines.push(move.bloom?(b.enemyId==='final'?'되감기가 끊겼다 · 회복 막음':'꽃잎이 떨어졌다 · 회복 막음'):foe+josa(foe,'이','가')+' 모으던 힘이 연타에 흐트러졌다.');
  }
  else if (move.preparing) {
    const R=SCHOOL_RULES,attack=enemyStats(state).attack;
    // 그을린 둑길 (routes.js): a scorched bloom raises no shield and gathers nothing for its next blow.
    const scorched=b.scorch>0&&!move.bloom;if(scorched)b.scorch--;
    if(!scorched){b.enemyShield += move.shield || 0;b.charged=true;}
    events.push({ type: 'enemyPrepare' }); lines.push(scorched?'그을린 꽃잎은 막이 되지 못한다.':foe+josa(foe,'이','가')+' 숨을 죽이고 힘을 모은다.');if(scorched)events.push({type:'scorch'});
    if(move.arcane)b.eCharge=Math.min(2,(b.eCharge||0)+1);
    if(move.thorns&&b.enemyShield>0){b.eThorns=Math.max(1,Math.round(attack*R.thorns));lines.push('단단해진 껍질에 가시가 돋았다.');}
    if(move.raise&&b.eMinions<R.minionCap){b.eMinions++;lines.push('쓰러진 것들의 그림자가 일어나 곁에 선다.');}
    if(move.device&&b.eDevices<R.deviceCap){b.eDevices++;lines.push('딸깍거리는 장치가 자리를 잡았다.');}
    // 봄 수호자 2막: an unbroken bloom heals, but never back over the half line (the act stays the act).
    if(move.bloom){const old=b.hp,cap=Math.max(old,Math.floor(b.maxHp*phaseAt(b.enemyId))),withered=foeAfflicted(b);b.hp=Math.min(cap,b.hp+Math.round(b.maxHp*move.bloom*(withered?.5:1)));if(b.hp>old){events.push({type:'enemyHeal',amount:b.hp-old,hp:b.hp});lines.push((b.enemyId==='final'?(withered?'흐려진 되감기 · ':'시간이 되감긴다 · '):(withered?'시든 꽃 · ':'꽃이 만개했다 · '))+(b.hp-old)+' 회복');}}
  } else {
    attacked=true;
    events.push({ type: 'enemyAttack', heavy: Boolean(move.heavy), text: move.name, hits: move.hits, school: move.school });
    let blocked=0,held=0,habitLine='',total = 0,reflectedOnce=false,shieldBroke=false,landed=0,corpseTotal=0;
    const dodgeCombos=()=>{
      if(hasCombo(state,'afterimage')&&b.hp>0){const damage=hurtEnemy(Math.round(attackOf(state)*.8+2*(b.stack||0)),'counter');addStack(state,1,null);lines.push('잔상이 되벤다. '+damage+' 피해.');}
      if(hasCombo(state,'venomDance')){b.toxin=Math.min(30,(b.toxin||0)+3);if(b.toxin>=20){b.skipNext=true;b.toxin=Math.floor(b.toxin/2);lines.push('독 안개에 '+foe+josa(foe,'이','가')+' 휘청인다.');}}
    };
    // 무너진 수문 (routes.js): the gatekeeper takes the guardian's first heavy blow of its second act.
    const allyBlock=Boolean(b.ally&&move.heavy&&move.enraged);if(allyBlock){b.ally=0;events.push({type:'ally'});lines.push('수문지기가 수문판으로 받아 냈다.');}
    for (let i = 0; i < (allyBlock?0:move.hits); i++) {
      const dodge=(p.evade||0)/100+passiveLevel(state,'evasion')*.04+tagEvade(state)+(b.evade>0?(hasLine(state,'blade')?TALENT_RULES.sidestepChance:TALENT_RULES.evadeChance):0);
      if(dodge&&random(state)<dodge){events.push({type:'dodge',target:'player'});lines.push('몸을 비틀어 공격을 흘려냈다.');dodgeCombos();if(b.hp<=0)break;continue;}
      landed++;
      let incoming=hasSynergy(state,'bankedEmbers')&&b.burnTurns>0?Math.round(move.damage*.9):move.damage;
      if(b.weaken>0)incoming=Math.max(1,Math.round(incoming*(1-TALENT_RULES.weaken)));
      // 독 연막 path: a poisoned enemy hits softer, 1.2% per stack of toxin (at most 30%).
      if(hasLine(state,'venom')&&b.toxin>0)incoming=Math.max(1,Math.round(incoming*(1-Math.min(TALENT_RULES.venomSap*b.toxin,TALENT_RULES.venomSapCap))));
      // Raised corpses stand in front and take most of the blow; a fallen corpse is lost for good.
      // With 시체 군주 they take the whole blow, the next corpse stepping in when the front one falls.
      const throne=passiveLevel(state,'corpseThrone'),wall=Boolean(b.boneWall),armored=b.boneArmor>0;
      // How much of each blow the corpses take: all behind 뼈 방벽 or 시체 군주, half under 뼈 갑주,
      // 35% on the black-magic path (they are its shield), otherwise a tenth.
      const rate=throne||wall||(armored&&b.boneArmorAll)?1:armored?TALENT_RULES.armorShare:hasLine(state,'dark')?TALENT_RULES.darkShare:TALENT_RULES.corpseShare;
      let share=Math.ceil(incoming*rate),stung=false;
      for(let front=(state.minions||[]).find(m=>m.hp>0);front&&share>0;front=state.minions.find(m=>m.hp>0)){
        const factor=Math.max(.1,1-TALENT_RULES.throneGuard*throne)*(guard?guardFactor(state):1)*(armored?1-TALENT_RULES.armorCut:1);
        const room=front.hp+(front.shield||0),raw=Math.min(share,Math.ceil(room/Math.max(.01,factor)));let taken=Math.min(room,Math.max(0,Math.ceil(raw*factor)));
        const held=Math.min(front.shield||0,taken);if(held)front.shield-=held;taken-=held;
        front.hp-=taken;corpseTotal+=taken+held;incoming-=raw;share-=raw;
        // A corpse raised from a guardian-school enemy keeps its thorny shell.
        if(!stung&&ENEMIES[front.id]?.school==='guardian'&&b.hp>0){stung=true;const back=hurtEnemy(3+front.level,'counter');lines.push(front.name+' 시체의 가시가 되찌른다. '+back+' 피해.');}
        events.push({type:'minionHit',name:front.name,amount:taken,hp:front.hp,hit:i,hits:move.hits});
        if(front.hp<=0){state.minions=state.minions.filter(m=>m!==front);events.push({type:'minionLost',name:front.name});lines.push(front.name+' 시체가 무너졌다. 다시는 일어나지 않는다.');}
        if(!throne&&!wall)break;
      }
      if(corpseTotal&&incoming<=0)continue;
      // 2026-12-10: 방어 no longer cuts each blow; it grows shields (combat-skills defScale).
      let damage = Math.max(1,incoming);
      // 여러 번 빠르게 (2026-12-11): a guard only half-works against a flurry; dodge or answer it instead.
      if (guard){const before=damage,factor=move.hits>=3&&TELL_RULES.flurry&&state.talent!=='guardian'?(1+guardFactor(state))/2:guardFactor(state);damage = Math.max(0, Math.ceil(damage * factor));blocked+=before-damage;}
      const piercing=Math.ceil(damage*(move.pierce||0));
      const absorbed = Math.min(b.shield, damage-piercing); b.shield -= absorbed; damage -= absorbed;if(absorbed>0&&b.shield===0)shieldBroke=true;if(guard)held+=absorbed;
      p.hp = Math.max(0, p.hp - damage); total += damage;
      events.push({ type: 'hit', target: 'player', amount: damage, hp: p.hp, absorbed, hit: i, hits: move.hits, guarded: guard });
      if(p.hp<=0)break;
      // Guardian — 반격: every blow caught on the shield is answered.
      const riposte=state.talent==='guardian'&&absorbed>0?Math.round((TALENT_RULES.shieldCounter+2*(coreLevel(state)-1))*defScale(state)):0;
      const baseReflection=counter+riposte+(b.heroThorns||0)+(damage>0?passiveLevel(state,'thorns')*3:0);
      const reflected=baseReflection+(baseReflection>0&&hasSynergy(state,'woundedThorns')&&p.hp<=p.maxHp*.65?3:0);
      if(reflected){reflectedOnce=true;const stance=state.build.guard==='riposte'&&counter>0;const damage=hurtEnemy(reflected,'counter',false,stance?{label:'되받기'}:{});lines.push((stance?'되받기. ':'되받아쳤다. ')+damage+' 피해.');if(state.talent==='spellblade'&&hasLine(state,'counter')&&damage>0)addStack(state,1,null);if(damage>0&&(hasCombo(state,'mirrorWall')||hasCombo(state,'rootCounter')))heal(2);if(b.rally)heal(2);if(b.hp<=0)break;}
    }
    if(p.hp>0&&b.hp>0&&move.drain&&total>0){const old=b.hp,sick=foeAfflicted(b);b.hp=Math.min(b.maxHp,b.hp+Math.round(total*move.drain*(sick?.5:1)));if(b.hp>old){events.push({type:'enemyHeal',amount:b.hp-old,hp:b.hp});lines.push((sick?'타는 몸 · 흡수 절반 · ':'흡수 · ')+(b.hp-old)+' 회복');}}
    b.charged=false;
    if(move.heavy&&guard&&p.hp>0&&b.hp>0)open();
    if(move.blind&&p.hp>0){if(landed&&!guard&&total>0){b.dazzled=1;events.push({type:'habit',ok:false});habitLine='눈이 부시다 · 다음 공격 절반';}else if(guard||!landed){events.push({type:'habit',ok:true});habitLine='빛을 막았다';}}
    // 겨울 수호자 2막: guarding (even a dodging guard) mirrors the frost into its armour; meeting it head on does not.
    if(move.frostGuard&&guard&&b.hp>0&&reflectedOnce){events.push({type:'habit',ok:true});habitLine='거울이 깨졌다 · 되받기';}
    else if(move.frostGuard&&guard&&b.hp>0){events.push({type:'habit',ok:false});const add=Math.round(move.damage*move.frostGuard);b.enemyShield+=add;habitLine='막아 낸 서리가 갑옷이 된다 · 껍질 +'+add;}
    if(guard&&blocked>0&&hasCombo(state,'backflow')){b.arcane=Math.min(10,(b.arcane||0)+Math.ceil(blocked/4));if(b.arcane>=5){b.surge=true;lines.push('막아 낸 힘이 거꾸로 차오른다.');}}
    if(shieldBroke&&hasCombo(state,'shatterThorns')&&(b.heroThorns||0)>0&&b.hp>0){const damage=hurtEnemy(Math.round(b.heroThorns*3*atkScale(state)),'counter',false,{pierce:true});b.heroThorns=0;lines.push('깨진 방패에서 가시가 터져 나간다. '+damage+' 피해.');if(b.hp<=0){win(state,events);return state;}}
    if(p.hp>0&&reflectedOnce&&hasSynergy(state,'mirrorReply'))heal(3);
    if(p.hp>0&&shieldBroke&&hasSynergy(state,'barkBreath'))heal(3);
    if(p.hp>0&&b.hp>0&&move.heavy&&b.summons&&hasSynergy(state,'nightChoir'))hurtEnemy(Math.round(b.summons*(3+3*passiveLevel(state,'wispChorus'))*.5),'summon');
    // Wisps raised by a necromancer-school enemy join every attack.
    for(let w=0;w<(move.minions||0)&&p.hp>0;w++){let hit=move.minion;if(guard)hit=Math.max(0,Math.ceil(hit*guardFactor(state)));const absorbed=Math.min(b.shield,hit);b.shield-=absorbed;hit-=absorbed;p.hp=Math.max(0,p.hp-hit);total+=hit;events.push({type:'hit',target:'player',amount:hit,hp:p.hp,absorbed,minion:true,guarded:guard});}
    if(move.minions&&p.hp>0)lines.push('망령이 함께 덤벼든다.');
    if (move.poison && !guard && landed){ b.poison = Math.max(b.poison, move.poison+1);b.poisonKind=move.ember?'ember':'';}
    if(move.hex&&!guard&&landed){b.hex=Math.min(SCHOOL_RULES.hexCap,(b.hex||0)+move.hex);lines.push('저주가 살갗에 스민다.');}
    if(move.reagent&&!guard&&landed)b.eReagent=Math.min(SCHOOL_RULES.reagentCap,(b.eReagent||0)+1);
    if(move.detonate)b.eReagent=0;
    if(move.arcane)b.eCharge=move.burst?0:Math.min(2,(b.eCharge||0)+1);
    if(move.edge)b.eLast=move.edge;
    lines.push(foe+josa(foe,'의','의')+' '+move.name+'! '+(corpseTotal&&!total?'시체가 대신 '+corpseTotal+' 피해를 받았다.':total?(guard?'막아 내고 '+total+' 피해만 입었다.':total+' 피해를 입었다.'):'상처 없이 버텼다.'));
    habitTail=habitLine;
    if (p.hp <= 0) return die(state, events, guard?{kind:'blow',move:move.name,guarded:true}:{kind:'blow',move:move.name});
    if (b.hp <= 0) {win(state,events);return state;}
  }
  b.rally=0;b.boneWall=false;
  if(striking&&!skip&&b.eDevices>0){const damage=Math.max(1,b.eDevices*Math.round(enemyStats(state).attack*SCHOOL_RULES.deviceHit));p.hp=Math.max(0,p.hp-damage);events.push({type:'hit',target:'player',amount:damage,hp:p.hp,device:true});lines.push('장치가 불꽃을 뱉는다. '+damage+' 피해.');if(p.hp<=0)return die(state,events);}
  // 약화 and 회피 count the enemy's attacks, not turns: a turn it only prepares costs neither.
  if(attacked){if(b.weaken>0)b.weaken--;if(b.evade>0)b.evade--;if(b.boneArmor>0)b.boneArmor--;}
  if(b.hex>0){const damage=b.hex;p.hp=Math.max(0,p.hp-damage);b.hex--;events.push({type:'hit',target:'player',amount:damage,hp:p.hp,poison:true});lines.push('저주가 살을 파고든다. '+damage+' 피해.');if(p.hp<=0)return die(state,events,{kind:'hex'});}
  if (b.poison > 0) {
    const damage = b.poison; p.hp = Math.max(0, p.hp - damage); b.poison--;
    events.push({ type: 'hit', target: 'player', amount: damage, hp: p.hp, poison: true });
    lines.push((b.poisonKind==='ember'?'화상이 살갗을 태운다. ':'독이 퍼진다. ')+damage+' 피해.');
    if (p.hp <= 0) return die(state, events, {kind:b.poisonKind==='ember'?'ember':'poison'});
  }
  if (p.regen) heal(p.regen);
  if(hasCombo(state,'deepWall'))gainShield(state,3);
  if(b.curse>0&&b.turn%2===0)b.curse--;
  const outgoing=events.filter(e=>e.type==='hit'&&e.target==='enemy').reduce((n,e)=>n+e.amount,0),incoming=events.filter(e=>e.type==='hit'&&e.target==='player').reduce((n,e)=>n+e.amount,0);
  const actionName=SPELLS[id]?.name||{guard:'방어',potion:'약초'}[id];
  const dodged=events.filter(e=>e.type==='dodge').length;
  b.turnLog=[{side:'hero',icon:SPELLS[id]?.icon||{guard:'shield',potion:'potion'}[id],text:actionName+(outgoing?' · '+outgoing:'')},{side:'enemy',icon:skip?'wind':!striking?'eye':move.preparing?'clock':move.heavy?'fire':'sword',text:skip?'행동 저지':!striking?'움직임을 드러낸다':move.preparing?move.name:dodged===move.hits?'회피'+(incoming?' · 독 −'+incoming:''):move.name+' · '+incoming+(dodged?' · 회피 '+dodged:'')}];
  // One player action, one enemy action: the next move is shown at once, so there is never an empty 'reveal' turn.
  if(striking){b.index=nextMoveIndex(state,broken?{...move,broken}:move);b.telegraphed=true;}
  if(b.frozen>0)b.frozen--;
  // A second-act habit's outcome comes last, so the one line the battle shows is the one that matters.
  if(habitTail)lines.push(habitTail);
  // 2026-12-29: a second-act heal (bloom, rewind) is the line the player must see, so it closes the turn.
  {const rw=lines.findIndex(l=>/^(꽃이 만개했다|시든 꽃|시간이 되감긴다|흐려진 되감기) · /.test(l));if(rw>=0&&rw<lines.length-1)lines.push(lines.splice(rw,1)[0]);}
  b.turn++; b.log = [...b.log, ...lines].slice(-40);
  return state;
}

function proceed(state,{encounter,reward,skip},events){
  state.outcome=null;
  if(encounter)startBattle(state,encounter,events,true);
  else if(reward){state.reward={offers:offers(state,[],reward),kind:reward,boss:false,rerolls:['skill','item'].includes(reward)?1:0,...(reward==='shop'?{sold:[]}:{}),...(skip?{skip}:{})};rollGrades(state);state.scene='reward';}
  else{state.node+=1+(skip||0);beginNode(state,events);}
}
export function step(previous, action) {
  if (action.type === 'restart') {const state=newRun(action.seed,action.talent||previous?.talent||'mage',action.difficulty||previous?.difficulty||DEFAULT_DIFFICULTY,action.part||partOf(previous));state.trial=Boolean(previous?.trial&&state.talent===previous.talent);return {state,events:[{type:'rewind'}]};}
  const state = normalizeRun(previous), events = [];
  state.revision++;
  if(state.battle?.fallen){
    if(action.type==='revive'){if(revivesLeft(state)<=0)throw new Error('더는 일어설 수 없음');state.revives=(state.revives||0)+1;state.battle.fallen=false;delete state.battle.felled;state.player.hp=Math.max(1,Math.ceil(state.player.maxHp*reviveHp(state)));state.lastResult='다시 일어선다.';events.push({type:'revive',hp:state.player.hp,left:revivesLeft(state)});return {state,events};}
    if(action.type==='giveUp')return {state:dieForGood(state,events),events};
    throw new Error('쓰러짐 · 일어서기 또는 여정 내려놓기');
  }
  if(action.type==='revive'||action.type==='giveUp')throw new Error('지금 불가');
  if (action.type === 'choose') {
    if (state.scene !== 'story') throw new Error('지금 선택 불가');
    // The screen always asks for the basic attack first. An older client or script that goes straight to the story
    // gets the talent's own basic attack (its first path), the same attack it had before the pick existed.
    // An older client or script that goes straight to the story keeps what it holds: the talent's own first attack and
    // defence when offered, and the attack in hand at the derive.
    while(startShardOffers(state).length){const list=startShardOffers(state),keep=['basic:'+TALENTS[state.talent].start,'derive:'+talentOf(state).start,'guardKind:'+(TALENT_GUARDS[state.talent]?.kind)].find(id=>list.includes(id));applyStartCard(state,keep||list[0],events);}
    const choice = currentNode(state)?.choices[action.index];
    if (!choice||choice.legacy) throw new Error('없는 선택');
    if (choice.locked) throw new Error(choice.locked);
    if (choice.requires?.coins > state.player.coins) throw new Error('은화 부족');
    const before = {...state.player};
    if(inRoute(state))chooseRoute(state,choice,events);
    effect(state, choice.effect);
    if(state.player.hp>before.hp)events.push({type:'heal',amount:state.player.hp-before.hp,hp:state.player.hp});
    if (choice.flag) { state.flags[choice.flag] = true; state.inventory.push(choice.flag);state.relations[choice.flag]=(state.relations[choice.flag]||0)+1; }
    state.lastResult = choice.result || '';
    events.push({ type: 'choice' });
    if(choice.effect?.fireball||choice.effect?.power)events.push({type:'upgrade'});
    if(choice.effect?.potions)events.push({type:'itemGain',amount:choice.effect.potions});
    // Training raises the basic attack one grade on the spot; the carved stone (user, 2026-12-09)
    // keeps its pick of three passive/stat cards.
    const upgrade=STORY_PICKLESS.includes(choice.reward)?storyUpgrade(state,choice.reward):null;
    if(upgrade)events.push({type:'upgrade'});
    if (state.player.hp <= 0) return { state: die(state, events), events };
    const deltas = {};
    for(const key of ['hp','maxHp','mana','maxMana','power','fireball','armor','regen','burn','potions','coins'])if(state.player[key]!==before[key])deltas[key]=state.player[key]-before[key];
    state.outcome = { index: action.index, deltas,...(upgrade?{upgrade}:{}),...(choice.encounter?{encounter:choice.encounter}:{}),...(choice.reward&&!STORY_PICKLESS.includes(choice.reward)?{reward:choice.reward}:{}),...(choice.skip?{skip:choice.skip}:{}) };
    state.pendingEnemy = choice.nextEnemy || null;
    // Flow v3: no result screen. The choice leads straight to its reward or the next scene.
    proceed(state,state.outcome,events);
  } else if(action.type === 'rerollShard') {
    throw new Error('기본 공격은 새로고침 없음');
    state.shardRoll=1;events.push({type:'choice'});
  } else if(action.type === 'rerollFate') {
    rerollFate(state,events);
  } else if(action.type === 'startShard') {
    const choices=startShardOffers(state),id=choices[action.index];if(!id)throw new Error('지금 기본 공격 선택 불가');
    if(id.startsWith('path:'))pickBasic(state,id.slice(5),events);else applyStartCard(state,id,events);
  } else if(action.type === 'continue') {
    // Flow v3 has no result screen: a stray 'continue' (older client, old test script) changes nothing.
    if(state.scene==='outcome')proceed(state,state.outcome,events);
  } else if (action.type === 'battle') {
    if (state.scene !== 'battle') throw new Error('전투 중 아님');
    return { state: battleAction(state, action.id, events), events };
  } else if(action.type === 'raise') {
    if(state.scene!=='reward'||!state.reward?.corpse||state.talent!=='necromancer')throw new Error('일으킬 시체 없음');
    if(state.reward.offers.includes(CORPSE_OFFER)||state.reward.offers.some(id=>id.startsWith('path:')))throw new Error('시체 일으키기 · 보상 카드에서');
    raiseCorpse(state,events,action.replace);
  } else if(action.type === 'reroll') {
    if(state.scene!=='reward'||!state.reward||['shop','train','passive','shard'].includes(state.reward.kind))throw new Error('지금 보상 변경 불가');
    // One free refresh per reward (first spring, or an active monthly pass); refreshes paid with gems are unlimited.
    if(!action.gems){
      if((state.reward.rerolls??1)<1)throw new Error('무료 새로고침 1회 · 이후 보석');
      if(state.stage>0&&!action.adRewarded&&!action.paid)throw new Error('첫 번째 봄 이후 보석으로 변경 · 지금 보상은 그대로 선택 가능');
      state.reward.rerolls=0;
    }
    if(state.reward.offers.some(id=>id.startsWith('path:')))throw new Error('길 선택 변경 불가');
    redraw(state,Boolean(action.gems));if(state.reward.offers.includes(CORPSE_OFFER))pruneGrades(state.reward);
    state.reward.refreshes=Math.min(10,(state.reward.refreshes||0)+1);rollGrades(state);
    events.push({type:'choice'});
  } else if (action.type === 'take' || action.type === 'restReward') {
    if (state.scene !== 'reward' || !state.reward) throw new Error('이미 보상 선택함');
    const boss = state.reward.boss;
    if(state.reward.kind==='shop'){
      if(action.type!=='take')throw new Error('상점 · 물건 고르기 또는 떠나기');
      const id=state.reward.offers[action.index];if(!id||state.reward.sold.includes(action.index))throw new Error('이미 팔림');
      const price=shopPrice(id);if(state.player.coins<price)throw new Error('은화 부족');
      if(EQUIPMENT[id]){if(!equipmentPool(state).includes(id))throw new Error('지금 얻을 수 없는 장비');takeItem(state,id);}
      else if(rewardSkill(id)){if(!rewardInfo(state,id))throw new Error('지금 배울 수 없는 패시브');learnSkill(state,rewardSkill(id));}
      else{effect(state,REWARDS[id].effect);if(id!=='potion')state.perks.push(id);}
      state.player.coins-=price;state.reward.sold.push(action.index);
      events.push({type:'reward'});if(id==='potion')events.push({type:'itemGain',amount:1});
      return {state,events};
    }
    if(action.type==='restReward'&&STORY_REWARDS.includes(state.reward.kind))throw new Error('지금 호흡 선택 불가');
    if(action.type==='restReward')effect(state,{maxHp:20,heal:20});
    else{
      const id=state.reward.offers[action.index];
      if(id===CORPSE_OFFER){raiseCorpse(state,events,Number.isInteger(action.replace)?action.replace:weakestCorpse(state));}
      else if(id?.startsWith('shard:'))applyShard(state,id,events);
      else if(id?.startsWith('merge:')){if(!rewardInfo(state,id))throw new Error('지금 합성 불가');const how=fuse(state,id.slice(6),rewardGrade(state,id));events.push({type:'upgrade',fusion:id.slice(6),how});}
      else if(id?.startsWith('guardKind:')){if(!rewardInfo(state,id))throw new Error('지금 그 방어로 변경 불가');state.build.guardKind=id.slice(10);events.push({type:'upgrade',guard:id.slice(10)});}
      else if(id?.startsWith('guardForm:')){if(!rewardInfo(state,id))throw new Error('지금 그 방어로 변경 불가');state.build.guard=id.slice(10);events.push({type:'upgrade'});}
      else if(id?.startsWith('path:')){if(!rewardInfo(state,id))throw new Error('지금 길 선택 불가');choosePath(state,id.slice(5));if(state.reward.corpse)raiseCorpse(state,events,weakestCorpse(state));events.push({type:'upgrade'});}
      else{
      const reward=rewardInfo(state,id);if(!reward)throw new Error('없는 보상');
      const skill=rewardSkill(id);
      if(EQUIPMENT[id]){if(!equipmentPool(state).includes(id))throw new Error('지금 얻을 수 없는 장비');takeItem(state,id);}else if(skill){learnSkill(state,skill,action.replace);if(state.basicPick===1&&SPELLS[skill]?.type!=='basic'){const grade=rewardGrade(state,id);for(let n=1;n<grade&&(state.build.actives[skill]||state.build.passives[skill]||0)<levelCap(state,skill);n++)learnSkill(state,skill);}const form=rewardBranch(id);if(form)state.build.branch={...(state.build.branch||{}),[skill]:form};}else{effect(state,REWARDS[id].effect);state.perks.push(id);}
      if(['ember','cinder','well'].includes(id))events.push({type:'upgrade'});
      }
    }
    events.push({type:'reward'});
    if(!STORY_REWARDS.includes(state.reward.kind))rememberPassed(state,state.reward.offers,action.type==='take'?state.reward.offers[action.index]:'');
    const skipAfter=state.reward.skip||0;state.reward = null;
    if (boss) {
      const season = chapter(state).season;
      if (!state.player.books.includes(season)) {
        state.player.books.push(season);effect(state,{maxMana:1,power:1,refill:true});
        const spell=SEASONS[season].spell;
        if(!SPELLS[spell]?.retired&&!state.build.actives[spell]&&Object.keys(state.build.actives).length<ACTIVE_LIMIT){state.build.actives[spell]=1;normalizeResources(state);}
        events.push({ type: 'book', season });
      }
      // 2026-12-10: items no longer carry stats, so each cleared season makes the hero stronger instead.
      if (!state.completed.includes(state.stage)){ state.completed.push(state.stage);effect(state,{heal:SEASON_GROWTH.heal});if(state.talent==='guardian'&&state.stage>=1&&state.stage<=4){const fade=state.basicPick===1?Math.max(0,Math.min(TALENT_FADE.guardian,state.player.maxHp-GUARDIAN_FADE_FLOOR)):TALENT_FADE.guardian;if(fade)effect(state,{maxHp:-fade});} }
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + Math.ceil(state.player.maxHp * 0.32));
      state.player.mana = state.player.maxMana;
      state.scene = 'chapter';state.tomes={offers:tomeOffers(state),taken:false};
    } else { state.node+=1+skipAfter; beginNode(state, events); }
  } else if (action.type === 'leave') {
    if(state.scene!=='reward'||state.reward?.kind!=='shop')throw new Error('지금 떠날 수 없음');
    state.reward=null;events.push({type:'choice'});state.node++;beginNode(state,events);
  } else if (action.type === 'ascend') {
    if(state.scene!=='threshold'||partOf(state)!==2)throw new Error('아직 탑에 오를 수 없음');
    state.player.hp=state.player.maxHp;restock(state,true);
    startBattle(state,'final',events);state.battle.finale=true;
    events.push({type:'chapter'});
  } else if (action.type === 'ending') {
    // 2026-12-29: the two endings of part two (ENDING_CHOICES). Chosen once, on the epilogue's first page.
    if(state.scene!=='finale'||partOf(state)!==2||state.ending)throw new Error('지금 엔딩 선택 불가');
    if(!['return','stay'].includes(action.id))throw new Error('없는 엔딩');
    state.ending=action.id;events.push({type:'choice'});
  } else if (action.type === 'tome') {
    // One spellbook may be taken at a season's end; leaving without one is allowed.
    if(state.scene!=='chapter'||!state.tomes||state.tomes.taken)throw new Error('지금 마법서 선택 불가');
    const id=state.tomes.offers[action.index],info=id&&tomeInfo(state,id);if(!info)throw new Error('없는 마법서');
    if(info.type==='fusion'){
      const option=info.options[action.legend];if(!option)throw new Error('레전더리 형태 선택');
      state.build.legend??={};state.build.legend[info.skill]=option.key;
      if(option.key==='echo'&&Number.isFinite(remainingUses(state,info.skill)))state.build.uses[info.skill]=Math.min(maxUses(state,info.skill),remainingUses(state,info.skill)+2);
    }else learnAtGrade(state,info.skill,info.next,action.replace);
    state.tomes.taken=true;events.push({type:'upgrade'});
  } else if (action.type === 'travel') {
    if (state.scene !== 'chapter') throw new Error('아직 다음 계절로 갈 수 없음');
    delete state.tomes;
    if (state.stage>=lastStage(state)){ if(partOf(state)===2)state.scene = 'threshold'; else state.scene='finale'; }
    else { state.stage++; state.node = 0; state.lastResult = '';state.player.hp=state.player.maxHp;restock(state,true);beginNode(state, events); }
    events.push({ type: 'chapter' });
  } else throw new Error('알 수 없는 행동');
  return { state, events };
}

export function validRun(s) {
  try {
    if (!s || s.version !== VERSION || typeof s.id !== 'string' || !/^journey-[0-9a-f]+$/.test(s.id)) return false;
    if(s.contentVersion!==undefined&&s.contentVersion!==4)return false;
    if(!validRoute(s))return false;
    if(s.difficulty!==undefined&&!(Number.isInteger(s.difficulty)&&DIFFICULTIES[s.difficulty]))return false;
    if(s.minions!==undefined&&(s.talent!=='necromancer'||!Array.isArray(s.minions)||s.minions.length>corpseLimit(s)||s.minions.some(m=>!m||!ENEMIES[m.id]||ENEMIES[m.id].boss||typeof m.name!=='string'||![m.level,m.hp,m.maxHp,m.attack].every(Number.isInteger)||m.level<1||m.level>TALENT_RULES.corpseLevelMax||m.maxHp<1||m.maxHp>999||m.hp<1||m.hp>m.maxHp||m.attack<1||m.attack>300)))return false;
    if(s.build?.path!==undefined&&!PATHS[s.talent]?.[s.build.path])return false;
    if(s.reward?.corpse!=null&&(!ENEMIES[s.reward.corpse]||ENEMIES[s.reward.corpse].boss))return false;
    if(s.reward?.offers?.includes('corpse:raise')&&!s.reward.corpse)return false;
    if(s.balanceVersion!==undefined&&s.balanceVersion!==9)return false;
    if(s.passed!==undefined&&(!s.passed||typeof s.passed!=='object'||Object.entries(s.passed).some(([k,n])=>!SPELLS[k]||!Number.isInteger(n)||n<0||n>3)))return false;
    if(s.part!==undefined&&s.part!==2)return false;
    if (!Number.isInteger(s.stage) || s.stage < firstStage(s) || s.stage > lastStage(s) || !Number.isInteger(s.node) || !CHAPTERS[s.stage].nodes[s.node]) return false;
    if(s.tomes!==undefined&&(s.scene!=='chapter'||!s.tomes||!Array.isArray(s.tomes.offers)||s.tomes.offers.length>3||typeof s.tomes.taken!=='boolean'||s.tomes.offers.some(id=>typeof id!=='string'||(!s.tomes.taken&&!tomeInfo(s,id)))))return false;
    if (!['story','outcome','battle','reward','chapter','threshold','finale'].includes(s.scene) || !Number.isInteger(s.rng) || s.rng <= 0 || s.rng > 0xffffffff || !Number.isSafeInteger(s.revision) || s.revision < 0) return false;
    if(s.talent!==undefined&&!TALENTS[s.talent])return false;
    if(s.events&&Object.values(s.events).some(value=>!Number.isInteger(value)||value<0||value>=Math.max(RANDOM_EVENTS.length,FORK_PAIRS.length)))return false;
    if(s.player?.level!==undefined&&(!Number.isInteger(s.player.level)||s.player.level<1||s.player.level>30||!Number.isInteger(s.player.xp)||s.player.xp<0||s.player.xp>1000))return false;
    if(s.build){
      if(s.basicPick!==undefined&&s.basicPick!==1)return false;
      if(s.growth!==undefined&&(s.growth!==1||s.basicPick!==1||s.build.basic!==undefined||s.build.guardKind!==undefined||s.build.derived!==undefined))return false;
      if(s.fateSet!==undefined&&(s.growth!==1||s.fateSet!==FATE_SET))return false;
      if(s.fate!==undefined&&(s.growth!==1||!(s.fateSet===FATE_SET?TRACE_KEYS:FATE_KEYS).includes(s.fate)||(STAT_TRACES[s.fate]?s.omen!==undefined:s.omen!==s.fate)))return false;
      if(s.fateRoll!==undefined&&(s.growth!==1||!Number.isInteger(s.fateRoll)||s.fateRoll<1||s.fateRoll>FATE_REFRESHES))return false;
      // 2026-12-30: a picked basic attack belongs to the run's own path.
      if(s.build.basic!==undefined&&(s.build.path?PATHS[s.talent]?.[s.build.path]?.start!==s.build.basic:!(s.basicPick===1&&(basicPool(s.talent).own.includes(s.build.basic)||basicPool(s.talent).shared.includes(s.build.basic)))))return false;
      if(s.build.guardKind!==undefined&&(s.basicPick!==1||!(guardPool(s.talent).own.includes(s.build.guardKind)||guardPool(s.talent).shared.includes(s.build.guardKind))))return false;
      if(['basicSet','derived'].some(k=>s.build[k]!==undefined&&s.build[k]!==true))return false;
      if(!s.build.actives||!s.build.passives||Object.keys(s.build.actives).length<1||Object.keys(s.build.actives).length>ACTIVE_LIMIT||!s.build.actives[talentOf(s).start])return false;
      for(const type of ['actives','passives'])for(const [id,level] of Object.entries(s.build[type]))if(!SPELLS[id]||SPELLS[id].type!==(type==='actives'?'active':'passive')||!Number.isInteger(level)||level<1||level>levelCap(s,id)||(SPELLS[id].talent!=='common'&&SPELLS[id].talent!==(s.talent||'mage')&&(type!=='actives'||(isTalentStart(id)&&!(s.basicPick===1&&id===talentOf(s).start)))))return false;
      if(s.build.basics!==undefined&&(!s.build.basics||typeof s.build.basics!=='object'||Object.keys(s.build.basics).some(id=>!BASIC_SKILLS.includes(id))||Object.values(s.build.basics).some(level=>!Number.isInteger(level)||level<1||level>4)))return false;
      if(s.build.legend!==undefined&&(!s.build.legend||typeof s.build.legend!=='object'||Object.entries(s.build.legend).some(([id,key])=>!((id==='guard'?(s.build.basics?.guard||1):s.build.actives[id])>=EPIC)||!legendOptions(id)?.some(o=>o.key===key))))return false;
      if(s.build.guard!==undefined&&!GUARD_STANCES[s.build.guard])return false;
      if(s.omen!==undefined&&!OMENS[s.omen])return false;
      if(s.build.branch!==undefined&&(!s.build.branch||typeof s.build.branch!=='object'||Object.entries(s.build.branch).some(([id,key])=>!BRANCHES[id]?.[key])))return false;
      if(s.build.uses&&Object.entries(s.build.uses).some(([id,value])=>!s.build.actives[id]||id===talentOf(s).start||!Number.isInteger(value)||value<0||value>maxUses(s,id)))return false;
    }
    if(s.supplies&&(!Number.isInteger(s.supplies.guard)||s.supplies.guard<0||s.supplies.guard>guardCapacity(s)||!Number.isInteger(s.supplies.focus)||s.supplies.focus<0||s.supplies.focus>5))return false;
    const p = s.player;
    const limits = { hp:[s.battle?.fallen?0:1,999],maxHp:[1,999],mana:[0,30],maxMana:[1,30],fireball:[1,20],power:[0,300],armor:[0,20],crit:[0,60],evade:[0,40],regen:[0,20],burn:[0,30],potions:[0,20],coins:[0,100000] };
    for (const [key,[min,max]] of Object.entries(limits)) if (!Number.isInteger(p[key]) || p[key] < min || p[key] > max) return false;
    if (p.hp > p.maxHp || p.mana > p.maxMana || !Array.isArray(p.books) || new Set(p.books).size !== p.books.length || p.books.some(v => !SEASONS[v])) return false;
    if (!Array.isArray(s.completed) || s.completed.some(i => !Number.isInteger(i) || i < 0 || i > s.stage) || !Array.isArray(s.inventory) || s.inventory.some(v => typeof v !== 'string') || (s.shards!==undefined&&(!Array.isArray(s.shards)||s.shards.some(k=>typeof k!=='string'||(!BATTLE_SHARDS[k]&&!SPELLS[k])))) || !Array.isArray(s.perks) || s.perks.some(v => !REWARDS[v]) || !s.flags || typeof s.flags !== 'object' || typeof s.lastResult !== 'string') return false;
    if (s.scene === 'story' && currentNode(s).type !== 'story') return false;
    if(s.pendingEnemy!=null && (!ENEMIES[s.pendingEnemy]||s.scene!=='outcome'))return false;
    if(s.scene==='outcome'){
      const outcome=s.outcome,node=currentNode(s);
      if(node.type!=='story'||!outcome||!Number.isInteger(outcome.index)||!node.choices[outcome.index]||!outcome.deltas||typeof outcome.deltas!=='object')return false;
      if(Object.entries(outcome.deltas).some(([key,value])=>!Object.hasOwn(limits,key)||!Number.isInteger(value)||Math.abs(value)>100000))return false;
      if((node.choices[outcome.index].nextEnemy||null)!==(s.pendingEnemy||null))return false;
      const encounter=node.choices[outcome.index].encounter||null;
      if((outcome.encounter||null)!==encounter||encounter&&!node.encounters?.includes(encounter))return false;
    }else if(s.outcome!=null)return false;
    if (s.scene === 'battle') {
      const b = s.battle;
      const node=currentNode(s),finalStep=partOf(s)===2&&s.stage===lastStage(s)&&s.completed.includes(s.stage),allowed=b&&(b.finale!==undefined?b.finale===true&&b.enemyId==='final'&&finalStep:b.enemyId!=='final'&&(node.type==='battle'?b.fromEvent!==true&&(b.enemyId===node.enemy||node.alternates?.includes(b.enemyId)||s.stage>0&&NORMAL_ENEMIES.includes(node.enemy)&&NORMAL_ENEMIES.includes(b.enemyId)):b.fromEvent===true&&node.encounters?.includes(b.enemyId)));
      if (!b || !allowed || b.maxHp !== (b.elite?Math.round(enemyStats(s,b.enemyId).maxHp*ELITE.hp):enemyStats(s,b.enemyId).maxHp) || !Number.isInteger(b.hp) || b.hp <= 0 || b.hp > b.maxHp) return false;
      for (const key of ['index','turn','shield','enemyShield','poison','burn','burnTurns','eThorns','eCharge','hex','eMinions','eDevices','eReagent']) if (!Number.isInteger(b[key]) || b[key] < 0 || b[key] > 100000) return false;
      for(const [key,max] of Object.entries({opening:1,stack:10,arcane:10,chill:5,frozen:2,priority:1,stanceCounter:100,curse:14,summons:3,devices:3,charges:chargeLimit(s),deviceBoost:5,casts:100000,bladeStreak:3}))if(b[key]!==undefined&&(!Number.isInteger(b[key])||b[key]<0||b[key]>max))return false;
      if(['stanceGuard','stanceSkip','echoRefundUsed','skipNext'].some(key=>b[key]!==undefined&&typeof b[key]!=='boolean'))return false;
      if (!b.cooldowns || typeof b.cooldowns !== 'object' || Object.entries(b.cooldowns).some(([key,value]) => !SPELLS[key] || !Number.isInteger(value) || value < 0 || value > 8) || !Array.isArray(b.log) || b.log.some(v => typeof v !== 'string')) return false;
      if(b.turnLog!==undefined&&(!Array.isArray(b.turnLog)||b.turnLog.length>2||b.turnLog.some(line=>!line||!['hero','enemy'].includes(line.side)||typeof line.icon!=='string'||typeof line.text!=='string'||line.text.length>70)))return false;
    } else if (s.battle !== null) return false;
    if (s.scene === 'reward' && (!s.reward || !Array.isArray(s.reward.offers) || (STORY_REWARDS.includes(s.reward.kind)?s.reward.offers.length<1||s.reward.offers.length>4:s.reward.offers.length !== (s.reward.kind==='skill'&&s.basicPick!==1&&!s.reward.offers.some(id=>id.startsWith('guardForm:'))&&s.omen!=='redMoon'?2:3)+(s.basicPick===1&&s.reward.boss&&s.reward.offers.length===4&&s.reward.offers[3].startsWith('merge:')?1:0)) || new Set(s.reward.offers).size!==s.reward.offers.length || s.reward.offers.some((id,i) => !s.reward.sold?.includes(i)&&!rewardInfo(s,id)) || (s.reward.kind==='shop'&&(!Array.isArray(s.reward.sold)||s.reward.sold.some(i=>!Number.isInteger(i)||i<0||i>=s.reward.offers.length))) || ![undefined,'legacy','skill','item',...STORY_REWARDS].includes(s.reward.kind) || typeof s.reward.boss !== 'boolean')) return false;
    if(s.reward && s.reward.rerolls!==undefined && ![0,1].includes(s.reward.rerolls))return false;
    if(s.reward&&s.reward.refreshes!==undefined&&(!Number.isInteger(s.reward.refreshes)||s.reward.refreshes<0||s.reward.refreshes>10))return false;
    if(s.reward&&s.reward.grades!==undefined&&(!s.reward.grades||typeof s.reward.grades!=='object'||Object.entries(s.reward.grades).some(([id,g])=>!(EQUIPMENT[id]||(s.basicPick===1&&(rewardSkill(id)||id.startsWith('merge:'))))||!s.reward.offers.includes(id)||![1,2,3].includes(g))))return false;
    if(s.build.fused!==undefined&&(s.basicPick!==1||!s.build.fused||typeof s.build.fused!=='object'||Object.entries(s.build.fused).some(([rid,rank])=>!RECIPES[rid]||!Number.isInteger(rank)||rank<0||rank>ENHANCE_MAX)))return false;
    if (s.scene !== 'reward' && s.reward !== null) return false;
    if (['chapter','threshold','finale'].includes(s.scene) && !s.completed.includes(s.stage)) return false;
    if (s.scene==='finale' && s.stage!==lastStage(s)) return false;
    if (s.ending!==undefined && !(['return','stay'].includes(s.ending)&&s.scene==='finale'&&s.part===2)) return false;
    if (s.scene==='threshold' && (partOf(s)!==2||s.stage!==lastStage(s))) return false;
    return true;
  } catch (_) { return false; }
}
