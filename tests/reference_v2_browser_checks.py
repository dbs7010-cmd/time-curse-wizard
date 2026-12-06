"""New portrait rendering, instantaneous defense and honest shop failure, through UI."""
import json,os
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=Path('/workspace/game-delivery/reference-v2');OUT.mkdir(parents=True,exist_ok=True)
URL=os.environ.get('SPRING_URL','http://127.0.0.1:3000/game/trial/play.html?debug=1')
checks=[]
def check(name,value):
    assert value,name
    checks.append(name)
def ready(page):page.wait_for_function("document.body.dataset.phase==='ready'")
def state(page):return page.evaluate('trialInspection.state()')
def motion(page,reduced):
    page.locator('#settings-open').click();page.locator('[data-setting="reducedMotion"]').set_checked(reduced);page.locator('#dialog-close').click()
def act(page,a):
    if a['type']=='choose':page.locator('[data-choice="'+str(a['index'])+'"]').click()
    elif a['type']=='continue':page.locator('[data-continue]').click()
    elif a['type']=='battle':page.locator('[data-skill="'+a['id']+'"]').click()
    elif a['type']=='reroll':page.locator('#reroll-reward').click()
    elif a['type']=='take':page.locator('[data-reward]').nth(a['index']).click();page.locator('#confirm-reward').click()
    else:raise AssertionError(a)
    ready(page)

with sync_playwright() as api:
    browser=api.chromium.launch(executable_path='/usr/bin/chromium',headless=True)
    context=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce',service_workers='block')
    context.add_init_script('crypto.getRandomValues=array=>{array.fill(10);return array;}')
    page=context.new_page();errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(URL,wait_until='networkidle');ready(page)
    page.locator('#shop-open').click()
    check('Six catalog products wait for live store pricing',page.locator('[data-product]').count()==6 and page.locator('[data-product]:disabled').count()==6)
    check('Paid talent rights use three lock icons',page.locator('.shop-talent').count()==3 and page.locator('.shop-talent use[href$="#lock"]').count()==3)
    page.get_by_role('button',name='구매 복원',exact=True).click();page.wait_for_function("document.querySelector('.shop-message').textContent.length>0")
    check('Restore reports the missing service', '연결되지' in page.locator('.shop-message').inner_text())
    page.get_by_role('button',name='광고 · 보석 10',exact=True).click();page.wait_for_function("document.querySelector('.shop-message').textContent.includes('보석 광고')")
    check('Unavailable ad grants no currency or rights',page.locator('.shop-wallet').inner_text()=='보석 0' and page.evaluate("localStorage.getItem('tcw.account-rights.v1')===null"))
    check('Shop operations do not start or alter a run',state(page) is None)
    page.screenshot(path=str(OUT/'shop.png'),full_page=True);page.locator('#dialog-close').click()
    page.locator('[data-talent="mage"]').click();ready(page)
    approach=page.evaluate("async()=>(await import('./fixture.js')).APPROACH")
    captured=False
    for a in approach:
        if a=={'type':'battle','id':'fireball'} and not captured:
            captured=True;motion(page,False)
            page.locator('#battle-painting').scroll_into_view_if_needed();page.locator('#battle-painting').screenshot(path=str(OUT/'before-impact.png'))
            before=state(page);expected=page.evaluate("async s=>(await import('../src/engine.js')).step(s,{type:'battle',id:'fireball'})",before)
            page.locator('[data-skill="fireball"]').click();page.wait_for_function("trialInspection.renderer().flash==='enemy:hurt'",polling=5)
            check('Enemy health changes at the local impact',int(page.locator('#enemy-health').get_attribute('aria-valuenow'))==expected['events'][next(i for i,e in enumerate(expected['events']) if e['type']=='hit' and e['target']=='enemy')]['hp'])
            check('Impact locks the next input',page.locator('[data-skill="fireball"]').is_disabled())
            page.locator('#battle-painting').screenshot(path=str(OUT/'local-impact.png'));ready(page)
            before_image=Image.open(OUT/'before-impact.png');impact=Image.open(OUT/'local-impact.png')
            check('Local damage flash leaves the background corner unchanged',before_image.getpixel((8,8))==impact.getpixel((8,8)))
            motion(page,True)
        else:act(page,a)
    s=state(page);check('Recorded real inputs reach a guardian with three learned skills',s['battle']['enemyId']=='spring' and list(s['build']['actives'])==['fireball','ashBrand','wardWeave'])
    render=page.evaluate('trialInspection.renderer()')
    check('Battle uses independent original portraits',render['style']=='layered-portraits' and render['actors']['hero']['key']=='portraitMage' and render['actors']['enemy']['key']=='portraitSpring')
    check('Both faces and the spell hand remain within the combat frame',all(0<p['x']<render['canvasWidth'] and 0<p['y']<render['canvasHeight'] for p in [render['actors']['hero']['face'],render['actors']['hero']['hand'],render['actors']['enemy']['face']]))
    check('Instant skill identifies its timing concisely','즉시' in page.locator('[data-skill="wardWeave"]').inner_text())
    before=state(page);forecast=page.locator('.forecast').inner_text();act(page,{'type':'battle','id':'wardWeave'});after=state(page)
    check('Instant defense does not advance turn or enemy intent',after['battle']['turn']==before['battle']['turn'] and after['battle']['index']==before['battle']['index'] and page.locator('.forecast').inner_text()==forecast)
    check('Instant defense spends one use, adds shield and causes no enemy damage',after['build']['uses']['wardWeave']==before['build']['uses']['wardWeave']-1 and after['battle']['shield']>before['battle']['shield'] and after['player']['hp']==before['player']['hp'])
    check('Instant result remains two short lines',page.locator('#turn-log p').count()==2 and '예고 유지' in page.locator('#turn-log').inner_text())
    page.evaluate("scrollTo({top:0,behavior:'instant'})");page.screenshot(path=str(OUT/'mage-guardian.png'),full_page=True)
    for width in [320,390,430,1440]:
        page.set_viewport_size({'width':width,'height':900});check('Header and battle fit '+str(width),page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    check('No browser exception',not errors);browser.close()
report={'passed':len(checks),'checks':checks,'build':json.loads((ROOT/'dist/build-info.json').read_text())['version'],'realStoreSdk':False,'realMobileHardware':False}
(OUT/'browser-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
