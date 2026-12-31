import { BRANCHES,branchOf } from './branches.js';
import { EQUIPMENT,PASSIVE_LIMIT,PASSIVE_MAX_LEVEL,BATTLE_SHARDS,shardAbility,SHARD_LEVELS } from './builds.js';
import { REWARDS, SPELLS } from './content.js';

export const TALENTS = {
  mage:{name:'마법사',icon:'fire',start:'fireball',hp:138,atk:16,def:6,crit:10,evade:5,mana:6,armor:0,tag:'기본 마법',summary:'공명하는 마법과 원소의 조합',paths:['화염술','비전술','서리술'],signature:'공명 · 세 번째 공격 마법마다 피해 +140%, 잔불'},
  spellblade:{name:'마법기사',icon:'sword',start:'arcslash',hp:132,atk:12,def:9,crit:20,evade:8,mana:6,armor:0,tag:'검의 재능',summary:'검술과 마법을 번갈아 잇는 연계',paths:['연속 검격','방어 반격','검술·마법 연계'],signature:'연계 · 검술과 마법을 번갈아 쓰면 피해 +40%, 보호막 2'},
  guardian:{name:'수호자',icon:'shield',start:'shieldbash',hp:122,atk:10,def:16,crit:0,evade:0,mana:5,armor:0,tag:'방어의 재능',summary:'체력이 높아 초반에 강하고, 계절이 지날 때마다 최대 체력이 준다',paths:['피해 감소','보호막 전환','가시 반격'],signature:'반격 · 보호막으로 받아 낸 타격마다 되받아친다'},
  necromancer:{name:'네크로맨서',icon:'skull',start:'boneCharge',hp:126,atk:13,def:8,crit:5,evade:5,mana:7,armor:0,tag:'흑마법 재능',summary:'쓰러뜨린 적을 시체로 일으켜 앞세우기',paths:['망령 소환','저주 축적','생명력 흡수'],signature:'시체 · 쓰러뜨린 적을 일으킨다(최대 2, 보스 제외). 시체는 내 명령(시체 돌격)으로 싸우고 앞에서 맞는다. 쓰러지면 영영 사라진다'},
  alchemist:{name:'연금술사',icon:'gear',start:'sparkcoil',hp:74,atk:11,def:8,crit:0,evade:15,mana:6,armor:0,tag:'약물의 재능',summary:'시약을 쌓아 터뜨리거나, 독과 회피로 말려 죽이기',paths:['폭발 연계','장치 강화','자동 장치'],signature:'약물 · 붉은·푸른 시약을 묻힌 뒤 폭발하면 피해 +120%'},
};

function active(name,talent,path,icon,base,cost,options={}) {
  return {name,talent,path,icon,type:'active',rarity:'고급',maxLevel:3,base,cost,cooldown:0,kind:'magic',description:'',...options};
}
function passive(name,talent,path,icon,description,options={}) {
  return {name,talent,path,icon,type:'passive',rarity:'일반',maxLevel:PASSIVE_MAX_LEVEL,description,...options};
}
// The skill bar has five slots: the talent's basic attack, the guard skill, and three free slots.
// Guard is a basic skill: always in its slot, never replaced, upgraded through rewards (Lv.1-3).
// Free slots take any active skill: the talent's own, common ones, or another talent's.
export const BASIC_SKILLS=['guard'];
// Each talent's own defense skill. It sits in the guard slot (id 'guard', same uses and upgrades),
// but every talent defends differently.
export const TALENT_GUARDS={
  mage:{kind:'veil',name:'마력 장막',icon:'book',text:'받는 피해를 줄이고 충전 1.'},
  spellblade:{kind:'parry',name:'받아치기',icon:'sword',text:'받는 피해를 줄이고 맞을 때마다 되벤다.'},
  guardian:{kind:'hold',name:'버티기',icon:'shield',text:'받는 피해를 줄이고 보호막을 쌓는다.'},
  necromancer:{kind:'boneWall',name:'뼈 방벽',icon:'skull',text:'시체마다 최대 체력 15%의 보호막을 두르고, 이번 공격은 시체가 모두 대신 받는다. 시체가 없으면 피해만 줄인다.'},
  alchemist:{kind:'smoke',name:'연막',icon:'wind',text:'받는 피해를 줄이고 적의 다음 공격 2번을 50% 확률로 피한다.'},
};
// 2026-12-30 (엉성이님 06:53: 기본공격·방어는 매 판 랜덤으로 나오고 그걸 조합하는 재미): a v2 run is offered three basic
// attacks, then three defences, drawn at random from the talent's own and a few shared ones. A pick sets only that attack
// or that defence; nothing else is locked or changed (health, path, later cards).
export const SHARED_BASICS=['fireball','iceLance','venomDart','darkBolt','chargeStrike','shieldbash'];
export const SHARED_GUARDS=['hold','parry','flameWard','sidestep','smokeVeil','runeWard','thornArmor','frostArmor','smoke'];
// A shared basic attack used by another talent awakens with a shared trait (its own line's trait belongs to its talent).
export const SHARED_AWAKEN={fireball:'might',iceLance:'precision',venomDart:'precision',darkBolt:'renewal',chargeStrike:'might',shieldbash:'ironhide'};
export const SHARED_GUARD_TRAIT='ironhide';
let guardDefs=null;
export function guardDef(kind){
  if(!guardDefs){guardDefs={};for(const paths of Object.values(PATHS))for(const p of Object.values(paths))if(p.guard&&!guardDefs[p.guard.kind])guardDefs[p.guard.kind]=p.guard;for(const g of Object.values(TALENT_GUARDS))if(!guardDefs[g.kind])guardDefs[g.kind]=g;}
  return guardDefs[kind]||null;
}
export const ownBasics=t=>[...new Set(Object.values(PATHS[t]||{}).map(p=>p.start))];
export const ownGuards=t=>[...new Set([TALENT_GUARDS[t]?.kind,...Object.values(PATHS[t]||{}).map(p=>p.guard?.kind)].filter(Boolean))];
// A shared attack that cannot carry a talent through spring without that talent's engine is not offered to it
// (measured on 보통: 파이어볼's burn without 공명 or 불씨; 독침 for a necromancer).
export const SHARED_SKIP={spellblade:['fireball'],necromancer:['fireball','venomDart'],alchemist:['fireball']};
export const basicPool=t=>({own:ownBasics(t),shared:SHARED_BASICS.filter(id=>!ownBasics(t).includes(id)&&!(SHARED_SKIP[t]||[]).includes(id))});
export const guardPool=t=>({own:ownGuards(t),shared:SHARED_GUARDS.filter(k=>!ownGuards(t).includes(k))});
export const lineOfAttack=id=>{for(const [t,ps] of Object.entries(PATHS))for(const [k,p] of Object.entries(ps))if(p.start===id)return {talent:t,key:k};return null;};
export const isFree=state=>state?.basicPick===1&&!state?.build?.path;
// The run's own line of its basic attack (null for a shared attack from another talent). An older v2 save keeps its path.
export function attackLine(state){
  if(!isFree(state))return state?.build?.path||null;
  const l=lineOfAttack(talentOf(state).start);return l&&l.talent===state.talent?l.key:null;
}
// The guard kind a guard recipe awakens (a line with no defence of its own uses the talent's).
export const recipeGuardKind=(talent,path)=>(PATHS[talent]?.[path]?.guard||TALENT_GUARDS[talent])?.kind;
export const guardOf=state=>(isFree(state)&&state.build?.guardKind&&guardDef(state.build.guardKind))||PATHS[state?.talent]?.[state?.build?.path]?.guard||TALENT_GUARDS[state?.talent]||TALENT_GUARDS.mage;
// 2026-12-29 (user: 방어스킬은 갑자기 선택도 안했는데 바뀌어있고): the first line a skill card enters
// brings that line's defence. The card says so ('방어 → …') so the swap is a choice, not a surprise.
export function guardAfter(state,id){
  if(!state?.build||state.build.path||state.basicPick===1)return null;const paths=PATHS[state.talent];if(!paths)return null;
  for(const p of Object.values(paths)){if(((p.start===id&&TALENTS[state.talent]?.start!==id)||p.ability===id)&&p.guard&&p.guard.name!==guardOf(state).name)return p.guard;}
  return null;
}
// 2026-12-15 (user: 방어도 선택지가 있어야 빌드폭이 넓어지지): the path's defence stays (each path is
// tuned around it), and on top the hero picks one stance from a reward card ('guardForm:<key>').
// One stance at a time; a later card swaps it. One line, one number.
export const GUARD_STANCES={
  firm:{key:'firm',name:'굳히기',icon:'shield',text:'방어할 때 받는 피해 −8% 더.'},
  riposte:{key:'riposte',name:'되받기',icon:'sword',text:'방어할 때 맞으면 공격력 50%로 되친다.'},
  poise:{key:'poise',name:'노리기',icon:'spark',text:'방어한 뒤 첫 공격 +40%.'},
};
export const stanceOf=state=>GUARD_STANCES[state?.build?.guard]||null;
// Stances this hero could take now (after the path is chosen; not the one in use).
export function guardChoices(state){
  if(!state?.build?.path&&!linesOf(state).length)return [];
  return Object.keys(GUARD_STANCES).filter(k=>k!==state.build.guard);
}
// Korean particle by the last syllable: josa('가시뿌리','이','가') → '가'.
export function josa(word,withFinal,withoutFinal){const code=String(word).charCodeAt(String(word).length-1)-0xac00;return code>=0&&code<=11171&&code%28?withFinal:withoutFinal;}
export const ACTIVE_LIMIT=4; // basic attack + three free slots (guard sits apart)
export const isTalentStart=id=>Object.values(TALENTS).some(talent=>talent.start===id);
// 2026-12-30 (엉성이님 핵심 루프 v2): a run begins with the talent's first basic attack (Lv1~3). At Lv3 (or by spring's
// 9th square) it derives into one of three basic attacks, one per path; the derived attack climbs Lv1~5 and hits as
// hard at Lv1 as the first attack did at Lv3 (DERIVED_OFFSET levels).
export const BASIC_FIRST_MAX=3,BASIC_DERIVED_MAX=5,DERIVED_OFFSET=2;
// 2026-12-30 (핵심 루프 v2 3단계): skills and traits climb Lv1~5. A trait's Lv5 equals the old Lv7 (TRAIT_SCALE), so every
// trait formula keeps its numbers; skills gain 20% a level. Runs saved before the derive rule keep their old caps.
export const SKILL_MAX_V2=5,TRAIT_MAX_V2=5,TRAIT_SCALE=1.5,SKILL_STEP_V2=.2;
export const isV2=state=>state?.basicPick===1;
// 2026-12-30 (민건님 17:52): a growth run (state.growth 1) starts with the talent's own basic attack and defence, and its
// traits climb Lv1~7 on their own numbers (no TRAIT_SCALE). Two related traits at Lv7 can fuse (fusion.js 'pair:').
export const isGrowthRun=state=>state?.growth===1;
export const isDerived=state=>state?.basicPick===1&&Boolean(state.build?.path||state.build?.derived);
export function levelCap(state,id){
  const data=SKILLS[id];if(!data)return 0;
  if(state?.growth===1&&data.type==='passive')return PASSIVE_MAX_LEVEL;
  if(state?.growth===1&&data.type==='active'&&id===talentOf(state).start)return SKILL_MAX_V2;
  if(state?.basicPick===1&&data.type==='active'&&id===talentOf(state).start)return (state.build?.path||state.build?.derived)?BASIC_DERIVED_MAX:BASIC_FIRST_MAX;
  if(state?.basicPick===1&&data.type==='active'&&data.maxLevel>1)return SKILL_MAX_V2;
  if(state?.basicPick===1&&data.type==='passive')return TRAIT_MAX_V2;
  return data.maxLevel;
}
export const basicOffset=(state,id)=>isDerived(state)&&id===talentOf(state).start?DERIVED_OFFSET:0;
// 2026-12-15 (user: "길을 따로 잡지 않고 각자 조합하면서 시너지"): no path pick. A line is 'entered' by holding its
// opening skill or its ability; deeper skills of a line appear once it is entered, and lines mix freely.
let pathStarts=null;
export const PATH_STARTS={has:id=>(pathStarts??=new Set(Object.values(PATHS).flatMap(paths=>Object.values(paths).map(p=>p.start)))).has(id)};
export function hasLine(state,k){const p=PATHS[state?.talent]?.[k];if(!p)return false;
  // A free v2 run is 'in' a line when its basic attack, a skill of that line or the line's trait is in the build.
  if(isFree(state))return talentOf(state).start===p.start||Boolean(state.build?.passives?.[p.ability])||Object.keys(state.build?.actives||{}).some(id=>SKILLS[id]?.route===k);
  const home=TALENTS[state.talent]?.start===p.start;return state.build?.path===k||(!home&&Boolean(state.build?.actives?.[p.start]))||Boolean(state.build?.passives?.[p.ability]);}
