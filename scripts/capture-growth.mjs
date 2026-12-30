// 2026-12-30 (민건님 17:52 성장 루프): continuous captures of a new run played by tapping trial/play.html (CI only:
// .github/workflows/screens-capture.yml on a branch whose name holds "growth").
// A: 마법사 from the title: 시간의 흔적 → first fight (기본 공격 · 기본 방어 · 빈 칸) → reward (분류 · 숫자) → free refresh →
//    reload keeps the cards → a skill from the reward → second fight → 정보 (흔적 · 4 stats · 특성 Lv/7 · detail).
// B: 마법기사, another seed: its own 흔적 numbers and its own two basic slots.
// C: 시간 매듭 (TEST FIXTURE: two traits set to Lv7 by the engine, saved and resumed): the card, then the guard button changed.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const ROOT=process.env.APP_URL||'http://127.0.0.1:3001',OUT=process.env.OUT||'screens-growth',PLAY=ROOT+'/trial/play.html?debug=1';
const [VW,VH]=(process.env.VIEWPORT||'390x844').split('x').map(Number);
await mkdir(OUT,{recursive:true});
const browser=await chromium.launch(),report={viewport:VW+'x'+VH,screens:[],errors:[],checks:{}};
const ready=page=>page.waitForFunction("document.body.dataset.phase==='ready'&&!document.querySelector('#scene-curtain.on')",null,{timeout:30000});
const state=page=>page.evaluate('trialInspection.state()');
let n=0;
async function shot(page,name,note=''){await page.waitForTimeout(350);const file=String(++n).padStart(2,'0')+'-'+name;await page.screenshot({path:OUT+'/'+file+'.png'});
  const s=await state(page).catch(()=>null);report.screens.push({file,note,scene:s?.scene,node:s?.node,fate:s?.fate||null,actives:s?Object.keys(s.build?.actives||{}):null,passives:s?.build?.passives||null,offers:s?.reward?.offers||null});console.log('SHOT',file,note);}
async function open(seed,motion='reduce'){const context=await browser.newContext({viewport:{width:VW,height:VH},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:motion,...(motion==='reduce'?{}:{recordVideo:{dir:OUT+'/video-'+seed,size:{width:VW,height:VH}}})});
  await context.addInitScript(`crypto.getRandomValues=a=>{a.fill(${seed});return a;}`);await context.addInitScript('globalThis.process??={env:{}};');
  const page=await context.newPage();page.on('pageerror',e=>report.errors.push(String(e)));await page.goto(PLAY,{waitUntil:'networkidle'});await ready(page);return {context,page};}
async function start(page,talent){
  await page.locator('#new-journey').click();await page.waitForTimeout(300);
  await page.locator('.talent-card[data-talent="'+talent+'"]').click();await page.locator('#talent-next').click();await page.waitForTimeout(300);
  await page.locator('#start-journey').click();await page.waitForTimeout(600);
  for(let i=0;i<40;i++){if(await page.evaluate("Boolean(trialInspection.state()?.scene)"))break;const b=page.locator('.prologue-skip:visible, #begin-journey:visible').first();if(await b.count())await b.click().catch(()=>{});await page.waitForTimeout(500);}
  await ready(page);
}
const text=(page,sel)=>page.evaluate(sel=>[...document.querySelectorAll(sel)].map(e=>e.textContent.trim()),sel);
async function act(page,a){const panel='#action-panel';
  if(a.type==='battle')await page.locator(`${panel} [data-skill="${a.id}"], #player-status [data-skill="${a.id}"]`).first().click({timeout:8000});
  else if(a.type==='take'){await page.locator(`${panel} .reward-option`).nth(a.index).click();if(await page.locator('#confirm-reward:not([disabled])').count())await page.locator('#confirm-reward').click();}
  else if(a.type==='choose')await page.locator(`[data-choice="${a.index}"]`).click();
  else if(a.type==='restReward')await page.locator('#pass-reward').click();
  else if(a.type==='raise')await page.locator('#raise-corpse').click();
  else if(a.type==='leave')await page.locator('#leave-shop').click();
  else if(a.type==='startShard')await page.locator(`${panel} .reward-option`).nth(a.index).click();
  else throw new Error('tap '+a.type);
  await ready(page);}
