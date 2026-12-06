import { step, intent, knownSpells, actionAvailability } from '../src/engine.js';
import { SKILLS, rewardInfo, skillSummary } from '../src/skills.js';
import { remainingUses, maxUses } from '../src/resources.js';
import { Soundscape } from '../src/audio.js';
import { createTrial } from './fixture.js';
import { createRenderer } from './scene.js';
import { GLYPHS, ICONS } from './assets.js';

const $=selector=>document.querySelector(selector);
const h=(tag,cls='',text='')=>{const node=document.createElement(tag);node.className=cls;if(text)node.textContent=text;return node;};
function icon(name,glyph=false){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),use=document.createElementNS(svg.namespaceURI,'use');
  svg.setAttribute('viewBox',glyph?'0 0 48 48':'0 0 24 24');svg.setAttribute('aria-hidden','true');
  if(glyph)svg.classList.add('spell-emblem');use.setAttribute('href',(glyph?GLYPHS:ICONS)+'#'+name);svg.append(use);return svg;
}
const settings={muted:false,music:.16,effects:.45,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,fast:false};
const sound=new Soundscape(settings);
sound.desired='boss';
let state=createTrial(),busy=true,selected=null,history=[],notice='',lastEnemyHp=154;
const renderer=createRenderer($('#render-host'),{motion:()=>!settings.reducedMotion,speed:()=>settings.fast?2:1});
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,settings.reducedMotion?0:ms/(settings.fast?2:1)));
const actionNames={guard:'방어',focus:'집중',potion:'약초'};
const actionIcons={guard:'shield',focus:'spark',potion:'potion'};
const symbols={fire:'ember',shield:'ward',leaf:'leaf',spark:'star',sword:'blade'};

function button(label,cls,run){const node=h('button',cls,label);node.type='button';node.onclick=run;return node;}
function dialog(title){$('#dialog-title').textContent=title;$('#dialog-content').replaceChildren();$('#details').showModal();return $('#dialog-content');}
$('#dialog-close').onclick=()=>$('#details').close();
$('#details').onclick=event=>{if(event.target===$('#details')){const r=event.target.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)event.target.close();}};
$('#settings-open').replaceChildren(icon('settings'));
$('#history-open').replaceChildren(icon('clock'));
$('#dialog-close').replaceChildren(icon('close'));

