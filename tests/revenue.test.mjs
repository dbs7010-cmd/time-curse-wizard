// Purchase, ad-reward and pass rules of the server (server/functions/rules.js), run in the main test
// suite. The server catalog is a deploy-time copy of src/catalog.js (firebase.json predeploy), so it is
// copied here first, the same way.
import test from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, readFileSync } from 'node:fs';
for(const f of ['catalog.js','achievements.js','score.js'])copyFileSync(new URL('../src/'+f,import.meta.url),new URL('../server/functions/'+f,import.meta.url));
const R=await import('../server/functions/rules.js');
const { PRODUCTS, TALENT_PRODUCTS, GEM_COSTS, DAILY_GEMS } = await import('../src/catalog.js');
const { CommerceServices } = await import('../src/services.js');
const now=Date.UTC(2026,11,25,3),DAY=R.DAY_MS;

test('every one of the nine store products grants exactly what the catalog says',()=>{
  const all=[...PRODUCTS,...TALENT_PRODUCTS];assert.equal(all.length,9);
  for(const product of all){
    const before=R.emptyProfile(),after=R.grant(before,R.productById(product.id),now);
    if(product.kind==='gems')assert.equal(after.gems,product.gems+product.bonus,product.id);
    if(product.kind==='pass'){assert.equal(after.gems,product.gems);assert.equal(after.monthlyPass.expiresAt,now+product.days*DAY);}
    if(product.kind==='talent'){assert.equal(after.gems,0);assert.ok(after.unlockedTalents.includes(product.talent));
      assert.deepEqual(R.grant(after,R.productById(product.id),now).unlockedTalents,after.unlockedTalents,'a talent never stacks');}
  }
  assert.throws(()=>R.grant(R.emptyProfile(),{kind:'mystery'},now),/unknown-product/);
});

test('a receipt grants once: same account again is a no-op, another account is refused',()=>{
  assert.equal(R.receiptDecision(null,'u1'),'new');
  assert.equal(R.receiptDecision({uid:'u1',productId:'tcw.gems550'},'u1'),'already');
  assert.equal(R.receiptDecision({uid:'u1',productId:'tcw.gems550'},'u2'),'other-account');
});

test('only a purchased Google receipt counts; pending and cancelled grant nothing',()=>{
  assert.equal(R.googlePurchaseState({purchaseState:0}),'purchased');
  assert.equal(R.googlePurchaseState({purchaseState:2}),'pending');
  assert.equal(R.googlePurchaseState({purchaseState:1}),'cancelled');
  assert.equal(R.googlePurchaseState({}),'unknown');
  const server=readFileSync(new URL('../server/functions/index.js',import.meta.url),'utf8');
  assert.match(server,/state==='pending'\)throw new Fail\('purchase-pending'/);
  assert.match(server,/state!=='purchased'\)throw new Fail\('not-purchased'\)/);
  assert.match(server,/receiptDecision\(seen\.exists\?seen\.data\(\):null,uid\)/);
});

test('the pass extends from its end, pays daily gems once a Korean day, and stops when it ends',()=>{
  const pass=R.productById('tcw.travel30');
  let p=R.grant(R.emptyProfile(),pass,now);const start=p.gems;
  p=R.payDaily(p,now);assert.equal(p.gems,start+pass.dailyGems);
  assert.equal(R.payDaily(p,now+3600000).gems,p.gems,'same Korean day pays once');
  p=R.grant(p,pass,now+10*DAY);assert.equal(p.monthlyPass.expiresAt,now+60*DAY,'a second pass adds 30 days to the end');
  const ended=R.payDaily(p,now+61*DAY);assert.equal(ended.gems,p.gems,'no daily gems after the end');
  const fresh=R.grant(ended,pass,now+70*DAY);assert.equal(fresh.monthlyPass.expiresAt,now+100*DAY,'after it ended a new pass starts now');
  assert.equal(R.spend(fresh,{purpose:'revive',amount:GEM_COSTS.revive[1]},now+71*DAY).spent,0,'the pass rises free');
  assert.equal(R.spend(ended,{purpose:'reward-redraw',amount:GEM_COSTS.refresh},now+61*DAY).spent,GEM_COSTS.refresh,'an ended pass no longer covers refreshes');
});

