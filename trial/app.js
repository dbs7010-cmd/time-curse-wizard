import { COMBOS, hasCombo as comboOn, comboOnTake, comboStep, slotCombos } from '../src/combos.js';
import { itemGain,refreshOdds,TELL_RULES,comboActions, comboReady, partOf, phaseAt, revivesLeft, REVIVE } from '../src/engine.js';
import { step, intent, primarySkill, knownSpells, actionAvailability, enemyStats, currentNode, chapter, STORY_REWARDS, shopPrice, startShardOffers } from '../src/engine.js';
import { buildOverview, buildHint, activeSynergies, EQUIPMENT, equipmentPool, BATTLE_SHARDS } from '../src/builds.js';
import { guardAfter, ROTATION, ULTIMATE, roleTag, rotates, UNLOCKS, opensFrom, stanceOf, SKILLS, TALENTS, PATHS, passiveBrief, rewardInfo, skillReadiness, skillSummary, skillLevel, skillRole, ROLE_NAMES, focusBoost, potionHeal, GRADES, gradeOf, gradeName, legendOf, legendOptions, legendName, guardOf, talentOf, corpseLimit, sandCost, guardDef, basicPool, guardPool } from '../src/skills.js';
import { SEASONS, CHAPTERS, ROUTE, SEASON_ROSTERS, REWARDS, LAND_CARDS, SEASON_RULES, OMENS, ENDING_ONE, ENDING_STAY, DIFFICULTIES, BOSS_RULES, ENEMIES, gradeOdds } from '../src/content.js';
import { foeCues, moveKind } from '../src/tells.js';
import { TAGS, TAG_STEPS, tagsOf, tagCounts, tagChips } from '../src/tags.js';
import { RECIPES, fusedOf } from '../src/fusion.js';
import { FALL_KEY, fallMemory, marksMove, clearsMemory, statusName } from '../src/lastfall.js';
import { remainingUses, maxUses, guardCapacity, sandShort, SAND_MAX, sandMax, sandCostFor, sandFlow } from '../src/resources.js';
import { Soundscape } from '../src/audio.js';
import { styleOf } from './talent-fx.js';
import { CommerceServices, PROFILE_KEY, emptyProfile, validProfile, normalizeProfile, refreshIncluded, refreshMode, gemShortfall } from '../src/services.js';
import { createCommerceView } from './commerce-view.js';
import { createMetrics, runEvents } from './metrics-queue.js';
import { createTelemetry } from './telemetry-log.js';
import { TELEMETRY, sceneStage } from '../src/telemetry.js';
import { BUILD_ID } from './build-info.js';
import { GEM_COSTS } from '../src/catalog.js';
import { createTrial } from './fixture.js';
import { isNative, platform, account, cloud, nativeServices } from '../src/native.js';
import { recordScore, localScores } from './scores.js';
import { runRecap } from '../src/recap.js';
import { enemyStatuses, heroStatuses } from '../src/statuses.js';
import { stackName, attackOf, defenseOf, atkScale, LEVEL_STEP, BASIC_STEP, basicLink, resolveSkill, skillPreview } from '../src/combat-skills.js';
import { createRenderer } from './scene.js';
import { createPortraitRenderer } from './portrait-scene.js';
import { fateInfo, statLine, itemStats, fateRefreshesLeft } from '../src/fate.js';
import { pairsOf, PAIR_LEVEL, combosOf } from '../src/combos.js';
import { enemyKey } from './b-art.js';
import { corpseNext, corpseTrait, corpseBlow } from '../src/combat-skills.js';
import { ACHIEVEMENTS } from '../src/achievements.js';
import { B_MANIFEST, heroKey, backgroundKey, battleBackgroundKey, enemyIsBoss, episodeKeys, illustrationKey, vignetteKey, portraitUrl, skillIconUrl } from './b-art.js';
import { GLYPHS, ICONS } from './assets.js';
import { createBossDemo } from './demo-fixture.js';
import { createSpringRun, encodeSpringSave, decodeSpringSave, freshSeed, MAX_PLAYABLE_STAGE, SPRING_SAVE_KEY, SPRING_SETTINGS_KEY, SPRING_UNREADABLE_KEY } from './journey.js';
import { createJourneyViews, heldAchievements, useAccountProgress, ACCOUNT_RECORDS } from './journey-view.js';
import { runKey, readRun, writeRun, removeRun, keepCopy, chooseRun, sameJourney, journeyId, readAside, setAside, dropAside, parted, over, readSeen, writeSeen } from '../src/run-slot.js';
import { progressFor, readProgress, keepProgress, dropProgress, linkOldRecords, hasOldRecords } from '../src/progress.js';
import { PROLOGUE_ART,PROLOGUE_FOCUS, PROLOGUE_TONE } from './prologue.js';
// 2026-12-16 (user phone: "규격박살"): the painting height comes from --frame (viewport minus the panel)
// while the panel sits at the bottom of the real layout box. In the Android WebView 100dvh and the
// layout box did not agree, so the painting ran over the enemy's tell. Measure the box itself.
// 2026-12-29 시안 (1.0.27 폰 피드백 '정리'): ?plain=1 or tcw.plain shows the simpler layout for a before/after look.
// 2026-12-29 05:43 (user: 통과나오게 … 제출해): the simpler layout is the default from 1.0.28; ?plain=0 or tcw.plain=0 shows the old one.
const plainUI=(()=>{try{return new URLSearchParams(location.search).get('plain')!=='0'&&localStorage.getItem('tcw.plain')!=='0';}catch{return true;}})();document.body.dataset.plain=String(plainUI);
{const setAppH=()=>document.documentElement.style.setProperty('--app-h',document.documentElement.clientHeight+'px');setAppH();addEventListener('resize',setAppH);visualViewport?.addEventListener('resize',setAppH);}

const portraitEpisode=(talent,stage=0)=>episodeKeys(talent,stage,[...(stage===0?['thorn','mushroom','needleRoot','vineMantis','riverCrab','brookToad']:SEASON_ROSTERS[ROUTE[stage]]||[]),...(state?.minions||[]).map(m=>m.id)]);
const $=selector=>document.querySelector(selector);
const journeyMode=document.body.dataset.mode==='journey';
// 3-minute boss demo (demo.html): the journey screens on a fixed spring-guardian fight. It never reads or
// writes the journey save, the account or the cloud, and shows no shop, ads or sign-in.
const demoMode=journeyMode&&document.body.dataset.demo==='boss';
const h=(tag,cls='',text='')=>{const node=document.createElement(tag);node.className=cls;if(text)node.textContent=text;return node;};
// B skill icons carry their own brass frame; fall back to the line icon when a skill has none.
// 2026-12-14 user: every reward, shard, item and path card shows a painted icon, never a bare line icon.
const BATTLE_SHARD_ART={firstWard:'manaWard',frozenHand:'rot',emberHandful:'ember',venomSand:'venomDart',dawnMist:'evasion',headStart:'focus'};
// 2026-12-16 (user: "스킬이랑 능력치 그림이 비슷해서 헷갈려, 능력치는 능력치처럼 보이게"): an ability is a
// round stat medal in its stat's colour with a plain symbol and its effect word, never a painting.
// Skills keep their square paintings. Colours match the stat row (공격 주황, 방어 노랑, 치명 빨강, 회피 초록).
const ABILITY_TONE={might:'#f0913a',ironhide:'#e6c35c',precision:'#e25555',evasion:'#6cc070',vitality:'#e8708e',renewal:'#4fc3a1',
  embers:'#f07a3a',blastSalt:'#f07a3a',frostHeart:'#6cc6ef',venomGland:'#8fd14f',thorns:'#8fd14f',graveInk:'#a77be8',wispChorus:'#a9d8f0',
  corpseLord:'#c9d6b4',corpseThrone:'#c9d6b4',resonance:'#8f9cf0',echoRune:'#8f9cf0',pairedRunes:'#8f9cf0',edgeDrive:'#d9e2ec',linkArt:'#d9e2ec',
  mirrorEdge:'#e6c35c',counterCore:'#e6c35c',reservoir:'#7fb6e6',chargeWeight:'#f0b04a',gearTrain:'#c4a46a',reagentArt:'#8fd14f'};
const isAbility=id=>SKILLS[id]?.type==='passive';
const GRADE_NAMES={1:'일반',2:'레어',3:'레전더리'};
const ABILITY_ITEM_ART={resonance:'gear:capacitor',precision:'gear:focusLens'};
function abilityEmblem(id,cls,gain=0){
  // 2026-12-28 (사용자 "능력 저거 비주얼 아이템으로 변경해, 문양 같아"): an ability shows a painted item (its gear
  // item when one was delivered, else its own painting) in a round gold frame, so it reads as a thing you carry,
  // and the round frame still sets it apart from the square skill paintings (12-16 rule).
  // 공명 and 치명 had only a symbol painting; they borrow the unused items of two retired abilities (a glowing vial, a lens).
  const src=skillIconUrl(ABILITY_ITEM_ART[id]||'gear:'+id)||skillIconUrl(id);
  if(src){const frame=h('span','ability-item '+(cls||''));frame.style.setProperty('--tone',ABILITY_TONE[id]||'#c9b27a');const img=document.createElement('img');img.src=src;img.alt='';img.setAttribute('aria-hidden','true');img.decoding='async';frame.append(img);
    // 2026-12-28 (사용자 "능력치 + 1~3, 색으로 등급 나눠서"): how many levels this card adds, coloured by grade (+1 green, +2 blue, +3 purple).
    if(gain>0){const g=Math.min(3,gain);frame.dataset.grade=String(g);const plus=h('span','ability-plus','+'+gain);const wrap=h('span','ability-wrap '+(cls||''));wrap.dataset.grade=String(g);frame.classList.remove(...String(cls||'').split(' ').filter(Boolean));wrap.append(frame,plus);return wrap;}
    return frame;}
  const medal=h('span','ability-medal '+(cls||''));medal.style.setProperty('--tone',ABILITY_TONE[id]||'#c9b27a');
  medal.append(icon(SKILLS[id]?.icon||'spark'));return medal;
}
function rewardArtId(id,data){
  // Equipment has its own painted item when one was delivered (gear:<ability>), otherwise its ability's art.
  if(id.startsWith('gear:')&&skillIconUrl(id))return id;
  if(data?.skill==='guard')return guardArtId(state);
  if(data?.skill)return data.skill;
  if(id.startsWith('merge:'))return data?.artSkill==='guard'?guardArtId(state):data?.artSkill||id;
  if(id.startsWith('path:'))return PATHS[state?.talent]?.[id.slice(5)]?.start||id;
  if(id.startsWith('shard:'))return BATTLE_SHARD_ART[id.slice(6)]||id;
  if(id==='corpse:raise')return 'corpseLord';
  if(id.startsWith('guardForm:'))return 'stance-'+id.slice(10);
  return id;
}
// 2026-12-15 (user: 방어 이미지가 다 같음): each talent's guard shows its own picture.
const SAND_ART=new URL('../art-runtime/ui/hourglass.webp',import.meta.url).href;
// Each path's defence and each stance has its own picture (art-runtime/skill/guard-*, stance-*).
const guardArtId=(s,kind=guardOf(s).kind)=>skillIconUrl('guard-'+kind)?'guard-'+kind:'guard-default';
function skillArt(id,fallback,cls){const src=skillIconUrl(id);if(!src)return fallback;const img=document.createElement('img');img.src=src;img.alt='';img.className='skill-art '+(cls||'');img.setAttribute('aria-hidden','true');img.decoding='async';return img;}
function icon(name,glyph=false){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),use=document.createElementNS(svg.namespaceURI,'use');
  svg.setAttribute('viewBox',glyph?'0 0 48 48':'0 0 24 24');svg.setAttribute('aria-hidden','true');
  if(glyph)svg.classList.add('spell-emblem');use.setAttribute('href',(glyph?GLYPHS:ICONS)+'#'+name);svg.append(use);return svg;
}
// 2026-12-28 (사용자 "A 양피지"): parchment and gold is the look. ?look=none shows the old one and ?look=b the other draft, for comparison only.
{const look=new URL(location.href).searchParams.get('look');document.body.dataset.look=look==='none'?'':look==='b'?'b':'a';}
const settings={muted:false,music:.16,effects:.45,ambience:.5,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,fast:false};
// 2026-12-29 (HQ 09:13 · 10:26: 직전 실패 이유를 다음 판에 잇기): src/lastfall.js decides what is kept and
// which move it marks; the tell carries a small '지난번' line. Beating that foe clears it.
let lastFall=null;
function rememberFall(fallen){if(demoMode)return;const m=fallMemory(fallen);lastFall=m;const key=ownKey(FALL_KEY);if(key)try{if(m)localStorage.setItem(key,JSON.stringify(m));else localStorage.removeItem(key);}catch{}}
function forgetFall(previous,next){if(!clearsMemory(lastFall,previous,next))return;lastFall=null;const key=ownKey(FALL_KEY);if(key)try{localStorage.removeItem(key);}catch{}}
let restored=null;
// In the app the journey is opened once it is known who is signed in; without accounts it is this device's own.
const accountRuns=isNative&&account.available;
const saveOwner=()=>accountRuns?signIn.user?.uid||null:null;
// 2026-12-31 (민건님 지시: 이전 계정의 보석·재능·패배 힌트가 다음 계정에 보임): in the app each account keeps its own
// rights and last-fall note on the phone. The old nameless ones can't be told apart, so they are neither shown nor touched.
const ownKey=base=>!accountRuns?base:saveOwner()?base+':'+saveOwner():null;
let checkedRun=false; // the server has answered for this account since it signed in
if(journeyMode&&!demoMode)try{
  const raw=localStorage.getItem(SPRING_SAVE_KEY);restored=decodeSpringSave(raw);
  if(raw&&!restored&&localStorage.getItem(SPRING_UNREADABLE_KEY)!==raw){localStorage.setItem(SPRING_UNREADABLE_KEY,raw);localStorage.setItem(SPRING_UNREADABLE_KEY+'.at',String(Date.now()));}
  const saved=JSON.parse(localStorage.getItem(SPRING_SETTINGS_KEY));
  for(const key of ['muted','reducedMotion','fast'])if(typeof saved?.[key]==='boolean')settings[key]=saved[key];
  for(const key of ['music','effects'])if(typeof saved?.[key]==='number'&&saved[key]>=0&&saved[key]<=1)settings[key]=saved[key];
  for(const key of ['music','effects','ambience'])if(typeof saved?.[key]==='number')settings[key]=Math.min(1,Math.max(0,saved[key]));
}catch{}
if(accountRuns)restored=null;
const sound=new Soundscape(settings);
const commerce=new CommerceServices(nativeServices());
// App builds: the player signs in with Google/Apple; rights and the journey live on the server.
const signIn={user:null,checked:!isNative,msg:'',needed:()=>accountRuns&&signIn.checked&&!signIn.user,pending:()=>accountRuns&&!signIn.checked,unconfirmed:()=>Boolean(accountRuns&&signIn.user&&!checkedRun&&!state&&(readRun(localStorage)||hasOldRecords(localStorage))),unanswered:()=>Boolean(accountRuns&&signIn.user&&!checkedRun&&syncFailed),platform,message:()=>signIn.msg,
  async go(provider){if(busy)return;busy=true;signIn.msg='';render();try{signIn.user=await account.signIn(provider);openOwnRun();await syncAccount();}catch(error){const why=String(error?.code||error?.message||error||'').slice(0,80);signIn.msg='로그인 실패 · 다시 시도'+(why?' ('+why+')':'');}finally{busy=false;render();}}};
