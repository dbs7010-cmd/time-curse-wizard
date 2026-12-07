"""Exercise visible commands and inspect the render/simulation boundary read-only."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

URL=os.environ.get('TRIAL_URL','http://127.0.0.1:3000/game/trial/index.html?debug=1')
OUT=Path('/workspace/game-delivery/reference-trial');OUT.mkdir(parents=True,exist_ok=True)
results=[]
def check(name,condition):
    assert condition,name
    results.append(name)
def state(page):return page.evaluate('trialInspection.state()')
def ready(page):page.wait_for_function("document.body.dataset.phase==='ready'")
def capture(page,name,full=False):
    if full:page.evaluate("scrollTo({top:0,behavior:'instant'})")
    page.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
    page.screenshot(path=str(OUT/name),full_page=full)
def action(page,skill):
    page.locator('button[data-skill="'+skill+'"]').click()
    ready(page)
def choose(page):
    return page.evaluate("""async()=>{
      const s=trialInspection.state(),{intent,actionAvailability}=await import('../src/engine.js');
      const m=intent(s),b=s.battle,can=id=>!actionAvailability(s,id);
      if(s.player.hp<45&&can('potion'))return 'potion';
      if(m.preparing&&can('focus')&&!b.focused&&!b.priority)return 'focus';
      if(m.heavy&&!b.priority&&can('guard'))return 'guard';
      if(can('ashBrand')&&b.burnTurns<2)return 'ashBrand';
      if(m.hits>=3&&can('wardWeave'))return 'wardWeave';
      return 'fireball';
    }""")

with sync_playwright() as api:
    browser=api.chromium.launch(executable_path='/usr/bin/chromium',headless=True)
    context=browser.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=1)
    page=context.new_page();errors=[];failed=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('requestfailed',lambda req:failed.append(req.url))
    page.goto(URL,wait_until='networkidle');ready(page)
    check('Phaser renders one canvas with no initial error',page.locator('canvas').count()==1 and not errors)
    check('Mobile has no horizontal overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    check('Trial starts at legally reached guardian',state(page)['battle']['enemyId']=='spring')
    before_storage=page.evaluate('JSON.stringify({...localStorage})')
    capture(page,'mobile-initial.png',True)
    page.locator('#commands').scroll_into_view_if_needed()
    check('Enemy forecast remains visible beside commands',page.locator('.forecast').is_visible() and page.locator('.forecast').bounding_box()['y']>=0)
    capture(page,'mobile-commands.png')

    before=state(page)
    expected=page.evaluate("async s=>(await import('../src/engine.js')).step(s,{type:'battle',id:'ashBrand'}).state",before)
    skill=page.locator('[data-skill="ashBrand"]');skill.scroll_into_view_if_needed();box=skill.bounding_box()
    page.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
    page.wait_for_function("document.body.dataset.phase==='resolving'")
    check('Input locks before committing the next simulation state',state(page)['revision']==before['revision'] and page.locator('[data-skill="fireball"]').is_disabled())
    check('HP does not jump before projectile impact',page.locator('#enemy-health').get_attribute('aria-valuenow')==str(before['battle']['hp']))
    page.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
    ready(page)
    check('Rapid second tap cannot submit a second turn',state(page)==expected)
    check('Uses and cooldown are visible together','3 / 4' in page.locator('[data-skill="ashBrand"]').inner_text() and '2턴' in page.locator('[data-skill="ashBrand"]').inner_text())
    check('HP bar equals the committed enemy HP',int(page.locator('#enemy-health').get_attribute('aria-valuenow'))==expected['battle']['hp'])
    check('Forecast shows only the prose tell, no tier label or number',not any(w in page.locator('.forecast').inner_text() for w in ['강공','중공','약공']) and not any(c.isdigit() for c in page.locator('.forecast').inner_text()))
    capture(page,'mobile-heavy-forecast.png')
    hp=state(page)['player']['hp'];action(page,'guard')
    check('Guard resolves the announced heavy attack and updates HP',0<hp-state(page)['player']['hp']<=9)
    check('Only two concise combat result lines are displayed',page.locator('#turn-log p').count()<=2)
    action(page,'wardWeave')
    check('A shield skill consumes its own charges',state(page)['build']['uses']['wardWeave']==4)

    page.locator('#settings-open').click()
    page.locator('[data-setting="fast"]').check()
    page.locator('[data-setting="reducedMotion"]').check()
    page.locator('#dialog-close').click()
    check('Reduced motion and faster combat are selectable',page.evaluate('trialInspection.settings().fast&&trialInspection.settings().reducedMotion'))
    moves=3
    while state(page)['scene']=='battle' and moves<65:
        action(page,choose(page));moves+=1
    check('Visible strategic actions can defeat the guardian',state(page)['scene']=='reward')
    capture(page,'mobile-victory.png',True)
    offers=state(page)['reward']['offers'];page.locator('#reroll-reward').click();ready(page)
    check('Free reroll changes rewards once',state(page)['reward']['offers']!=offers and page.locator('#reroll-reward').is_disabled())
    page.locator('[data-reward]').first.click();page.locator('#confirm-reward').click();ready(page)
    check('Reward choice grants the spring book',state(page)['scene']=='chapter' and 'spring' in state(page)['player']['books'])
    page.locator('#retry').click();ready(page)
    check('Retry creates a fresh reproducible trial',state(page)['battle']['turn']==1 and state(page)['battle']['hp']==154)
    for _ in range(120):
        if state(page)['scene']!='battle':break
        skill=page.evaluate("""async()=>{const s=trialInspection.state(),{actionAvailability}=await import('../src/engine.js');return ['focus','guard','potion','wardWeave'].find(id=>!actionAvailability(s,id))||'fireball';}""")
        action(page,skill)
    dead=state(page)
    check('Refusing to attack eventually causes death',dead['scene']=='death')
    check('Death resets growth, equipment, choices, chapter and skills',dead['stage']==0 and dead['node']==0 and dead['build']['actives']=={'fireball':1} and not dead['build']['passives'] and not dead['inventory'] and not dead['flags'] and not dead['relations'] and not dead['player']['books'] and dead['player']['fireball']==1)
    check('Trial leaves main run/account storage untouched',page.evaluate('JSON.stringify({...localStorage})')==before_storage)
    page.wait_for_function("trialInspection.audio().state==='running'")
    audio=page.evaluate('trialInspection.audio()')
    check('Original music and effects decode and enter WebAudio playback',not audio['error'] and 'boss' in audio['played'] and 'cast' in audio['played'] and 'guard' in audio['played'])
    capture(page,'mobile-death.png',True)
    check('No browser exceptions or failed asset requests',not errors and not failed)
    for width,height in [(320,720),(430,932),(1440,1000)]:
        page.set_viewport_size({'width':width,'height':height});page.reload(wait_until='networkidle');ready(page)
        check(f'Layout fits {width} by {height}',page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    capture(page,'desktop-initial.png',True)
    browser.close()

report={'checks':len(results),'passed':results,'sourceAudioAuditioned':False,'realMobileHardwareTested':False}
(OUT/'browser-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False,indent=2))
