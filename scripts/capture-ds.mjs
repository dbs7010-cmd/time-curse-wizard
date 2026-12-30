// 2026-12-30 (ROOT 19:17 시안 통합): one continuous run tapped through trial/play.html in the shared design (CI only:
// .github/workflows/screens-capture.yml on a branch whose name holds "dsplay"). Video on, every step a tap.
// A (마법사): 흔적 → 새로고침 1회 (다른 숫자, 무료 0회) → page reload before picking (같은 새 카드, 0회) → pick → 정보 (숫자 반영)
//    → 첫 전투 (공격·방어 칸, 적 의도 칩) → 승리 → 보상 새로고침 → 습득 → 두 갈래 길 → 무너진 수문 → 수문지기 → 다음 전투
//    → 보상 → 정보 특성 펼치기.
// B (마법기사, another seed): its own 흔적 numbers and its own two basic slots.
// C (old saves, on copies in memory only): a growth save made before the redraw keeps its first 흔적 numbers; a reward save keeps its cards.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const ROOT=process.env.APP_URL||'http://127.0.0.1:3001',OUT=process.env.OUT||'screens-ds',PLAY=ROOT+'/trial/play.html?debug=1';
const [VW,VH]=(process.env.VIEWPORT||'360x640').split('x').map(Number);
await mkdir(OUT,{recursive:true});
const browser=await chromium.launch(),report={viewport:VW+'x'+VH,screens:[],errors:[],checks:{}};
const ready=page=>page.waitForFunction("document.body.dataset.phase==='ready'&&!document.querySelector('#scene-curtain.on')",null,{timeout:30000});
const state=page=>page.evaluate('trialInspection.state()');
let n=0;
async function shot(page,name,note=''){await page.waitForTimeout(400);const file=String(++n).padStart(2,'0')+'-'+name;await page.screenshot({path:OUT+'/'+file+'.png'});
  const s=await state(page).catch(()=>null);
  const layout=await page.evaluate(()=>{const r=el=>{const b=el.getBoundingClientRect();return [Math.round(b.width),Math.round(b.height)];};
    const tiles=[...document.querySelectorAll('.ds-tile,.commands .skill-grid .skill,.commands .skill-grid .empty-slot,.slot-dock .slot')].filter(e=>e.offsetParent).map(r);
    const small=[...document.querySelectorAll('body *')].filter(e=>e.offsetParent&&e.childElementCount===0&&e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.textContent.trim().slice(0,20)+':'+getComputedStyle(e).fontSize).slice(0,12);
    const taps=[...document.querySelectorAll('#action-panel button,.ds-intent,#tabbar button')].filter(e=>e.offsetParent&&!e.disabled).map(e=>({t:(e.getAttribute('aria-label')||e.textContent).trim().slice(0,16),h:Math.round(e.getBoundingClientRect().height)})).filter(x=>x.h<44);
    const over=[...document.querySelectorAll('#action-panel *')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflow!=='visible'&&!/hidden/.test(getComputedStyle(e).textOverflow||'')).length;
    return {tiles:[...new Set(tiles.map(t=>t.join('x')))],small,taps,over};});
  report.screens.push({file,note,scene:s?.scene,node:s?.node,fate:s?.fate||null,layout});console.log('SHOT',file,note);}
async function open(seed){const context=await browser.newContext({viewport:{width:VW,height:VH},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'no-preference',recordVideo:{dir:OUT+'/video-'+seed,size:{width:VW,height:VH}}});
  await context.addInitScript(`crypto.getRandomValues=a=>{a.fill(${seed});return a;}`);await context.addInitScript('globalThis.process??={env:{}};');
  const page=await context.newPage();page.on('pageerror',e=>report.errors.push(String(e)));await page.goto(PLAY,{waitUntil:'networkidle'});await ready(page);return {context,page};}
