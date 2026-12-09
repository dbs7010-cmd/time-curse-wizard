import { CHAPTERS, ENEMIES, REWARDS, ROUTE, SEASONS } from './content.js';
import { RUN_KEY, SETTINGS_KEY, actionAvailability, chapter, currentNode, enemyStats, fireDamage, intent, knownSpells, newRun, normalizeRun, step, validRun } from './engine.js';
import { Soundscape } from './audio.js';
import { createExperience } from './experience.js';
import { SKILLS as SPELLS,TALENTS,talentOf,rewardInfo } from './skills.js';
import { CommerceServices,PROFILE_KEY,FREE_TALENTS,emptyProfile,validProfile,normalizeProfile,refreshWithoutAd } from './services.js';
import { SYNERGIES,synergyProgress,hasSynergy,EQUIPMENT } from './builds.js';
import { PRODUCTS,DAILY_GEMS } from './catalog.js';

const $ = id => document.getElementById(id);
const h = (tag, cls, text) => { const element=document.createElement(tag); if(cls) element.className=cls; if(text!==undefined) element.textContent=text; return element; };
const icon = name => { const element=document.createElementNS('http://www.w3.org/2000/svg','svg'); element.setAttribute('class','icon'); element.setAttribute('aria-hidden','true'); const use=document.createElementNS('http://www.w3.org/2000/svg','use'); use.setAttribute('href','./assets/ui/icons.svg#'+name); element.append(use); return element; };
const button = (label, cls, handler, symbol) => { const element=h('button',cls); element.type='button'; if(symbol) element.append(icon(symbol)); element.append(h('span','',label)); element.addEventListener('click',handler); return element; };
const sprite = (index,cls='') => { const element=h('div','sprite '+cls); element.style.setProperty('--col',index%3); element.style.setProperty('--row',Math.floor(index/3)); element.setAttribute('aria-hidden','true'); return element; };
const emblem = (key,cls='') => {const element=document.createElementNS('http://www.w3.org/2000/svg','svg');element.setAttribute('class','talent-mark '+cls);element.setAttribute('aria-hidden','true');const use=document.createElementNS('http://www.w3.org/2000/svg','use');use.setAttribute('href','./assets/ui/marks.svg#'+key);element.append(use);return element;};
const portrait=(talent,cls='')=>{const index={mage:0,spellblade:1,guardian:2,necromancer:3,alchemist:4}[talent]??0,element=h('div','caster-art '+cls);element.style.setProperty('--talent-col',index%2);element.style.setProperty('--talent-row',Math.floor(index/2));element.setAttribute('aria-hidden','true');return element;};
const freshSeed = () => crypto.getRandomValues(new Uint32Array(1))[0] || 712423;
const defaults = {music:.55,effects:.7,muted:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,fast:false};
let settings={...defaults}, state=null, inJourney=false, busy=false, stale=false, saveWarning='', toastTimer;
try { const stored=JSON.parse(localStorage.getItem(SETTINGS_KEY)); if(stored) for(const key of Object.keys(defaults)) { if(typeof stored[key]===typeof defaults[key]) settings[key]=typeof stored[key]==='number' ? Math.max(0,Math.min(1,stored[key])) : stored[key]; } } catch(_){}
try { const raw=localStorage.getItem(RUN_KEY); if(raw) { const stored=normalizeRun(JSON.parse(raw)); if(validRun(stored)) state=stored; else saveWarning='이 기기의 저장 내용을 읽지 못했어요. 새 여정을 시작할 수 있습니다.'; } } catch(_) { saveWarning='이 브라우저에서는 자동저장을 사용할 수 없어요.'; }
let profile=emptyProfile();try{const value=JSON.parse(localStorage.getItem(PROFILE_KEY));if(validProfile(value))profile=normalizeProfile(value);}catch(_){}
const commerce=new CommerceServices();
const sound=new Soundscape(settings);
const experience=createExperience({getState:()=>state,h,icon,sprite,emblem,portrait,button,meter,dispatch,redraw:render,playSound:name=>sound.effect(name),openModal,requestReroll,refreshFree:()=>refreshWithoutAd(profile)});

