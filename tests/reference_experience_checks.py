#!/usr/bin/env python3
"""Verify the rebuilt interaction flow through the real UI, not screenshots alone."""
import argparse,json
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_helpers import start_talent, deterministic_seed

parser=argparse.ArgumentParser();parser.add_argument('--url',default='http://127.0.0.1:3000/game/');args=parser.parse_args()
out=Path('/workspace/game-delivery');out.mkdir(exist_ok=True);checks=[]
KEY='tcw.journey.v1'
def saved(page):return page.evaluate('key=>JSON.parse(localStorage.getItem(key))',KEY)
def settle(page):page.wait_for_function("!document.querySelector('#game').classList.contains('input-locked')")
def passed(name):checks.append({'name':name,'result':'PASS'});print('PASS:',name,flush=True)
def continue_story(page):page.locator('[data-continue]').click();settle(page)
def clear_encounter(page):
    for _ in range(80):
        if page.locator('#game').get_attribute('data-scene')!='battle':return
        s=saved(page)
        action='guard' if page.locator('.intent.heavy').count() else 'potion' if s['player']['hp']<35 and page.locator('[data-action="potion"]').is_enabled() else 'fireball' if s['player']['mana']>=2 else 'focus'
        page.locator('[data-action="'+action+'"]').click();settle(page)
    raise AssertionError('encounter did not end')

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True)
    context=browser.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    context.add_init_script("localStorage.setItem('tcw.settings.v1',JSON.stringify({music:.3,effects:.3,muted:false,reduced:false,fast:true}));")
    deterministic_seed(context)
    page=context.new_page();errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(args.url,wait_until='networkidle');start_talent(page)
    page.locator('[data-choice="0"]').click();settle(page)
    assert saved(page)['scene']=='outcome' and saved(page)['node']==0
    assert page.locator('[data-continue]').is_visible()
    expected=saved(page)
    page.reload(wait_until='networkidle');page.get_by_role('button',name='이어서 걷기',exact=True).click()
    assert saved(page)==expected
    page.screenshot(path=str(out/'video-outcome.png'),full_page=True,animations='disabled')
    continue_story(page);page.locator('[data-choice="0"]').click();settle(page)
    assert saved(page)['player']['potions']==3
    assert '약초 +1' in page.locator('.outcome-changes').inner_text()
    continue_story(page);assert saved(page)['player']['potions']==3
    passed('choice result can be read and reloaded; continue applies each effect exactly once')
    enemy=page.locator('.enemy-fighter').bounding_box();journal=page.locator('#combat-feed').bounding_box();player=page.locator('.player-fighter').bounding_box()
    assert enemy['y']<page.locator('.encounter-art').bounding_box()['y']<journal['y']
    assert player['y']<page.locator('.encounter-art').bounding_box()['y']
    assert page.locator('.enemy-health').bounding_box()['height']>=14
    assert page.locator('.player-health').bounding_box()['height']>=14
    assert page.locator('[data-action="fireball"]').bounding_box()['height']>=44
    assert page.locator('.topbar').bounding_box()['y']>=0
    assert page.evaluate("document.querySelector('#game').scrollTop===0&&document.documentElement.scrollWidth<=innerWidth")
    page.screenshot(path=str(out/'video-battle.png'),full_page=True,animations='disabled')
    passed('central encounter, separate health bars, short log, touch targets and header remain readable')
    page.get_by_role('button',name='수호자',exact=True).click()
    assert page.get_by_role('heading',name='꽃뿔의 수호자',exact=True).is_visible()
    page.get_by_role('button',name='닫기',exact=True).click()
    revision=saved(page)['revision']
    page.locator('[data-action="fireball"]').dispatch_event('pointerdown',{'pointerType':'touch'})
    page.get_by_role('heading',name='전투 행동',exact=True).wait_for()
    page.locator('[data-action="fireball"]').dispatch_event('pointerup',{'pointerType':'touch'})
    page.get_by_role('button',name='닫기',exact=True).click()
    assert saved(page)['revision']==revision
    passed('guardian preview and long-press action guide do not consume a combat turn')
    clear_encounter(page);assert saved(page)['scene']=='reward'
    assert page.locator('#confirm-reward').is_disabled()
    before=saved(page)
    first=page.locator('.reward-card').first.get_attribute('data-reward');page.locator('.reward-card').first.click()
    assert saved(page)==before and page.locator('#confirm-reward').is_enabled()
    assert page.locator('.reward-card.selected').count()==1
    page.screenshot(path=str(out/'video-reward.png'),full_page=True,animations='disabled')
    passed('three reward cards preview their effects before explicit confirmation')
    old=before['reward']['offers'];page.locator('#reroll-reward').click();settle(page)
    after=saved(page);assert after['player']==before['player']
    assert after['reward']['rerolls']==0 and all(value not in old for value in after['reward']['offers'])
    page.reload(wait_until='networkidle');page.get_by_role('button',name='이어서 걷기',exact=True).click()
    assert page.locator('#reroll-reward').is_disabled()
    assert saved(page)['reward']['offers']==after['reward']['offers']
    page.locator('.reward-card').first.click();page.locator('#confirm-reward').evaluate("el=>{el.dispatchEvent(new MouseEvent('click',{bubbles:true}));el.dispatchEvent(new MouseEvent('click',{bubbles:true}));}");settle(page)
    after_claim=saved(page)
    count=lambda state:len(state['perks'])+sum(state['build']['actives'].values())+sum(state['build']['passives'].values())
    assert count(after_claim)==count(before)+1
    passed('one saved redraw and one reward claim survive reload and duplicate taps')
    page.locator('[data-choice="1"]').click();settle(page)
    assert saved(page)['pendingEnemy']=='thorn'
    page.reload(wait_until='networkidle');page.get_by_role('button',name='이어서 걷기',exact=True).click();continue_story(page)
    assert saved(page)['battle']['enemyId']=='thorn'
    passed('the river route changes the next encounter after reloading its result')
    page.evaluate("""async key=>{const e=await import('./src/engine.js');let s=e.newRun(23);s=e.step(s,{type:'choose',index:0}).state;s=e.step(s,{type:'continue'}).state;s=e.step(s,{type:'choose',index:1}).state;s=e.step(s,{type:'continue'}).state;s.node=7;s.battle.enemyId='spring';s.battle.maxHp=s.battle.hp=e.enemyStats(s).maxHp;s.battle.index=2;localStorage.setItem(key,JSON.stringify(s));}""",KEY)
    page.reload(wait_until='networkidle');page.get_by_role('button',name='이어서 걷기',exact=True).click()
    page.locator('[data-action="guard"]').click()
    page.wait_for_function("document.querySelectorAll('.player-damage').length>=3",timeout=3000)
    page.screenshot(path=str(out/'video-multi-hit.png'))
    settle(page)
    assert saved(page)['player']['hp']<92
    page.get_by_role('button',name='기록',exact=True).click()
    assert '흩날리는 가시' in page.locator('#modal-content').inner_text()
    page.get_by_role('button',name='닫기',exact=True).click()
    passed('three-hit damage is shown separately and the completed turn remains in the journal')
    assert not errors,errors
    browser.close()

(out/'reference-ui-report.json').write_text(json.dumps({'environment':'Headless Chromium mobile/touch emulation; not physical hardware','checks':checks},ensure_ascii=False,indent=2))