async function start(page,talent){
  await page.locator('#new-journey').tap();await page.waitForTimeout(300);
  await page.locator('.talent-card[data-talent="'+talent+'"]').tap();await page.locator('#talent-next').tap();await page.waitForTimeout(300);
  await page.locator('#start-journey').tap();await page.waitForTimeout(600);
  for(let i=0;i<40;i++){if(await page.evaluate("Boolean(trialInspection.state()?.scene)"))break;const b=page.locator('.prologue-skip:visible, #begin-journey:visible').first();if(await b.count())await b.tap().catch(()=>{});await page.waitForTimeout(500);}
  await ready(page);
}
const text=(page,sel)=>page.evaluate(sel=>[...document.querySelectorAll(sel)].filter(e=>e.offsetParent!==null).map(e=>e.textContent.trim()),sel);
const fateCards=page=>page.evaluate(async()=>{const E=await import('../src/engine.js'),F=await import('../src/fate.js');const s=trialInspection.state();return {roll:s.fateRoll||0,cards:E.startShardOffers(s).map(id=>({id,stats:F.fateInfo(s,id.slice(5)).stats}))};});
async function act(page,a){const panel='#action-panel';
  if(a.type==='battle')await page.locator(`${panel} [data-skill="${a.id}"], #player-status [data-skill="${a.id}"]`).first().tap({timeout:8000});
  else if(a.type==='take'){await page.locator(`${panel} .reward-option`).nth(a.index).tap();if(await page.locator('#confirm-reward:not([disabled])').count())await page.locator('#confirm-reward').tap();}
  else if(a.type==='choose')await page.locator(`[data-choice="${a.index}"]`).tap();
  else if(a.type==='restReward')await page.locator('#pass-reward').tap();
  else if(a.type==='raise')await page.locator('#raise-corpse').tap();
  else if(a.type==='leave')await page.locator('#leave-shop').tap();
  else if(a.type==='startShard')await page.locator(`${panel} .reward-option`).nth(a.index).tap();
  else if(a.type==='continue')await page.locator('[data-continue]').first().tap();
  else throw new Error('tap '+a.type);
  await ready(page);}
async function tapUntil(page,until,limit=80){
  for(let i=0;i<limit;i++){const s=await state(page);if(new Function('s','return '+until)(s))return true;
    const a=await page.evaluate(async()=>{const {choosePolicy}=await import('../tests/policy.mjs');return choosePolicy(trialInspection.state(),0,{revive:true});});await act(page,a);}
  return false;
}
async function tapChoice(page,pick){const index=await page.evaluate(pick=>{const el=[...document.querySelectorAll('.story-choice')].find(b=>!b.disabled&&(b.dataset.place===pick||b.dataset.way===pick||(pick==='help'&&/함께/.test(b.textContent))));return el?el.dataset.choice:null;},pick);
  if(index===null)return false;await page.locator(`[data-choice="${index}"]`).tap();await ready(page);return true;}
