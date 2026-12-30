// 2026-12-30 (엉성이님 핵심 루프 v2 4·5단계): fusion at max level, then enhancement (+1~+3).
// Recipes (설계 2절): 15 basic-attack awakenings, 45 legendary path skills, 15 defence awakenings, 3 common fusions.
// A fused skill keeps its slot and its ingredients; it hits harder (FUSE_POWER) and gains its effect. Each enhancement
// adds 10% and the third one doubles the effect. Effects are built from a few families so every one runs on the
// real engine: more (an extra hit at a share of the blow), mult, burn, chill, curse, toxin, shield, stack, stun,
// summons, charges, volley, corpseAll, curseHit, shieldHit, heal, ward, guardStep.
import { COMBOS, pairReady } from './combos.js';
import { SKILLS, PATHS, CORE_ABILITY, talentOf, skillLevel, levelCap, isV2, MERGE_HOOK, isFree, isDerived, guardOf, recipeGuardKind, SHARED_AWAKEN, SHARED_GUARD_TRAIT } from './skills.js';

export const FUSE_POWER=1.3,ENHANCE_STEP=.1,ENHANCE_MAX=3;
const A=(path,name,text,fx)=>({kind:'awaken',path,name,text,fx});
// Basic-attack awakenings, one per path.
const AWAKEN={
  fire:A('fire','태양 불씨','명중마다 화상 +4',[{burn:4}]),
  arcane:A('arcane','별빛 관통','한 번 더 발사 (위력 60%)',[{more:.6}]),
  frost:A('frost','빙하 창','냉기 +2',[{chill:2}]),
  blade:A('blade','천결 베기','한 번 더 벰 (위력 100%)',[{more:1}]),
  link:A('link','룬광 검','룬 +2',[{stack:2}]),
  counter:A('counter','반격의 일섬','피해 +50%',[{mult:1.5}]),
  wall:A('wall','성벽 울림','보호막의 40%만큼 추가 피해',[{shieldHit:.4}]),
  thorns:A('thorns','가시 요새','보호막 +6, 피해 +20%',[{shield:6},{mult:1.2}]),
  charge:A('charge','천둥 돌진','전투마다 한 번 적을 기절',[{stun:1}]),
  corpse:A('corpse','망자의 행진','시체 전원이 함께 공격',[{corpseAll:1}]),
  dark:A('dark','저주의 창','저주 +2, 저주만큼 추가 피해',[{curse:2},{curseHit:1}]),
  wisp:A('wisp','망령 합창','망령 +2',[{summons:2}]),
  blast:A('blast','연쇄 코일','시약 +1',[{charges:1}]),
  venom:A('venom','맹독 침','독 +4',[{toxin:4}]),
  machine:A('machine','태엽 군단 명령','장치가 한 번 더 발사',[{volley:1}]),
};
const L=(name,text,fx)=>({kind:'legend',name,text,fx});
// Legendary forms of the path skills (the path starts are covered by the awakenings).
const LEGEND={
  comet:L('유성우','3번 나눠 떨어지고 화상 +3',[{more:.5},{burn:3}]),
  splitSpark:L('불씨 폭풍','화상 +2, 피해 +50%',[{burn:2},{mult:1.5}]),
  ashBrand:L('재의 각인','화상 +5',[{burn:5}]),
  arcaneVolley:L('마력 폭주','두 번 더 발사 (위력 50%)',[{more:.5},{more:.5}]),
  manaWard:L('반사 장막','보호막 +60%',[{ward:1.6}]),
  arcaneCollapse:L('공허 붕괴','피해 +60%',[{mult:1.6}]),
  blizzard:L('영구 동토','냉기 +2',[{chill:2}]),
  iceCage:L('수정 감옥','피해 +40%, 냉기 +1',[{mult:1.4},{chill:1}]),
  iceShatter:L('빙하 붕괴','한 번 더 (위력 80%)',[{more:.8}]),
  flurry:L('질풍 연격','두 번 더 벰 (위력 40%)',[{more:.4},{more:.4}]),
  bladeStorm:L('폭풍 칼날','검기 +2',[{stack:2}]),
  finishCut:L('마무리 일격','피해 +80%',[{mult:1.8}]),
  runeEdge:L('룬 각광','룬 +1, 보호막 +6',[{stack:1},{shield:6}]),
  runeSlash:L('이중 룬 베기','한 번 더 벰 (위력 100%)',[{more:1}]),
  runeBurst:L('대해방','피해 +60%',[{mult:1.6}]),
  riposte:L('거울 자세','보호막 +10',[{shield:10}]),
  edgeGuard:L('철벽 칼막이','보호막 +12',[{shield:12}]),
  counterRush:L('천배 되갚기','피해 +60%',[{mult:1.6}]),
  bulwark:L('고목 성벽','보호막 +100%',[{ward:2}]),
  returnStrike:L('해일 파동','피해 +50%',[{mult:1.5}]),
  shieldCrash:L('성벽 붕괴','보호막의 50%만큼 추가 피해',[{shieldHit:.5}]),
  bastion:L('불굴의 선','보호막 +80%',[{ward:1.8}]),
  thornGrow:L('가시 숲','보호막 +60%',[{ward:1.6}]),
  thornBurst:L('가시 폭풍','한 번 더 (위력 70%)',[{more:.7}]),
  warCry:L('전장의 함성','기세 +3',[{stack:3}]),
  heavyBlow:L('대지 가르기','전투마다 한 번 적을 기절',[{stun:1}]),
  rampage:L('천둥 대돌격','피해 +60%',[{mult:1.6}]),
  boneArmor:L('망자의 갑주','보호막 +80%',[{ward:1.8}]),
  corpseBlast:L('연쇄 시체 폭발','시체 전원이 함께 공격',[{corpseAll:1}]),
  graveCall:L('무덤의 부름','피해 +50%',[{mult:1.5}]),
  wither:L('썩은 매듭','저주 +3',[{curse:3}]),
  bloodPact:L('피의 서약','저주만큼 추가 피해',[{curseHit:1}]),
  rot:L('죽음의 숨','저주 +2, 피해 +30%',[{curse:2},{mult:1.3}]),
  boneWisp:L('망령 무리','망령 +1',[{summons:1}]),
  wispVolley:L('망령 폭주','피해 +60%',[{mult:1.6}]),
  wispBurst:L('망령 대폭발','망령 +2',[{summons:2}]),
  detonate:L('연쇄 폭발','시약 +2',[{charges:2}]),
  chargeVial:L('고압 약병','피해 +60%',[{mult:1.6}]),
  arcFlash:L('눈먼 섬광','전투마다 한 번 적을 기절',[{stun:1}]),
  toxicMist:L('짙은 독 안개','독 +3',[{toxin:3}]),
  emberVial:L('유황 약병','독 +2, 화상 +2',[{toxin:2},{burn:2}]),
  venomBurst:L('맹독 폭발','피해 +50%',[{mult:1.5}]),
  deployTurret:L('황동 새 떼','장치가 한 번 더 발사',[{volley:1}]),
  overclock:L('과부하','장치가 한 번 더 발사',[{volley:1}]),
  fullSalvo:L('총공격','피해 +50%',[{mult:1.5}]),
};
const COMMON={
  mend:{kind:'common',partner:'renewal',name:'생명의 샘',text:'회복 +80%',fx:[{heal:1.8}]},
  wardWeave:{kind:'common',partner:'ironhide',name:'수호문',text:'보호막 +60%',fx:[{ward:1.6}]},
  gale:{kind:'common',partner:'evasion',name:'질풍',text:'피해 +60%',fx:[{mult:1.6}]},
};
const ROUTE_OF={};for(const [id,d] of Object.entries(SKILLS))if(d.route&&!d.retired)ROUTE_OF[id]=d.route;
const PATH_OF_START={};for(const [t,paths] of Object.entries(PATHS))for(const [k,p] of Object.entries(paths))PATH_OF_START[p.start]={talent:t,path:k};
const ABILITY={};for(const paths of Object.values(PATHS))for(const [k,p] of Object.entries(paths))ABILITY[k]=p.ability;

