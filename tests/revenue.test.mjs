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
