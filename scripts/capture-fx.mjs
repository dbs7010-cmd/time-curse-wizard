// Records battle effects in a real Chromium (CI only: .github/workflows/fx-capture.yml).
// Builds a save at the first-spring boss with several skills, resumes it, casts each skill and guards,
// records a video at normal speed, then measures frame times with the CPU slowed 4x (a low-end phone stand-in).
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { newRun, step, enemyStats } from '../src/engine.js';
import { learnSkill } from '../src/combat-skills.js';
import { choosePolicy } from '../tests/policy.mjs';
import { encodeSpringSave, SPRING_SAVE_KEY } from '../trial/journey.js';
const ROOT=process.env.APP_URL||'http://127.0.0.1:3001',OUT=process.env.OUT||'fx',PLAY=ROOT+'/trial/play.html?debug=1&look=a';
await mkdir(OUT,{recursive:true});
const PLAN={mage:['arcaneBolt','iceLance','comet'],spellblade:['runeEdge','flurry','finishCut'],necromancer:['darkBolt','wispCall','drainThread']},START={mage:'fireball',spellblade:'arcslash',necromancer:'boneCharge'};
function save(talent){
  let s=newRun(12,talent,2,1);
  for(let i=0;i<800;i++){if(s.scene==='battle'&&s.battle.turn<=1&&enemyStats(s).boss&&(talent!=='necromancer'||(s.minions||[]).filter(m=>m.hp>0).length>=2))break;s=step(s,s.scene==='threshold'?{type:'ascend'}:choosePolicy(s,0,{revive:true})).state;}
  for(const id of PLAN[talent]){if(s.build.actives[id])continue;const keys=Object.keys(s.build.actives);if(keys.length<4)learnSkill(s,id);else learnSkill(s,id,keys.find(k=>k!==START[talent]&&!PLAN[talent].includes(k)));}
  s.player.hp=s.player.maxHp;return encodeSpringSave(s);
}
const ready=page=>page.waitForFunction("document.body.dataset.phase==='ready'&&!document.querySelector('#scene-curtain.on')",null,{timeout:30000});
const browser=await chromium.launch(),report=[];
for(const talent of (process.env.TALENTS||'mage,spellblade,necromancer').split(','))for(const mode of ['video','slow']){
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'no-preference',...(mode==='video'?{recordVideo:{dir:`${OUT}/${talent}`,size:{width:390,height:844}}}:{})});
  const encoded=save(talent);
  await context.addInitScript(([k,v])=>{if(!sessionStorage.getItem('fx-seeded')){localStorage.setItem(k,v);localStorage.setItem('tcw.saved-at',String(Date.now()));sessionStorage.setItem('fx-seeded','1');}
    window.__ft=[];let last=0;const f=t=>{if(last)window.__ft.push(t-last);last=t;requestAnimationFrame(f);};requestAnimationFrame(f);},[SPRING_SAVE_KEY,encoded]);
  await context.addInitScript('globalThis.process??={env:{}};');
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  if(mode==='slow'){const cdp=await context.newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});}
  await page.goto(PLAY,{waitUntil:'networkidle'});await ready(page);
  await page.locator('#resume-journey').click();await ready(page);await page.waitForTimeout(900);
  const casts=[];
  for(const id of [START[talent],...PLAN[talent],'guard','potion',START[talent],...(talent==='necromancer'?PLAN[talent]:[])]){
    const sel=`#action-panel [data-skill="${id}"], #player-status [data-skill="${id}"]`;const b=page.locator(sel).first();
    if(!await b.count()||await b.isDisabled().catch(()=>true)){casts.push({id,skipped:true});continue;}
    await page.evaluate(()=>{window.__ft=[];});const t0=Date.now();await b.click();await ready(page);const ms=Date.now()-t0;
    const ft=await page.evaluate(()=>window.__ft.slice());const n=ft.length||1,sum=ft.reduce((a,b)=>a+b,0);
    casts.push({id,ms,fps:Math.round(1000*n/(sum||1)),worstFrame:Math.round(Math.max(0,...ft)),longFrames:ft.filter(x=>x>50).length});
    await page.waitForTimeout(500);
    if(await page.evaluate("trialInspection.state()?.scene!=='battle'"))break;
  }
  const label=talent+'-'+mode;report.push({label,casts,errors});console.log(label,JSON.stringify(casts));
  if(mode==='video')await page.screenshot({path:`${OUT}/${talent}-end.png`});
  // Text cut off on the battle screen (ellipsis or hidden overflow), with the corpse cards in view.
  const clipped=await page.evaluate(()=>{const out=[];for(const el of document.querySelectorAll('body *')){const own=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!own)continue;const cs=getComputedStyle(el),r=el.getBoundingClientRect();if(!r.width||cs.display==='none'||cs.visibility==='hidden'||el.closest('[hidden]'))continue;
    if((cs.overflow==='hidden'||cs.textOverflow==='ellipsis'||cs.overflowX==='hidden'||cs.webkitLineClamp!=='none')&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+2))out.push((el.id?'#'+el.id:'')+'.'+String(el.className||'').split(' ')[0]+' '+el.textContent.trim().slice(0,30));}return [...new Set(out)];});
  report[report.length-1].clipped=clipped;console.log(label,'clipped',JSON.stringify(clipped));
  await context.close();
}
await browser.close();
await writeFile(OUT+'/report.json',JSON.stringify(report,null,1));
if(report.some(r=>r.errors.length))process.exitCode=1;
