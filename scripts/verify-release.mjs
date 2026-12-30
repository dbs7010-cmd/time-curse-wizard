// Release-candidate check in a real Chromium (CI only: .github/workflows/verify-release.yml).
// The app entry point trial/play.html is played through visible buttons; state is read through ?debug=1 only.
// No save is written by this script except one deliberately unreadable save in its own browser context (check C).
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const ROOT=process.env.APP_URL||'http://127.0.0.1:3001',OUT='verify';
const PLAY=ROOT+'/trial/play.html?debug=1',DEMO=ROOT+'/trial/demo.html?debug=1';
const SAVE='tcw.spring-preview.run.v1',UNREADABLE=SAVE+'.unreadable';
await mkdir(OUT,{recursive:true});
const checks=[],notes={};let failed=0;
const check=(name,ok,detail)=>{checks.push({name,ok:Boolean(ok),...(detail===undefined?{}:{detail})});if(!ok)failed++;console.log((ok?'PASS ':'FAIL ')+name+(detail===undefined?'':' · '+JSON.stringify(detail)));};
const browser=await chromium.launch();
const open=async(url,{seed=12,clock=false}={})=>{
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await context.addInitScript(`crypto.getRandomValues=a=>{a.fill(${seed});return a;}`);
  await context.addInitScript('globalThis.process??={env:{}};'); // tests/policy.mjs reads process.env (Node-only)
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource.*(favicon|google|firebase|gstatic)/i.test(m.text()))errors.push(m.text());});
  if(clock)await page.clock.install();
  await page.goto(url,{waitUntil:'networkidle'});await ready(page);
  return {context,page,errors};
};
// Ready = the game takes input and no scene curtain (season/guardian title card) is still covering it.
const ready=page=>page.waitForFunction("document.body.dataset.phase==='ready'&&!document.querySelector('#scene-curtain.on')",null,{timeout:30000});
const state=page=>page.evaluate('trialInspection.state()');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const policy=(page,s)=>page.evaluate(async s=>{const {choosePolicy}=await import('../tests/policy.mjs');return choosePolicy(s,0,{revive:false});},s);
async function perform(page,a){
  const panel='#action-panel';
  const click=async sel=>{const l=page.locator(sel).first();await l.waitFor({state:'visible',timeout:10000});
    try{await l.click({timeout:8000});}catch(e){
      const blocker=await l.evaluate(el=>{el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        return {rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],inner:innerHeight,top:top?(top.tagName+'#'+top.id+'.'+top.className):null,same:top===el||el.contains(top)};}).catch(x=>String(x));
      await page.screenshot({path:OUT+'/fail-'+a.type+'.png'});notes.blocked={action:a,blocker,error:String(e).split('\n').slice(-4).join(' | ')};
      throw e;}};
  switch(a.type){
    case 'battle':await click(`${panel} [data-skill="${a.id}"], #player-status [data-skill="${a.id}"]`);break;
    case 'continue':await click('[data-continue]');break;
    case 'choose':await click(`[data-choice="${a.index}"]`);break;
    case 'startShard':await page.locator(`${panel} .reward-option`).nth(a.index).click();break;
    case 'take':
      if(a.replace||a.legend!==undefined)throw new Error('unsupported take '+JSON.stringify(a));
      await page.locator(`${panel} .reward-option`).nth(a.index).click();
      if(await page.locator('#confirm-reward:not([disabled])').count())await click('#confirm-reward');break;
    case 'reroll':await click('#reroll-reward');break;
    case 'rerollShard':await click('#reroll-shard');break;
    case 'restReward':await click('#pass-reward');break;
    case 'leave':await click('#leave-shop');break;
    case 'raise':await click('#raise-corpse');break;
    case 'tome':await page.locator('.tome-option').nth(a.index).click();break;
    case 'travel':await click('[data-travel]');break;
    case 'ascend':await click('[data-ascend]');break;
    default:throw new Error('unsupported action '+JSON.stringify(a));
  }
  await ready(page);
}
const imagesLoaded=(page,sel)=>page.evaluate(sel=>[...document.querySelectorAll(sel+' img')].map(i=>({src:i.getAttribute('src'),ok:i.complete&&i.naturalWidth>0})),sel);
const startRun=async page=>{
  await page.locator('#new-journey').click();await page.locator('.talent-card[data-talent="mage"]').click();await page.locator('#talent-next').click();await page.locator('#start-journey').click();
  // The prologue's start waits until the opening art is ready; tap again until the run exists.
  for(let i=0;i<40;i++){const started=await page.evaluate("Boolean(trialInspection.state()?.scene)");if(started)break;
    const b=page.locator('.prologue-skip:visible, #begin-journey:visible').first();if(await b.count())await b.click().catch(()=>{});await page.waitForTimeout(500);}
  await ready(page);
};
const reloadResume=async page=>{await page.reload({waitUntil:'networkidle'});await ready(page);await page.locator('#resume-journey').click();await ready(page);};

