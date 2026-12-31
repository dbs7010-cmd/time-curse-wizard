// Pure account rules, kept apart from Firebase so they can be tested without it.
// The catalog is copied from src/catalog.js before each deploy (firebase.json predeploy).
import { PRODUCTS, TALENT_PRODUCTS, GEM_COSTS, DAILY_GEMS } from './catalog.js';

export const PAID_TALENTS=['guardian','necromancer','alchemist'];
export const FREE_TALENTS=['mage','spellblade'];
export const AD_GEMS_PER_DAY=DAILY_GEMS.limit; // claims per day for the "광고 보고 보석" button (server cap, from the catalog)
export const DAY_MS=86400000;

// Korean calendar day, so daily rewards reset at midnight in Korea.
export function koreaDay(now){return Math.floor((now+9*3600000)/DAY_MS);}

export function emptyProfile(){return {version:1,gems:0,unlockedTalents:[...FREE_TALENTS],removeAds:false,monthlyPass:null};}
export function publicProfile(doc){
  const p={...emptyProfile(),...(doc||{})};
  return {version:1,gems:p.gems,unlockedTalents:[...new Set([...FREE_TALENTS,...p.unlockedTalents])],removeAds:Boolean(p.removeAds),monthlyPass:p.monthlyPass?{expiresAt:p.monthlyPass.expiresAt}:null};
}
// 2026-12-31: the first story's endings this account already holds (written by claimClear), so a new phone
// opens what they opened. Read only; the rights above stay as they are for older apps.
export function publicProgress(uid,doc){
  const clears={};for(const [k,n] of Object.entries(doc?.clears||{}))if(/^[a-z]+:[1-5]$/.test(k)&&Number.isInteger(n)&&n>0)clears[k]=n;
  const clears2={};for(const [k,n] of Object.entries(doc?.clears2||{}))if(/^[a-z]+:[56]$/.test(k)&&Number.isInteger(n)&&n>0)clears2[k]=n;
  return {account:uid,clears,clears2,achievements:Array.isArray(doc?.achievements)?doc.achievements.filter(id=>typeof id==='string'):[]};
}
// 2026-12-31 (candidate, not deployed): endings of the second story, kept with the account as added fields only
// (clears2, clearedRuns2). No gems, and the first story's clears are not touched. Read from what the server already
// holds: the account's own last save, once per run, and proof that 극악 was open (a save or ranked run at 극악), which
// takes an ending at 종말 by some talent ('any'). An ending that never reached the server can't be known here.
const TALENT_IDS=[...FREE_TALENTS,...PAID_TALENTS],TOP=5,BEYOND=6;
export const knowsPartTwo=doc=>Object.keys(doc?.clears2||{}).some(k=>k.endsWith(':'+TOP));
export function takePartTwo(doc,run,score){
  let state=null;try{state=JSON.parse(run?.run||'null')?.state;}catch{}
  const clears2={...(doc.clears2||{})},done=Array.isArray(doc.clearedRuns2)?doc.clearedRuns2:[],level=state?.part===2?state.difficulty:0;let runs2=done;
  if(state?.scene==='finale'&&[TOP,BEYOND].includes(level)&&TALENT_IDS.includes(state.talent)&&typeof state.id==='string'&&!done.includes(state.id)){
    const key=state.talent+':'+level;clears2[key]=(clears2[key]||0)+1;runs2=[...done,state.id].slice(-50);}
  if((level===BEYOND||score?.part===2&&score?.difficulty===BEYOND)&&!knowsPartTwo({clears2}))clears2['any:'+TOP]=1;
  return Object.keys(clears2).length===Object.keys(doc.clears2||{}).length&&runs2===done?doc:{...doc,clears2,clearedRuns2:runs2};
}
export function productById(id){return [...PRODUCTS,...TALENT_PRODUCTS].find(p=>p.id===id)||null;}