function takeProgress(uid,remote){const progress=progressFor(uid,remote?.progress,ACHIEVEMENTS.map(a=>a.id));if(progress&&signIn.user?.uid===uid)useAccountProgress(keepProgress(localStorage,uid,progress));}
// 2026-12-31 (민건님 지시: 동기화 실패·재시도): a failed answer used to be asked again only when the app was reopened, and a
// journey begun meanwhile went up over the one the server was holding. Now nothing goes up until the server has
// answered once, a failure is asked again, and a journey found late is kept and offered on the title.
let syncing=null,seen={at:0,sent:[]},starting=false,retryTimer=0,retries=0,syncFailed=false;
const RETRY_AFTER=[3000,10000,30000,60000,120000],endingResults=new Map();
function syncAccount(){
  const uid=signIn.user?.uid;if(demoMode||!uid)return Promise.resolve();
  if(syncing?.uid!==uid){const job={uid};job.done=runSync(uid).finally(()=>{if(syncing===job)syncing=null;});syncing=job;}
  return syncing.done;
}
function retrySync(){
  const uid=signIn.user?.uid;syncFailed=true;clearTimeout(retryTimer);if(!uid||retries>=RETRY_AFTER.length)return;
  retryTimer=setTimeout(()=>{if(signIn.user?.uid===uid)void syncAccount().then(()=>{if(menu&&!busy&&journeyViews.atTitle()&&!$('#details').open)render();});},RETRY_AFTER[retries++]);
}
function retryNow(){if(!syncFailed||!signIn.user)return;retries=0;clearTimeout(retryTimer);retrySync();}
addEventListener('online',retryNow);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')retryNow();});
function noteSeen(uid,at){if(signIn.user?.uid===uid){seen.at=Math.max(seen.at,at);writeSeen(localStorage,uid,seen);}}
function noteSent(uid,at){if(signIn.user?.uid===uid){seen.sent=[...seen.sent.filter(t=>t!==at),at].slice(-6);writeSeen(localStorage,uid,seen);}}
async function runSync(uid){
  // What this account is already known to have opened counts at once, also without a connection.
  const mine=()=>signIn.user?.uid===uid;let ok=true;useAccountProgress(readProgress(localStorage,uid));
  try{
    let saved=await cloud.loadRun(uid);if(!mine())return;
    if(parted({own:readRun(localStorage,uid),cloud:saved,seen,playing:!menu||starting}))setAside(localStorage,uid,'other',{run:saved.run,at:saved.savedAt});
    // An ending already left on this phone is not brought back to the title.
    else if(saved?.run&&over(saved.run)&&!readRun(localStorage,uid)&&Number(saved.savedAt)<=seen.at)saved={...saved,run:null};
    noteSeen(uid,Number(saved?.savedAt||0));checkedRun=true;
    if(!await sendEndings(uid,saved))ok=false;if(!mine())return;
    // Newer wins between this phone's copy of this account and the server's; see src/run-slot.js for the nameless old slot.
    const own=readRun(localStorage,uid);linkOldRecords(localStorage,uid,[journeyId(own?.run),journeyId(saved?.run)]);
    const playing=!menu||starting,best=playing?own&&{...own,from:'own'}:chooseRun({own,device:readRun(localStorage),cloud:saved});
    if(best&&best.from!=='own'){const back=decodeSpringSave(best.run);if(back){try{if(own&&own.run!==best.run)keepCopy(localStorage,uid,'before-cloud');writeRun(localStorage,uid,best.run,best.at||Date.now());}catch{}showRun(back);journeyViews.resetMenu();}}
    // A change that never reached the server (no connection, or signed out at once) goes up now.
    if(ok&&best&&best.from!=='cloud'&&best.run!==saved?.run&&best.at>Number(saved?.savedAt||0))cloudSave(best.run,best.at);
  }catch{ok=false;}
  if(!mine())return;
  try{const remote=await cloud.profile(uid);if(!mine())return;takeProgress(uid,remote);if(validProfile(remote?.profile))saveProfile(normalizeProfile(remote.profile));}catch{ok=false;}
  if(!mine())return;
  if(ok){syncFailed=false;retries=0;}else retrySync();
}
// Endings the server has not counted: each goes up as it ended, before any later journey, because the server pays an
// ending only while that ending is the save it holds. It pays each journey once, so asking again is safe.
async function sendEndings(uid,saved=null){
  for(const e of readAside(localStorage,uid,'ending')){
    const id=journeyId(e.run),second=/"part":2\b/.test(e.run);
    if(saved?.run&&journeyId(saved.run)!==id&&Number(saved.savedAt)>e.at){setAside(localStorage,uid,'uncounted',e);dropAside(localStorage,uid,'ending',id);continue;}
    noteSent(uid,e.at);try{await cloud.saveRun(e.run,e.at,uid);}catch{return unpaid(uid,e,Boolean(saved));}
    if(signIn.user?.uid!==uid)return false;noteSeen(uid,e.at);
    // The second story pays nothing; the server notes its ending from the save just sent and answers with the record.
    let r;if(second)try{takeProgress(uid,await cloud.profile(uid));r={status:'kept'};}catch{return unpaid(uid,e,Boolean(saved));}
    else r=await commerce.claimClear(id);
    if(signIn.user?.uid!==uid)return false;if(r.status==='failed')return unpaid(uid,e,Boolean(saved));
    if(r.status==='granted')saveProfile(r.profile);endingResults.set(uid+' '+id,r);dropAside(localStorage,uid,'ending',id);
  }
  return true;
}
// A server that answers but keeps refusing one ending must not hold back every later save: after a while it is only kept.
function unpaid(uid,e,answered){if(answered&&signIn.user?.uid===uid){const tries=(e.tries||0)+1;if(tries>=8){setAside(localStorage,uid,'uncounted',e);dropAside(localStorage,uid,'ending',journeyId(e.run));}else setAside(localStorage,uid,'ending',{...e,tries});}return false;}
// The journey the server held that this phone learned of only after play had begun here.
const otherRun=()=>{if(!accountRuns||!saveOwner())return null;const own=readRun(localStorage,saveOwner());for(const e of readAside(localStorage,saveOwner(),'other').reverse()){if(journeyId(e.run)===journeyId(own?.run)&&(e.run===own.run||JSON.parse(own.run).death))continue;const back=decodeSpringSave(e.run);if(back)return {...e,back};}return null;};
async function resumeOther(){
  const uid=saveOwner(),e=otherRun();if(busy||!e)return;const own=readRun(localStorage,uid),at=Date.now();
  try{if(own)setAside(localStorage,uid,'replaced',own);writeRun(localStorage,uid,e.run,at);dropAside(localStorage,uid,'other',journeyId(e.run));}catch{notice='저장 실패 · 저장 공간 확인';render();return;}
  showRun(e.back);cloudSave(e.run,at);await resumeJourney();
}
function showRun(back){state=back?.state||null;lastEnemyId=state?.battle?.enemyId||back?.enemyId||(state?null:'spring');lastEnemyHp=state?.battle?.hp??0;}
// This account's journey on this phone, before (or without) an answer from the server.
function openOwnRun(){
  openOwnRights();
  const uid=saveOwner(),own=readRun(localStorage,uid),back=own&&decodeSpringSave(own.run);checkedRun=false;seen=readSeen(localStorage,uid,own?.at);if(uid)writeSeen(localStorage,uid,seen);retries=0;syncFailed=false;clearTimeout(retryTimer);
  if(own&&!back)try{keepCopy(localStorage,uid,'unreadable');}catch{}
  showRun(back);
}
if(isNative&&!demoMode)void (async()=>{signIn.user=await account.current();signIn.checked=true;if(signIn.user){openOwnRun();if(menu)render();}await syncAccount();if(menu)render();})();
// The journey goes up a moment after each change (death saves too, so a reinstall can't undo one).
// Each upload carries the account it was made under; src/native.js sends nothing if that is no longer who is signed in.
let cloudTimer=0,cloudWaiting=null;
function cloudSave(encoded,revision){const uid=signIn.user?.uid;if(!uid||!checkedRun||readAside(localStorage,uid,'ending').length)return;clearTimeout(cloudTimer);cloudWaiting=()=>{noteSent(uid,revision);return cloud.saveRun(encoded,revision,uid).then(r=>{if(signIn.user?.uid!==uid)return;if(r?.saved===false&&r.reason==='stale')retrySync();else noteSeen(uid,revision);},()=>{if(signIn.user?.uid===uid)retrySync();});};cloudTimer=setTimeout(()=>{void cloudFlush();},1500);}
function cloudFlush(){const send=cloudWaiting;clearTimeout(cloudTimer);cloudWaiting=null;return send?send():Promise.resolve();}
let profile=emptyProfile();
function saveProfile(value){profile=value;const key=ownKey(PROFILE_KEY);if(key)try{localStorage.setItem(key,JSON.stringify(profile));}catch{}}
function openOwnRights(){
  const read=base=>{const key=ownKey(base);if(!key)return null;try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}};
  const rights=read(PROFILE_KEY);profile=validProfile(rights)?normalizeProfile(rights):emptyProfile();lastFall=read(FALL_KEY);
}
openOwnRights();
// 2026-12-26 (개선진행 전부): play counters for launch week (src/metrics.js), app and signed in only.
// 2026-12-29 (민건님 지시): counters go out only when TELEMETRY.send is on, which waits for the privacy
// policy and store data form to match central collection. Until then they stay queued on the device.
const metrics=createMetrics({send:events=>cloud.metric(events),enabled:()=>TELEMETRY.send&&isNative&&!demoMode&&Boolean(signIn.user)});
// Progress telemetry JSON v1 (src/telemetry.js): recorded on this device only, exported for QA.
const telemetry=createTelemetry({storage:demoMode?null:globalThis.localStorage,buildId:BUILD_ID,source:'qa',bossOf:s=>{try{return Boolean(s?.battle&&enemyStats(s).boss);}catch{return false;}}});
telemetry.record('session_start','app_open');
let telemetryDied=false;
const FIRST_BUY_KEY='tcw.metrics.first-purchase.v1';
const shop=createCommerceView({onOpen:reason=>{if(state)metrics.track({name:'shop_open',talent:state.talent,difficulty:state.difficulty,part:state.part===2?2:1,reason});},onPurchased:id=>{try{if(localStorage.getItem(FIRST_BUY_KEY))return;localStorage.setItem(FIRST_BUY_KEY,id);}catch{return;}if(state)metrics.track({name:'purchase_first',talent:state.talent,difficulty:state.difficulty,part:state.part===2?2:1,stage:state.stage||0,product:id});},h,button,icon,dialog,commerce,heroArt:id=>B_MANIFEST[heroKey(id)]||'',getProfile:()=>profile,acceptProfile:saveProfile,owner:saveOwner});
sound.desired=journeyMode?'title':'boss';
let state=demoMode?createBossDemo():journeyMode?(restored?.state||null):createTrial(),menu=journeyMode&&!demoMode,busy=true,selected=null,replacement='',history=[],notice='',lastEnemyHp=state?.battle?.hp??0,lastEnemyId=state?.battle?.enemyId||(restored?.state?restored.enemyId||null:'spring'),paintingReady=false;
const renderer=(journeyMode?createPortraitRenderer:createRenderer)($('#render-host'),{motion:()=>!settings.reducedMotion,speed:()=>settings.fast?2:1,journey:journeyMode,initialKeys:journeyMode?portraitEpisode(state?.talent,state?.stage||0):[]});
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,settings.reducedMotion?0:ms/(settings.fast?2:1)));
const actionNames={guard:'방어',potion:'약초'};
const actionIcons={guard:'shield',potion:'potion'};
const symbols={fire:'ember',shield:'ward',leaf:'leaf',spark:'star',sword:'blade',sun:'sunburst',wind:'wind',snow:'snow'};
// Ending achievements: the server checks the cloud save is this run at its ending, then grants gems.
// Asked at every ending: whether today's first-clear gems or an achievement are still owed is the server's to say.
const asked=new Map();
function claimEndingGems(runId){
  const uid=signIn.user?.uid;if(!uid)return Promise.resolve({status:'unavailable'});
  const key=uid+' '+runId;if(!asked.has(key))asked.set(key,askEnding(uid,runId).then(r=>{if(r.status==='failed')asked.delete(key);return r;}));
  return asked.get(key);
}
async function askEnding(uid,runId){
  // Kept first: leaving this screen clears the journey, and the claim must outlive a lost connection.
  const own=readRun(localStorage,uid),key=uid+' '+runId;clearTimeout(cloudTimer);cloudWaiting=null;
  try{if(own&&journeyId(own.run)===runId)setAside(localStorage,uid,'ending',{run:own.run,at:own.at||Date.now()});}catch{}
  if(!checkedRun||syncing)await syncAccount();
  if(signIn.user?.uid===uid&&checkedRun&&!endingResults.has(key)&&!await sendEndings(uid))retrySync();
  return signIn.user?.uid===uid&&endingResults.get(key)||{status:'failed'};
}
let lastScore=null,lastRecap=null; // the run score and recap shown on the death screen
const journeyViews=createJourneyViews({owner:saveOwner,lastScore:()=>lastScore,lastRecap:()=>lastRecap,h,icon,button,claimClear:claimEndingGems,getState:()=>state,isBusy:()=>busy,start:startJourney,resume:resumeJourney,other:otherRun,resumeOther,dispatch:act,restart,unlocked:()=>profile.unlockedTalents,openShop:id=>shop.show(id||null),signIn,toTitle:()=>{if(busy)return;state=null;try{removeRun(localStorage,saveOwner());}catch{}menu=true;journeyViews.resetMenu();render();},skillArt:id=>skillArt(id==='guard'?guardArtId(state):id,null,'tome-art'),rerender:()=>{renderActions();fitFrame();},heroArt:id=>B_MANIFEST[heroKey(id)]||'',showHero,showPrologue,tick:()=>sound.tick(),reduced:()=>Boolean(settings.reducedMotion),repaint:()=>render()});
// 2026-12-31 (독립 검수: 처음 열 때 재능 그림과 프롤로그 첫 장이 검게 비었다가 나중에 뜸): nothing asked for these pictures until
// their own screen opened. Now the faces are fetched once the title is ready and the prologue once the faces are in, and
// a picture still on its way says so instead of leaving a dark hole.
const warmed=new Map();
function warm(url){if(!url)return Promise.resolve();if(!warmed.has(url))warmed.set(url,new Promise(done=>{const img=new Image();img.onload=()=>done(img);img.onerror=()=>{warmed.delete(url);done(null);};img.src=url;}));return warmed.get(url);}
let menuArt=null;
function warmMenuArt(){return menuArt??=(async()=>{await Promise.all(['mage','spellblade','guardian','necromancer','alchemist'].map(id=>warm(B_MANIFEST[heroKey(id)])));for(const name of PROLOGUE_ART)await warm(B_MANIFEST[illustrationKey(name)]);})();}
function artPending(img){
  const stage=$('#battle-painting');let note=stage.querySelector('.art-loading');
  if(!note){note=h('span','art-loading','그림 불러오는 중…');note.setAttribute('role','status');stage.append(note);}
  const pending=Boolean(img)&&!(img.complete&&img.naturalWidth);note.hidden=!pending;note.dataset.for=pending?img.src:'';
  if(pending){const src=img.src,clear=()=>{if(note.dataset.for===src)note.hidden=true;};img.addEventListener('load',clear,{once:true});img.addEventListener('error',clear,{once:true});}
}
// The title logo sits over the painting; the old overlay prologue is replaced by typed pages in the menu.
function showPrologue(step,page=0){
  document.body.dataset.menuStep=step||'';const logo=$('#title-logo');if(logo)logo.hidden=step!=='title';
  // Prologue pages each bring their own painting, crossfading over the last with a slow drift.
  const layer=$('#prologue-art');if(!layer)return;
  const name=step==='prologue'?PROLOGUE_ART[page]:null,url=name?B_MANIFEST[illustrationKey(name)]:'';
  if(!url){if(step!=='talent')artPending(null);if(!layer.hidden){layer.classList.add('leaving');setTimeout(()=>{if(layer.classList.contains('leaving')){layer.hidden=true;layer.classList.remove('leaving');layer.dataset.art='';}},settings.reducedMotion?0:600);}return;}
  layer.classList.remove('leaving');layer.hidden=false;layer.dataset.tone=PROLOGUE_TONE[page]||'';
  if(layer.dataset.art===name)return;layer.dataset.art=name;
  const [a,b]=layer.querySelectorAll('img'),front=a.classList.contains('on')?b:a,back=front===a?b:a;
  // Wide paintings are shown whole over a blurred copy of themselves; tall ones fill the screen.
  front.onload=()=>{layer.dataset.ready='true';layer.dataset.shape=front.naturalWidth>front.naturalHeight?'wide':'tall';layer.style.setProperty('--art','url("'+url+'")');layer.style.setProperty('--focus',PROLOGUE_FOCUS[name]||'50%');front.classList.remove('on');void front.offsetWidth;front.classList.add('on');back.classList.remove('on');};
  front.src=url;if(front.complete&&front.naturalWidth)front.onload();artPending(front);
}
function showHero(id,locked=false){const img=$('#talent-hero');if(!img)return;img.hidden=!id;img.classList.toggle('locked',Boolean(id)&&locked);if(id&&img.dataset.talent!==id){img.src=B_MANIFEST[heroKey(id)]||'';img.dataset.talent=id;img.classList.remove('hero-enter');void img.offsetWidth;img.classList.add('hero-enter');}if(id){artPending(img);void warmMenuArt();}}

function button(label,cls,run){const node=h('button',cls,label);node.type='button';node.onclick=run;return node;}
function showBossInfo(){
  if(!state||state.scene==='menu')return;
  const finale=state.scene==='threshold'||Boolean(state.battle?.finale),id=finale?'final':chapter(state).season,data=ENEMIES[id],rule=BOSS_RULES[id];if(!data)return;
  const content=dialog('보스 정보'),card=h('div','boss-info');
  const pic=h('img','boss-info-art');pic.src=B_MANIFEST[enemyKey(id,state.stage,true)]||'';pic.alt='';pic.decoding='async';
  const body=h('div','boss-info-body');body.append(h('strong','boss-info-name',data.name),h('span','boss-info-where',finale?'시간의 탑 꼭대기':'이 땅의 마지막 칸'));
  if(rule)body.append(h('p','boss-info-rule',rule.rule));
  body.append(h('p','boss-info-phase',finale?'체력 35% 아래로 가면이 벗겨진다.':'체력 절반 아래로 격노한다.'));
  card.append(pic,body);content.append(card);
}
// 2026-12-29 (user: 정보창에서 꾹누르니까 나가지고): a long-press explanation opens in its own small
// window on top, so the window under it (캐릭터 정보, 상점) stays where it was.
let tipMode=false;
if($('#tip')){$('#tip-close').onclick=()=>$('#tip').close();$('#tip').addEventListener('click',event=>{if(event.target===event.currentTarget)event.currentTarget.close();});}
function dialog(title){if(tipMode&&$('#tip')){$('#tip-title').textContent=title;$('#tip-content').replaceChildren();$('#tip').showModal();return $('#tip-content');}$('#dialog-title').textContent=title;$('#dialog-content').replaceChildren();$('#dialog-content').className='';$('#details').showModal();return $('#dialog-content');}
$('#dialog-close').onclick=()=>$('#details').close();
$('#details').onclick=event=>{if(event.target===$('#details')){const r=event.target.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)event.target.close();}};
$('#settings-open').replaceChildren(icon('settings'));
$('#history-open').replaceChildren(icon('clock'));
$('#dialog-close').replaceChildren(icon('close'));
let bagButton,glimpsed=false,glimpsing=false;
if(journeyMode){
  const storeButton=button('','icon-button',()=>shop.show());storeButton.id='shop-open';storeButton.setAttribute('aria-label','상점');storeButton.append(icon('coin'));$('#settings-open').before(storeButton);
  bagButton=button('','icon-button',()=>journeyViews.bag(dialog('마법서와 기술')));bagButton.id='bag-open';bagButton.setAttribute('aria-label','마법서와 기술');bagButton.append(icon('book'));
  $('#settings-open').before(bagButton);
  // Bottom tabs: shop, what I carry, settings (2026-12-26 사용자 '4개로 줄여': the battle log moved into 정보; 2026-12-28 "A 양피지" 정리: 안내 moved into 설정). They replace the small header icons.
  const bar=$('#tabbar');
  for(const [id,label,symbol,run] of [['shop','상점','coin',()=>shop.show()],['bag','정보','book',()=>{const c=dialog('캐릭터 정보');if(plainUI){if(state)plainInfo(c);return;}if(state){journeyViews.bag(c);const at=c.querySelector('.info-stats');const t=h('p','info-section','기술'),bar=slotBar(state);if(at)at.after(t,bar);else c.append(t,bar);}if(plainUI){const row=h('div','info-links');const log=button('전투 기록','text-button info-log',()=>showHistory());log.id='info-log';const rank=button('랭킹','text-button info-rank',()=>showRanking());rank.id='info-rank';row.append(log,rank);c.append(row);}else{const log=button('기록 · 업적 · 랭킹','text-button info-log',()=>$('#history-open').click());log.id='info-log';c.append(log);}}],['settings','설정','settings',()=>$('#settings-open').click()]]){
    const tab=button('','tab',run);tab.dataset.tab=id;tab.append(icon(symbol),h('span','',label));bar.append(tab);
  }
}
// 2026-12-28 (사용자 "그건 안내칸있던거에 고지해"): ability grade odds, base and after each refresh, in 안내.
function gradeOddsTable(){
  const table=h('div','grade-odds');table.id='grade-odds-table';
  const row=(cells,cls='')=>{const r=h('div','grade-row '+cls);for(const t of cells)r.append(h('span','',t));table.append(r);};
  const pct=v=>Math.round(v*100)+'%';
  row(['등급','기본','새로고침 1','2','3+'],'head');
  for(const [key,name,plus,g] of [['common','일반','+1',1],['rare','레어','+2',2],['legend','레전더리','+3',3]])row([name+' '+plus,...[0,1,2,3].map(n=>pct(gradeOdds(n)[key]))],'g'+g);
  return table;
}
const GRADE_KEYS=[['common','일반'],['rare','레어'],['legend','레전더리']];
function showRefreshOdds(gems){
  const odds=refreshOdds(state,{gems});if(!odds)return;const c=dialog('새로고침 확률'),pct=v=>v<.01?'1% 미만':Math.round(v*100)+'%';
  const top=h('div','odds-grades');for(const [key,name] of GRADE_KEYS){const box=h('div','odds-box');box.dataset.g=key;box.append(h('small','',name),h('strong','',pct(odds.grades[key])));top.append(box);}
  c.append(h('p','odds-note','카드마다 등급'),top,h('p','odds-note','세 장 안에 나올 확률 · 약'));
  const list=h('div','odds-list');for(const {id,chance} of odds.cards){const data=id==='corpse:raise'?{title:'시체 일으키기'}:rewardInfo(state,id);if(!data)continue;const row=h('div','odds-row'),cat=growthCategory(state,id,data)||'';row.append(h('span','odds-name',EQUIPMENT[id]?.title||data.family||data.title),h('small','',cat),h('strong','',pct(chance)));list.append(row);}
  c.append(list);if(gems)c.append(h('p','odds-note','보석 새로고침 · 가진 기술이 최소 한 장'));
}
function showHelp(){
  const c=dialog('안내');
  const part=(title,lines)=>{const box=h('section','help-part');box.append(h('h3','',title));for(const l of lines)box.append(h('p','',l));c.append(box);};
  // 2026-12-26 (사용자: 사용법이 크게 필요할까 · 단순하게): one short label per line, no sentences.
  part('전투',['큰 공격 · 막기','빠른 연타 · 피하기','힘 모으기 · 두 번 때려 끊기','막거나 끊으면 · 빈틈 · 다음 공격 +'+Math.round((TELL_RULES.opening-1)*100)+'%','기술 · 모래 ⧗ 사용 · 기본 공격은 무료','금색 버튼 · 조합']);
  part('보상',['새로고침 · 첫 계절 무료','포기 · 최대 체력 +']);
  part('쓰러지면',['첫 봄부터 다시']);
  {const box=h('section','help-part');box.append(h('h3','','특성 등급 확률'),gradeOddsTable(),h('p','grade-odds-note','특성 카드마다 · 무료·보석 새로고침 같음 · 사나운 적 보상은 새로고침 1번만큼 · 시간의 조각은 +3'));c.append(box);}
}

function persist(next=state,enemyId=lastEnemyId){
  if(!journeyMode||demoMode||!next)return;
  if(accountRuns&&!saveOwner())return; // signed out: this journey is no one's here to write
  try{const encoded=encodeSpringSave(next,{enemyId});const at=Date.now();writeRun(localStorage,saveOwner(),encoded,at);cloudSave(encoded,at);}
  catch{notice='저장 실패 · 저장 공간 확인';}
}
function persistSettings(){if(journeyMode&&!demoMode)try{localStorage.setItem(SPRING_SETTINGS_KEY,JSON.stringify(settings));}catch{}}
// The battle stage follows the screen height; refit it when the window changes size.
let resizeTimer=0;addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(journeyMode&&state)syncPainting();fitFrame();},120);});
function syncPainting(){
  if(!journeyMode)return;
  const storyReward=!menu&&state?.scene==='reward'&&STORY_REWARDS.includes(state.reward?.kind);
  const id=state?.battle?.enemyId||lastEnemyId;
  // A reward before any fight (chapter 2 opens with one) has no foe to draw: show it as a story step.
  const combat=!menu&&['battle','reward'].includes(state?.scene)&&!storyReward&&Boolean(id);
  const stageIndex=state?.stage||0;
  // B art: chapter backgrounds (combat field, event courtyard, guardian arena) and portraits.
  const boss=combat&&enemyIsBoss(id);
  // Story steps with a vignette (camp, cache, study, workshop) show that close-up instead of the
  // courtyard; title and death have their own paintings. Battles always keep the field.
  const node=!menu&&state&&!combat&&(['story','outcome'].includes(state.scene)||storyReward)?currentNode(state):null;
  const key=menu||!state?illustrationKey('title-backdrop')||backgroundKey(0,'event'):combat?battleBackgroundKey(id,stageIndex,state.node):state.scene==='chapter'?backgroundKey(stageIndex,'boss'):state.scene==='finale'?illustrationKey('ending-bridge')||illustrationKey('reunion')||battleBackgroundKey('final',stageIndex):state.scene==='threshold'?illustrationKey('title-backdrop')||backgroundKey(stageIndex,'event'):state.scene==='death'?illustrationKey('death-backdrop')||backgroundKey(0,'event'):(node?.camp||node?.vignette==='rest'?'b:bg:scene-water-clock':null)||(node?.scene&&B_MANIFEST['b:bg:'+node.scene]?'b:bg:'+node.scene:null)||illustrationKey(node?.illustration)||vignetteKey(node?.vignette)||(node?.background==='forest'?backgroundKey(stageIndex,'combat'):backgroundKey(stageIndex,'event'));
  const stage=$('#battle-painting');stage.classList.toggle('story-painting',!combat);stage.classList.toggle('portrait-battle',combat);stage.dataset.art=key;
  const image=stage.querySelector('.painting');
  if(image.dataset.art!==key){image.src=B_MANIFEST[key];image.dataset.art=key;}
  image.alt=combat?TALENTS[state.talent].name+'와 '+enemyStats(state,id).name+'가 마주한다.':(menu?'봄':SEASONS[chapter(state).season].name)+'의 풍경';
  const bust=stage.querySelector('.npc-portrait'),face=node?.portrait?portraitUrl(node.portrait):null;
  bust.hidden=!face;if(face&&bust.dataset.id!==node.portrait){bust.src=face;bust.dataset.id=node.portrait;}
  // 2026-12-30 (봄 두 경로): the web on the dike and the broken sluice are drawn over the scene, so the obstacle is a
  // thing on the road and the chosen way acts on it (routeArt in route-art.js).
  {let art=stage.querySelector('.route-art');if(!art){art=document.createElement('div');art.className='route-art';art.setAttribute('aria-hidden','true');stage.append(art);}
    // 2026-12-30 (ROOT 19:17: 임시 도형·억지 합성 금지): the drawn overlay on route paintings is off; the painting alone shows the place.
    art.dataset.scene='';art.replaceChildren();art.hidden=true;}
  // Picks (rewards, gear, stone abilities, the pedlar) rise as a window in the middle of the
  // screen over the dimmed scene, not as cards under a big painting (user, 2026-12-09).
  const overlay=!menu&&(['reward','chapter'].includes(state?.scene)||Boolean(state&&startShardOffers(state).length));
  document.body.dataset.overlay=String(overlay);
  // The epilogue is read a line at a time; each line has its scene: the tower top, the seasons
  // slipping by (snow road, old archive, summer lights), the bridge that morning, then the reunion.
  let finaleKey=null;
  if(!menu&&state.scene==='finale'){
    const page=journeyViews.endingPage();
    const partOne=partOf(state)!==2;
    finaleKey=partOne?[battleBackgroundKey('winter',3),backgroundKey(3,'event'),illustrationKey('ending-snow')||backgroundKey(3,'boss'),illustrationKey('title-backdrop')||backgroundKey(3,'event'),illustrationKey('ending-bridge')][Math.min(page,4)]:state.ending==='stay'?[battleBackgroundKey('final',stageIndex),battleBackgroundKey('final',stageIndex),illustrationKey('ending-snow')||battleBackgroundKey('final',stageIndex),illustrationKey('ending-bridge'),battleBackgroundKey('final',stageIndex)][Math.min(page,4)]:page===0?battleBackgroundKey('final',stageIndex):page===1?null:page===2?illustrationKey('ending-bridge'):illustrationKey('reunion')||illustrationKey('ending-bridge');
    if(!partOne&&state.ending!=='stay'&&page===1&&!glimpsed&&paintingReady&&illustrationKey('ending-snow')){
      glimpsed=true;glimpsing=true;const names=['ending-snow','ending-archive','ending-summer'].map(n=>illustrationKey(n)),hold=settings.reducedMotion?900:1800;
      names.forEach((k,i)=>setTimeout(()=>{if(state?.scene==='finale'&&journeyViews.endingPage()===1)renderer.show(k,{story:true,season:'winter'});},i*hold));
      setTimeout(()=>{glimpsing=false;},names.length*hold);
    }
    if(page!==1)glimpsing=false;
    if(finaleKey){stage.dataset.art=finaleKey;if(image.dataset.art!==finaleKey){image.src=B_MANIFEST[finaleKey];image.dataset.art=finaleKey;}}
  }
  if(state&&state.scene!=='finale'){glimpsed=false;glimpsing=false;}
  if(paintingReady&&state?.scene==='finale'){if(finaleKey)renderer.show(finaleKey,{story:true,season:'spring'});}
  else if(paintingReady)renderer.show(key,{story:!combat,fill:overlay,season:menu?'spring':chapter(state).season,reverse:!menu&&Boolean(chapter(state).reverse),encounter:combat?{talent:state.talent,enemy:id,stage:stageIndex,node:state.node,node:state.node,unmasked:Boolean(state.battle&&enemyStats(state,id).boss&&state.battle.hp<=state.battle.maxHp*(state.battle.finale?.35:.5)),defeated:state.scene==='reward',minions:(state.minions||[]).filter(m=>m.hp>0).map(m=>({id:m.id,name:m.name})),wisps:state.battle?.summons||0}:null});
  if(paintingReady)renderer.stance?.(combat&&state.scene==='battle'&&state.battle.telegraphed?moveKind(intent(state)):'');
  $('#scene-label').textContent=menu?'물레방앗간 마을':state.scene==='death'?(partOf(state)===2?'되짚는 겨울':'첫 번째 봄'):state.scene==='threshold'?'시간의 탑 앞':state.scene==='finale'?(partOf(state)!==2?ENDING_ONE.labels[journeyViews.endingPage()]||'마을로 가는 길':state.ending==='stay'?ENDING_STAY.labels[journeyViews.endingPage()]||'시간의 탑 꼭대기':['시간의 탑 꼭대기','지나온 계절','돌다리','다시 만난 돌다리','다시 만난 돌다리'][journeyViews.endingPage()]||'다시 만난 돌다리'):state.battle?.finale?'시간의 탑 꼭대기':currentNode(state).location;
}

