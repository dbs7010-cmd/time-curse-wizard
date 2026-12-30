// 2026-12-30 (봄 두 경로): continuous captures of the first spring's two places, played by tapping the real buttons of
// trial/play.html (CI only: .github/workflows/screens-capture.yml on a branch whose name holds "routes").
// Fights between the route scenes are tapped too; only the long walk to the guardian is fast-forwarded by the engine
// and resumed from the save, as a player would resume it.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const ROOT=process.env.APP_URL||'http://127.0.0.1:3001',OUT=process.env.OUT||'screens-routes',PLAY=ROOT+'/trial/play.html?debug=1';
const [VW,VH]=(process.env.VIEWPORT||'390x844').split('x').map(Number);
await mkdir(OUT,{recursive:true});
const browser=await chromium.launch(),report={screens:[],errors:[],checks:{}};
const ready=page=>page.waitForFunction("document.body.dataset.phase==='ready'&&!document.querySelector('#scene-curtain.on')",null,{timeout:30000});
const state=page=>page.evaluate('trialInspection.state()');
let n=0;
async function shot(page,name,note=''){await page.waitForTimeout(300);const file=String(++n).padStart(2,'0')+'-'+name;await page.screenshot({path:OUT+'/'+file+'.png'});
  const s=await state(page).catch(()=>null);report.screens.push({file,note,scene:s?.scene,node:s?.node,route:s?.route||null,hp:s?.player?.hp,sand:s?.supplies?.sand,guard:s?.supplies?.guard,log:s?.battle?.log?.slice(-2)||null});console.log('SHOT',file,note);}
async function open(seed,motion='reduce'){const context=await browser.newContext({viewport:{width:VW,height:VH},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:motion,...(motion==='reduce'?{}:{recordVideo:{dir:OUT+'/video-'+seed,size:{width:VW,height:VH}}})});
  await context.addInitScript(`crypto.getRandomValues=a=>{a.fill(${seed});return a;}`);await context.addInitScript('globalThis.process??={env:{}};');
  const page=await context.newPage();page.on('pageerror',e=>report.errors.push(String(e)));await page.goto(PLAY,{waitUntil:'networkidle'});await ready(page);return {context,page};}
// A run fast-forwarded by the engine to a checkpoint, saved and resumed through the title's 이어 걷기 button.
async function resumeAt(page,{seed,talent,opts,plan,until}){
  const ok=await page.evaluate(async({seed,talent,opts,plan,until})=>{const E=await import('../src/engine.js'),J=await import('./journey.js'),{choosePolicy}=await import('../tests/policy.mjs');
    const stop=new Function('s','return '+until);let s=E.newRun(seed,talent,2,1,opts);
    for(let i=0;i<900&&!stop(s);i++){const node=s.scene==='story'?E.currentNode(s):null;let a;
      if(node?.route&&node.route!=='rest'){const c=node.choices;const k=c.findIndex(x=>(x.routePlace&&x.routePlace===plan.place)||(x.routeWay&&x.routeWay===plan.way)||(plan.keeper==='side'&&x.routeSide)||(plan.keeper==='help'&&x.routeHelp));a=k>=0?{type:'choose',index:k}:choosePolicy(s,0,{revive:false});}
      else a=choosePolicy(s,0,{revive:true});s=E.step(s,a).state;}
    if(!stop(s))return false;localStorage.setItem(J.SPRING_SAVE_KEY,J.encodeSpringSave(s,{enemyId:s.battle?.enemyId||null}));return true;},{seed,talent,opts,plan,until});
  if(!ok)throw new Error('checkpoint not reached: '+until);
  await page.reload({waitUntil:'networkidle'});await ready(page);await page.locator('#resume-journey').click();await ready(page);await page.waitForTimeout(500);
}
async function tapChoice(page,pick){const s=await state(page);const index=await page.evaluate(({pick})=>{const n=[...document.querySelectorAll('.story-choice')];const el=n.find(b=>b.dataset.place===pick||b.dataset.way===pick||(pick==='side'&&/샛문/.test(b.textContent))||(pick==='help'&&/함께/.test(b.textContent)));return el?el.dataset.choice:null;},{pick});
  if(index===null)throw new Error('no choice '+pick+' at node '+s?.node);await page.locator(`[data-choice="${index}"]`).click();}