test('an ad gives one proof and a proof pays once, up to the daily cap',()=>{
  const view={uid:'u1',placement:'daily-gems',used:false};
  assert.equal(R.adViewTake(view,'u1','daily-gems'),true);
  assert.equal(R.adViewTake({...view,used:true},'u1','daily-gems'),false,'a used ad gives no second proof');
  assert.equal(R.adViewTake(view,'u2','daily-gems'),false);assert.equal(R.adViewTake(view,'u1','revive'),false);
  const claimed={...view,used:true,proof:'p-1',proofUsed:false};
  assert.equal(R.proofClaim(claimed,'u1','p-1'),true);
  assert.equal(R.proofClaim({...claimed,proofUsed:true},'u1','p-1'),false,'a proof pays once');
  assert.equal(R.proofClaim(claimed,'u2','p-1'),false);assert.equal(R.proofClaim(claimed,'u1',''),false);
  let p=R.emptyProfile();for(let i=0;i<R.AD_GEMS_PER_DAY;i++)p=R.adGems(p,now);
  assert.equal(p.gems,DAILY_GEMS.amount*R.AD_GEMS_PER_DAY);assert.throws(()=>R.adGems(p,now),/daily-limit/);
  const server=readFileSync(new URL('../server/functions/index.js',import.meta.url),'utf8');
  assert.match(server,/const snap=await tx\.get\(ref\);if\(!proofClaim\(/,'the proof is re-read inside the paying transaction');
  assert.match(server,/if\(!adViewTake\(snap\.data\(\),uid,placement\)\)return false/,'the ad record is taken inside a transaction');
});

test('the app shows pending and other-account purchases plainly, and never enables a button without a store price',async()=>{
  const pending=await new CommerceServices({store:{purchaseVerified:async()=>({pending:true})}}).purchase('tcw.gems550');
  assert.equal(pending.status,'pending');assert.match(pending.message,/결제가 끝나면/);
  const other=await new CommerceServices({store:{purchaseVerified:async()=>({verified:false,otherAccount:true})}}).purchase('tcw.gems550');
  assert.equal(other.status,'failed');assert.match(other.message,/다른 계정/);
  const none=await new CommerceServices({store:{products:async()=>[{id:'tcw.gems550'},{id:'tcw.gems210',localizedPrice:'₩1,900'}]}}).products();
  assert.deepEqual(none.map(p=>p.id),['tcw.gems210'],'a product with no store price is left out');
  const view=readFileSync(new URL('../trial/commerce-view.js',import.meta.url),'utf8');
  assert.match(view,/b\.disabled=true;return b;/,'buy buttons start off');
  assert.match(view,/buy\.textContent=item\.localizedPrice;buy\.disabled=false;/,'and turn on only with the live price');
  const native=readFileSync(new URL('../src/native.js',import.meta.url),'utf8');
  assert.match(native,/await Promise\.allSettled\(\[\.\.\.checking\]\);return \(await api\('restore'\)\)\.profile;/,'restore reads rights after the receipt checks');
});

test('the pricing document matches the catalog the code sells',()=>{
  const doc=readFileSync(new URL('../docs/PRICING.md',import.meta.url),'utf8'),pass=PRODUCTS.find(p=>p.kind==='pass');
  const row=doc.split('\n').find(l=>l.startsWith('| 계절 여행권(30일)'));
  assert.ok(row.includes('바로 보석 '+pass.gems)&&row.includes('매일 보석 '+pass.dailyGems),row);
  for(const p of PRODUCTS.filter(p=>p.kind==='gems'))assert.ok(doc.includes(p.recommendedKRW.toLocaleString('en-US')+'원'),p.id);
});

test('a newer cloud journey replaces the phone save only after the phone copy is kept aside',()=>{
  const app=readFileSync(new URL('../trial/app.js',import.meta.url),'utf8');
  const keep=app.indexOf("localStorage.setItem(SPRING_SAVE_KEY+'.before-cloud',mine)"),take=app.indexOf('localStorage.setItem(SPRING_SAVE_KEY,saved.run)');
  assert.ok(keep>0&&take>keep,'the local copy is written aside before the cloud copy replaces it');
});

// ---- 2026-12-25 21:14 follow-up: daily pass payouts and the pass refresh ----
const KST=9*3600000,kstAt=(y,m,d,h,mi=0)=>Date.UTC(y,m-1,d,h,mi)-KST;
const visitEveryHour=(p,pay,from,to)=>{let n=0;for(let t=from;t<to;t+=3600000){const q=pay(p,t);if(q.gems!==p.gems)n++;p=q;}return {p,n};};

test('today a 30-day pass bought at 20:00 KST pays daily gems 31 times (1,430 gems at the confirmed 500 up front)',()=>{
  const pass=R.productById('tcw.travel30'),bought=kstAt(2026,12,25,20);
  const start=R.grant(R.emptyProfile(),pass,bought),{p,n}=visitEveryHour(start,R.payDaily,bought,start.monthlyPass.expiresAt);
  assert.equal(n,31,'Korean days touched by 30×24h from 20:00');
  assert.equal(p.gems,pass.gems+31*pass.dailyGems);assert.equal(p.gems,1430,'500 + 31×30, above the 1,400 of 500 + 30×30');
});

test('draft cap: a pass pays at most one daily reward per day bought, across midnight, repeats, extension and expiry',()=>{
  const pass=R.productById('tcw.travel30'),bought=kstAt(2026,12,25,20);
  let p=R.grantCapped(R.emptyProfile(),pass,bought);
  let r=visitEveryHour(p,R.payDailyCapped,bought,p.monthlyPass.expiresAt);
  assert.equal(r.n,30);assert.equal(r.p.gems,pass.gems+30*pass.dailyGems);assert.equal(r.p.gems,1400,'with the cap the most is exactly 1,400');
  // Korean midnight: 23:59 and 00:01 are two days; the same day twice pays once.
  p=R.grantCapped(R.emptyProfile(),pass,bought);
  p=R.payDailyCapped(p,kstAt(2026,12,25,23,59));const g1=p.gems;
  assert.equal(R.payDailyCapped(p,kstAt(2026,12,25,23,59)).gems,g1,'same day twice pays once');
  p=R.payDailyCapped(p,kstAt(2026,12,26,0,1));assert.equal(p.gems,g1+pass.dailyGems,'after Korean midnight it pays again');
  // Expiry: nothing after the end, even with payouts left.
  const ended=R.payDailyCapped(p,p.monthlyPass.expiresAt+1);assert.equal(ended.gems,p.gems);
  // Extension while active adds 30 payouts to what is left; the whole 60 days pay 60 times, not 61.
  p=R.grantCapped(R.emptyProfile(),pass,bought);
  r=visitEveryHour(p,R.payDailyCapped,bought,bought+10*DAY);p=R.grantCapped(r.p,pass,bought+10*DAY);
  assert.equal(p.monthlyPass.allowance,30-r.n+30);
  const rest=visitEveryHour(p,R.payDailyCapped,bought+10*DAY,p.monthlyPass.expiresAt);
  assert.equal(r.n+rest.n,60);assert.equal(rest.p.gems,2*pass.gems+60*pass.dailyGems);
  // A pass bought after the last one ended starts a fresh 30.
  const again=R.grantCapped(rest.p,pass,rest.p.monthlyPass.expiresAt+5*DAY);assert.equal(again.monthlyPass.allowance,30);assert.equal(again.monthlyPass.paid,0);
  // An older pass saved without a count is read as a fresh 30-day pass.
  const legacy={...R.emptyProfile(),monthlyPass:{expiresAt:bought+30*DAY,lastDaily:null}};
  assert.equal(R.payDailyCapped(legacy,bought).monthlyPass.paid,1);
  // The server still uses today's rule until the price is settled.
  const server=readFileSync(new URL('../server/functions/index.js',import.meta.url),'utf8');
  assert.match(server,/let p=payDaily\(/);assert.doesNotMatch(server,/payDailyCapped/);
});

test('with an active pass every refresh is free, the second one too, with no gems left',async()=>{
  const { refreshMode } = await import('../src/services.js');
  const { step, newRun } = await import('../src/engine.js');
  const pass=R.productById('tcw.travel30'),t=kstAt(2026,12,25,21);
  const withPass={...R.grant(R.emptyProfile(),pass,t),gems:0},noPass={...R.emptyProfile(),gems:0};
  assert.equal(refreshMode({stage:2,reward:{rerolls:1}},withPass,t),'free','first: the run’s own free refresh');
  assert.equal(refreshMode({stage:2,reward:{rerolls:0}},withPass,t),'pass','second: free through the pass');
  assert.equal(refreshMode({stage:2,reward:{rerolls:0}},noPass,t),'gems');
  assert.equal(refreshMode({stage:0,reward:{rerolls:1}},noPass,t),'free');assert.equal(refreshMode({stage:0,reward:{rerolls:0}},noPass,t),'gems');
  // The ledger charges 0 with the pass, even at 0 gems; without it, 0 gems is refused.
  const spent=R.spend(withPass,{purpose:'reward-redraw',amount:GEM_COSTS.refresh},t);assert.equal(spent.spent,0);assert.equal(spent.profile.gems,0);
  assert.throws(()=>R.spend(noPass,{purpose:'reward-redraw',amount:GEM_COSTS.refresh},t),/not-enough-gems/);
  // The app's path for the second refresh: the ledger answers spent with 0, then the run refreshes.
  const ledger={spendGems:async b=>({spent:true,profile:R.publicProfile(R.spend(withPass,b,t).profile)})};
  const res=await new CommerceServices({ledger}).gemRefresh();assert.equal(res.status,'spent');assert.equal(res.profile.gems,0);
  // A real reward screen past the first spring: free refresh used, then a second (gem-path) refresh works.
  const {choosePolicy}=await import('./policy.mjs');
  let s=newRun(4242,'mage',2);
  for(let i=0;i<3000&&!(s.scene==='reward'&&s.stage>0&&['skill','item'].includes(s.reward.kind));i++)s=step(s,s.scene==='threshold'?{type:'ascend'}:choosePolicy(s,0,{revive:true})).state;
  assert.equal(s.scene,'reward');const first=step(s,{type:'reroll',paid:true}).state;assert.equal(first.reward.rerolls,0);
  const second=step(first,{type:'reroll',gems:true}).state;assert.equal(second.scene,'reward');
  const app=readFileSync(new URL('../trial/app.js',import.meta.url),'utf8');
  assert.match(app,/mode==='pass'\?'여행권 · 무료'/,'the button says free with the pass');
  assert.match(app,/if\(refreshMode\(state,profile\)==='free'\)\{await act\(\{type:'reroll',paid:state\.stage>0\}\);return;\}/);
});

test('the catalog carries the prices confirmed on 2026-12-25, and the document lists the same',()=>{
  const want={'tcw.gems210':[1900,200,0],'tcw.gems550':[4900,500,30],'tcw.gems2200':[19000,1900,250],'tcw.gems4600':[39000,3900,600],'tcw.gems12000':[99000,9900,2100]};
  for(const [id,[krw,gems,bonus]] of Object.entries(want)){const p=R.productById(id);assert.deepEqual([p.recommendedKRW,p.gems,p.bonus],[krw,gems,bonus],id);}
  const pass=R.productById('tcw.travel30');assert.deepEqual([pass.recommendedKRW,pass.gems,pass.dailyGems,pass.days],[12900,500,30,30]);
  for(const t of ['guardian','necromancer','alchemist'])assert.equal(R.productById('tcw.talent.'+t).recommendedKRW,5900);
  assert.equal(GEM_COSTS.talent,600);assert.equal(GEM_COSTS.refresh,20);assert.deepEqual(GEM_COSTS.revive,[50,100]);assert.deepEqual(DAILY_GEMS,{amount:10,limit:15});assert.equal(R.AD_GEMS_PER_DAY,DAILY_GEMS.limit,'the server cap is the catalog limit');
  const doc=readFileSync(new URL('../docs/PRICING.md',import.meta.url),'utf8');
  for(const row of ['| 작은 보석 주머니 | 보석 200 | 1,900원 |','| 푸른 보석 주머니 | 보석 500 + 30 | 4,900원 |','| 숲빛 보석 상자 | 보석 1,900 + 250 | 19,000원 |','| 황동 보석 궤짝 | 보석 3,900 + 600 | 39,000원 |','| 별빛 보석 금고 | 보석 9,900 + 2,100 | 99,000원 |'])assert.ok(doc.includes(row),row);
  assert.ok(doc.includes('바로 보석 500 · 매일 보석 30 | 12,900원 |'));assert.ok(doc.includes('5,900원 |'));
});

// 2026-12-25 (계속 진행): the shop's ad card counts down the server's daily cap, and a spend short of
// gems is reported as short (the app then opens the shop with what is missing).
test('ad gems left follows the server count for the Korean day, and a capped ad is not shown',async()=>{
  const { adGemsLeft, gemShortfall, koreaDay } = await import('../src/services.js');
  assert.equal(koreaDay(now),R.koreaDay(now),'client and server agree on the day');
  assert.equal(adGemsLeft({},now),DAILY_GEMS.limit);
  let p=R.emptyProfile();for(let i=0;i<DAILY_GEMS.limit;i++){assert.equal(adGemsLeft(p,now),DAILY_GEMS.limit-i);p=R.adGems(p,now);}
  assert.equal(adGemsLeft(p,now),0);assert.throws(()=>R.adGems(p,now),/daily-limit/);
  assert.equal(adGemsLeft(p,now+DAY),DAILY_GEMS.limit,'a new Korean day starts over');
  let shown=0;const svc=new CommerceServices({ads:{showRewarded:async()=>{shown++;return {completed:true,verified:true,proof:'x'};}},ledger:{claimAdReward:async()=>{throw new Error('daily-limit');}}});
  const capped=await svc.dailyGems({...p,adDay:koreaDay()});assert.equal(capped.status,'limit');assert.equal(shown,0,'no ad is shown once the day is used up');
  const late=await svc.dailyGems(null);assert.equal(late.status,'limit');assert.equal(shown,1,'the server cap still answers plainly');
  assert.equal(gemShortfall({gems:5},GEM_COSTS.refresh,now),GEM_COSTS.refresh-5);
  assert.equal(gemShortfall({gems:50},GEM_COSTS.refresh,now),0);
  assert.equal(gemShortfall({gems:0,monthlyPass:{expiresAt:now+DAY}},GEM_COSTS.refresh,now),0,'the pass pays');
  const short=await new CommerceServices({ledger:{spendGems:async()=>{throw new Error('not-enough-gems');}}}).gemRefresh();assert.equal(short.status,'short');
});
