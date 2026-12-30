// 2026-12-30 (민건님 18:56): pictures of the standalone design mock (design/ui-mock-20261230) at one viewport.
// CI only (screens-capture.yml, branch name holds "mock"). The mock is plain HTML with its own images; nothing of the game runs.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const URL0=(process.env.MOCK_URL||'http://127.0.0.1:3002/design/ui-mock-20261230/index.html'),OUT=process.env.OUT||'screens-mock';
const [VW,VH]=(process.env.VIEWPORT||'390x844').split('x').map(Number);
const SCREENS=['fate','fate-detail','fate-refreshed','battle','battle-intent','info','info-trait','reward','sluice'];
await mkdir(OUT,{recursive:true});
const browser=await chromium.launch(),report={viewport:VW+'x'+VH,screens:[],errors:[]};
const context=await browser.newContext({viewport:{width:VW,height:VH},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
const page=await context.newPage();page.on('pageerror',e=>report.errors.push(String(e)));page.on('requestfailed',r=>report.errors.push('missing '+r.url()));
await page.goto(URL0,{waitUntil:'networkidle'});
for(const [i,id] of SCREENS.entries()){
  await page.evaluate(id=>{location.hash=id;},id);await page.waitForTimeout(250);
  const file=String(i+1).padStart(2,'0')+'-'+id;await page.screenshot({path:OUT+'/'+file+'.png'});
  // Sizes of every tile on the screen, so one size can be checked.
  const tiles=await page.evaluate(id=>[...document.querySelectorAll('#w-'+id+' .slots .tile, #w-'+id+' .rc .tile, #w-'+id+' .fc .tile')].map(t=>{const r=t.getBoundingClientRect();return Math.round(r.width)+'x'+Math.round(r.height);}),id);
  const overflow=await page.evaluate(id=>[...document.querySelectorAll('#w-'+id+' *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+1||r.bottom>innerHeight+1);}).length,id);
  report.screens.push({file,tiles:[...new Set(tiles)],overflow});console.log('SHOT',file);
}
await page.goto(URL0,{waitUntil:'networkidle'});await page.setViewportSize({width:1600,height:1400});await page.screenshot({path:OUT+'/00-gallery.png',fullPage:true});
await writeFile(OUT+'/report.json',JSON.stringify(report,null,1));await browser.close();console.log('errors',report.errors.length);