// Every recipe, with its id: awaken:<path>, legend:<skill>, guard:<path>, common:<skill>.
export const RECIPES={};
for(const [path,r] of Object.entries(AWAKEN)){const talent=Object.keys(PATHS).find(t=>PATHS[t][path]);RECIPES['awaken:'+path]={...r,id:'awaken:'+path,talent,skill:PATHS[talent][path].start,trait:ABILITY[path]};}
for(const [skill,r] of Object.entries(LEGEND))RECIPES['legend:'+skill]={...r,id:'legend:'+skill,talent:SKILLS[skill].talent,skill,path:ROUTE_OF[skill],trait:ABILITY[ROUTE_OF[skill]]};
for(const [talent,paths] of Object.entries(PATHS))for(const k of Object.keys(paths))RECIPES['guard:'+k]={kind:'guard',id:'guard:'+k,talent,path:k,skill:'guard',trait:CORE_ABILITY[talent],name:'각성 방어',text:'막는 비율 한 단계 더',fx:[{guardStep:1}]};
for(const [id,c] of Object.entries(COMBOS))RECIPES['pair:'+id]={kind:'pair',id:'pair:'+id,combo:id,talent:c.talent,skill:null,trait:c.a,partner:c.b,name:c.name,text:c.text,fx:[]};
for(const [skill,r] of Object.entries(COMMON))RECIPES['common:'+skill]={...r,id:'common:'+skill,talent:'common',skill,trait:r.partner};

