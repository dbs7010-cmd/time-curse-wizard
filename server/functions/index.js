// Cloud Functions for 시간과 저주와 마법사: account rights, cloud journey, purchase checks, ad rewards.
// Clients never write Firestore directly (firestore.rules denies everything); every change goes
// through these handlers after the Firebase ID token is checked.
import { onRequest } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { defineSecret, defineString } from 'firebase-functions/params';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { createPublicKey, createVerify, randomUUID } from 'node:crypto';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { google } from 'googleapis';
import { AppStoreServerAPIClient, SignedDataVerifier, Environment } from '@apple/app-store-server-library';
import { publicProfile, publicProgress, takePartTwo, knowsPartTwo, emptyProfile, productById, grant, revoke, payDebt, payDaily, unlockWithGems, spend, adGems, validRunPayload, googlePurchaseState, receiptDecision, adViewTake, proofClaim, koreaDay } from './rules.js';
import { metricKey, METRIC_BATCH } from './metrics.js';
import { claimClear, dailyClear } from './achievements.js';
import { runScore, trackRun, rankCheck } from './score.js';

initializeApp();
const db=getFirestore(),auth=getAuth();
const REGION='asia-northeast3';
// Settings (firebase functions:config / .env) and secrets (Secret Manager). See docs/STORE_RELEASE.md.
const ANDROID_PACKAGE=defineString('ANDROID_PACKAGE',{default:'com.timecursewizard.game'});
const IOS_BUNDLE=defineString('IOS_BUNDLE',{default:'com.timecursewizard.game'});
const IOS_APP_ID=defineString('IOS_APP_ID',{default:''});
const APPLE_ENV=defineString('APPLE_ENV',{default:'Sandbox'});
const PLAY_SERVICE_ACCOUNT=defineSecret('PLAY_SERVICE_ACCOUNT');   // JSON key of a service account linked in Play Console
const APPLE_KEY_ID=defineSecret('APPLE_KEY_ID');
const APPLE_ISSUER_ID=defineSecret('APPLE_ISSUER_ID');
const APPLE_PRIVATE_KEY=defineSecret('APPLE_PRIVATE_KEY');         // In-App Purchase key (.p8 contents)

const users=uid=>db.collection('users').doc(uid);
const runs=uid=>db.collection('runs').doc(uid);
class Fail extends Error{constructor(code,status=400){super(code);this.status=status;}}

// Read-modify-write of one player's rights in a transaction; daily pass gems are paid on the way.
async function changeProfile(uid,change){
  return db.runTransaction(async tx=>{
    const ref=users(uid),snap=await tx.get(ref),now=Date.now();
    let p=payDaily(snap.exists?snap.data():emptyProfile(),now);
    const out=await change(p,tx,now);if(out?.profile)p=out.profile;
    p=payDebt(p); // a refund's unpaid gems come out of whatever was just gained
    tx.set(ref,{...p,updatedAt:now});
    return {...out,profile:publicProfile(p)};
  });
}

// ---- Store receipts ----
async function verifyGoogle(productId,receipt){
  const key=JSON.parse(PLAY_SERVICE_ACCOUNT.value());
  const client=new google.auth.GoogleAuth({credentials:key,scopes:['https://www.googleapis.com/auth/androidpublisher']});
  const api=google.androidpublisher({version:'v3',auth:client});
  const token=receipt?.purchaseToken;if(typeof token!=='string'||token.length<10)throw new Fail('bad-receipt');
  const {data}=await api.purchases.products.get({packageName:ANDROID_PACKAGE.value(),productId,token});
  const state=googlePurchaseState(data);
  if(state==='pending')throw new Fail('purchase-pending',409);
  if(state!=='purchased')throw new Fail('not-purchased');
  return {key:'g:'+token,test:data.purchaseType===0};
}
let appleVerifier=null;
function appleCerts(){const dir=new URL('./certs/',import.meta.url);if(!existsSync(dir))throw new Fail('apple-root-certs-missing',500);return readdirSync(dir).filter(f=>f.endsWith('.cer')).map(f=>readFileSync(new URL(f,dir)));}
async function verifyApple(productId,receipt){
  const id=receipt?.transactionId;if(typeof id!=='string'||!/^\d+$/.test(id))throw new Fail('bad-receipt');
  const env=APPLE_ENV.value()==='Production'?Environment.PRODUCTION:Environment.SANDBOX;
  const client=new AppStoreServerAPIClient(APPLE_PRIVATE_KEY.value(),APPLE_KEY_ID.value(),APPLE_ISSUER_ID.value(),IOS_BUNDLE.value(),env);
  const info=await client.getTransactionInfo(id);
  appleVerifier??=new SignedDataVerifier(appleCerts(),true,env,IOS_BUNDLE.value(),env===Environment.PRODUCTION?Number(IOS_APP_ID.value()):undefined);
  const tx=await appleVerifier.verifyAndDecodeTransaction(info.signedTransactionInfo);
  if(tx.productId!==productId||tx.bundleId!==IOS_BUNDLE.value()||tx.revocationDate)throw new Fail('not-purchased');
  return {key:'a:'+tx.originalTransactionId+':'+tx.transactionId,talentKey:'a:'+tx.originalTransactionId};
}