function health(target,hp,max){
  const line=h('div','health-line');line.id=target+'-health';
  line.setAttribute('role','meter');line.setAttribute('aria-label',target==='enemy'?'적 체력':'마법사 체력');
  line.setAttribute('aria-valuemin','0');line.setAttribute('aria-valuemax',max);line.setAttribute('aria-valuenow',hp);
  const track=h('div','bar '+target+'-bar'),lag=h('div','bar-lag'),fill=h('div','bar-fill');lag.style.width=fill.style.width=(100*hp/max)+'%';track.append(lag,fill);
  const value=h('span','hp-value',hp+' / '+max);value.id=target+'-hp';line.append(track,value);return line;
}
function updateHealth(target,hp){
  const line=$('#'+target+'-health');if(!line)return;
  const max=Number(line.getAttribute('aria-valuemax'));
  line.setAttribute('aria-valuenow',hp);line.querySelector('.bar-fill').style.width=(100*hp/max)+'%';const lag=line.querySelector('.bar-lag');if(lag)lag.style.width=(100*hp/max)+'%';line.classList.remove('hp-hit');void line.offsetWidth;line.classList.add('hp-hit');
  $('#'+target+'-hp').textContent=hp+' / '+max;
}
// A status chip: icon + one number. Tapping it shows its one-line meaning (as in the reference's status popups).
function status(symbol,text,label,kind=''){const chip=h('button','status-item'+(kind?' '+kind:''));chip.type='button';chip.addEventListener('click',event=>{event.stopPropagation();showStatusTip(chip,label);});chip.append(icon(symbol),h('span','',String(text)));chip.setAttribute('aria-label',label);chip.title=label;return chip;}
let statusTip=null;
function showStatusTip(anchor,label){
  statusTip?.remove();const tip=h('div','status-tip',label);document.body.append(tip);statusTip=tip;
  const r=anchor.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,r.left))+'px';tip.style.top=(r.bottom+6)+'px';
  setTimeout(()=>{if(statusTip===tip){tip.remove();statusTip=null;}},2400);
}
// Always-on numbers, both sides: attack and defence first, then every status.
function heroAttack(state){return attackOf(state);}
function renderStatus(){
  const enemy=$('#enemy-status'),player=$('#player-status');enemy.replaceChildren();player.replaceChildren();
  player.hidden=menu||!state||(journeyMode&&['finale','threshold'].includes(state.scene));enemy.hidden=menu||!state||(journeyMode&&state.scene!=='battle');
  if(menu||!state)return;
  if(!enemy.hidden){
  const data=enemyStats(state,state.battle?.enemyId||lastEnemyId);
  const title=h('div','identity'),bossId=data.boss?(state.battle?.enemyId||lastEnemyId):null,rule=bossId&&BOSS_RULES[bossId];
  enemy.classList.toggle('boss',Boolean(bossId));
  // A guardian wears its title and its habit on the bar (user 2026-12-15: 보스답게, 규칙을 알려 줘야).
  if(bossId)title.append(h('span','boss-tag',bossId==='final'?'마지막 적':'수호자'));
  title.append(h('h2','',data.name));
  if(rule){const chip=button('','boss-rule',()=>{const c=dialog(data.name);c.append(h('p','skill-tip',rule.rule),h('p','skill-link','체력이 '+Math.round(phaseAt(bossId)*100)+'% 아래로 내려가면 격노해 패턴이 바뀐다.'));});chip.append(icon('eye'),h('span','',rule.short));title.append(chip);}
  const enemyStates=h('div','status-list');
  enemyStates.append(status('sword',data.attack,'공격 '+data.attack+' · 적의 기본 공격력. 기술에 따라 더 세거나 약하다.','stat'));
  if(state.battle)enemyStates.append(status('shield',state.battle.enemyShield||0,'보호막 '+(state.battle.enemyShield||0)+' · 피해를 먼저 막는다.','stat'));
  // Every status from the shared dictionary (src/statuses.js): same names on both sides.
  for(const st of enemyStatuses(state)){const c=status(st.icon,st.n,st.label);c.dataset.st=st.id;c.append(h('span','st-name',st.name));enemyStates.append(c);}
  if(state.battle&&intent(state).enraged)enemyStates.append(status('fire','2막','2막 · 공격 패턴이 바뀌고 더 세짐'));
  if(state.battle?.opening>0){const c=status('sword','빈틈','빈틈 · 이번 내 공격 피해 +'+Math.round((TELL_RULES.opening-1)*100)+'%');c.dataset.st='opening';enemyStates.append(c);}
  if(state.battle?.scorch>0)enemyStates.append(status('fire','그을림','그을린 꽃잎 · 준비해도 보호막이 생기지 않는다 · '+state.battle.scorch+'번'));
  // The enemy's own units.
  {const b=state.battle;if(b){
    if(b.eMinions)enemyStates.append(status('skull',b.eMinions,'망령 '+b.eMinions+' · 적과 함께 덤벼든다. 연타로 하나씩 부순다.'));
    if(b.eDevices)enemyStates.append(status('gear',b.eDevices,'장치 '+b.eDevices+' · 적이 공격한 뒤 불꽃을 뱉는다. 연타로 하나씩 부순다.'));
  }}
  if(enemyStates.childElementCount)title.append(enemyStates);
  {const bar=health('enemy',state.battle?.hp??lastEnemyHp,data.maxHp);if(bossId){const tick=h('i','phase-tick');tick.style.left=(phaseAt(bossId)*100)+'%';bar.querySelector('.bar')?.append(tick);}enemy.append(title,bar);}
  if(state.scene==='battle'&&!journeyMode&&state.battle.telegraphed){
    // Before the enemy acts only its prose tell is shown: no light/medium/heavy label and no
    // damage number, in either the visible text or the accessible name. Numbers appear after.
    const move=intent(state),forecast=button('','forecast',()=>{
      const content=dialog('적의 움직임');
      content.append(h('p','tell-full',move.tell));
      if(move.enraged)content.append(h('p','','수호자가 격노했다. 공격 패턴이 바뀐다.'));

    });
    forecast.dataset.resolving=String(busy);forecast.disabled=busy;
    forecast.setAttribute('aria-label','적의 다음 움직임 · '+move.tell);
    forecast.append(icon('eye'),h('span','tell',move.tell));
    enemy.append(forecast);
  }
  }
  const name=h('div','identity'),states=h('div','status-list');name.append(h('h2','',TALENTS[state.talent].name+(journeyMode?' · Lv.'+state.player.level:'')));
  // 2026-12-11 user ("정보가 곳곳에 너무 많아"): the four numbers live in 정보 only; the battle bar keeps
  // health, states and herbs.
  // 2026-12-14: the same chips on every screen (silver, then states, then herbs), so the bar never changes shape.
  const dsBattle=journeyMode&&state.growth===1&&state.scene==='battle';player.classList.toggle('ds-hero',dsBattle);
  if(!dsBattle)states.append(status('coin',state.player.coins,'은화 '+state.player.coins+' · 행상에게서 물건을 산다'));
  for(const st of heroStatuses(state))states.append(status(st.icon,st.n,st.label));
  const b=state.battle;
  if(b?.focused&&focusBoost(state)>0)states.append(status('spark','↑','집중 · 다음 공격 +'+Math.round(focusBoost(state)*100)+'%'));
  if(b?.runeBonus)states.append(status('sword','↑','룬 · 다음 검술 피해 +25%'));
  if(b&&state.talent==='alchemist')states.append(status('gear',b.devices,'장치 '+b.devices+' · 충전이 있으면 턴마다 쏜다'));
  if(b?.summons)states.append(status('skull',b.summons,'망령 '+b.summons));
  if(b?.ally)states.append(status('shield','수문지기','수문지기 · 2막의 첫 강공을 한 번 막는다'));
  {const sand=state.supplies?.sand??sandMax(state),chip=h('span','sand-chip'+(sand<=2?' low':''));chip.dataset.tip='sand';const word=rotates(state.talent)?'궁극':'기술';chip.dataset.tipText=rotates(state.talent)?'궁극 모래\n궁극기 1번 · 모래 '+ROTATION.ultSand+'\n계절·쉼터에서 다시 참':'기술 모래\n기술 · ⧗ 숫자만큼 모래 사용 · 기본 공격·방어는 무료\n모래 없으면 체력 사용 · 계절·쉼터에서 다시 참';chip.setAttribute('aria-label',word+' 모래 '+sand+' / '+sandMax(state));const glass=h('img','sand-glyph');glass.src=SAND_ART;glass.alt='';chip.append(glass,h('span','sand-word',word),h('span','',sand+'/'+sandMax(state)));states.append(chip);}
  if(state.scene==='battle'){
    // Herbs are an item, not a skill slot: a small button beside the hero's status.
    const herb=button('','herb-chip',()=>act({type:'battle',id:'potion'})),why=actionAvailability(state,'potion');
    herb.disabled=busy||Boolean(why);herb.title=why||'약초 · 체력 '+potionHeal(state)+' 회복 · 해독';
    herb.setAttribute('aria-label','약초 '+state.player.potions+'개 · 체력 '+potionHeal(state)+' 회복');herb.dataset.skill='potion';
    herb.append(icon('potion'),h('span','herb-word','약초'),h('span','',' '+state.player.potions));states.append(herb);
  }else{const herb=button('','herb-chip',()=>{});herb.disabled=true;herb.setAttribute('aria-label','약초 '+state.player.potions+'개');herb.append(icon('potion'),h('span','herb-word','약초'),h('span','',' '+state.player.potions));states.append(herb);}
  // 2026-12-30 (ROOT 19:17 시안 통합): in a growth run's fight the hero's bar is one row: health, then sand and herbs.
  // 2026-12-31 (실제 화면: 상태 네 개면 체력 막대가 사라짐): from three states on they turn narrow, picture over number, and past four the
  // rest fold into one chip, so the health bar always keeps its room and the row its height.
  if(dsBattle){const items=[...states.querySelectorAll('.status-item')];states.classList.toggle('packed',items.length>2);
    if(items.length>4){const rest=items.slice(3),more=h('button','status-item more');more.type='button';more.append(h('span','','+'+rest.length));more.title=rest.map(e=>e.title||e.getAttribute('aria-label')).join('\n');more.setAttribute('aria-label',more.title);more.addEventListener('click',event=>{event.stopPropagation();showStatusTip(more,more.title);});rest[0].before(more);for(const e of rest)e.remove();}}
  if(dsBattle){const row=h('div','ds-hero-row');row.append(health('player',state.player.hp,state.player.maxHp),states);player.append(row);}
  else{name.append(states);player.append(name,health('player',state.scene==='death'?state.player.maxHp:state.player.hp,state.player.maxHp));}
  if(journeyMode&&(state.scene==='reward'||startShardOffers(state).length)){if(state.growth===1)player.append(statRow(state));player.append(slotBar(state,true));}
}
// 2026-12-31 (민건님 15:39, 첫판 평가): the four numbers a card adds to stand beside the cards, with the same pictures.
const heroStats=run=>[['공격','sword',attackOf(run),''],['방어','shield',defenseOf(run),''],['치명','spark',run.player.crit+5*(run.build.passives.precision||0),'%'],['회피','wind',run.player.evade+4*(run.build.passives.evasion||0),'%']];
function statRow(run){
  const row=h('div','ds-stat-row');
  for(const [label,sym,value,unit] of heroStats(run)){const cell=h('span','ds-stat');cell.dataset.stat=sym;cell.setAttribute('aria-label',label+' '+value+unit);cell.append(icon(sym),h('small','',label),h('strong','',value+unit));row.append(cell);}
  return row;
}
// What a pick changed, shown on the reward screen itself before the road goes on: the picked card stays lit, the hero's
// panel takes the new numbers, and each number, health bar or skill square that changed lights up with what it gained.
// The turn is already saved by now; a tap moves on at once.
async function showGain(before,after,id){
  const player=$('#player-status'),kept=state;
  const card=id&&[...document.querySelectorAll('#action-panel .reward-option')].find(c=>c.dataset.reward===id);
  if(card){card.classList.add('gained');card.closest('.reward-options').classList.add('has-gain');}
  state={...after,scene:'reward'};renderStatus();state=kept;player.dataset.still=String(settings.reducedMotion);if(card)card.dataset.still=player.dataset.still;
  const mark=(el,text)=>{if(!el)return;el.classList.add('gain');if(text)el.append(h('em','gain-tag',text));};
  const was=heroStats(before);heroStats(after).forEach(([,sym,value],i)=>{const d=value-was[i][2];if(d)mark(player.querySelector('.ds-stat[data-stat="'+sym+'"]'),(d>0?'+':'')+d);});
  const life=after.player.maxHp-before.player.maxHp;if(life)mark(player.querySelector('.health-line'),(life>0?'+':'')+life);
  if(sandMax(after)!==sandMax(before))mark(player.querySelector('.sand-chip'));
  const cells=player.querySelectorAll('.slot-cell'),primary=primarySkill(after),order=[primary,'guard',...Object.keys(after.build.actives).filter(k=>k!==primary)];
  order.forEach((k,i)=>{const a=k==='guard'?guardOf(after).name:after.build.actives[k],b=k==='guard'?guardOf(before).name:before.build.actives[k];if(JSON.stringify(a)!==JSON.stringify(b)||(k===primary&&k!==primarySkill(before)))mark(cells[i]?.querySelector('.slot'),k!=='guard'&&b===undefined?'새 기술':'강화');});
  await new Promise(done=>{const end=()=>{clearTimeout(t);removeEventListener('pointerdown',end,true);done();},t=setTimeout(end,settings.fast?450:900);addEventListener('pointerdown',end,true);});
}
// Raised corpses show as a strip of small cards above the hero's status: the creature they were,
// health, attack, the move they will use next when commanded, and the trait they kept.
function renderCorpses(){
  const host=$('#corpse-row');if(!host)return;host.replaceChildren();
  const minions=(state?.minions||[]).filter(m=>m.hp>0),show=journeyMode&&!menu&&state?.scene==='battle'&&minions.length>0;
  host.hidden=!show;if(!show)return;
  const dark=state.build.path==='dark';
  minions.forEach((m,i)=>{
    const card=h('button','corpse-card');card.type='button';card.dataset.name=m.name;const next=corpseNext(m),trait=corpseTrait(m),blow=corpseBlow(state,m);
    const src=B_MANIFEST[enemyKey(m.id,state.stage)];
    if(src){const img=document.createElement('img');img.src=src;img.alt='';img.className='corpse-art';img.decoding='async';card.append(img);}else card.append(icon('skull'));
    const body=h('span','corpse-body');
    body.append(h('strong','corpse-name',(i===0?'앞 · ':'')+m.name));
    const bar=h('span','corpse-bar');const fill=h('span','corpse-fill');fill.style.width=Math.round(100*m.hp/m.maxHp)+'%';bar.append(fill);body.append(bar);
    // One short line: health and attack. The next move and trait are in the card's tooltip.
    body.append(h('span','corpse-line',m.hp+'/'+m.maxHp+(m.shield?' +'+m.shield:'')+(dark?' · 막기':' · ⚔'+blow)));
    card.append(body);
    const label=m.name+' 시체 Lv.'+m.level+' · 체력 '+m.hp+'/'+m.maxHp+(m.shield?' · 보호막 '+m.shield:'')+(dark?' · 어둠의 주술사 길에서는 공격하지 않고 피해를 대신 받는다':' · 공격 '+blow+' · 명령하면 '+next.name+(next.multiplier!==1?' (공격의 '+Math.round(next.multiplier*100)+'%'+((next.hits||1)>1?' ×'+next.hits:'')+')':''))+(trait?' · '+trait.name+': '+trait.text:'')+(i===0?' · 맨 앞에서 먼저 맞는다':'');
    card.setAttribute('aria-label',label);card.addEventListener('click',event=>{event.stopPropagation();showStatusTip(card,label);});
    host.append(card);
  });
}
// 쉬움·보통: the two levels that explain as they go.
const easy=s=>(s.difficulty||2)<=2;
function renderLog(lines){
  const feed=$('#turn-log');feed.replaceChildren();document.querySelector('#battle-painting .ds-intent')?.remove();
  // A text RPG reads its fight: the last few lines of what actually happened, newest at the bottom.
  if(journeyMode&&state?.battle&&!menu){
    feed.dataset.prose='true';
    // Turn-based, said plainly: one turn is one action of mine and one of the enemy's.
    // 2026-12-15: no turn counter (user: 단순하게).
    // An enemy acts in two beats: it shows its move in text, the player answers, then it lands.
    // The shown move closes the log as prose: no tier and no number before it acts.
    const shown=state.scene==='battle'&&state.battle.telegraphed?intent(state).tell:null;
    const lines=state.battle.log.slice(-3);if(shown&&lines.at(-1)===shown)lines.pop();
    // 2026-12-15 (user: 겨울의 탑처럼 심플하게): one line of what happened, then the enemy's next move.
    for(const text of lines.slice(-1))feed.append(h('p','prose-line',text));
    // 2026-12-15 (user: 텍스트에 힌트가 너무 약해): the enemy's move opens with a short tag that says
    // what answers it (막기, 끊기, 뚫기 …). No numbers: the prose still says how it looks.
    // 2026-12-30 (ROOT 19:17 시안 통합): a growth run shows the enemy's next move as one short chip on the painting:
    // an icon for its kind and its tag up to 어려움, the prose behind a tap. The log keeps one line. No number before
    // it acts (CLAUDE.md P0 and tests/tells.test.mjs: no pre-action damage on screen or in aria).
    // 2026-12-31 (민건님 01:51): every difficulty shows the same cues: the shape of the move and what it brings, as icons
    // (tells.js foeCues), and a broken heart when the coming blow could fell the hero. No button is named. A tap opens the
    // prose; up to 보통 it also says what each icon means, above it only their names.
    if(shown){const move=intent(state),cues=foeCues(move,state.battle.enemyShield),explain=easy(state),danger=dangerOf(state),last=marksMove(lastFall,state.battle.enemyId,move);
      const names=cues.map(c=>c.name+(c.n?' '+c.n:'')),risk=danger==='guard'?'막아도 위험한 공격':danger?'쓰러질 수 있는 공격':'';
      const cueIcon=c=>{const box=h('span','ds-cue');box.dataset.cue=c.key;box.append(icon(c.icon));if(c.n)box.append(h('strong','ds-intent-n',c.n));return box;};
      const open=()=>{const c=dialog('적의 다음 움직임');c.append(h('p','tell-full',shown));for(const cue of cues){const line=h('p','cue-line');line.append(cueIcon({...cue,n:''}),h('strong','',cue.name+(cue.n?' '+cue.n:'')));if(explain)line.append(h('span','',cue.note));c.append(line);}
        if(danger){const line=h('p','cue-line cue-danger');line.append(cueIcon({key:'danger',icon:'heartbreak'}),h('strong','',risk));c.append(line);}};
      const label='적의 다음 움직임 · '+shown+' · '+names.join(', ')+(risk?' · '+risk:'');
      const fill=el=>{el.dataset.kind=cues[0].key;for(const c of cues)el.append(cueIcon(c));if(danger){el.dataset.danger=danger;el.append(cueIcon({key:'danger',icon:'heartbreak'}));}if(last)el.append(h('small','ds-intent-last',lastFall.status?'지난번 '+statusName(lastFall.status):'지난번'));};
      if(state.growth===1){const chip=button('','ds-intent',open);chip.disabled=busy;fill(chip);chip.setAttribute('aria-label',label);$('#battle-painting').append(chip);}
      else{const tell=h('p','prose-tell'),badge=h('span','tell-tag');fill(badge);tell.append(badge,h('span','tell',shown));tell.setAttribute('aria-label',label);if(danger)tell.dataset.danger=danger;feed.append(tell);}}
    return;
  }
  delete feed.dataset.prose;
  for(const line of lines.slice(-2)){const p=h('p');p.append(icon(line.icon||'spark'),h('span','',line.text));feed.append(p);}
  if(!feed.childElementCount&&!journeyMode)feed.append(h('p','','예고 보고 행동 선택'));
}
function skillTip(id){
  if(String(id).startsWith('guardKind:'))return guardDef(id.slice(10))?.text||'';
  const data=SKILLS[id];if(!data)return '';
  if(data.type==='passive'){const level=state.build.passives[id]||1;return 'Lv'+level+' · '+passiveBrief(id,level);}
  if(id==='guard')return guardOf(state).text+(stanceOf(state)?'\n'+stanceOf(state).name+': '+stanceOf(state).text:'');
  const parts=skillSummary(state,id).split(' · ').filter((part,i,all)=>all.indexOf(part)===i&&!/계절당|횟수|무제한|즉시/.test(part)&&part!==data.description);
  // 2026-12-11: the number shown is the one the fight uses (skill × 공격/12, level step, basic link).
  const level=skillLevel(state,id)||1,start=id===talentOf(state).start,hits=data.hits||1;
  let hit=data.base>0?Math.round(data.base*atkScale(state)*(1+(level-1)*(start?BASIC_STEP:LEVEL_STEP))*basicLink(state,id)):0,whole=false;
  if(state.growth===1&&!state.battle&&data.base>0){const p=skillPreview(state,id,level).hits;hit=p.every(n=>n===p[0])?p[0]:p.reduce((a,b)=>a+b,0);whole=!p.every(n=>n===p[0]);}
  // In a fight, run the skill on a copy (no crit) so the tip matches what it will do right now.
  if(state.battle&&data.base>0){try{const copy=structuredClone(state);let total=0;resolveSkill(copy,id,{random:()=>.5,hurtEnemy:a=>{total+=a;return a;},heal:()=>0,events:[],lines:[]});if(total>0){hit=Math.round(total*(state.battle.opening>0?TELL_RULES.opening:1));whole=true;}}catch{}}
  return [gradeName(state,id),hit?'피해 '+hit+(hits>1&&!whole?'×'+hits:''):'',...parts.filter(x=>/^회복|^보호막|^대기/.test(x)),data.description].filter(Boolean).join(' · ');
}
// Long press on anything that carries data-tip (battle skills, the docked slots, ability tiles),
// disabled buttons included (they let the press through to their cell).
let tipHold=0,tipHeld=false;
document.addEventListener('pointerdown',event=>{const el=event.target.closest?.('[data-tip]');clearTimeout(tipHold);tipHeld=false;if(!el)return;tipHold=setTimeout(()=>{tipHeld=true;tipMode=true;try{const id=el.dataset.tip;if(SKILLS[id])showSkill(id);else if(!el.dataset.tipText&&BATTLE_SHARDS[id.slice(6)]){const s=BATTLE_SHARDS[id.slice(6)];dialog(s.title).append(h('p','skill-tip',s.text));}else if(el.dataset.tipText){const [name,...rest]=el.dataset.tipText.split('\n');const box=dialog(name);
  // 2026-12-30 (성장 루프): a trait's detail is one line per level and per fusion, so each line keeps its own row.
  if(el.dataset.tipRows==='true')for(const line of rest)box.append(h('p','skill-tip tip-row'+(/^(▶ )?Lv\d/.test(line)?' tip-level':'')+(line.startsWith('▶')?' tip-now':'')+(line.startsWith('합성')?' tip-knot':''),line));else box.append(h('p','skill-tip',rest.join(' ')));}}finally{tipMode=false;}},450);});
