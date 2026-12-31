// Native app services (Google Play / App Store builds made with Capacitor).
// In a browser this module returns nothing and the game keeps its web behaviour:
// no purchases, no ads, no sign-in. Nothing here pretends a purchase or an ad worked;
// every right (gems, talents, pass) comes back from the server after it checked the receipt.
import { NATIVE_CONFIG } from './native-config.js';
import { PRODUCTS, TALENT_PRODUCTS } from './catalog.js';
import { tokenOwner } from './run-slot.js';

const cap=globalThis.Capacitor;
export const isNative=Boolean(cap?.isNativePlatform?.());
export const platform=isNative?cap.getPlatform():'web';
const plugin=name=>cap?.registerPlugin?cap.registerPlugin(name):cap?.Plugins?.[name];

// ---- Account (Firebase Authentication: Google and Apple sign-in) ----
const Auth=isNative?plugin('FirebaseAuthentication'):null;
export const account={
  available:Boolean(Auth),
  async current(){if(!Auth)return null;try{return (await Auth.getCurrentUser()).user||null;}catch{return null;}},
  async signIn(provider){if(!Auth)throw new Error('이 기기는 로그인 불가');const result=provider==='apple'?await Auth.signInWithApple():await Auth.signInWithGoogle({useCredentialManager:false});return result.user||null;},
  async signOut(){if(Auth)await Auth.signOut();},
  async token(){if(!Auth)return null;try{return (await Auth.getIdToken()).token||null;}catch{return null;}},
};

// ---- Server (Firebase Cloud Functions, see server/functions) ----
// owner: the account this call is for. If someone else has signed in meanwhile, nothing is sent.
async function api(path,body={},owner=null){
  if(!NATIVE_CONFIG.apiBase)throw new Error('server-not-configured');
  const token=await account.token();if(!token)throw new Error('not-signed-in');
  if(owner&&(tokenOwner(token)||(await account.current())?.uid)!==owner)throw new Error('account-changed');
  const response=await fetch(NATIVE_CONFIG.apiBase.replace(/\/$/,'')+'/'+path,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+token},body:JSON.stringify({...body,platform})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||('server-'+response.status));
  return data;
}
export const cloud={
  profile:owner=>api('profile',{},owner),
  loadRun:owner=>api('loadRun',{},owner),
  saveRun:(run,savedAt,owner)=>api('saveRun',{run,savedAt},owner),
  leaderboard:()=>api('leaderboard'),
  deleteAccount:()=>api('deleteAccount'),
  metric:events=>api('metric',{events}),
};