function health(target,hp,max){
  const line=h('div','health-line');line.id=target+'-health';
  line.setAttribute('role','meter');line.setAttribute('aria-label',target==='enemy'?'적 체력':'마법사 체력');
  line.setAttribute('aria-valuemin','0');line.setAttribute('aria-valuemax',max);line.setAttribute('aria-valuenow',hp);
  const track=h('div','bar '+target+'-bar'),fill=h('div','bar-fill');fill.style.width=(100*hp/max)+'%';track.append(fill);
  const value=h('span','hp-value',hp+' / '+max);value.id=target+'-hp';line.append(track,value);return line;
}
function updateHealth(target,hp){
  const line=$('#'+target+'-health');if(!line)return;
  const max=Number(line.getAttribute('aria-valuemax'));
  line.setAttribute('aria-valuenow',hp);line.querySelector('.bar-fill').style.width=(100*hp/max)+'%';
  $('#'+target+'-hp').textContent=hp+' / '+max;
}
function status(symbol,text,label){const chip=h('span','status-item');chip.append(icon(symbol),h('span','',String(text)));chip.setAttribute('aria-label',label);chip.title=label;return chip;}
function renderStatus(){
  const enemy=$('#enemy-status'),player=$('#player-status');enemy.replaceChildren();player.replaceChildren();
  const title=h('div','identity');title.append(h('h2','','꽃뿔의 수호자'),h('span','turn-count',state.battle?'T'+state.battle.turn:'봄 · 01'));
  const enemyStates=h('div','status-list');
  if(state.battle?.burnTurns)enemyStates.append(status('fire',state.battle.burn+'·'+state.battle.burnTurns,'화상 '+state.battle.burn+' · '+state.battle.burnTurns+'턴'));
  if(state.battle?.enemyShield)enemyStates.append(status('shield',state.battle.enemyShield,'적 보호막 '+state.battle.enemyShield));
  if(enemyStates.childElementCount)title.append(enemyStates);
  enemy.append(title,health('enemy',state.battle?.hp??lastEnemyHp,154));
  if(state.scene==='battle'){
    const move=intent(state),forecast=button('','forecast',()=>{
      const content=dialog(move.tier+' · '+move.name);
      content.append(h('p','',move.preparing?'다음 행동 뒤 보호막 '+move.shield+' 획득. 집중하면 다음 행동 우선권.':move.damage+' 피해'+(move.hits>1?' × '+move.hits:'')+' · 방어로 받는 피해 70% 감소.'));
      if(move.enraged)content.append(h('p','','격노 · 공격 패턴 변화'));
    });
    forecast.dataset.tier=move.tier;forecast.dataset.resolving=String(busy);forecast.disabled=busy;
    forecast.setAttribute('aria-label','다음 공격 · '+move.tier+' · '+move.name);
    forecast.append(icon(move.preparing?'clock':move.heavy?'fire':'sword'),h('span','tier',move.tier),h('span','move-name',move.name),h('span','move-value',move.preparing?'보호막 '+move.shield:move.damage+(move.hits>1?' × '+move.hits:'')));
    enemy.append(forecast);
  }
  const name=h('div','identity'),states=h('div','status-list');name.append(h('h2','','마법사'));
  if(state.battle?.shield)states.append(status('shield',state.battle.shield,'보호막 '+state.battle.shield));
  if(state.battle?.focused)states.append(status('spark','↑','다음 공격 +20%'));
  if(state.battle?.priority)states.append(status('clock','1','다음 행동 우선권'));
  name.append(states);player.append(name,health('player',state.scene==='death'?state.player.maxHp:state.player.hp,state.player.maxHp));
}
function renderLog(lines){
  const feed=$('#turn-log');feed.replaceChildren();
  for(const line of lines.slice(-2)){const p=h('p');p.append(icon(line.icon||'spark'),h('span','',line.text));feed.append(p);}
  if(!feed.childElementCount)feed.append(h('p','','예고를 읽고 행동을 선택하세요.'));
}
function showSkill(id){
  const content=dialog(SKILLS[id].name);
  content.append(h('p','',skillSummary(state,id).split(' · ').filter((part,i,parts)=>parts.indexOf(part)===i).join(' · ')));
}
function renderActions(){
  const panel=$('#action-panel');panel.replaceChildren();
  if(state.scene!=='battle'){renderConclusion(panel);return;}
  const skills=h('div','skill-grid');skills.setAttribute('aria-label','장착한 기술');
  for(const id of knownSpells(state)){
    const data=SKILLS[id],cell=h('div','skill-cell'),action=button('','skill',()=>act({type:'battle',id}));
    action.dataset.skill=id;const remaining=remainingUses(state,id),unavailable=actionAvailability(state,id),cd=state.battle.cooldowns[id]||0;
    action.disabled=busy||Boolean(unavailable);action.title=unavailable||data.name;
    action.setAttribute('aria-label',data.name+' · '+(cd?cd+'턴 대기':Number.isFinite(remaining)?remaining+'회 남음':'무제한'));
    const emblem=icon(symbols[data.icon]||'star',true);emblem.classList.add('skill-emblem');
    const stock=h('span','skill-stock');stock.append(h('span','',Number.isFinite(remaining)?remaining+' / '+maxUses(state,id):'∞'));
    if(cd)stock.append(h('span','cooldown',' · '+cd+'턴'));
    action.append(emblem,h('span','skill-name',data.name),stock);
    const info=button('i','skill-info',()=>showSkill(id));info.setAttribute('aria-label',data.name+' 설명');info.disabled=busy;
    cell.append(action,info);skills.append(cell);
  }
  const utility=h('div','utility-grid');
  for(const id of ['guard','focus','potion']){
    const action=button('','utility',()=>act({type:'battle',id}));action.dataset.skill=id;
    const stock=id==='potion'?state.player.potions:state.supplies[id];
    action.disabled=busy||Boolean(actionAvailability(state,id));action.title=actionAvailability(state,id)||{guard:'받는 피해 70% 감소',focus:'다음 공격 +20% · 준비 중인 적에게 우선권',potion:'체력 34 회복 · 해독'}[id];
    action.append(icon(actionIcons[id]),h('span','',actionNames[id]),h('small','',String(stock)));utility.append(action);
  }
  panel.append(skills,utility,h('p','input-note',notice||(busy?'행동 중…':'')));
}
function renderConclusion(panel){
  const view=h('section','conclusion');
  if(state.scene==='reward'){
    view.append(h('span','eyebrow','수호자 격파'),h('h2','','남겨진 힘'));
    const offers=h('div','reward-options');
    state.reward.offers.forEach((id,index)=>{
      const data=rewardInfo(state,id),choice=button('','reward-option',()=>{selected=index;void sound.effect('tap');renderActions();});
      choice.dataset.reward=id;choice.setAttribute('aria-pressed',String(selected===index));choice.disabled=busy;
      const copy=h('span');copy.append(h('strong','',data.title),h('small','',data.brief||data.text));choice.append(icon(data.icon),copy);offers.append(choice);
    });view.append(offers);
    const confirm=button('선택','primary',()=>act({type:'take',index:selected}));confirm.id='confirm-reward';confirm.disabled=busy||selected===null;view.append(confirm);
    const more=h('div','reward-more'),reroll=button('새로고침 · 무료 '+state.reward.rerolls,'text-button',()=>{selected=null;act({type:'reroll'});});reroll.disabled=busy||!state.reward.rerolls;reroll.id='reroll-reward';
    more.append(reroll,button('호흡 · 최대 체력 +10','text-button',()=>act({type:'restReward'})));view.append(more);
  }else if(state.scene==='death'){
    view.append(h('span','eyebrow','성장 초기화'),h('h2','','다시, 첫 번째 봄'),h('p','','마법과 장비, 선택의 흔적이 사라졌다.'));
    const retry=button('수호자 전투 재시험','primary',restart);retry.id='retry';view.append(retry);
  }else{
    view.append(h('span','eyebrow','봄의 마법서 획득'),h('h2','','숲이 길을 열었다'),h('p','','수호자 전투 시험을 마쳤습니다.'));
    const retry=button('한 번 더','primary',restart);retry.id='retry';view.append(retry);
  }
  if(notice)view.append(h('p','notice',notice));panel.append(view);
}
function render(){
  document.body.dataset.scene=state.scene;document.body.dataset.phase=busy?'resolving':'ready';
  $('#settings-open').disabled=busy;$('#history-open').disabled=busy;
  renderStatus();renderLog(state.battle?.turnLog||history.at(-1)?.lines||[]);renderActions();
}
function compactResult(events,id,move){
  const outgoing=events.filter(e=>e.type==='hit'&&e.target==='enemy').reduce((sum,e)=>sum+e.amount,0);
  const incoming=events.filter(e=>e.type==='hit'&&e.target==='player').reduce((sum,e)=>sum+e.amount,0);
  const heal=events.filter(e=>e.type==='heal').reduce((sum,e)=>sum+e.amount,0);
  return [
    {icon:SKILLS[id]?.icon||actionIcons[id]||'spark',text:(SKILLS[id]?.name||actionNames[id])+(outgoing?' · '+outgoing:heal?' · +'+heal:'')},
    {icon:move.preparing?'clock':move.heavy?'fire':'sword',text:events.some(e=>e.type==='victory')?'수호자 격파':events.some(e=>e.type==='priority')?'우선권 · 예고 유지':move.preparing?'준비':move.tier+' · '+incoming+(id==='guard'?' · 방어':'')},
  ];
}
const effectNames={cast:'cast',hit:'impact',guard:'guard',focus:'focus',heal:'heal',enemyHeal:'heal',reward:'reward',choice:'choice',upgrade:'upgrade',death:'death-sfx',rewind:'rewind',victory:'reward'};
async function act(action){
  if(busy)return;
  busy=true;notice='';void sound.unlock();
  const previous=state,move=intent(state);let result;
  try{
    result=step(previous,action);render();
    if(action.type==='battle'){
      renderLog([{icon:SKILLS[action.id]?.icon||actionIcons[action.id],text:SKILLS[action.id]?.name||actionNames[action.id]}]);
      for(const [index,event] of result.events.entries()){
        document.body.dataset.event=event.type;document.body.dataset.eventIndex=index;
        const effect=event.type==='hit'?(event.target==='player'?'player-hit':'enemy-hit'):effectNames[event.type];
        if(effect)void sound.effect(effect);
        await renderer.event(event,()=>{
          if(['hit','heal','enemyHeal'].includes(event.type)){
            updateHealth(event.target||(event.type==='heal'?'player':'enemy'),event.hp);
            $('#floating-feedback').textContent=event.amount+(event.type==='hit'?' 피해':' 회복');
          }
        });
      }
      const lines=compactResult(result.events,action.id,move);
      history.push({turn:previous.battle.turn,lines});
      lastEnemyHp=result.events.filter(event=>event.type==='hit'&&event.target==='enemy').at(-1)?.hp??previous.battle.hp;
      if(result.state.scene!=='battle')await sleep(230);
    }else{
      for(const event of result.events)if(effectNames[event.type])void sound.effect(effectNames[event.type]);
    }
    state=result.state;
    if(state.scene==='death')void sound.change('death');else if(state.scene!=='battle')void sound.change('spring');
    selected=null;
  }catch(error){notice=error.message;}
  finally{busy=false;delete document.body.dataset.event;delete document.body.dataset.eventIndex;render();}
  if(result&&previous.scene!==state.scene)$('#commands').scrollIntoView({behavior:settings.reducedMotion?'instant':'smooth',block:'start'});
}
function restart(){
  if(busy)return;renderer.clear();state=createTrial();selected=null;history=[];notice='';lastEnemyHp=154;void sound.effect('rewind');void sound.change('boss');render();
  $('#enemy-status').scrollIntoView({behavior:settings.reducedMotion?'instant':'smooth',block:'start'});
}
$('#history-open').onclick=()=>{
  const content=dialog('전투 기록');
  if(!history.length)content.append(h('p','','아직 행동하지 않았습니다.'));
  for(const entry of history){content.append(h('p','history-line','T'+entry.turn+' · '+entry.lines.map(line=>line.text).join(' / ')));}
};
$('#settings-open').onclick=()=>{
  const content=dialog('설정');
  for(const [key,label,invert] of [['muted','사운드',true],['reducedMotion','움직임 줄이기',false],['fast','전투 2배속',false]]){
    const row=h('label','',label),input=document.createElement('input');input.type='checkbox';input.checked=invert?!settings[key]:settings[key];input.dataset.setting=key;
    input.onchange=()=>{settings[key]=invert?!input.checked:input.checked;sound.update(settings);void sound.unlock();};row.append(input);content.append(row);
  }
  for(const [key,label] of [['music','음악'],['effects','효과음']]){
    const row=h('label','',label),input=document.createElement('input');input.type='range';input.min='0';input.max='1';input.step='.05';input.value=settings[key];input.setAttribute('aria-label',label+' 음량');
    input.oninput=()=>{settings[key]=Number(input.value);sound.update(settings);};row.append(input);content.append(row);
  }
  const help=button('방어·집중·약초','text-button',()=>{
    $('#dialog-title').textContent='기본 행동';content.replaceChildren(h('p','','방어 · 받는 피해 70% 감소.'),h('p','','집중 · 보호막 3, 다음 공격 +20%. 적이 준비 중이면 다음 행동 우선권.'),h('p','','약초 · 체력 34 회복, 해독.'));
  });content.append(help);
};
document.addEventListener('keydown',event=>{
  if(event.repeat||busy||$('#details').open||state.scene!=='battle'||/INPUT|SELECT|TEXTAREA/.test(event.target.tagName))return;
  const keys={1:knownSpells(state)[0],2:knownSpells(state)[1],3:knownSpells(state)[2],g:'guard',f:'focus',h:'potion'};
  if(keys[event.key]&&!actionAvailability(state,keys[event.key])){event.preventDefault();void act({type:'battle',id:keys[event.key]});}
});
try{
  await renderer.ready;$('#render-host').classList.add('ready');busy=false;render();
  // First user gesture unlocks audio. Preload after unlocking to keep later cues immediate.
  const prime=async()=>{document.removeEventListener('pointerdown',prime);document.removeEventListener('keydown',prime);await sound.unlock();for(const name of ['cast','enemy-hit','player-hit','guard','focus','heal','reward'])void sound.buffer(name,'effect').catch(()=>{});};
  document.addEventListener('pointerdown',prime,{once:true});document.addEventListener('keydown',prime,{once:true});
}catch(error){$('#action-panel').replaceChildren(h('p','error-screen',error.message));document.body.dataset.phase='error';}

// Explicit, read-only diagnostics for automated playtests. No account or mutation API.
if(new URL(location.href).searchParams.has('debug'))Object.defineProperty(window,'trialInspection',{value:Object.freeze({state:()=>structuredClone(state),audio:()=>({state:sound.context?.state||'locked',played:[...sound.played],error:sound.error}),settings:()=>({...settings})})});
