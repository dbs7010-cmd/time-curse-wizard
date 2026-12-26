// Screen-by-screen capture for the plain-UI review (CI only: .github/workflows/screens-capture.yml).
// Plays trial/play.html with visible buttons and saves a picture and the visible text of each screen.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const ROOT=process.env.APP_URL||'http://127.0.0.1:3001',OUT=process.env.OUT||'screens',PLAY=ROOT+'/trial/play.html?debug=1';
await mkdir(OUT,{recursive:true});
const browser=await chromium.launch(),report={screens:[],errors:[]};
const ready=page=>page.waitForFunction("document.body.dataset.phase==='ready'&&!document.querySelector('#scene-curtain.on')",null,{timeout:30000});
const state=page=>page.evaluate('trialInspection.state()');
const policy=(page,s)=>page.evaluate(async s=>{const {choosePolicy}=await import('../tests/policy.mjs');return choosePolicy(s,0,{revive:false});},s);
const texts=page=>page.evaluate(()=>{const out=[];for(const el of document.querySelectorAll('body *')){if(el.closest('[hidden],[aria-hidden="true"],.sr-only'))continue;
  const own=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).filter(Boolean).join(' ').trim();if(!own)continue;
  const r=el.getBoundingClientRect(),cs=getComputedStyle(el);if(!r.width||!r.height||cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)continue;
  const dialog=el.closest('dialog');if(dialog&&!dialog.open)continue;
  out.push({tag:el.tagName.toLowerCase(),id:el.id||'',cls:String(el.className||'').slice(0,40),text:own.slice(0,400),len:own.length,y:Math.round(r.y)});}return out;});
async function shot(page,name,note=''){await page.waitForTimeout(350);await page.screenshot({path:OUT+'/'+name+'.png'});const t=await texts(page);
  const long=t.filter(x=>x.len>=28);report.screens.push({name,note,chars:t.reduce((n,x)=>n+x.len,0),items:t.length,long:long.map(x=>({cls:x.cls,id:x.id,len:x.len,text:x.text})),all:t});console.log('SHOT',name,t.length,'items',long.length,'long');}
async function open(seed=12){const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await context.addInitScript(`crypto.getRandomValues=a=>{a.fill(${seed});return a;}`);await context.addInitScript('globalThis.process??={env:{}};');
  const page=await context.newPage();page.on('pageerror',e=>report.errors.push(String(e)));await page.goto(PLAY,{waitUntil:'networkidle'});await ready(page);return {context,page};}
async function perform(page,a){const panel='#action-panel',click=async sel=>{const l=page.locator(sel).first();await l.waitFor({state:'visible',timeout:10000});await l.click({timeout:8000});};
  switch(a.type){case 'battle':await click(`${panel} [data-skill="${a.id}"], #player-status [data-skill="${a.id}"]`);break;case 'continue':await click('[data-continue]');break;
    case 'choose':await click(`[data-choice="${a.index}"]`);break;case 'startShard':await page.locator(`${panel} .reward-option`).nth(a.index).click();break;
    case 'take':await page.locator(`${panel} .reward-option`).nth(a.index).click();if(await page.locator('#confirm-reward:not([disabled])').count())await click('#confirm-reward');break;
    case 'reroll':await click('#reroll-reward');break;case 'rerollShard':await click('#reroll-shard');break;case 'restReward':await click('#pass-reward');break;
    case 'leave':await click('#leave-shop');break;case 'raise':await click('#raise-corpse');break;case 'tome':await page.locator('.tome-option').nth(a.index).click();break;
    case 'travel':await click('[data-travel]');break;case 'ascend':await click('[data-ascend]');break;default:throw new Error('unsupported '+a.type);}
  await ready(page);}