export const linesOf=state=>Object.keys(PATHS[state?.talent]||{}).filter(k=>hasLine(state,k));
function basic(name,icon,role,description){return {name,talent:'common',path:'기본',icon,type:'basic',role,rarity:'일반',maxLevel:3,base:0,cooldown:0,kind:'magic',description};}
export const SKILLS = {
  guard:basic('방어','shield','guard','적의 공격을 받아 낸다. 이번 턴 받는 피해를 크게 줄인다.'),
  focus:active('집중','common','기본','spark',0,0,{retired:true,role:'attack',rarity:'일반',description:'숨을 골라 다음 공격을 강하게 한다. 적이 준비 중이면 먼저 움직인다.'}),
  ...Object.fromEntries(Object.entries(SPELLS).map(([id,data])=>[id,{...data,type:'active',rarity:id==='fireball'?'일반':'희귀',maxLevel:3,talent:id==='fireball'?'mage':'common',path:id==='fireball'?'화염술':'사계절',kind:'magic',base:{fireball:15,bloom:0,sunburst:30,gale:19,frost:22}[id],book:{bloom:'spring',sunburst:'summer',gale:'autumn',frost:'winter'}[id]}])),
  comet:active('유리별 낙하','mage','화염술','spark',32,4,{route:'fire',cooldown:2,ignite:true,rarity:'희귀',description:'한 점에 모은 마력을 크게 터뜨린다. 적에게 화상이 있으면 남은 화상 피해의 60%를 지금 한 번에 준다.'}),
  splitSpark:active('세 갈래 불씨','mage','화염술','fire',8,3,{route:'fire',hits:3,cooldown:1,spread:true,description:'작은 불씨 세 개를 연달아 명중시킨다. 적에게 화상이 있으면 맞힌 불씨마다 화상 +1.'}),
  ashBrand:active('불씨 낙인','mage','화염술','fire',9,2,{route:'fire',burn:6,cooldown:2,description:'작은 피해와 화상 6을 남긴다. 화상은 턴이 끝날 때 그 수만큼 피해를 주고 1씩 준다. 거듭 걸면 쌓인다.'}),
  // Each talent's own ability: held from the start at Lv1 and raised to Lv7 by gear and time shards.
  resonance:passive('공명','mage','공명','spark','세 번째 공격 마법마다 피해가 크게 늘어난다.',{core:true}),
  linkArt:passive('연계','spellblade','검술·마법 연계','sword','검술과 마법을 번갈아 쓰면 피해 +40%·보호막 2. 레벨마다 +10%·+1. 검무 길은 빛결 베기가 레벨마다 +15%.',{core:true}),
  counterCore:passive('반격','guardian','피해 감소','shield','보호막으로 받아 낸 타격마다 되돌려 준다.',{core:true}),
  corpseLord:passive('시체 지배','necromancer','망령 소환','skull','시체 공격 레벨마다 +10%. Lv7이면 시체를 하나 더 거느린다.',{core:true}),
  reagentArt:passive('시약','alchemist','폭발 연계','drop','두 시약을 묻힌 뒤 폭발하면 피해 +120%, 레벨마다 +10%.',{core:true}),
  focusLens:passive('집중','mage','집중 폭발','spark','방어 다음의 첫 공격 마법 피해가 레벨당 35% 증가한다.',{retired:true}),
  echoRune:passive('충전','mage','비전술','spark','충전 하나당 효과 +1 (붕괴 피해·방패 보호막).'),
  embers:passive('화상','mage','화염술','fire','거는 화상이 레벨마다 +1.'),
  frostHeart:passive('빙결','mage','서리술','snow','얼어붙은 적에게 주는 피해가 레벨마다 +10%.'),
  arcslash:active('빛결 베기','spellblade','연속 검격','sword',5,2,{hits:2,kind:'blade',rarity:'일반',description:'검 끝의 빛으로 두 번 베어낸다.'}),
  runeEdge:active('새김의 검광','spellblade','검술·마법 연계','spark',24,3,{kind:'magic',shield:8,cooldown:1,description:'보호막 8을 얻는 검광. 다음 검술 피해 +25%.'}),
  riposte:active('되돌림의 자세','spellblade','방어 반격','shield',15,3,{kind:'blade',shield:8,counter:12,cooldown:2,description:'약하게 베고 보호막과 이번 행동의 반격을 준비한다.'}),
  flurry:active('바람잎 연격','spellblade','연속 검격','sword',13,3,{hits:3,kind:'blade',cooldown:1,description:'세 번의 빠른 검격을 이어간다.'}),
  edgeDrive:passive('검기','spellblade','연속 검격','sword','검기 하나당 피해가 레벨마다 1 늘어난다.'),
  mirrorEdge:passive('되받기','spellblade','방어 반격','shield','반격 피해가 레벨마다 4 늘어난다.'),
  pairedRunes:passive('룬','spellblade','검술·마법 연계','book','룬 하나당 피해가 레벨마다 1 늘어난다.'),
  swordSense:passive('검술','spellblade','연속 검격','sword','검술 공격 피해가 레벨당 10% 증가한다.'),
  shieldbash:active('방패의 울림','guardian','보호막 전환','shield',30,2,{shield:2,kind:'blade',rarity:'일반',description:'충격을 가하고 보호막을 2까지 채운다. 쌓이지는 않는다.'}),
  bulwark:active('나무성벽','guardian','피해 감소','shield',0,3,{shield:23,cooldown:2,description:'큰 보호막을 얻어 다음 타격들을 흡수한다.'}),
  returnStrike:active('축적된 파동','guardian','보호막 전환','spark',9,3,{shieldDamage:.55,cooldown:1,description:'보호막의 55%만큼 추가 피해(최대 35). 사용 후 보호막 절반 소모.'}),
  bastion:active('물러서지 않는 선','guardian','가시 반격','shield',0,2,{shield:6,counter:8,guard:true,cooldown:3,description:'방어하며 보호막을 두르고 타격마다 반격한다.'}),
  denseArmor:passive('피해 감소','guardian','피해 감소','shield','모든 타격의 피해를 Lv1·3·5·7마다 1 더 줄인다(최대 −4).'),
  reservoir:passive('보호막','guardian','보호막 전환','drop','얻는 보호막이 레벨당 15% 증가한다.'),
  thorns:passive('가시','guardian','가시 반격','leaf','체력 피해를 받은 타격마다 레벨당 3 반격. 보호막이 전부 막으면 발동하지 않는다.'),
  chargeWeight:passive('기세','guardian','돌격','sword','기세 하나당 피해가 레벨마다 1 늘어난다.'),
  boneCharge:active('시체 돌격','necromancer','망령 소환','skull',13,0,{kind:'magic',rarity:'일반',description:'시체마다 물려받은 다음 공격을 쓴다(시체 군단 길 +15%). 약화된 적에게 시체 피해 +30%. 연달아 쓰면 시체가 지친다. 시체가 없으면 뼛조각만 날린다.'}),
  arcaneBolt:active('비전 화살','mage','비전술','spark',16,0,{rarity:'일반',arcane:1,description:'마력을 쏘고 충전 1을 얻는다.'}),
  arcaneVolley:active('마력 연사','mage','비전술','spark',6,3,{route:'arcane',hits:3,perHit:true,arcane:1,cooldown:1,description:'마력 화살 세 발. 맞힐 때마다 충전 1.'}),
  manaWard:active('마력 방패','mage','비전술','shield',0,3,{route:'arcane',arcaneShield:3,cooldown:2,description:'보호막 4 + 충전 하나당 3. 충전은 그대로 남는다.'}),
  arcaneCollapse:active('비전 붕괴','mage','비전술','spark',12,4,{route:'arcane',arcaneSpend:8,cooldown:3,description:'충전을 모두 써서 하나당 피해 +8.'}),
  blizzard:active('눈보라','mage','서리술','snow',5,3,{route:'frost',hits:3,perHit:true,chillGain:1,cooldown:1,description:'얼음 세 발. 맞힐 때마다 냉기 1. 냉기 5면 적이 얼어붙는다.'}),
  iceCage:active('얼음 감옥','mage','서리술','snow',14,3,{route:'frost',chillFeed:4,frozenBoost:.6,cooldown:1,description:'냉기 하나당 피해 +4. 얼어붙은 적에게 피해 +60%.'}),
  iceShatter:active('깨뜨리기','mage','서리술','snow',18,4,{route:'frost',shatter:6,frozenBoost:1.2,cooldown:3,description:'냉기를 모두 써서 하나당 피해 +6. 얼어붙은 적이면 피해 +120%, 얼음이 깨진다.'}),
  iceLance:active('얼음 창','mage','서리술','snow',22,0,{rarity:'일반',chillGain:1,frozenBoost:.6,description:'얼음 창. 냉기 1, 얼어붙은 적에게 피해 +60%.'}),
  wispCall:active('망령 부르기','necromancer','망령 소환','skull',10,0,{kind:'magic',summon:1,route:'wisp',rarity:'일반',description:'작게 치고 망령을 하나 부른다(최대 3). 망령은 턴마다 공격한다. 연달아 쓰면 망령이 흐려진다.'}),
  spellEdge:active('마력 검','spellblade','검술·마법 연계','spark',5,0,{kind:'magic',alternate:true,hits:2,rarity:'일반',description:'검술과 마법을 번갈아 쓰는 검. 쓸 때마다 앞 공격과 종류가 바뀌어 연계가 터진다.'}),
  counterCut:active('되받아 베기','spellblade','방어 반격','sword',12,0,{kind:'blade',counter:6,rarity:'일반',description:'베고 기세 1. 이번 턴에 맞을 때마다 6을 되돌려 준다.'}),
  thornBash:active('가시 방패','guardian','가시 반격','leaf',18,0,{kind:'blade',thornGain:3,rarity:'일반',description:'방패로 치고 가시 +3(최대 25), 가시 절반만큼 더 세게 친다. 가시는 맞을 때마다 그만큼 되돌려 준다.'}),
  chargeStrike:active('돌진','guardian','피해 감소','sword',22,0,{kind:'blade',rarity:'일반',description:'방패를 앞세우고 크게 들이받는다.'}),
  venomDart:active('독침','alchemist','장치 강화','leaf',12,0,{toxin:2,rarity:'일반',description:'독침을 쏘아 독 2를 남긴다. 독은 턴이 끝날 때 쌓인 만큼 피해를 준다.'}),
  deviceCommand:active('장치 명령','alchemist','자동 장치','gear',6,0,{commandDevices:2.0,rarity:'일반',description:'설치한 장치들이 지금 바로 쏜다(충전을 쓰지 않음, 위력 200%).'}),
  darkBolt:active('흑마법 화살','necromancer','저주 축적','skull',16,0,{kind:'magic',curse:1,route:'dark',rarity:'일반',description:'직접 흑마법을 쏘아 피해를 주고 저주 1을 남긴다. 시체는 공격하지 않고 피해를 대신 받는다.'}),
  boneArmor:active('뼈 갑주','necromancer','망령 소환','shield',0,3,{bound:true,route:'corpse',cooldown:2,description:'시체마다 최대 체력 30%의 보호막. 적의 다음 공격 2번은 시체들이 피해의 절반을 나눠 받고, 시체가 받는 피해 −30%.'}),
  corpseBlast:active('시체 폭발','necromancer','망령 소환','fire',0,3,{bound:true,route:'corpse',cooldown:1,description:'맨 앞 시체를 터뜨린다. 남은 체력 + 시체 공격력 ×2만큼 피해. 시체는 사라지고, 다음 승리에서 새 시체를 일으킨다.'}),
  wither:active('시드는 매듭','necromancer','저주 축적','skull',24,2,{curse:3,route:'dark',rarity:'일반',description:'피해와 저주 3을 남긴다. 저주는 턴마다 중첩 수만큼 피해, 2턴마다 1 감소. 기본 한도 10.'}),
  drainThread:active('생명의 실','necromancer','생명력 흡수','drop',16,3,{drain:.3,curseFeed:3,cooldown:1,description:'적의 저주 1마다 피해 +3. 준 피해의 30%를 회복한다(강화마다 +5%).'}),
  boneWisp:active('작은 망령','necromancer','망령 소환','skull',8,3,{route:'wisp',summon:1,cooldown:2,description:'망령을 한 기 부른다. 전투 중 턴마다 공격한다.'}),
  bloodPact:active('붉은 잉크의 서약','necromancer','저주 축적','fire',30,3,{healthCost:3,route:'dark',curse:3,cooldown:2,rarity:'희귀',description:'체력 3을 대가로 큰 피해와 저주 3중첩을 남긴다.'}),
  rot:active('쇠약의 숨','necromancer','저주 축적','wind',8,2,{bound:true,route:'dark',weaken:2,curse:1,cooldown:2,description:'피해와 저주 1을 남기고, 적을 약화시킨다(다음 공격 2번 피해 −20%).'}),
  graveCall:active('시체의 부름','necromancer','망령 소환','skull',8,3,{bound:true,route:'corpse',corpseMend:.4,cooldown:3,rarity:'희귀',description:'적을 조금 치고, 일으킨 시체들의 체력을 최대치의 40%만큼 되살린다.'}),
  graveInk:passive('저주','necromancer','저주 축적','skull','저주를 부여할 때 레벨당 1중첩을 더 남긴다.'),
  siphonSeal:passive('흡수','necromancer','생명력 흡수','drop','저주 피해의 레벨당 15%만큼 체력을 회복한다.'),
  corpseThrone:passive('시체 방패','necromancer','망령 소환','skull','시체가 타격을 모두 대신 받고, 앞 시체가 무너지면 다음 시체가 받는다. 레벨당 시체가 받는 피해 −6%, 시체 공격 +8%. 체력이 가득 차 넘친 회복은 절반이 시체에게 간다.',{bound:true}),
  wispChorus:passive('망령','necromancer','망령 소환','wind','망령과 시체의 턴당 피해가 레벨당 3 증가한다.'),
  deathPulse:passive('죽음의 맥박','necromancer','저주 축적','skull','저주·망령·시체 피해가 레벨당 10% 증가한다.',{retired:true}),
  sparkcoil:active('불꽃 코일','alchemist','자동 장치','gear',15,2,{charge:2,reagent:'ab',rarity:'일반',description:'피해를 주고 장치 충전 2를 얻는다. 달군 시약도 묻힌다. 처음엔 붉은 시약, 다음엔 푸른 시약.'}),
  deployTurret:active('황동 새의 둥지','alchemist','자동 장치','gear',5,3,{device:1,cooldown:2,description:'자동 장치를 하나 더 설치한다. 최대 3개.'}),
  toxicMist:active('독 안개','alchemist','장치 강화','leaf',5,3,{bound:true,toxin:8,evade:4,cooldown:2,description:'적에게 독 8을 남기고, 적의 다음 공격 4번을 50% 확률로 피한다. 독은 턴이 끝날 때 쌓인 만큼 피해를 준다.'}),
  emberVial:active('불씨 약병','alchemist','장치 강화','fire',6,2,{bound:true,burn:5,toxin:3,cooldown:1,description:'화상 5와 독 3을 더한다.'}),
  detonate:active('압력꽃 폭발','alchemist','폭발 연계','fire',20,3,{detonate:7,toxinBurst:2,cooldown:2,description:'모든 충전을 써서 충전마다 추가 폭발 피해. 적의 독 1마다 피해 +2, 독은 절반으로 준다.'}),
  overclock:active('태엽을 더 감기','alchemist','장치 강화','clock',0,3,{charge:3,shield:12,cooldown:3,description:'충전 3과 보호막 12. 다음 세 장치 공격: +60%, 장치당 숙련 레벨 ×2 추가.'}),
  gearTrain:passive('장치','alchemist','자동 장치','gear','장치 하나의 턴당 피해가 레벨당 3 증가한다.'),
  blastSalt:passive('폭발','alchemist','폭발 연계','fire','폭발의 충전당 피해 +4, 화상 +3. 레벨마다 증가한다.'),
  venomGland:passive('독','alchemist','독 연막','leaf','독 피해가 레벨당 20% 증가한다.'),
  refinedMix:passive('정제된 시약','alchemist','폭발 연계','drop','기술 피해와 독 피해가 레벨당 8% 증가한다.',{retired:true}),
  capacitor:passive('충전','alchemist','장치 강화','drop','최대 충전 +1, 집중/방어 때 충전 +1. 레벨마다 최대 충전 증가.',{rarity:'희귀'}),
  mend:active('풀잎의 봉합','common','생존','leaf',0,3,{heal:20,cooldown:3,rarity:'일반',description:'체력 20 회복과 해독. 강화할수록 회복량 증가.'}),
  wardWeave:active('작은 보호문','common','생존','shield',0,3,{shield:17,cooldown:2,quick:true,rarity:'일반',description:'턴을 쓰지 않고 보호막을 얻는다. 모래와 대기 턴은 그대로 든다.'}),
  vitality:passive('체력','common','체력','heart','레벨마다 최대 체력 +15.',{stat:'체력'}),
  ironhide:passive('방어','common','방어','shield','방어 +2. 방어는 보호막·방어 기술을 키운다.',{stat:'방어'}),
  renewal:passive('재생','common','재생','leaf','턴이 끝날 때 레벨마다 체력 1 회복.',{stat:'재생'}),
  evasion:passive('회피','common','회피','wind','레벨마다 회피 +4%.',{stat:'회피'}),
  runeLeech:passive('마력의 순환','common','흡수','drop','직접 공격으로 깎은 적 체력의 레벨당 4%를 회복한다. 지속 피해와 반격은 빼고.',{retired:true}),
  recovery:passive('숨 고르는 걸음','common','생존','leaf','일반 전투 승리 시 최대 체력의 레벨당 2%를 회복한다.',{retired:true}),
  precision:passive('치명','common','치명','spark','레벨마다 치명 +5%.',{stat:'치명'}),
  might:passive('공격','common','공격','spark','레벨마다 공격 +2.',{stat:'공격'}),
};