// What a verified purchase gives. Talents never stack; a pass extends from its current end.
export function grant(profile,product,now){
  const p={...emptyProfile(),...profile,unlockedTalents:[...(profile?.unlockedTalents||FREE_TALENTS)]};
  if(product.kind==='gems')p.gems+=product.gems+product.bonus;
  else if(product.kind==='pass'){const from=Math.max(now,p.monthlyPass?.expiresAt||0);p.monthlyPass={expiresAt:from+product.days*DAY_MS,lastDaily:p.monthlyPass?.lastDaily??null};p.gems+=product.gems;}
  else if(product.kind==='talents')for(const t of product.talents){if(!p.unlockedTalents.includes(t))p.unlockedTalents.push(t);}
  else if(product.kind==='talent'){if(!p.unlockedTalents.includes(product.talent))p.unlockedTalents.push(product.talent);}
  else throw new Error('unknown-product');
  return p;
}
// 2026-12-29: a refunded purchase takes back what it gave. Gems already spent become a debt that the
// next gems the player gains pay first (payDebt), so the balance never shows below zero.
export function revoke(profile,product,now){
  const p={...emptyProfile(),...profile,unlockedTalents:[...(profile?.unlockedTalents||FREE_TALENTS)]};
  const take=n=>{const have=Math.max(0,p.gems||0),t=Math.min(have,n);p.gems=have-t;p.gemDebt=(p.gemDebt||0)+(n-t);};
  if(product.kind==='gems')take(product.gems+product.bonus);
  else if(product.kind==='pass'){take(product.gems);if(p.monthlyPass)p.monthlyPass={...p.monthlyPass,expiresAt:Math.max(now,p.monthlyPass.expiresAt-product.days*DAY_MS)};}
  else if(product.kind==='talents')p.unlockedTalents=p.unlockedTalents.filter(t=>FREE_TALENTS.includes(t)||!product.talents.includes(t));
  else if(product.kind==='talent'){if(!FREE_TALENTS.includes(product.talent))p.unlockedTalents=p.unlockedTalents.filter(t=>t!==product.talent);}
  else throw new Error('unknown-product');
  return p;
}
export function payDebt(profile){const d=profile?.gemDebt||0;if(!d||!(profile.gems>0))return profile;const t=Math.min(d,profile.gems);return {...profile,gems:profile.gems-t,gemDebt:d-t};}
// An active pass pays its daily gems once per Korean day, on the first visit of that day.
export function payDaily(profile,now){
  const pass=profile.monthlyPass;if(!pass||pass.expiresAt<=now)return profile;
  const today=koreaDay(now);if(pass.lastDaily===today)return profile;
  const product=PRODUCTS.find(p=>p.kind==='pass');
  return {...profile,gems:profile.gems+(product?.dailyGems||0),monthlyPass:{...pass,lastDaily:today}};
}
export function unlockWithGems(profile,talent){
  if(!PAID_TALENTS.includes(talent))throw new Error('invalid-talent');
  if(profile.unlockedTalents.includes(talent))return profile;
  if(profile.gems<GEM_COSTS.talent)throw new Error('not-enough-gems');
  return {...profile,gems:profile.gems-GEM_COSTS.talent,unlockedTalents:[...profile.unlockedTalents,talent]};
}
// The reward refresh and a rise after falling spend gems, at the catalog price; an active pass
// makes both free.
export function spend(profile,{purpose,amount},now){
  const ok=purpose==='reward-redraw'?amount===GEM_COSTS.refresh:purpose==='revive'?GEM_COSTS.revive.includes(amount):false;
  if(!ok)throw new Error('invalid-spend');
  if(profile.monthlyPass?.expiresAt>now)return {profile,spent:0};
  if(profile.gems<amount)throw new Error('not-enough-gems');
  return {profile:{...profile,gems:profile.gems-amount},spent:amount};
}
export function adGems(profile,now){
  const today=koreaDay(now),ads=profile.adDay===today?profile.adCount||0:0;
  if(ads>=AD_GEMS_PER_DAY)throw new Error('daily-limit');
  return {...profile,gems:profile.gems+DAILY_GEMS.amount,adDay:today,adCount:ads+1};
}
// A saved journey is the game's own JSON (trial/journey.js encodeSpringSave), capped in size.
export function validRunPayload(run){
  if(typeof run!=='string'||run.length>300000)return false;
  try{const v=JSON.parse(run);return v?.format===1&&typeof v.death==='boolean'&&v.state&&typeof v.state==='object';}catch{return false;}
}

// ---- Receipts and ad proofs (pure decisions; index.js does the Firestore reads and writes) ----
// Google Play purchases.products.get: 0 purchased, 1 cancelled, 2 pending. Only a purchased
// receipt grants anything; a pending one is answered so the app can wait for the store.
export function googlePurchaseState(data){return data?.purchaseState===0?'purchased':data?.purchaseState===2?'pending':data?.purchaseState===1?'cancelled':'unknown';}
// One receipt grants once. The same account asking again (a retry or a restore) gets nothing new;
// another account presenting a receipt that already granted is refused.
export function receiptDecision(seen,uid){if(!seen)return 'new';return seen.uid===uid?'already':'other-account';}
// A rewarded-ad record (written by AdMob's server callback) hands out one proof, once, to the
// account and placement it was shown for.
export function adViewTake(view,uid,placement){return Boolean(view&&view.uid===uid&&view.placement===placement&&view.used===false);}
// A daily-gems proof pays once: it must belong to this account and not be used yet.
export function proofClaim(view,uid,proof){return Boolean(view&&view.uid===uid&&typeof proof==='string'&&proof.length>0&&view.proof===proof&&view.proofUsed===false);}

// ---- Draft (2026-12-25, not used by the server yet): a pass pays a fixed number of daily rewards ----
// Today payDaily pays once per Korean day while the pass is active. A pass bought at 20:00 KST runs
// 30×24h and touches 31 Korean days, so it can pay 31 times (300 + 31×30 = 1,230 gems). This draft
// caps it at one payout per day bought (30 for the 30-day pass), so the most a pass can pay matches
// "N + 30×daily". A pass bought while one is active adds its days to the allowance; one bought after
// the last ended starts a fresh count. To use it, index.js would call grantCapped/payDailyCapped in
// place of grant/payDaily. Older passes without a count are treated as fresh 30-day passes.
export function grantCapped(profile,product,now){
  const before=profile?.monthlyPass,active=Boolean(before&&before.expiresAt>now),p=grant(profile,product,now);
  if(product.kind!=='pass')return p;
  const left=active?(before.allowance??product.days)-(before.paid??0):0;
  p.monthlyPass={...p.monthlyPass,paid:0,allowance:Math.max(0,left)+product.days};
  return p;
}
export function payDailyCapped(profile,now){
  const pass=profile.monthlyPass;if(!pass||pass.expiresAt<=now)return profile;
  const today=koreaDay(now);if(pass.lastDaily===today)return profile;
  const product=PRODUCTS.find(p=>p.kind==='pass'),allowance=pass.allowance??product?.days??30,paid=pass.paid??0;
  if(paid>=allowance)return profile;
  return {...profile,gems:profile.gems+(product?.dailyGems||0),monthlyPass:{...pass,lastDaily:today,paid:paid+1,allowance}};
}