export const fusedRank=(state,rid)=>state?.build?.fused?.[rid];
export const isFused=(state,rid)=>fusedRank(state,rid)!==undefined;
// The recipe that a skill of this run has fused into, if any.
export function fusedOf(state,id){
  const f=state?.build?.fused;if(!f)return null;
  for(const rid of Object.keys(f)){const r=RECIPES[rid];if(!r)continue;if(r.kind==='guard'?id==='guard':r.skill===id)return r;}
  return null;
}
export const fusedName=(state,id)=>fusedOf(state,id)?.kind==='guard'?'각성 · '+(state.guardName||''):fusedOf(state,id)?.name||'';
const lv=(state,id)=>skillLevel(state,id);
// Whether a recipe's conditions hold now (설계 2절).
export function recipeReady(state,rid){
  const r=RECIPES[rid];if(!r||!isV2(state)||isFused(state,rid))return false;
  // 2026-12-30 (민건님 17:52): a growth run fuses only two related traits at Lv7 (combos.js); a v2 run never fuses pairs.
  if(state.growth===1)return r.kind==='pair'&&pairReady(state,r.combo);
  if(r.kind==='pair')return false;
  // 2026-12-30 (엉성이님 06:53): a free run can hold another talent's shared basic attack or defence; it awakens with a
  // shared trait. Defences awaken by the kind in use, whatever line it came from.
  const free=isFree(state),own=r.talent===state.talent;
  if(r.talent!=='common'&&!own&&!(free&&(r.kind==='awaken'&&r.skill===talentOf(state).start||r.kind==='guard')))return false;
  if(r.kind==='awaken')return (free?isDerived(state):state.build?.path===r.path)&&talentOf(state).start===r.skill&&lv(state,r.skill)>=levelCap(state,r.skill)&&lv(state,own?r.trait:SHARED_AWAKEN[r.skill])>=5;
  if(r.kind==='legend'){if(!state.build?.actives?.[r.skill]||lv(state,r.skill)<levelCap(state,r.skill)||lv(state,r.trait)<3)return false;
    return Object.keys(state.build.actives).some(id=>id!==r.skill&&ROUTE_OF[id]===r.path);}
  if(r.kind==='guard'){if(free){const kind=guardOf(state).kind;if(recipeGuardKind(r.talent,r.path)!==kind)return false;const first=Object.values(RECIPES).find(x=>x.kind==='guard'&&recipeGuardKind(x.talent,x.path)===kind&&(x.talent===state.talent||!Object.values(RECIPES).some(y=>y.kind==='guard'&&y.talent===state.talent&&recipeGuardKind(y.talent,y.path)===kind)));if(first!==r)return false;if(Object.keys(state.build.fused||{}).some(rid=>rid.startsWith('guard:')&&RECIPES[rid]&&recipeGuardKind(RECIPES[rid].talent,RECIPES[rid].path)===kind))return false;return lv(state,'guard')>=levelCap(state,'guard')&&lv(state,own?r.trait:SHARED_GUARD_TRAIT)>=5;}
    return state.build?.path===r.path&&lv(state,'guard')>=levelCap(state,'guard')&&lv(state,r.trait)>=5;}
  if(r.kind==='common')return lv(state,r.skill)>=levelCap(state,r.skill)&&lv(state,r.trait)>=5;
  return false;
}
export const readyRecipes=state=>Object.keys(RECIPES).filter(rid=>recipeReady(state,rid));
export const enhanceable=state=>Object.entries(state?.build?.fused||{}).filter(([rid,rank])=>RECIPES[rid]&&RECIPES[rid].kind!=='pair'&&rank<ENHANCE_MAX).map(([rid])=>rid);
export function fuse(state,rid,grade=1){
  if(isFused(state,rid)){const rank=state.build.fused[rid];if(rank>=ENHANCE_MAX)throw new Error('이미 최대 강화');state.build.fused[rid]=Math.min(ENHANCE_MAX,rank+grade);return 'enhance';}
  if(!recipeReady(state,rid))throw new Error('합성 조건 안 맞음');
  state.build.fused={...(state.build.fused||{}),[rid]:0};return 'fuse';
}
// A fused skill's damage multiplier.
export function fusionPower(state,id){const r=fusedOf(state,id);if(!r||r.kind==='guard')return 1;return FUSE_POWER*(1+ENHANCE_STEP*(fusedRank(state,r.id)||0))*r.fx.filter(f=>f.mult).reduce((a,f)=>a*f.mult,1);}
const twice=(state,r)=>(fusedRank(state,r.id)||0)>=ENHANCE_MAX?2:1;
export const fusionHeal=(state,id)=>{const r=fusedOf(state,id);const f=r?.fx.find(x=>x.heal);return f?1+(f.heal-1)*twice(state,r):1;};
export const fusionWard=(state,id)=>{const r=fusedOf(state,id);const f=r?.fx.find(x=>x.ward);return f?1+(f.ward-1)*twice(state,r):1;};
// After a fused skill resolves: its effect on the real fight. Returns the extra damage and whether the enemy is stunned.
export function applyFusion(state,id,{base=0,boost=1,hurtEnemy,lines,gainShield,addBurn,addChill,addStack,corpseStrike,deviceVolley,chargeLimit}){
  const r=fusedOf(state,id);const out={total:0,skip:false};if(!r||r.kind==='guard')return out;const b=state.battle;if(!b)return out;const k=twice(state,r);let total=0;
  for(const f of r.fx){if(b.hp<=0)break;
    if(f.more)total+=hurtEnemy(Math.max(1,Math.round(base*boost*f.more)),id,false,{label:r.name});
    if(f.burn)addBurn(b,f.burn*k);
    if(f.chill)addChill(state,f.chill*k,lines);
    if(f.curse)b.curse=Math.min(14,(b.curse||0)+f.curse*k);
    if(f.toxin)b.toxin=Math.min(20,(b.toxin||0)+f.toxin*k);
    if(f.shield)gainShield(state,f.shield*k);
    if(f.stack)addStack(state,f.stack*k,lines);
    if(f.summons)b.summons=Math.min(3,(b.summons||0)+f.summons*k);
    if(f.charges)b.charges=Math.min(chargeLimit(state),(b.charges||0)+f.charges*k);
    if(f.stun&&!b.fuseStun){b.fuseStun=1;out.skip=true;lines.push(r.name+' · 적이 기절했다.');}
    if(f.curseHit&&b.curse>0)total+=hurtEnemy(Math.round(b.curse*k),'curse',false,{label:r.name});
    if(f.shieldHit&&b.shield>0)total+=hurtEnemy(Math.max(1,Math.round(b.shield*f.shieldHit*k)),id,false,{label:r.name});
    if(f.volley&&b.devices>0)for(let n=0;n<k;n++){const v=deviceVolley(state);if(v.amount>0)total+=hurtEnemy(v.amount,'device',false,{label:r.name});}
    if(f.corpseAll&&state.minions?.length)for(const m of state.minions){if(b.hp<=0)break;total+=corpseStrike(state,m,{hurtEnemy,lines});}
  }
  out.total=total;return out;
}
export const recipeCount=()=>({awaken:Object.keys(AWAKEN).length,legend:Object.keys(LEGEND).length,guard:Object.keys(RECIPES).filter(k=>k.startsWith('guard:')).length,common:Object.keys(COMMON).length});

