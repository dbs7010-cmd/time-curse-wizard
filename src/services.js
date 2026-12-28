import { GEM_COSTS, DAILY_GEMS } from './catalog.js';
export const PROFILE_KEY='tcw.account-rights.v1';
export const FREE_TALENTS=['mage','spellblade'];
export function emptyProfile(){return {version:1,gems:0,unlockedTalents:[...FREE_TALENTS],removeAds:false,monthlyPass:null};}
export function normalizeProfile(value){return {...value,unlockedTalents:[...new Set([...FREE_TALENTS,...value.unlockedTalents])]};}
export function refreshWithoutAd(profile,now=Date.now()){return profile.removeAds||Boolean(profile.monthlyPass?.expiresAt>now);}
// Journey refresh (as in the reference's structure): free in the first act, gems afterwards.
// An active monthly pass covers the refresh. Its exact terms are not decided yet.
export function refreshIncluded(profile,now=Date.now()){return Boolean(profile.monthlyPass?.expiresAt>now);}
// How the reward refresh is paid, for the button label and the tap. First spring: one free refresh
// per reward. An active 계절 여행권: every refresh is free (the first through the run's own free
// refresh, the rest through the server ledger, which charges 0 while the pass is active). Otherwise
// gems at the catalog price.
export function refreshMode(state,profile,now=Date.now()){
  const left=(state?.reward?.rerolls??0)>0;
  if(state?.stage===0&&left)return 'free';
  if(refreshIncluded(profile||{},now))return left?'free':'pass';
  return 'gems';
}
// Ad gems left today, from the server's own count on the profile (adDay is the Korean day number the
// server writes, adCount the claims that day). The server still decides; this only keeps the button
// from offering an ad that could no longer pay.
export function koreaDay(now=Date.now()){return Math.floor((now+9*3600000)/86400000);}
export function adGemsLeft(profile,now=Date.now()){return Math.max(0,DAILY_GEMS.limit-(profile?.adDay===koreaDay(now)?profile.adCount||0:0));}
// Gems still missing for a spend (0 when there is enough, or an active pass pays it).
export function gemShortfall(profile,cost,now=Date.now()){if(refreshIncluded(profile||{},now))return 0;return Math.max(0,cost-(profile?.gems||0));}
export function validProfile(value){return Boolean(value&&value.version===1&&Number.isSafeInteger(value.gems)&&value.gems>=0&&Array.isArray(value.unlockedTalents)&&value.unlockedTalents.includes('mage')&&value.unlockedTalents.every(id=>['mage','spellblade','guardian','necromancer','alchemist'].includes(id))&&typeof value.removeAds==='boolean'&&(value.monthlyPass==null||(Number.isSafeInteger(value.monthlyPass.expiresAt)&&value.monthlyPass.expiresAt>=0)));}
export class CommerceServices {
  constructor({ads=null,store=null,ledger=null}={}){this.ads=ads;this.store=store;this.ledger=ledger;}
  async products(){
    if(!this.store?.products)return [];
    try{return (await this.store.products()).filter(item=>typeof item.id==='string'&&typeof item.localizedPrice==='string');}catch(_){return [];}
  }
  async purchase(id){
    if(!this.store?.purchaseVerified)return {status:'unavailable',message:'상점 결제 준비 중 · 결제·차감 없음'};
    try{const result=await this.store.purchaseVerified({id});if(result?.cancelled)return {status:'cancelled',message:'구매 취소'};if(result?.pending)return {status:'pending',message:'결제 확인 중 · 완료되면 보석 지급'};if(result?.otherAccount)return {status:'failed',message:'다른 계정에서 이미 받은 구매 · 처음 구매한 계정으로 로그인'};if(!result?.verified||!validProfile(result?.profile))return {status:'failed',message:'구매 확인 실패 · 지급 없음'};return {status:'purchased',profile:normalizeProfile(result.profile)};}
    catch(_){return {status:'failed',message:'상점 연결 실패 · 구매 복원으로 다시 확인'};}
  }
  async unlockTalent(talent){
    if(!['guardian','necromancer','alchemist'].includes(talent))return {status:'invalid',message:'유료 해금 대상 재능이 아닙니다.'};
    if(!this.ledger?.unlockTalent)return {status:'unavailable',message:'재능 해금 준비 중 · 차감 없음'};
    try{const result=await this.ledger.unlockTalent({talent});if(!validProfile(result))return {status:'failed',message:'해금 권한 확인 실패'};return {status:'unlocked',profile:normalizeProfile(result)};}
    catch(_){return {status:'failed',message:'재능 열기 실패 · 보석 내역 확인'};}
  }
  async dailyGems(profileNow=null){
    if(!this.ads||!this.ledger?.claimAdReward)return {status:'unavailable',message:'보석 광고 준비 중 · 여정은 계속 가능'};
    if(profileNow&&adGemsLeft(profileNow)===0)return {status:'limit',message:'오늘 광고 보석 완료 · 내일 다시'};
    try{const reward=await this.ads.showRewarded({placement:'daily-gems'});if(!reward?.completed||!reward?.verified)return {status:'cancelled',message:'광고 시청 미완료'};const profile=await this.ledger.claimAdReward({proof:reward.proof,placement:'daily-gems'});if(!validProfile(profile))throw new Error('Invalid reward');return {status:'earned',profile:normalizeProfile(profile)};}
    catch(e){if(/daily-limit/.test(String(e?.message)))return {status:'limit',message:'오늘 광고 보석 완료 · 내일 다시'};return {status:'failed',message:'광고 보상 확인 실패 · 보석 변동 없음'};}
  }
  async rewardedRefresh(){
    if(!this.ads)return {status:'unavailable',message:'광고 불러오기 실패 · 지금 보상은 그대로 선택 가능'};
    try{const result=await this.ads.showRewarded({placement:'reward-redraw'});return result?.completed===true&&result?.verified===true?{status:'earned',proof:result.proof}:{status:'cancelled',message:'시청 미완료 · 보상 그대로'};}
    catch(_){return {status:'failed',message:'광고 연결 실패 · 지금 보상으로 계속'};}
  }
  // A rise after falling: an ad (placement 'revive'), or gems through the ledger. The pass rises
  // free. Without ads on this device (the web preview) nothing is shown and the rise is free.
  async adRevive(){
    if(!this.ads)return {status:'earned',preview:true};
    try{const r=await this.ads.showRewarded({placement:'revive'});return r?.completed?{status:'earned'}:{status:'cancelled',message:'광고 미완료 · 일어서기 실패'};}
    catch(_){return {status:'failed',message:'광고 불러오기 실패'};}
  }
  async gemRevive(amount){
    if(!this.ledger?.spendGems)return {status:'unavailable',message:'보석 부활 · 앱 로그인 필요'};
    try{const result=await this.ledger.spendGems({purpose:'revive',amount});if(!result?.spent||!validProfile(result.profile))return {status:'failed',message:'보석 사용 확인 실패'};return {status:'spent',profile:normalizeProfile(result.profile)};}
    catch(e){return {status:'failed',message:/not-enough/.test(String(e?.message))?'보석 부족':'보석 사용 실패'};}
  }
  // Gem refresh: the server ledger decides the cost and deducts it. Without a ledger nothing is spent.
  async gemRefresh(){
    if(!this.ledger?.spendGems)return {status:'unavailable',message:'보석 새로고침 준비 중 · 차감 없음'};
    try{const result=await this.ledger.spendGems({purpose:'reward-redraw',amount:GEM_COSTS.refresh});if(!result?.spent||!validProfile(result.profile))return {status:'failed',message:'보석 사용 확인 실패 · 보상 그대로'};return {status:'spent',profile:normalizeProfile(result.profile)};}
    catch(e){if(/not-enough/.test(String(e?.message)))return {status:'short',message:'보석 부족'};return {status:'failed',message:'보석 사용 실패 · 보석 내역 확인'};}
  }
  // Gems for achievements at an ending: only the server ledger grants them.
  async claimClear(runId){
    if(!this.ledger?.claimClear)return {status:'unavailable'};
    try{const r=await this.ledger.claimClear({runId});if(!validProfile(r?.profile))throw new Error('bad');return {status:'granted',gems:r.gems||0,daily:r.daily||0,fresh:r.fresh||[],profile:normalizeProfile(r.profile)};}
    catch(_){return {status:'failed'};}
  }
  async restore(){
    if(!this.store)return {status:'unavailable',message:'구매 복원 미연결 · 결제 없음'};
    try{const result=await this.store.restoreVerifiedEntitlements();if(!validProfile(result))return {status:'failed',message:'구매 권한 확인 실패'};return {status:'restored',profile:normalizeProfile(result)};}
    catch(_){return {status:'failed',message:'구매 내역 확인 실패 · 기존 권한 유지'};}
  }
}
