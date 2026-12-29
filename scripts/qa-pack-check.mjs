// Plays the local test package end to end (CI only: .github/workflows/qa-pack.yml).
// Launcher → new run → first fight won; launcher → tower act two → rewind broken; launcher → ending choice → tower ending.
// Fails if any request leaves 127.0.0.1.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const ROOT=process.env.APP_URL||'http://127.0.0.1:47301',OUT=process.env.OUT||'qa-report';
await mkdir(OUT,{recursive:true});
const browser=await chromium.launch(),report={checks:[],external:[],errors:[],storage:[]};
const ok=(name,pass,detail='')=>{report.checks.push({name,pass:Boolean(pass),detail});console.log(pass?'PASS':'FAIL',name,detail);};
const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
ctx.on('request',r=>{const u=new URL(r.url());if(!['127.0.0.1','localhost'].includes(u.hostname)&&!u.protocol.startsWith('data')&&!u.protocol.startsWith('blob'))report.external.push(r.url());});
await ctx.addInitScript('globalThis.process??={env:{}};');
const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
const ready=()=>page.waitForFunction("document.body.dataset.phase==='ready'&&!document.querySelector('#scene-curtain.on')",null,{timeout:30000});
const st=()=>page.evaluate('trialInspection.state()');
const shot=n=>page.screenshot({path:OUT+'/'+n+'.png'});
async function perform(a){const panel='#action-panel',click=async sel=>{const l=page.locator(sel).first();await l.waitFor({state:'visible',timeout:10000});await l.click({timeout:8000});};
  switch(a.type){case 'battle':await click(`${panel} [data-skill="${a.id}"], #player-status [data-skill="${a.id}"]`);break;case 'continue':await click('[data-continue]');break;
    case 'choose':await click(`[data-choice="${a.index}"]`);break;case 'startShard':await page.locator(`${panel} .reward-option`).nth(a.index).click();break;
    case 'take':await page.locator(`${panel} .reward-option`).nth(a.index).click();if(await page.locator('#confirm-reward:not([disabled])').count())await click('#confirm-reward');break;
    case 'reroll':await click('#reroll-reward');break;case 'rerollShard':await click('#reroll-shard');break;case 'restReward':await click('#pass-reward');break;
    case 'leave':await click('#leave-shop');break;default:throw new Error('unsupported '+a.type);}
  await ready();}
const policy=s=>page.evaluate(async s=>{const {choosePolicy}=await import('../qa/policy.js');return choosePolicy(s,0,{revive:false});},s);
async function launch(label){await page.goto(ROOT+'/',{waitUntil:'networkidle'});await page.getByText(label,{exact:true}).click();await page.waitForURL(/trial\/play\.html/,{timeout:60000});
  await page.goto(ROOT+'/trial/play.html?debug=1',{waitUntil:'networkidle'});await ready();}
try{
  await page.goto(ROOT+'/',{waitUntil:'networkidle'});await shot('00-launcher');
  ok('launcher shows 5 entries',(await page.locator('main .row > *').count())===5);
  // A. new run from the start: play until the first fight is won.
  await launch('처음부터');
  await page.locator('#new-journey').click();await page.locator('.talent-card[data-talent="mage"]').click();await page.locator('#talent-next').click();await page.locator('#start-journey').click();
  for(let i=0;i<40;i++){if(await page.evaluate("Boolean(trialInspection.state()?.scene)"))break;const b=page.locator('.prologue-skip:visible, #begin-journey:visible').first();if(await b.count())await b.click().catch(()=>{});await page.waitForTimeout(400);}
  await ready();let won=false,fought=false;
  for(let n=0;n<80&&!won;n++){const s=await st();if(s.scene==='battle')fought=true;if(fought&&s.scene==='reward'){won=true;break;}if(['death','chapter'].includes(s.scene))break;await perform(await policy(s));}
  await shot('01-first-fight-won');ok('new run: first fight won',won);
  // B. the demon's second act: the rewind tell, then one heavy blow breaks it.
  await launch('시간의 악마 2막 · 되감기');await page.locator('#resume-journey').click();await ready();
  let s=await st();ok('rewind: tower fight with the demon',s.scene==='battle'&&s.battle.enemyId==='final',s.scene+' '+s.battle?.enemyId);
  const tag=await page.evaluate(()=>document.querySelector('#turn-log .tell-tag')?.textContent||'');ok('rewind: tell tag 끊기',tag==='끊기',tag);await shot('02-rewind-tell');
  const before=s.battle.hp;await perform({type:'battle',id:'fireball'});await page.waitForTimeout(600);
  const log=await page.evaluate(()=>[...document.querySelectorAll('#turn-log .prose-line')].map(e=>e.textContent).join(' | '));s=await st();
  ok('rewind: broken by a heavy blow',log.includes('되감기가 끊겼다')&&s.battle.hp<before,log+' hp '+before+'→'+s.battle.hp);await shot('03-rewind-broken');
  // C. the ending choice, then the tower ending to its last page.
  await launch('엔딩 선택');await page.locator('#resume-journey').click();await ready();await page.waitForTimeout(800);
  const choices=await page.evaluate(()=>[...document.querySelectorAll('.ending-choices button')].map(b=>b.textContent));ok('ending: two choices',choices.join('/')==='다리를 건넌다/탑에 남는다',choices.join('/'));await shot('04-ending-choice');
  await page.locator('.ending-choices [data-ending="stay"]').click();await page.waitForTimeout(800);
  for(let i=0;i<12;i++){if(await page.locator('.ending-mark').count())break;const go=page.locator('#ending-next');if(!(await go.count()))break;await go.click();await page.waitForTimeout(500);await go.click().catch(()=>{});await page.waitForTimeout(400);}
  const record=await page.evaluate(()=>document.querySelector('.ending-record')?.textContent||'');ok('ending: tower ending reached',record.includes('탑에 남음'),record);await shot('05-ending-stay');
  report.storage=await page.evaluate(()=>Object.keys(localStorage).sort());
  ok('saves stay in this browser under tcw.* only',report.storage.every(k=>k.startsWith('tcw.')),report.storage.join(','));
}catch(e){report.errors.push(String(e));ok('run',false,String(e));}
ok('no request left 127.0.0.1',report.external.length===0,report.external.slice(0,5).join(' '));
report.passed=report.checks.filter(c=>c.pass).length;report.failed=report.checks.filter(c=>!c.pass).length;
await writeFile(OUT+'/report.json',JSON.stringify(report,null,1));await browser.close();
