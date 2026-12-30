// 2026-12-30 (민건님 17:52 · 사용자 17:54 "따라하지 말고 우리 시스템을"): 시간의 흔적.
// A new run picks one of three traces left by the time rift. Each trace is one of the run's omens (OMENS: its
// good and bad side stay as they are) plus two starting stats rolled for this run. The numbers come from the
// run's id, so looking at the cards twice, or reloading the page, shows the same cards.
import { OMENS } from './content.js';
export const FATE_KEYS=['drySand','goldWind','backflow'];
// Stat, smallest and largest roll. Units: power/armor points, crit/evade percent, maxHp points.
export const FATE_STATS={power:[1,3],armor:[1,3],crit:[3,8],evade:[2,6],maxHp:[8,16]};
export const STAT_NAMES={power:'공격',armor:'방어',crit:'치명',evade:'회피',maxHp:'최대 체력'};
export const STAT_LIMITS={armor:20,crit:60,evade:40,power:300,maxHp:999};
export const statLine=(key,n)=>STAT_NAMES[key]+' '+(n<0?'−':'+')+Math.abs(n)+(key==='crit'||key==='evade'?'%':'');
function roll(text){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return (h>>>0)/4294967296;}
export const isGrowth=state=>state?.growth===1;
export function fateOffers(state){
  if(!isGrowth(state)||state.fate||state.scene!=='story'||state.node!==0||state.completed?.length)return [];
  const salt=state.fateRoll?'|r'+state.fateRoll:'',order=[...FATE_KEYS].sort((a,b)=>roll(state.id+salt+'|order|'+a)-roll(state.id+salt+'|order|'+b));
  return order.map(k=>'fate:'+k);
}
// 2026-12-30 (민건님 18:56): the 흔적 cards can be redrawn once, free (FATE_REFRESHES). A redraw rolls new stats; the
// first draw's numbers stay as they were (no salt), so older saves show the same cards.
export const FATE_REFRESHES=1;
export const fateRefreshesLeft=state=>isGrowth(state)&&!state.fate?Math.max(0,FATE_REFRESHES-(state.fateRoll||0)):0;
export function rerollFate(state,events=[]){if(!fateOffers(state).length)throw new Error('지금 흔적 새로고침 불가');if(fateRefreshesLeft(state)<1)throw new Error('흔적 새로고침 무료 1회 · 이미 사용');state.fateRoll=(state.fateRoll||0)+1;events.push({type:'choice'});}
export function fateStats(state,key){
  const keys=Object.keys(FATE_STATS),out={};key=state.fateRoll?key+'|r'+state.fateRoll:key;
  const first=keys[Math.floor(roll(state.id+'|fate|'+key+'|a')*keys.length)];
  const rest=keys.filter(k=>k!==first),second=rest[Math.floor(roll(state.id+'|fate|'+key+'|b')*rest.length)];
  for(const [k,salt] of [[first,'x'],[second,'y']]){const [lo,hi]=FATE_STATS[k];out[k]=lo+Math.floor(roll(state.id+'|fate|'+key+'|'+salt)*(hi-lo+1));}
  return out;
}
export function addStats(state,stats){
  const p=state.player;
  for(const [k,n] of Object.entries(stats||{})){
    if(k==='maxHp'){p.maxHp=Math.min(STAT_LIMITS.maxHp,p.maxHp+n);p.hp=Math.min(p.maxHp,p.hp+Math.max(0,n));}
    else if(k in STAT_LIMITS)p[k]=Math.max(0,Math.min(STAT_LIMITS[k],(p[k]||0)+n));
  }
}
export function applyFate(state,key,events=[]){
  if(!FATE_KEYS.includes(key)||!OMENS[key])throw new Error('없는 흔적');
  state.fate=key;state.omen=key;addStats(state,fateStats(state,key));events.push({type:'upgrade',fate:key});
}
export const fateInfo=(state,key)=>({key,name:OMENS[key].name,good:OMENS[key].good,bad:OMENS[key].bad,stats:fateStats(state,key)});
// An item's stats (its effect without the one-time heal). A growth run adds them when the item is taken.
export const itemStats=item=>Object.fromEntries(Object.entries(item?.effect||{}).filter(([k])=>k in STAT_LIMITS));