function toast(message) { clearTimeout(toastTimer); $('toast').textContent=message; $('toast').classList.add('show'); toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3200); }
function persist() {
  try { if(!state || state.scene==='death') localStorage.removeItem(RUN_KEY); else localStorage.setItem(RUN_KEY,JSON.stringify(state)); }
  catch(_) { saveWarning='자동저장을 사용할 수 없어요. 설정에서 여정을 파일로 보관해주세요.'; toast(saveWarning); }
}
function saveSettings() { try {localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings));}catch(_){} sound.update(settings); document.body.dataset.motion=settings.reduced?'reduced':'full'; updateSoundButton(); startAtmosphere(); }
function updateSoundButton() { $('sound').replaceChildren(icon(settings.muted?'muted':'sound')); $('sound').setAttribute('aria-label',settings.muted?'소리 꺼짐':'소리 켜짐'); $('sound').setAttribute('aria-pressed',String(!settings.muted)); }
function theme() { if(!inJourney||!state) return 'title'; if(state.scene==='death')return 'death'; if(state.scene==='battle')return enemyStats(state).boss?'boss':'battle'; if(state.scene==='chapter')return 'chapter'; return chapter(state)?.season||'spring'; }
function setBackground() {
  const season=inJourney&&state?chapter(state)?.season||'spring':'spring';
  const forest=inJourney&&state&&currentNode(state)?.background==='forest'&& !['chapter','threshold','death'].includes(state.scene);
  const background=$('background'); background.className='scene-background'+(forest?' forest':'')+(inJourney&&state&&chapter(state)?.reverse?' reverse':'');
  background.dataset.season=season;const battleArt=new URL('./assets/art/'+(season==='spring'?'forest':'forest-'+season)+'.webp',location.href);$('game').style.setProperty('--battle-art','url("'+battleArt.href+'")');
  background.style.backgroundImage='url(./assets/art/'+(forest?(season==='spring'?'forest':'forest-'+season):season)+'.webp)';
  document.querySelector('.outer-art').style.backgroundImage='linear-gradient(90deg,rgba(8,25,20,.91),rgba(8,25,20,.45)),url(./assets/art/'+season+'.webp)';
  $('game').dataset.scene=inJourney&&state?state.scene:'title';
  $('game').dataset.season=season;
  $('game').dataset.talent=state?.talent||'mage';
}
function meter(label,symbol,value,max,cls,id) {
  const box=h('div','meter '+cls), line=h('div','meter-label'), name=h('span'); name.append(icon(symbol),document.createTextNode(label));
  const number=h('span','',value+' / '+max); if(id)number.id=id;
  line.append(name,number); const track=h('div','meter-track'), fill=h('div','meter-fill'); fill.style.width=(value/max*100)+'%';
  track.setAttribute('role','meter');track.setAttribute('aria-label',label);track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax',String(max));track.setAttribute('aria-valuenow',String(value));
  track.append(fill);box.append(line,track);return box;
}
function renderHud() {
  $('hud').replaceChildren();
  if(!inJourney||!state||state.scene==='death')return;
  $('hud').append(experience.renderHud());
}
function renderNav() {
  const nav=$('nav');nav.replaceChildren();nav.hidden=!inJourney||!state||state.scene==='death';
  if(nav.hidden)return;
  nav.append(button('계절의 길','',showMap,'map'),button('마법서 '+state.player.books.length+'/4','',showBooks,'book'),button('빌드·가방','',showBag,'potion'));
}
function beginFresh() { if(!busy)showTalentSelect(); }
function saveProfile(){try{localStorage.setItem(PROFILE_KEY,JSON.stringify(profile));}catch(_){}}
function showTalentSelect() {
  const inner=openModal('재능'),list=h('div','talent-list');
  $('modal').dataset.kind='talents';
  for(const [id,data] of Object.entries(TALENTS)) {
    const owned=profile.unlockedTalents.includes(id),card=h('button','talent-option');card.type='button';card.dataset.talent=id;
    const text=h('span');text.append(h('strong','',data.name));
    card.append(portrait(id,'talent-portrait'),text);if(!FREE_TALENTS.includes(id)){const access=h('span','talent-access');access.append(icon(owned?'check':'lock'));access.setAttribute('aria-label',owned?'해금됨':'유료 해금');access.title=owned?'해금됨':'유료 해금';card.append(access);}card.onclick=()=>showTalentDetail(id);list.append(card);
  }
  inner.append(list,button('상점','talent-shop-link',showShop,'coin'));
}
function showTalentDetail(id) {
  const data=TALENTS[id],owned=profile.unlockedTalents.includes(id),inner=openModal(data.name+'의 재능');
  $('modal').dataset.kind='talent-detail';const illustration=h('div','talent-illustration');illustration.append(portrait(id),h('span','','01 / 100'));inner.append(illustration);
  inner.append(h('p','talent-start',SPELLS[data.start].name));
  const more=h('details','talent-more'),summary=h('summary','','상세');more.append(summary,h('p','account-note',data.signature));inner.append(more);
  const paths=h('div','talent-paths');for(const path of data.paths)paths.append(h('span','',path));inner.append(paths);
  const startButton=button(owned?'시작':'체험','primary',()=>{
    const start=()=>{state=newRun(freshSeed(),id);state.trial=!owned;inJourney=true;stale=false;persist();sound.unlock();render();};
    $('modal').close();
    if(state&&state.scene!=='death'&&state.revision>0)confirmModal('새로운 여정','지금 회차의 성장과 선택을 내려놓고 첫 번째 봄에서 새로 시작합니다.','새 여정 시작',start);else start();
  },'arrow');startButton.id='start-talent';inner.append(startButton);
  if(!owned){const unlock=button('해금','secondary',()=>{},'lock');unlock.disabled=true;unlock.title='상점 연결 준비 중';inner.append(unlock);}
}
async function requestReroll() {
  if(busy||state?.scene!=='reward')return;
  if(state.stage===0||refreshWithoutAd(profile)){dispatch({type:'reroll',adRewarded:state.stage>0});return;}
  const token=[state.id,state.stage,state.node,state.revision].join(':');busy=true;
  const result=await commerce.rewardedRefresh();busy=false;
  if(token!==[state.id,state.stage,state.node,state.revision].join(':'))return;
  if(result.status==='earned')dispatch({type:'reroll',adRewarded:true,proof:result.proof});else toast(result.message);
}
async function restorePurchases() {
  const result=await commerce.restore();
  if(result.status==='restored'){profile=result.profile;saveProfile();toast('구매 권한을 복원했습니다.');}else toast(result.message);
}
async function showShop(){
  const inner=openModal('숲의 작은 상점');$('modal').dataset.kind='shop';
  const wallet=h('div','shop-wallet');wallet.append(emblem('gems'),h('span','','보유 보석'),h('strong','',profile.gems.toLocaleString()));inner.append(wallet);
  const pass=PRODUCTS[0],banner=h('section','travel-pass');banner.append(h('div','overline','30일의 여정'),h('h3','',pass.name),h('p','',pass.description));
  const passButton=button('스토어 연결 준비 중','primary',()=>purchaseProduct(pass.id));passButton.disabled=true;passButton.dataset.product=pass.id;banner.append(passButton);inner.append(banner);
  const gift=h('div','daily-gems'),giftText=h('div');giftText.append(h('strong','','작은 빛의 선물'),h('p','','광고를 보고 보석 '+DAILY_GEMS.amount+'개'));gift.append(emblem('gems'),giftText,button('광고 보기','small-button',async()=>{const result=await commerce.dailyGems();if(result.profile){profile=result.profile;saveProfile();showShop();}else toast(result.message);},'spark'));inner.append(gift);
  const grid=h('div','shop-products');for(const product of PRODUCTS.slice(1)){const card=h('section','shop-product');card.append(emblem('gems'),h('h3','',product.name),h('p','',product.gems.toLocaleString()+' + '+product.bonus.toLocaleString()+' 보석'));const buy=button('스토어 연결 준비 중','small-button',()=>purchaseProduct(product.id));buy.dataset.product=product.id;buy.disabled=true;card.append(buy);grid.append(card);}inner.append(grid);
  inner.append(h('p','account-note','마법사·마법기사는 무료입니다. 나머지 세 재능은 보석으로 해금하며, 사망해도 해금 권한은 유지됩니다. 현재 제작 빌드에서는 실제 결제와 보석 지급이 연결되지 않았습니다.'),button('구매 권한 복원','secondary',restorePurchases,'coin'));
  const products=await commerce.products();if(!inner.isConnected)return;for(const live of products){const buy=inner.querySelector('[data-product="'+CSS.escape(live.id)+'"]');if(buy){buy.querySelector('span').textContent=live.localizedPrice;buy.disabled=false;}}
}
async function purchaseProduct(id){const result=await commerce.purchase(id);if(result.profile){profile=result.profile;saveProfile();showShop();toast('구매 권한을 확인했습니다.');}else toast(result.message);}

