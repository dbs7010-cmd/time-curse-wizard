// 2026-12-31 (민건님 승인: 로그아웃 뒤 다른 계정에 이전 계정의 진행 판이 보임): whose journey a save is.
// A signed-in account keeps its journey under its own key, with its id inside. The old single slot has no
// name on it: it stays the slot of a device without an account (the web), and in the app it is only read,
// never written or removed, except for a save the account is shown to own (sameJourney below).
export const DEVICE_RUN_KEY='tcw.spring-preview.run.v1',DEVICE_AT_KEY='tcw.saved-at';
export const runKey=uid=>'tcw.account-run.v1:'+uid;
const time=v=>{const n=Number(v);return Number.isSafeInteger(n)&&n>0?n:0;};
export function readRun(storage,uid=null){
  try{
    if(!uid){const run=storage.getItem(DEVICE_RUN_KEY);return run?{run,at:time(storage.getItem(DEVICE_AT_KEY))}:null;}
    const v=JSON.parse(storage.getItem(runKey(uid))||'null');
    return v?.owner===uid&&typeof v.run==='string'?{run:v.run,at:time(v.at)}:null;
  }catch{return null;}
}
export function writeRun(storage,uid,run,at){
  if(!uid){storage.setItem(DEVICE_RUN_KEY,run);storage.setItem(DEVICE_AT_KEY,String(at));return;}
  storage.setItem(runKey(uid),JSON.stringify({owner:uid,run,at}));
}
export function removeRun(storage,uid){storage.removeItem(uid?runKey(uid):DEVICE_RUN_KEY);}
// A copy kept when a newer save, or one that no longer reads, takes the place of this one.
export function keepCopy(storage,uid,why){const old=readRun(storage,uid);if(old)storage.setItem((uid?runKey(uid):DEVICE_RUN_KEY)+'.'+why,uid?JSON.stringify({owner:uid,...old}):old.run);}
export const journeyId=run=>{try{const id=JSON.parse(run)?.state?.id;return typeof id==='string'&&id?id:null;}catch{return null;}};
// The nameless save belongs to an account only when that account's own server save is the same journey.
export function sameJourney(a,b){const id=journeyId(a);return Boolean(id)&&id===journeyId(b);}
// What to show after the server answered. own/device: {run,at}|null here; cloud: the answer to this account.
// The nameless save joins only as that same journey, further along; otherwise it is left where it is.
export function chooseRun({own=null,device=null,cloud=null}){
  let best=own?{...own,from:'own'}:null;
  if(cloud?.run&&(!best||time(cloud.savedAt)>best.at))best={run:cloud.run,at:time(cloud.savedAt),from:'cloud'};
  if(device&&cloud?.run&&sameJourney(device.run,cloud.run)&&(!best||device.at>best.at))best={...device,from:'device'};
  return best;
}
// The account a Firebase ID token speaks for, so a save cannot travel under the next person's sign-in.
export function tokenOwner(token){
  try{const part=String(token).split('.')[1].replace(/-/g,'+').replace(/_/g,'/'),v=JSON.parse(atob(part));return v.sub||v.user_id||null;}catch{return null;}
}
