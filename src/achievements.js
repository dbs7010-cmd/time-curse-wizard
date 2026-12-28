// Endings and achievements (2026-12-14 user: ending rewards are gems or achievements, never a
// head start on the next run). Shared by the game and the server (copied before each deploy).
// Gem amounts are provisional: the price list (docs/PRICING.md) is not final.
export const TALENT_IDS=['mage','spellblade','guardian','necromancer','alchemist'];
const NAMES={mage:'마법사',spellblade:'마법기사',guardian:'수호자',necromancer:'네크로맨서',alchemist:'연금술사'};
const total=c=>Object.values(c).reduce((n,v)=>n+v,0);
const byTalent=(c,t)=>Object.entries(c).filter(([k])=>k.split(':')[0]===t).reduce((n,[,v])=>n+v,0);
const atLeast=(c,d)=>Object.entries(c).some(([k,v])=>v>0&&Number(k.split(':')[1])>=d);
export const ACHIEVEMENTS=[
  {id:'first',name:'첫 엔딩',gems:20,test:c=>total(c)>=1},
  ...TALENT_IDS.map(t=>({id:'talent-'+t,name:NAMES[t]+'의 끝',gems:10,test:c=>byTalent(c,t)>=1})),
  {id:'all-talents',name:'다섯 재능의 끝',gems:50,test:c=>TALENT_IDS.every(t=>byTalent(c,t)>=1)},
  {id:'hard',name:'어려움을 넘어',gems:30,test:c=>atLeast(c,3)},
  {id:'nightmare',name:'악몽을 넘어',gems:40,test:c=>atLeast(c,4)},
  {id:'doom',name:'종말을 넘어',gems:60,test:c=>atLeast(c,5)},
  {id:'thrice',name:'세 번의 엔딩',gems:15,test:c=>total(c)>=3},
];
// clears: {"mage:3": 2, ...} = endings per talent and difficulty.
export function addClear(clears,talent,difficulty){
  if(!TALENT_IDS.includes(talent)||!Number.isInteger(difficulty)||difficulty<1||difficulty>5)throw new Error('invalid-clear');
  const key=talent+':'+difficulty;return {...clears,[key]:(clears?.[key]||0)+1};
}
export const earned=clears=>ACHIEVEMENTS.filter(a=>a.test(clears||{})).map(a=>a.id);
export const achievement=id=>ACHIEVEMENTS.find(a=>a.id===id)||null;
// What a new clear adds: achievements not held yet, and their gems.
export function claimClear(held,clears,talent,difficulty){
  const next=addClear(clears||{},talent,difficulty),have=new Set(held||[]);
  const fresh=earned(next).filter(id=>!have.has(id));
  return {clears:next,achievements:[...have,...fresh],fresh,gems:fresh.reduce((n,id)=>n+achievement(id).gems,0)};
}

// 2026-12-28 (user: 매일 첫 클리어 보석): the first ending of each Korean day pays extra gems, on top of
// any new achievement. Once a day per account; the server keeps the last paid day.
export const DAILY_CLEAR_GEMS=50;
export const kstDay=now=>new Date(now+9*3600e3).toISOString().slice(0,10);
export function dailyClear(lastDay,now){const day=kstDay(now);return {day,gems:day===lastDay?0:DAILY_CLEAR_GEMS};}
