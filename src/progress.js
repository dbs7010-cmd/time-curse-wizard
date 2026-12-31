// 2026-12-31 (민건님 승인: 새 기기 복원 뒤 2장·악몽·종말이 다시 잠김): endings kept with the account.
// The device's own records (tcw.clears.v1, tcw.achievements.v1) are never written from here. What the
// server sends is kept beside them, one entry per account id, and only ever grows.
export const ACCOUNT_PROGRESS_KEY='tcw.account-progress.v1';
const CLEAR_ID=/^(mage|spellblade|guardian|necromancer|alchemist):[1-5]$/,CLEAR2_ID=/^(mage|spellblade|guardian|necromancer|alchemist|any):[56]$/,MAX_COUNT=100000;
export const emptyProgress=()=>({clears:{},clears2:{},achievements:[]});
const plain=v=>Boolean(v)&&typeof v==='object'&&!Array.isArray(v);
function clean(value,known=null){
  const out=emptyProgress();if(!plain(value))return out;
  for(const [part,id] of [['clears',CLEAR_ID],['clears2',CLEAR2_ID]])if(plain(value[part]))for(const [k,n] of Object.entries(value[part]))if(id.test(k)&&Number.isInteger(n)&&n>0&&n<=MAX_COUNT)out[part][k]=n;
  if(Array.isArray(value.achievements))out.achievements=[...new Set(value.achievements.filter(id=>typeof id==='string'&&(!known||known.includes(id))))];
  return out;
}
// The answer must name the account that asked. An older server sends nothing here: null, nothing changes.
export function progressFor(uid,answer,known=null){return uid&&plain(answer)&&answer.account===uid?clean(answer,known):null;}
export function mergeProgress(a,b){
  const x=clean(a),y=clean(b);
  for(const part of ['clears','clears2'])for(const [k,n] of Object.entries(y[part]))x[part][k]=Math.max(x[part][k]||0,n);
  return {clears:x.clears,clears2:x.clears2,achievements:[...new Set([...x.achievements,...y.achievements])]};
}
function book(storage){try{const v=JSON.parse(storage.getItem(ACCOUNT_PROGRESS_KEY)||'{}');return plain(v)?v:{};}catch{return {};}}
export function readProgress(storage,uid){const all=book(storage);return uid&&Object.hasOwn(all,uid)?clean(all[uid]):emptyProgress();}
export function keepProgress(storage,uid,progress){
  const next=mergeProgress(readProgress(storage,uid),progress);
  try{storage.setItem(ACCOUNT_PROGRESS_KEY,JSON.stringify({...book(storage),[uid]:next}));}catch{}
  return next;
}
// Only when the player deletes the account itself.
export function dropProgress(storage,uid){const all=book(storage);if(!uid||!Object.hasOwn(all,uid))return;delete all[uid];try{storage.setItem(ACCOUNT_PROGRESS_KEY,JSON.stringify(all));}catch{}}
// Levels open one by one, so an ending at 종말 also stands for the levels below it.
// The second story opens only after 종말, so any ending there stands for the whole first story.
export function reached(progress,level,story=1){
  const at=Object.keys((story===2?progress?.clears2:progress?.clears)||{}).some(k=>Number(k.split(':')[1])>=level);
  return at||story===1&&Object.keys(progress?.clears2||{}).length>0;
}

// 2026-12-31 (민건님 승인: 원본 보존·본인 확인 후 복원): what older versions wrote on this phone carries no name. A signed-in
// account is shown none of it, and none of it is ever written, renamed or removed here. One thing can be told: an old entry
// holds the id of the journey it came from, so when that same journey is also in the account's own save, that one entry is
// the account's. It is copied under the account's name (once, as one ending: the rest of its count is not proven).
export const CLEARS_KEY='tcw.clears.v1',CLEARS2_KEY='tcw.clears2.v1',BADGES_KEY='tcw.achievements.v1',SCORES_KEY='tcw.scores.v1';
const load=(storage,key,empty)=>{try{return JSON.parse(storage.getItem(key))??empty;}catch{return empty;}};
export function linkOldRecords(storage,uid,journeys){
  const ids=new Set(journeys.filter(Boolean));if(!uid||!ids.size)return 0;let linked=0;
  // Older versions could send one person's journey up under the next one's sign-in: a journey another account on this
  // phone already holds is nobody's proof.
  for(let i=0;i<storage.length;i++){const key=storage.key(i),of=[CLEARS_KEY,CLEARS2_KEY,SCORES_KEY,'tcw.account-run.v1'].find(k=>key.startsWith(k+':'));
    if(!of||key===of+':'+uid||key.startsWith(of+':'+uid+'.'))continue;const text=storage.getItem(key)||'';for(const id of ids)if(text.includes(JSON.stringify(id))||text.includes(JSON.stringify(JSON.stringify(id)).slice(1,-1)))ids.delete(id);}
  for(const [key,id] of [[CLEARS_KEY,CLEAR_ID],[CLEARS2_KEY,CLEAR2_ID]]){
    const old=load(storage,key,{}),mine=load(storage,key+':'+uid,{});if(!plain(old)||!plain(mine))continue;let n=0;
    for(const [k,v] of Object.entries(old))if(id.test(k)&&v?.count>0&&ids.has(v.last)&&!(mine[k]?.count>0)){mine[k]={count:1,last:v.last};n++;}
    if(n)try{storage.setItem(key+':'+uid,JSON.stringify(mine));linked+=n;}catch{}
  }
  const old=load(storage,SCORES_KEY,[]),mine=load(storage,SCORES_KEY+':'+uid,[]);
  if(Array.isArray(old)&&Array.isArray(mine)){const add=old.filter(e=>e&&!e.owner&&ids.has(e.id)&&!mine.some(m=>m.id===e.id));
    if(add.length)try{storage.setItem(SCORES_KEY+':'+uid,JSON.stringify([...mine,...add.map(e=>({...e,owner:uid}))].sort((a,b)=>b.score-a.score).slice(0,10)));linked+=add.length;}catch{}}
  return linked;
}
// Whether this phone still holds something nameless (it is only said to be kept, never what it is).
export function hasOldRecords(storage){
  const old=load(storage,SCORES_KEY,[]);
  return [CLEARS_KEY,CLEARS2_KEY].some(k=>Object.keys(load(storage,k,{})||{}).length>0)||Array.isArray(old)&&old.some(e=>e&&!e.owner);
}