for(const id of ['bloom','sunburst','frost'])if(SKILLS[id])SKILLS[id].retired=true;
// Combo buttons (combos.js): never offered as rewards; they appear in battle while their combo is on
// and the moment fits (engine comboReady).
Object.assign(SKILLS,{
  steamBurst:{name:'증기 폭발',talent:'mage',path:'조합',icon:'fire',type:'combo',combo:'steam',maxLevel:1,base:0,cooldown:0,kind:'magic',description:'얼어붙은 적의 화상을 전부 한 번에 터뜨린다. 얼음도 깨진다.'},
  clash:{name:'맞돌진',talent:'guardian',path:'조합',icon:'sword',type:'combo',combo:'clash',maxLevel:1,base:0,cooldown:0,kind:'blade',description:'기세를 모두 실어 들이받는다. 적이 내려치려던 공격이 끊긴다.'},
  sacrifice:{name:'제물',talent:'necromancer',path:'조합',icon:'skull',type:'combo',combo:'sacrifice',maxLevel:1,base:0,cooldown:0,quick:true,kind:'magic',description:'맨 앞 시체를 바쳐 최대 체력의 25%를 회복한다. 다음에 일으키는 시체가 강해진다. 턴을 쓰지 않는다.'},
});
// 2026-12-28 시안 (user: 도타식 기술 → "마법기사 고유 전투로 버무려"): only the spellblade fights this way.
// Its skills cost no sand and each waits its own turns; 빛결 베기 and 방어 are every-turn buttons. Each action
// fills the 검결 gauge by 1, a blade↔magic switch (연계) by 2; a full gauge opens 천 갈래 빛결 for its sand.
// Other talents keep the 1.0.23 rules (sand per skill).
// ultCut: each of the six blows, of the hero's attack. At .55 a full gauge and 4 sand did less than one free basic attack.
export const ROTATION={on:true,talents:['spellblade'],ultMax:8,ultSand:4,linkFill:2,ultCut:1.1};
export const rotates=talent=>ROTATION.on&&ROTATION.talents.includes(talent||'mage');
export function rotationCooldown(data){
  const power=(data.base||0)*(data.hits||1);
  // Sand no longer limits these skills, so the waits are what keep the hourglass's old balance.
  return Math.max(data.cooldown||0,power>=20?3:2);
}
Object.assign(SKILLS,{
  ultMage:{name:'별무리 낙하',talent:'mage',path:'궁극',icon:'star',type:'combo',ultimate:true,maxLevel:1,base:0,cooldown:0,kind:'magic',description:'별 셋이 차례로 떨어진다.'},
  ultSpellblade:{name:'천 갈래 빛결',talent:'spellblade',path:'궁극',icon:'sword',type:'combo',ultimate:true,maxLevel:1,base:0,cooldown:0,kind:'blade',description:'빛결 여섯 번이 몰아친다.'},
  ultGuardian:{name:'불굴의 성벽',talent:'guardian',path:'궁극',icon:'shield',type:'combo',ultimate:true,maxLevel:1,base:0,cooldown:0,kind:'blade',description:'큰 방어막과 함께 들이받아 적을 멈춘다.'},
  ultNecromancer:{name:'망자의 행렬',talent:'necromancer',path:'궁극',icon:'skull',type:'combo',ultimate:true,maxLevel:1,base:0,cooldown:0,kind:'magic',description:'망자들이 지나가며 적을 할퀸다. 시체는 다시 선다.'},
  ultAlchemist:{name:'대폭발 플라스크',talent:'alchemist',path:'궁극',icon:'fire',type:'combo',ultimate:true,maxLevel:1,base:0,cooldown:0,kind:'magic',description:'가장 큰 약병을 던진다. 독이 남는다.'},
});
export const ULTIMATE=Object.fromEntries(Object.entries({mage:'ultMage',spellblade:'ultSpellblade',guardian:'ultGuardian',necromancer:'ultNecromancer',alchemist:'ultAlchemist'}).filter(([t])=>rotates(t)));
// One short role word per skill, shown on its button in place of the sand badge.
export function roleTag(id){
  const d=SKILLS[id];if(!d)return '';if(d.ultimate)return '궁극';
  if(d.heal||d.drain)return '회복';
  if(!d.base&&(d.shield||d.guard||d.arcaneShield||d.stackShield))return '방어막';
  if(d.summon||d.device||d.commandDevices)return '소환';
  if(d.stackSpend||d.arcaneSpend||d.shieldSpend||d.summonSpend||d.detonate||d.toxinBurst||d.shatter||d.thornDamage)return '마무리';
  if(d.counter)return '반격';
  if(d.chillFeed||d.frozenBoost&&d.chillGain)return '빙결';
  if((d.hits||1)>=2)return '연타';
  if(d.burn||d.toxin||d.weaken||d.curse||d.chillGain||d.arcane||d.charge)return '약화';
  return (d.base||0)>=18?'한 방':'공격';
}
// 2026-12-10 redesign: every path builds one state with three skills (쌓기 → 활용 → 마무리).
// 검기·룬·기세 are one shared counter (battle.stack, max 10) named by the path.
for(const id of ['swordSense','denseArmor','siphonSeal','capacitor'])if(SKILLS[id])SKILLS[id].retired=true;
Object.assign(SKILLS,{
  // 마법기사 · 검무(검기: 검격이 맞을 때마다 1)
  bladeStorm:active('칼바람','spellblade','연속 검격','sword',5,3,{route:'blade',kind:'blade',hits:2,stackDamage:2,cooldown:1,description:'두 번 벤다. 검기 하나당 타격마다 피해 +2.'}),
  finishCut:active('끝베기','spellblade','연속 검격','sword',20,4,{route:'blade',kind:'blade',stackDamage:9,stackSpend:true,cooldown:3,description:'검기를 모두 써서 하나당 피해 +9.'}),
  // 마법기사 · 마검(룬: 검술과 마법을 번갈아 쓸 때마다 1)
  runeSlash:active('룬 베기','spellblade','검술·마법 연계','sword',9,3,{route:'link',kind:'blade',hits:2,stackDamage:2,cooldown:1,description:'두 번 벤다. 룬 하나당 타격마다 피해 +2. 마법 뒤에 쓰면 룬이 쌓인다.'}),
  runeBurst:active('룬 해방','spellblade','검술·마법 연계','spark',18,4,{route:'link',kind:'magic',stackDamage:7,stackSpend:true,cooldown:3,description:'룬을 모두 써서 하나당 피해 +7.'}),
  // 마법기사 · 반격검(기세: 반격이 맞을 때마다 1)
  edgeGuard:active('칼막이','spellblade','방어 반격','shield',0,3,{route:'counter',stackShield:5,counter:10,cooldown:2,description:'보호막 4 + 기세 하나당 5. 이번 턴 반격 10.'}),
  counterRush:active('되갚기','spellblade','방어 반격','sword',20,4,{route:'counter',kind:'blade',stackDamage:30,stackSpend:true,cooldown:2,description:'기세를 모두 써서 하나당 피해 +30.'}),
  // 수호자 · 철벽(보호막)
  shieldCrash:active('방패 붕괴','guardian','보호막 전환','shield',10,4,{route:'wall',shieldSpend:1,cooldown:3,description:'보호막을 모두 써서 그만큼 피해를 더한다.'}),
  // 수호자 · 가시
  thornGrow:active('가시 돋우기','guardian','가시 반격','leaf',0,3,{route:'thorns',thornGain:6,shield:8,cooldown:2,description:'가시 +6, 보호막 8.'}),
  thornBurst:active('가시 터뜨리기','guardian','가시 반격','leaf',10,4,{route:'thorns',kind:'blade',thornDamage:2,cooldown:3,description:'가시를 모두 써서 하나당 피해 +2.'}),
  // 수호자 · 돌격(기세: 돌진할 때 1, 맞받을 자세 2)
  warCry:active('함성','guardian','돌격','sword',0,3,{route:'charge',stack:3,shield:6,cooldown:2,description:'기세 +3, 보호막 6.'}),
  heavyBlow:active('내리찍기','guardian','돌격','sword',16,3,{route:'charge',kind:'blade',stackDamage:4,cooldown:1,description:'기세 하나당 피해 +4.'}),
  rampage:active('대돌격','guardian','돌격','sword',28,4,{route:'charge',kind:'blade',stackDamage:9,stackSpend:true,cooldown:3,description:'기세를 모두 써서 하나당 피해 +9.'}),
  // 네크로맨서 · 망령술(망령 수)
  wispVolley:active('망령 일제공격','necromancer','망령 소환','skull',6,3,{route:'wisp',kind:'magic',summonDamage:14,cooldown:1,description:'망령 하나당 피해 +14.'}),
  wispBurst:active('망령 폭발','necromancer','망령 소환','skull',10,4,{route:'wisp',kind:'magic',summonDamage:26,summonSpend:true,cooldown:3,description:'망령을 모두 터뜨려 하나당 피해 +26.'}),
  // 연금술사 · 폭발 약제(충전)
  chargeVial:active('압축 약병','alchemist','폭발 연계','fire',12,3,{route:'blast',charge:4,reagent:'ab',cooldown:1,description:'충전 +4, 시약을 묻힌다.'}),
  arcFlash:active('섬광','alchemist','폭발 연계','spark',10,3,{route:'blast',chargeDamage:4,cooldown:1,description:'충전 하나당 피해 +4. 충전은 남는다.'}),
  // 연금술사 · 독 연막(독)
  venomBurst:active('독 터뜨리기','alchemist','독 연막','leaf',8,4,{route:'venom',toxinBurst:6,cooldown:3,description:'독 하나당 피해 +6. 독은 절반이 된다.'}),
  // 연금술사 · 기계공(장치)
  fullSalvo:active('일제 사격','alchemist','자동 장치','gear',4,4,{route:'machine',commandDevices:3.5,cooldown:3,description:'모든 장치가 한꺼번에 쏜다(위력 350%).'}),
});
// Existing skills moved onto a path.
const ROUTES={flurry:'blade',runeEdge:'link',riposte:'counter',bulwark:'wall',returnStrike:'wall',bastion:'thorns',boneWisp:'wisp',detonate:'blast',toxicMist:'venom',emberVial:'venom',deployTurret:'machine',overclock:'machine'};
for(const [id,route] of Object.entries(ROUTES))if(SKILLS[id])SKILLS[id].route=route;
if(SKILLS.drainThread)delete SKILLS.drainThread.route;
// 2026-12-14 (user: 우리식으로): no per-skill counts. Skills draw sand from one season hourglass:
// a skill costs 1, a finisher that spends the path's state 2, the basic attack nothing. With no sand
// left, the curse takes the price from the hero's health instead (resources.js).
const SPEND_KEYS=['stackSpend','arcaneSpend','shatter','ignite','detonate','summonSpend','shieldSpend','toxinBurst','thornDamage'];
export function sandCost(id){const d=SKILLS[id];if(!d||d.type!=='active'||isTalentStart(id)||rotates(d.talent))return 0;return SPEND_KEYS.some(k=>d[k])?2:1;}
export const SKILL_USES={focus:3,comet:3,splitSpark:5,ashBrand:4,runeEdge:5,riposte:5,flurry:5,bulwark:4,returnStrike:5,bastion:4,drainThread:5,boneWisp:3,bloodPact:3,deployTurret:3,detonate:4,overclock:4,mend:4,wardWeave:5,bloom:4,sunburst:3,gale:3,frost:4,rot:4,graveCall:3,toxicMist:5,emberVial:6};

