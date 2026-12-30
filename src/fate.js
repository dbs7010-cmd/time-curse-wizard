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
// 2026-12-30 23:35 (엉성이님 "흔적도 내용이 복잡해 … 간결"): from fateSet 2 a 흔적 is one of eight short traces. Five are a
// single stat rolled for the run (one line on the card), three are an omen with its good and bad side (two lines). Three
// are drawn; the free redraw shows three others. A save made before fateSet 2 keeps its three old cards (LEGACY_KEYS).
export const FATE_SET=2;
export const STAT_TRACES={
  flame:{name:'한여름 불꽃',art:'skill/might',stat:'power',range:[2,4]},
  bark:{name:'굳은 나무껍질',art:'skill/bark',stat:'armor',range:[2,3]},
  star:{name:'새벽별 눈',art:'skill/precision',stat:'crit',range:[6,9]},
  leaf:{name:'봄바람 잎',art:'skill/gale',stat:'evade',range:[5,7]},
  heart:{name:'뛰는 심장',art:'skill/vitality',stat:'maxHp',range:[18,26]},
};
export const OMEN_TRACES={drySand:{art:'ui/hourglass'},goldWind:{art:'ui/coin'},backflow:{art:'ui/fate-backflow'}};
export const TRACE_KEYS=[...Object.keys(STAT_TRACES),...Object.keys(OMEN_TRACES)];
export const LEGACY_KEYS=FATE_KEYS;
export const fateKeysOf=state=>state?.fateSet===FATE_SET?TRACE_KEYS:LEGACY_KEYS;
const drawOrder=(state,salt)=>[...TRACE_KEYS].sort((a,b)=>roll(state.id+salt+'|trace|'+a)-roll(state.id+salt+'|trace|'+b));
function traceDraw(state){const first=drawOrder(state,'').slice(0,3);if(!state.fateRoll)return first;return drawOrder(state,'|r'+state.fateRoll).filter(k=>!first.includes(k)).slice(0,3);}
export function fateOffers(state){
  if(!isGrowth(state)||state.fate||state.scene!=='story'||state.node!==0||state.completed?.length)return [];
  if(state.fateSet===FATE_SET)return traceDraw(state).map(k=>'fate:'+k);
  const salt=state.fateRoll?'|r'+state.fateRoll:'',order=[...FATE_KEYS].sort((a,b)=>roll(state.id+salt+'|order|'+a)-roll(state.id+salt+'|order|'+b));
  return order.map(k=>'fate:'+k);
}
// 2026-12-30 (민건님 18:56): the 흔적 cards can be redrawn once, free (FATE_REFRESHES). Old cards: a redraw rolls new stats
// and the first draw's numbers stay as they were. Traces (fateSet 2): a redraw shows three other traces.
export const FATE_REFRESHES=1;
export const fateRefreshesLeft=state=>isGrowth(state)&&!state.fate?Math.max(0,FATE_REFRESHES-(state.fateRoll||0)):0;
export function rerollFate(state,events=[]){if(!fateOffers(state).length)throw new Error('지금 흔적 새로고침 불가');if(fateRefreshesLeft(state)<1)throw new Error('흔적 새로고침 무료 1회 · 이미 사용');state.fateRoll=(state.fateRoll||0)+1;events.push({type:'choice'});}
export function fateStats(state,key){
  if(state?.fateSet===FATE_SET){const t=STAT_TRACES[key];if(!t)return {};const [lo,hi]=t.range;return {[t.stat]:lo+Math.floor(roll(state.id+'|trace|'+key+'|n')*(hi-lo+1))};}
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
  if(!fateKeysOf(state).includes(key))throw new Error('없는 흔적');
  state.fate=key;if(OMENS[key])state.omen=key;else delete state.omen;addStats(state,fateStats(state,key));events.push({type:'upgrade',fate:key});
}
// A card's lines: a stat trace has one (its stat), an omen two (good, bad). Old cards add their two stats.
export function fateInfo(state,key){
  const stats=fateStats(state,key),t=STAT_TRACES[key];
  if(state?.fateSet===FATE_SET&&t)return {key,name:t.name,art:t.art,stats,good:statLine(t.stat,stats[t.stat]),bad:null};
  return {key,name:OMENS[key].name,art:OMEN_TRACES[key]?.art,good:OMENS[key].good,bad:OMENS[key].bad,stats};
}
// An item's stats (its effect without the one-time heal). A growth run adds them when the item is taken.
export const itemStats=item=>Object.fromEntries(Object.entries(item?.effect||{}).filter(([k])=>k in STAT_LIMITS));