for(const end of ['pointerup','pointercancel','pointermove'])document.addEventListener(end,event=>{if(end!=='pointermove'||Math.abs(event.movementX)+Math.abs(event.movementY)>6)clearTimeout(tipHold);});
document.addEventListener('click',event=>{if(tipHeld){event.stopImmediatePropagation();event.preventDefault();tipHeld=false;}},true);
document.addEventListener('contextmenu',event=>{if(event.target.closest?.('[data-tip]'))event.preventDefault();});
function showSkill(id){
  if(String(id).startsWith('guardKind:')){const g=guardDef(id.slice(10));if(!g)return;const content=dialog(g.name);content.append(h('p','skill-tip',g.text));return;}
  const legend=legendOf(state,id),content=dialog(legend?legendName(id,legend):id==='guard'?guardOf(state).name:SKILLS[id].name);
  // Long press: the name, then one short line (user 2026-12-10: no wall of text).
  content.append(h('p','skill-tip',stackCopy(skillTip(id))));
  // Linked picks: what this opens, and what opened it.
  const opens=opensFrom(state,id).map(k=>SKILLS[k].name);if(opens.length)content.append(h('p','skill-link','고르면 열림 · '+opens.join(', ')));
  const from=(UNLOCKS[id]||[]).filter(k=>k!=='raised'&&SKILLS[k]).map(k=>SKILLS[k].name);if(UNLOCKS[id])content.append(h('p','skill-link from',(UNLOCKS[id].includes('raised')?'시체를 일으키면':from.join('·')+'에서')+' 이어지는 기술'));
  if(legend)content.append(h('p','legend-note','레전더리 · '+legendOptions(id).find(o=>o.key===legend).text));
}
let panelScene='';
function renderActions(){
  const panel=$('#action-panel');panel.replaceChildren();
  // A new scene (not a re-render of the same one) eases in instead of cutting.
  const sceneKey=menu?'menu':state.stage+':'+state.node+':'+state.scene+':'+(state.reward?.kind||'');
  if(sceneKey!==panelScene){panelScene=sceneKey;if(!settings.reducedMotion){panel.classList.remove('scene-enter');void panel.offsetWidth;panel.classList.add('scene-enter');}}
  if(menu){journeyViews.menu(panel);if(notice)panel.append(h('p','notice',notice));return;}
  if(journeyMode&&startShardOffers(state).length){renderOpening(panel);if(notice)panel.append(h('p','notice',notice));return;}
  if(journeyMode&&['story','outcome'].includes(state.scene)){journeyViews.story(panel);if(notice)panel.append(h('p','notice',notice));return;}
  if(journeyMode&&['death','chapter','threshold','finale'].includes(state.scene)){journeyViews.ending(panel);if(notice)panel.append(h('p','notice',notice));return;}
  if(state.scene!=='battle'){renderConclusion(panel);return;}
  if(state.battle?.fallen){renderFallen(panel);return;}
  const skills=h('div','skill-grid');skills.setAttribute('aria-label','기술');
  const holdInfo=(action,show)=>{
    let hold=0,held=false;
    action.addEventListener('pointerdown',()=>{held=false;clearTimeout(hold);hold=setTimeout(()=>{held=true;show();},450);});
    for(const end of ['pointerup','pointerleave','pointercancel'])action.addEventListener(end,()=>clearTimeout(hold));
    action.addEventListener('click',event=>{if(held){event.stopImmediatePropagation();event.preventDefault();held=false;}},true);
    action.addEventListener('contextmenu',event=>event.preventDefault());
  };
  const skillTile=id=>{
    const data=SKILLS[id],cell=h('div','skill-cell'),action=button('','skill',()=>act({type:'battle',id}));
    action.dataset.skill=id;action.dataset.grade=String(gradeOf(state,id));const remaining=remainingUses(state,id),unavailable=actionAvailability(state,id),cd=state.battle.cooldowns[id]||0;
    const linked=state.talent==='spellblade'&&state.battle.lastKind&&data.base>0&&data.kind!==state.battle.lastKind;
    action.dataset.linked=String(Boolean(linked));
    action.disabled=busy||Boolean(unavailable);action.title=unavailable||data.name;
    action.setAttribute('aria-label',(legendOf(state,id)?legendName(id,legendOf(state,id)):data.name)+' · '+gradeName(state,id)+' · '+(cd?cd+'턴 대기':sandCostFor(state,id)?'모래 '+sandCostFor(state,id):'모래 없이'));
    const emblem=skillArt(id,icon(symbols[data.icon]||'star',true));emblem.classList.add('skill-emblem');
    // In battle a skill is just its icon: uses left as a corner badge, cooldown as a dark veil.
    // The name stays in aria-label/title; holding the button opens the full description.
    action.append(emblem);
    // 2026-12-29 시안 (user: 뭐가 기본공격인지): the free basic attack carries a 기본 tag.
    if(plainUI&&id===talentOf(state).start)action.append(h('span','basic-tag','기본'));
    const sand=sandCostFor(state,id);if(sandCost(id)){const badge=h('span','skill-badge sand-badge'+(sandShort(state,id)?' blood':'')+(sandFlow(state,id)?' flow':''));const mini=h('img','sand-mini');mini.src=SAND_ART;mini.alt='';badge.append(mini,h('span','',sandShort(state,id)?'체력':String(sand)));action.append(badge);}
    // Spellblade 시안: each button says which side it strikes from, so 검↔마법 switches are readable.
    if(rotates(state.talent)&&data.kind){const k=data.alternate?(state.battle.lastKind==='magic'?'blade':'magic'):data.kind;action.append(h('span','skill-badge role-badge kind-'+k,k==='magic'?'마법':'검'));}
    if(cd)action.append(h('span','skill-cooldown',cd+'턴'));
    if(data.quick)action.dataset.quick='true';
    cell.dataset.tip=id;
    let shownName=legendOf(state,id)?legendName(id,legendOf(state,id)):data.name;if(id===talentOf(state).start)shownName=comboTile(cell,action,'basic',shownName);
    // 2026-12-30 (핵심 루프 v2 4·5단계): a fused skill shows its fused name and enhancement in gold.
    {const f=fusedOf(state,id);if(f&&f.kind!=='guard'){const rank=state.build.fused[f.id]||0;shownName=f.name+(rank?' +'+rank:'');action.dataset.fused='true';action.dataset.grade='5';}}
    // 2026-12-30 (ROOT 19:17 시안 통합): a growth run marks only the two basic slots, with a corner badge on the tile.
    if(state.growth===1&&id===talentOf(state).start)action.append(h('span','ds-badge','공격'));
    cell.append(action,h('span','skill-name'+(action.classList.contains('combo-on')?' combo-name-on':''),shownName));return cell;
  };
  const guardTile=id=>{
    const cell=h('div','skill-cell'),action=button('','skill',()=>act({type:'battle',id}));
    action.dataset.skill=id;action.dataset.basic='true';action.dataset.grade=String(gradeOf(state,id));
    const stock=state.supplies.guard,cap=guardCapacity(state),unavailable=actionAvailability(state,id);
    action.disabled=busy||Boolean(unavailable);action.title=unavailable||guardOf(state).name;
    action.setAttribute('aria-label',guardOf(state).name+' · '+stock+'회 남음');
    const emblem=skillArt(guardArtId(state),icon(guardOf(state).icon,true));emblem.classList.add('skill-emblem');
    action.append(emblem,h('span','skill-badge',stock+'/'+cap));
    cell.dataset.tip=id;
    const shownName=comboTile(cell,action,'guard',guardOf(state).name);
    if(state.growth===1)action.append(h('span','ds-badge','방어'));
    cell.append(action,h('span','skill-name'+(action.classList.contains('combo-on')?' combo-name-on':''),shownName));return cell;
  };
  // Five slots: basic attack, guard, then three free slots (empty ones stay visible).
  const start=talentOf(state).start,free=knownSpells(state).filter(id=>id!==start);
  skills.append(skillTile(start),guardTile('guard'),...free.map(skillTile));
  for(let i=free.length;i<3;i++){const empty=h('div','skill-cell empty-slot');empty.setAttribute('aria-label','빈 기술 칸');skills.append(empty);}
  // Combo buttons (combos.js): they appear only while the combo is on and the moment fits.
  // Rotation 시안: the talent's ultimate sits over the skill row, a gauge until it fills.
  const ult=rotates(state.talent)&&ULTIMATE[state.talent],ready=comboActions(state).filter(id=>!SKILLS[id].ultimate);
  if(ult){const row=h('div','combo-actions ult-row'),cell=h('div','skill-cell'),filled=Math.min(ROTATION.ultMax,state.battle.ult||0),on=comboReady(state,ult);
    const b=button(on?SKILLS[ult].name:'검결 '+filled+' / '+ROTATION.ultMax,'combo-action ult-action'+(on?' ready':''),()=>act({type:'battle',id:ult}));b.dataset.skill=ult;b.disabled=busy||!on;
    b.style.setProperty('--fill',String(filled/ROTATION.ultMax));if(on)b.append(h('span','ult-cost','모래 '+ROTATION.ultSand));cell.dataset.tip=ult;cell.append(b);row.append(cell);panel.append(row);}
  if(ready.length){const row=h('div','combo-actions');for(const id of ready){const cell=h('div','skill-cell');const b=button(SKILLS[id].name,'combo-action',()=>act({type:'battle',id}));b.dataset.skill=id;b.disabled=busy;cell.dataset.tip=id;cell.append(b);row.append(cell);}panel.append(row);}
  panel.append(skills,h('p','input-note',notice||(busy&&!journeyMode?'행동 중…':'')));
}
// 2026-12-30 (엉성이님 핵심 루프 v2): the derive pick offers three basic attacks, one per path, in the
// same middle window as rewards. Each card shows what the pick fixes for the whole run: path, defence, health. Labels only.
// One word for what a defence does (labels only; the full text is on a long press).
const GUARD_ROLE={veil:'막기 · 충전',parry:'막기 · 되베기',hold:'막기 · 보호막',boneWall:'시체가 대신',smoke:'피하기',flameWard:'막기 · 화상',frostArmor:'보호막 · 냉기',runeWard:'막기 · 보호막',sidestep:'피하기 · 반격',smokeVeil:'피하기',thornArmor:'막기 · 가시',brace:'막기 · 기세',wispGuard:'막기 · 망령 반격',deviceWall:'막기 · 장치 보호막'};
function renderOpening(panel){
  // 2026-12-30 (엉성이님 06:53): the run's start picks, drawn at random: basic attack, then defence; later the derive
  // (the attack in hand beside two others). A card sets only what it names. Labels only.
  const list=startShardOffers(state),kind=(list[0]||'').split(':')[0];
  if(kind==='path')return renderPathOpening(panel,list);
  if(kind==='fate')return renderFateOpening(panel,list);
  const title={basic:'기본 공격',guardKind:'방어',derive:'기본 공격 파생'}[kind]||'기본 공격';
  const view=h('section','conclusion opening-basic');view.append(h('h2','',title),h('span','eyebrow','하나 고르기'));
  const offers=h('div','reward-options');offers.dataset.count=list.length;const pool=kind==='guardKind'?guardPool(state.talent):basicPool(state.talent),now=talentOf(state).start;
  list.forEach((id,index)=>{
    const key=id.slice(id.indexOf(':')+1),own=pool.own.includes(key);
    const choice=button('','reward-option basic-option',()=>{void sound.effect('upgrade');act({type:'startShard',index});});
    choice.dataset.reward=id;choice.dataset.kind=kind;choice.dataset.tip=kind==='guardKind'?'guardKind:'+key:key;choice.disabled=busy;
    const copy=h('span'),facts=h('span','basic-facts');
    if(kind==='guardKind'){const g=guardDef(key);copy.append(h('strong','',g.name));facts.append(h('small','basic-guard',GUARD_ROLE[key]||'막기'));
      choice.append(h('small','reward-rarity basic-path',own?TALENTS[state.talent].name:'공통'),skillArt(guardArtId(state,key),icon(g.icon),'reward-art'),copy);}
    else{const d=SKILLS[key];copy.append(h('strong','',d.name));facts.append(h('small','basic-guard',tagsOf(key).map(t=>TAGS[t].name).join(' · ')));
      if(kind==='derive')facts.append(h('small','basic-hp',key===now?'지금 공격 · 최대 Lv5':'바꾸기 · 최대 Lv5'));
      if(key==='boneCharge'&&state.talent==='necromancer'&&!(state.minions||[]).length)facts.append(h('small','basic-corpse','시체 1'));
      choice.append(h('small','reward-rarity basic-path',own?TALENTS[state.talent].name:'공통'),skillArt(key,icon(d.icon),'reward-art'),copy);}
    copy.append(facts);offers.append(choice);
  });
  view.append(offers);panel.append(view);
}
// 2026-12-30 (민건님 17:52 · 사용자 17:54): 시간의 흔적. Three traces of the time rift, each the run's omen (good and bad
// side) and two starting stats rolled for this run. The talent's own attack and defence are already in hand (the slot bar
// under it). Numbers on the card, no sentence.
// 2026-12-30 (ROOT 19:17 시안 통합): a 흔적 card is a picture, its name, its two numbers and its good and bad side as
// icon + number chips. The full wording is a long press away; the refresh sits under the cards.
// 2026-12-30 23:35 (엉성이님 "흔적도 내용이 복잡해 … 간결"): a 흔적 card is its picture, its name and at most two short
// lines: a stat trace one line (its stat), an omen its good side (green) and its bad side (red). The full wording is a long press away.
const FATE_SHORT={goldWind:['은화 2배','적 체력 +12%'],drySand:['기술 피해 +20%','모래 최대 12'],backflow:['전투마다 체력 +8%','휴식 회복 절반']};
const STAT_ICON={power:'sword',armor:'shield',crit:'spark',evade:'wind',maxHp:'heart'};
function statChip(k,n,cls='ds-chip'){const c=h('span',cls);c.append(icon(STAT_ICON[k]||'spark'),h('strong','','+'+n+(['crit','evade'].includes(k)?'%':'')));c.setAttribute('aria-label',statLine(k,n));c.title=statLine(k,n);return c;}
function renderFateOpening(panel,list){
  const view=h('section','conclusion opening-basic opening-fate ds-fate');view.append(h('h2','','시간의 흔적'));
  const offers=h('div','reward-options ds-cards');offers.dataset.count=list.length;
  list.forEach((id,index)=>{
    const key=id.slice(5),f=fateInfo(state,key);
    const choice=button('','reward-option basic-option fate-option ds-card',()=>{void sound.effect('upgrade');act({type:'startShard',index});});
    choice.dataset.reward=id;choice.dataset.kind='fate';choice.dataset.fate=key;choice.disabled=busy;
    const stat=Object.entries(f.stats).map(([k,n])=>statLine(k,n)),omen=!stat.length||state.fateSet!==2;
    const lines=state.fateSet===2?(f.bad?(FATE_SHORT[key]||[f.good,f.bad]).map((t,i)=>[t,i?'bad':'good']):[[f.good,'stat']]):[[stat.join(' · '),'stat'],...(FATE_SHORT[key]||[f.good,f.bad]).map((t,i)=>[t,i?'bad':'good'])];
    choice.dataset.tip='note';choice.dataset.tipText=f.name+'\n'+(f.bad?(stat.length&&state.fateSet!==2?stat.join(' · ')+'\n':'')+'좋은 점 · '+f.good+'\n나쁜 점 · '+f.bad:f.good);
    const art=h('span','ds-tile fate-art');const pic=document.createElement('img');pic.src=new URL('../art-runtime/'+(f.art||'ui/hourglass')+'.webp',import.meta.url).href;pic.alt='';pic.decoding='async';art.append(pic);
    const box=h('span','ds-fate-lines');for(const [t,cls] of lines)box.append(h('small','ds-fl '+cls,t));
    choice.setAttribute('aria-label',f.name+' · '+lines.map(l=>l[0]).join(' · '));void omen;
    choice.append(art,h('strong','ds-name',f.name),box);offers.append(choice);
  });
  view.append(offers);
  // 2026-12-30 (민건님 18:56): one free redraw of the 흔적 cards, the same button as a reward's refresh.
  const left=fateRefreshesLeft(state),more=h('div','reward-more ds-more');more.dataset.count='1';
  const re=button('','reward-extra reward-reroll fate-reroll',()=>{void sound.effect('tap');act({type:'rerollFate'});});re.id='reroll-fate';re.append(icon('clock'),h('strong','','새로고침'),h('small','','무료 '+left+'회'));re.disabled=busy||left<1;
  re.setAttribute('aria-label','새로고침 · 무료 '+left+'회 남음');
  more.append(re);view.append(more);panel.append(view);
}
function renderPathOpening(panel){
  // 2026-12-30 핵심 루프 v2: shown when the first basic attack reaches Lv3 (or by spring square 9).
  const view=h('section','conclusion opening-basic');view.append(h('h2','','기본 공격 파생'),h('span','eyebrow','하나 고르기'));
  const offers=h('div','reward-options');const list=startShardOffers(state);offers.dataset.count=list.length;
  list.forEach((id,index)=>{
    const key=id.slice(5),path=PATHS[state.talent]?.[key];if(!path)return;
    let preview=null;try{preview=step(state,{type:'startShard',index}).state;}catch{}
    const choice=button('','reward-option basic-option',()=>{void sound.effect('upgrade');act({type:'startShard',index});});
    choice.dataset.reward=id;choice.dataset.kind='basic';choice.dataset.path=key;choice.dataset.tip=path.start;choice.disabled=busy;
    const copy=h('span');copy.append(h('strong','',SKILLS[path.start]?.name||path.name));
    const facts=h('span','basic-facts');
    if(preview){const gain=preview.player.maxHp-state.player.maxHp;facts.append(h('small','basic-guard','방어 '+guardOf(preview).name),h('small','basic-hp','최대 체력 '+(gain>=0?'+':'−')+Math.abs(gain)));if(preview.minions?.length)facts.append(h('small','basic-corpse','시체 1'));}
    copy.append(facts);
    choice.append(h('small','reward-rarity basic-path',path.name),skillArt(path.start,icon(path.icon),'reward-art'),copy);offers.append(choice);
  });
  view.append(offers);
  panel.append(view);
}
// Synergy tags on a card: name and count before → after, the step that switches a bonus on marked.
function cardTags(state,id){
  const tags=tagsOf(id);if(!tags.length)return null;const owned=Boolean(state.build.actives[id]||state.build.passives[id]),counts=tagCounts(state),row=h('span','card-tags');
  for(const t of tags){const now=Math.floor(counts[t]||0),next=owned?now:now+1,chip=h('small','card-tag',TAGS[t].name+' '+(owned?now:now+'→'+next));if(!owned&&TAG_STEPS.includes(next))chip.dataset.on='true';row.append(chip);}
  return row;
}
// A bought card keeps the name it was sold under (an ability's own name, not an old gear name).
function soldInfo(state,id){let info=null;try{info=rewardInfo(state,id);}catch{}return info?.title?{...info,rarity:'일반'}:{...(REWARDS[id]||EQUIPMENT[id]),type:EQUIPMENT[id]?'equipment':'stat',rarity:'일반'};}
function renderConclusion(panel){
  const view=h('section','conclusion');
  if(state.scene==='reward'){if(state.growth===1)view.classList.add('ds-reward');
    const kind=state.reward.kind,shop=kind==='shop',storyReward=STORY_REWARDS.includes(kind);
    const heading={train:['수련','강화할 기술을 고른다'],passive:['표석의 문양','새길 특성을 고른다'],shard:['시간의 조각','조각 하나를 고른다'],shop:['행상','은화 '+state.player.coins]}[kind];
    view.append(h('h2','',state.growth===1&&['skill','item','legacy'].includes(kind)?(state.reward.boss?'수호자 격파':currentNode(state)?.choices?.length?'보상':'승리 보상'):state.reward.offers.some(id=>id.startsWith('path:'))?'길 고르기':heading?heading[0]:state.reward.boss?'수호자 격파':state.reward.offers.every(id=>['ember','heart','dew'].includes(id))?'성장':kind==='skill'?'기술':kind==='item'?'특성':'남겨진 힘'));if(shop)view.append(h('span','eyebrow','은화 '+state.player.coins));
    // Necromancer: the fallen enemy can rise as a corpse (up to two, never a boss) before the reward is taken.
    // Old saves only: the corpse is now one of the two reward cards ('corpse:raise').
    if(state.reward.corpse&&state.talent==='necromancer'&&!state.reward.offers.includes('corpse:raise')&&!state.reward.offers.some(id=>id.startsWith('path:'))){
      const foe=enemyStats(state,state.reward.corpse),minions=state.minions||[],raise=h('div','corpse-raise');
      const note=h('p','corpse-note');note.append(icon('skull'),h('strong','','시체 '+minions.length+' / '+corpseLimit(state)));
      raise.append(note,h('p','corpse-copy',foe.name+'의 몸이 아직 식지 않았다.'));
      if(minions.length<corpseLimit(state)){const b=button('시체로 일으키기','primary corpse-button',()=>act({type:'raise'}));b.id='raise-corpse';b.disabled=busy;raise.append(b);}
      else minions.forEach((m,i)=>{const b=button(m.name+' 보내고 일으키기 (Lv.'+m.level+' · '+m.hp+'/'+m.maxHp+')','text-button corpse-button',()=>act({type:'raise',replace:i}));b.disabled=busy;raise.append(b);});
      view.append(raise);
    }
    const offers=h('div','reward-options');offers.dataset.count=state.reward.offers.length;if(shop)offers.classList.add('shop-options');
    state.reward.offers.forEach((id,index)=>{
      const sold=shop&&state.reward.sold.includes(index),price=shop?shopPrice(id):0;
      if(!sold&&!rewardInfo(state,id))return;
      const data=sold?soldInfo(state,id):rewardInfo(state,id),needsMore=data.type==='fusion'||(data.type==='active'&&!state.build.actives[data.skill]&&knownSpells(state).length>=4),
        choice=button('','reward-option',()=>{
          void sound.effect('tap');
          // One tap takes the reward. Only a fusion (pick a form) or a full skill bar (pick what to give up) asks for one more step.
          if(shop){void sound.effect('upgrade');act({type:'take',index});return;}
          if(!needsMore){selected=index;replacement='';choice.classList.add('picked');act({type:'take',index});return;}
          if(selected!==index)replacement='';selected=index;renderActions();
        });
      choice.dataset.reward=id;choice.setAttribute('aria-pressed',String(selected===index));choice.disabled=busy||sold||(shop&&price>state.player.coins)||(shop&&Boolean(EQUIPMENT[id])&&!equipmentPool(state).includes(id));
      if(shop){choice.dataset.sold=String(sold);choice.append(h('span','shop-price'+(price>state.player.coins&&!sold?' short':''),sold?'구매함':'은화 '+price));choice.setAttribute('aria-label',data.title+(sold?' · 구매함':' · 은화 '+price));}
      choice.dataset.rarity=data.rarity;choice.dataset.kind=data.type;if(data.type==='shard')choice.dataset.shard=data.skill?'level':'battle';
      // 2026-12-10: a card is its name and one short line. A skill shows the skill's own name
      // (not its branch), and the line says what it does in numbers.
      const title=data.type==='active'&&data.family?data.family:data.title;
      const copy=h('span');copy.append(h('strong','',title));// 2026-12-11 user: ability/shard cards show only the name; the effect is on long-press.
      // 2026-12-11 user (comment): no line under any card; long-press shows it.
      choice.dataset.tip=data.skill||id;if(!data.skill)choice.dataset.tipText=data.title+'\n'+(data.brief||data.text||'');
      // A card that opens a follow-up, or one that a past pick opened, wears a small link mark.
      {const g=data.skill&&guardAfter(state,data.skill);if(g){choice.append(h('span','combo-mark guard-swap','방어 → '+g.name));choice.dataset.tipText=(choice.dataset.tipText||data.title||'')+'\n방어가 '+g.name+'(으)로 바뀜 · '+g.text;}}
      {const G=state.growth===1,gainN=G&&Number.isInteger(data.next)?Math.max(1,data.next-(data.level||0)):1,word='합성';
        // 2026-12-30 23:35 (엉성이님 "합성 되는 것도 잘 찾아봐야 해"): a trait card whose fusion partner is already owned wears the
        // partner's small picture and both levels after taking it ('합성 · 메아리 7/7 + 3/7'), so the pair is seen when picking.
        if(G&&EQUIPMENT[id]){const t=EQUIPMENT[id].passive,pr=pairsOf(state,t).filter(p=>!p.on&&(state.build.passives[p.partner]||0)>0).sort((x,y)=>(state.build.passives[y.partner]||0)-(state.build.passives[x.partner]||0))[0];
          if(pr){const after=Math.min(PAIR_LEVEL,data.next||1),mine=state.build.passives[pr.partner]||0,m=h('span','ds-pair'+(after>=PAIR_LEVEL&&mine>=PAIR_LEVEL?' ready':''));m.append(dsTile(skillIconUrl(ABILITY_ITEM_ART[pr.partner]||'gear:'+pr.partner)||skillIconUrl(pr.partner),SKILLS[pr.partner]?.icon,'ds-mini'),h('span','',pr.name));const how=h('span','ds-pairing');how.append(m,h('small','ds-pair-how',SKILLS[t].name+'·'+(SKILLS[pr.partner]?.name||'')+' Lv'+PAIR_LEVEL),h('small','ds-pair-fx',pr.short||pr.text));choice.append(how);choice.dataset.tipText=(choice.dataset.tipText||data.title||'')+'\n합성 · '+pr.name+' ('+SKILLS[t].name+' '+after+'/'+PAIR_LEVEL+' + '+(SKILLS[pr.partner]?.name||'')+' '+mine+'/'+PAIR_LEVEL+')\n'+pr.text+'\n둘 다 Lv'+PAIR_LEVEL+'이면 다음 전투 보상에 합성 카드가 나온다';}}
        const c=data.skill&&(G?SKILLS[data.skill]?.type==='passive':true)&&comboOnTake(state,data.skill,gainN);if(c){choice.classList.add('combo-ready');if(!G||!choice.querySelector('.ds-pair'))choice.append(h('span','combo-mark'+(G?' ds-ready':''),G?'합성 '+c.name:(c.slot==='action'?'새 버튼 · ':slotName(c.slot)+' → ')+c.name));choice.dataset.tipText=(choice.dataset.tipText||data.title||'')+'\n'+word+' · '+c.name+': '+c.text;}
        else if(!G){const st=data.skill&&comboStep(state,data.skill,gainN);if(st){choice.append(h('span','combo-mark combo-step',word+' · '+st.name+' '+st.have+'/'+st.need));choice.dataset.tipText=(choice.dataset.tipText||data.title||'')+'\n'+word+' · '+st.name+': '+st.text;}}}
      if(state.growth!==1&&data.skill&&!state.build.actives[data.skill]&&!state.build.passives[data.skill]){if(UNLOCKS[data.skill])choice.append(h('span','link-mark from','이어짐'));else if(opensFrom(state,data.skill).length)choice.append(h('span','link-mark','연결'));}
      const readiness=data.skill?skillReadiness(state,data.skill):null;
      // Say plainly whether this upgrades something already owned or adds something new.
      // Grades: an owned skill shows its step (고급 → 희귀); a new one its family and, if borrowed, its talent.
      const grade=data.skill&&!['passive','fusion','equipment','shard'].includes(data.type)&&data.level?'Lv'+data.level+' → Lv'+(data.next||data.level+1):'';
      const mergeGrade=data.type==='merge'?(state.reward.grades?.[id]||1):0;
      const tag=data.type==='merge'?(data.kind==='합성'?'합성':GRADE_NAMES[mergeGrade]+' 강화'):data.type==='guardForm'?'방어 자세':data.type==='path'?'길':data.type==='corpse'?'시체 · '+enemyStats(state,state.reward.corpse).name:data.sigil?'문장':data.type==='active'&&!data.level?'새 기술':data.type==='fusion'?'레전더리 합성':data.type==='shard'?(data.skill?'특성 강화':'전투 시작'):data.type==='passive'?'특성':data.type==='equipment'?'장비':grade||(data.level?'Lv.'+data.level+' → '+(data.level+1):data.type==='active'?ROLE_NAMES[skillRole(data.skill||id)]+(data.foreign?' · '+data.foreign:''):data.type==='passive'?'패시브':'');
      choice.dataset.grade=data.type==='fusion'?'5':data.level&&data.type!=='passive'?String(data.level+1):'1';
      if(data.level)choice.dataset.upgrade='true';
      if(data.skill&&isAbility(data.skill))choice.dataset.ability='true';
      // 2026-12-28 (사용자 "위에 일반~레어~레전더리"): an ability card names its grade above the item.
      const gain=data.skill&&(isAbility(data.skill)||data.grade>1)?Math.min(3,Number.isInteger(data.next)?data.next-(data.level||0):1):0;if(gain)choice.dataset.grade=String(gain);
      // 2026-12-30 (핵심 루프 v2 2단계): the card's synergy tags with what taking it makes of them ('화상 1→2').
      const tagRow=data.skill&&state.growth!==1?cardTags(state,data.skill):null;if(tagRow)copy.append(tagRow);
      // 2026-12-30 (핵심 루프 v2 4·5단계): a fusion card is gold and names what it is made of; an enhancement wears its grade.
      if(data.type==='merge'){choice.dataset.grade=data.kind==='합성'?'5':String(mergeGrade);choice.dataset.merge=data.kind==='합성'?'fuse':'enhance';copy.append(h('small','merge-from',data.brief));choice.dataset.tipText=data.title+'\n'+data.text;}
      // 2026-12-30 (민건님 17:52): a growth run's card says what it is (기본 공격 · 공통 기술 · 직업 기술 · 물품 · 공명) and
      // what it gives in numbers: an item its stats and its trait level, a skill its numbers and level.
      let top=gain?GRADE_NAMES[gain]:tag;
      // 2026-12-30 (ROOT 19:17 시안 통합): every growth card has the same parts in the same places: what it is, one square
      // picture, the name, the numbers as icon chips (an item's stats), then the level it moves.
      if(state.growth===1){choice.classList.add('ds-card');const cat=growthCategory(state,id,data);if(cat){top=cat;choice.dataset.cat=cat;}
        if(EQUIPMENT[id]){copy.querySelector('strong').textContent=EQUIPMENT[id].title;
          // 2026-12-31: the chips are what the item really adds, its trait's levels included; a stat fed by both says its two parts.
          const passive=EQUIPMENT[id].passive,gain=sold?{total:{}}:itemGain(state,id),box=h('span','ds-stats ds-row');for(const [k,n] of Object.entries(gain.total))box.append(statChip(k,n));
          if(box.childElementCount)copy.append(box);else copy.append(h('small','ds-parts',passiveBrief(passive,sold?state.build.passives[passive]||1:data.next)));
          const both=Object.keys(gain.total).find(k=>gain.item[k]&&gain.trait[k]);if(both)copy.append(h('small','ds-parts','기본 '+gain.item[both]+'+특성 '+gain.trait[both]));
          copy.append(h('small','ds-lv',SKILLS[EQUIPMENT[id].passive].name+' Lv'+(sold?data.level||state.build.passives[EQUIPMENT[id].passive]||1:(data.level||0)+'→'+data.next)));}
        else{const lines=growthLines(state,id,data);if(lines.length){const box=h('span','card-lines');for(const l of lines)for(const part of l.split(' · '))box.append(h('small','card-line',part));copy.append(box);}}}
      const art=state.growth===1?skillArt(rewardArtId(id,data),icon(data.icon),'reward-art ds-tile'):gain&&isAbility(data.skill)?abilityEmblem(data.skill,'reward-art',gain):skillArt(rewardArtId(id,data),icon(data.icon),'reward-art');
      choice.append(h('small','reward-rarity',top),art,copy);{const pr=choice.querySelector(':scope > .ds-pairing');if(pr)choice.append(pr);}offers.append(choice);
    });
    // 2026-12-28 ("A 양피지" 정리): when every card carries the same tag (장비 · 장비 · 장비), the tag says nothing; drop it.
    {const tags=[...offers.querySelectorAll('.reward-rarity')];if(state.growth!==1&&tags.length>1&&new Set(tags.map(t=>t.textContent)).size===1&&['장비','능력','특성','새 기술'].includes(tags[0].textContent))for(const t of tags)t.remove();}
    view.append(offers);
    const candidate=selected===null?null:rewardInfo(state,state.reward.offers[selected]);
    if(candidate?.type==='fusion'){
      // Fusion: pick one of the two legendary forms before confirming.
      const forms=h('div','legend-forms');forms.setAttribute('role','radiogroup');forms.setAttribute('aria-label','레전더리 형태');
      candidate.options.forEach((option,i)=>{const pick=button('','legend-form',()=>{replacement=String(i);void sound.effect('tap');renderActions();});pick.setAttribute('aria-pressed',String(replacement===String(i)));pick.disabled=busy;pick.append(h('strong','',legendName(candidate.skill,option.key)),h('small','',option.text));forms.append(pick);});
      view.append(forms);
    }
    const needsSlot=candidate?.type==='active'&&!state.build.actives[candidate.skill]&&knownSpells(state).length>=4;
    if(needsSlot){
      const list=h('div','replace-list');list.id='replace-skill';list.setAttribute('role','radiogroup');list.setAttribute('aria-label','바꿀 기술');list.append(h('p','replace-note','내려놓을 기술 선택'));
      for(const id of knownSpells(state).filter(id=>id!==talentOf(state).start)){const b=button('','replace-option',()=>{replacement=id;void sound.effect('tap');renderActions();});b.setAttribute('aria-pressed',String(replacement===id));b.disabled=busy;b.append(skillArt(id,icon(SKILLS[id].icon||'spark'),'slot-art'),h('span','',SKILLS[id].name));list.append(b);}
      view.append(list);
    }
    const fusing=candidate?.type==='fusion';
    const confirm=button(fusing?'합성':'기술 바꾸고 선택','primary',()=>act(fusing?{type:'take',index:selected,legend:Number(replacement)}:{type:'take',index:selected,replace:replacement||undefined}));confirm.id='confirm-reward';confirm.disabled=busy||selected===null||(needsSlot&&!replacement)||(fusing&&replacement==='');if(fusing||needsSlot)view.append(confirm);
    // Refresh: free in the first act; afterwards it costs gems (an active monthly pass covers it).
    // The gem cost is decided and deducted by the server ledger.
    const more=h('div','reward-more'),mode=refreshMode(state,profile),free=mode!=='gems';
    const extra=(symbol,title,sub,cls,onTap)=>{const b=button('','reward-extra '+cls,onTap);b.append(icon(symbol),h('strong','',title),h('small','',sub));b.disabled=busy;return b;};
    const freeLeft=Math.max(0,state.reward.rerolls??0);
    const reroll=extra('clock','새로고침',mode==='pass'?'여행권 · 무료':free?'무료 '+freeLeft+'회':'보석 '+GEM_COSTS.refresh,free?'reward-reroll':'reward-reroll gem-refresh',()=>requestReroll());reroll.id='reroll-reward';
    if(!free){reroll.title='보석 새로고침 · 가진 기술 강화 더 자주, 최소 하나';reroll.setAttribute('aria-label','보석 '+GEM_COSTS.refresh+'개로 새로고침, 보유 '+profile.gems+'개. 가진 기술 강화 더 자주, 최소 하나');}
    // No stat pick here: growth comes from levels, rewards are about rules.
    // Skipping the pick gives maximum health instead.
    const pass=extra('heart',state.growth===1?'건너뛰기':'포기','최대 체력 +20','reward-pass',()=>act({type:'restReward'}));pass.id='pass-reward';
    more.append(reroll,pass);more.dataset.count='2';
    if(shop){const leave=button('행상과 헤어진다','primary shop-leave',()=>{void sound.effect('tap');act({type:'leave'});});leave.id='leave-shop';leave.disabled=busy;view.append(leave);}
    else if(!storyReward&&!state.reward.offers.some(id=>id.startsWith('path:'))){view.append(more);
      // 2026-12-31 (민건님 04:17): the odds of the next refresh sit right under its button; a tap lists every card.
      if(state.growth===1){const g=gradeOdds(Math.min(10,(state.reward.refreshes||0)+1)+(state.reward.elite?1:0)),pct=v=>Math.round(v*100)+'%',b=button('','refresh-odds',()=>showRefreshOdds(!free));b.id='refresh-odds';b.disabled=busy;
        b.append(h('span','','새로고침 확률'));for(const [key,name] of GRADE_KEYS){const s=h('span','odds-grade',name+' '+pct(g[key]));s.dataset.g=key;b.append(s);}b.append(icon('eye'));view.append(b);}}
  }else if(state.scene==='death'){
    view.append(h('span','eyebrow','성장 초기화'),h('h2','','다시, 첫 번째 봄'),h('p','','마법과 능력, 선택의 흔적이 사라졌다.'));
    const retry=button('수호자 전투 재시험','primary',restart);retry.id='retry';view.append(retry);
  }else{
    view.append(h('span','eyebrow','봄의 마법서 획득'),h('h2','','숲이 길을 열었다'),h('p','','수호자 전투 시험 완료'));
    const retry=button('한 번 더','primary',restart);retry.id='retry';view.append(retry);
  }
  if(notice)view.append(h('p','notice',notice));panel.append(view);
}
// "My build": the paths this talent can finish, each as a few pips. Gold when complete.
function buildStrip(run){
  const box=h('div','build-strip');box.setAttribute('aria-label','나의 빌드');
  const list=h('div','build-list');
  for(const b of buildOverview(run).filter(b=>b.started)){
    const chip=h('span','build-chip');chip.dataset.state=b.done?'done':b.started?'going':'idle';
    const pips=h('span','pips');for(let i=0;i<b.total;i++){const pip=h('i','pip');if(i<b.have)pip.className='pip on';pips.append(pip);}
    chip.append(h('strong','',b.synergy.name),pips);chip.title=b.synergy.path+' · '+b.synergy.effect;
    chip.setAttribute('aria-label',b.synergy.name+' 빌드 '+b.have+' / '+b.total+(b.done?' 완성':'')+' · '+b.synergy.effect);list.append(chip);
  }
  box.append(list);
  // One short line: the next piece of the build that is furthest along.
  const going=buildOverview(run).filter(b=>b.started&&!b.done).sort((a,b)=>b.have-a.have)[0];
  return box;
}
// Bottom slot panel: what the hero carries now. Five skill slots (basic attack, guard, three free),
// then the passives as small tiles. Empty slots stay visible so the player sees room to grow.
// Cards say what a thing does in a few numbers, not why or how to use it; the player learns that by playing.
function cardLine(data){
  const text=String(data.text||''),hit=text.match(/기본 피해 (\d+(?: × \d+)?)/),heal=text.match(/회복 (\d+)/),cd=data.cooldown?'대기 '+data.cooldown+'턴':'';
  if(data.type==='active')return [hit?'피해 '+hit[1].replace(' × ','×'):heal?'회복 '+heal[1]:terseCopy(data.brief??data.text).split(' · ')[0],cd].filter(Boolean).join(' · ');
  return terseCopy(data.brief??data.text);
}
// 검기·룬·기세 are one counter: a skill's text calls it what this run's hero calls it.
function stackCopy(text){const n=state?.talent==='spellblade'&&stackName(state);return n?String(text).replace(/(검기|룬|기세)(?= 하나당|[를을] 모두)/g,n).replace('검기을','검기를').replace('룬를','룬을').replace('기세을','기세를'):String(text);}
function terseCopy(text){
  if(!text)return '';
  const parts=String(text).split(' · ').filter(part=>/[0-9%]/.test(part)&&!/계절당|대기|횟수|무제한|Lv\./.test(part));
  return parts.slice(0,2).join(' · ');
}
// 2026-12-29 시안 v3 (user: 정보에서 능력 사진있는게 더좋아 근데 늘어나면 어칼건데, 은화는 왜, 좀 이쁘게):
// a hero banner on the season's painting, four battle numbers (silver moved next to the name: it is
// pedlar money, not a stat), then 기술 and 능력 as 52px tiles. 능력 shows two rows of five; more
// folds into a '+N' tile that opens the rest. One type scale: section 12 · name 11.5 · body 14 · value 16.
// 2026-12-30 (ROOT 19:17 시안 통합): a growth run's 정보 in the shared design: a compact header with two readable bars,
// the four numbers in one row, the five skill squares as in battle, then each trait as a row with its effect now, the
// next level and its fusion partner; tapping a row opens Lv1~7. Records and ranking are small links at the end.
function dsTile(src,fallback,cls=''){const t=h('span','ds-tile '+cls);if(src){const img=document.createElement('img');img.src=src;img.alt='';img.decoding='async';t.append(img);}else t.append(icon(fallback||'spark'));return t;}
function plainInfoGrowth(c){
  const run=state,p=run.player;c.classList.add('pi','ds-info');
  const who=h('div','ds-who');const face=h('img','ds-face');face.src=B_MANIFEST[heroKey(run.talent)]||'';face.alt='';face.decoding='async';
  const meta=h('div','ds-meta'),line=h('div','ds-line');line.append(h('strong','',TALENTS[run.talent].name),h('span','ds-lvl','Lv.'+p.level));
  if(!OMENS[run.omen]&&run.fate){const f=fateInfo(run,run.fate),tag=h('span','ds-chip ds-omen','흔적 · '+f.name);tag.dataset.tip='note';tag.dataset.tipText=f.name+'\n'+f.good;line.append(tag);}
  const o=OMENS[run.omen];if(o){const tag=h('span','ds-chip ds-omen','흔적 · '+o.name);tag.dataset.tip='note';tag.dataset.tipText=o.name+'\n좋은 점 · '+o.good+'\n나쁜 점 · '+o.bad;line.append(tag);}
  const sand=run.supplies?.sand??sandMax(run),bars=h('div','ds-bars');
  const bar=(cls,label,v,max)=>{const b=h('div','ds-bar '+cls);b.setAttribute('role','meter');b.setAttribute('aria-label',label+' '+v+' / '+max);const top=h('div','ds-bar-top');top.append(h('span','',label),h('strong','',v+' / '+max));const track=h('div','ds-track'),fill=h('i');fill.style.width=Math.round(100*v/Math.max(1,max))+'%';track.append(fill);b.append(top,track);return b;};
  bars.append(bar('hp','체력',p.hp,p.maxHp),bar('sand','모래',sand,sandMax(run)));meta.append(line,bars);who.append(face,meta);c.append(who);
  const precision=5*(run.build.passives.precision||0),dodge=4*(run.build.passives.evasion||0);
  const stats=h('div','pi-stats ds-stat4');for(const [label,value,sym] of [['공격',attackOf(run),'sword'],['방어',defenseOf(run),'shield'],['치명',(p.crit+precision)+'%','spark'],['회피',(p.evade+dodge)+'%','wind']]){const cell=h('div','pi-stat');cell.dataset.stat=sym;cell.setAttribute('aria-label',label+' '+value);cell.append(icon(sym),h('strong','',String(value)),h('span','',label));stats.append(cell);}c.append(stats);
  const sec=(title,count)=>{const t=h('p','ds-sec');t.append(h('span','',title));if(count)t.append(h('span','',count));return t;};
  const primary=primarySkill(run),order=[primary,'guard',...Object.keys(run.build.actives).filter(id=>id!==primary)].filter(id=>SKILLS[id]).slice(0,5);
  const slots=h('div','ds-slots');
  for(let i=0;i<5;i++){const id=order[i],cell=h('div','ds-slot');
    if(id){const lv=Math.max(1,skillLevel(run,id)||1),t=dsTile(skillIconUrl(id==='guard'?guardArtId(run):id),SKILLS[id].icon);if(id===primary)t.append(h('span','ds-badge','공격'));if(id==='guard')t.append(h('span','ds-badge','방어'));t.append(h('span','ds-lv-n',String(lv)));
      const name=id==='guard'?guardOf(run).name:SKILLS[id].name;cell.dataset.tip=id;cell.setAttribute('aria-label',slotRole(run,id)+' · '+name+' Lv'+lv);cell.append(t,h('small','ds-slot-name',name));}
    else{cell.append(h('span','ds-tile empty'));cell.setAttribute('aria-label','빈 칸');}
    slots.append(cell);}
  c.append(sec('기술',order.length+'/5'),slots);
  // 2026-12-30 23:35 (엉성이님 "쓸데없는 텍스트 … 합성 되는 것도 잘 찾아봐야 해"): a trait row is its picture, name, effect now
  // and Lv/7; the next levels open on a tap. The pairs that can fuse sit together under 합성: both pictures, both levels and
  // what they make, so nothing has to be looked up.
  const traits=Object.entries(run.build.passives).sort((x,y)=>y[1]-x[1]);
  const traitArt=(id,cls)=>dsTile(skillIconUrl(ABILITY_ITEM_ART[id]||'gear:'+id)||skillIconUrl(id),SKILLS[id]?.icon,cls);
  const list=h('div','ds-traits');
  for(const [id,lv] of traits){
    const row=button('','ds-tr',()=>{const open=row.classList.toggle('open');row.setAttribute('aria-expanded',String(open));});row.dataset.trait=id;row.setAttribute('aria-expanded','false');
    const body=h('span','ds-tr-body'),head=h('span','ds-tr-head');head.append(h('strong','',SKILLS[id].name),h('span','ds-eff',passiveBrief(id,lv)));
    const pips=h('span','ds-pips');for(let n=1;n<=PAIR_LEVEL;n++)pips.append(h('i',n<=lv?'f':''));
    body.append(head,pips);
    const table=h('span','ds-lvtab');for(let n=1;n<=PAIR_LEVEL;n++){const r=h('span','ds-lvrow'+(n===lv?' now':''));r.append(h('b','','Lv'+n),h('span','',passiveBrief(id,n)));table.append(r);}
    body.append(table);
    row.setAttribute('aria-label',SKILLS[id].name+' Lv'+lv+'/'+PAIR_LEVEL+' · '+passiveBrief(id,lv));
    row.append(traitArt(id,'ds-trait-art'),body,h('span','ds-lvn',lv+'/'+PAIR_LEVEL));list.append(row);}
  if(traits.length)c.append(sec('특성',String(traits.length)),list);
  const pairs=combosOf(run.talent).map(cb=>({...cb,on:comboOn(run,cb.id),la:run.build.passives[cb.a]||0,lb:run.build.passives[cb.b]||0})).filter(p=>p.on||p.la||p.lb)
    .sort((x,y)=>Number(y.on)-Number(x.on)||(Math.min(y.la,y.lb)+Math.max(y.la,y.lb)/10)-(Math.min(x.la,x.lb)+Math.max(x.la,x.lb)/10));
  if(pairs.length){const box=h('div','ds-pairs');
    for(const p of pairs){const ready=!p.on&&p.la>=PAIR_LEVEL&&p.lb>=PAIR_LEVEL,row=h('div','ds-pr'+(p.on?' on':ready?' ready':''));
      const side=(id,l)=>{const w=h('span','ds-pr-side');const t=traitArt(id,'ds-mini');w.append(t,h('b','',p.on?'':l+'/'+PAIR_LEVEL));w.setAttribute('aria-label',(SKILLS[id]?.name||id)+' Lv'+l);return w;};
      row.append(side(p.a,p.la),h('span','ds-pr-plus','+'),side(p.b,p.lb),h('span','ds-pr-eq','→'),h('strong','ds-pr-name',p.name),h('small','ds-pr-state',p.on?'켜짐':ready?'다음 보상':''));
      row.dataset.tip='note';row.dataset.tipText=p.name+'\n'+p.text+'\n'+(SKILLS[p.a]?.name||'')+' + '+(SKILLS[p.b]?.name||'')+(p.on?'':' · 둘 다 Lv'+PAIR_LEVEL);
      row.setAttribute('aria-label',p.name+' · '+(p.on?'켜짐':(SKILLS[p.a]?.name||'')+' '+p.la+'/'+PAIR_LEVEL+' + '+(SKILLS[p.b]?.name||'')+' '+p.lb+'/'+PAIR_LEVEL));box.append(row);}
    c.append(sec('합성','둘 다 Lv'+PAIR_LEVEL),box);}
  const links=h('div','pi-links ds-links');const log=button('','pi-link',()=>showHistory());log.id='info-log';log.append(icon('book'),h('span','','전투 기록'));const rank=button('','pi-link',()=>showRanking());rank.id='info-rank';rank.append(icon('check'),h('span','','랭킹 · 업적'));links.append(log,rank);c.append(links);
}
function plainInfo(c){
  if(state.growth===1)return plainInfoGrowth(c);
  const run=state,p=run.player;c.classList.add('pi');
  const hero=h('div','pi-hero');const bg=B_MANIFEST[backgroundKey(Math.min(run.stage||0,7),'event')];if(bg)hero.style.setProperty('--pi-bg','url("'+bg+'")');
  const face=h('img','pi-face');face.src=B_MANIFEST[heroKey(run.talent)]||'';face.alt='';face.decoding='async';
  const side=h('div','pi-side');const top=h('div','pi-line');top.append(h('span','pi-class',TALENTS[run.talent].name),h('span','pi-level','Lv.'+p.level));
  const tags=h('div','pi-tags');const coin=h('span','pi-coin');coin.append(icon('coin'),h('span','',String(p.coins)));coin.dataset.tip='note';coin.dataset.tipText='은화 '+p.coins+'\n행상에서 쓰는 돈';tags.append(coin);
  const o=OMENS[run.omen];if(o){const omen=h('span','pi-omen',(run.growth===1&&run.fate?'흔적 · ':'')+o.name);omen.dataset.tip='note';omen.dataset.tipText=o.name+'\n'+o.good+' · '+o.bad;tags.append(omen);}
  const bar=(cls,v,max,label)=>{const b=h('div','pi-bar '+cls),f=h('span','pi-fill');f.style.width=Math.round(100*v/Math.max(1,max))+'%';b.append(f,h('span','pi-bar-text',label+' '+v+' / '+max));return b;};
  const sand=run.supplies?.sand??sandMax(run);side.append(top,tags,bar('hp',p.hp,p.maxHp,'체력'),bar('sand',sand,sandMax(run),'모래'));hero.append(face,side);c.append(hero);
  const precision=5*(run.build.passives.precision||0),dodge=4*(run.build.passives.evasion||0);
  const stats=h('div','pi-stats');for(const [label,value,sym] of [['공격',attackOf(run),'sword'],['방어',defenseOf(run),'shield'],['치명',(p.crit+precision)+'%','spark'],['회피',(p.evade+dodge)+'%','wind']]){const cell=h('div','pi-stat');cell.dataset.stat=sym;cell.append(icon(sym),h('strong','',String(value)),h('span','',label));stats.append(cell);}c.append(stats);
  const section=title=>{const t=h('p','pi-section');t.append(h('span','',title));return t;};
  const grid=(title,tiles,fold=0)=>{if(!tiles.length)return null;const g=h('div','pi-grid');for(const t of tiles)g.append(t);c.append(section(title),g);if(fold)foldGrid(g,fold);return g;};
  const tile=(art,name,badge,tipText,tip,cls='',tone='',role='')=>{const t=h('div','pi-tile '+cls);if(tone)t.style.setProperty('--tone',tone);const pic=h('span','pi-pic');pic.append(art);if(badge)pic.append(h('span','pi-badge',badge));if(role)t.append(h('small','pi-role',role));t.append(pic,h('span','pi-name',name));if(tip)t.dataset.tip=tip;else{t.dataset.tip='note';t.dataset.tipText=tipText;}return t;};
  const G=run.growth===1;
  const primary=primarySkill(run),order=[primary,'guard',...Object.keys(run.build.actives).filter(id=>id!==primary)];
  grid('기술',order.filter(id=>SKILLS[id]).slice(0,5).map(id=>{const gr=(()=>{try{return gradeOf(run,id);}catch{return 1;}})();const t=tile(skillArt(id==='guard'?guardArtId(run):id,icon(SKILLS[id].icon||'spark'),'pi-art'),id==='guard'?guardOf(run).name:SKILLS[id].name,'Lv'+(run.basicPick===1?Math.max(1,skillLevel(run,id)):gr),'',id,id===primary?'basic':'','',G?slotRole(run,id):'');t.dataset.grade=String(gr);return t;}));
  const st=stanceOf(run);const medal=sym=>{const m=h('span','ability-medal pi-medal');m.append(icon(sym));return m;};
  const abilities=[
    ...(st?[tile(medal(st.icon||'shield'),st.name,'자세',st.name+'\n'+st.text,'','stance')]:[]),
    ...Object.entries(run.build.passives).sort((x,y)=>(SKILLS[y[0]].core?1:0)-(SKILLS[x[0]].core?1:0)||y[1]-x[1]).map(([id,level])=>G?(()=>{const t=tile(abilityEmblem(id,'pi-item'),SKILLS[id].name,'Lv'+level+'/'+PAIR_LEVEL,traitDetail(run,id),'',SKILLS[id].core?'core':'',ABILITY_TONE[id]||'');t.dataset.tipRows='true';return t;})():tile(abilityEmblem(id,'pi-item'),SKILLS[id].name,'Lv'+level,'',id,SKILLS[id].core?'core':'',ABILITY_TONE[id]||'')),
    ...combosOfRun(run).map(cb=>tile(medal('spark'),cb.name,G?'합성':'조합',cb.name+'\n'+cb.text,'','combo'))];
  grid('특성',abilities,10);
  // 2026-12-30 (핵심 루프 v2 2단계): synergy tags as chips ('화상 2/4'); a bonus that is on is marked, long-press shows it.
  const tagList=tagChips(run);if(tagList.length){const row=h('div','pi-shards pi-tags');row.append(...tagList.map(t=>{const c=h('span','pi-chip tag-chip',t.label);if(t.tier)c.dataset.on=String(t.tier);c.dataset.tip='note';c.dataset.tipText=TAGS[t.tag].name+'\n2개 · '+TAGS[t.tag].one+'\n4개 · '+TAGS[t.tag].two;return c;}));c.append(section('시너지'),row);}
  // 2026-12-30 (핵심 루프 v2 4·5단계): fused items with their enhancement.
  {const fused=Object.entries(run.build.fused||{}).filter(([rid])=>RECIPES[rid]&&RECIPES[rid].kind!=='pair');if(fused.length){const row=h('div','pi-shards pi-fused');row.append(...fused.map(([rid,rank])=>{const r=RECIPES[rid],c=h('span','pi-chip fused-chip',r.name+(rank?' +'+rank:''));c.dataset.grade=String(rank>=3?3:rank>=1?2:5);c.dataset.tip='note';c.dataset.tipText=r.name+(rank?' +'+rank:'')+'\n'+r.text+(rank?'\n위력 +'+(10*rank)+'%'+(rank>=3?', 효과 2배':''):'');return c;}));c.append(section('합성'),row);}}
  const shards=(run.shards||[]).filter(key=>BATTLE_SHARDS[key]);
  if(shards.length){const row=h('div','pi-shards');row.append(...shards.map(key=>{const s=h('span','pi-chip',BATTLE_SHARDS[key].title);s.dataset.tip='note';s.dataset.tipText=BATTLE_SHARDS[key].title+'\n'+BATTLE_SHARDS[key].text;return s;}));c.append(section('시간의 조각'),row);}
  const links=h('div','pi-links');const log=button('','pi-link',()=>showHistory());log.id='info-log';log.append(icon('book'),h('span','','전투 기록'));const rank=button('','pi-link',()=>showRanking());rank.id='info-rank';rank.append(icon('check'),h('span','','랭킹 · 업적'));links.append(log,rank);c.append(links);
}
// 2026-12-30 (민건님 17:52: 특성 터치 시 효과·1~7Lv·연계 특성 둘 다 Lv.7이면 융합). Long text for a trait tile.
function traitDetail(run,id){
  const lv=run.build.passives[id]||0,rows=[SKILLS[id].name+' Lv'+lv+'/'+PAIR_LEVEL];
  for(let n=1;n<=PAIR_LEVEL;n++)rows.push((n===lv?'▶ ':'')+'Lv'+n+' '+passiveBrief(id,n));
  const pairs=pairsOf(run,id);
  for(const p of pairs){const other=SKILLS[p.partner]?.name||p.partner,ol=run.build.passives[p.partner]||0;rows.push('합성 · '+p.name+(p.on?' · 켜짐':' · '+other+' '+ol+'/'+PAIR_LEVEL),p.text);}
  if(pairs.some(p=>!p.on))rows.push('둘 다 Lv'+PAIR_LEVEL+' → 다음 보상에 합성 카드');
  return rows.join('\n');
}
if(new URL(location.href).searchParams.has('debug'))window.__tcwFold=(...a)=>foldGrid(...a);
// More than `limit` tiles: the last visible tile becomes '+N', which opens the rest in place.
function foldGrid(g,limit){
  const tiles=[...g.children].filter(t=>!t.classList.contains('pi-more'));g.querySelector('.pi-more')?.remove();tiles.forEach(t=>t.hidden=false);
  if(tiles.length<=limit)return;const keep=limit-1;tiles.slice(keep).forEach(t=>t.hidden=true);
  const more=button('','pi-tile pi-more',()=>{tiles.forEach(t=>t.hidden=false);more.remove();});const pic=h('span','pi-pic pi-plus');pic.append(h('strong','','+'+(tiles.length-keep)));more.append(pic,h('span','pi-name','더 보기'));more.setAttribute('aria-label','능력 '+(tiles.length-keep)+'개 더 보기');g.append(more);
}
const combosOfRun=run=>Object.entries(COMBOS).filter(([id,cb])=>cb.talent===run.talent&&comboOn(run,id)).map(([id,cb])=>({id,...cb}));
// 2026-12-30 (민건님 17:52: 기본 공격·방어라고 명시, 서브 스킬은 공통·직업 전용 구분).
function slotRole(run,id){if(id===talentOf(run).start)return '기본 공격';if(id==='guard')return '기본 방어';const t=SKILLS[id]?.talent;return t==='common'?'공통':'직업';}
function growthCategory(run,id,data){
  if(data.type==='merge')return '합성';
  if(EQUIPMENT[id])return '물품';
  if(data.type==='shard')return '특성';
  if(data.type==='stat')return '성장';
  if(data.type==='corpse')return '시체';
  const k=data.skill;if(!k||!SKILLS[k])return '';
  if(k===talentOf(run).start)return '기본 공격';if(k==='guard')return '기본 방어';
  if(SKILLS[k].type==='passive')return '특성';
  return SKILLS[k].talent==='common'?'공통 기술':'직업 기술';
}
// 2026-12-31 (민건님 01:51: 짧게+상세보기): what makes a skill different from the next one, in one word and at most one
// number, so a build can be planned from the cards. The full sentence is a long press away.
function skillBit(id){
  const d=SKILLS[id]||{},hits=d.perHit?d.hits||1:1,stack=state?.talent==='spellblade'?stackName(state)||'기세':'기세',bits=[
    d.burn&&'화상 +'+d.burn,d.spread&&'화상 이어 붙임',d.ignite&&'화상 터뜨림',d.arcaneSpend&&'충전 모두 소모',d.arcane&&'충전 +'+d.arcane*hits,d.arcaneShield&&'충전만큼 보호막',
    d.shatter&&'냉기 모두 소모',d.chillFeed&&'냉기만큼 강해짐',d.chillGain&&'냉기 +'+d.chillGain*hits,d.stackSpend&&stack+' 모두 소모',d.stackDamage&&stack+'만큼 강해짐',d.stackShield&&stack+'만큼 보호막',
    d.counter&&'반격 '+d.counter,d.curse&&'저주 +'+d.curse,d.curseFeed&&'저주만큼 강해짐',d.toxinBurst&&'독 터뜨림',d.toxin&&'독 +'+d.toxin,d.summonSpend&&'망령 모두 소모',d.summonDamage&&'망령만큼 공격',d.summon&&'망령 +'+d.summon,
    d.commandDevices&&'장치 공격',d.device&&'장치 +'+d.device,d.charge&&'충전 +'+d.charge,d.chargeDamage&&'충전만큼 강해짐',d.thornDamage&&'가시 모두 소모',d.thornGain&&'가시 +'+d.thornGain,d.shieldSpend&&'보호막 모두 소모',d.shield&&'보호막 '+d.shield,d.stack&&stack+' +'+d.stack];
  return bits.find(b=>b&&!String(b).startsWith('보호막 '))||'';
}
// A skill's own numbers at a level, as the fight works them out (skillPreview).
function skillNumbers(run,id,level){
  const {hits,heal,shield}=skillPreview(run,id,level),same=hits.every(n=>n===hits[0]),total=hits.reduce((a,b)=>a+b,0);
  return [total&&'피해 '+(same?hits[0]+(hits.length>1?'×'+hits.length:''):total),heal&&'회복 '+heal,shield&&'보호막 '+shield,(total||heal||shield)&&id!==talentOf(run).start&&sandCost(id)&&'모래 '+sandCost(id)].filter(Boolean).slice(0,2).join(' · ');
}
function growthLines(run,id,data){
  if(data.type==='merge')return data.pair?[data.short||data.text]:[];
  if(EQUIPMENT[id]){const out=Object.entries(itemStats(EQUIPMENT[id])).map(([k,n])=>statLine(k,n));out.push(SKILLS[EQUIPMENT[id].passive].name+' Lv'+(data.level||0)+'→'+data.next);return out;}
  if(data.type==='stat'||data.type==='shard'||data.type==='corpse')return [data.brief||data.text||''].filter(Boolean);
  if(data.skill&&SKILLS[data.skill]?.type==='active'){const lv=run.build.actives[data.skill]||0;return [skillNumbers(run,data.skill,data.next)||terseCopy(data.brief||data.text||'').replace('기본 피해','피해').split(' · ').filter(part=>part.length<=12).join(' · '),skillBit(data.skill),lv?'Lv'+lv+'→'+data.next:''].filter(Boolean);}
  // A trait or the basic guard says its short effect and the level it moves too, never its name alone.
  if(data.skill&&Number.isInteger(data.next)){const brief=terseCopy(data.brief||'');return [brief.length<=12?brief:'','Lv'+(data.level||0)+'→'+data.next].filter(Boolean);}
  return [];
}
function slotBar(run,docked=false){
  const box=h('div','slot-bar'+(docked?' slot-dock':''));
  const tile=(id,kind)=>{
    const t=h('span','slot'+(id?'':' empty'));if(id)t.dataset.tip=id;
    if(id){t.append(skillArt(id==='guard'?guardArtId(state):id,icon(SKILLS[id].icon||'spark'),'slot-art'));
      const tag=kind==='passive'?'Lv'+(run.build.passives[id]||1):(()=>{try{return gradeName(run,id);}catch{return '';}})();
      t.dataset.grade=kind==='passive'?'':String((()=>{try{return gradeOf(run,id);}catch{return 1;}})());t.title=SKILLS[id].name+(tag?' · '+tag:'');t.setAttribute('aria-label',SKILLS[id].name+(tag?' '+tag:''));
    }else t.setAttribute('aria-label','빈 칸');
    return t;
  };
  const primary=primarySkill(run),free=Object.keys(run.build.actives).filter(id=>id!==primary);
  const skills=h('div','slot-row slot-skills');skills.setAttribute('aria-label','기술 칸');
  const order=[primary,run.build.basics?.guard?'guard':'guard',...free];
  // Each slot is the icon alone; its grade is the frame colour, with the grade name under it.
  for(let i=0;i<5;i++){const id=order[i]&&SKILLS[order[i]]?order[i]:null,cell=h('div','slot-cell');
    // 2026-12-30 (ROOT 19:17 시안 통합): a growth run's dock shows the same squares as the fight: 공격·방어 badges, the name, empty squares bare.
    if(run.growth===1){const t=tile(id,'active');if(id===primary)t.append(h('span','ds-badge','공격'));if(id==='guard')t.append(h('span','ds-badge','방어'));cell.append(t);if(id)cell.append(h('small','slot-name',id==='guard'?guardOf(run).name:SKILLS[id].name));skills.append(cell);continue;}
    cell.append(tile(id,'active'),h('small','slot-caption',id?(()=>{try{return gradeName(run,id);}catch{return '';}})():''));skills.append(cell);}
  if(docked){box.append(skills);return box;}
  box.append(h('span','slot-title','내 칸'),skills);return box;
}
function announceBuilds(before,after){
  const had=new Set(activeSynergies(before).map(s=>s.id));
  for(const s of activeSynergies(after))if(!had.has(s.id)){
    const banner=h('div','build-banner');banner.setAttribute('role','status');
    banner.append(h('small','','빌드 완성'),h('strong','',s.name),h('span','',s.effect));document.body.append(banner);
    void sound.effect('upgrade');setTimeout(()=>banner.remove(),3200);
  }
}
// No journey screen scrolls or drags. If the content under the painting would spill on a short
// phone, the painting gets lower by exactly that much (never below 110px).
function fitFrame(){
  // 2026-12-14 user ("화면 규격 왔다갔다"): the painting keeps one height on every screen; long text
  // scrolls inside its own box instead of shrinking the picture.
  if(!journeyMode)return;document.body.style.removeProperty('--frame');
  // 2026-12-29 (user: 텍스트는 짤려있고): on a short phone the enemy's move card pushed the battle
  // box past the bottom and its first line slid under the painting. The painting keeps its height;
  // the box drops the answer line, then the move to one line; if it still spills, the painting gives way.
  const box=document.querySelector('.commands');delete document.body.dataset.tight;
  // 2026-12-31: a short phone with three choices left one line of story. The painting gives way until five lines show.
  {const prose=box?.querySelector('.story-prose-box');if(prose){const lack=Math.min(prose.scrollHeight,118)-prose.clientHeight;if(lack>1){const f=$('#battle-painting').getBoundingClientRect().height;document.body.style.setProperty('--frame',Math.max(130,Math.floor(f-lack))+'px','important');}}}
  if(!box||document.body.dataset.scene!=='battle')return;
  // The box pins the hero row to its bottom, so a too-tall box spills upward under the painting, where
  // scrollHeight does not see it: compare the top of the first child with the top of the box too.
  const spill=()=>{const top=box.getBoundingClientRect().top,kids=[...box.children].filter(el=>el.offsetParent!==null&&getComputedStyle(el).position!=='fixed'),first=Math.min(top,...kids.map(el=>el.getBoundingClientRect().top));return Math.max(box.scrollHeight-box.clientHeight,top-first);};
  for(const level of ['1','2']){if(spill()<=1)break;document.body.dataset.tight=level;}
  // Last resort on a short phone: the painting gives up just the missing pixels (never below 170px).
  {const over=spill();if(over>1){const f=$('#battle-painting').getBoundingClientRect().height;document.body.style.setProperty('--frame',Math.max(170,Math.floor(f-over-4))+'px','important');}}
  box.scrollTop=0;
}
// 2026-12-15 (user: 튜토리얼은 클릭에 따른 상호작용으로 핵심만 딱 하고 사라지게): a coach mark
// lights the real button with a dim around it and a one-line bubble. 'tap' steps end when that
// button is pressed (the press still does its job); the others end on any tap. Once per device.
const GUIDE_KEY='tcw.coach.v1';
// 2026-12-31 (민건님): the battle's small tutorial is for 쉬움·보통 only; from 어려움 on the same cues speak for themselves.
const GUIDE=[
  {id:'attack',when:s=>easy(s)&&s.scene==='battle',target:s=>`.skill[data-skill="${primarySkill(s)}"]`,text:'눌러서 공격',tap:true},
  {id:'tell',when:s=>easy(s)&&s.scene==='battle',target:()=>'.ds-intent, .prose-tell',text:'적의 다음 행동 · 누르면 설명'},
  {id:'guard',when:s=>easy(s)&&s.scene==='battle'&&Boolean(intent(s)?.heavy),target:()=>'.skill[data-skill="guard"]',text:'큰 공격은 막을 수 있다',tap:true},
  {id:'opening',when:s=>easy(s)&&s.scene==='battle'&&s.battle?.opening>0,target:()=>'#enemy-status [data-st="opening"]',text:'빈틈 · 이번 공격이 더 세다'},
  {id:'sand',when:s=>s.scene==='battle'&&Boolean(document.querySelector('.sand-badge')),target:()=>'.sand-chip',text:'기술 · 모래 사용 · 없으면 체력'},
  {id:'reward',when:s=>s.scene==='reward'||startShardOffers(s).length>0,target:()=>'.reward-option',text:'꾹 누르면 설명',tap:true},
  {id:'fork',when:s=>s.scene==='story'&&Boolean(currentNode(s)?.choices?.length),target:()=>'.story-choice',text:'갈 길 고르기',tap:true},
];
const guideSeen=(()=>{try{return new Set(JSON.parse(localStorage.getItem(GUIDE_KEY)||'[]'));}catch{return new Set();}})();
let coach=null;
function closeCoach(mark){if(!coach)return;if(mark){guideSeen.add(coach.id);try{localStorage.setItem(GUIDE_KEY,JSON.stringify([...guideSeen]));}catch{}}document.removeEventListener('pointerdown',coach.onDown,true);coach.layer.remove();coach=null;}
function placeCoach(){
  if(!coach)return;const el=document.querySelector(coach.selector);if(!el||!el.getClientRects().length){closeCoach(false);return;}
  // 2026-12-26 (UI 맞춤): a skill's ring takes its name too, so the outline never crosses the label.
  const r=(el.closest('.skill-cell')||el).getBoundingClientRect(),pad=6,{ring,bubble}=coach;
  Object.assign(ring.style,{left:r.left-pad+'px',top:r.top-pad+'px',width:r.width+pad*2+'px',height:r.height+pad*2+'px'});
  // 2026-12-26 (점검): above the target when there is room, so the bubble never covers the row under it.
  const below=r.top-pad-12-bubble.offsetHeight<72;bubble.dataset.side=below?'below':'above';
  bubble.style.left=Math.max(12,Math.min(window.innerWidth-12-bubble.offsetWidth,r.left+r.width/2-bubble.offsetWidth/2))+'px';
  // At a fork the story text is right above the choices: the bubble waits on the painting instead of covering it.
  const art=coach.id==='fork'&&$('#battle-painting').getBoundingClientRect();
  bubble.style.top=(art?art.bottom-bubble.offsetHeight-14:below?r.bottom+pad+12:r.top-pad-12-bubble.offsetHeight)+'px';
}
function maybeGuide(){
  // 2026-12-29: never over the fallen window (a bubble there covered its buttons).
  if(menu||!state||busy||state.battle?.fallen){closeCoach(false);return;}
  if(coach){placeCoach();return;}
  // 2026-12-15 (user): the tutorial belongs to the first run on this device only, never a restart.
  let first='';try{first=localStorage.getItem(GUIDE_KEY+'.run')||'';if(!first&&state.id){first=String(state.id);localStorage.setItem(GUIDE_KEY+'.run',first);}}catch{}
  if(first&&String(state.id)!==first)return;
  const step=GUIDE.find(g=>!guideSeen.has(g.id)&&g.when(state));if(!step)return;
  const selector=step.target(state);if(!document.querySelector(selector))return;
  const layer=h('div','coach'),ring=h('div','coach-ring'),bubble=h('div','coach-bubble',step.text);layer.append(ring,bubble);bubble.setAttribute('role','status');
  const onDown=e=>{const hit=e.target.closest?.(selector);if(step.tap&&!hit)return;guideSeen.add(step.id);try{localStorage.setItem(GUIDE_KEY,JSON.stringify([...guideSeen]));}catch{}setTimeout(()=>{if(coach?.id===step.id)closeCoach(false);},0);};
  document.addEventListener('pointerdown',onDown,true);document.body.append(layer);
  coach={id:step.id,selector,layer,ring,bubble,onDown};requestAnimationFrame(placeCoach);
  // Windows slide in: follow the target while it settles so the ring sits on it.
  for(const ms of [120,260,420,700])setTimeout(()=>{if(coach?.id===step.id)placeCoach();},ms);
}
window.addEventListener('resize',()=>placeCoach());
// 2026-12-15 (user: "조합이 될 때 이펙트 모션이 좋으면"): a short gold burst with the combo's name when one
// switches on. It sits over the screen without taking taps and leaves in 1.8s, so it never blocks play.
let combosSeen=null;
// A combo renames the button it changes (gold), and holding it says what changed.
function comboTile(cell,action,slot,baseName){
  const list=slotCombos(state,slot);if(!list.length)return baseName;
  action.classList.add('combo-on');
  // When the combo has its own picture (art-runtime/skill/combo-<id>), the button wears it.
  {const src=skillIconUrl('combo-'+list.at(-1).id),img=action.querySelector('img.skill-art');if(src&&img)img.src=src;}const word=state.growth===1?'합성':'조합';action.append(h('span','combo-ribbon',list.length>1?word+' '+list.length:word));
  cell.dataset.tip='combo:'+slot;cell.dataset.tipText=baseName+' → '+list.map(c=>c.name).join(' · ')+'\n'+list.map(c=>c.name+': '+c.text).join('\n');
  return list.at(-1).name;
}
const slotName=slot=>slot==='guard'?guardOf(state).name:slot==='basic'?SKILLS[talentOf(state).start]?.name:'새 버튼';
function comboCheck(){
  if(!state||menu){combosSeen=null;return;}
  const on=Object.keys(COMBOS).filter(id=>comboOn(state,id));
  if(combosSeen&&combosSeen.run===state.seed){for(const id of on)if(!combosSeen.ids.includes(id))comboBurst(COMBOS[id]);}
  combosSeen={run:state.seed,ids:on};
}
function comboBurst(c){
  const el=h('div','combo-burst');const from=slotName(c.slot);el.append(h('div','combo-ring'),h('div','combo-eyebrow',(state?.growth===1?'합성':'조합')+' · '+(c.slot==='action'?'새 버튼':from+' →')),h('div','combo-name',c.name),h('div','combo-text',c.text));
  document.body.append(el);void sound.effect('sfx-combo');setTimeout(()=>el.remove(),settings.reducedMotion?1200:1900);
}
// 2026-12-15 (user: 검 소리·시체 공격 소리 등 감각에 맞게): each skill family has its own hit sound.
// 2026-12-16 (user: 네크면 네크답게, 뿅뿅거리지 않게): each talent winds up with its own foley.
const CAST_SOUND={mage:'cast-mage',guardian:'cast-guard',necromancer:'cast-necro',alchemist:'cast-alch'};
const FAMILY_SOUND={fire:'sfx-fire',meteor:'sfx-fire',arcane:'sfx-arcane',arcaneBig:'sfx-arcane',ice:'sfx-ice',blizzard:'sfx-ice',iceCage:'sfx-ice',shatter:'sfx-shatter',
  slash:'blade-hit',slashBig:'blade-hit',counter:'blade-hit',gale:'blade-hit',rune:'sfx-rune',runeBig:'sfx-rune',bash:'sfx-bash',bashBig:'sfx-bash',charge:'sfx-charge',chargeBig:'sfx-charge',
  thorn:'sfx-thorn',thornBig:'sfx-thorn',dark:'sfx-dark',bone:'sfx-bone',boneBig:'sfx-bone',wisp:'sfx-wisp',wispBig:'sfx-wisp',zap:'sfx-zap',zapBig:'sfx-zap',venom:'sfx-venom',mist:'sfx-venom',mistBig:'sfx-venom',vial:'sfx-blast',blast:'sfx-blast'};