// Each path has its own basic attack (and defense, see guardOf).
// 2026-12-30 (엉성이님: 겨울의 탑처럼 빌드마다 기본 공격을 고른다): a run's basic attack is the one picked at the
// start (state.build.basic); a run from before the pick keeps the talent's own.
export function talentOf(state) { const t=TALENTS[state?.talent] || TALENTS.mage,b=state?.build?.basic;return b&&b!==t.start?{...t,start:b}:t; }
// tags.js fills TAG_HOOKS (it imports this file, so the hook avoids a cycle).
export const TAG_HOOKS={corpse:()=>0};
// fusion.js fills MERGE_HOOK for the same reason.
export const MERGE_HOOK={info:()=>null};
export const corpseLimit=state=>(hasLine(state,'corpse')?3:2)+(passiveLevel(state,'corpseLord')>=7?1:0)+TAG_HOOKS.corpse(state);
// Paths, picked after the first win. A path is set by its basic attack; its defense fits it.
// Each path sets its own health: sturdy paths give some up, fragile ones get more (2026-12-10).
export const PATH_HP={fire:25,blade:15,link:100,counter:160,wall:-15,thorns:-60,charge:15,corpse:110,dark:90,wisp:25,arcane:-30,frost:100,blast:160,venom:55,machine:-10};
// The state ability each path feeds first (offers lead with it).
export const pathAbility=state=>PATHS[state?.talent]?.[attackLine(state)]?.ability||null;
export const PATHS={
  mage:{
    fire:{name:'화염의 마도사',icon:'fire',start:'fireball',ability:'embers',guard:{kind:'flameWard',name:'불꽃 장막',icon:'fire',text:'받는 피해를 줄이고 적에게 화상 4를 건다.'},
      text:'화상을 쌓고 번지게 한 뒤 유리별 낙하로 한 번에 터뜨린다.'},
    arcane:{name:'비전의 학자',icon:'spark',start:'arcaneBolt',ability:'echoRune',guard:{kind:'veil',name:'마력 장막',icon:'book',text:'받는 피해를 줄이고 공명을 1 채운다.'},
      text:'충전을 모아(최대 10) 방패로 쓰거나 붕괴로 한 번에 터뜨린다.'},
    frost:{name:'서리의 술사',icon:'snow',start:'iceLance',ability:'frostHeart',guard:{kind:'frostArmor',name:'서리 갑옷',icon:'shield',text:'피해를 줄이지 않는 대신 보호막을 두르고 적에게 냉기 2.'},
      text:'냉기를 쌓아 적을 얼린다(냉기 5). 얼어붙은 적은 한 번 쉬고, 그동안 깨뜨리면 크게 들어간다.'},
  },
  spellblade:{
    blade:{name:'칼춤의 검사',ability:'edgeDrive',stackName:'검기',icon:'sword',start:'arcslash',guard:{kind:'sidestep',name:'흘려 베기',icon:'wind',text:'피해를 줄이지 않는 대신 적의 다음 공격 2번을 70% 확률로 피하고, 다음 검술 피해 +60%.'},
      text:'기본 공격 빛결 베기가 이 길에서는 세 번 베고 피해 +50%. 방어 흘려 베기는 막지 않고 피하며 다음 검격을 세게 한다. 연속 검격으로 몰아친다.'},
    link:{name:'룬의 검사',ability:'pairedRunes',stackName:'룬',icon:'spark',start:'spellEdge',guard:{kind:'runeWard',name:'룬 방패',icon:'shield',text:'받는 피해를 줄이고 보호막 6을 얻는다.'},
      text:'기본 공격 마력 검은 검술과 마법을 번갈아 써서 매번 연계가 터진다. 방어 룬 방패는 보호막을 준다.'},
    counter:{name:'반격의 용사',ability:'mirrorEdge',stackName:'기세',icon:'shield',start:'counterCut',guard:{kind:'parry',name:'받아치기',icon:'sword',text:'받는 피해를 줄이고 맞을 때마다 되벤다.'},
      text:'기본 공격 되받아 베기는 베고 이번 턴 반격 3을 준비한다. 방어 받아치기도 맞을 때마다 되벤다. 연타하는 적일수록 아프다.'},
  },
  guardian:{
    wall:{name:'철벽의 수호자',ability:'reservoir',icon:'shield',start:'shieldbash',guard:{kind:'hold',name:'버티기',icon:'shield',text:'받는 피해를 줄이고 보호막을 쌓는다.'},
      text:'기본 공격 방패의 울림이 보호막을 채운다. 방어 버티기로 보호막을 쌓고, 축적된 파동으로 보호막을 피해로 바꾼다.'},
    thorns:{name:'반사의 기사',ability:'thorns',icon:'leaf',start:'thornBash',guard:{kind:'thornArmor',name:'반사 갑옷',icon:'leaf',text:'받는 피해를 줄이고, 맞으면 되돌려 주는 가시 +4.'},
      text:'기본 공격 가시 방패가 가시를 3씩 쌓고(최대 25) 가시 절반만큼 더 세게 친다. 가시는 맞을 때마다 그만큼 되돌려 준다. 맞을수록 강해진다.'},
    charge:{name:'돌진하는 투사',ability:'chargeWeight',stackName:'기세',icon:'sword',start:'chargeStrike',guard:{kind:'brace',name:'맞받을 자세',icon:'shield',text:'받는 피해를 줄이고 다음 공격 +60%.'},
      text:'기본 공격 돌진은 크게 한 방. 방어 맞받을 자세는 막고 나서 다음 공격을 60% 세게 한다.'},
  },
  alchemist:{
    blast:{name:'폭약의 장인',ability:'blastSalt',icon:'fire',start:'sparkcoil',guard:{kind:'smoke',name:'연막',icon:'wind',text:'받는 피해를 줄이고 적의 다음 공격 2번을 50% 확률로 피한다.'},
      text:'불꽃 코일로 충전과 시약을 쌓고, 압력꽃 폭발로 한꺼번에 터뜨린다.'},
    venom:{name:'독안개 술사',ability:'venomGland',icon:'leaf',start:'venomDart',guard:{kind:'smokeVeil',name:'짙은 연막',icon:'wind',text:'피해를 줄이지 않는 대신 적의 다음 공격 3번을 50% 확률로 피한다.'},
      text:'독침으로 독을 쌓는다. 독은 줄지 않고 적을 약하게 한다. 연막으로 피한다.'},
    machine:{name:'태엽의 기술자',ability:'gearTrain',icon:'gear',start:'deviceCommand',guard:{kind:'deviceWall',name:'장치 방벽',icon:'gear',text:'받는 피해를 줄이고 장치마다 보호막 8.'},
      text:'장치를 늘리고, 장치 명령으로 한꺼번에 쏜다.'},
  },
  necromancer:{
  corpse:{name:'시체의 군주',ability:'corpseThrone',icon:'skull',start:'boneCharge',text:'기본 공격이 시체 돌격: 시체들이 물려받은 공격을 15% 더 세게 쓴다. 시체 셋까지. 뼈 갑주·시체 폭발·시체의 부름이 나온다.'},
  dark:{name:'어둠의 주술사',ability:'graveInk',icon:'book',start:'darkBolt',text:'기본 공격이 흑마법 화살: 직접 공격하고 저주를 쌓는다. 시체는 공격하지 않고 피해의 35%를 대신 받는다.'},
    wisp:{name:'망령의 인도자',ability:'wispChorus',icon:'skull',start:'wispCall',guard:{kind:'wispGuard',name:'망령 방패',icon:'skull',text:'받는 피해를 줄이고 망령마다 반격 3.'},text:'기본 공격 망령 부르기로 망령을 하나씩, 최대 4까지 부른다. 망령은 턴마다 스스로 공격하고 피해는 2.5배. 시체는 막기만 한다.'},
  },
};
export function skillLevel(state,id) { return SKILLS[id]?.type==='basic'?basicLevel(state,id):state.build?.actives?.[id] || state.build?.passives?.[id] || 0; }
export function basicLevel(state,id){return state.build?.basics?.[id]||1;}
export const guardFactor=state=>Math.max(.05,(legendOf(state,'guard')==='bulwark'?.1:[.3,.25,.2,.15][basicLevel(state,'guard')-1])-(state?.build?.guard==='firm'?.08:0)-(fusedGuardRank(state)!==undefined?.05*(1+(fusedGuardRank(state)>=3?1:0)):0));
// The rank of the awakened defence that matches the defence in use now (a free run can swap defences).
function fusedGuardRank(state){const f=state?.build?.fused;if(!f)return undefined;if(!isFree(state))return f['guard:'+state.build.path];const kind=guardOf(state).kind;for(const [rid,rank] of Object.entries(f)){if(!rid.startsWith('guard:'))continue;const k=rid.slice(6);const t=Object.keys(PATHS).find(t=>PATHS[t][k]);if(t&&recipeGuardKind(t,k)===kind)return rank;}return undefined;}
// Grades: picking the same skill again raises it 일반 → 고급 → 희귀 → 에픽 (Lv.1-4).
// An epic skill can be fused into one of two legendary forms (grade 5).
// 2026-12-10 (user): a skill has Lv1–3. Legendary stays as a rare last step: one per run, never the
// basic attack, offered only by a late spellbook, and worth it when it lands (LEGENDS).
export const GRADES=['Lv1','Lv2','Lv3','레전더리'];
export const EPIC=3;
export const MAX_SKILL_LEVEL=3;
export const LEGEND_FROM_STAGE=3,LEGEND_CHANCE=.35;
export const legendOf=(state,id)=>state.build?.legend?.[id]||'';
export function gradeOf(state,id){return legendOf(state,id)?4:Math.min(MAX_SKILL_LEVEL,Math.max(1,skillLevel(state,id)));}
// 2026-12-30 (핵심 루프 v2): a v2 run names levels up to Lv5.
export const gradeName=(state,id)=>legendOf(state,id)?'레전더리':isV2(state)?'Lv'+Math.max(1,skillLevel(state,id)):GRADES[gradeOf(state,id)-1];
// 2026-12-31: a v2 or growth run's skills climb past Lv4, so its levels are always said as numbers (a season's spellbook
// used to read 'undefined 마법서' at Lv5).
export const gradeWord=(state,n)=>isV2(state)||state?.growth===1||!GRADES[n-1]?'Lv'+Math.max(1,n):GRADES[n-1];
const LEGENDS={
  attack:[{key:'surge',name:'격류',text:'피해 +120%'},{key:'echo',name:'메아리',text:'명중 뒤 같은 위력으로 한 번 더'}],
  guard:[{key:'bulwark',name:'불굴',text:'보호 효과 +120%'},{key:'thorn',name:'가시',text:'쓸 때마다 반격 = 공격의 100%'}],
  heal:[{key:'spring',name:'샘',text:'회복 +120%'},{key:'ward',name:'수호',text:'회복량만큼 보호막'}],
  focus:[{key:'clarity',name:'명경',text:'다음 공격 강화 +40%p 추가'},{key:'initiative',name:'선수',text:'언제나 다음 행동 우선권'}],
};
export function legendOptions(id){return id==='focus'?LEGENDS.focus:LEGENDS[skillRole(id)];}
export function legendName(id,key){const option=legendOptions(id).find(o=>o.key===key);return option?option.name+'의 '+SKILLS[id].name:SKILLS[id].name;}
export function fusable(state){if(Object.keys(state.build?.legend||{}).length)return [];return [...Object.keys(state.build?.actives||{}),'guard'].filter(id=>skillLevel(state,id)>=EPIC&&!legendOf(state,id));}
export const fuseOfferId=id=>'fuse:'+id;
// Spellbooks between seasons: 'tome:<skill>:<grade>' teaches or raises a skill to that grade;
// 'fuse:<skill>' turns an epic skill legendary.
export function parseTome(id){const m=/^tome:([A-Za-z]+):([2-3])$/.exec(id);return m?{skill:m[1],grade:Number(m[2])}:null;}
export function tomeInfo(state,id){
  if(id.startsWith('fuse:'))return rewardInfo(state,id);
  const t=parseTome(id);const data=t&&SKILLS[t.skill];if(!data||!['active','basic'].includes(data.type))return null;
  const cap=levelCap(state,t.skill),level=skillLevel(state,t.skill),next=Math.min(cap,Math.max(level+1,t.grade));
  if(level>=cap)return null;
  return {type:'tome',skill:t.skill,grade:t.grade,level,next,title:data.name,icon:data.icon,role:skillRole(t.skill),foreign:data.talent!=='common'&&data.talent!==(state.talent||'mage')?TALENTS[data.talent].name:''};
}
export const focusBoost=state=>.2+.1*((state.build?.actives?.focus||1)-1)+(legendOf(state,'focus')==='clarity'?.4:0);
export const potionHeal=()=>34;
// Every skill belongs to one family: attack, guard or heal. Shown in rewards and details.
export const ROLE_NAMES={attack:'공격',guard:'방어',heal:'회복'};
export function skillRole(id){
  const data=SKILLS[id];if(!data)return 'attack';if(data.role)return data.role;
  if(data.heal||id==='bloom')return 'heal';
  if(!data.base&&(data.shield||data.guard)&&!data.charge)return 'guard';
  return 'attack';
}
export function passiveLevel(state,id) { const raw=state?.build?.passives?.[id] || 0;return isV2(state)&&state.growth!==1&&raw>1?Math.round(1+(raw-1)*TRAIT_SCALE):raw; }
// The level a trait's numbers use (old 1~7 scale): Lv5 on a v2 run reads as 7.
export const traitPower=(state,level)=>isV2(state)&&state?.growth!==1&&level>1?Math.round(1+(level-1)*TRAIT_SCALE):level;
export const CORE_ABILITY={mage:'resonance',spellblade:'linkArt',guardian:'counterCore',necromancer:'corpseLord',alchemist:'reagentArt'};
// A talent's own ability counts as Lv1 even on a save from before it existed.
export const coreLevel=state=>Math.max(1,passiveLevel(state,CORE_ABILITY[state?.talent]));
export function skillReadiness(state,id){
  if(id==='pairedRunes'&&!Object.keys(state.build.actives).some(key=>SKILLS[key].base>0&&SKILLS[key].kind==='magic'))return {ready:false,note:'공격 마법 필요'};
  if(id==='wispChorus'&&!state.build.actives.boneWisp)return {ready:false,note:'소환 기술 필요'};
  if(id==='blastSalt'&&!state.build.actives.detonate)return {ready:false,note:'폭발 기술 필요'};
  return {ready:true,note:''};
}
export function skillOfferId(id) { return 'skill:'+id; }
export function rewardSkill(id) { return id.startsWith('skill:')?id.split(':')[1]:null; }
export function rewardBranch(id) { return id.startsWith('skill:')?id.split(':')[2]||null:null; }
// A skill with branches is never offered plain: each branch is its own reward ('skill:<id>:<branch>'),
// drawn at random and drawn with the parent's icon so the family reads at a glance. Once one branch
// is taken, only that branch comes back (as its upgrades).
export function skillOffers(state,id){
  // 2026-12-10: no more skill branches on offer. A skill that already took one (old saves) keeps it.
  const taken=branchOf(state,id);
  if(!taken||!BRANCHES[id]||SKILLS[id]?.type!=='active')return [skillOfferId(id)];
  return (taken?[taken]:Object.keys(BRANCHES[id])).map(key=>skillOfferId(id)+':'+key);
}
export function rewardInfo(state,id) {
  if(id.startsWith('merge:'))return MERGE_HOOK.info(state,id);
  if(id.startsWith('fuse:')){const key=id.slice(5);if(!fusable(state).includes(key))return null;const options=legendOptions(key);return {type:'fusion',kind:'합성',rarity:'레전더리',icon:SKILLS[key].icon,skill:key,title:SKILLS[key].name+' 합성',options,text:'에픽 '+SKILLS[key].name+'을(를) 레전더리로 바꾼다. '+options.map(o=>o.name+': '+o.text).join(' / '),brief:''};}
  // Necromancer: raising the fallen enemy is one of the two reward cards.
  if(id.startsWith('path:')){const path=PATHS[state.talent]?.[id.slice(5)];if(state.build.path||!path)return null;const hp=PATH_HP[id.slice(5)]||0;return {type:'path',kind:'길 고르기',rarity:'희귀',icon:path.icon,title:path.name,text:path.text+(hp?` 최대 체력 ${hp>0?'+':'−'}${Math.abs(hp)}.`:'')+(state.talent==='necromancer'?' 이번에 쓰러뜨린 적도 시체로 일으킨다.':'')};}
  if(id.startsWith('guardKind:')){const k=id.slice(10),g=guardDef(k);if(!g||!isFree(state)||state.build.guardKind===k)return null;return {type:'guardKind',kind:'방어',rarity:'일반',icon:g.icon,guard:k,title:g.name,text:g.text,brief:g.text};}
  if(id.startsWith('guardForm:')){const key=id.slice(10);if(!guardChoices(state).includes(key))return null;const g=GUARD_STANCES[key];return {type:'guardForm',kind:'방어 자세',rarity:'고급',icon:g.icon,guard:key,title:g.name,text:g.text,brief:g.text};}
  if(id==='corpse:raise'){if(state.talent!=='necromancer'||!state.reward?.corpse)return null;const full=(state.minions||[]).length>=corpseLimit(state);return {type:'corpse',kind:'시체',rarity:'일반',icon:'skull',title:'시체 일으키기',text:full?'가장 약한 시체를 보내고 새로 일으킨다':'쓰러뜨린 적을 시체로 일으킨다 · '+((state.minions||[]).length+1)+'/2'};}
  if(id.startsWith('shard:')){
    const ability=shardAbility(id);
    if(!ability){const shard=BATTLE_SHARDS[id.slice(6)];if(!shard||(state.shards||[]).includes(id.slice(6)))return null;return {...shard,type:'shard',kind:'시간의 조각',rarity:'희귀',text:shard.text,brief:shard.text};}
    const data=SKILLS[ability],item=Object.values(EQUIPMENT).find(e=>e.passive===ability&&!e.retired);if(!data||!item||(data.talent!=='common'&&data.talent!==state.talent))return null;
    const level=state.build.passives[ability]||0,next=Math.min(data.maxLevel,level+SHARD_LEVELS);if(level>=data.maxLevel)return null;
    const e=item.effect,bonus=e.power?'공격 +'+e.power:e.crit?'치명 +'+e.crit+'%':e.evade?'회피 +'+e.evade+'%':'체력 +'+e.maxHp;
    const line=(level?passiveBrief(ability,traitPower(state,level))+' → ':'새 특성 · ')+passiveBrief(ability,traitPower(state,next));
    return {type:'shard',kind:'시간의 조각',rarity:'희귀',icon:data.icon,skill:ability,level,next,title:data.name+' +'+(next-level)+'Lv',text:line,brief:line};
  }
  if(EQUIPMENT[id]){const item=EQUIPMENT[id],level=state.build.passives[item.passive]||0;if(item.retired||SKILLS[item.passive]?.retired||(item.talent!==state.talent&&item.talent!=='common')||level>=levelCap(state,item.passive))return null;
    // An ability card: what it makes stronger, before → after.
    const g=state.reward&&state.reward.kind!=='shop'&&[1,2,3].includes(state.reward.grades?.[id])?state.reward.grades[id]:1,next=Math.min(levelCap(state,item.passive),level+g);
    const line=(level?passiveBrief(item.passive,traitPower(state,level))+' → ':'새 특성 · ')+passiveBrief(item.passive,traitPower(state,next));
    return {...item,title:SKILLS[item.passive].name,type:'equipment',kind:'특성',rarity:'고급',skill:item.passive,level,next,grade:g,text:line,brief:line};}
  if(REWARDS[id])return {...REWARDS[id],type:'stat',rarity:'일반'};
  const key=rewardSkill(id);let data=SKILLS[key];if(!data)return null;
  const level=skillLevel(state,key),branchKey=rewardBranch(id),form=branchKey&&BRANCHES[key]?.[branchKey];
  if(branchKey&&(!form||(branchOf(state,key)&&branchOf(state,key)!==branchKey)))return null;
  if(id.split(':').length>3)return null;
  if(form)return {...data,branch:branchKey,family:data.name,title:form.name,role:skillRole(key),foreign:data.talent!=='common'&&data.talent!==(state.talent||'mage')?TALENTS[data.talent].name:'',kind:'갈래',text:form.text+' · '+skillSummary(state,key,level+1)+' · Lv.'+(level?level+' → '+(level+1):'1'),brief:form.text+' · '+data.name+' 계열',skill:key,level};
  if(key==='guard')data={...data,name:guardOf(state).name,icon:guardOf(state).icon};
  // 2026-12-30 (핵심 루프 v2 3단계): a graded skill card shows where it takes the skill (Lv.2 → 4 for a 레어).
  const grade=state.basicPick===1&&data.type!=='basic'&&state.reward&&state.reward.kind!=='shop'&&[1,2,3].includes(state.reward.grades?.[id])?state.reward.grades[id]:1,cap=levelCap(state,key),next=Math.min(cap,level+grade);
  if(state.basicPick===1&&level>=cap)return null;
  return {...data,grade,next,title:data.name,role:skillRole(key),foreign:data.talent!=='common'&&data.talent!==(state.talent||'mage')?TALENTS[data.talent].name:'',kind:data.type==='passive'?(data.stat?'공용 특성':data.core?'고유 특성':(TALENTS[data.talent]?.name||'')+' 특성'):data.type==='basic'?'기본 기술':'액티브',text:skillSummary(state,key,next)+' · Lv.'+(level?level+' → '+next:String(next)),brief:data.type==='passive'?passiveBrief(key,traitPower(state,next)):skillSummary(state,key,level+1).split(' · ').slice(0,3).join(' · '),skill:key,level};
}
export function skillSummary(state,id,rank=skillLevel(state,id)||1){
  const data=SKILLS[id];if(data.type==='passive')return data.description;
  if(data.type==='basic'){
    return '받는 피해 −'+(70+5*(rank-1))+'% · '+guardOf(state).text.replace(/^받는 피해를 줄이고 /,'');
  }
  if(id==='focus')return '다음 공격 +'+(20+10*(rank-1))+'% · 계절당 '+((SKILL_USES.focus)+rank-1)+'회';
  const parts=[],hits=data.hits||1;
  if(data.base>0){const damage=Math.round((data.base*hits+state.player.power+(state.player.fireball-1)*3)*(1+(rank-1)*.2)/hits);parts.push('기본 피해 '+damage+(hits>1?' × '+hits:''));}
  if(data.heal||id==='bloom')parts.push('회복 '+(id==='bloom'?25+Math.floor(state.player.power/2)+(rank-1)*5:data.heal+(rank-1)*5+Math.floor(state.player.power/4)));
  if(data.shield||id==='frost'){const shield=id==='frost'?16+(rank-1)*4:data.shield+(rank-1)*3;parts.push('보호막 '+Math.round(shield*(1+.25*passiveLevel(state,'reservoir'))));}
  parts.push(id===talentOf(state).start||!sandCost(id)?'모래 없이 사용':('모래 '+sandCost(id)));if(data.quick)parts.push('즉시 · 턴 소모 없음');if(data.cooldown)parts.push('대기 '+data.cooldown+'턴');parts.push(data.description);return parts.join(' · ');
}
// 2026-12-15 (user: "특정 선택의 연관성 알고리즘을 촘촘히"): a payoff only turns up after the pick
// that feeds it. Each entry lists what opens it: any owned skill/ability, or 'raised' (a corpse
// raised this run). Path starts are always owned, and a path's own ability stays open (except
// 시체 방패, which waits for a raised corpse, user 2026-12-15).
export const UNLOCKS={
  comet:['ashBrand','splitSpark'],
  arcaneCollapse:['arcaneVolley','manaWard'],
  iceShatter:['blizzard','iceCage'],
  finishCut:['flurry','bladeStorm'],
  runeBurst:['runeEdge','runeSlash'],
  counterRush:['riposte','edgeGuard'],
  shieldCrash:['bulwark','returnStrike'],
  thornBurst:['bastion','thornGrow'],
  rampage:['warCry','heavyBlow'],
  corpseThrone:['raised'],corpseBlast:['raised'],boneArmor:['raised'],graveCall:['raised'],
  wither:['darkBolt','rot'],bloodPact:['wither','rot'],drainThread:['wither','rot','bloodPact'],
  wispBurst:['boneWisp','wispVolley'],
  detonate:['chargeVial','arcFlash'],
  venomBurst:['toxicMist','emberVial'],
  fullSalvo:['deployTurret','overclock'],
};
const owns=(state,id)=>id==='raised'?Boolean(state.flags?.raised||state.minions?.length):Boolean(state.build?.actives?.[id]||state.build?.passives?.[id]||state.build?.basics?.[id]||talentOf(state)?.start===id);
export const isUnlocked=(state,id)=>!UNLOCKS[id]||owns(state,id)||UNLOCKS[id].some(k=>owns(state,k));
// What picking this card would open next (shown on long-press).
export const opensFrom=(state,id)=>Object.entries(UNLOCKS).filter(([k,need])=>need.includes(id)&&!isUnlocked(state,k)&&SKILLS[k]&&(SKILLS[k].talent===state.talent)&&(!SKILLS[k].route||hasLine(state,SKILLS[k].route)||SKILLS[k].route===state.build?.path)).map(([k])=>k);
export function skillPool(state,type) {
  return Object.entries(SKILLS).filter(([id,data])=>data.type===type&&!data.retired&&isUnlocked(state,id)&&(isFree(state)?((!PATH_STARTS.has(id)&&!isTalentStart(id))||id===talentOf(state).start):((PATH_STARTS.has(id)||((!data.necroPath||hasLine(state,data.necroPath))&&(!data.route||hasLine(state,data.route))))&&(!isTalentStart(id)||id===talentOf(state).start)))&&(data.talent==='common'||data.talent===(state.talent||'mage')||(isFree(state)&&id===talentOf(state).start))&&(type!=='active'||skillLevel(state,id)||Object.keys(state.build.actives).length<ACTIVE_LIMIT)&&(!data.book||state.player.books.includes(data.book))&&(type!=='passive'||skillLevel(state,id)||Object.keys(state.build.passives).length<PASSIVE_LIMIT)&&skillLevel(state,id)<levelCap(state,id)).map(([id])=>id);
}