// Taps the battle buttons (or reward cards) the test bot would pick, until a condition holds.
async function tapUntil(page,until,limit=80){
  for(let i=0;i<limit;i++){const s=await state(page);if(new Function('s','return '+until)(s))return true;
    const a=await page.evaluate(async()=>{const {choosePolicy}=await import('../tests/policy.mjs');return choosePolicy(trialInspection.state(),0,{revive:true});});
    const panel='#action-panel';
    if(a.type==='battle')await page.locator(`${panel} [data-skill="${a.id}"], #player-status [data-skill="${a.id}"]`).first().click({timeout:8000});
    else if(a.type==='take'){await page.locator(`${panel} .reward-option`).nth(a.index).click();if(await page.locator('#confirm-reward:not([disabled])').count())await page.locator('#confirm-reward').click();}
    else if(a.type==='choose')await page.locator(`[data-choice="${a.index}"]`).click();
    else if(a.type==='raise')await page.locator('#raise-corpse').click();
    else if(a.type==='leave')await page.locator('#leave-shop').click();
    else if(a.type==='revive')await page.locator('#revive-ad, #revive-gem, [data-revive]').first().click().catch(()=>{});
    else if(a.type==='startShard')await page.locator(`${panel} .reward-option`).nth(a.index).click();
    else throw new Error('tap '+a.type);
    await ready(page);}
  return false;
}
const FIRE={basic:'fireball',guard:'veil'},PLAIN={basic:'boneCharge',guard:'boneWall'};
try{
  // 1. 그을린 둑길 with fire: the fork, the web, the burn (motion on), the flank fight, the reeds, the scorched guardian.
  {const {page,context}=await open(61,'no-preference');
    await resumeAt(page,{seed:77,talent:'mage',opts:FIRE,plan:{},until:"s.node===2&&s.scene==='story'"});
    await shot(page,'fork','두 갈래 길: 장소와 위험만');
    await tapChoice(page,'dike');await ready(page);await shot(page,'dike-web','거미줄이 덮은 둑: 불로 태우기 모래 4');
    const before=await state(page);await tapChoice(page,'burn');await page.waitForTimeout(420);await page.screenshot({path:OUT+'/'+String(++n).padStart(2,'0')+'-dike-burning.png'});report.screens.push({file:String(n).padStart(2,'0')+'-dike-burning',note:'태우는 중 (0.4초)'});
    await ready(page);
    // The burnt notebook (a skill pick) first, then the flank fight.
    await tapUntil(page,"s.scene==='battle'",6);const fight=await state(page);
    report.checks.burn={sandBefore:before.supplies.sand,sandAfter:fight.supplies.sand,enemy:fight.battle.enemyId,priority:fight.battle.priority||0,burn:fight.battle.burn,hp:fight.battle.hp,maxHp:fight.battle.maxHp};
    await shot(page,'dike-flank','측면 전투: 우선권·화상·체력 85%');
    // Save and restore in the middle of the fight: the same battle comes back.
    const saved=await state(page);await page.reload({waitUntil:'networkidle'});await ready(page);await page.locator('#resume-journey').click();await ready(page);const back=await state(page);
    report.checks.restore={same:JSON.stringify(saved)===JSON.stringify(back),node:back.node,enemy:back.battle?.enemyId,turn:back.battle?.turn};
    await shot(page,'dike-flank-restored','새로고침 후 이어 걷기');
    await tapUntil(page,"s.node===5&&s.scene==='story'",60);await shot(page,'dike-reeds','타 버린 갈대밭');
    await context.close();}
  {const {page,context}=await open(62);
    await resumeAt(page,{seed:77,talent:'mage',opts:FIRE,plan:{place:'dike',way:'burn'},until:"s.scene==='battle'&&s.battle.enemyId==='spring'"});
    await shot(page,'dike-guardian','수호자: 그을림 칩·화상');
    await tapUntil(page,"s.scene!=='battle'||s.battle.scorch<2||s.battle.turn>4",8);await shot(page,'dike-guardian-scorch','그을린 꽃잎: 막이 생기지 않음');
    await context.close();}
  // 2. 무너진 수문 with a barrier: the gatekeeper, the ward (motion on), his scene, the guardian's late blow taken by him.
  {const {page,context}=await open(63,'no-preference');
    await resumeAt(page,{seed:78,talent:'mage',opts:FIRE,plan:{place:'sluice'},until:"s.node===3&&s.scene==='story'"});
    await shot(page,'sluice','물살 속의 수문지기: 방어 3회');
    const before=await state(page);await tapChoice(page,'shield');await page.waitForTimeout(450);await page.screenshot({path:OUT+'/'+String(++n).padStart(2,'0')+'-sluice-ward.png'});report.screens.push({file:String(n).padStart(2,'0')+'-sluice-ward',note:'장막으로 물살 막는 중'});
    await ready(page);await tapUntil(page,"s.node===4&&s.scene==='story'",6);const kept=await state(page);
    report.checks.shield={guardBefore:before.supplies.guard,guardAfter:kept.supplies.guard,ally:kept.route?.ally};
    await shot(page,'sluice-keeper','수문지기 장면: 샛문 / 함께 닫기');
    await tapChoice(page,'help');await ready(page);await tapUntil(page,"s.scene==='battle'",4);await shot(page,'sluice-toad','두꺼비: 수문판에 맞아 70%');
    await context.close();}
  {const {page,context}=await open(64);
    await resumeAt(page,{seed:78,talent:'mage',opts:FIRE,plan:{place:'sluice',way:'shield',keeper:'help'},until:"s.scene==='battle'&&s.battle.enemyId==='spring'"});
    await shot(page,'sluice-guardian','수호자: 수문지기 칩');
    // Bring the guardian to its second act with its heavy blow next (the save stands in for the first half).
    await page.evaluate(async()=>{const E=await import('../src/engine.js'),C=await import('../src/content.js'),J=await import('./journey.js');const s=trialInspection.state();
      s.battle.hp=Math.floor(s.battle.maxHp*.45);const two=C.ENEMIES.spring.phaseTwo;s.battle.index=two.findIndex(m=>m.heavy);s.battle.telegraphed=true;s.battle.priority=0;localStorage.setItem(J.SPRING_SAVE_KEY,J.encodeSpringSave(s,{enemyId:'spring'}));});
    await page.reload({waitUntil:'networkidle'});await ready(page);await page.locator('#resume-journey').click();await ready(page);
    await shot(page,'sluice-act2','2막: 큰 공격 예고');const hp=(await state(page)).player.hp;
    await page.locator('#action-panel [data-skill="fireball"]').first().click();await ready(page);const after=await state(page);
    report.checks.ally={hpBefore:hp,hpAfter:after.player.hp,ally:after.battle?.ally,log:after.battle?.log?.slice(-3)};
    await shot(page,'sluice-act2-blocked','수문지기가 받아 냄');
    await context.close();}
  // 3. A build without fire or a barrier: the closed ways stay on screen.
  {const {page,context}=await open(65);
    await resumeAt(page,{seed:79,talent:'necromancer',opts:PLAIN,plan:{place:'dike'},until:"s.node===3&&s.scene==='story'"});await shot(page,'plain-dike','불 기술 없음: 닫힌 선택');await context.close();}
  {const {page,context}=await open(66);
    await resumeAt(page,{seed:79,talent:'necromancer',opts:PLAIN,plan:{place:'sluice'},until:"s.node===3&&s.scene==='story'"});await shot(page,'plain-sluice','막는 방어 없음: 닫힌 선택');
    await tapChoice(page,'cross');await ready(page);await tapUntil(page,"s.scene==='battle'",4);await shot(page,'plain-cross','들보를 건너 여울집게');await context.close();}
  // 4. A fall and a new spring: the road opens again, nothing of the last run kept.
  {const {page,context}=await open(67);
    await resumeAt(page,{seed:80,talent:'mage',opts:FIRE,plan:{place:'dike',way:'creep'},until:"s.node===4&&s.scene==='battle'"});
    await shot(page,'creep-ambush','기어가다 들킴: 먼저 맞음');
    await page.evaluate(async()=>{const J=await import('./journey.js');const s=trialInspection.state();s.player.hp=1;s.revives=2;s.battle.hp=s.battle.maxHp=999;localStorage.setItem(J.SPRING_SAVE_KEY,J.encodeSpringSave(s,{enemyId:s.battle.enemyId}));});
    await page.reload({waitUntil:'networkidle'});await ready(page);await page.locator('#resume-journey').click();await ready(page);
    for(let i=0;i<20;i++){const s=await state(page);if(s.scene!=='battle')break;await page.locator('#action-panel [data-skill="fireball"]').first().click();await ready(page);}
    await shot(page,'fall','쓰러짐');const dead=await state(page);report.checks.fall={scene:dead.scene,routes:dead.routes,route:dead.route??null,node:dead.node};
    await context.close();}
}catch(e){report.errors.push(String(e));console.log('ERROR',String(e));}
await writeFile(OUT+'/report.json',JSON.stringify(report,null,1));await browser.close();
