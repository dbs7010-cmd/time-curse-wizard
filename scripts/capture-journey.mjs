// Records one real journey of the release build (trial/play.html) for an unpublished promo cut:
// spring run with motion on → the echoRune equipment reward is picked by tapping its card → the
// spring guardian → the chapter screen. CI only (.github/workflows/journey-capture.yml).
// Clicks visible buttons; reads state through ?debug=1 only; marks event times for editing.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const URL_=(process.env.APP_URL||'http://127.0.0.1:3001')+'/trial/play.html?debug=1',OUT='capture',SEED=Number(process.env.SEED||12),WANT=process.env.GEAR||'gear:echoRune';
await mkdir(OUT,{recursive:true});
const browser=await chromium.launch();
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,recordVideo:{dir:OUT+'/video',size:{width:390,height:844}}});
await context.addInitScript(`crypto.getRandomValues=a=>{a.fill(${SEED});return a;}`);
await context.addInitScript('globalThis.process??={env:{}};');
const page=await context.newPage(),t0=Date.now(),events=[],errors=[];
page.on('pageerror',e=>errors.push(String(e)));
const mark=(name,extra={})=>{events.push({name,t:+((Date.now()-t0)/1000).toFixed(2),...extra});console.log(name,events.at(-1).t);};
const ready=()=>page.waitForFunction("document.body.dataset.phase==='ready'&&!document.querySelector('#scene-curtain.on')",null,{timeout:30000});
const state=()=>page.evaluate('trialInspection.state()');
const policy=s=>page.evaluate(async s=>{const {choosePolicy}=await import('../tests/policy.mjs');return choosePolicy(s,0,{revive:false});},s);
async function perform(a){
  const click=async sel=>{const l=page.locator(sel).first();await l.waitFor({state:'visible',timeout:10000});await l.click();};
  const panel='#action-panel';
  if(a.type==='battle')await click(`${panel} [data-skill="${a.id}"], #player-status [data-skill="${a.id}"]`);
  else if(a.type==='continue')await click('[data-continue]');
  else if(a.type==='choose')await click(`[data-choice="${a.index}"]`);
  else if(a.type==='startShard'||a.type==='take'){await page.locator(`${panel} .reward-option`).nth(a.index).click();if(a.type==='take'&&await page.locator('#confirm-reward:not([disabled])').count())await click('#confirm-reward');}
  else if(a.type==='reroll')await click('#reroll-reward');
  else if(a.type==='rerollShard')await click('#reroll-shard');
  else if(a.type==='restReward')await click('#pass-reward');
  else if(a.type==='leave')await click('#leave-shop');
  else if(a.type==='tome')await page.locator('.tome-option').nth(a.index).click();
  else if(a.type==='travel')await click('[data-travel]');
  else throw new Error('unsupported '+JSON.stringify(a));
  await ready();
}
await page.goto(URL_,{waitUntil:'networkidle'});await ready();mark('title');
await page.locator('#new-journey').click();await page.locator('.talent-card[data-talent="mage"]').click();await page.locator('#talent-next').click();await page.locator('#start-journey').click();
for(let i=0;i<40;i++){if(await page.evaluate("Boolean(trialInspection.state()?.scene)"))break;const b=page.locator('.prologue-skip:visible, #begin-journey:visible').first();if(await b.count())await b.click().catch(()=>{});await page.waitForTimeout(500);}
await ready();mark('run-start');
let took=false,afterGearBattle=false,guardian=false,actions=0,result='unknown';
for(;actions<300;actions++){
  const s=await state();
  if(s.scene==='chapter'){mark('chapter');await page.waitForTimeout(3500);result='won';break;}
  if(s.scene==='death'||s.battle?.fallen){mark('fallen');result='fallen';break;}
  if(s.scene==='battle'&&took&&!afterGearBattle){afterGearBattle=true;mark('battle-after-gear',{enemy:s.battle.enemyId});}
  if(s.scene==='battle'&&s.battle.enemyId==='spring'&&!guardian){guardian=true;mark('guardian');await page.waitForTimeout(1500);}
  const cards=page.locator('#action-panel .reward-option');
  if(!took&&s.scene!=='battle'&&await cards.count()){
    const ids=await cards.evaluateAll(n=>n.map(e=>e.dataset.reward));const at=ids.indexOf(WANT);
    if(at>=0){mark('gear-offer',{offers:ids});await page.waitForTimeout(1800);await cards.nth(at).click();
      if(await page.locator('#confirm-reward:not([disabled])').count())await page.locator('#confirm-reward').click();
      await ready();took=true;mark('gear-taken');await page.waitForTimeout(1500);
      const after=await state();events.at(-1).passives=after.build.passives;continue;}
  }
  const a=await policy(s);if(a.type==='giveUp'){mark('fallen');result='fallen';break;}
  await perform(a);
  if(s.scene==='battle')await page.waitForTimeout(250);
}
const final=await state();
await writeFile(OUT+'/events.json',JSON.stringify({seed:SEED,want:WANT,result,actions,tookGear:took,events,final:{scene:final.scene,stage:final.stage,hp:final.player?.hp,passives:final.build?.passives,actives:final.build?.actives},errors},null,1));
await context.close();await browser.close();
console.log(JSON.stringify({result,took,actions,errors:errors.slice(0,3)}));
if(errors.length||result!=='won'||!took)process.exitCode=1;
