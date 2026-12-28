import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyProfile, grant, revoke, payDebt, payDaily, unlockWithGems, spend, adGems, productById, publicProfile, validRunPayload, DAY_MS, AD_GEMS_PER_DAY } from '../rules.js';
const now=Date.UTC(2026,11,13,3);
test('gem packs, pass and talents grant what the catalog says',()=>{
  let p=grant(emptyProfile(),productById('tcw.gems550'),now);assert.equal(p.gems,530);
  p=grant(p,productById('tcw.travel30'),now);assert.equal(p.gems,1030);assert.equal(p.monthlyPass.expiresAt,now+30*DAY_MS);
  p=grant(p,productById('tcw.travel30'),now);assert.equal(p.monthlyPass.expiresAt,now+60*DAY_MS);
  for(const t of ['necromancer','guardian','alchemist'])p=grant(p,productById('tcw.talent.'+t),now);
  assert.deepEqual(p.unlockedTalents.sort(),['alchemist','guardian','mage','necromancer','spellblade']);
});
test('pass pays daily gems once per Korean day, never after it ends',()=>{
  let p=grant(emptyProfile(),productById('tcw.travel30'),now);const g=p.gems;
  p=payDaily(p,now);assert.equal(p.gems,g+30);p=payDaily(p,now+3600000);assert.equal(p.gems,g+30);
  p=payDaily(p,now+DAY_MS);assert.equal(p.gems,g+60);
  assert.equal(payDaily(p,now+31*DAY_MS).gems,g+60);
});
test('gem unlock, refresh spending and ad gems keep their limits',()=>{
  assert.throws(()=>unlockWithGems(emptyProfile(),'guardian'),/not-enough-gems/);
  const rich={...emptyProfile(),gems:700};assert.equal(unlockWithGems(rich,'guardian').gems,100);
  assert.throws(()=>unlockWithGems(rich,'mage'),/invalid-talent/);
  assert.throws(()=>spend(rich,{purpose:'reward-redraw',amount:1},now),/invalid-spend/);
  assert.equal(spend(rich,{purpose:'reward-redraw',amount:20},now).profile.gems,680);
  const passed=grant(rich,productById('tcw.travel30'),now);assert.equal(spend(passed,{purpose:'reward-redraw',amount:20},now).spent,0);
  assert.equal(spend(rich,{purpose:'revive',amount:50},now).profile.gems,650);assert.equal(spend(rich,{purpose:'revive',amount:100},now).profile.gems,600);
  assert.throws(()=>spend(rich,{purpose:'revive',amount:5},now),/invalid-spend/);assert.equal(spend(passed,{purpose:'revive',amount:100},now).spent,0);
  let p=emptyProfile();for(let i=0;i<AD_GEMS_PER_DAY;i++)p=adGems(p,now);assert.throws(()=>adGems(p,now),/daily-limit/);assert.ok(adGems(p,now+DAY_MS));
});
test('public profile hides server fields; journey payload is checked',()=>{
  const out=publicProfile({...emptyProfile(),adCount:3,monthlyPass:{expiresAt:5,lastDaily:2}});assert.equal(out.adCount,undefined);assert.deepEqual(out.monthlyPass,{expiresAt:5});
  assert.equal(validRunPayload('{"format":1,"death":false,"state":{}}'),true);assert.equal(validRunPayload('x'),false);
});

test('2026-12-29: a refund takes back what the purchase gave; spent gems become a debt paid from later gains',()=>{
  let p=grant(emptyProfile(),productById('tcw.gems550'),now);assert.equal(p.gems,530);
  p={...p,gems:p.gems-500};
  p=revoke(p,productById('tcw.gems550'),now);assert.equal(p.gems,0);assert.equal(p.gemDebt,500);
  p=payDebt({...p,gems:p.gems+200});assert.equal(p.gems,0);assert.equal(p.gemDebt,300);
  p=payDebt({...p,gems:p.gems+400});assert.equal(p.gems,100);assert.equal(p.gemDebt,0);
  let t=grant(emptyProfile(),productById('tcw.talent.necromancer'),now);t=revoke(t,productById('tcw.talent.necromancer'),now);
  assert.ok(!t.unlockedTalents.includes('necromancer'));assert.ok(t.unlockedTalents.includes('mage')&&t.unlockedTalents.includes('spellblade'));
  let pass=grant(emptyProfile(),productById('tcw.travel30'),now);pass=revoke(pass,productById('tcw.travel30'),now+DAY_MS);
  assert.equal(pass.monthlyPass.expiresAt,now+DAY_MS,'the pass ends now');assert.equal(pass.gems,0);
  assert.equal(publicProfile(p).gemDebt,undefined,'the debt is not shown to the app');
});
