// Screen-by-screen capture for the plain-UI review (CI only: .github/workflows/screens-capture.yml).
// Plays trial/play.html with visible buttons and saves a picture and the visible text of each screen.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const ROOT=process.env.APP_URL||'http://127.0.0.1:3001',OUT=process.env.OUT||'screens',PLAY=ROOT+'/trial/play.html?debug=1'+(process.env.LOOK?'&look='+process.env.LOOK:'')+(process.env.PLAIN?'&plain=1':'');
const [VW,VH]=(process.env.VIEWPORT||'390x844').split('x').map(Number);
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
const audit=page=>page.evaluate(()=>{const vw=innerWidth,vh=innerHeight,out={offscreen:[],clipped:[],overlap:[],smallTap:[],smallFont:[]};
  const vis=el=>{if(el.closest('[hidden],[aria-hidden="true"]'))return false;const d=el.closest('dialog');if(d&&!d.open)return false;const r=el.getBoundingClientRect(),cs=getComputedStyle(el);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&+cs.opacity>0.05;};
  const name=el=>(el.id?'#'+el.id:'')+'.'+String(el.className||'').split(' ')[0]+' '+(el.innerText||el.getAttribute('aria-label')||'').trim().slice(0,24);
  const btns=[...document.querySelectorAll('button,a,input,[role="radio"]')].filter(vis);
  for(const b of btns){const r=b.getBoundingClientRect();if(r.left<-1||r.right>vw+1)out.offscreen.push(name(b)+' x'+Math.round(r.left)+'..'+Math.round(r.right));
    if((r.height<32||r.width<32)&&!b.matches('input[type=range]'))out.smallTap.push(name(b)+' '+Math.round(r.width)+'x'+Math.round(r.height));}
  for(let i=0;i<btns.length;i++)for(let j=i+1;j<btns.length;j++){const a=btns[i],b=btns[j];if(a.contains(b)||b.contains(a))continue;const p=a.getBoundingClientRect(),q=b.getBoundingClientRect();
    const w=Math.min(p.right,q.right)-Math.max(p.left,q.left),h=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);if(w>2&&h>2){const area=w*h,small=Math.min(p.width*p.height,q.width*q.height);if(area>small*.15)out.overlap.push(name(a)+' ⟂ '+name(b));}}
  for(const el of document.querySelectorAll('body *')){if(!vis(el))continue;const own=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!own)continue;const cs=getComputedStyle(el);
    if(parseFloat(cs.fontSize)<11)out.smallFont.push(name(el)+' '+cs.fontSize);
    if((cs.overflow==='hidden'||cs.textOverflow==='ellipsis'||cs.overflowX==='hidden')&&el.scrollWidth>el.clientWidth+1)out.clipped.push(name(el)+' '+el.scrollWidth+'>'+el.clientWidth);
    const r=el.getBoundingClientRect();if(r.right>vw+1||r.left<-1)out.offscreen.push('text '+name(el));}
  for(const k of Object.keys(out))out[k]=[...new Set(out[k])].slice(0,20);return out;});
async function shot(page,name,note=''){await page.waitForTimeout(350);await page.screenshot({path:OUT+'/'+name+'.png'});const t=await texts(page);
  const long=t.filter(x=>x.len>=28);const issues=await audit(page);report.screens.push({name,note,issues,chars:t.reduce((n,x)=>n+x.len,0),items:t.length,long:long.map(x=>({cls:x.cls,id:x.id,len:x.len,text:x.text})),all:t});console.log('SHOT',name,t.length,'items',long.length,'long',JSON.stringify(Object.fromEntries(Object.entries(issues).map(([k,v])=>[k,v.length]))));}
