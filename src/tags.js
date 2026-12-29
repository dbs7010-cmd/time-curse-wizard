// 2026-12-30 (엉성이님 핵심 루프 v2 2단계): synergy tags. Every skill, derived basic attack and trait carries one or two
// tags; owning two of a tag switches on its first bonus, four its second (설계 3절). A talent's core trait counts as
// half a tag for each of its three path tags. The guard and combo buttons carry none.
import { SKILLS, PATHS, CORE_ABILITY, TAG_HOOKS, attackLine } from './skills.js';

export const TAGS={
  burn:{name:'화상',one:'화상 최대 +3 · 화상 기술 +15%',two:'화상이 걸릴 때마다 +1 · 화상 기술 +35%'},
  charge:{name:'충전',one:'전투 시작 충전 +1 · 충전 기술 +15%',two:'전투 시작 충전 +2 · 충전 기술 +35%'},
  frost:{name:'빙결',one:'빙결 기술 +15%',two:'냉기가 쌓일 때마다 +1 · 빙결 기술 +35%'},
  edge:{name:'검기',one:'전투 시작 검기 +1 · 검기 기술 +15%',two:'전투 시작 검기 +2 · 검기 기술 +35%'},
  rune:{name:'룬',one:'전투 시작 룬 +1 · 룬 기술 +15%',two:'전투 시작 룬 +2 · 룬 기술 +35%'},
  counter:{name:'되받기',one:'되받기 기술 +15%',two:'되받기 기술 +35%'},
  shield:{name:'보호막',one:'전투 시작 보호막 +10 · 보호막 기술 +15%',two:'전투 시작 보호막 +20 · 보호막 기술 +35%'},
  thorns:{name:'가시',one:'가시 기술 +15%',two:'가시 기술 +35%'},
  momentum:{name:'기세',one:'전투 시작 기세 +1 · 기세 기술 +15%',two:'전투 시작 기세 +2 · 기세 기술 +35%'},
  corpse:{name:'시체',one:'시체 기술 +15%',two:'시체 최대 +1 · 시체 기술 +35%'},
  curse:{name:'저주',one:'전투 시작 저주 +2 · 저주 기술 +15%',two:'전투 시작 저주 +4 · 저주 기술 +35%'},
  wisp:{name:'망령',one:'망령 기술 +15%',two:'망령 기술 +35%'},
  blast:{name:'폭발',one:'시약 최대 +1 · 폭발 기술 +15%',two:'시약 최대 +2 · 폭발 기술 +35%'},
  venom:{name:'독',one:'독 기술 +15%',two:'독 기술 +35%'},
  device:{name:'장치',one:'장치 피해 +20% · 장치 기술 +15%',two:'장치 피해 +40% · 장치 기술 +35%'},
  heal:{name:'회복',one:'회복 +20%',two:'회복 +40%'},
  evade:{name:'회피',one:'회피 +5%',two:'회피 +10%'},
  crit:{name:'치명',one:'치명 +5%',two:'치명 +10%'},
  power:{name:'공격',one:'피해 +8%',two:'피해 +16%'},
};
export const PATH_TAG={fire:'burn',arcane:'charge',frost:'frost',blade:'edge',link:'rune',counter:'counter',wall:'shield',thorns:'thorns',charge:'momentum',corpse:'corpse',dark:'curse',wisp:'wisp',blast:'blast',venom:'venom',machine:'device'};
// Nine path skills carry a second tag so builds can lean across paths (설계 3-2).
const EXTRA={splitSpark:'charge',iceCage:'charge',runeSlash:'edge',edgeGuard:'rune',thornGrow:'shield',warCry:'thorns',wither:'corpse',wispBurst:'curse',emberVial:'blast'};
// 2026-12-30 (엉성이님: 전체를 보고 조합을 맞춰): a shared basic attack (one any talent can be offered) carries a second,
// common tag, so it meshes with the common cards every talent can collect; and every talent has a second 치명 card, so
// 치명 is never a tag of one.
const SHARED_TAG={fireball:'power',iceLance:'crit',venomDart:'crit',darkBolt:'heal',chargeStrike:'power',shieldbash:'heal'};
const CRIT_TAG={iceShatter:'crit',finishCut:'crit',heavyBlow:'crit',corpseBlast:'crit',arcFlash:'crit'};
const COMMON={mend:['heal'],wardWeave:['heal'],gale:['evade'],vitality:['power'],ironhide:['heal'],renewal:['heal'],evasion:['evade'],precision:['crit'],might:['power'],drainThread:['curse','heal']};
const CORES=new Set(Object.values(CORE_ABILITY));
const START_PATH={},ABILITY_PATH={};
for(const paths of Object.values(PATHS))for(const [k,p] of Object.entries(paths)){START_PATH[p.start]=k;if(p.ability)ABILITY_PATH[p.ability]=k;}