const stats=p=>({power:p.power,armor:p.armor,crit:p.crit,evade:p.evade,maxHp:p.maxHp});
async function openInfo(page){await page.evaluate(()=>document.querySelector('#tabbar [data-tab="bag"]')?.click());await page.waitForTimeout(500);}
async function closeInfo(page){await page.evaluate(()=>{document.querySelector('#tip')?.close?.();document.querySelector('#details')?.close?.();});await page.waitForTimeout(200);}
try{
  // A. 마법사, one continuous run.
  {const {page,context}=await open(81);
    await start(page,'mage');
    const f0=await fateCards(page);report.checks.fate0={...f0,label:await text(page,'#reroll-fate small')};
    await shot(page,'fate','시간의 흔적 3장 · 새로고침 무료 1회');
    await page.locator('#reroll-fate').tap();await ready(page);
    const f1=await fateCards(page);report.checks.fate1={...f1,label:await text(page,'#reroll-fate small'),disabled:await page.locator('#reroll-fate').isDisabled(),changed:JSON.stringify(f0.cards)!==JSON.stringify(f1.cards)};
    await shot(page,'fate-refreshed','새로고침 뒤: 다른 숫자 · 무료 0회');
    await page.reload({waitUntil:'networkidle'});await ready(page);if(await page.locator('#resume-journey').count())await page.locator('#resume-journey').tap();await ready(page);
    const f2=await fateCards(page);report.checks.fateReload={...f2,label:await text(page,'#reroll-fate small'),same:JSON.stringify(f2.cards)===JSON.stringify(f1.cards)};
    await shot(page,'fate-reloaded','페이지 새로고침 · 이어 걷기: 같은 새 카드 · 무료 0회 그대로');
    const before=stats((await state(page)).player);await act(page,{type:'startShard',index:0});const after=stats((await state(page)).player);
    report.checks.fatePicked={card:f2.cards[0],before,after};
    await openInfo(page);report.checks.infoAfterFate={omen:await text(page,'#details .ds-omen'),stats:await text(page,'#details .pi-stat'),bars:await text(page,'#details .ds-bar-top')};
    await shot(page,'info-after-fate','정보: 고른 흔적의 숫자가 공격·방어·치명·회피·체력에');await closeInfo(page);
    await tapUntil(page,"s.scene==='battle'",6);
    report.checks.battle1={badges:await text(page,'.commands .skill-grid .ds-badge'),names:await text(page,'.commands .skill-grid .skill-name'),empty:await page.locator('.commands .skill-grid .empty-slot').count(),intent:await text(page,'#battle-painting .ds-intent')};
    await shot(page,'battle-1','첫 전투: 공격·방어 칸 · 빈 칸 3 · 적 의도 칩');
    const basic=await page.evaluate(async()=>{const E=await import('../src/engine.js');return E.primarySkill?E.primarySkill(trialInspection.state()):null;});
    const hp0=(await state(page)).battle.hp;await page.locator('.commands .skill-grid .skill').first().tap();await ready(page);const hp1=(await state(page)).battle?.hp;
    report.checks.firstTap={basic,enemyHp:[hp0,hp1]};await shot(page,'battle-1-hit','기본 공격을 눌렀을 때');
    await page.locator('#battle-painting .ds-intent').first().tap().catch(()=>{});await page.waitForTimeout(300);report.checks.intentDialog=await text(page,'#tip, #details');await shot(page,'battle-1-intent','적 의도 칩을 누르면 움직임 묘사');await closeInfo(page);
    await tapUntil(page,"s.scene==='reward'",40);
    const r1=await state(page);report.checks.reward1={offers:r1.reward.offers,cats:await text(page,'#action-panel .reward-option .reward-rarity'),chips:await text(page,'#action-panel .reward-option .ds-chip'),refresh:await text(page,'#reroll-reward small'),skip:await text(page,'#pass-reward')};
    await shot(page,'reward-1','승리 보상 3장 · 새로고침 무료 1회 · 건너뛰기 최대 체력 +20');
    await page.locator('#reroll-reward').tap();await ready(page);
    const r2=await state(page);report.checks.reward1Refresh={before:r1.reward.offers,after:r2.reward.offers,changed:JSON.stringify(r1.reward.offers)!==JSON.stringify(r2.reward.offers),label:await text(page,'#reroll-reward small')};
    await shot(page,'reward-1-refreshed','보상 새로고침 뒤: 새 카드 · 무료 0회');
    const pick=await page.evaluate(()=>{const c=[...document.querySelectorAll('#action-panel .reward-option')];const i=c.findIndex(b=>/기술/.test(b.dataset.cat||''));return i>=0?i:0;});
    await act(page,{type:'take',index:pick});report.checks.learned={actives:Object.keys((await state(page)).build.actives),passives:(await state(page)).build.passives};
    // the fork, the broken sluice, the keeper
    for(let i=0;i<12;i++){const s=await state(page);const node=s.scene==='story'?await page.evaluate(async()=>{const E=await import('../src/engine.js');return E.currentNode(trialInspection.state())?.route||null;}):null;if(node==='fork')break;
      const a=await page.evaluate(async()=>{const {choosePolicy}=await import('../tests/policy.mjs');return choosePolicy(trialInspection.state(),0,{revive:true});});await act(page,a);}
    await shot(page,'fork','두 갈래 길');
    if(await tapChoice(page,'sluice')){await shot(page,'sluice','무너진 수문: 물살 · 방어로 막기 / 맨몸 / 들보');
      report.checks.sluice={choices:await text(page,'.story-choice'),guards:(await state(page)).supplies?.guard};
      const way=(await tapChoice(page,'shield'))?'shield':(await tapChoice(page,'wade'))?'wade':(await tapChoice(page,'cross'))?'cross':null;report.checks.sluice.way=way;report.checks.sluice.after=(await state(page)).supplies?.guard;
      await shot(page,'sluice-outcome','수문 결과: 쓴 만큼 줄어듦');
      if(await page.locator('[data-continue]').count())await act(page,{type:'continue'});
      await shot(page,'sluice-keeper','수문지기 장면');
      await tapChoice(page,'help');}
    await tapUntil(page,"s.scene==='battle'",8);
    report.checks.battle2={badges:await text(page,'.commands .skill-grid .ds-badge'),names:await text(page,'.commands .skill-grid .skill-name')};
    await shot(page,'battle-2','다음 전투: 배운 기술이 세 번째 칸에');
    await tapUntil(page,"s.scene==='reward'",40);
    await shot(page,'reward-2','두 번째 보상: 물품 = 능력치 칩 + 특성 Lv');
    const r3=await state(page);const item=r3.reward.offers.findIndex(id=>id.startsWith('gear:'));await act(page,{type:'take',index:item>=0?item:0});
    await openInfo(page);
    report.checks.info={stats:await text(page,'#details .pi-stat'),slots:await text(page,'#details .ds-slot-name'),traits:await text(page,'#details .ds-tr .ds-tr-head')};
    await shot(page,'info','정보: 체력·모래 · 4스탯 · 기술 5칸 · 특성 줄');
    const row=page.locator('#details .ds-tr[data-trait]').first();
    if(await row.count()){await row.tap();await page.waitForTimeout(300);report.checks.traitOpen={expanded:await row.getAttribute('aria-expanded'),rows:await text(page,'#details .ds-tr.open .ds-lvrow'),pairs:await text(page,'#details .ds-pr')};await shot(page,'info-trait','특성 펼침: Lv1~7 · 아래 합성 목록');}
    await closeInfo(page);await context.close();}
  // B. 마법기사, another run: other 흔적 numbers, its own basic slots.
  {const {page,context}=await open(82);
    await start(page,'spellblade');
    const fb=await fateCards(page);report.checks.fateBlade={...fb,dock:await text(page,'.slot-dock .slot-name'),badges:await text(page,'.slot-dock .ds-badge')};
    await shot(page,'blade-fate','마법기사 · 다른 판: 다른 숫자');
    await act(page,{type:'startShard',index:0});await tapUntil(page,"s.scene==='battle'",6);
    report.checks.bladeBattle={badges:await text(page,'.commands .skill-grid .ds-badge'),names:await text(page,'.commands .skill-grid .skill-name')};
    await shot(page,'blade-battle-1','마법기사 첫 전투: 자기 기본 공격·방어');
    // C. old saves, on copies in memory: nothing is written to storage.
    report.checks.oldSaves=await page.evaluate(async()=>{const E=await import('../src/engine.js'),F=await import('../src/fate.js'),J=await import('./journey.js');
      const fresh=E.newRun(901,'mage',2,1),first=E.startShardOffers(fresh).map(id=>({id,stats:F.fateInfo(fresh,id.slice(5)).stats}));
      const oldRaw=J.encodeSpringSave(structuredClone(fresh),{}),dec=J.decodeSpringSave(oldRaw),run=dec.state||dec;
      const again=E.startShardOffers(run).map(id=>({id,stats:F.fateInfo(run,id.slice(5)).stats}));
      let s=E.step(fresh,{type:'startShard',index:0}).state;const {choosePolicy}=await import('../tests/policy.mjs');let foe=null;
      for(let i=0;i<200&&s.scene!=='reward';i++){if(s.battle)foe=s.battle.enemyId;s=E.step(s,choosePolicy(s,0,{revive:true})).state;}
      const rRaw=J.encodeSpringSave(structuredClone(s),{enemyId:foe}),rDec=J.decodeSpringSave(rRaw),rRun=rDec.state||rDec;
      return {fateSame:JSON.stringify(first)===JSON.stringify(again),noRoll:!run.fateRoll,first,rewardSame:JSON.stringify(s.reward?.offers)===JSON.stringify(rRun.reward?.offers),rerolls:[s.reward?.rerolls,rRun.reward?.rerolls],valid:E.validRun(run)&&E.validRun(rRun),storageTouched:false};});
    await context.close();}
  // D. 합성, on a test copy (a save written into this browser context only): 잔불 Lv7 and 서리 심장 Lv6, the reward holds
  // a 서리 심장 card wearing its partner; 정보 lists the pair; taking it puts the 합성 card in the next reward.
  {const {page,context}=await open(83);
    await start(page,'mage');await act(page,{type:'startShard',index:0});
    const ok=await page.evaluate(async()=>{const E=await import('../src/engine.js'),J=await import('./journey.js');const {choosePolicy}=await import('../tests/policy.mjs');
      let s=E.newRun(4242,'mage',2,1);s=E.step(s,{type:'startShard',index:0}).state;let foe=null;
      for(let i=0;i<400&&!(s.scene==='reward'&&s.stage>=1&&s.reward.kind==='skill');i++){if(s.battle)foe=s.battle.enemyId;s=E.step(s,choosePolicy(s,0,{revive:true})).state;if(s.scene==='death')return 'fell';}
      s.build.passives={...s.build.passives,embers:7,frostHeart:6};const last=s.reward.offers.length-1;if(s.reward.grades)delete s.reward.grades[s.reward.offers[last]];s.reward.offers[last]='gear:frostHeart';s.reward.grades={...(s.reward.grades||{}),'gear:frostHeart':1};
      if(!E.validRun(s))return 'invalid';localStorage.setItem(J.SPRING_SAVE_KEY,J.encodeSpringSave(s,{enemyId:foe}));return 'ok';});
    report.checks.fusionFixture=ok;
    if(ok==='ok'){await page.reload({waitUntil:'networkidle'});await ready(page);if(await page.locator('#resume-journey').count())await page.locator('#resume-journey').tap();await ready(page);
      report.checks.fusionReward={pair:await text(page,'#action-panel .ds-pair'),cats:await text(page,'#action-panel .reward-option .reward-rarity')};
      await shot(page,'fusion-reward','보상 카드에 합성 짝: 서리 심장 카드에 잔불 그림');
      await openInfo(page);report.checks.fusionInfo=await text(page,'#details .ds-pr');await page.evaluate(()=>document.querySelector('#details .ds-pairs')?.scrollIntoView({block:'center'}));
      await shot(page,'fusion-info','정보 · 합성: 두 그림 · 두 레벨 · 결과');await closeInfo(page);
      const at=await page.evaluate(()=>[...document.querySelectorAll('#action-panel .reward-option')].findIndex(b=>b.dataset.reward==='gear:frostHeart'));
      await act(page,{type:'take',index:at});const lv=(await state(page)).build.passives.frostHeart;report.checks.fusionTaken={frostHeart:lv};
      if(lv>=7){await tapUntil(page,"s.scene==='reward'",60);report.checks.fusionCard={offers:(await state(page)).reward?.offers,cats:await text(page,'#action-panel .reward-option .reward-rarity')};
        await shot(page,'fusion-card','둘 다 Lv7 → 다음 보상에 합성 카드');}}
    await context.close();}
}catch(e){report.errors.push('script: '+(e.stack||e));console.error(e);}
await writeFile(OUT+'/report.json',JSON.stringify(report,null,1));await browser.close();
console.log('errors',report.errors.length);