async function open(seed=12){const context=await browser.newContext({viewport:{width:VW,height:VH},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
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
async function tab(page,id,name){const ok=await page.evaluate(id=>{const t=document.querySelector(`#tabbar [data-tab="${id}"]`);if(!t)return false;t.click();return true;},id);if(!ok){console.log('SKIP',name);return;}
  await page.waitForTimeout(400);await shot(page,name,'tab '+id);
  // 2026-12-29: a long press on a chip in 캐릭터 정보 opens its note on top; closing it leaves the info open.
  if(id==='bag'&&await page.locator('#details .info-chip, #details .pi-tile').count()){const chip=page.locator('#details .info-chip, #details .pi-tile').first();const b=await chip.boundingBox();if(b){await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.waitForTimeout(700);await page.mouse.up();await page.waitForTimeout(300);
    await shot(page,name+'-tip','long press on a chip');await page.locator('#tip-close').click().catch(()=>{});await page.waitForTimeout(250);const still=await page.evaluate(()=>document.querySelector('#details')?.open&&!document.querySelector('#tip')?.open);await shot(page,name+'-after-tip','info still open: '+still);}}
  if(id==='bag'&&await page.locator('#info-log').count()){await page.locator('#info-log').click().catch(()=>{});await page.waitForTimeout(300);await shot(page,name+'-log','battle log from info');
    if(process.env.PLAIN){
      const reopen=async()=>{await page.evaluate(()=>{document.querySelector('#details')?.close();document.querySelector('#tabbar [data-tab="bag"]')?.click();});await page.waitForTimeout(400);};
      // Preview only: 14 abilities, to show how the 능력 row folds (+N) and opens.
      await reopen();const many=await page.evaluate(()=>{const g=document.querySelectorAll('#details .pi-grid')[1];if(!g||!window.__tcwFold)return false;const t=g.querySelector('.pi-tile:not(.pi-more)');for(let i=0;i<13;i++)g.append(t.cloneNode(true));window.__tcwFold(g,10);return true;});
      if(many){await shot(page,name+'-many','preview: 14 abilities fold to +N');await page.locator('#details .pi-more').click().catch(()=>{});await page.waitForTimeout(250);await shot(page,name+'-many-open','preview: +N opened');}
      // Preview only: sample local records so the podium shows (removed right after).
      await page.evaluate(()=>{localStorage.setItem('tcw.scores.backup',localStorage.getItem('tcw.scores.v1')||'');const t=['mage','spellblade','mage','spellblade','mage'];localStorage.setItem('tcw.scores.v1',JSON.stringify([12400,9800,7650,5200,3100].map((score,i)=>({id:'sample'+i,score,talent:t[i],difficulty:2+(i%2),part:1,stage:7-i,ended:i===0,at:Date.now()}))));});
      await reopen();if(await page.locator('#info-rank').count()){await page.locator('#info-rank').click().catch(()=>{});await page.waitForTimeout(300);await shot(page,name+'-rank','ranking 전체 (signed out)');
        await page.locator('.pr-seg-btn').nth(1).click().catch(()=>{});await page.waitForTimeout(300);await shot(page,name+'-rank-mine','ranking 내 기록 (sample records)');
        await page.locator('.pr-tab').nth(1).click().catch(()=>{});await page.waitForTimeout(300);await shot(page,name+'-badges','achievements');}
      await page.evaluate(()=>{const b=localStorage.getItem('tcw.scores.backup');if(b)localStorage.setItem('tcw.scores.v1',b);else localStorage.removeItem('tcw.scores.v1');localStorage.removeItem('tcw.scores.backup');});}}
  if(id==='settings'&&await page.locator('#settings-help').count()){await page.locator('#settings-help').click().catch(()=>{});await page.waitForTimeout(300);await shot(page,'43-settings-help','guide from settings');}
  await page.evaluate(()=>{const d=document.querySelector('#details');if(d?.open)d.close();});await page.waitForTimeout(200);}
try{
  const {page}=await open();
  await shot(page,'01-title');
  await page.locator('#new-journey').click();await shot(page,'02-talent');
  await page.locator('.talent-card[data-talent="guardian"]').click();await shot(page,'03-talent-locked');
  await page.locator('.talent-card[data-talent="'+(process.env.TALENT||'mage')+'"]').click();await page.locator('#talent-next').click();await shot(page,'04-difficulty');
  await page.locator('#start-journey').click();await page.waitForTimeout(600);await shot(page,'05-prologue');
  for(let i=0;i<40;i++){if(await page.evaluate("Boolean(trialInspection.state()?.scene)"))break;const b=page.locator('.prologue-skip:visible, #begin-journey:visible').first();if(await b.count())await b.click().catch(()=>{});await page.waitForTimeout(500);}
  await ready(page);await shot(page,'06-first-scene');
  // 2026-12-30 (엉성이님 06:53): the start picks drawn at random: basic attack, then defence.
  for(const name of ['06a-start-basic','06b-start-guard']){const kind=await page.evaluate(()=>document.querySelector('#action-panel .reward-option')?.dataset.kind||'');if(!['basic','guardKind'].includes(kind))break;await shot(page,name);await perform(page,{type:'startShard',index:0});await ready(page);}
  const seen=new Set();let n=0;
  while(n++<400){const s=await state(page);if(!s||['death','chapter','finale'].includes(s.scene))break;
    const key=s.scene+(s.scene==='reward'?(':'+(s.reward?.kind||'')):'')+(s.scene==='battle'&&(s.battle?.turn||0)>2?':mid':'');
    if(!seen.has(key)){seen.add(key);await shot(page,String(10+seen.size).padStart(2,'0')+'-'+key.replace(/[:]/g,'-'));
      if(s.scene==='reward'&&!seen.has('grades')&&await page.locator('#action-panel .ability-wrap').count()>=2){seen.add('grades');
        // Preview only: dress the three cards as 일반 / 레어 / 레전더리 to show all grades in one shot.
        await page.evaluate(()=>{const names=['일반','레어','레전더리'];[...document.querySelectorAll('#action-panel .reward-option')].slice(0,3).forEach((c,i)=>{const g=String(i+1);c.dataset.grade=g;const t=c.querySelector('.reward-rarity');if(t)t.textContent=names[i];const w=c.querySelector('.ability-wrap');if(w){w.dataset.grade=g;w.querySelector('.ability-item').dataset.grade=g;w.querySelector('.ability-plus').textContent='+'+g;}});});
        await page.waitForTimeout(300);await shot(page,'17-grade-preview','grades preview');
        await page.evaluate(()=>{const d=document.querySelector('#details');if(d?.open)d.close();});await page.waitForTimeout(200);}
      if(!seen.has('tabs')&&s.scene==='reward'){seen.add('tabs');await tab(page,'bag','40-tab-info');await tab(page,'shop','41-tab-shop');await tab(page,'help','43-tab-help');await tab(page,'settings','44-tab-settings');}}
    if(s.scene==='story'&&!seen.has('portrait')&&await page.locator('.npc-portrait:visible').count()){seen.add('portrait');await shot(page,'15-story-portrait','story with a portrait');}
    if(s.scene==='battle'&&!seen.has('break')&&await page.locator('#turn-log .prose-tell[data-answer="break"]').count()){seen.add('break');const tight=await page.evaluate(()=>document.body.dataset.tight||'none');await shot(page,'20-battle-break','enemy charges (끊기) · tight '+tight);}
    if(s.scene==='battle'&&!seen.has('late')&&Object.keys(s.build?.actives||{}).length>=3){seen.add('late');await shot(page,'18-battle-skills');}
    if(s.scene==='battle'&&!seen.has('ult')&&(s.battle?.ult||0)>=5&&(s.supplies?.sand??0)>=4){seen.add('ult');await shot(page,'19-battle-ult');}
    const a=await policy(page,s);if(a.type==='giveUp')break;
    // 2026-12-29: a guardian's second-act card shows only while the turn plays, so watch for it during the turn.
    const bid=s.battle?.enemyId;
    // The guardian's own second-act habit, as the tell tag shows it (one shot per guardian).
    if(s.scene==='battle'&&['spring','summer','autumn','winter'].includes(bid)&&!seen.has('habit:'+bid)&&await page.evaluate(()=>{const t=document.querySelector('#turn-log .tell-tag');return Boolean(t&&['끊기','막기','흡수','맞서기'].includes(t.textContent)&&trialInspection.state()?.battle?.hp<=trialInspection.state()?.battle?.maxHp/2);})){
      const tag=await page.evaluate(()=>document.querySelector('#turn-log .prose-tell')?.textContent||'');if(/만개|정오|흡수|거울/.test(tag)){seen.add('habit:'+bid);await shot(page,'23-act2-'+bid,'second act habit '+tag);}}
    let watch=null;if(s.scene==='battle'&&!seen.has('phase:'+bid)&&['spring','summer','autumn','winter'].includes(bid)){
      watch=page.waitForFunction(()=>Boolean(document.querySelector('#scene-curtain.on'))&&document.querySelector('#scene-curtain .curtain-eyebrow')?.textContent==='2막',null,{timeout:9000})
        .then(async()=>{seen.add('phase:'+bid);await page.waitForTimeout(450);await page.screenshot({path:OUT+'/22-boss-phase-'+bid+'.png'});report.screens.push({name:'22-boss-phase-'+bid,note:'guardian second act card',issues:{offscreen:[],clipped:[]}});}).catch(()=>{});}
    await perform(page,a);if(watch)await Promise.race([watch,page.waitForTimeout(60)]);}
  try{const t=await page.evaluate(()=>window.tcwTelemetry?.export());if(t){const fs=await import('node:fs');fs.writeFileSync(OUT+'/telemetry.json',JSON.stringify(t,null,1));}}catch(e){console.log('telemetry export',e.message);}
  // 2026-12-29: which sounds really played in this run (ambience, music, effects), as evidence.
  try{const a=await page.evaluate(()=>window.trialInspection?.audio?.());if(a){const fs=await import('node:fs');fs.writeFileSync(OUT+'/audio.json',JSON.stringify(a,null,1));}}catch(e){console.log('audio',e.message);}
  const s=await state(page);await shot(page,'50-end-'+(s?.scene||'none'));
  // A fall: hardest level, attack only, then the fallen window and the death screen.
  const {page:p2}=await open(99);
  await p2.locator('#new-journey').click();await p2.locator('.talent-card[data-talent="mage"]').click();await p2.locator('#talent-next').click();
  await p2.evaluate(()=>{const r=document.querySelector('#difficulty');if(r){r.value=r.max;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}));}});
  await shot(p2,'60-difficulty-max');await p2.locator('#start-journey').click();
  for(let i=0;i<40;i++){if(await p2.evaluate("Boolean(trialInspection.state()?.scene)"))break;const b=p2.locator('.prologue-skip:visible, #begin-journey:visible').first();if(await b.count())await b.click().catch(()=>{});await p2.waitForTimeout(500);}
  await ready(p2);
  let maxEnd='';for(let i=0;i<300;i++){const st=await state(p2);if(!st||st.scene==='death')break;if(['finale','threshold'].includes(st.scene)){maxEnd=st.scene;report.screens.push({name:'max-difficulty-end',note:'reached '+st.scene+' at step '+i});break;}
    if(st.battle?.fallen){await shot(p2,'61-fallen');await p2.locator('#give-up').click();await ready(p2);continue;}
    let a=await policy(p2,st);if(st.scene==='battle'){const atk=await p2.locator('#action-panel [data-skill]:not([disabled])').first();if(await atk.count()){await atk.click();await ready(p2);continue;}}
    if(a.type==='giveUp')break;await perform(p2,a);}
  await p2.waitForTimeout(800);await shot(p2,'62-death');
  // 2026-12-29 (HQ 06:36): every guardian's second act, opened straight from a save at that guardian:
  // the strip as it drops past half, its own tagged habit, and what happens after one move.
  const ANSWER={spring:'guard',summer:'fireball',autumn:'fireball',winter:'guard'},RIGHT={spring:'fireball',summer:'guard',autumn:'guard',winter:'fireball'};
  for(const id of ['spring','summer','autumn','winter']){for(const mode of ['cross','habit','right']){
    const {page:p3,context:c3}=await open(55);
    const ok=await p3.evaluate(async({id,mode})=>{const C=await import('../src/content.js'),E=await import('../src/engine.js'),J=await import('./journey.js'),{choosePolicy}=await import('../tests/policy.mjs');
      const talent=mode==='right'&&id==='spring'?'guardian':'mage',S=await import('../src/skills.js');let s=E.newRun(77,talent,2,1,{basic:S.TALENTS[talent].start,guard:S.TALENT_GUARDS[talent].kind});s.stage=C.ROUTE.indexOf(id);for(let i=0;i<60&&s.scene!=='battle';i++)s=E.step(s,choosePolicy(s,0,{revive:false})).state;if(s.scene!=='battle')return false;
      s.node=E.chapter(s).nodes.findIndex(n=>n.enemy===id);s.battle.enemyId=id;s.battle.elite=false;s.battle.maxHp=E.enemyStats(s).maxHp;s.battle.enemyShield=0;s.battle.telegraphed=true;
      if(mode==='cross'){s.battle.hp=Math.floor(s.battle.maxHp*.5)+3;s.battle.index=C.ENEMIES[id].pattern.findIndex(m=>!m.preparing&&!m.heavy);}else{s.battle.hp=Math.floor(s.battle.maxHp*.42);s.battle.index=C.ENEMIES[id].phaseTwo.findIndex(m=>m.tag);}
      localStorage.setItem(J.SPRING_SAVE_KEY,J.encodeSpringSave(s,{enemyId:id}));return S.TALENTS[talent].start;},{id,mode});
    if(!ok){report.errors.push('no boss save '+id);await c3.close();continue;}
    await p3.reload({waitUntil:'networkidle'});await ready(p3);await p3.locator('#resume-journey').click();await ready(p3);
    if(mode==='cross'){const seenCard=p3.waitForFunction(()=>Boolean(document.querySelector('#scene-curtain.on'))&&document.querySelector('#scene-curtain .curtain-eyebrow')?.textContent==='2막',null,{timeout:12000}).then(async()=>{await p3.waitForTimeout(500);await p3.screenshot({path:OUT+'/22-boss-phase-'+id+'.png'});report.screens.push({name:'22-boss-phase-'+id,note:'second act strip',issues:{offscreen:[],clipped:[]}});}).catch(e=>report.errors.push('no strip '+id+' '+e.message));
      await perform(p3,{type:'battle',id:'fireball'});await seenCard;}
    else if(mode==='habit'){await shot(p3,'23-act2-'+id,'second act habit');await perform(p3,{type:'battle',id:ANSWER[id]});await ready(p3);await shot(p3,'24-act2-'+id+'-after','wrong answer '+ANSWER[id]);}
    else{const pick=id==='spring'?ok:RIGHT[id];await perform(p3,{type:'battle',id:pick});await ready(p3);await shot(p3,'25-act2-'+id+'-right','right answer '+pick);}
    await c3.close();}}
  // 2026-12-30 (엉성이님 06:53): the derive page: the attack in hand beside two others; and a boss reward's defence card.
  {const {page:p6,context:c6}=await open(58);
    await p6.evaluate(async()=>{const E=await import('../src/engine.js'),J=await import('./journey.js');let s=E.newRun(77,'necromancer',2,1,{basic:'boneCharge',guard:'boneWall'});s.build.actives.boneCharge=3;localStorage.setItem(J.SPRING_SAVE_KEY,J.encodeSpringSave(s,{}));});
    await p6.reload({waitUntil:'networkidle'});await ready(p6);await p6.locator('#resume-journey').click();await ready(p6);await shot(p6,'69-derive-pick','derive: 시체 돌격 beside two others');await c6.close();}
  // 2026-12-30 (핵심 루프 v2 4·5단계): a fusion card after a win, the fused attack in battle, the info panel, and an
  // enhancement card. A fire mage with 파이어볼 Lv5 and 불씨 Lv5 meets a spring fight at 1 health.
  for(const mode of ['fuse','enhance']){const {page:p5,context:c5}=await open(57);
    const ok=await p5.evaluate(async({mode})=>{const E=await import('../src/engine.js'),J=await import('./journey.js'),{choosePolicy}=await import('../tests/policy.mjs');
      let s=E.newRun(77,'mage',2,1,{basic:'fireball',guard:'veil'});s.build.actives.fireball=3;s=E.step(s,{type:'startShard',index:E.startShardOffers(s).indexOf('derive:fireball')}).state;
      for(let i=0;i<60&&s.scene!=='battle';i++)s=E.step(s,choosePolicy(s,0,{revive:false})).state;if(s.scene!=='battle')return false;
      s.build.actives.fireball=5;s.build.passives.embers=5;if(mode==='enhance')s.build.fused={'awaken:fire':1};s.battle.hp=1;
      localStorage.setItem(J.SPRING_SAVE_KEY,J.encodeSpringSave(s,{enemyId:s.battle.enemyId}));return true;},{mode});
    if(!ok){report.errors.push('no fusion save '+mode);await c5.close();continue;}
    await p5.reload({waitUntil:'networkidle'});await ready(p5);await p5.locator('#resume-journey').click();await ready(p5);
    if(mode==='enhance')await shot(p5,'73-battle-fused','fused attack button (태양 불씨 +1)');
    await perform(p5,{type:'battle',id:'fireball'});await ready(p5).catch(()=>{});await p5.waitForTimeout(600);
    const card=await p5.evaluate(()=>[...document.querySelectorAll('.reward-option')].map(e=>e.dataset.reward+'|'+e.dataset.merge+'|'+e.textContent).join(' / '));
    report.screens.push({name:'fusion-cards-'+mode,note:card});
    if(mode==='fuse'){await shot(p5,'70-merge-card','fusion card in the first slot');
      await p5.locator('.reward-option[data-merge="fuse"]').first().click().catch(e=>report.errors.push('merge click '+e.message));await ready(p5).catch(()=>{});await p5.waitForTimeout(500);
      await tab(p5,'bag','72-info-fused');}
    else{const has=await p5.locator('.reward-option[data-merge="enhance"]').count();await shot(p5,'74-enhance-card',has?'enhancement card':'no enhancement this time');}
    await c5.close();}
  // Sound on and off for the habit cues, and the fall recap after a second-act blow (2026-12-29 HQ 08:23).
  const audioBoss={};
  for(const mode of ['sound','muted','fall']){const {page:p4,context:c4}=await open(56);
    await p4.evaluate(async({mode})=>{const C=await import('../src/content.js'),E=await import('../src/engine.js'),J=await import('./journey.js'),{choosePolicy}=await import('../tests/policy.mjs');
      let s=E.newRun(77,'mage',2,1,{basic:'fireball',guard:'veil'});s.stage=1;for(let i=0;i<60&&s.scene!=='battle';i++)s=E.step(s,choosePolicy(s,0,{revive:false})).state;
      s.node=E.chapter(s).nodes.findIndex(n=>n.enemy==='summer');s.battle.enemyId='summer';s.battle.elite=false;s.battle.maxHp=E.enemyStats(s).maxHp;s.battle.hp=Math.floor(s.battle.maxHp*.42);s.battle.enemyShield=0;s.battle.telegraphed=true;
      s.battle.index=C.ENEMIES.summer.phaseTwo.findIndex(m=>m.tag);if(mode==='fall')s.player.hp=2;
      localStorage.setItem(J.SPRING_SAVE_KEY,J.encodeSpringSave(s,{enemyId:'summer'}));
      if(mode==='muted'){const k=J.SPRING_SETTINGS_KEY,v=JSON.parse(localStorage.getItem(k)||'{}');v.muted=true;localStorage.setItem(k,JSON.stringify(v));}},{mode});
    await p4.reload({waitUntil:'networkidle'});await ready(p4);await p4.locator('#resume-journey').click();await ready(p4);
    await p4.mouse.click(5,5).catch(()=>{});
    const before=await p4.evaluate(()=>trialInspection.audio().played);
    await perform(p4,{type:'battle',id:mode==='fall'?'fireball':'guard'});await ready(p4).catch(()=>{});await p4.waitForTimeout(900);
    const after=await p4.evaluate(()=>({...trialInspection.audio(),muted:trialInspection.settings().muted}));
    audioBoss[mode]={muted:after.muted,context:after.state,newSounds:after.played.filter(x=>!before.includes(x)),error:after.error};
    if(mode==='fall'){await shot(p4,'63-fallen-act2','fallen window, no coach bubble');if(await p4.locator('#give-up').count()){await p4.locator('#give-up').click();await ready(p4).catch(()=>{});await p4.waitForTimeout(900);}await shot(p4,'64-death-act2','fall recap after a second-act blow');
      // The next run meets the same guardian: its fatal move now carries the '지난번' mark.
      audioBoss.lastFall=await p4.evaluate(()=>localStorage.getItem('tcw.last-fall.v1'));
      await p4.evaluate(async()=>{const C=await import('../src/content.js'),E=await import('../src/engine.js'),J=await import('./journey.js'),{choosePolicy}=await import('../tests/policy.mjs');
        let s=E.newRun(91,'mage',2,1,{basic:'fireball',guard:'veil'});s.stage=1;for(let i=0;i<60&&s.scene!=='battle';i++)s=E.step(s,choosePolicy(s,0,{revive:false})).state;
        s.node=E.chapter(s).nodes.findIndex(n=>n.enemy==='summer');s.battle.enemyId='summer';s.battle.elite=false;s.battle.maxHp=E.enemyStats(s).maxHp;s.battle.hp=Math.floor(s.battle.maxHp*.42);s.battle.enemyShield=0;s.battle.telegraphed=true;
        s.battle.index=C.ENEMIES.summer.phaseTwo.findIndex(m=>m.tag);localStorage.setItem(J.SPRING_SAVE_KEY,J.encodeSpringSave(s,{enemyId:'summer'}));});
      await p4.reload({waitUntil:'networkidle'});await ready(p4);await p4.locator('#resume-journey').click();await ready(p4);await shot(p4,'65-last-fall','next run: last fall marked');}
    await c4.close();}
  // 2026-12-29 (HQ 10:26): the last-fall memory in four cases — a burn, an unknown cause, a win that clears it.
  const fallCases={};
  const summerSave=async(page,tweak)=>page.evaluate(async(tweak)=>{const C=await import('../src/content.js'),E=await import('../src/engine.js'),J=await import('./journey.js'),{choosePolicy}=await import('../tests/policy.mjs');
    let s=E.newRun(93,'mage',2,1,{basic:'fireball',guard:'veil'});s.stage=1;for(let i=0;i<60&&s.scene!=='battle';i++)s=E.step(s,choosePolicy(s,0,{revive:false})).state;
    s.node=E.chapter(s).nodes.findIndex(n=>n.enemy==='summer');s.battle.enemyId='summer';s.battle.elite=false;s.battle.maxHp=E.enemyStats(s).maxHp;s.battle.hp=Math.floor(s.battle.maxHp*.42);s.battle.enemyShield=0;s.battle.telegraphed=true;
    const all=C.ENEMIES.summer.phaseTwo;
    if(tweak==='burn'){s.battle.index=all.findIndex(m=>m.preparing);s.player.hp=3;s.battle.poison=6;s.battle.poisonKind='ember';}
    if(tweak==='burnNext'){s.battle.index=all.findIndex(m=>m.ember&&m.poison);}
    if(tweak==='unknown'){s.battle.index=all.findIndex(m=>m.tag);s.player.hp=0;s.battle.fallen=true;delete s.battle.felled;}
    if(tweak==='win'){s.battle.index=all.findIndex(m=>m.preparing);s.battle.hp=1;}
    localStorage.setItem(J.SPRING_SAVE_KEY,J.encodeSpringSave(s,{enemyId:'summer'}));
    if(tweak==='win')localStorage.setItem('tcw.last-fall.v1',JSON.stringify({enemyId:'summer',move:'눈부신 정오'}));},tweak);
  const resume=async page=>{await page.reload({waitUntil:'networkidle'});await ready(page);await page.locator('#resume-journey').click();await ready(page);};
  try{
    {const {page:q,context:cq}=await open(57);await summerSave(q,'burn');await resume(q);await perform(q,{type:'battle',id:'guard'});await ready(q).catch(()=>{});await q.waitForTimeout(700);
      if(await q.locator('#give-up').count()){await q.locator('#give-up').click();await ready(q).catch(()=>{});}
      fallCases.burn=await q.evaluate(()=>localStorage.getItem('tcw.last-fall.v1'));await shot(q,'66-death-burn','fall to a burn tick');
      await summerSave(q,'burnNext');await resume(q);await shot(q,'67-last-fall-burn','next run: burning move marked');
      fallCases.burnMarked=await q.evaluate(()=>document.querySelector('#turn-log .tell-last')?.textContent||'');await cq.close();}
    {const {page:q,context:cq}=await open(58);await summerSave(q,'unknown');await resume(q);
      if(await q.locator('#give-up').count()){await q.locator('#give-up').click();await ready(q).catch(()=>{});}
      fallCases.unknown=await q.evaluate(()=>localStorage.getItem('tcw.last-fall.v1'));await cq.close();}
    {const {page:q,context:cq}=await open(59);await summerSave(q,'win');await resume(q);fallCases.beforeWin=await q.evaluate(()=>localStorage.getItem('tcw.last-fall.v1'));
      await perform(q,{type:'battle',id:'fireball'});await ready(q).catch(()=>{});await q.waitForTimeout(700);
      fallCases.afterWin=await q.evaluate(()=>({memory:localStorage.getItem('tcw.last-fall.v1'),scene:trialInspection.state()?.scene}));await cq.close();}
  }catch(e){report.errors.push('fall cases '+String(e));}
  audioBoss.fallCases=fallCases;
  // 2026-12-29 (HQ 16:14): a final fall to a burn after guarding the glare, on both screens.
  try{const {page:q,context:cq}=await open(60);
    await q.evaluate(async()=>{const C=await import('../src/content.js'),E=await import('../src/engine.js'),J=await import('./journey.js'),{choosePolicy}=await import('../tests/policy.mjs');
      let s=E.newRun(95,'mage',2,1,{basic:'fireball',guard:'veil'});s.stage=1;for(let i=0;i<60&&s.scene!=='battle';i++)s=E.step(s,choosePolicy(s,0,{revive:false})).state;
      s.node=E.chapter(s).nodes.findIndex(n=>n.enemy==='summer');s.battle.enemyId='summer';s.battle.elite=false;s.battle.maxHp=E.enemyStats(s).maxHp;s.battle.hp=Math.floor(s.battle.maxHp*.42);s.battle.enemyShield=0;s.battle.telegraphed=true;
      s.battle.index=C.ENEMIES.summer.phaseTwo.findIndex(m=>m.tag);s.revives=9;s.supplies.guard=9;s.battle.poison=6;s.battle.poisonKind='ember';
      // the lowest HP that survives the guarded glare and then falls to the burn tick (HQ 16:14 case)
      for(let hp=1;hp<200;hp++){const t=structuredClone(s);t.player.hp=hp;const r=E.step(t,{type:'battle',id:'guard'});const f=r.events.find(e=>e.type==='felled');if(f&&f.kind==='ember'){s.player.hp=hp;break;}}
      localStorage.setItem(J.SPRING_SAVE_KEY,J.encodeSpringSave(s,{enemyId:'summer'}));});
    await resume(q);await perform(q,{type:'battle',id:'guard'});await ready(q).catch(()=>{});await q.waitForTimeout(1200);
    fallCases.finalBurn={scene:await q.evaluate(()=>trialInspection.state()?.scene),memory:await q.evaluate(()=>localStorage.getItem('tcw.last-fall.v1')),recap:await q.evaluate(()=>document.querySelector('.recap-hint')?.textContent||'')};
    await shot(q,'68-final-burn','final fall to a burn after guarding');await cq.close();}catch(e){report.errors.push('final burn '+String(e));}
  // 2026-12-29 (민건님 18:20): the danger word on the move tag — guard holds, the basic attack would not.
  try{const {page:q,context:cq}=await open(61);
    const found=await q.evaluate(async()=>{const C=await import('../src/content.js'),E=await import('../src/engine.js'),J=await import('./journey.js'),{choosePolicy}=await import('../tests/policy.mjs');
      let s=E.newRun(95,'mage',2,1,{basic:'fireball',guard:'veil'});s.stage=1;for(let i=0;i<60&&s.scene!=='battle';i++)s=E.step(s,choosePolicy(s,0,{revive:false})).state;
      s.node=E.chapter(s).nodes.findIndex(n=>n.enemy==='summer');s.battle.enemyId='summer';s.battle.elite=false;s.battle.maxHp=E.enemyStats(s).maxHp;s.battle.hp=Math.floor(s.battle.maxHp*.42);s.battle.enemyShield=0;s.battle.telegraphed=true;
      s.battle.index=C.ENEMIES.summer.phaseTwo.findIndex(m=>m.tag);s.revives=9;s.supplies.guard=9;let ok=0;
      for(let hp=1;hp<300;hp++){const t=structuredClone(s);t.player.hp=hp;const g=E.step(structuredClone(t),{type:'battle',id:'guard'}),a=E.step(structuredClone(t),{type:'battle',id:E.primarySkill(t)});
        const fell=r=>r.events.some(e=>e.type==='felled'&&e.kind==='blow');if(!fell(g)&&fell(a)){s.player.hp=hp;ok=hp;break;}}
      localStorage.setItem(J.SPRING_SAVE_KEY,J.encodeSpringSave(s,{enemyId:'summer'}));return ok;});
    await resume(q);await q.waitForTimeout(500);report.danger={hp:found,tag:await q.evaluate(()=>document.querySelector('#turn-log .tell-danger')?.textContent||'')};
    await shot(q,'70-danger','danger word on the move tag');await cq.close();}catch(e){report.errors.push('danger '+String(e));}
  // 2026-12-29 19:25 (user: 제안대로): the tower gate, the demon's rewind act, the ending choice and the tower ending.
  try{const {page:q,context:cq}=await open(62);
    const toGate=async(extra)=>q.evaluate(async(extra)=>{const C=await import('../src/content.js'),E=await import('../src/engine.js'),J=await import('./journey.js'),{choosePolicy}=await import('../tests/policy.mjs');
      let s=E.newRun(2,'mage',2,2,{basic:'fireball',guard:'veil'});for(let n=0;n<1500&&!['threshold','death'].includes(s.scene);n++)s=E.step(s,choosePolicy(s,2,{rerolls:'free',revive:false})).state;
      if(s.scene!=='threshold')return 'no gate '+s.scene;let opt={};
      if(extra!=='gate'){s=E.step(s,{type:'ascend'}).state;opt={enemyId:'final'};
        if(extra==='rewind'){const mask=C.ENEMIES.final.phaseTwo.findIndex(m=>m.bloom);s.battle.hp=Math.floor(s.battle.maxHp*.25);s.battle.enemyShield=0;s.battle.index=mask;s.battle.telegraphed=true;}
        else{s.battle.hp=1;s.battle.enemyShield=0;for(let n=0;n<20&&s.scene==='battle';n++)s=E.step(s,choosePolicy(s,1)).state;opt={};}}
      localStorage.setItem(J.SPRING_SAVE_KEY,J.encodeSpringSave(s,opt));return s.scene;},extra);
    const tower={};
    tower.gate=await toGate('gate');await resume(q);await q.waitForTimeout(400);tower.gateText=await q.evaluate(()=>document.querySelector('.story-scene, #journey-panel')?.innerText?.slice(0,200)||'');await shot(q,'71-tower-gate','tower gate with the ribbon key');
    tower.rewind=await toGate('rewind');await resume(q);await q.waitForTimeout(400);tower.rewindTag=await q.evaluate(()=>document.querySelector('#turn-log .tell-tag')?.textContent||'');await shot(q,'72-final-rewind','demon second act: rewind tell');
    await perform(q,{type:'battle',id:'guard'});await ready(q).catch(()=>{});await q.waitForTimeout(900);tower.rewindLog=await q.evaluate(()=>[...document.querySelectorAll('#turn-log p, #turn-log li')].map(e=>e.textContent).join(' | ').slice(0,300));await shot(q,'73-final-rewound','left alone, time rewinds');
    tower.finale=await toGate('finale');await resume(q);await q.waitForTimeout(1200);
    tower.choices=await q.evaluate(()=>[...document.querySelectorAll('.ending-choices button')].map(b=>b.textContent));await shot(q,'74-ending-choice','two endings');
    await q.locator('.ending-choices [data-ending="stay"]').click();await q.waitForTimeout(900);
    for(let i=0;i<10;i++){if(await q.locator('.ending-mark').count())break;const go=q.locator('#ending-next');if(!(await go.count()))break;await go.click();await q.waitForTimeout(700);await go.click().catch(()=>{});await q.waitForTimeout(500);}
    tower.record=await q.evaluate(()=>document.querySelector('.ending-record')?.textContent||'');tower.ending=await q.evaluate(()=>trialInspection.state()?.ending);
    await shot(q,'75-ending-stay','tower ending, last page');report.tower=tower;await cq.close();}catch(e){report.errors.push('tower '+String(e));}
  // 2026-12-29 20:17 (user): the rewind broken by two light blows (spellblade) and by one heavy blow (mage), on screen.
  for(const [talent,seed,name] of [['spellblade',3,'76-rewind-two-blows'],['mage',2,'77-rewind-heavy-blow']]){
    try{const {page:q,context:cq}=await open(63);
      const info=await q.evaluate(async([talent,seed])=>{localStorage.setItem('tcw.coach.v1',JSON.stringify(['attack','tell','guard','sand','reward','fork','skill','next','enemy']));const C=await import('../src/content.js'),E=await import('../src/engine.js'),J=await import('./journey.js'),{choosePolicy}=await import('../tests/policy.mjs');
        let s=E.newRun(seed,talent,2,2,{basic:(await import('../src/skills.js')).TALENTS[talent].start,guard:(await import('../src/skills.js')).TALENT_GUARDS[talent].kind});for(let n=0;n<1500&&!['threshold','death'].includes(s.scene);n++)s=E.step(s,choosePolicy(s,2,{rerolls:'free',revive:false})).state;
        if(s.scene!=='threshold')return {err:'no gate '+s.scene};s=E.step(s,{type:'ascend'}).state;
        s.battle.hp=Math.floor(s.battle.maxHp*.25);s.battle.enemyShield=0;s.battle.index=C.ENEMIES.final.phaseTwo.findIndex(m=>m.bloom);s.battle.telegraphed=true;
        localStorage.setItem(J.SPRING_SAVE_KEY,J.encodeSpringSave(s,{enemyId:'final'}));return {need:Math.ceil(s.battle.maxHp*E.BOSS_ACTS.bloomBlow),skill:E.primarySkill(s),hp:s.battle.hp};},[talent,seed]);
      await resume(q);await q.waitForTimeout(400);
      await perform(q,{type:'battle',id:info.skill});await ready(q).catch(()=>{});await q.waitForTimeout(1100);
      info.log=await q.evaluate(()=>[...document.querySelectorAll('#turn-log .prose-line')].map(e=>e.textContent).join(' | '));
      info.hpAfter=await q.evaluate(()=>trialInspection.state()?.battle?.hp);
      (report.rewindBreak??={})[talent]=info;await shot(q,name,'rewind broken: '+talent);await cq.close();}catch(e){report.errors.push('rewind '+talent+' '+String(e));}
  }
  // 2026-12-29 (HQ 16:49): a burn on the hero shows on the hero (motion on, so the motes draw).
  try{const ctx=await browser.newContext({viewport:{width:VW,height:VH},deviceScaleFactor:2,isMobile:true,hasTouch:true});await ctx.addInitScript('globalThis.process??={env:{}};');
    const q=await ctx.newPage();await q.goto(PLAY,{waitUntil:'networkidle'});await ready(q);
    await q.evaluate(async()=>{localStorage.setItem('tcw.coach.v1',JSON.stringify(['attack','tell','guard','sand','reward','fork']));const E=await import('../src/engine.js'),J=await import('./journey.js'),{choosePolicy}=await import('../tests/policy.mjs');
      let s=E.newRun(96,'mage',2,1,{basic:'fireball',guard:'veil'});s.stage=1;for(let i=0;i<60&&s.scene!=='battle';i++)s=E.step(s,choosePolicy(s,0,{revive:false})).state;
      s.battle.poison=4;s.battle.poisonKind='ember';s.battle.hex=3;localStorage.setItem(J.SPRING_SAVE_KEY,J.encodeSpringSave(s,{enemyId:s.battle.enemyId}));});
    await q.reload({waitUntil:'networkidle'});await ready(q);await q.locator('#resume-journey').click();await ready(q);await q.waitForTimeout(1600);
    await shot(q,'69-hero-burn','burn and curse on the hero');await ctx.close();}catch(e){report.errors.push('hero burn '+String(e));}
  // 2026-12-29 (HQ 16:14): a real-play clip for a 5-second promo: a guardian drops to its second act,
  // the glare is guarded, then attacks. Motion on, tutorial off; video only (no sound in the recording).
  if(VW===412){try{const ctx=await browser.newContext({viewport:{width:540,height:960},deviceScaleFactor:2,isMobile:true,hasTouch:true,recordVideo:{dir:OUT+'/video',size:{width:540,height:960}}});
      await ctx.addInitScript('globalThis.process??={env:{}};');
      const v=await ctx.newPage();await v.goto(PLAY,{waitUntil:'networkidle'});await ready(v);
      await v.evaluate(async()=>{localStorage.setItem('tcw.coach.v1',JSON.stringify(['attack', 'tell', 'guard', 'sand', 'reward', 'fork']));const C=await import('../src/content.js'),E=await import('../src/engine.js'),J=await import('./journey.js'),{choosePolicy}=await import('../tests/policy.mjs');
        let s=E.newRun(97,'mage',2,1,{basic:'fireball',guard:'veil'});s.stage=1;for(let i=0;i<60&&s.scene!=='battle';i++)s=E.step(s,choosePolicy(s,0,{revive:false})).state;
        s.node=E.chapter(s).nodes.findIndex(n=>n.enemy==='summer');s.battle.enemyId='summer';s.battle.elite=false;s.battle.maxHp=E.enemyStats(s).maxHp;s.battle.hp=Math.floor(s.battle.maxHp*.5)+4;s.battle.enemyShield=0;s.battle.telegraphed=true;
        s.battle.index=C.ENEMIES.summer.pattern.findIndex(m=>!m.preparing&&!m.heavy);s.player.hp=s.player.maxHp;localStorage.setItem(J.SPRING_SAVE_KEY,J.encodeSpringSave(s,{enemyId:'summer'}));});
      await v.reload({waitUntil:'networkidle'});await ready(v);await v.locator('#resume-journey').click();await ready(v);await v.waitForTimeout(600);
      // Play it as a reader would: guard what the tell says to guard, otherwise the basic attack.
      for(let turn=0;turn<12;turn++){await ready(v).catch(()=>{});const pick=await v.evaluate(async()=>{const {choosePolicy}=await import('../tests/policy.mjs'),st=trialInspection.state();if(st?.scene!=='battle'||st.battle?.fallen)return '';
          const a=choosePolicy(st,0,{revive:false});return a?.type==='battle'?a.id:'';});
        if(!pick)break;await perform(v,{type:'battle',id:pick});await v.waitForTimeout(900);}
      const vid=v.video();await ctx.close();if(vid){const path=await vid.path();const fs=await import('node:fs');fs.copyFileSync(path,OUT+'/promo-raw.webm');}
    }catch(e){report.errors.push('promo '+String(e));}}
  {const fs=await import('node:fs');fs.writeFileSync(OUT+'/audio-boss.json',JSON.stringify(audioBoss,null,1));}
}catch(e){report.errors.push(String(e));console.log('ERROR',String(e));}
await writeFile(OUT+'/report.json',JSON.stringify(report,null,1));await browser.close();