const familySound=spell=>FAMILY_SOUND[styleOf(spell)]||(spell==='burn'?'sfx-fire':spell==='toxin'?'sfx-venom':null);
// ---- 3-minute boss demo ----
const DEMO_MS=180000;
const demo={ends:0,moves:{attack:0,skill:0,guard:0,potion:0},result:null,tries:1};
function demoAfter(previous,action){
  if(!demo.ends)demo.ends=Date.now()+DEMO_MS; // the clock starts with the first move
  if(action.type==='battle'){const id=action.id,kind=id==='guard'?'guard':id==='potion'?'potion':id===talentOf(state).start?'attack':'skill';demo.moves[kind]++;}
  if(demo.result)return;
  if(state.battle?.fallen||state.scene==='death')demo.result='lose';
  else if(previous.scene==='battle'&&state.scene!=='battle')demo.result='win';
}
function demoReset(){if(busy)return;renderer.clear();state=createBossDemo();selected=null;replacement='';history=[];lastEnemyId=state.battle?.enemyId||'spring';lastEnemyHp=state.battle?.hp??0;demo.ends=0;demo.moves={attack:0,skill:0,guard:0,potion:0};demo.result=null;demo.tries++;void sound.effect('rewind');render();}
function renderDemo(){
  const left=demo.ends?Math.max(0,demo.ends-Date.now()):DEMO_MS,clock=$('#demo-timer');
  if(clock){clock.textContent=demo.result?'체험 끝':Math.floor(left/60000)+':'+String(Math.floor(left/1000)%60).padStart(2,'0');clock.dataset.low=String(!demo.result&&left<30000);}
  if(!demo.result){delete document.body.dataset.demoEnd;return;}
  document.body.dataset.demoEnd=demo.result;
  const panel=$('#action-panel'),box=h('section','demo-end'),m=demo.moves;
  box.append(h('strong','demo-end-title',demo.result==='win'?'수호자 돌파':demo.result==='lose'?'쓰러짐':'3분 종료'),
    h('p','demo-end-moves','공격 '+m.attack+' · 기술 '+m.skill+' · 방어 '+m.guard+' · 약초 '+m.potion),
    h('p','demo-end-line',demo.result==='win'?'같은 보스, 같은 시작 · 다른 방법으로 다시':'같은 보스, 같은 시작 · 예고 보고 다르게'),
    button('같은 보스 다시','demo-again',demoReset));
  panel.replaceChildren(box);
}
if(demoMode)setInterval(()=>{if(demo.result||!demo.ends)return;if(Date.now()>=demo.ends){demo.result='time';render();}else renderDemo();},1000);
// 2026-12-29 (user: 봄은 장소가 아닌데): the header names the place you stand in; the season shows in
// the art and the colours. Battles and stories name their spot, other screens the season's town.
function placeName(state){return (['battle','story','outcome','reward'].includes(state.scene)&&currentNode(state)?.location)||chapter(state).location;}
function render(){
  comboCheck();
  document.body.dataset.growth=String(state?.growth===1);  document.body.dataset.scene=menu?'menu':startShardOffers(state).length?'reward':state.scene;document.body.dataset.phase=busy?'resolving':'ready';
  $('#settings-open').disabled=busy;$('#history-open').disabled=busy;
  if(bagButton){bagButton.hidden=menu||!state;bagButton.disabled=busy;}
  const tabbar=$('#tabbar');if(tabbar){tabbar.hidden=menu||!state;for(const tab of tabbar.querySelectorAll('.tab'))tab.disabled=busy;}
  $('.result-strip').hidden=menu||(journeyMode&&state.scene!=='battle');
  if(journeyMode){const tower=!menu&&(state.scene==='finale'||Boolean(state.battle?.finale));{const mark=$('.trial-mark'),total=menu?0:chapter(state).nodes.length,at=menu?0:Math.min(state.node+1,total),label=menu?'':tower?'마지막':state.scene==='threshold'?'탑 앞':at+' / '+total;
    // v23 (user: 상단 진행 막대·보스 정보): a bar of the land's steps plus the text.
    mark.replaceChildren();if(label){const bar=h('span','mark-bar'),fill=h('span','mark-fill');fill.style.width=(tower||state.scene==='threshold'?100:Math.round(100*at/Math.max(1,total)))+'%';bar.append(fill);mark.append(bar,h('span','mark-text',label));}
    const bossBtn=$('#boss-open');if(bossBtn)bossBtn.hidden=menu||state.scene==='finale';}{const gn=document.querySelector('.chapter-heading .game-name');if(gn)gn.hidden=!menu;}$('h1').textContent=menu?'새로운 여정':state.scene==='finale'?'에필로그':state.scene==='threshold'||tower?'시간의 탑':placeName(state);{const t=$('h1');t.dataset.long=String(!menu&&t.textContent.length>11);}document.body.dataset.season=menu?'spring':chapter(state).season;document.body.dataset.reverse=String(!menu&&Boolean(chapter(state).reverse));}
  // In battle the enemy's name and health sit over the top of the stage, not in a row below it.
  if(journeyMode){const enemyBox=$('#enemy-status'),stage=$('#battle-painting'),inStage=!menu&&state?.scene==='battle';if(inStage&&enemyBox.parentElement!==stage)stage.append(enemyBox);else if(!inStage&&enemyBox.parentElement===stage)stage.before(enemyBox);}
  renderStatus();renderCorpses();renderLog(state?.battle?.turnLog||history.at(-1)?.lines||[]);renderActions();syncPainting();fitFrame();
  if(journeyMode&&!demoMode)maybeGuide();
  if(demoMode)renderDemo();
  if(journeyMode&&paintingReady)renderer.statusAura?.(!menu&&state?.scene==='battle'?enemyStatuses(state).map(st=>st.id):[]);
  if(journeyMode&&paintingReady)renderer.heroAura?.(!menu&&state?.scene==='battle'&&!state.battle?.fallen?heroStatuses(state).map(st=>st.id).filter(id=>['burn','toxin','curse'].includes(id)):[]);
  const music=menu?'title':state.scene==='battle'?(enemyStats(state).boss?'boss':'battle'):state.scene==='death'?'death':['chapter','threshold','finale'].includes(state.scene)?'chapter':chapter(state).season;
  if(journeyMode)void sound.change(music);
  // 2026-12-29: the season's ambience under everything but the title and the death screen.
  if(journeyMode)void sound.ambient(menu||!state||['death','finale','threshold'].includes(state.scene)?null:chapter(state).season);
}
function compactResult(events,id,move,striking=true){
  const outgoing=events.filter(e=>e.type==='hit'&&e.target==='enemy').reduce((sum,e)=>sum+e.amount,0);
  const incoming=events.filter(e=>e.type==='hit'&&e.target==='player').reduce((sum,e)=>sum+e.amount,0);
  const heal=events.filter(e=>e.type==='heal').reduce((sum,e)=>sum+e.amount,0);
  return [
    {icon:SKILLS[id]?.icon||actionIcons[id]||'spark',text:(id==='guard'?guardOf(state).name:SKILLS[id]?.name||actionNames[id])+(outgoing?' · '+outgoing:heal?' · +'+heal:'')},
    {icon:move.preparing?'clock':move.heavy?'fire':'sword',text:events.some(e=>e.type==='victory')?(enemyStats(state).boss?'수호자 격파':'전투 승리'):events.some(e=>e.type==='quick')?'즉시 · 예고 유지':events.some(e=>e.type==='priority')?'우선권 · 예고 유지':!striking?'움직임을 드러낸다':move.preparing?move.name:move.name+' · '+incoming+(id==='guard'?' · 방어':'')},
  ];
}
// Which statuses grew this turn, for the words that float over the target (talent-fx.js).
function dangerOf(state){
  const b=state.battle;if(!b||b.fallen||state.scene!=='battle')return '';
  const fell=act=>{try{if(actionAvailability(state,act.id))return null;const r=step(structuredClone(state),act);const f=r.events.find(e=>e.type==='felled');return Boolean(f&&f.kind==='blow');}catch{return null;}};
  if(fell({type:'battle',id:'guard'}))return 'guard';
  return fell({type:'battle',id:primarySkill(state)})?'open':'';
}
function statusGains(before,after){
  const num=v=>{const n=parseInt(v,10);return Number.isFinite(n)?n:0;},gains=[];
  const diff=(list0,list1,side,only)=>{const old=new Map(list0.map(st=>[st.id+'|'+st.name,num(st.n)]));
    for(const st of list1){if(only&&!only.includes(st.id))continue;if(st.name==='공명')continue;const was=old.get(st.id+'|'+st.name)||0,now=num(st.n);if(now>was)gains.push({id:st.id,name:st.name,delta:now-was,side});}};
  if(before?.battle&&after?.battle){diff(enemyStatuses(before),enemyStatuses(after),'enemy',['burn','toxin','curse','chill','frozen','weaken','reagent']);diff(heroStatuses(before),heroStatuses(after),'hero',['charge','stack','thorns','evade','burn','toxin','curse']);}
  return gains;
}
const effectNames={fallen:'death-sfx',revive:'heal',cast:'cast',hit:'impact',guard:'guard',focus:'focus',heal:'heal',enemyHeal:'heal',reward:'reward',choice:'choice',upgrade:'upgrade',death:'death-sfx',rewind:'rewind',victory:'victory',boss:'boss-intro'};
// 2026-12-15 (user): a fallen hero rises with an ad or gems, twice a run; the pass needs neither.
let fallenShown=null;
function renderFallen(panel){
  const fallKey=[state.seed,state.stage,state.node,revivesLeft(state)].join(':');
  const left=revivesLeft(state),used=REVIVE.max-left,cost=GEM_COSTS.revive[Math.min(used,GEM_COSTS.revive.length-1)],pass=refreshIncluded(profile);
  const box=h('section','fallen');box.append(h('strong','fallen-title','쓰러졌다'),h('p','fallen-sub',left?'남은 기회 '+left+' / '+REVIVE.max:'남은 기회 없음'));
  const row=h('div','fallen-actions');
  if(left){
    if(pass){const b=button('다시 일어서기 · 여행권','primary',()=>reviveWith('pass'));b.id='revive-pass';row.append(b);}
    else{
      const ad=button('','primary',()=>reviveWith('ad'));ad.id='revive-ad';ad.append(icon('eye'),h('span','','광고 보고 일어서기'));
      const gem=button('','secondary-button',()=>reviveWith('gems',cost));gem.id='revive-gems';const g=h('img','gem-mini');g.src='../art-runtime/ui/gem.webp';g.alt='';gem.append(g,h('span','','보석 '+cost+'개로 일어서기'));
      row.append(ad,gem);
    }
  }
  const quit=button(left?'여정을 내려놓기':partOf(state)===2?'되짚는 겨울로':'첫 번째 봄으로','text-button',()=>act({type:'giveUp'}));quit.id='give-up';row.append(quit);
  for(const b of row.querySelectorAll('button'))b.disabled=busy;
  box.append(row);if(notice)box.append(h('p','fallen-note',notice));
  // 2026-12-16 (user: 쓰러졌다 창은 화면이 어두워지는 페이드 뒤에): a veil darkens the whole screen first,
  // then the window rises in the middle. Re-renders while fallen skip the fade.
  const veil=h('div','fallen-veil');if(fallenShown===fallKey)veil.dataset.instant='true';fallenShown=fallKey;veil.append(box);panel.append(veil);
}
async function reviveWith(how,cost=0){
  if(busy||!state.battle?.fallen)return;
  if(how==='gems'&&isNative&&gemShortfall(profile,cost)>0){void shop.show(null,{cost,why:'일어서기'});return;}
  busy=true;notice='';render();
  const result=how==='pass'?{status:'earned'}:how==='ad'?await commerce.adRevive():await commerce.gemRevive(cost);
  busy=false;
  if(result.status==='spent'&&result.profile)saveProfile(result.profile);
  if(result.status==='earned'||result.status==='spent'){await act({type:'revive'});return;}
  notice=result.message||'일어서기 실패';render();
}
async function requestReroll(){
  if(busy||state.scene!=='reward')return;
  if(refreshMode(state,profile)==='free'){await act({type:'reroll',paid:state.stage>0});return;}
  // Short of gems in the app: the shop opens with what is missing, instead of an error after the tap.
  const needRefresh={cost:GEM_COSTS.refresh,why:'새로고침'};
  if(isNative&&gemShortfall(profile,GEM_COSTS.refresh)>0){void shop.show(null,needRefresh);return;}
  // 'pass' and 'gems' both go through the server ledger; with an active pass it charges 0.
  busy=true;notice='';render();
  const result=await commerce.gemRefresh();
  busy=false;
  if(result.status==='spent'){saveProfile(result.profile);await act({type:'reroll',gems:true});}
  else if(result.status==='short'&&isNative){render();void shop.show(null,needRefresh);}
  else{notice=result.message;render();}
}
// A corpse card lunges when its corpse attacks and shakes (with the damage) when it takes a blow.
function corpseCue(name,kind,amount){
  const card=[...document.querySelectorAll('#corpse-row .corpse-card')].find(c=>c.dataset.name===name);if(!card||settings.reducedMotion)return;
  card.classList.remove('strike','hurt');void card.offsetWidth;card.classList.add(kind);
  if(kind==='hurt'&&amount>0){const n=h('span','corpse-hit','-'+amount);card.append(n);setTimeout(()=>n.remove(),700);}
  setTimeout(()=>card.classList.remove(kind),420);
}
// 2026-12-31: with 움직임 줄이기 a turn lasts a fifth of a second, so a burst of taps spent several turns.
// A battle press that lands right behind the one before it (busy or not) is the same press.
const PRESS_GAP=260;let pressAt=-1e9,pressGap=1e9;
document.addEventListener('pointerdown',event=>{pressGap=event.timeStamp-pressAt;pressAt=event.timeStamp;},{capture:true,passive:true});
async function act(action){
  if(busy)return;
  if(action.type==='battle'&&pressGap<PRESS_GAP)return;
  busy=true;notice='';void sound.unlock();
  const previous=state,move=intent(state);let result,curtain=null;
  try{
    // Entering a new land (or the tower) is a short title card, as at the first spring, while its art loads.
    if(journeyMode&&action.type==='ascend'){curtain=raiseCurtain('마지막','시간의 탑','꼭대기','tower',2800);await Promise.all([renderer.prepare(portraitEpisode(state.talent,state.stage)),curtain.held]);}
    if(journeyMode&&action.type==='travel'){
      const last=state.stage>=(partOf(state)===2?CHAPTERS.length-1:3),next=!last&&CHAPTERS[state.stage+1];
      if(last&&partOf(state)!==2){curtain=raiseCurtain('네 계절의 끝','에필로그','눈 덮인 관측소','winter',2600);await curtain.held;}
      else if(next){curtain=raiseCurtain(LAND_CARDS[state.stage+1]||'',(next.reverse?'돌아오는 ':'')+SEASONS[next.season].name,next.location,next.season,3200,SEASON_RULES[state.stage+1]);await Promise.all([state.stage<MAX_PLAYABLE_STAGE?renderer.prepare(portraitEpisode(state.talent,state.stage+1)):null,curtain.held]);}
      else{curtain=raiseCurtain('되짚는 길의 끝','시간의 탑','탑 앞','tower',2800);await curtain.held;}
    }
    result=step(previous,action);
    // A guardian's entrance: a title card with its name and habit before the fight shows.
    if(journeyMode&&result.state.scene==='battle'&&previous.scene!=='battle'&&!result.state.battle?.finale){const foe=enemyStats(result.state);if(foe.boss){const r=BOSS_RULES[result.state.battle.enemyId];curtain=raiseCurtain('수호자',foe.name,currentNode(result.state).location,chapter(result.state).season,3000,r?{name:'규칙',text:r.rule}:null);await curtain.held;}}
    if(journeyMode&&result.state.scene==='death'&&previous.scene!=='death'){{const fe=result.events.find(e=>e.type==='felled');lastRecap=runRecap(previous,localScores(saveOwner()),{known:true,felled:fe?(({type,...f})=>f)(fe):(previous.battle?.felled||null)});}lastScore=recordScore(previous,{owner:saveOwner()});rememberFall({battle:{enemyId:previous.battle?.enemyId,felled:(({type,...f})=>f)(result.events.find(e=>e.type==='felled')||{type:0,...(previous.battle?.felled||{})})}});}
    if(journeyMode)forgetFall(previous,result.state);if(['take','tome'].includes(action.type))announceBuilds(previous,result.state);if(journeyMode)for(const e of runEvents(previous,result.state))metrics.track(e);if(journeyMode){telemetry.progress(previous,result.state);if(result.state.scene==='death')telemetryDied=true;}render();
    // Commit the turn to storage before its animation: closing mid-cast cannot undo it.
    persist(result.state,previous.battle?.enemyId||lastEnemyId);
    if(action.type==='battle'){
      renderLog([{icon:SKILLS[action.id]?.icon||actionIcons[action.id],text:action.id==='guard'?guardOf(state).name:SKILLS[action.id]?.name||actionNames[action.id]}]);
      // Each school of enemy has its own attack sound; a sword's hit rings steel instead of thumping.
      const foeSound={mage:'foe-mage',spellblade:'foe-blade',guardian:'foe-guard',necromancer:'foe-necro',alchemist:'foe-alch'};
      // 2026-12-29 (민건님 지시): a blocked blow thuds, a counter rings, a won fight has its own figure.
      const cue=event=>event.type==='ally'?'guard-block':event.type==='scorch'?'habit-ok':event.type==='opening'?'habit-ok':event.type==='habit'?(event.ok?'habit-ok':'habit-fail'):event.type==='dodge'?'sfx-dodge':event.type==='hit'?(event.amount===0&&event.absorbed?'guard':event.target==='player'&&event.guarded?'guard-block':event.target==='player'?'player-hit':event.spell==='counter'?'riposte':familySound(event.spell)||(SKILLS[event.spell]?.kind==='blade'?'blade-hit':'enemy-hit')):event.type==='cast'?(SKILLS[event.spell]?.kind==='blade'||state.talent==='spellblade'?'blade-cast':CAST_SOUND[state.talent]||'cast'):event.type==='enemyAttack'?foeSound[event.school]:effectNames[event.type];
      // Decode cold effects before the sequence; damage/heal cues start at impact,
      // together with the displayed HP change, rather than before projectile travel.
      if(sound.context)await Promise.all([...new Set(result.events.map(cue).filter(Boolean)),...(result.events.some(e=>e.critical)?['sfx-crit']:[])].map(name=>sound.buffer(name,'effect').catch(()=>null)));
      const gains=statusGains(previous,result.state);let popped=false;const popGains=()=>{if(!popped){popped=true;renderer.statusPop?.(gains);}};
      for(const [index,event] of result.events.entries()){
        if(['enemyTell','enemyPrepare','enemyAttack','stun','victory'].includes(event.type))popGains();
        document.body.dataset.event=event.type;document.body.dataset.eventIndex=index;
        const effect=cue(event),atImpact=['hit','heal','enemyHeal'].includes(event.type);
        if(event.type==='hit'&&event.spell==='corpse'&&event.corpse)corpseCue(event.corpse,'strike');
        if(event.type==='minionHit')corpseCue(event.name,'hurt',event.amount);
        if(effect&&!atImpact)void sound.effect(effect);
        // A second-act habit answered or missed: a short gold or red wash over the field (none with 움직임 줄이기).
        if(event.type==='habit'&&!settings.reducedMotion){document.body.dataset.habit=event.ok?'ok':'fail';setTimeout(()=>{delete document.body.dataset.habit;},700);}
        const next=result.events[index+1],chain=event.type==='hit'&&next?.type==='hit'&&next.target===event.target&&next.spell===event.spell&&!event.label&&!next.label&&(next.hit||0)>0;
        await renderer.event(chain?{...event,chain}:event.type==='enemyTell'?{...event,kind:moveKind(intent(result.state)),hits:intent(result.state)?.hits||1}:event,()=>{
          if(atImpact){
            if(effect)void sound.effect(effect);
            if(event.critical&&event.target==='enemy')void sound.effect('sfx-crit');
            updateHealth(event.target||(event.type==='heal'?'player':'enemy'),event.hp);
            $('#floating-feedback').textContent=event.amount+(event.type==='hit'?' 피해':' 회복');
          }
        });
      }
      popGains();
      const lines=compactResult(result.events,action.id,move,Boolean(previous.battle.telegraphed));
      history.push({turn:previous.battle.turn,lines});
      lastEnemyHp=result.events.filter(event=>event.type==='hit'&&event.target==='enemy').at(-1)?.hp??previous.battle.hp;
      if(result.state.scene!=='battle')await sleep(230);
      // 2026-12-29 (민건님: 진행이 분명한 시즌 보스): the moment a guardian drops past its half, a short
      // second-act card names its new big blow, so the change of habit is seen, not only read in the log.
      if(journeyMode&&result.state.scene==='battle'&&previous.battle&&result.state.battle){const pb=previous.battle,nb=result.state.battle,foe=enemyStats(result.state);
        if(foe.boss&&nb.enemyId===pb.enemyId){const line=phaseAt(nb.enemyId);if(pb.hp>pb.maxHp*line&&nb.hp>0&&nb.hp<=nb.maxHp*line){const habit=(foe.phaseTwo||[]).find(m=>m.tag)||(foe.phaseTwo||[]).find(m=>m.heavy);
          void sound.effect('boss-phase');if(!settings.reducedMotion)document.body.dataset.act='2';const c=raiseCurtain('2막',foe.name,'',nb.enemyId==='final'?'tower':chapter(result.state).season,1400,habit?{name:habit.name,text:foeCues(habit).map(c=>c.name).join(' · ')}:null,'band');await c.held;c();setTimeout(()=>{delete document.body.dataset.act;},900);}}}
    }else{
      for(const event of result.events)if(effectNames[event.type])void sound.effect(effectNames[event.type]);
      // 봄 두 경로: the web burns, the ward parts the water, the blade cuts … then the next scene shows.
      const way=result.events.find(e=>e.type==='routeWay')?.way;
      if(journeyMode&&way){document.body.dataset.routeFx=way;void sound.effect({burn:'sfx-fire',shield:'guard',cut:'blade-hit',wade:'player-hit',creep:'habit-fail',cross:'choice'}[way]||'choice');await sleep(settings.reducedMotion?160:980);delete document.body.dataset.routeFx;}
      else if(journeyMode&&['choose','continue'].includes(action.type))await sleep(130);
      else if(journeyMode&&previous.growth===1&&['take','startShard','restReward'].includes(action.type)&&!demoMode)await showGain(previous,result.state,action.type==='take'?previous.reward?.offers[action.index]:action.type==='startShard'?startShardOffers(previous)[action.index]:null);
    }
    if(previous.battle)lastEnemyId=previous.battle.enemyId;
    state=result.state;
    if(demoMode)demoAfter(previous,action);
    if(journeyMode&&state.scene==='death'){history=[];lastEnemyId=null;}
    if(state.scene==='battle'&&previous.scene!=='battle'){history=[];lastEnemyId=state.battle.enemyId;lastEnemyHp=state.battle.hp;}
    if(state.scene==='death')void sound.change('death');
    selected=null;replacement='';
  }catch(error){notice=error.message;}
  finally{busy=false;delete document.body.dataset.event;delete document.body.dataset.eventIndex;render();curtain?.();}
  if(result&&previous.scene!==state.scene)$('#commands').scrollIntoView({behavior:settings.reducedMotion?'instant':'smooth',block:'start'});
}
async function restart(){
  if(busy)return;
  busy=true;notice='';render();
  try{
    const next=journeyMode?step(state,{type:'restart',seed:freshSeed()}).state:createTrial();
    if(journeyMode)await renderer.prepare(portraitEpisode(next.talent,next.stage));
    renderer.clear();state=next;metrics.track({name:'run_start',talent:next.talent,difficulty:next.difficulty,part:next.part===2?2:1});menu=false;selected=null;replacement='';history=[];lastEnemyHp=154;lastEnemyId='spring';persist();void sound.effect('rewind');if(!journeyMode)void sound.change('boss');
  }catch(error){notice=error.message;}
  finally{busy=false;render();}
  $('#game').scrollIntoView({behavior:settings.reducedMotion?'instant':'smooth',block:'start'});
}
async function startJourney(talent,difficulty,part=1){
  if(busy)return;
  // Not yet known whether this account has a journey on the server: ask once more before beginning another.
  if(accountRuns&&signIn.user&&!checkedRun){busy=starting=true;render();const had=otherRun();await Promise.race([syncAccount(),new Promise(done=>setTimeout(done,3000))]);busy=false;if(!had&&otherRun()){starting=false;journeyViews.resetMenu();render();return;}}
  busy=true;starting=true;notice='';render();
  // The prologue's last page fades to a short title card for the first land; the village
  // scene appears behind it, so the story never cuts straight from the prologue to play.
  let made=null;try{made=createSpringRun(freshSeed(),talent,difficulty,profile.unlockedTalents,part);}catch{}
  const omen=OMENS[made?.omen];const curtain=part===2?raiseCurtain('제2장','되짚는 겨울',CHAPTERS[4].location,'winter',3600,omen?{name:'이번 징조 · '+omen.name,text:omen.good+' · '+omen.bad}:null):raiseCurtain('제1장 · 첫 번째 땅','봄',CHAPTERS[0].location,'spring',3600,omen?{name:'이번 징조 · '+omen.name,text:omen.good+' · '+omen.bad}:null);
  try{const next=made||createSpringRun(freshSeed(),talent,difficulty,profile.unlockedTalents,part);await Promise.all([renderer.prepare(portraitEpisode(talent,next.stage)),curtain.held]);state=next;telemetry.record('core_start','run_start');telemetry.record('milestone','talent_'+next.talent,{once:true,runId:next.id});if(telemetryDied){telemetry.record('retry','restart_after_death');telemetryDied=false;}menu=false;journeyViews.resetMenu();showHero(null);showPrologue(false);selected=null;replacement='';history=[];lastEnemyId=null;lastEnemyHp=0;persist();void sound.effect('choice');}
  catch(error){notice=error.message;}
  finally{busy=starting=false;render();curtain();}
  $('#game').scrollIntoView({behavior:'instant',block:'start'});
}
function raiseCurtain(eyebrow,title,place,tone='spring',holdMs=3600,rule=null,mode=''){
  const layer=$('#scene-curtain');if(!layer)return Object.assign(()=>{},{held:Promise.resolve()});layer.dataset.tone=tone;
  // 'band' (2026-12-29 HQ 06:36): a strip across the battle, so the hero, the foe and the field stay in view.
  if(mode)layer.dataset.mode=mode;else delete layer.dataset.mode;
  layer.querySelector('.curtain-eyebrow').textContent=eyebrow;layer.querySelector('.curtain-title').textContent=title;layer.querySelector('.curtain-place').textContent=place||'';const ruleLine=layer.querySelector('.curtain-rule');if(ruleLine)ruleLine.textContent=rule?rule.name+' · '+rule.text:'';
  layer.hidden=false;void layer.offsetWidth;layer.classList.add('on');
  // The card is a pause, not a flash: the title finishes fading in at about 1.5s and then stays.
  // Its own clock, so the fast-combat setting never shortens it; a tap after 1.2s moves on.
  const shown=Date.now(),hold=settings.reducedMotion?1400:holdMs;
  const held=new Promise(resolve=>{const t=setTimeout(resolve,hold);layer.onclick=()=>{if(Date.now()-shown>=1200){clearTimeout(t);resolve();}};});
  const close=()=>{layer.onclick=null;layer.classList.remove('on');layer.classList.add('leaving');setTimeout(()=>{layer.classList.remove('leaving');if(!layer.classList.contains('on'))layer.hidden=true;},settings.reducedMotion?0:900);};
  close.held=held;return close;
}
async function resumeJourney(){
  if(busy||!state)return;
  // A journey opened after sign-in was not known when the first pictures were loaded.
  if(accountRuns){busy=true;render();try{await renderer.prepare(portraitEpisode(state.talent,state.stage));}catch(error){notice=error.message;}finally{busy=false;}}
  menu=false;journeyViews.resetMenu();showHero(null);showPrologue(false);render();$('#game').scrollIntoView({behavior:'instant',block:'start'});}
