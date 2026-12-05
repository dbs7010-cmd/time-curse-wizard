import { CHAPTERS, ENEMIES, REWARDS, ROUTE, SEASONS, SPELLS } from './content.js';
import { RUN_KEY, SETTINGS_KEY, actionAvailability, chapter, currentNode, enemyStats, fireDamage, intent, knownSpells, newRun, step, validRun } from './engine.js';
import { Soundscape } from './audio.js';

const $ = id => document.getElementById(id);
const h = (tag, cls, text) => { const element=document.createElement(tag); if(cls) element.className=cls; if(text!==undefined) element.textContent=text; return element; };
const icon = name => { const element=document.createElementNS('http://www.w3.org/2000/svg','svg'); element.setAttribute('class','icon'); element.setAttribute('aria-hidden','true'); const use=document.createElementNS('http://www.w3.org/2000/svg','use'); use.setAttribute('href','./assets/ui/icons.svg#'+name); element.append(use); return element; };
const button = (label, cls, handler, symbol) => { const element=h('button',cls); element.type='button'; if(symbol) element.append(icon(symbol)); element.append(h('span','',label)); element.addEventListener('click',handler); return element; };
const sprite = (index,cls='') => { const element=h('div','sprite '+cls); element.style.setProperty('--col',index%3); element.style.setProperty('--row',Math.floor(index/3)); element.setAttribute('aria-hidden','true'); return element; };
const freshSeed = () => crypto.getRandomValues(new Uint32Array(1))[0] || 712423;
const defaults = {music:.55,effects:.7,muted:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,fast:false};
let settings={...defaults}, state=null, inJourney=false, busy=false, stale=false, saveWarning='', toastTimer;
try { const stored=JSON.parse(localStorage.getItem(SETTINGS_KEY)); if(stored) for(const key of Object.keys(defaults)) { if(typeof stored[key]===typeof defaults[key]) settings[key]=typeof stored[key]==='number' ? Math.max(0,Math.min(1,stored[key])) : stored[key]; } } catch(_){}
try { const raw=localStorage.getItem(RUN_KEY); if(raw) { const stored=JSON.parse(raw); if(validRun(stored)) state=stored; else saveWarning='이 기기의 저장 내용을 읽지 못했어요. 새 여정을 시작할 수 있습니다.'; } } catch(_) { saveWarning='이 브라우저에서는 자동저장을 사용할 수 없어요.'; }
const sound=new Soundscape(settings);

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
  background.dataset.season=season;
  background.style.backgroundImage='url(./assets/art/'+(forest?(season==='spring'?'forest':'forest-'+season):season)+'.webp)';
  document.querySelector('.outer-art').style.backgroundImage='linear-gradient(90deg,rgba(8,25,20,.91),rgba(8,25,20,.45)),url(./assets/art/'+season+'.webp)';
  $('game').dataset.scene=inJourney&&state?state.scene:'title';
  $('game').dataset.season=season;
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
  const p=state.player, season=SEASONS[chapter(state).season], hud=h('div','hud'), top=h('div','hud-top');
  top.append(h('span','season-caption',season.mark+' '+season.name+(chapter(state).reverse?' · 거슬러 가는 계절':'')),h('span','small-label','23세 · 청년 마법사'));
  const bars=h('div','hud-bars');bars.append(meter('체력','heart',p.hp,p.maxHp,'health','player-hp'),meter('마나','drop',p.mana,p.maxMana,'mana','player-mana'));
  hud.append(top,bars);
  if(state.battle?.poison)hud.append(h('div','poison-state','포자독 · '+state.battle.poison+'턴 (턴마다 체력 3 감소)'));
  $('hud').append(hud);
}
function renderNav() {
  const nav=$('nav');nav.replaceChildren();nav.hidden=!inJourney||!state||state.scene==='death';
  if(nav.hidden)return;
  nav.append(button('계절의 길','',showMap,'map'),button('마법서 '+state.player.books.length+'/4','',showBooks,'book'),button('여행 가방','',showBag,'potion'));
}
function beginFresh() {
  if(busy)return;
  const start=()=>{state=newRun(freshSeed());inJourney=true;stale=false;persist();sound.unlock();render();};
  if(state&&state.scene!=='death'&&state.revision>0)confirmModal('새로운 여정','지금의 진행과 성장을 모두 내려놓고 첫 번째 봄에서 다시 시작합니다.','처음부터 시작',start);
  else start();
}
function reloadLatest() {
  try { const raw=localStorage.getItem(RUN_KEY);const latest=raw?JSON.parse(raw):null;state=validRun(latest)?latest:null;stale=false; } catch(_) {stale=false;}
}
function titleView() {
  const view=h('section','title-view scene-enter'), eyebrow=h('div','title-eyebrow','A TALE OF FOUR SEASONS');
  const logo=h('img','title-logo');logo.src='./assets/ui/logo.svg';logo.alt='시간과 저주와 마법사';logo.width=620;logo.height=270;
  const hero=h('div','title-hero');hero.append(sprite(0));
  const controls=h('div','title-controls');
  if(saveWarning)controls.append(h('p','save-warning',saveWarning));
  if(state&&state.scene!=='death'){
    controls.append(button('이어서 걷기','primary',()=>{reloadLatest();inJourney=Boolean(state);sound.unlock();render();},'arrow'));
    controls.append(button('새로운 여정','secondary',beginFresh));
  }else controls.append(button('새로운 여정','primary',beginFresh,'arrow'));
  const foot=h('p','title-foot','작은 불씨 · 네 권의 마법서 · 한 번의 삶');
  view.append(eyebrow,logo,h('p','title-tagline','계절을 건너, 저주의 끝으로.'),hero,controls,foot);
  return view;
}
function storyView() {
  const node=currentNode(state), stage=h('div','story-stage');stage.append(h('div','location',node.location),sprite(0,'hero'));
  if(node.npc!==undefined)stage.append(sprite(node.npc,'npc'));
  const panel=h('section','story-panel'), prose=h('div','prose');
  panel.append(h('div','scene-index','CHAPTER '+String(state.stage+1).padStart(2,'0')+' / '+String(state.node+1).padStart(2,'0')),h('h2','story-title',node.title));
  if(state.lastResult)panel.append(h('div','previous-result',state.lastResult));
  for(const text of node.text)prose.append(h('p','',text));panel.append(prose);
  const choices=h('div','choices');
  node.choices.forEach((choice,index)=>{
    const element=h('button','choice');element.type='button';element.dataset.choice=String(index);
    const label=h('span');label.append(h('span','choice-label',choice.label),h('span','choice-detail',choice.detail));element.append(label,icon('arrow'));
    element.disabled=Boolean(choice.requires?.coins>state.player.coins);element.onclick=()=>dispatch({type:'choose',index});choices.append(element);
  });panel.append(choices);
  const fragment=document.createDocumentFragment();fragment.append(stage,panel);return fragment;
}
function actionButton(id,learned=false) {
  const p=state.player;
  const config=SPELLS[id]||({guard:{name:'몸을 낮추기',icon:'shield'},focus:{name:'불씨에 집중',icon:'spark'},potion:{name:'약초 쓰기',icon:'potion'}}[id]);
  const element=h('button','action'+(id==='fireball'?' fire-action':''));element.type='button';element.dataset.action=id;
  const symbol=h('span','action-symbol');symbol.append(icon(config.icon));const label=h('span');
  let detail=id==='guard'?'피해 70% 감소 · 마나 +2':id==='focus'?'마나 +4 · 보호막 3':id==='potion'?'체력 +34 · 해독 · '+p.potions+'개':'마나 '+config.cost;
  if(id==='fireball')detail+=' · 위력 '+fireDamage(state);
  else if(SPELLS[id])detail+=' · '+config.short;
  const unavailable=actionAvailability(state,id);
  if(state.battle.cooldowns[id]>0)detail=state.battle.cooldowns[id]+'턴 후 사용 가능';
  label.append(h('span','action-name',config.name),h('span','action-cost',detail));element.append(symbol,label);
  element.disabled=Boolean(unavailable);if(unavailable)element.title=unavailable;
  element.onclick=()=>dispatch({type:'battle',id});return element;
}
function battleView() {
  const b=state.battle, enemy=enemyStats(state), move=intent(state), arena=h('div','battle-stage');arena.id='arena';arena.setAttribute('aria-label',enemy.name+'와 전투');
  const heading=h('div','enemy-heading');if(enemy.boss)heading.append(h('div','boss-caption','GUARDIAN OF THE SEASON'));
  heading.append(h('h2','enemy-name',enemy.name));
  const track=h('div','enemy-meter'), fill=h('div','enemy-meter-fill');fill.style.width=(b.hp/b.maxHp*100)+'%';track.append(fill);
  const text=h('div','enemy-health-text',b.hp+' / '+b.maxHp);text.id='enemy-hp';heading.append(track,text);
  arena.append(heading,sprite(0,'hero'),sprite(enemy.sprite,'enemy'+(enemy.boss?' boss':'')));
  const statuses=h('div','enemy-status');if(b.burn)statuses.append(h('span','status-pill','화상 '+b.burn+' · '+b.burnTurns+'턴'));if(b.enemyShield)statuses.append(h('span','status-pill','보호막 '+b.enemyShield));if(b.shield)statuses.append(h('span','status-pill','내 보호막 '+b.shield));arena.append(statuses);
  const panel=h('section','battle-panel'), intentPanel=h('div','intent'+(move.heavy?' heavy':'')), desc=h('div');
  intentPanel.append(icon(move.heavy?'fire':move.preparing?'spark':'shield'));
  desc.append(h('div','intent-name','다음 행동 · '+move.name),h('div','intent-detail',move.preparing?'힘을 모은다 · 이때 공격하거나 준비하세요.':(move.hits>1?move.damage+' 피해 × '+move.hits+'회':move.damage+' 피해')+(move.poison?' · 포자독':'')+(move.heavy?' · 방어 권장':'')));
  intentPanel.append(desc,h('span','turn-label','TURN '+b.turn));panel.append(intentPanel);
  const log=h('div','battle-log');log.setAttribute('role','status');log.setAttribute('aria-live','polite');
  if(b.log.length)for(const line of b.log.slice(-2))log.append(h('p','',line));else log.append(h('p','',enemy.description),h('p','',enemy.boss?'수호자가 큰 공격을 예고하면 몸을 낮춰보세요.':'적의 다음 행동은 매 턴 미리 표시됩니다.'));
  panel.append(log);const actions=h('div','actions');for(const id of ['fireball','guard','focus','potion'])actions.append(actionButton(id));panel.append(actions);
  const learned=knownSpells(state).filter(id=>id!=='fireball');if(learned.length){const spells=h('div','learned-actions');for(const id of learned)spells.append(actionButton(id,true));panel.append(spells);}
  panel.append(h('p','battle-hint','방어와 집중은 마법이 아닙니다. 행동할 때마다 적도 한 번 행동합니다.'));
  const fragment=document.createDocumentFragment();fragment.append(arena,panel);return fragment;
}
function rewardView() {
  const view=h('section','reward-view scene-enter');view.append(h('div','reward-symbol','✧'),h('div','overline',state.reward.boss?'THE FOREST FALLS SILENT':'A SMALL GIFT FROM THE FOREST'),h('h2','reward-title','여정에 남은 작은 선물'),h('p','reward-text','이번 여정에서 함께할 힘을 하나 고르세요.\n은화 '+(state.reward.boss?'20':'7')+'개를 얻었습니다.'));
  const cards=h('div','reward-cards');state.reward.offers.forEach((id,index)=>{
    const reward=REWARDS[id],card=h('button','reward-card');card.type='button';card.dataset.reward=id;
    const label=h('span');label.append(h('span','reward-kind',reward.kind),h('span','reward-name',reward.title),h('span','reward-description',reward.text));card.append(icon(reward.icon),label);card.onclick=()=>dispatch({type:'take',index});cards.append(card);
  });view.append(cards);return view;
}
function chapterView() {
  const season=chapter(state).season, data=SEASONS[season], reverse=chapter(state).reverse,view=h('section','chapter-view scene-enter'),book=h('div','book-art');book.append(icon(SPELLS[data.spell].icon));
  view.append(h('div','overline',reverse?'A SEASON PASSED THROUGH':'A PAGE AWAKENS'),book,h('h2','chapter-title',reverse?data.name+'의 길을 건너다':data.name+'의 마법서를 찾았다'),h('p','book-subtitle',data.book));
  view.append(h('p','chapter-copy',reverse?'지나온 계절의 풍경이 다른 빛으로 물든다.\n네 권의 마법서는 가방 안에서 조용히 빛난다.':'책장을 펼치자 '+SPELLS[data.spell].name+'의 문장이 떠오른다.\n새 마법은 이제 전투에서 사용할 수 있다.'));
  const steps=h('div','journey-steps');ROUTE.forEach((name,i)=>steps.append(h('span','journey-step'+(i<=state.stage?' done':'')+(i===state.stage?' current':''),SEASONS[name].mark)));view.append(steps);
  const next=ROUTE[state.stage+1];view.append(button(next?SEASONS[next].name+'으로 걸어가기':'마지막 장의 문턱으로','primary',()=>dispatch({type:'travel'}),'arrow'));
  return view;
}
function deathView() {
  const view=h('section','chapter-view death-view scene-enter'),mark=h('div','death-mark');mark.append(icon('clock'));
  view.append(mark,h('div','overline','WHEN THE EMBER GOES OUT'),h('h2','chapter-title','시간은, 처음의 봄으로'),h('p','chapter-copy','손끝의 작은 불씨가 꺼졌다.\n마법서도, 은화도, 이 여정에서 얻은 힘도\n시간 속으로 조용히 흩어진다.\n\n누구도 지나간 여정을 기억하지 못한다.\n오직 화면 너머의 당신만이.'),button('첫 번째 봄에서 눈뜨기','primary',()=>dispatch({type:'restart',seed:freshSeed()}),'clock'));
  return view;
}
function thresholdView() {
  const view=h('section','chapter-view scene-enter'),mark=h('div','death-mark');mark.append(icon('book'));
  view.append(mark,h('div','overline','AT THE THRESHOLD'),h('h2','chapter-title','아직 펼쳐지지 않은 마지막 장'),h('p','chapter-copy','사계절의 길을 모두 건넜다.\n이 다음에 펼쳐질 마지막 이야기는\n아직 이 책에 쓰이지 않았다.'),button('계절의 여정 돌아보기','secondary',showMap,'map'));
  return view;
}
function render() {
  setBackground();renderHud();renderNav();
  const view=$('view');view.replaceChildren();
  if(!inJourney||!state)view.append(titleView());
  else if(state.scene==='story')view.append(storyView());
  else if(state.scene==='battle')view.append(battleView());
  else if(state.scene==='reward')view.append(rewardView());
  else if(state.scene==='chapter')view.append(chapterView());
  else if(state.scene==='death')view.append(deathView());
  else if(state.scene==='threshold')view.append(thresholdView());
  sound.change(theme());
}
const pause=duration=>new Promise(resolve=>setTimeout(resolve,settings.reduced?Math.min(duration,35):settings.fast?duration*.55:duration));
function flash(target,cls='hit-flash') { const element=document.querySelector('#arena .'+target);if(!element)return;element.classList.remove(cls);void element.offsetWidth;element.classList.add(cls);setTimeout(()=>element.classList.remove(cls),650); }
function floating(amount,target,heal=false) {
  const arena=$('arena');if(!arena)return;const number=h('span','damage-float'+(target==='player'?' player-damage':'')+(heal?' heal-float':''),(heal?'+':amount===0?'':'−')+amount);arena.append(number);setTimeout(()=>number.remove(),settings.reduced?250:850);
}
async function animate(events,before) {
  for(const event of events) {
    if(event.type==='cast') {
      sound.effect(event.spell==='bloom'?'heal':'cast');
      flash('hero','cast-glow');
      if(event.spell!=='bloom'&&$('arena')) { const orb=h('div','projectile'+(event.spell==='frost'?' ice':event.spell==='gale'?' wind':''));$('arena').append(orb);setTimeout(()=>orb.remove(),450);await pause(260); }
    } else if(event.type==='hit') {
      floating(event.amount,event.target);flash(event.target==='enemy'?'enemy':'hero');
      if(event.target==='enemy'&&$('arena')){const impact=h('div','spell-impact');$('arena').append(impact);setTimeout(()=>impact.remove(),450);}
      sound.effect(event.target==='enemy'?'enemy-hit':'player-hit');
      if(event.target==='enemy') { const fill=document.querySelector('.enemy-meter-fill');if(fill)fill.style.width=(event.hp/before.battle.maxHp*100)+'%';if($('enemy-hp'))$('enemy-hp').textContent=event.hp+' / '+before.battle.maxHp; }
      else if($('player-hp'))$('player-hp').textContent=event.hp+' / '+before.player.maxHp;
      await pause(event.poison?90:170);
    } else if(event.type==='enemyAttack') { flash('enemy','attack-lunge');sound.effect('impact');await pause(180); }
    else if(event.type==='guard') { flash('hero','guard-glow');sound.effect('guard');await pause(80); }
    else if(event.type==='focus') { flash('hero','guard-glow');sound.effect('focus');await pause(150); }
    else if(event.type==='heal') { floating(event.amount,'player',true);flash('hero','heal-glow');sound.effect('heal');await pause(110); }
    else if(event.type==='choice')sound.effect('choice');
    else if(event.type==='reward'||event.type==='victory')sound.effect('reward');
    else if(event.type==='book')sound.effect('upgrade');
    else if(event.type==='boss')sound.effect('boss-intro');
    else if(event.type==='death') { sound.effect('death-sfx');await pause(280); }
    else if(event.type==='rewind') { const ring=h('div','rewind-ring');ring.append(icon('clock'));$('game').append(ring);sound.effect('rewind');await pause(540);ring.remove(); }
    else if(event.type==='upgrade') { sound.effect('upgrade');toast('불씨에 새로운 힘이 깃들었습니다.');await pause(80); }
    else if(event.type==='itemGain') { sound.effect('reward');toast('약초 '+event.amount+'묶음을 챙겼습니다.'); }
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
    await animate(result.events,before);busy=false;$('game').classList.remove('input-locked');render();
    if(result.events.some(event=>event.type==='boss'))document.querySelector('.enemy')?.classList.add('boss-enter');
  } catch(error) {busy=false;$('game').classList.remove('input-locked');toast(error.message);render();}
}
function openModal(title) {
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
  if(!state)return;const p=state.player,inner=openModal('여행 가방'),grid=h('div','stats-grid');
  for(const [symbol,text] of [['fire','불꽃 위력 '+fireDamage(state)],['shield','방어 '+p.armor],['heart','최대 체력 '+p.maxHp],['drop','최대 마나 '+p.maxMana],['potion','약초 '+p.potions+'묶음'],['coin','은화 '+p.coins+'개'],['leaf','턴당 재생 '+p.regen],['spark','화상 피해 '+p.burn]]){const cell=h('div','stat-item');cell.append(icon(symbol),document.createTextNode(text));grid.append(cell);}inner.append(grid);
  if(state.perks.length)inner.append(h('p','muted-note','함께하는 힘 · '+state.perks.map(id=>REWARDS[id].title).join(', ')));
  const list=h('ul','rule-list');for(const text of ['시작 마법은 파이어볼 하나입니다.','큰 공격 앞에서는 방어로 피해를 줄일 수 있습니다.','집중과 방어는 마나를 회복하는 일반 행동입니다.','약초와 봄의 숨결은 포자독도 치료합니다.','사망하면 모든 성장과 소지품이 사라집니다.'])list.append(h('li','',text));inner.append(list);
}
function exportSave() {
  if(!state||state.scene==='death'){toast('아직 보관할 여정이 없어요.');return;}
  const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),link=h('a');link.href=url;link.download='시간과-저주와-마법사-여정.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('여정 파일을 보관합니다.');
}
function importSave() {
  if(busy)return;const input=h('input');input.type='file';input.accept='.json,application/json';
  input.onchange=async()=>{const file=input.files[0];if(!file)return;try{if(file.size>100000)throw new Error('여정 파일이 너무 커요.');const saved=JSON.parse(await file.text());if(!validRun(saved))throw new Error('이 게임의 올바른 여정 파일이 아니에요.');confirmModal('여정 불러오기','현재 기기의 진행을 이 파일의 여정으로 바꿉니다.','이 여정으로 돌아가기',()=>{state=saved;stale=false;inJourney=true;persist();render();});}catch(error){toast(error.message);}};input.click();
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