function reloadLatest() {
  try { const raw=localStorage.getItem(RUN_KEY);const latest=raw?normalizeRun(JSON.parse(raw)):null;state=validRun(latest)?latest:null;stale=false; } catch(_) {stale=false;}
}
function titleView() {
  const view=h('section','title-view scene-enter'), eyebrow=h('div','title-eyebrow','한 해가, 백 년이 되는 저주');
  const logo=h('img','title-logo');logo.src='./assets/ui/logo.svg';logo.alt='시간과 저주와 마법사';logo.width=620;logo.height=270;
  const hero=h('div','title-hero cover-caster');hero.append(portrait('mage'),h('span','time-ratio','1 : 100'));
  const controls=h('div','title-controls');
  if(saveWarning)controls.append(h('p','save-warning',saveWarning));
  if(state&&state.scene!=='death'){
    controls.append(button('이어서 걷기','primary',()=>{reloadLatest();inJourney=Boolean(state);sound.unlock();render();},'arrow'));
    controls.append(button('새로운 여정','secondary',beginFresh));
  }else controls.append(button('새로운 여정','primary',beginFresh,'arrow'));
  controls.append(button('숲의 작은 상점','title-shop',showShop,'coin'));
  const foot=h('p','title-foot','작은 불씨 · 네 권의 마법서 · 한 번의 삶');
  view.append(eyebrow,logo,h('p','title-tagline','네 계절의 마법서를 찾아, 시간의 탑으로.'),hero,controls,foot);
  return view;
}
function storyView() {
  const node=currentNode(state), stage=h('div','story-stage');stage.append(h('div','location',node.location));
  if(node.npc!==undefined)stage.append(sprite(node.npc,'npc'));
  const panel=h('section','story-panel'), prose=h('div','prose');
  panel.append(h('div','scene-index',String(state.stage+1).padStart(2,'0')+' / '+String(state.node+1).padStart(2,'0')),h('h2','story-title',node.title));
  if(state.lastResult)panel.append(h('div','previous-result',state.lastResult));
  for(const text of node.text)prose.append(h('p','',text.replaceAll('파이어볼',SPELLS[talentOf(state).start].name)));panel.append(prose);
  const choices=h('div','choices');
  node.choices.forEach((choice,index)=>{if(choice.legacy)return;
    const element=h('button','choice');element.type='button';element.dataset.choice=String(index);
    const label=h('span');label.append(h('span','choice-label',choice.label.replaceAll('파이어볼',SPELLS[talentOf(state).start].name)),h('span','choice-detail',choice.detail.replaceAll('파이어볼',SPELLS[talentOf(state).start].name)));element.append(label,icon('arrow'));
    element.disabled=Boolean(choice.requires?.coins>state.player.coins);element.onclick=()=>dispatch({type:'choose',index});choices.append(element);
  });panel.append(choices);
  const fragment=document.createDocumentFragment();fragment.append(stage,panel);return fragment;
}
function battleView() { return experience.battleView(); }
function rewardView() { return experience.rewardView(); }