// The reward card for a fusion or an enhancement (skills.js asks through MERGE_HOOK to avoid an import cycle).
export function mergeInfo(state,id){
  const rid=id.slice(6),r=RECIPES[rid];if(!r)return null;
  const rank=fusedRank(state,rid),fused=rank!==undefined;
  if(r.kind==='pair'){if(fused||!recipeReady(state,rid))return null;const a=SKILLS[r.trait],b=SKILLS[r.partner];
    return {type:'merge',kind:'합성',pair:true,rarity:'레전더리',icon:a?.icon||'star',artSkill:r.trait,recipe:rid,rank:0,title:r.name,text:r.text,short:COMBOS[r.combo]?.short||r.text,brief:a.name+' + '+b.name,from:a.name,trait:b.name};}
  if(fused?rank>=ENHANCE_MAX:!recipeReady(state,rid))return null;
  const from=r.kind==='guard'?'방어':(SKILLS[r.skill]?.name||''),trait=SKILLS[r.trait]?.name||'';
  const g=fused?Math.min(ENHANCE_MAX-rank,[1,2,3].includes(state.reward?.grades?.[id])?state.reward.grades[id]:1):0,to=(rank||0)+g;
  return {type:'merge',kind:fused?'강화':'합성',rarity:'레전더리',icon:SKILLS[r.skill]?.icon||'star',artSkill:r.skill,recipe:rid,rank:rank||0,
    title:r.name+(fused?' +'+to:''),text:fused?'위력 +'+(10*to)+'%'+(to>=ENHANCE_MAX?', 효과 2배':''):r.text,
    brief:fused?'+'+rank+' → +'+to:from+' + '+trait,from,trait};
}
MERGE_HOOK.info=mergeInfo;
// The card a v2 battle reward shows for fusion: a ready recipe first, else (sometimes) an enhancement.
export function mergeCard(state,rng){
  if(!isV2(state))return null;const ready=readyRecipes(state);if(ready.length)return 'merge:'+ready[0];
  if(state.growth===1)return null;
  const more=enhanceable(state);if(!more.length)return null;const roll=rng();if(roll<.45)return 'merge:'+more[Math.floor(roll/.45*more.length)];
  return null;
}