// ---- Purchases (cordova-plugin-purchase: Google Play Billing and StoreKit) ----
function createStore(){
  const Cdv=globalThis.CdvPurchase;if(!Cdv)return null;
  const {store,ProductType,Platform}=Cdv,target=platform==='ios'?Platform.APPLE_APPSTORE:Platform.GOOGLE_PLAY;
  const all=[...PRODUCTS,...TALENT_PRODUCTS];
  store.register(all.map(p=>({id:p.id,platform:target,type:p.kind==='talents'||p.kind==='talent'?ProductType.NON_CONSUMABLE:ProductType.CONSUMABLE})));
  const waiting=new Map(),checking=new Set();
  const consumable=id=>{const p=all.find(x=>x.id===id);return Boolean(p)&&p.kind!=='talent'&&p.kind!=='talents';};
  // Every approved transaction goes to the server first; only a verified one is finished.
  store.when().approved(transaction=>{
    const job=(async()=>{
      const id=transaction.products?.[0]?.id,pending=waiting.get(id);
      try{
        const receipt=platform==='ios'?{transactionId:transaction.transactionId,jws:transaction.nativePurchase?.jwsRepresentation||transaction.parentReceipt?.nativeData?.appStoreReceipt}:{purchaseToken:transaction.purchaseId||transaction.nativePurchase?.purchaseToken,orderId:transaction.transactionId};
        const result=await api('verifyPurchase',{productId:id,receipt});
        if(result.verified){await transaction.finish();pending?.resolve({verified:true,profile:result.profile});}
        else pending?.resolve({verified:false});
      }catch(error){
        const code=String(error?.message||'');
        // Still waiting at the store (e.g. cash payment): leave it open; it comes back here once paid.
        if(code==='purchase-pending')pending?.resolve({pending:true});
        // Already granted to another account. A consumable is closed so this device can buy that
        // pack again; nothing is granted here. A talent stays open for its owner's restore.
        else if(code==='receipt-used'){if(consumable(id))await transaction.finish().catch(()=>{});pending?.resolve({verified:false,otherAccount:true});}
        else pending?.reject(error);
      }
      finally{waiting.delete(id);}
    })();
    checking.add(job);job.finally(()=>checking.delete(job));
  });
  const ready=store.initialize([target]).catch(()=>{});
  return {
    async products(){await ready;return all.map(p=>store.get(p.id,target)).filter(Boolean).map(p=>({id:p.id,localizedPrice:p.pricing?.price||''})).filter(p=>p.localizedPrice);},
    async purchaseVerified({id}){
      await ready;const product=store.get(id,target),offer=product?.getOffer();if(!offer)throw new Error('no-offer');
      return new Promise((resolve,reject)=>{waiting.set(id,{resolve,reject});offer.order().then(error=>{if(error){waiting.delete(id);if(error.code===Cdv.ErrorCode.PAYMENT_CANCELLED)resolve({cancelled:true});else reject(error);}});});
    },
    // Restore asks the store for owned and unfinished purchases; each comes through 'approved' and
    // is checked by the server. The account is read only after those checks have finished.
    async restoreVerifiedEntitlements(){await ready;await store.restorePurchases();await new Promise(r=>setTimeout(r,300));await Promise.allSettled([...checking]);return (await api('restore')).profile;},
  };
}

// ---- Rewarded ads (AdMob) ----
function createAds(){
  const AdMob=plugin('AdMob');if(!AdMob)return null;
  const unit=NATIVE_CONFIG.admob?.[platform]?.rewarded;if(!unit)return null;
  const ready=AdMob.initialize({initializeForTesting:Boolean(NATIVE_CONFIG.admob.testing)}).catch(()=>{});
  return {
    async showRewarded({placement}){
      await ready;
      // 2026-12-29 (iOS 준비): ask once for tracking (App Tracking Transparency) before the first ad on iOS.
      // A refusal changes nothing in the game; ads still play, unpersonalised.
      if(platform==='ios'){try{const st=await AdMob.trackingAuthorizationStatus();if(st?.status==='notDetermined')await AdMob.requestTrackingAuthorization();}catch(_){}}
      let rewarded=false;const listener=await AdMob.addListener('onRewardedVideoAdReward',()=>{rewarded=true;});
      try{
        const user=await account.current();
        await AdMob.prepareRewardVideoAd({adId:unit,isTesting:Boolean(NATIVE_CONFIG.admob.testing),ssv:user?{userId:user.uid,customData:placement}:undefined});
        await AdMob.showRewardVideoAd();
        if(!rewarded)return {completed:false};
        // AdMob tells the server directly (server-side verification); the server hands out a
        // one-time proof only when that callback arrived for this user and placement.
        const result=await api('adReward',{placement});
        return {completed:true,verified:Boolean(result.verified),proof:result.proof};
      }finally{listener?.remove?.();}
    },
  };
}

// ---- Gem ledger (server side) ----
const ledger={
  async unlockTalent({talent}){return (await api('unlockTalent',{talent})).profile;},
  async spendGems({purpose,amount}){return api('spendGems',{purpose,amount});},
  async claimAdReward({proof}){return (await api('claimAdReward',{proof})).profile;},
  async claimClear({runId}){return api('claimClear',{runId});},
};

export function nativeServices(){
  if(!isNative)return {};
  return {store:createStore(),ads:createAds(),ledger:NATIVE_CONFIG.apiBase?ledger:null};
}