// ---- A. New journey at the app entry point: first battle, reload-continue, rewards, gear art, the first guardian ----
try{
{
  const {context,page,errors}=await open(PLAY);
  await startRun(page);await page.screenshot({path:OUT+'/a-start.png'});
  let s=await state(page);check('A1 new journey starts from the menu',s&&s.scene!=='menu'&&s.talent==='mage',{scene:s?.scene,stage:s?.stage});
  let actions=0,firstBattle=false,firstReward=false,gearSeen=null,guardian=null,rewardsSeen=[];
  while(actions<260){
    s=await state(page);
    if(['death','chapter','finale'].includes(s.scene))break;
    if(s.scene==='battle'&&!firstBattle){
      firstBattle=true;await page.screenshot({path:OUT+'/a-first-battle.png'});
      const a=await policy(page,s);
      const expected=await page.evaluate(async v=>(await import('../src/engine.js')).step(v.s,v.a).state,{s,a});
      await perform(page,a);actions++;
      check('A2 a battle input matches the engine',same(await state(page),expected));
      await reloadResume(page);
      check('A3 closing and continuing at play.html restores the same battle',same(await state(page),expected));
      continue;
    }
    const offers=await page.locator('#action-panel .reward-option').count();
    if(offers&&s.scene!=='battle'){
      const ids=await page.locator('#action-panel .reward-option').evaluateAll(n=>n.map(e=>e.dataset.reward));rewardsSeen.push(...ids);
      const imgs=await imagesLoaded(page,'#action-panel .reward-options');
      // 2026-12-30 (성장 루프): the 시간의 흔적 cards come first and carry icons; the first battle reward is the one checked.
      if(!firstReward&&!ids.every(id=>String(id).startsWith('fate:'))){firstReward=true;await page.screenshot({path:OUT+'/a-first-reward.png'});
        check('A4 first reward cards show their pictures',imgs.length>0&&imgs.every(i=>i.ok),imgs);
        const before=await state(page);await reloadResume(page);check('A5 reload on a reward screen keeps the same offers',same(await state(page),before));}
      const gear=ids.findIndex(id=>id?.startsWith('gear:'));
      const delivered=await page.evaluate(async()=>Object.keys((await (await fetch('../art-runtime/index.json')).json()).skillIcons).filter(k=>k.startsWith('gear:')));
      const gi=ids.findIndex(id=>delivered.includes(id));
      if(gear>=0&&!notes.gearFallback&&gi<0){const card=page.locator('#action-panel .reward-option').nth(gear);
        notes.gearFallback={id:ids[gear],hasArt:await card.locator('img,svg,.reward-medal,.skill-medal').count()>0};}
      if(gi>=0&&!gearSeen){const gear=gi;const src=await page.locator('#action-panel .reward-option').nth(gear).locator('img').first().getAttribute('src').catch(()=>null);
        const ok=await page.locator('#action-panel .reward-option').nth(gear).locator('img').first().evaluate(i=>i.complete&&i.naturalWidth>0).catch(()=>false);
        gearSeen={id:ids[gear],src,ok};await page.screenshot({path:OUT+'/a-gear-reward.png'});
        check('A6 equipment reward uses its own painted item',ok&&String(src).includes('gear-'),gearSeen);}
    }
    if(s.scene==='battle'&&s.battle?.enemyId==='spring'&&!guardian){guardian={turn0:true};await page.waitForTimeout(800);await page.screenshot({path:OUT+'/a-guardian.png'});
      const art=await page.locator('#battle-painting').getAttribute('data-art');check('A7 the first guardian fight opens with its painting',Boolean(art),{art});}
    const a=await policy(page,s);if(a.type==='giveUp'){notes.journeyEnd='fallen';break;}
    await perform(page,a);actions++;
  }
  s=await state(page);
  notes.journey={actions,scene:s.scene,stage:s.stage,hp:s.player?.hp,rewardsSeen:[...new Set(rewardsSeen)],gear:gearSeen};
  check('A8 reached the first guardian through real play',Boolean(guardian),notes.journey);
  if(!gearSeen)notes.gearOnCards='no equipment offer came up in this run; see check B for the pictures';
  const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),SAVE);
  check('A9 the run is saved in the released save format',saved?.format===1);
  await page.screenshot({path:OUT+'/a-end.png'});
  {const t=await page.evaluate(()=>window.tcwTelemetry?.export());const stages=(t?.events||[]).map(e=>e.stage);
   check('A11 progress telemetry recorded the run in JSON v1 on this device',t?.schemaVersion===1&&stages.includes('run_start')&&stages.includes('first_battle_start')&&stages.includes('boss_s0_reach'),{count:stages.length,stages:stages.slice(0,12)});
   const row=await page.evaluate(()=>{const t=document.querySelector('#tabbar [data-tab="settings"]');if(!t)return null;t.click();return Boolean(document.querySelector('#copy-telemetry'));});
   check('A12 settings offer 기록 복사 for the closed test',row===true,{row});await page.evaluate(()=>document.querySelector('#details')?.close());}
  check('A10 no page errors in the journey',errors.length===0,errors.slice(0,3));
  await context.close();
}

}catch(e){check('A section stopped',false,String(e).slice(0,1500));}

