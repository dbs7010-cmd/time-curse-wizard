// 2026-12-30 (엉성이님 '여기서 바로 하게'): open the artifact copy (scripts/artifact-copy.mjs) the way a claude.ai artifact
// page opens: inside a sandboxed frame on another origin, under a strict content policy, on 360x640 and 412x800 phones.
// Plays from the launcher through the first fight. Mode 'storage' lets the frame keep storage; 'nostorage' takes it away.
// CI only (.github/workflows/qa-pack.yml). Usage: node scripts/artifact-frame-check.mjs <artifact dir>
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
const DIR=process.argv[2],OUT=process.env.OUT||'qa-report';await mkdir(OUT,{recursive:true});
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.txt':'text/plain','.md':'text/plain','.webmanifest':'application/manifest+json'};
const CSP="default-src 'self'; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self'; worker-src 'self' blob:";
createServer(async(req,res)=>{const path=normalize(decodeURIComponent(new URL(req.url,'http://x').pathname)).replace(/^(\.\.[/\\])+/,'');const file=join(DIR,path.endsWith('/')?path+'index.html':path);
  try{const body=await readFile(file);res.writeHead(200,{'content-type':TYPES[extname(file)]||'application/octet-stream','content-security-policy':CSP,'access-control-allow-origin':'*'});res.end(body);}catch{res.writeHead(404);res.end();}}).listen(47302,'127.0.0.1');
createServer((req,res)=>{const mode=new URL(req.url,'http://x').searchParams.get('mode');const sandbox='allow-scripts allow-forms allow-popups allow-pointer-lock'+(mode==='nostorage'?'':' allow-same-origin');
  res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end(`<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;background:#000}iframe{border:0;width:100%;height:100%;display:block}</style><iframe sandbox="${sandbox}" src="http://127.0.0.1:47302/index.html"></iframe>`);}).listen(47303,'127.0.0.1');
const browser=await chromium.launch(),report={checks:[],errors:[],external:[]};
const ok=(name,pass,detail='')=>{report.checks.push({name,pass:Boolean(pass),detail});console.log(pass?'PASS':'FAIL',name,detail);};
for(const [w,h] of [[360,640],[412,800]])for(const mode of ['storage','nostorage']){
  const tag=`${w}x${h}-${mode}`,ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  ctx.on('request',r=>{const u=new URL(r.url());if(!['127.0.0.1','localhost'].includes(u.hostname)&&!/^(data|blob):/.test(u.protocol))report.external.push(r.url());});
  const page=await ctx.newPage(),errs=[];page.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200));});page.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  try{
    await page.goto(`http://127.0.0.1:47303/?mode=${mode}`,{waitUntil:'networkidle'});
    const frame=()=>page.frames().find(f=>f.url().startsWith('http://127.0.0.1:47302/'));
    await page.waitForTimeout(800);await page.screenshot({path:`${OUT}/artifact-${tag}-0-launcher.png`});
    await frame().getByText('처음부터',{exact:true}).click();await page.waitForTimeout(1500);
    await frame().waitForSelector('#new-journey',{timeout:60000});await page.screenshot({path:`${OUT}/artifact-${tag}-1-title.png`});
    // The launcher's link worked; reopen the same page with ?debug=1 so the check can read the run (same files, same frame).
    await frame().goto('http://127.0.0.1:47302/trial/play.html?debug=1',{waitUntil:'networkidle'});await frame().waitForSelector('#new-journey',{timeout:60000});
    const f=frame();await f.click('#new-journey');await f.click('.talent-card[data-talent="mage"]');await f.click('#talent-next');await f.click('#start-journey');
    for(let i=0;i<60;i++){if(await f.evaluate("Boolean(globalThis.trialInspection?.state()?.scene)").catch(()=>false))break;const b=f.locator('.prologue-skip:visible, #begin-journey:visible').first();if(await b.count())await b.click().catch(()=>{});await page.waitForTimeout(400);}
    let battle=false,won=false;
    for(let n=0;n<120&&!won;n++){
      await f.waitForFunction("document.body.dataset.phase==='ready'&&!document.querySelector('#scene-curtain.on')",null,{timeout:30000}).catch(()=>{});
      const s=await f.evaluate('trialInspection.state()');
      if(s.scene==='battle'&&!battle){battle=true;await page.waitForTimeout(500);await page.screenshot({path:`${OUT}/artifact-${tag}-2-first-battle.png`});}
      if(battle&&s.scene==='reward'){won=true;break;}if(['death','chapter'].includes(s.scene))break;
      if(s.scene==='battle'){await f.locator('#action-panel [data-skill]:not([disabled])').first().click({timeout:8000});continue;}
      if(s.scene==='story'){const c=f.locator('[data-choice]').first();if(await c.count()){await c.click();continue;}const k=f.locator('[data-continue]').first();if(await k.count()){await k.click();continue;}}
      if(s.scene==='reward'){await f.locator('#action-panel .reward-option').first().click();continue;}
      await page.waitForTimeout(300);
    }
    await page.screenshot({path:`${OUT}/artifact-${tag}-3-after.png`});
    const stored=await f.evaluate(()=>{try{return Object.keys(localStorage).filter(k=>k.startsWith('tcw.')).length;}catch(e){return 'throws';}});
    ok(`artifact ${tag}: title opens`,true);ok(`artifact ${tag}: first battle opens`,battle);ok(`artifact ${tag}: first fight won`,won,'saves '+stored);
  }catch(e){ok(`artifact ${tag}: run`,false,String(e).slice(0,200));}
  report.errors.push(...errs.map(e=>tag+' '+e));await ctx.close();
}
ok('artifact: no request left 127.0.0.1',!report.external.length,report.external.slice(0,5).join(' '));
await writeFile(`${OUT}/artifact-report.json`,JSON.stringify(report,null,1));await browser.close();process.exit(0);
