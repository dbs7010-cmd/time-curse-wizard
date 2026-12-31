// 2026-12-31 (민건님 승인: 새 기기 복원 뒤 2장·악몽·종말이 다시 잠김): endings kept with the account.
// The device's own records (tcw.clears.v1, tcw.achievements.v1) are never written from here. What the
// server sends is kept beside them, one entry per account id, and only ever grows.
export const ACCOUNT_PROGRESS_KEY='tcw.account-progress.v1';
const CLEAR_ID=/^(mage|spellblade|guardian|necromancer|alchemist):[1-5]$/,MAX_COUNT=100000;
export const emptyProgress=()=>({clears:{},achievements:[]});
const plain=v=>Boolean(v)&&typeof v==='object'&&!Array.isArray(v);
function clean(value,known=null){
  const out=emptyProgress();if(!plain(value))return out;
  if(plain(value.clears))for(const [k,n] of Object.entries(value.clears))if(CLEAR_ID.test(k)&&Number.isInteger(n)&&n>0&&n<=MAX_COUNT)out.clears[k]=n;
  if(Array.isArray(value.achievements))out.achievements=[...new Set(value.achievements.filter(id=>typeof id==='string'&&(!known||known.includes(id))))];
  return out;
}
// The answer must name the account that asked. An older server sends nothing here: null, nothing changes.
export function progressFor(uid,answer,known=null){return uid&&plain(answer)&&answer.account===uid?clean(answer,known):null;}
export function mergeProgress(a,b){
  const x=clean(a),y=clean(b);
  for(const [k,n] of Object.entries(y.clears))x.clears[k]=Math.max(x.clears[k]||0,n);
  return {clears:x.clears,achievements:[...new Set([...x.achievements,...y.achievements])]};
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
export function reached(progress,level){return Object.keys(progress?.clears||{}).some(k=>Number(k.split(':')[1])>=level);}