// ---- B. Every delivered equipment picture decodes in the browser ----
try{
{
  const {context,page}=await open(PLAY);
  const r=await page.evaluate(async()=>{const d=await (await fetch('../art-runtime/index.json')).json();
    const gear=Object.entries(d.skillIcons).filter(([k])=>k.startsWith('gear:'));
    const res=await Promise.all(gear.map(([k,v])=>new Promise(ok=>{const i=new Image();i.onload=()=>ok({k,ok:i.naturalWidth>0});i.onerror=()=>ok({k,ok:false});i.src='../art-runtime/'+v.file;})));
    return res;});
  check('B1 all 15 equipment pictures load',r.length===15&&r.every(x=>x.ok),r.filter(x=>!x.ok));
  await context.close();
}

}catch(e){check('B section stopped',false,String(e).slice(0,1500));}

// ---- C. An unreadable save is kept aside before a new run can overwrite it ----
try{
{
  const {context,page}=await open(PLAY);
  const broken='{"format":1,"death":false,"state":{"talent":"mage","stage":99}}';
  await page.evaluate(([k,v])=>localStorage.setItem(k,v),[SAVE,broken]);
  await page.reload({waitUntil:'networkidle'});await ready(page);
  check('C1 an unreadable save does not offer continue',await page.locator('#resume-journey').count()===0);
  check('C2 the unreadable original is copied aside',await page.evaluate(k=>localStorage.getItem(k),UNREADABLE)===broken);
  await startRun(page);
  for(let i=0;i<6;i++){const s=await state(page);const a=await policy(page,s);await perform(page,a);}
  check('C3 after a new run writes its save, the original is still kept',await page.evaluate(([a,b])=>localStorage.getItem(a)&&localStorage.getItem(a)!==localStorage.getItem(b),[SAVE,UNREADABLE])&&await page.evaluate(k=>localStorage.getItem(k),UNREADABLE)===broken);
  await context.close();
}

}catch(e){check('C section stopped',false,String(e).slice(0,1500));}

// ---- D. 3-minute demo: retry in the same tab, first normal input, timer reset, time running out ----
try{
{
  const {context,page,errors}=await open(DEMO);
  const timer=()=>page.locator('#demo-timer').innerText();
  check('D1 demo opens at 3:00',await timer()==='3:00');
  for(let t=0;t<40&&!(await page.evaluate('Boolean(document.body.dataset.demoEnd)'));t++)await perform(page,{type:'battle',id:'fireball'});
  check('D2 pressing only Fireball ends the demo',await page.evaluate('document.body.dataset.demoEnd')==='lose');
  await page.screenshot({path:OUT+'/d-lose.png'});
  await page.locator('.demo-again').click();await ready(page);
  const fresh=await state(page);
  check('D3 같은 보스 다시 resets the timer and the end mark',await timer()==='3:00'&&!(await page.evaluate('document.body.dataset.demoEnd')),{timer:await timer()});
  check('D4 the retry is the same full-health guardian',fresh.scene==='battle'&&fresh.battle.enemyId==='spring'&&fresh.battle.hp===fresh.battle.maxHp);
  const expected=await page.evaluate(async s=>(await import('../src/engine.js')).step(s,{type:'battle',id:'fireball'}).state,fresh);
  await perform(page,{type:'battle',id:'fireball'});
  check('D5 the first input after a retry is a normal turn',same(await state(page),expected));
  await page.waitForTimeout(2200);
  check('D6 the clock starts with that input',/^2:5\d$/.test(await timer()),{timer:await timer()});
  check('D7 the demo saves nothing',await page.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('tcw.')&&!k.includes('settings')).length===0"));
  check('D8 no page errors in the demo',errors.length===0,errors.slice(0,3));
  await context.close();
}
{
  const {context,page,errors}=await open(DEMO,{clock:true});
  await perform(page,{type:'battle',id:'guard'});
  await page.clock.fastForward(181000);await page.waitForTimeout(300);
  check('D9 the demo ends when three minutes pass',await page.evaluate('document.body.dataset.demoEnd')==='time'&&(await page.locator('.demo-end-title').innerText())==='3분 종료'&&(await page.locator('#demo-timer').innerText())==='체험 끝');
  await page.screenshot({path:OUT+'/d-time.png'});
  await page.locator('.demo-again').click();await ready(page);
  check('D10 retry after time-out shows 3:00 again',(await page.locator('#demo-timer').innerText())==='3:00'&&!(await page.evaluate('document.body.dataset.demoEnd')));
  check('D11 no page errors in the time-out run',errors.length===0,errors.slice(0,3));
  await context.close();
}

}catch(e){check('D section stopped',false,String(e).slice(0,1500));}

await browser.close();
const report={at:new Date().toISOString(),passed:checks.length-failed,failed,checks,notes};
await writeFile(OUT+'/report.json',JSON.stringify(report,null,1));
console.log(`\n${checks.length-failed}/${checks.length} checks passed`);
if(failed)process.exitCode=1;
