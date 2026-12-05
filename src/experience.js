import { SEASONS } from './content.js';
import { SKILLS as SPELLS,TALENTS,talentOf,rewardInfo,rewardSkill,skillLevel,skillSummary } from './skills.js';
import { actionAvailability, chapter, currentNode, enemyStats, fireDamage, intent, knownSpells,primarySkill } from './engine.js';

// Original components informed by the reference's information hierarchy, not its artwork.
export function createExperience({ getState, h, icon, sprite, emblem, portrait, button, meter, dispatch, redraw, playSound, openModal, requestReroll,refreshFree }) {
  let rewardKey = '', selected = null, replacement='';
  const statNames = {hp:'체력',maxHp:'최대 체력',mana:'마나',maxMana:'최대 마나',power:'마력',fireball:'파이어볼 레벨',armor:'방어',regen:'재생',burn:'화상',potions:'약초',coins:'은화'};
  const statIcons = {hp:'heart',maxHp:'heart',mana:'drop',maxMana:'drop',power:'spark',fireball:'fire',armor:'shield',regen:'leaf',burn:'fire',potions:'potion',coins:'coin'};
  function pill(symbol, text, tone='',label=text) {
    const element=h('span','combat-status '+tone);element.setAttribute('aria-label',label);element.title=label;element.append(icon(symbol),h('span','',text));return element;
  }
  function health(target,value,max) {
    const track=h('div','fighter-health '+target+'-health');
    track.dataset.critical=String(value<=max*.25);
    track.setAttribute('role','meter');track.setAttribute('aria-label',target==='enemy'?'적 체력':'마법사 체력');
    track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax',String(max));track.setAttribute('aria-valuenow',String(value));
    const trail=h('div','health-trail'),fill=h('div',target+'-meter-fill health-fill');
    trail.style.width=fill.style.width=(value/max*100)+'%';
    const number=h('span','health-number',value+' / '+max);number.id=target+'-hp';
    track.append(trail,fill,number);return track;
  }
  function updateHealth(target,value,max) {
    const track=document.querySelector('.'+target+'-health');if(!track)return;
    track.setAttribute('aria-valuenow',String(value));
    track.dataset.critical=String(value<=max*.25);
    track.querySelector('.health-fill').style.width=(value/max*100)+'%';
    const trail=track.querySelector('.health-trail');
    setTimeout(()=>{if(trail.isConnected)trail.style.width=(value/max*100)+'%';},120);
    document.getElementById(target+'-hp').textContent=value+' / '+max;
  }
  function renderHud() {
    const state=getState(),p=state.player,data=chapter(state),season=SEASONS[data.season];
    const hud=h('div','hud journey-hud'+(state.scene==='battle'?' battle-hud':''));
    const top=h('div','journey-heading'),identity=h('div','journey-identity');
    const name=h('div');name.append(h('strong','',season.name+' · '+String(state.stage+1).padStart(2,'0')),h('span','',talentOf(state).name+' Lv.'+(p.level||1)+(state.trial&&!['mage','spellblade'].includes(state.talent)?' · 체험':'')));
    identity.append(name);top.append(identity,pill('coin',String(p.coins)));
    const boss=button('수호자','boss-info',showBoss,'book');top.append(boss);hud.append(top);
    const progress=h('div','journey-progress'),line=h('div','journey-progress-label');
    line.append(h('span','','계절 '+(state.stage+1)+' / 8'),h('span','',Math.min(state.node+1,data.nodes.length)+' / '+data.nodes.length+' 장면'));
    const track=h('div','journey-progress-track'),fill=h('span');fill.style.width=((state.node+1)/data.nodes.length*100)+'%';track.append(fill);progress.append(line,track);hud.append(progress);
    if(state.scene!=='battle') {
      const bars=h('div','hud-bars');bars.append(meter('체력','heart',p.hp,p.maxHp,'health','player-hp'),meter('마나','drop',p.mana,p.maxMana,'mana','player-mana'));hud.append(bars);
    }
    return hud;
  }
  function outcomeView() {
    const state=getState(),node=currentNode(state),choice=node.choices[state.outcome.index];
    const stage=h('div','story-stage outcome-stage');stage.append(h('div','location',node.location));
    if(node.npc!==undefined)stage.append(sprite(node.npc,'npc'));
    const panel=h('section','story-panel outcome-panel scene-enter');
    panel.append(h('div','scene-index','선택의 결과'),h('h2','story-title',choice.label.replaceAll('파이어볼',SPELLS[primarySkill(state)].name)),h('p','outcome-prose',choice.result.replaceAll('파이어볼',SPELLS[primarySkill(state)].name)));
    const deltas=h('div','outcome-changes');
    for(const [key,value] of Object.entries(state.outcome.deltas)) {
      const row=h('div','outcome-change'+(value<0?' loss':''));row.append(icon(statIcons[key]),h('span','',(key==='fireball'?'기본기 숙련':statNames[key])+' '+(value>0?'+':'')+value));deltas.append(row);
    }
    if(!deltas.childElementCount)deltas.append(h('p','quiet-note','다음 장면으로 발걸음을 옮깁니다.'));
    panel.append(deltas);
    if(choice.nextEnemy)panel.append(h('p','route-note','다음 길 · '+enemyStats(state,choice.nextEnemy).name));
    const next=button('계속 걷기','primary',()=>dispatch({type:'continue'}),'arrow');next.dataset.continue='true';panel.append(next);
    const fragment=document.createDocumentFragment();fragment.append(stage,panel);return fragment;
  }
  function appendCombatLine(text,tone='',symbol='') {
    const feed=document.getElementById('combat-feed');if(!feed)return;
    const line=h('p','combat-line '+tone);if(symbol)line.append(icon(symbol));line.append(h('span','',text));feed.append(line);while(feed.childElementCount>2)feed.firstChild.remove();
  }
  function actionButton(id) {
    const state=getState(),p=state.player;
    const config=SPELLS[id]||{guard:{name:'방어',icon:'shield'},focus:{name:'집중',icon:'spark'},potion:{name:'약초',icon:'potion'}}[id];
    const action=h('button','action'+(id===primarySkill(state)?' fire-action':''));action.type='button';action.dataset.action=id;
    const symbol=h('span','action-symbol');symbol.append(icon(config.icon));
    const label=h('span','action-copy');label.append(h('span','action-name',config.name));
    const detail=id==='guard'?'+2':id==='focus'?'+4':id==='potion'?String(p.potions):String(config.cost);
    const cost=h('span','action-cost');cost.append(icon(state.battle.cooldowns[id]>0?'clock':id==='potion'?'potion':'drop'),h('span','',state.battle.cooldowns[id]>0?String(state.battle.cooldowns[id]):detail));label.append(cost);action.append(symbol,label);
    const reason=actionAvailability(state,id);action.disabled=Boolean(reason);action.title=reason||config.description||config.name;
    let timer=null,longPressed=false;
    action.onpointerdown=()=>{longPressed=false;timer=setTimeout(()=>{longPressed=true;showAction(id);},450);};
    for(const event of ['pointerup','pointerleave','pointercancel'])action.addEventListener(event,()=>clearTimeout(timer));
    action.oncontextmenu=event=>{event.preventDefault();longPressed=true;showAction(id);};
    action.onclick=()=>{if(longPressed){longPressed=false;return;}dispatch({type:'battle',id});};
    return action;
  }
  function battleView() {
    const state=getState(),p=state.player,b=state.battle,enemy=enemyStats(state),move=intent(state);
    const arena=h('section','duel-layout pov-layout'+(knownSpells(state).length>1?' has-spells':''));arena.id='arena';arena.setAttribute('aria-label',enemy.name+'와 전투');
    const top=h('div','duel-meta');top.append(h('span','',currentNode(state).location),h('span','duel-turn','T'+b.turn));arena.append(top);
    const enemyBox=h('div','fighter enemy-fighter'),enemyName=h('div','fighter-label');enemyName.append(h('h2','enemy-name',enemy.name));
    const enemyStates=h('div','fighter-statuses');
    if(b.burn)enemyStates.append(pill('fire',b.burn+' / '+b.burnTurns,'burn','화상 '+b.burn+' · '+b.burnTurns+'턴'));
    if(b.curse)enemyStates.append(pill('skull',String(b.curse),'poison','저주 '+b.curse));
    if(b.enemyShield)enemyStates.append(pill('shield',String(b.enemyShield),'shield','적 보호막 '+b.enemyShield));
    enemyName.append(enemyStates);enemyBox.append(enemyName,health('enemy',b.hp,b.maxHp));
    const enemyPortrait=h('div','fighter-portrait enemy-portrait');enemyPortrait.append(sprite(enemy.sprite,'enemy'+(enemy.boss?' boss':'')));arena.append(enemyBox);
    const forecast=h('button','intent'+(move.heavy?' heavy':''));forecast.type='button';forecast.setAttribute('aria-label','다음 행동: '+move.name);forecast.title=move.name;forecast.onclick=()=>{const inner=openModal(move.name);inner.append(h('p','chapter-copy',move.preparing?'다음 공격을 준비합니다. 공격하거나 자원을 회복할 틈입니다.':move.damage+' 피해'+(move.hits>1?' × '+move.hits:'')+' · 방어 전 수치'+(move.poison?' · 포자독':'')),h('p','account-note',move.pressure?'장기전 압박 +'+move.pressure:'적의 준비와 큰 공격을 살피세요.'));};
    forecast.append(icon(move.preparing?'clock':move.heavy?'fire':'sword'),h('span','intent-detail',move.tier+(move.preparing?'':' · '+move.damage+(move.hits>1?' × '+move.hits:''))));
    if(move.poison)forecast.append(icon('leaf'));if(move.pressure)forecast.append(pill('clock','+'+move.pressure,'','장기전 압박 +'+move.pressure));enemyName.append(forecast);
    const caster=portrait(state.talent,'caster-foreground hero'),art=h('div','encounter-art');art.id='encounter-art';art.dataset.enemy=b.enemyId;art.append(enemyPortrait,caster);arena.append(art);
    const journal=h('section','duel-journal'),feed=h('div','combat-feed battle-log');feed.id='combat-feed';feed.setAttribute('role','log');feed.setAttribute('aria-live','polite');feed.setAttribute('aria-label','직전 전투 결과');
    for(const entry of b.turnLog||[]){const line=h('p','combat-line '+entry.side);line.append(icon(entry.icon),h('span','',entry.text));feed.append(line);}journal.append(feed);
    const playerBox=h('div','fighter player-fighter pov-player'),label=h('div','fighter-label'),badges=h('div','fighter-statuses');
    const playerName=h('span','fighter-player-name');playerName.append(icon('heart'),h('span','',talentOf(state).name));label.append(playerName);
    if(b.summons)badges.append(pill('skull',String(b.summons),'','소환된 망령 '+b.summons));
    if(b.devices)badges.append(pill('gear',b.devices+' / '+b.charges,'','장치 '+b.devices+' · 충전 '+b.charges));
    if(b.deviceBoost)badges.append(pill('clock',String(b.deviceBoost),'','강화된 장치 공격 '+b.deviceBoost+'회'));
    if(p.armor)badges.append(pill('shield',String(p.armor),'','방어 '+p.armor));
    if(b.shield)badges.append(pill('shield',String(b.shield),'shield','보호막 '+b.shield));
    if(p.regen)badges.append(pill('leaf','+'+p.regen,'heal','턴 종료 회복 '+p.regen));
    if(b.poison)badges.append(pill('leaf',String(b.poison),'poison','포자독 '+b.poison+'턴'));
    if(state.talent==='mage')badges.append(pill('spark',(b.casts%3)+'/3','','세 번째 시전 공명'));
    if(state.talent==='spellblade'&&b.bladeStreak)badges.append(pill('sword',String(b.bladeStreak),'','검술 연계 '+b.bladeStreak));
    if(b.focused&&state.build.passives.focusLens)badges.append(pill('spark','↑','','집중 피해 강화'));
    if(b.runeBonus)badges.append(pill('spark','↑','','다음 검술 강화'));
    label.append(badges);playerBox.append(label,health('player',p.hp,p.maxHp));arena.append(playerBox,journal);
    const panel=h('section','battle-panel compact-actions'),toolbar=h('div','combat-toolbar'),mana=h('span','combat-mana');mana.append(icon('drop'),h('span','',p.mana+' / '+p.maxMana));toolbar.append(mana);
    const history=button('','combat-link',showHistory,'clock');history.setAttribute('aria-label','기록');const guide=button('','combat-link',()=>showAction(primarySkill(state)),'book');guide.setAttribute('aria-label','행동 설명');toolbar.append(history,guide);panel.append(toolbar);
    const actions=h('div','actions');for(const id of [primarySkill(state),'guard','focus','potion'])actions.append(actionButton(id));panel.append(actions);
    const learned=knownSpells(state).filter(id=>id!==primarySkill(state));if(learned.length){const spells=h('div','learned-actions');for(const id of learned)spells.append(actionButton(id));panel.append(spells);}
    const fragment=document.createDocumentFragment();fragment.append(arena,panel);return fragment;
  }
  function rewardView() {
    const state=getState(),key=[state.id,state.stage,state.node,...state.reward.offers].join(':');
    if(key!==rewardKey){rewardKey=key;selected=null;replacement='';}
    const view=h('section','reward-view inspected-rewards reward-ledger scene-enter');
    const heading=h('div','reward-heading'),gain=h('span','reward-gain');gain.append(icon('coin'),h('span','','+'+(state.reward.boss?20:7)));heading.append(h('h2','reward-title','보상 선택'),gain);view.append(h('div','overline',SEASONS[chapter(state).season].name+' · '+String(state.stage+1).padStart(2,'0')),heading);
    const cards=h('div','reward-cards');
    state.reward.offers.forEach((id,index)=>{
      const data=rewardInfo(state,id),card=h('button','reward-card'+(selected===index?' selected':''));card.type='button';card.dataset.reward=id;card.setAttribute('aria-pressed',String(selected===index));
      const copy=h('span','reward-copy');copy.append(h('span','reward-kind',(data.rarity||'일반')+' · '+data.kind),h('span','reward-name',data.title),h('span','reward-description',data.brief||data.text));card.append(h('span','reward-index',String(index+1).padStart(2,'0')),icon(data.icon),copy,icon('check'));
      card.onclick=()=>{selected=index;replacement='';playSound('tap');redraw();document.querySelector('[data-reward="'+id+'"]').focus({preventScroll:true});};cards.append(card);
    });view.append(cards);
    const detail=h('div','reward-inspection');detail.setAttribute('aria-live','polite');
    if(selected!==null){const data=rewardInfo(state,state.reward.offers[selected]),more=h('details'),summary=h('summary','','자세히');more.append(summary,h('p','',data.text));detail.append(more);}
    view.append(detail);
    const confirm=button('선택','primary',()=>dispatch({type:'take',index:selected,replace:replacement}),'check');confirm.id='confirm-reward';const candidate=selected===null?null:rewardInfo(state,state.reward.offers[selected]);
    const needsSlot=candidate?.type==='active'&&!skillLevel(state,candidate.skill)&&Object.keys(state.build.actives).length>=5;
    if(needsSlot){const label=h('label','replacement-label','바꿀 기술'),select=h('select');select.id='replace-skill';const blank=h('option','','교체할 기술 선택');blank.value='';select.append(blank);for(const id of Object.keys(state.build.actives).filter(id=>id!==primarySkill(state))){const option=h('option','',SPELLS[id].name);option.value=id;select.append(option);}select.value=replacement;select.onchange=()=>{replacement=select.value;confirm.disabled=!replacement;};label.append(select);view.append(label);}
    confirm.disabled=selected===null||(needsSlot&&!replacement);view.append(confirm);
    const alternatives=h('div','reward-alternatives'),reroll=button((state.reward.rerolls??1)?(state.stage===0?'새로고침 · 무료 1':refreshFree()?'새로고침 · 광고 면제':'광고 · 새로고침'):'새로고침 · 0','small-button',requestReroll,'spark');reroll.id='reroll-reward';reroll.disabled=(state.reward.rerolls??1)===0;
    alternatives.append(reroll,button('쉬기 · 체력 +18','small-button',()=>dispatch({type:'restReward'}),'heart'));view.append(alternatives);return view;
  }
  function showBoss() {
    const state=getState();if(!state)return;const data=enemyStats(state,chapter(state).season),inner=openModal('이 계절의 수호자');
    const portrait=h('div','boss-preview');portrait.append(sprite(data.sprite));inner.append(portrait,h('h3','',data.name),h('p','chapter-copy',data.description),h('p','boss-numbers','체력 '+data.maxHp+' · 기본 공격 '+data.attack));
    inner.append(h('p','muted-note','큰 공격의 예고를 살피고 몸을 낮춰 버텨보세요. 12턴부터 4턴마다 타격 피해가 1씩, 최대 6 증가합니다. 공격할 틈도 놓치지 마세요. 수호자를 지나면 다음 계절로 향할 수 있습니다.'));
  }
  function showAction(id) {
    const state=getState();if(!state)return;const inner=openModal('전투 행동');
    const descriptions={guard:'이번 적 행동의 피해를 70% 줄이고 마나 2를 회복합니다. 포자독 부여도 막습니다. 마법이 아닌 일반 행동입니다.',focus:'마나 4와 보호막 3을 얻습니다. 적의 행동은 그대로 이어지므로 큰 공격 전에 조심하세요.',potion:'약초 하나를 써서 체력 34를 회복하고 포자독을 없앱니다. 이번 여정의 소모품입니다.'};
    for(const key of [id,...[primarySkill(state),'guard','focus','potion',...knownSpells(state)].filter(value=>value!==id)].filter((value,index,list)=>list.indexOf(value)===index)) {
      const data=SPELLS[key],row=h('div','action-guide');row.append(h('h3','',data?.name||{guard:'몸을 낮추기',focus:'불씨에 집중',potion:'약초 쓰기'}[key]));
      row.append(h('p','',data?skillSummary(state,key):descriptions[key]));inner.append(row);
    }
  }
  function showHistory() {
    const state=getState();if(!state?.battle)return;const inner=openModal('이번 전투의 기록');
    for(const line of state.battle.log)inner.append(h('p','history-line',line));
    if(!state.battle.log.length)inner.append(h('p','chapter-copy','아직 첫 행동을 고르지 않았습니다.'));
  }
  return {renderHud,outcomeView,battleView,rewardView,appendCombatLine,updateHealth};
}