const ALT={bag:'#bag-open',shop:'#shop-open',settings:'#settings-open',log:'#history-open'};
async function tab(page,id,name){let t=page.locator(`#tabbar [data-tab="${id}"]`);if(!await t.isVisible().catch(()=>false))t=page.locator(ALT[id]||'#none');if(!await t.isVisible().catch(()=>false)){console.log('SKIP',name);return;}await t.click().catch(e=>report.errors.push(name+' '+String(e).slice(0,120)));await page.waitForTimeout(300);await shot(page,name,'tab '+id);
  const d=page.locator('#details');if(await d.evaluate(x=>x.open).catch(()=>false))await page.locator('#dialog-close').click();await page.waitForTimeout(200);}
try{
  const {page}=await open();
  await shot(page,'01-title');
  await page.locator('#new-journey').click();await shot(page,'02-talent');
  await page.locator('.talent-card[data-talent="guardian"]').click();await shot(page,'03-talent-locked');
  await page.locator('.talent-card[data-talent="mage"]').click();await page.locator('#talent-next').click();await shot(page,'04-difficulty');
  await page.locator('#start-journey').click();await page.waitForTimeout(600);await shot(page,'05-prologue');
  for(let i=0;i<40;i++){if(await page.evaluate("Boolean(trialInspection.state()?.scene)"))break;const b=page.locator('.prologue-skip:visible, #begin-journey:visible').first();if(await b.count())await b.click().catch(()=>{});await page.waitForTimeout(500);}
  await ready(page);await shot(page,'06-first-scene');
  const seen=new Set();let n=0;
  while(n++<400){const s=await state(page);if(!s||['death','chapter','finale'].includes(s.scene))break;
    const key=s.scene+(s.scene==='reward'?(':'+(s.reward?.kind||'')):'')+(s.scene==='battle'&&(s.battle?.turn||0)>2?':mid':'');
    if(!seen.has(key)){seen.add(key);await shot(page,String(10+seen.size).padStart(2,'0')+'-'+key.replace(/[:]/g,'-'));
      if(!seen.has('tabs')&&(await page.locator('#tabbar .tab, #shop-open').first().isVisible().catch(()=>false))){seen.add('tabs');await tab(page,'bag','40-tab-info');await tab(page,'shop','41-tab-shop');await tab(page,'log','42-tab-log');await tab(page,'help','43-tab-help');await tab(page,'settings','44-tab-settings');}}
    const a=await policy(page,s);if(a.type==='giveUp')break;await perform(page,a);}
  const s=await state(page);await shot(page,'50-end-'+(s?.scene||'none'));
  // A fall: hardest level, attack only, then the fallen window and the death screen.
  const {page:p2}=await open(99);
  await p2.locator('#new-journey').click();await p2.locator('.talent-card[data-talent="mage"]').click();await p2.locator('#talent-next').click();
  await p2.evaluate(()=>{const r=document.querySelector('#difficulty');if(r){r.value=r.max;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}));}});
  await shot(p2,'60-difficulty-max');await p2.locator('#start-journey').click();
  for(let i=0;i<40;i++){if(await p2.evaluate("Boolean(trialInspection.state()?.scene)"))break;const b=p2.locator('.prologue-skip:visible, #begin-journey:visible').first();if(await b.count())await b.click().catch(()=>{});await p2.waitForTimeout(500);}
  await ready(p2);
  for(let i=0;i<300;i++){const st=await state(p2);if(!st||st.scene==='death')break;
    if(st.battle?.fallen){await shot(p2,'61-fallen');await p2.locator('#give-up').click();await ready(p2);continue;}
    let a=await policy(p2,st);if(st.scene==='battle'){const atk=await p2.locator('#action-panel [data-skill]:not([disabled])').first();if(await atk.count()){await atk.click();await ready(p2);continue;}}
    if(a.type==='giveUp')break;await perform(p2,a);}
  await p2.waitForTimeout(800);await shot(p2,'62-death');
}catch(e){report.errors.push(String(e));console.log('ERROR',String(e));}
await writeFile(OUT+'/report.json',JSON.stringify(report,null,1));await browser.close();