export function tagsOf(id){
  if(COMMON[id])return COMMON[id];
  const d=SKILLS[id];if(!d||d.type==='combo'||d.type==='basic')return [];
  const path=d.route||START_PATH[id]||ABILITY_PATH[id];const out=[];
  if(path&&PATH_TAG[path])out.push(PATH_TAG[path]);
  if(EXTRA[id])out.push(EXTRA[id]);
  if(SHARED_TAG[id])out.push(SHARED_TAG[id]);
  if(CRIT_TAG[id])out.push(CRIT_TAG[id]);
  return out;
}
const coreTags=(state,id)=>CORES.has(id)?Object.keys(PATHS[state.talent]||{}).map(k=>PATH_TAG[k]):[];
export function tagCounts(state){
  const n={},add=(t,v)=>{n[t]=(n[t]||0)+v;};
  for(const id of Object.keys(state.build?.actives||{}))for(const t of tagsOf(id))add(t,1);
  for(const id of Object.keys(state.build?.passives||{})){for(const t of tagsOf(id))add(t,1);for(const t of coreTags(state,id))add(t,.5);}
  return n;
}
export const TAG_STEPS=[2,4];
export function tagTier(state,tag){const c=tagCounts(state)[tag]||0;return c>=TAG_STEPS[1]?2:c>=TAG_STEPS[0]?1:0;}
export const tagPower=(state,id)=>{let best=1;for(const t of tagsOf(id)){if(['heal','evade','crit','power'].includes(t))continue;const tier=tagTier(state,t);best=Math.max(best,tier===2?1.35:tier===1?1.15:1);}return best*(1+.08*tagTier(state,'power'));};
export const tagHeal=state=>1+.2*tagTier(state,'heal');
export const tagEvade=state=>.05*tagTier(state,'evade');
export const tagCrit=state=>.05*tagTier(state,'crit');
export const tagDevice=state=>1+.2*tagTier(state,'device');
export const tagCorpse=state=>tagTier(state,'corpse')>=2?1:0;
TAG_HOOKS.corpse=tagCorpse;
export const tagReagent=state=>tagTier(state,'blast');
// What the bonuses set up when a battle begins.
export function applyTagStart(state){
  const b=state.battle;if(!b)return;const t=k=>tagTier(state,k);
  if(t('burn'))b.burnCap=(b.burnCap||10)+3;if(t('burn')>=2)b.burnPlus=1;
  if(t('frost')>=2)b.chillPlus=1;
  if(t('charge'))b.casts=(b.casts||0)+t('charge');
  if(t('shield'))b.shield=(b.shield||0)+10*t('shield');
  if(t('curse'))b.curse=Math.min(10,(b.curse||0)+2*t('curse'));
  const stackTag=PATH_TAG[attackLine(state)];if(['edge','rune','momentum'].includes(stackTag)&&t(stackTag))b.stack=Math.min(10,(b.stack||0)+t(stackTag));
}
// For cards and the info panel: '화상 2/4'.
export function tagChips(state){return Object.entries(tagCounts(state)).filter(([,c])=>c>=1).sort((a,b)=>b[1]-a[1]).map(([t,c])=>({tag:t,name:TAGS[t].name,count:Math.floor(c),tier:tagTier(state,t),label:TAGS[t].name+' '+Math.floor(c)+'/'+(c>=TAG_STEPS[0]?TAG_STEPS[1]:TAG_STEPS[0])}));}