function chapterView() {
  const season=chapter(state).season, data=SEASONS[season], reverse=chapter(state).reverse,view=h('section','chapter-view scene-enter'),book=h('div','book-art');book.append(icon(SPELLS[data.spell].icon));
  view.append(h('div','overline',reverse?'돌아오는 계절':'새로운 마법서'),book,h('h2','chapter-title',reverse?data.name+'의 길을 건너다':data.name+'의 마법서를 찾았다'),h('p','book-subtitle',data.book));
  view.append(h('p','chapter-copy',reverse?'지나온 계절의 풍경이 다른 빛으로 물든다.\n네 권의 마법서는 가방 안에서 조용히 빛난다.':'책장을 펼치자 '+SPELLS[data.spell].name+'의 문장이 떠오른다.\n새 마법은 기술 칸에 자리가 있으면 바로 배우고, 이후 보상에도 나타난다.'));
  const steps=h('div','journey-steps');ROUTE.forEach((name,i)=>steps.append(h('span','journey-step'+(i<=state.stage?' done':'')+(i===state.stage?' current':''),SEASONS[name].mark)));view.append(steps);
  const next=ROUTE[state.stage+1];view.append(button(next?SEASONS[next].name+'으로 걸어가기':'마지막 장의 문턱으로','primary',()=>dispatch({type:'travel'}),'arrow'));
  return view;
}
function deathView() {
  const view=h('section','chapter-view death-view scene-enter'),mark=h('div','death-mark');mark.append(icon('clock'));
  view.append(mark,h('div','overline','회귀'),h('h2','chapter-title','시간은, 처음의 봄으로'),h('p','chapter-copy','손끝의 작은 불씨가 꺼졌다.\n마법서도, 은화도, 이 여정에서 얻은 힘도\n시간 속으로 조용히 흩어진다.\n\n누구도 지나간 여정을 기억하지 못한다.\n오직 화면 너머의 당신만이.'),button('첫 번째 봄에서 눈뜨기','primary',()=>dispatch({type:'restart',seed:freshSeed()}),'clock'));
  return view;
}
function thresholdView() {
  const view=h('section','chapter-view scene-enter'),mark=h('div','death-mark');mark.append(icon('book'));
  view.append(mark,h('div','overline','마지막 장'),h('h2','chapter-title','아직 펼쳐지지 않은 마지막 장'),h('p','chapter-copy','사계절의 길을 모두 건넜다.\n이 다음에 펼쳐질 마지막 이야기는\n아직 이 책에 쓰이지 않았다.'),button('계절의 여정 돌아보기','secondary',showMap,'map'));
  return view;
}
let renderedSceneKey='';
function render() {
  const key=inJourney&&state?[state.id,state.stage,state.node,state.scene].join(':'):'title';
  const changed=key!==renderedSceneKey;renderedSceneKey=key;
  setBackground();renderHud();renderNav();
  const view=$('view');view.replaceChildren();
  if(!inJourney||!state)view.append(titleView());
  else if(state.scene==='story')view.append(storyView());
  else if(state.scene==='outcome')view.append(experience.outcomeView());
  else if(state.scene==='battle')view.append(battleView());
  else if(state.scene==='reward')view.append(rewardView());
  else if(state.scene==='chapter')view.append(chapterView());
  else if(state.scene==='death')view.append(deathView());
  else if(state.scene==='threshold')view.append(thresholdView());
  sound.change(theme());
  if(changed){$('game').scrollTop=0;$('game').scrollLeft=0;window.scrollTo({top:0,left:0,behavior:'instant'});}
}
const pause=duration=>new Promise(resolve=>setTimeout(resolve,settings.reduced?Math.min(duration,35):settings.fast?duration*.55:duration));
function flash(target,cls='hit-flash') { const element=document.querySelector(target==='enemy'?'#arena .enemy-portrait .sprite':'#arena .caster-foreground');if(!element)return;element.classList.remove(cls);void element.offsetWidth;element.classList.add(cls);setTimeout(()=>element.classList.remove(cls),650); }
function placeBattleEffect(element,target,vertical=.45){
  const arena=$('arena'),actor=document.querySelector('#arena .'+(target==='enemy'?'enemy':'caster-foreground'));if(!arena||!actor)return;
  let frame=target==='enemy'?actor.parentElement:actor,r=frame.getBoundingClientRect(),x=target==='enemy'?.72:.48,y=.38;
  if(r.y+r.height*y<90||r.y+r.height*y>innerHeight-30){frame=document.querySelector('.'+(target==='enemy'?'enemy':'player')+'-health');if(frame){r=frame.getBoundingClientRect();x=.5;y=.5;}}
  const a=arena.getBoundingClientRect();element.style.left=(r.x-a.x+r.width*x)+'px';element.style.top=(r.y-a.y+r.height*y)+'px';

}
function floating(amount,target,heal=false,details={}) {
  const arena=$('arena');if(!arena)return;
  const number=h('span','damage-float'+(target==='player'?' player-damage':'')+(heal?' heal-float':'')+(details.critical?' critical':''),details.dodge?'회피':amount===0?'막음':(heal?'+':'−')+amount);
  if(details.hit)number.style.marginLeft=(details.hit*25-20)+'px';
  if(details.critical)number.append(h('small','critical-label','치명'));
  number.dataset.started=String(performance.now());arena.append(number);placeBattleEffect(number,target,.35);setTimeout(()=>number.remove(),settings.reduced?250:850);
}
async function animate(events,before) {
  const line=(text,tone,symbol)=>experience.appendCombatLine(text,tone,symbol);
  for(const event of events) {
    if(event.type==='cast') {
      const caster=document.querySelector('.caster-foreground');if(caster){const light=h('span','cast-spark');caster.append(light);setTimeout(()=>light.remove(),190);}
      line(SPELLS[event.spell].name,'hero',SPELLS[event.spell].icon);sound.effect(event.spell==='bloom'?'heal':'cast');flash('hero','cast-glow');
      if(SPELLS[event.spell].base>0&&$('arena')) {const pulse=h('div','skill-pulse '+(SPELLS[event.spell].kind==='blade'?'blade-pulse':event.spell==='frost'?'frost-pulse':SPELLS[event.spell].talent==='alchemist'?'device-pulse':SPELLS[event.spell].talent==='necromancer'?'curse-pulse':SPELLS[event.spell].icon==='fire'?'fire-pulse':'magic-pulse'));pulse.append(icon(SPELLS[event.spell].icon));$('arena').append(pulse);placeBattleEffect(pulse,'enemy');setTimeout(()=>pulse.remove(),280);await pause(150);}
    } else if(event.type==='hit') {
      floating(event.amount,event.target,false,event);flash(event.target==='enemy'?'enemy':'hero');
      if(event.target==='enemy'&&$('arena')){const impact=h('div','spell-impact');$('arena').append(impact);placeBattleEffect(impact,'enemy');setTimeout(()=>impact.remove(),350);}
      sound.effect(event.target==='enemy'?'enemy-hit':'player-hit');
      experience.updateHealth(event.target,event.hp,event.target==='enemy'?before.battle.maxHp:before.player.maxHp);
      const subject=event.target==='enemy'?(event.label||'공격'):(event.poison?'포자독':event.hits>1?'적의 연타 '+((event.hit||0)+1)+'/'+event.hits:'적의 공격');
      line((event.absorbed?'막음 '+event.absorbed+' · ':'')+(event.critical?'치명 ':'')+'−'+event.amount,event.target==='enemy'?'hero':'enemy',event.absorbed?'shield':event.target==='enemy'?'sword':'heart');
      await pause(event.hits>1?85:110);
    } else if(event.type==='enemyAttack') {line(event.text,'enemy','sword');flash('enemy','enemy-intent-flash');sound.effect('impact');await pause(110);}
    else if(event.type==='enemyHeal'){line('흡수 +'+event.amount,'enemy','heart');floating(event.amount,'enemy',true);experience.updateHealth('enemy',event.hp,before.battle.maxHp);sound.effect('heal');await pause(80);}
    else if(event.type==='dodge'){line('회피','hero','wind');floating(0,'player',false,{dodge:true});sound.effect('guard');await pause(80);}
    else if(event.type==='enemyPrepare')line('준비','enemy','clock');
    else if(event.type==='priority')line('우선권 · 적 행동 전','hero','clock');
    else if(event.type==='stun')line('행동 저지','hero','wind');
    else if(event.type==='guard') {line(event.spellShield?'보호막':'방어','hero','shield');flash('hero','guard-glow');sound.effect('guard');await pause(75);}
    else if(event.type==='focus') {line(event.priority?'집중 · 우선권':'다음 공격 ↑','hero','spark');flash('hero','guard-glow');sound.effect('focus');await pause(85);}
    else if(event.type==='heal') {line('+'+event.amount,'heal','heart');floating(event.amount,'player',true);experience.updateHealth('player',event.hp,before.player.maxHp);flash('hero','heal-glow');sound.effect('heal');await pause(80);}
    else if(event.type==='choice')sound.effect('choice');
    else if(event.type==='reward'||event.type==='victory')sound.effect('reward');
    else if(event.type==='book')sound.effect('upgrade');
    else if(event.type==='boss')sound.effect('boss-intro');
    else if(event.type==='death') {sound.effect('death-sfx');await pause(280);}
    else if(event.type==='rewind') {const ring=h('div','rewind-ring');ring.append(icon('clock'));$('game').append(ring);sound.effect('rewind');await pause(540);ring.remove();}
    else if(event.type==='upgrade') {sound.effect('upgrade');toast('불씨에 새로운 힘이 깃들었습니다.');await pause(80);}
    else if(event.type==='itemGain') {sound.effect('reward');toast('약초 '+event.amount+'묶음을 챙겼습니다.');}
    else if(event.type==='item')sound.effect('heal');
  }
}
async function dispatch(action) {
  if(busy)return;
  if(stale){toast('다른 창에서 여정이 진행됐어요. 타이틀로 돌아가 최신 여정을 불러와주세요.');return;}
  busy=true;const before=state;sound.unlock();
  try {
    const result=step(state,action);state=result.state;inJourney=true;persist();
    for(const element of $('view').querySelectorAll('button'))element.disabled=true;
    $('game').classList.add('input-locked');
    await animate(result.events,before);busy=false;$('game').classList.remove('input-locked');
    const floatingNumbers=state.scene==='battle'?[...document.querySelectorAll('#arena .damage-float')].slice(-8):[];
    render();
    for(const number of floatingNumbers){const age=performance.now()-Number(number.dataset.started);if(age<850&&$('arena')){number.style.animationDelay=(-age)+'ms';$('arena').append(number);}}
    if(result.events.some(event=>event.type==='boss'))document.querySelector('.enemy')?.classList.add('boss-enter');
  } catch(error) {busy=false;$('game').classList.remove('input-locked');toast(error.message);render();}
}
function openModal(title) {
  $('modal').dataset.kind='default';
  const inner=h('div','modal-inner'),head=h('div','modal-head'),heading=h('h2','',title);heading.id='modal-title';
  const close=button('','icon-button',()=>$('modal').close(),'close');close.setAttribute('aria-label','닫기');head.append(heading,close);inner.append(head);$('modal-content').replaceChildren(inner);if(!$('modal').open)$('modal').showModal();return inner;
}
function confirmModal(title,text,label,handler) {const inner=openModal(title);inner.append(h('p','chapter-copy',text));const confirm=button(label,'primary',()=>{$('modal').close();handler();});confirm.style.marginTop='24px';inner.append(confirm);}
function showSettings() {
  sound.unlock();const inner=openModal('여정의 설정');
  for(const [key,label] of [['music','배경음악'],['effects','효과음']]) {
    const row=h('div','settings-row'),labelLine=h('label','settings-label'),value=h('span','',Math.round(settings[key]*100)+'%');labelLine.htmlFor='volume-'+key;labelLine.append(h('span','',label),value);
    const input=h('input');input.id='volume-'+key;input.type='range';input.min='0';input.max='100';input.value=String(settings[key]*100);input.oninput=()=>{settings[key]=Number(input.value)/100;value.textContent=input.value+'%';saveSettings();};row.append(labelLine,input);inner.append(row);
  }
  for(const [key,label] of [['muted','모든 소리 끄기'],['reduced','움직임 줄이기'],['fast','빠른 전투 연출']]) {
    const row=h('label','toggle-row',label),input=h('input');input.type='checkbox';input.checked=settings[key];input.onchange=()=>{settings[key]=input.checked;saveSettings();};row.append(input);inner.append(row);
  }
  inner.append(h('p','muted-note','진행은 이 기기의 브라우저에 자동으로 저장됩니다. 다른 기기로 옮기거나 브라우저 데이터를 지우기 전에는 여정 파일을 보관해주세요.'));
  const saves=h('div','save-actions');saves.append(button('여정 파일 보관','small-button',exportSave),button('여정 파일 불러오기','small-button',importSave));inner.append(saves);
  inner.append(h('p','account-note','Google·Apple 계정 백업은 아직 연결되지 않았습니다. 현재 기기에서 진행하거나 여정 파일을 보관할 수 있습니다.'));
  inner.append(button('숲의 작은 상점','secondary',showShop,'coin'),button('구매 권한 복원','secondary',restorePurchases,'coin'),h('p','account-note','실제 결제·광고와 구매 검증 서비스는 아직 연결되지 않았습니다.'));
  if(state)inner.append(button('타이틀로 돌아가기','secondary',()=>{if(busy)return;$('modal').close();inJourney=false;render();}));
}
function showMap() {
  const inner=openModal('계절의 길'),list=h('div','map-list');
  ROUTE.forEach((name,index)=>{const row=h('div','map-row'+(state&&state.completed.includes(index)?' done':'')+(state&&state.stage===index?' current':''));row.append(h('span','map-step',String(index+1).padStart(2,'0')),h('span','',SEASONS[name].mark),h('span','map-label',SEASONS[name].name+(index>=4?' · 거슬러 가는 길':'')));if(state?.completed.includes(index))row.append(icon('check'));list.append(row);});
  const final=h('div','map-row');final.append(h('span','map-step','09'),h('span','','✧'),h('span','map-label','최종 보스 · 마지막 장'));list.append(final);inner.append(list);
}
function showBooks() {
  const inner=openModal('네 권의 마법서'),grid=h('div','books-grid');
  for(const [name,season] of Object.entries(SEASONS)) {const owned=state?.player.books.includes(name),tile=h('div','book-tile'+(owned?' owned':''));tile.append(icon(SPELLS[season.spell].icon),h('p','',owned?season.book:season.name+'의 마법서'),h('p','',owned?SPELLS[season.spell].name:'아직 발견하지 못했다'));grid.append(tile);}
  inner.append(grid,h('p','muted-note','마법서는 이번 여정에서만 함께합니다. 불씨가 꺼지면 첫 번째 봄부터 다시 찾아야 합니다.'));
}
function showBag() {
  if(!state)return;const p=state.player,inner=openModal('빌드와 여행 가방'),grid=h('div','stats-grid');
  inner.append(h('h3','',talentOf(state).name+' · Lv.'+(p.level||1)),h('p','account-note',talentOf(state).signature));
  inner.append(h('h3','skill-list-heading','조합 연구'));
  for(const synergy of SYNERGIES.filter(s=>s.talent===state.talent)){const done=hasSynergy(state,synergy.id),row=h('div','build-skill');row.append(icon(done?'check':synergy.icon),h('strong','',synergy.name+(done?' · 완성':'')),h('p','',synergyProgress(state,synergy).map(p=>SPELLS[p.id].name+' '+p.level+'/'+p.need).join(' · ')),h('p','',synergy.effect));inner.append(row);}
  const equipment=state.inventory.filter(id=>EQUIPMENT[id]);if(equipment.length)inner.append(h('p','account-note','장비 · '+equipment.map(id=>EQUIPMENT[id].title).join(', ')));
  for(const [kind,title] of [['actives','사용 중인 기술'],['passives','함께하는 패시브']]){inner.append(h('h3','skill-list-heading',title));for(const [id,level] of Object.entries(state.build?.[kind]||{})){const row=h('div','build-skill');row.append(icon(SPELLS[id].icon),h('strong','',SPELLS[id].name+' Lv.'+level),h('p','',SPELLS[id].description));inner.append(row);}}
  for(const [symbol,text] of [['fire','공격 숙련 '+p.fireball],['spark','마력 '+p.power],['shield','방어 '+p.armor],['heart','최대 체력 '+p.maxHp],['shield','남은 방어 '+state.supplies.guard],['potion','약초 '+p.potions+'묶음'],['coin','은화 '+p.coins+'개'],['leaf','턴당 재생 '+p.regen],['spark','화상 피해 '+p.burn]]){const cell=h('div','stat-item');cell.append(icon(symbol),document.createTextNode(text));grid.append(cell);}inner.append(grid);
  if(state.perks.length)inner.append(h('p','muted-note','함께하는 힘 · '+state.perks.map(id=>REWARDS[id].title).join(', ')));
  const list=h('ul','rule-list');for(const text of ['선택한 재능의 기본 기술 하나로 시작합니다.','기술은 다섯 개, 패시브는 열 종까지. 기술과 패시브를 함께 Lv.2로 올려 조합을 완성합니다.','강공 앞에서는 방어로 피해를 줄이고, 준비 중에는 집중으로 우선권을 얻으세요.','기술 횟수와 대기 턴을 살피세요. 쉼터는 횟수를 보충하고 다음 계절은 모두 채웁니다.','약초와 회복 마법은 포자독도 치료합니다.','사망하면 회차 성장과 소지품이 사라집니다. 재능 해금 권한은 별도로 유지됩니다.'])list.append(h('li','',text));inner.append(list);
}
function exportSave() {
  if(!state||state.scene==='death'){toast('아직 보관할 여정이 없어요.');return;}
  const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),link=h('a');link.href=url;link.download='시간과-저주와-마법사-여정.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('여정 파일을 보관합니다.');
}
function importSave() {
  if(busy)return;const input=h('input');input.type='file';input.accept='.json,application/json';
  input.onchange=async()=>{const file=input.files[0];if(!file)return;try{if(file.size>100000)throw new Error('여정 파일이 너무 커요.');const saved=normalizeRun(JSON.parse(await file.text()));if(!validRun(saved))throw new Error('이 게임의 올바른 여정 파일이 아니에요.');confirmModal('여정 불러오기','현재 기기의 진행을 이 파일의 여정으로 바꿉니다.','이 여정으로 돌아가기',()=>{state=saved;stale=false;inJourney=true;persist();render();});}catch(error){toast(error.message);}};input.click();
}
$('settings').onclick=showSettings;$('settings').append(icon('settings'));
$('sound').onclick=()=>{settings.muted=!settings.muted;sound.unlock();saveSettings();};
$('home').onclick=()=>{if(busy)return;inJourney=false;if(stale)reloadLatest();render();};
$('modal').addEventListener('click',event=>{if(event.target===$('modal')){const rect=$('modal').getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)$('modal').close();}});
window.addEventListener('storage',event=>{if(event.key!==RUN_KEY)return;try{const next=event.newValue?JSON.parse(event.newValue):null;if(inJourney&&state){stale=true;toast('다른 창에서 여정이 바뀌었습니다. 타이틀에서 이어서 걷기를 선택해주세요.');}else state=validRun(next)?next:null;}catch(_){} });
document.addEventListener('pointerdown',()=>sound.unlock(),{once:true});
document.addEventListener('click',event=>{const target=event.target.closest?.('button');if(target&&!target.matches('[data-action],[data-choice],.reward-card'))sound.effect('tap');},true);