// ---- AdMob server-side verification (rewarded ads) ----
let adKeys=null,adKeysAt=0;
async function admobKeys(){
  if(adKeys&&Date.now()-adKeysAt<3600000)return adKeys;
  const res=await fetch('https://www.gstatic.com/admob/reward/verifier-keys.json');const json=await res.json();
  adKeys=new Map(json.keys.map(k=>[String(k.keyId),createPublicKey(k.pem)]));adKeysAt=Date.now();return adKeys;
}
async function verifyAdmob(url){
  const q=url.slice(url.indexOf('?')+1),at=q.indexOf('&signature=');if(at<0)return null;
  const message=q.slice(0,at),params=new URLSearchParams(q),sig=params.get('signature'),keyId=params.get('key_id');
  const key=(await admobKeys()).get(String(keyId));if(!key||!sig)return null;
  const ok=createVerify('SHA256').update(message).verify(key,Buffer.from(sig.replace(/-/g,'+').replace(/_/g,'/'),'base64'));
  return ok?params:null;
}

const handlers={
  async profile(uid){return changeProfile(uid,async(p,tx)=>{
    const run=await tx.get(runs(uid)),score=knowsPartTwo(p)?null:await tx.get(db.collection('scores').doc(uid));
    const next=takePartTwo(p,run.exists?run.data():null,score?.exists?score.data():null);
    return {profile:next,progress:publicProgress(uid,next)};});},
  async loadRun(uid){const s=await runs(uid).get();return s.exists?{run:s.data().run,savedAt:s.data().savedAt}:{run:null};},
  // Newer saves only; once a run has died, a late save of that same run can't bring it back.
  async saveRun(uid,{run,savedAt}){
    if(!validRunPayload(run)||!Number.isSafeInteger(savedAt))throw new Fail('bad-run');
    const parsed=JSON.parse(run),runId=parsed.state.id;
    return db.runTransaction(async tx=>{
      const ref=runs(uid),snap=await tx.get(ref),old=snap.exists?snap.data():null;
      if(old&&old.savedAt>=savedAt)return {saved:false,reason:'stale'};
      if(old&&old.deadRun===runId&&!parsed.death)return {saved:false,reason:'dead'};
      // The trail of this run's saves (server time, not the device's) for the ranking check.
      const now=Date.now(),track=trackRun(old?.track,parsed.state,now);
      // Ranking: each player's best run score, read from the run as saved (src/score.js), only
      // when rankCheck finds the run plausible. Reads happen before any write in a transaction.
      const prof=!parsed.death?await tx.get(users(uid)):null,owned=prof?publicProfile(prof.exists?prof.data():emptyProfile()).unlockedTalents:null;
      const check=parsed.death?{ok:false,reason:'dead'}:rankCheck(parsed.state,track,now,owned);
      const sref=db.collection('scores').doc(uid),best=check.ok?await tx.get(sref):null;
      tx.set(ref,{run,savedAt,runId,deadRun:parsed.death?runId:(old?.deadRun===runId?runId:null),track,rank:check.ok?'ok':check.reason});
      if(check.ok){const score=runScore(parsed.state,{achievements:0});
        if(score>0&&(!best.exists||score>(best.data().best||0)))tx.set(sref,{best:score,talent:String(parsed.state.talent||''),difficulty:Number(parsed.state.difficulty)||0,part:parsed.state.part===2?2:1,name:'여행자 '+uid.slice(-4).toUpperCase(),updatedAt:Date.now()});}
      return {saved:true};
    });
  },
  // An ending reached: the cloud save must be that run at its ending. Each run counts once;
  // achievements pay their gems once, so the most anyone can get is the sum of the list.
  async claimClear(uid,{runId}){
    const saved=await runs(uid).get();if(!saved.exists)throw new Fail('no-run');
    let state;try{state=JSON.parse(saved.data().run).state;}catch{throw new Fail('bad-run');}
    if(!runId||state?.id!==runId||state.scene!=='finale')throw new Fail('not-finished');
    return changeProfile(uid,(p,tx,now)=>{
      const done=Array.isArray(p.clearedRuns)?p.clearedRuns:[];if(done.includes(runId))return {already:true,fresh:[],gems:0,daily:0,achievements:p.achievements||[]};
      const r=claimClear(p.achievements,p.clears,state.talent,state.difficulty),d=dailyClear(p.dailyClearDay,now);
      return {fresh:r.fresh,gems:r.gems+d.gems,daily:d.gems,achievements:r.achievements,profile:{...p,gems:p.gems+r.gems+d.gems,dailyClearDay:d.day,clears:r.clears,achievements:r.achievements,clearedRuns:[...done,runId].slice(-50)}};
    });
  },
  // Top runs and this player's own place.
  async leaderboard(uid){
    const top=await db.collection('scores').orderBy('best','desc').limit(20).get(),mine=await db.collection('scores').doc(uid).get();
    const best=mine.exists?mine.data().best:0,above=best?(await db.collection('scores').where('best','>',best).count().get()).data().count:null;
    return {top:top.docs.map(d=>({name:d.data().name,best:d.data().best,talent:d.data().talent,difficulty:d.data().difficulty,part:d.data().part,me:d.id===uid})),mine:best?{best,rank:above+1}:null};
  },
  async deleteAccount(uid){await db.collection('scores').doc(uid).delete();await runs(uid).delete();await users(uid).delete();await auth.deleteUser(uid);return {deleted:true};},
  async verifyPurchase(uid,{productId,receipt,platform}){
    const product=productById(productId);if(!product)throw new Fail('unknown-product');
    const checked=platform==='ios'?await verifyApple(productId,receipt):await verifyGoogle(productId,receipt);
    return changeProfile(uid,async(p,tx,now)=>{
      // One receipt grants once. A talent receipt may be "restored" by its owner again (no double grant).
      const ref=db.collection('receipts').doc(checked.key.replace(/\//g,'_').slice(0,1400)),seen=await tx.get(ref);
      const decision=receiptDecision(seen.exists?seen.data():null,uid);
      if(decision==='other-account')throw new Fail('receipt-used',409);
      if(decision==='already')return {verified:true,already:true};
      tx.set(ref,{uid,productId,at:now,platform});
      return {verified:true,profile:grant(p,product,now)};
    });
  },
  async restore(uid){return changeProfile(uid,()=>({}));},
  async unlockTalent(uid,{talent}){return changeProfile(uid,p=>({profile:unlockWithGems(p,talent)}));},
  async spendGems(uid,body){return changeProfile(uid,(p,tx,now)=>{const r=spend(p,body,now);return {spent:true,profile:r.profile};});},
  // The ad finished on the phone; wait briefly for AdMob's own callback before handing out a proof.
  async adReward(uid,{placement}){
    if(!['daily-gems','reward-redraw','revive'].includes(placement))throw new Fail('bad-placement');
    for(let i=0;i<8;i++){
      const hit=await db.collection('adViews').where('uid','==',uid).where('placement','==',placement).where('used','==',false).limit(1).get();
      // Taken in a transaction, so two calls at once can't both hand out a proof for one ad.
      if(!hit.empty){const ref=hit.docs[0].ref,proof=randomUUID();
        const took=await db.runTransaction(async tx=>{const snap=await tx.get(ref);if(!adViewTake(snap.data(),uid,placement))return false;tx.update(ref,{used:true,proof,proofUsed:placement!=='daily-gems'});return true;});
        if(took)return {verified:true,proof};continue;}
      await new Promise(r=>setTimeout(r,1000));
    }
    return {verified:false};
  },
  // Play counters (src/metrics.js): each valid event adds 1 to that Korean day's counter. The account
  // id is used only to check sign-in; it is not stored with the counters.
  // 2026-12-29: events carry an id; an id already counted is acknowledged again but not counted twice,
  // so a retry after a lost reply cannot double a counter. The ack lists every id the server took.
  async metric(uid,{events}){
    const list=(Array.isArray(events)?events.slice(0,METRIC_BATCH):[]).map(e=>({e,key:metricKey(e),id:typeof e?.id==='string'&&/^[a-z0-9-]{6,40}$/.test(e.id)?e.id:null})).filter(x=>x.key);
    if(!list.length)return {counted:0,ack:[]};
    return db.runTransaction(async tx=>{
      const withId=list.filter(x=>x.id),seenRefs=withId.map(x=>db.collection('metricSeen').doc(x.id));
      const snaps=seenRefs.length?await tx.getAll(...seenRefs):[],old=new Set(snaps.filter(d=>d.exists).map(d=>d.id));
      const fresh=list.filter(x=>!x.id||!old.has(x.id)),day=koreaDay(Date.now()),counts={};
      for(const x of fresh)counts[x.key]=(counts[x.key]||0)+1;
      if(fresh.length)tx.set(db.collection('stats').doc(String(day)),Object.fromEntries(Object.entries(counts).map(([k,n])=>[k,FieldValue.increment(n)])),{merge:true});
      for(const x of fresh)if(x.id)tx.set(db.collection('metricSeen').doc(x.id),{day,expireAt:new Date(Date.now()+30*864e5)}); // expireAt: for a Firestore TTL policy (not set up yet)
      return {counted:fresh.length,ack:withId.map(x=>x.id)};
    });
  },
  async claimAdReward(uid,{proof}){
    const hit=await db.collection('adViews').where('uid','==',uid).where('proof','==',String(proof)).where('proofUsed','==',false).limit(1).get();
    if(hit.empty)throw new Fail('bad-proof');
    // The proof is read again inside the transaction: two claims with one proof pay once.
    const ref=hit.docs[0].ref;
    return changeProfile(uid,async(p,tx,now)=>{const snap=await tx.get(ref);if(!proofClaim(snap.data(),uid,String(proof)))throw new Fail('bad-proof');tx.update(ref,{proofUsed:true});return {profile:adGems(p,now)};});
  },
};

export const api=onRequest({region:REGION,secrets:[PLAY_SERVICE_ACCOUNT,APPLE_KEY_ID,APPLE_ISSUER_ID,APPLE_PRIVATE_KEY],cors:false,maxInstances:20},async(req,res)=>{
  try{
    if(req.method!=='POST')throw new Fail('method',405);
    const name=req.path.replace(/^\/+/,'').split('/')[0],handler=Object.hasOwn(handlers,name)&&handlers[name];if(!handler)throw new Fail('not-found',404);
    const token=(req.get('authorization')||'').replace(/^Bearer /,'');if(!token)throw new Fail('not-signed-in',401);
    const {uid}=await auth.verifyIdToken(token);
    res.json(await handler(uid,req.body||{}));
  }catch(error){
    const status=error.status||(/not-enough-gems|invalid|daily-limit/.test(error.message)?400:500);
    if(status>=500)console.error(error);
    res.status(status).json({error:status>=500?'server':error.message});
  }
});

// AdMob calls this URL after a rewarded ad (set it as the SSV callback in the AdMob console).
export const admobSsv=onRequest({region:REGION,maxInstances:20},async(req,res)=>{
  try{
    const params=await verifyAdmob(req.originalUrl||req.url);if(!params){res.status(400).send('bad');return;}
    const uid=params.get('user_id'),placement=params.get('custom_data'),tx=params.get('transaction_id');
    if(!uid||!tx){res.status(200).send('ignored');return;}
    await db.collection('adViews').doc(tx.slice(0,200)).create({uid,placement,used:false,at:FieldValue.serverTimestamp()}).catch(()=>{});
    res.status(200).send('ok');
  }catch(error){console.error(error);res.status(500).send('error');}
});

// 2026-12-29: refunds. Google Play lists purchases that were refunded or charged back (Voided Purchases
// API); each one found in our receipts takes back what it granted, once. Apple refunds need App Store
// Server Notifications and are not handled yet. Runs every 6 hours; the last time read is kept in jobs/voided.
const receiptRef=key=>db.collection('receipts').doc(key.replace(/\//g,'_').slice(0,1400));
export async function revokeVoided(list,now=Date.now()){
  let done=0;
  for(const v of list||[]){
    const token=v?.purchaseToken;if(typeof token!=='string'||token.length<10)continue;
    const ref=receiptRef('g:'+token);
    const took=await db.runTransaction(async tx=>{
      const r=await tx.get(ref);if(!r.exists||r.data().refunded)return false;
      const {uid,productId}=r.data(),product=productById(productId);if(!product||!uid)return false;
      const uref=users(uid),u=await tx.get(uref);
      tx.set(uref,{...revoke(u.exists?u.data():emptyProfile(),product,now),updatedAt:now});
      tx.update(ref,{refunded:true,refundedAt:now});return true;
    });
    if(took)done++;
  }
  return done;
}
export const voidedPurchases=onSchedule({region:REGION,schedule:'every 6 hours',secrets:[PLAY_SERVICE_ACCOUNT]},async()=>{
  const key=JSON.parse(PLAY_SERVICE_ACCOUNT.value());
  const client=new google.auth.GoogleAuth({credentials:key,scopes:['https://www.googleapis.com/auth/androidpublisher']});
  const api=google.androidpublisher({version:'v3',auth:client}),jobRef=db.collection('jobs').doc('voided');
  const job=await jobRef.get(),since=job.exists?job.data().since:Date.now()-30*864e5;
  let token,newest=since,count=0;
  do{const {data}=await api.purchases.voidedpurchases.list({packageName:ANDROID_PACKAGE.value(),startTime:String(since),maxResults:1000,token});
    const list=data.voidedPurchases||[];count+=await revokeVoided(list);
    for(const v of list)newest=Math.max(newest,Number(v.voidedTimeMillis)||0);
    token=data.tokenPagination?.nextPageToken;}while(token);
  await jobRef.set({since:newest,checkedAt:Date.now(),revoked:count},{merge:true});
});