function showHistory(){
  const content=dialog('전투 기록');
  if(!history.length&&state?.battle?.log.length){for(const line of state.battle.log)content.append(h('p','history-line',line));}
  else if(!history.length)content.append(h('p','','아직 행동 없음'));
  for(const entry of history){content.append(h('p','history-line','T'+entry.turn+' · '+entry.lines.map(line=>line.text).join(' / ')));}
  // 2026-12-29 시안 (user: 랭킹은 겨우 찾았는데 텍스트 떡칠): the battle log stays alone; 랭킹 has its own window.
  if(plainUI)return;
  rankInto(content);
}
$('#history-open').onclick=()=>showHistory();
function showRanking(){rankInto(dialog('랭킹'));}
function rankInto(content){
  // 2026-12-29 시안 v3 (user: 랭킹도 다른게임은 저러냐): two tabs. 랭킹 is a podium for the top three,
  // rows from 4th, and your own place pinned at the bottom; 업적 is a grid of badges.
  if(plainUI){content.classList.add('pr');
    const label=e=>(TALENTS[e.talent]?.name||'')+' · '+(DIFFICULTIES[e.difficulty]?.name||'');
    const tabs=h('div','pr-tabs'),body=h('div','pr-body');content.append(tabs,body);
    const face=talent=>{const f=h('img','pr-face');f.src=B_MANIFEST[heroKey(talent)]||'';f.alt='';f.decoding='async';return f;};
    const podium=list=>{const pod=h('div','pr-podium');for(const place of [2,1,3]){const e=list[place-1],col=h('div','pr-step p'+place);
        const ring=h('span','pr-ring');if(e)ring.append(face(e.talent));else ring.append(h('span','pr-empty-face','?'));ring.append(h('span','pr-medal',String(place)));
        col.append(ring,h('span','pr-who',e?e.name:'—'),h('strong','pr-pts',e?Number(e.score).toLocaleString('ko-KR'):''),h('span','pr-base',''));pod.append(col);}return pod;};
    const rows=(list,from)=>{const box=h('div','pr-rows');list.slice(from).forEach((e,i)=>{const r=h('div','pr-row'+(e.me?' me':''));r.append(h('span','pr-no',String(from+i+1)),face(e.talent),h('span','pr-name',e.name),h('strong','pr-score',Number(e.score).toLocaleString('ko-KR')));box.append(r);});return box;};
    const pin=(text,score)=>{const b=h('div','pr-pin');b.append(h('span','pr-pin-label',text),h('strong','pr-score',score));return b;};
    const showRank=()=>{body.replaceChildren();const seg=h('div','pr-seg');body.append(seg);const view=h('div','pr-view');body.append(view);
      const mineList=localScores(saveOwner()).slice(0,10).map(e=>({name:label(e),score:e.score,talent:e.talent}));
      const showMine=()=>{view.replaceChildren(podium(mineList),rows(mineList,3));if(!mineList.length)view.append(h('p','pr-empty','첫 여정을 끝내면 기록돼요'));if(saveOwner()&&hasOldRecords(localStorage))view.append(h('p','pr-kept','주인을 확인할 수 없는 옛 기록은 이 기기에 그대로 보관 중'));view.append(pin('내 최고',mineList[0]?Number(mineList[0].score).toLocaleString('ko-KR'):'—'));};
      const showAll=()=>{view.replaceChildren();if(!cloud.leaderboard||!signIn.user){view.append(podium([]),h('p','pr-empty','로그인하면 참여'),pin('내 순위','—'));return;}
        const wait=h('p','pr-empty','불러오는 중');view.append(wait);cloud.leaderboard().then(r=>{const top=(r?.top||[]).map(e=>({name:e.name,score:e.best,talent:e.talent,me:e.me}));// The pinned row also says how far the run just above is, when that run is in the list.
          const above=r?.mine&&r.mine.rank>1?top[r.mine.rank-2]:null,gap=above?Math.max(0,Number(above.score)-Number(r.mine.best)):null;
          view.replaceChildren(podium(top),rows(top,3),pin(r?.mine?'내 순위 '+r.mine.rank+'위'+(gap!==null?' · 위와 '+gap.toLocaleString('ko-KR')+'점':''):'내 순위',r?.mine?Number(r.mine.best).toLocaleString('ko-KR'):'—'));}).catch(()=>{wait.textContent='불러오기 실패';});};
      for(const [name,run] of [['전체',showAll],['내 기록',showMine]]){const b=button(name,'pr-seg-btn',()=>{for(const x of seg.children)x.dataset.on=String(x===b);run();});seg.append(b);}
      seg.firstChild.dataset.on='true';showAll();};
    const showBadges=()=>{body.replaceChildren();const held=heldAchievements();const head=h('div','pr-ach-head');head.append(h('span','','모은 업적'),h('strong','',held.length+' / '+ACHIEVEMENTS.length));const bar=h('div','pr-bar'),fill=h('span','pr-fill');fill.style.width=Math.round(100*held.length/Math.max(1,ACHIEVEMENTS.length))+'%';bar.append(fill);
      const g=h('div','pr-badges');for(const x of ACHIEVEMENTS){const on=held.includes(x.id),b=h('div','pr-badge'+(on?' on':''));const m=h('span','pr-badge-pic');m.append(icon(on?'check':'lock'));b.append(m,h('span','pr-badge-name',x.name),h('span','pr-badge-gem','보석 '+x.gems));b.dataset.tip='note';b.dataset.tipText=x.name+'\n'+(on?'달성 · ':'')+'보석 '+x.gems;g.append(b);}
      body.append(head,bar,g);};
    for(const [name,run] of [['랭킹',showRank],['업적',showBadges]]){const b=button(name,'pr-tab',()=>{for(const x of tabs.children)x.dataset.on=String(x===b);run();});tabs.append(b);}
    tabs.firstChild.dataset.on='true';showRank();
    return;}
  // Achievements earned at endings on this device (gems for them are paid in the app).
  const held=heldAchievements(),box=h('div','achievement-list');box.append(h('p','achievement-head','업적 '+held.length+' / '+ACHIEVEMENTS.length));
  if(!plainUI)for(const a of ACHIEVEMENTS){const chip=h('span','achievement-chip'+(held.includes(a.id)?' on':''),a.name);chip.dataset.tip=a.name;chip.dataset.tipText='보석 '+a.gems;box.append(chip);}
  content.append(box);
  // Ranking: this device's best runs, and the shared ranking when signed in to the app.
  const rank=h('div','rank-list');if(!plainUI)rank.append(h('p','achievement-head','랭킹'));content.append(rank);
  const label=e=>(TALENTS[e.talent]?.name||'')+' · '+(DIFFICULTIES[e.difficulty]?.name||'')+(e.part===2?' · 2부':'');
  const mine=localScores(saveOwner()).slice(0,5);const local=h('div','rank-group');local.append(h('p','rank-sub','내 최고 기록'));
  if(!mine.length)local.append(h('p','rank-empty','기록 없음'));
  mine.forEach((e,i)=>{const row=h('p','rank-row');row.append(h('span','rank-no',String(i+1)),h('span','rank-name',label(e)+(e.ended?' · 엔딩':'')),h('strong','rank-score',e.score.toLocaleString('ko-KR')));local.append(row);});
  rank.append(local);
  const shared=h('div','rank-group');shared.append(h('p','rank-sub','전체 랭킹'));rank.append(shared);
  if(!cloud.leaderboard||!signIn.user)shared.append(h('p','rank-empty',plainUI?'로그인하면 등록':'앱 로그인 시 전체 랭킹 등록'));
  else{const wait=h('p','rank-empty','불러오는 중…');shared.append(wait);cloud.leaderboard().then(r=>{wait.remove();
    for(const [i,e] of (r?.top||[]).entries()){const row=h('p','rank-row'+(e.me?' me':''));row.append(h('span','rank-no',String(i+1)),h('span','rank-name',e.name+' · '+label(e)),h('strong','rank-score',Number(e.best).toLocaleString('ko-KR')));shared.append(row);}
    if(r?.mine)shared.append(h('p','rank-mine','내 순위 '+r.mine.rank+'위 · '+Number(r.mine.best).toLocaleString('ko-KR')+'점'));
  }).catch(()=>{wait.textContent='랭킹 불러오기 실패';});}
};
{const b=$('#boss-open');if(b)b.onclick=()=>showBossInfo();}
$('#settings-open').onclick=()=>{
  const content=dialog('설정'),list=h('div','settings-list');content.append(list);
  const row=(text,run)=>{const b=button('','setting-button',()=>run(b));b.textContent=typeof text==='function'?text():text;b.dataset.label=b.textContent;list.append(b);return b;};
  // 2026-12-28 (사용자 "자잘한 부분도 정리하고 깔끔하게"): each switch is its name with its state beside it,
  // not an action label ("배경음악 끄기" read as if it were off). The duplicate 닫기 row is gone; × closes.
  const toggle=(name,get,set,on='켬',off='끔')=>{const b=button('','setting-button setting-switch',()=>{set(!get());paint();sound.update(settings);persistSettings();void sound.unlock();});
    const state=h('span','setting-state');b.append(h('span','setting-name',name),state);const paint=()=>{const v=get();state.textContent=v?on:off;b.dataset.on=String(v);b.setAttribute('aria-pressed',String(v));b.setAttribute('aria-label',name+' '+(v?on:off));};paint();list.append(b);return b;};
  toggle('배경음악',()=>settings.music>0,on=>{settings.music=on?.16:0;if(on)settings.muted=false;});
  toggle('효과음',()=>settings.effects>0,on=>{settings.effects=on?.45:0;if(on)settings.muted=false;});
  toggle('환경음',()=>(settings.ambience??.5)>0,on=>{settings.ambience=on?.5:0;if(on)settings.muted=false;});
  toggle('전투 속도',()=>settings.fast,on=>{settings.fast=on;},'빠름','보통');
  toggle('움직임 줄이기',()=>settings.reducedMotion,on=>{settings.reducedMotion=on;if(on)renderer.clear();});
  {const help=row('안내',()=>{$('#details').close();showHelp();});help.id='settings-help';}
  // 2026-12-29: closed-test QA copies this phone's telemetry (JSON v1) to paste into a chat. Off for the store release.
  if(TELEMETRY.qaExport&&!demoMode){const copy=row('기록 복사',async b=>{const data=telemetry.export();try{await navigator.clipboard.writeText(JSON.stringify(data));b.textContent='복사됨 · '+data.events.length+'건';}catch{b.textContent='복사 안 됨';}setTimeout(()=>{b.textContent=b.dataset.label;},2000);});copy.id='copy-telemetry';}
  if(journeyMode&&state&&!demoMode){
    list.append(h('p','settings-group','여정'));
    const title=row('처음 화면으로',()=>{menu=true;$('#details').close();render();$('#game').scrollIntoView({behavior:'instant',block:'start'});});title.id='back-to-menu';
    // Restarting throws the whole run away, so it asks twice.
    const again=row('다시 시작하기',()=>{
      if(again.dataset.sure!=='yes'){again.dataset.sure='yes';again.textContent='처음부터 다시? 한 번 더 누르면 여정 삭제';again.classList.add('danger');return;}
      $('#details').close();void restart();
    });again.id='restart-run';
  }
  // App builds: sign out, and delete the account with its journey and rights (both stores require this).
  if(signIn.user&&!demoMode){
    list.append(h('p','settings-group','계정'));
    row('로그아웃',async()=>{
      // Not in the middle of a move, whose result would land after the account is gone. The last change gets a moment to go up.
      if(busy)return;busy=true;await Promise.race([cloudFlush(),new Promise(done=>setTimeout(done,2500))]);await account.signOut().catch(()=>{});signIn.user=null;useAccountProgress(null);openOwnRights();showRun(null);busy=false;menu=true;journeyViews.resetMenu();$('#details').close();render();});
    const remove=row('계정 삭제',async()=>{
      if(remove.dataset.sure!=='yes'){remove.dataset.sure='yes';remove.textContent='정말 삭제? 여정·보석·구매 기록 모두 삭제';remove.classList.add('danger');return;}
      try{clearTimeout(cloudTimer);cloudWaiting=null;await cloud.deleteAccount();{const uid=signIn.user?.uid,own=readRun(localStorage,uid),device=readRun(localStorage);if(own&&device&&sameJourney(own.run,device.run))removeRun(localStorage,null);for(const k of ['','.before-cloud','.unreadable','.other','.ending','.replaced','.uncounted','.seen'])localStorage.removeItem(runKey(uid)+k);dropProgress(localStorage,uid);for(const base of [PROFILE_KEY,FALL_KEY,...ACCOUNT_RECORDS])localStorage.removeItem(base+':'+uid);}useAccountProgress(null);await account.signOut().catch(()=>{});signIn.user=null;openOwnRights();state=null;menu=true;journeyViews.resetMenu();$('#details').close();render();}
      catch{remove.textContent='삭제 실패 · 연결 확인 후 다시';}
    });remove.id='delete-account';
  }
};
document.addEventListener('keydown',event=>{
  if(event.repeat||busy||menu||$('#details').open||state?.scene!=='battle'||/INPUT|SELECT|TEXTAREA/.test(event.target.tagName))return;
  const keys={1:knownSpells(state)[0],2:knownSpells(state)[1],3:knownSpells(state)[2],4:knownSpells(state)[3],5:knownSpells(state)[4],g:'guard',h:'potion'};
  if(keys[event.key]&&!actionAvailability(state,keys[event.key])){event.preventDefault();pressGap=event.timeStamp-pressAt;pressAt=event.timeStamp;void act({type:'battle',id:keys[event.key]});}
});
try{
  render();await renderer.ready;paintingReady=true;$('#render-host').classList.add('ready');busy=false;render();if(journeyMode&&!demoMode&&!state)void warmMenuArt();
  // First user gesture unlocks audio. Preload after unlocking to keep later cues immediate.
  const prime=async()=>{document.removeEventListener('pointerdown',prime);document.removeEventListener('keydown',prime);await sound.unlock();for(const name of ['cast','blade-cast','blade-hit','enemy-hit','player-hit','guard','focus','heal','reward'])void sound.buffer(name,'effect').catch(()=>{});};
  document.addEventListener('pointerdown',prime,{once:true});document.addEventListener('keydown',prime,{once:true});
}catch(error){$('#action-panel').replaceChildren(h('p','error-screen',error.message));document.body.dataset.phase='error';}

// Explicit, read-only diagnostics for automated playtests. No account or mutation API.
if(new URL(location.href).searchParams.has('debug'))Object.defineProperty(window,'trialInspection',{value:Object.freeze({state:()=>structuredClone(state),audio:()=>({state:sound.context?.state||'locked',played:[...sound.played],error:sound.error}),settings:()=>({...settings}),renderer:()=>renderer.inspect()})});
// Telemetry heartbeats (2026-12-29): a hidden app is only paused, never counted as quitting.
setInterval(()=>{if(document.visibilityState==='visible')telemetry.record('heartbeat',state?sceneStage(state):'scene_title');},60000).unref?.();
document.addEventListener('visibilitychange',()=>telemetry.record('heartbeat',document.visibilityState==='hidden'?'app_background':'app_foreground'));
addEventListener('pagehide',event=>{if(!event.persisted)telemetry.record('session_end','page_exit');});
// QA export: {schemaVersion:1,events:[...]} for this device only. Nothing here sends it anywhere.
Object.defineProperty(window,'tcwTelemetry',{value:Object.freeze({export:()=>telemetry.export(),clear:()=>telemetry.clear()})});