export function passiveBrief(id,level=1){
 // One short line, one number: what this ability makes stronger at this level.
 const notes={
  resonance:`세 번째 마법 +${140+20*(level-1)}%`,embers:`화상 +${level}`,echoRune:`충전 효과 +${level}`,frostHeart:`빙결 피해 +${10*level}%`,
  might:`공격 +${2*level}`,vitality:`최대 체력 +${15*level}`,ironhide:`방어 +${2*level}`,precision:`치명 +${5*level}%`,evasion:`회피 +${4*level}%`,renewal:`턴마다 회복 ${level}`,
  linkArt:`검↔마법 교대 피해 +${40+10*(level-1)}%`,counterCore:`막으면 반격 ${6+2*(level-1)}`,corpseLord:`시체 공격 +${10*(level-1)}%`,reagentArt:`두 시약 폭발 +${120+10*(level-1)}%`,
  edgeDrive:`검기 하나당 +${level}`,mirrorEdge:`반격 +${4*level}`,pairedRunes:`룬 하나당 +${level}`,swordSense:`검술 피해 +${10*level}%`,
  denseArmor:`받는 피해 −${Math.ceil(level/2)}`,reservoir:`보호막 +${15*level}%`,thorns:`가시 +${3*level}`,chargeWeight:`기세 하나당 +${level}`,
  graveInk:`저주 +${level}`,siphonSeal:`저주 흡수 ${15*level}%`,corpseThrone:`시체 공격 +${8*level}%`,wispChorus:`망령 피해 +${2*level}`,
  gearTrain:`장치 피해 +${3*level}`,blastSalt:`충전당 폭발 +${4*level}`,venomGland:`독 피해 +${20*level}%`,capacitor:`최대 충전 +${level}`,
  focusLens:`방어 후 첫 공격 +${35*level}%`,deathPulse:`저주·시체 피해 +${10*level}%`,refinedMix:`기술·독 피해 +${8*level}%`,runeLeech:`흡수 ${4*level}%`,recovery:`전투 후 회복 ${2*level}%`,
 };
 return notes[id]||SKILLS[id].description;
}
// Rotation 시안: every other skill waits at least one turn (see ROTATION).
for(const [id,d] of Object.entries(SKILLS))if(d.type==='active'&&rotates(d.talent)&&!isTalentStart(id))d.cooldown=rotationCooldown(d);
