// Records the 3-minute boss demo (trial/demo.html) in a real Chromium, two ways of playing the same fight.
// CI only (.github/workflows/demo-capture.yml). Clicks visible buttons; reads the state through ?debug=1 only.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const BASE=process.env.DEMO_URL||'http://127.0.0.1:3001/trial/demo.html?debug=1',OUT='capture';
await mkdir(OUT,{recursive:true});
const report=[];
const browser=await chromium.launch();
for(const style of ['attack','read']){
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,recordVideo:{dir:OUT+'/video-'+style,size:{width:390,height:844}}});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  const t0=Date.now();await page.goto(BASE,{waitUntil:'networkidle'});
  const ready=()=>page.waitForFunction("document.body.dataset.phase==='ready'",null,{timeout:30000});
  await ready();await page.waitForTimeout(1500);await page.screenshot({path:`${OUT}/${style}-01-start.png`});
  let turns=0,shots=0;const picks=[];
  for(;turns<60;turns++){
    if(await page.evaluate("Boolean(document.body.dataset.demoEnd)"))break;
    const id=await page.evaluate(async style=>{
      const s=trialInspection.state(),{intent,actionAvailability,knownSpells}=await import('../src/engine.js');
      if(s.scene!=='battle'||!s.battle||s.battle.fallen)return null;
      const m=intent(s),can=id=>!actionAvailability(s,id),start={mage:'fireball'}[s.talent]||'fireball';
      const skills=knownSpells(s).filter(id=>id!==start&&can(id));
      if(s.player.hp<s.player.maxHp*.3&&can('potion'))return 'potion';
      if(style==='read'&&m&&(m.heavy||m.multiplier>=1.8)&&can('guard'))return 'guard';
      if(style==='read'&&skills.length)return skills[0];
      return can(start)?start:skills[0]||'guard';
    },style);
    if(!id)break;picks.push(id);
    await page.locator(`#action-panel button[data-skill="${id}"], #player-status [data-skill="${id}"]`).first().click();
    await ready();await page.waitForTimeout(400);
    if(turns===3||turns===8){await page.screenshot({path:`${OUT}/${style}-0${2+shots}-turn${turns}.png`});shots++;}
  }
  await page.waitForTimeout(1200);await page.screenshot({path:`${OUT}/${style}-09-end.png`});
  const end=await page.evaluate("({result:document.body.dataset.demoEnd||null,text:document.querySelector('.demo-end')?.innerText||'',saved:Object.keys(localStorage).filter(k=>!k.includes('settings'))})");
  report.push({style,seconds:Math.round((Date.now()-t0)/1000),turns,picks,end,errors});
  await context.close();
}
await browser.close();
await writeFile(OUT+'/report.json',JSON.stringify(report,null,1));
console.log(JSON.stringify(report,null,1));
if(report.some(r=>r.errors.length))process.exitCode=1;