async function tapUntil(page,until,limit=80){
  for(let i=0;i<limit;i++){const s=await state(page);if(new Function('s','return '+until)(s))return true;
    const a=await page.evaluate(async()=>{const {choosePolicy}=await import('../tests/policy.mjs');return choosePolicy(trialInspection.state(),0,{revive:true});});await act(page,a);}
  return false;
}
async function hold(page,locator){const b=await locator.boundingBox();if(!b)return false;await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.waitForTimeout(700);await page.mouse.up();await page.waitForTimeout(300);return true;}
try{
  // A. 마법사, from the title, every step tapped.
  {const {page,context}=await open(71,'no-preference');
    await start(page,'mage');
    const fateA=await page.evaluate(async()=>{const E=await import('../src/engine.js'),F=await import('../src/fate.js');const s=trialInspection.state();return E.startShardOffers(s).map(id=>({id,...F.fateInfo(s,id.slice(5))}));});
    report.checks.fateMage={cards:fateA,actives:Object.keys((await state(page)).build.actives),slots:await text(page,'.slot-dock .slot-caption'),slotNames:await text(page,'.slot-dock .slot-name')};
    await shot(page,'mage-fate','시간의 흔적 3장 · 아래 칸: 기본 공격 · 기본 방어 · 빈 칸 3');
    const before=(await state(page)).player;await act(page,{type:'startShard',index:0});const after=(await state(page)).player;
    report.checks.fateApplied={picked:fateA[0].id,stats:fateA[0].stats,before:{power:before.power,armor:before.armor,crit:before.crit,evade:before.evade,maxHp:before.maxHp},after:{power:after.power,armor:after.armor,crit:after.crit,evade:after.evade,maxHp:after.maxHp}};
    await shot(page,'mage-story','흔적을 고른 뒤 첫 장면');
    await tapUntil(page,"s.scene==='battle'",6);
    report.checks.battle1={roles:await text(page,'.skill-grid .slot-role'),names:await text(page,'.skill-grid .skill-name')};
    await shot(page,'mage-battle-1','첫 전투: 기본 공격 · 기본 방어 · 빈 칸');
    await tapUntil(page,"s.scene==='reward'",40);
    const r1=await state(page);report.checks.reward1={offers:r1.reward.offers,cats:await text(page,'#action-panel .reward-option .reward-rarity'),lines:await text(page,'#action-panel .reward-option .card-lines'),refresh:await text(page,'#reroll-reward small')};
    await shot(page,'mage-reward-1','첫 승리 보상 3장: 분류와 숫자 · 새로고침 무료 1회');
    await page.locator('#reroll-reward').click();await ready(page);
    const r2=await state(page);report.checks.refresh={before:r1.reward.offers,after:r2.reward.offers,changed:JSON.stringify(r1.reward.offers)!==JSON.stringify(r2.reward.offers),rerolls:r2.reward.rerolls,label:await text(page,'#reroll-reward small'),cats:await text(page,'#action-panel .reward-option .reward-rarity')};
    await shot(page,'mage-reward-refreshed','새로고침 뒤: 새 카드 · 무료 0회');
    await page.reload({waitUntil:'networkidle'});await ready(page);await page.locator('#resume-journey').click();await ready(page);
    const r3=await state(page);report.checks.reload={same:JSON.stringify(r3.reward?.offers)===JSON.stringify(r2.reward.offers),rerolls:r3.reward?.rerolls,label:await text(page,'#reroll-reward small')};
    await shot(page,'mage-reward-reloaded','페이지 새로고침 · 이어 걷기: 같은 카드, 무료 0회 그대로');
    const pick=await page.evaluate(()=>[...document.querySelectorAll('#action-panel .reward-option')].findIndex(b=>/기술/.test(b.dataset.cat||'')));
    const pickCat=pick>=0?(await text(page,'#action-panel .reward-option .reward-rarity'))[pick]:null;
    if(pick>=0)await act(page,{type:'take',index:pick});else await act(page,{type:'take',index:0});
    report.checks.learned={category:pickCat,actives:Object.keys((await state(page)).build.actives)};
    await tapUntil(page,"s.scene==='battle'",10);
    report.checks.battle2={roles:await text(page,'.skill-grid .slot-role'),names:await text(page,'.skill-grid .skill-name')};
    await shot(page,'mage-battle-2','다음 전투: 배운 기술이 세 번째 칸에 · 공통/직업 표시');
    await tapUntil(page,"s.scene==='reward'",40);
    const r4=await state(page);const item=r4.reward.offers.findIndex(id=>id.startsWith('gear:'));
    report.checks.reward2={offers:r4.reward.offers,cats:await text(page,'#action-panel .reward-option .reward-rarity'),lines:await text(page,'#action-panel .reward-option .card-lines')};
    await shot(page,'mage-reward-2','두 번째 보상: 물품 = 능력치 + 특성 Lv');
    if(item>=0){const p0=r4.player;await act(page,{type:'take',index:item});const p1=(await state(page)).player;report.checks.itemTaken={id:r4.reward.offers[item],before:{power:p0.power,crit:p0.crit,evade:p0.evade,maxHp:p0.maxHp,armor:p0.armor},after:{power:p1.power,crit:p1.crit,evade:p1.evade,maxHp:p1.maxHp,armor:p1.armor},passives:(await state(page)).build.passives};}
    else await act(page,{type:'take',index:0});
    await page.evaluate(()=>document.querySelector('#tabbar [data-tab="bag"]')?.click());await page.waitForTimeout(500);
    report.checks.info={omen:await text(page,'#details .pi-omen'),stats:await text(page,'#details .pi-stat'),badges:await text(page,'#details .pi-badge'),roles:await text(page,'#details .pi-role')};
    await shot(page,'mage-info','정보: 흔적 · 공격/방어/치명/회피 · 기술 역할 · 특성 Lv/7');
    const trait=page.locator('#details .pi-grid').nth(1).locator('.pi-tile').first();
    if(await hold(page,trait)){report.checks.traitTip=await text(page,'#tip');await shot(page,'mage-info-trait','특성 상세: Lv1~7 · 공명 짝과 조건');}
    await page.evaluate(()=>{document.querySelector('#tip')?.close?.();document.querySelector('#details')?.close?.();});
    await context.close();}
  // B. 마법기사, another run: its own 흔적 numbers and its own basic slots.
  {const {page,context}=await open(72);
    await start(page,'spellblade');
    const fateB=await page.evaluate(async()=>{const E=await import('../src/engine.js'),F=await import('../src/fate.js');const s=trialInspection.state();return E.startShardOffers(s).map(id=>({id,...F.fateInfo(s,id.slice(5))}));});
    report.checks.fateBlade={cards:fateB,slots:await text(page,'.slot-dock .slot-caption'),slotNames:await text(page,'.slot-dock .slot-name')};
    await shot(page,'blade-fate','마법기사 · 다른 판: 같은 흔적, 다른 숫자');
    await act(page,{type:'startShard',index:0});await tapUntil(page,"s.scene==='battle'",6);
    report.checks.bladeBattle={roles:await text(page,'.skill-grid .slot-role'),names:await text(page,'.skill-grid .skill-name')};
    await shot(page,'blade-battle-1','마법기사 첫 전투: 기본 공격 비전베기 · 기본 방어 받아치기');
    // Old saves: a v2 save and this growth save both decode.
    report.checks.saves=await page.evaluate(async()=>{const E=await import('../src/engine.js'),J=await import('./journey.js');
      const g=trialInspection.state(),v2=E.newRun(5,'mage',2,1,{growth:false});
      const dg=J.decodeSpringSave(J.encodeSpringSave(g,{enemyId:g.battle?.enemyId||null})),dv=J.decodeSpringSave(J.encodeSpringSave(v2,{}));
      return {growth:Boolean(dg)&&E.validRun(dg.state||dg),v2:Boolean(dv)&&E.validRun(dv.state||dv),v2StartCards:E.startShardOffers(dv.state||dv).slice(0,3)};});
    await context.close();}
  // C. 시간 매듭 (TEST FIXTURE). The engine sets 빙결 (frostHeart) + 공명 (resonance) to Lv7, walks to the next battle reward and saves;
  // the page resumes it from the title and every step after is a tap.
  {const {page,context}=await open(73,'no-preference');
    const ok=await page.evaluate(async()=>{const E=await import('../src/engine.js'),J=await import('./journey.js'),{choosePolicy}=await import('../tests/policy.mjs');
      let s=E.newRun(73,'mage',2,1);s=E.step(s,{type:'startShard',index:0}).state;s.build.passives.resonance=7;s.build.passives.frostHeart=7;
      let foe=null;for(let i=0;i<300&&!(s.scene==='reward'&&s.reward.offers.includes('merge:pair:frostShell'));i++){if(s.battle)foe=s.battle.enemyId;s=E.step(s,s.scene==='reward'?{type:'restReward'}:choosePolicy(s,0,{revive:true})).state;}
      if(!(s.scene==='reward'&&s.reward.offers.includes('merge:pair:frostShell')))return false;const raw=J.encodeSpringSave(s,{enemyId:foe});if(!J.decodeSpringSave(raw))return false;localStorage.setItem(J.SPRING_SAVE_KEY,raw);return true;});
    report.checks.fixture={used:true,note:'빙결·공명 특성 Lv7은 엔진으로 넣은 테스트 상태. 이후는 화면 탭',reached:ok};
    if(ok){await page.reload({waitUntil:'networkidle'});await ready(page);await page.locator('#resume-journey').click();await ready(page);
      const at=(await state(page)).reward.offers.indexOf('merge:pair:frostShell');
      report.checks.resonanceCard={cats:await text(page,'#action-panel .reward-option .reward-rarity'),lines:await text(page,'#action-panel .reward-option .card-lines'),at};
      await shot(page,'resonance-card','매듭 카드: 빙결 Lv7 + 공명 Lv7 (테스트 상태)');
      await act(page,{type:'take',index:at});
      await tapUntil(page,"s.scene==='battle'",10);
      const b0=(await state(page)).battle;report.checks.resonanceBattle={guardName:(await text(page,'.skill-grid [data-skill="guard"] ~ .skill-name, .skill-grid .skill-cell:nth-child(2) .skill-name'))[0],chillBefore:b0.chill||0};
      await shot(page,'resonance-battle','매듭 뒤 전투: 기본 방어 칸이 서리 껍질로');
      await page.locator('#action-panel [data-skill="guard"]').first().click();await ready(page);
      const b1=(await state(page)).battle;report.checks.resonanceBattle.chillAfter=b1?.chill||0;report.checks.resonanceBattle.log=b1?.log?.slice(-3)||null;
      await shot(page,'resonance-guard','방어하자 적에게 냉기 2');
      // Save and restore keep the fusion.
      await page.reload({waitUntil:'networkidle'});await ready(page);await page.locator('#resume-journey').click();await ready(page);
      report.checks.resonanceRestore={fused:(await state(page)).build.fused||null};}
    await context.close();}
}catch(e){report.errors.push('script: '+(e.stack||e));console.error(e);}
await writeFile(OUT+'/report.json',JSON.stringify(report,null,1));await browser.close();
console.log('errors',report.errors.length);