const canvas=$('atmosphere'),context=canvas.getContext('2d'),particles=Array.from({length:30},()=>({x:Math.random(),y:Math.random(),speed:.00012+Math.random()*.0003,size:1+Math.random()*2.8,phase:Math.random()*Math.PI*2}));
let animation=0,lastFrame=0,width=460,height=820;
new ResizeObserver(entries=>{const rect=entries[0].contentRect;width=rect.width;height=rect.height;const dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);context.setTransform(dpr,0,0,dpr,0,0);}).observe($('game'));
function drawAtmosphere(time) {
  if(settings.reduced||document.hidden){animation=0;context.clearRect(0,0,width,height);return;}
  animation=requestAnimationFrame(drawAtmosphere);if(time-lastFrame<33)return;const delta=Math.min(60,time-lastFrame||33);lastFrame=time;
  context.clearRect(0,0,width,height);const season=inJourney&&state?chapter(state)?.season||'spring':'spring';
  for(const p of particles){p.y+=p.speed*delta*.14;p.x+=Math.sin(time*.00015+p.phase)*.00007*delta;if(p.y>1.03)p.y=-.03;if(p.x>1.04)p.x=-.04;if(p.x<-.04)p.x=1.04;const x=p.x*width,y=p.y*height;
    context.save();context.translate(x,y);context.rotate(time*.0002+p.phase);
    if(season==='summer'){const alpha=.14+.24*(1+Math.sin(time*.0012+p.phase))/2;context.fillStyle='rgba(244,237,156,'+alpha+')';context.shadowColor='#f4eda1';context.shadowBlur=8;context.beginPath();context.arc(0,0,p.size*.65,0,Math.PI*2);context.fill();}
    else if(season==='winter'){context.fillStyle='rgba(234,247,249,.55)';context.beginPath();context.arc(0,0,p.size*.75,0,Math.PI*2);context.fill();}
    else{context.fillStyle=season==='spring'?'rgba(249,221,207,.65)':'rgba(217,162,83,.65)';context.beginPath();context.ellipse(0,0,p.size*.7,p.size*1.5,0,0,Math.PI*2);context.fill();}context.restore();
  }
}
function startAtmosphere(){if(animation)cancelAnimationFrame(animation);animation=0;if(settings.reduced){context.clearRect(0,0,width,height);return;}if(!document.hidden)animation=requestAnimationFrame(drawAtmosphere);}
document.addEventListener('visibilitychange',()=>{startAtmosphere();if(sound.context){if(document.hidden)sound.context.suspend();else sound.context.resume().catch(()=>{});}});
document.body.dataset.motion=settings.reduced?'reduced':'full';updateSoundButton();render();startAtmosphere();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register(new URL('../sw.js',import.meta.url)).catch(()=>{});
