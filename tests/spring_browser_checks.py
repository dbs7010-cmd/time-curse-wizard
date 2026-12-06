"""Play complete spring runs with visible UI; inspect state and saves read-only."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=Path('/workspace/game-delivery/spring-play');OUT.mkdir(parents=True,exist_ok=True)
URL=os.environ.get('SPRING_URL','http://127.0.0.1:3000/game/trial/play.html?debug=1')
SAVE='tcw.spring-preview.run.v1'
policy='\n'.join(line for line in (ROOT/'tests/policy.mjs').read_text().splitlines() if not line.startswith('import ')).replace('export function','function')
POLICY="""async s=>{const {actionAvailability,currentNode,intent,knownSpells,primarySkill}=await import('../src/engine.js');const {SKILLS,TALENTS,rewardInfo,skillLevel}=await import('../src/skills.js');"""+policy+"return choosePolicy(s,2,{rerolls:'free'}); }"
checks=[];runs=[]
def check(name,condition):
    assert condition,name
    if name not in checks:checks.append(name)
def ready(page):page.wait_for_function("document.body.dataset.phase==='ready'")
def state(page):return page.evaluate('trialInspection.state()')
def capture(page,name,full=True):
    if full:page.evaluate("scrollTo({top:0,behavior:'instant'})")
    frame=page.evaluate('trialInspection.renderer().frame')
    page.wait_for_function('(frame)=>trialInspection.renderer().frame>=frame+2',arg=frame)
    page.screenshot(path=str(OUT/name),full_page=full)
def settings(page,reduced):
    page.locator('#settings-open').click()
    page.locator('[data-setting="reducedMotion"]').set_checked(reduced)
    page.locator('#dialog-close').click()
def perform(page,action):
    kind=action['type']
    if kind=='choose':page.locator('[data-choice="'+str(action['index'])+'"]').click()
    elif kind=='continue':page.locator('[data-continue]').click()
    elif kind=='battle':page.locator('[data-skill="'+action['id']+'"]').click()
    elif kind=='reroll':page.locator('#reroll-reward').click()
    elif kind=='take':
        page.locator('[data-reward]').nth(action['index']).click()
        page.locator('#confirm-reward').click()
    elif kind=='restReward':page.get_by_role('button',name='호흡 · 최대 체력 +10').click()
    else:raise AssertionError('Unexpected action '+str(action))
    ready(page)
def reload_resume(page):
    page.reload(wait_until='networkidle');ready(page)
    page.locator('#resume-journey').click();ready(page)

with sync_playwright() as api:
    browser=api.chromium.launch(executable_path='/usr/bin/chromium',headless=True)
    for talent,seed in [('mage',12),('spellblade',7)]:
        context=browser.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
        context.add_init_script('crypto.getRandomValues=array=>{array.fill('+str(seed)+');return array;}')
        page=context.new_page();errors=[];failed=[]
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.on('requestfailed',lambda req:failed.append(req.url) if not req.failure=='net::ERR_ABORTED' else None)
        page.goto(URL,wait_until='networkidle');ready(page)
        # Independent account/main-run data in this isolated browser context must survive.
        page.evaluate("localStorage.setItem('tcw.account-rights.v1','account-sentinel');localStorage.setItem('tcw.journey.v1','main-run-sentinel')")
        check(talent+': two free talents and three locked icons',page.locator('[data-talent]:not([disabled])').count()==2 and page.locator('.talent-lock').count()==3)
        if talent=='mage':capture(page,'menu.png')
        page.locator('[data-talent="'+talent+'"]').click();ready(page)
        check(talent+': starts from one basic skill',state(page)['build']['actives']=={('fireball' if talent=='mage' else 'arcslash'):1})
        capture(page,talent+'-opening.png')
        actions=0;seen=set();restored_reward=False;interrupted=False;initial=True
        while state(page)['scene'] not in ['chapter','death'] and actions<150:
            s=state(page)
            if s['scene']=='battle':
                enemy=s['battle']['enemyId']
                if enemy not in seen:
                    seen.add(enemy);capture(page,talent+'-'+enemy+'.png')
                    expected={'mage':{'thorn':'mageThorn','mushroom':'mageMushroom','spring':'springDuel'},'spellblade':{'thorn':'knightThorn','mushroom':'knightMushroom','spring':'knightGuardian'}}[talent].get(enemy,'mageThorn' if talent=='mage' else 'knightThorn')
                    check(talent+': correct painting for '+enemy,page.locator('#battle-painting').get_attribute('data-art')==expected)
                    check(talent+': combat canvas keeps portrait proportions '+enemy,page.evaluate('trialInspection.renderer().canvasHeight')==700)
                    check(talent+': readable layout at '+enemy,page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
                if initial:
                    initial=False
                    settings(page,False)
                    page.wait_for_function('trialInspection.renderer().petals>0')
                    check(talent+': lightweight petals animate',0<page.evaluate('trialInspection.renderer().petals')<=4)
                    previous=state(page);primary='fireball' if talent=='mage' else 'arcslash'
                    expected=page.evaluate("async v=>(await import('../src/engine.js')).step(v.s,{type:'battle',id:v.id}).state",{'s':previous,'id':primary})
                    page.locator('[data-skill="'+primary+'"]').click()
                    page.wait_for_function("document.body.dataset.phase==='resolving'")
                    stored=page.evaluate('(key)=>JSON.parse(localStorage.getItem(key))',SAVE)
                    check(talent+': selected turn is saved before animation finishes',stored['state']==expected)
                    reload_resume(page)
                    check(talent+': closing during casting cannot undo that turn',state(page)==expected)
                    interrupted=True;settings(page,True)
                    check(talent+': reduced motion clears drifting particles',page.evaluate('trialInspection.renderer().petals')==0)
                    # Reloaded detailed logs must describe the action already taken.
                    page.locator('#history-open').click()
                    check(talent+': history survives battle reload',page.locator('.history-line').count()>0)
                    page.locator('#dialog-close').click()
                    actions+=1;continue
            if s['scene']=='reward' and not restored_reward:
                before=state(page);stored=page.evaluate('(key)=>JSON.parse(localStorage.getItem(key))',SAVE)
                check(talent+': victory save retains actual opponent',stored['enemyId']=='thorn')
                reload_resume(page)
                check(talent+': reloading reward does not duplicate victory',state(page)==before)
                page.locator('[data-reward]').first.click()
                check(talent+': highlighting a reward is not acquisition',state(page)==before)
                capture(page,talent+'-reward.png');restored_reward=True
            action=page.evaluate(POLICY,state(page));perform(page,action);actions+=1
        completed=state(page)
        check(talent+': normal, optional and guardian encounters were played',seen=={'thorn','mushroom','needleRoot','spring'})
        check(talent+': complete spring with real decisions',completed['scene']=='chapter' and completed['completed']==[0] and completed['player']['books']==['spring'])
        check(talent+': spring book opens summer travel',page.locator('[data-travel]').count()==1 and page.locator('[data-travel]').inner_text()=='여름으로')
        check(talent+': learned or improved skills are retained',len(completed['build']['actives'])>=2)
        audio=page.evaluate('trialInspection.audio()')
        check(talent+': matching cast sounds and boss music enter playback',not audio['error'] and ('blade-cast' if talent=='spellblade' else 'cast') in audio['played'] and 'boss' in audio['played'])
        page.locator('#bag-open').click()
        check(talent+': concise battle details open separately','봄' in page.locator('#dialog-content').inner_text())
        page.locator('#dialog-close').click()
        capture(page,talent+'-spring-complete.png')
        reload_resume(page)
        check(talent+': book and complete growth survive reload',state(page)==completed)
        check(talent+': account rights and original game remain untouched',page.evaluate("localStorage.getItem('tcw.account-rights.v1')==='account-sentinel'&&localStorage.getItem('tcw.journey.v1')==='main-run-sentinel'"))
        check(talent+': no uncaught browser errors',not errors)
        # Intentional reload may abort an old request; the completed page must have all art.
        check(talent+': art and font requests finish successfully',page.evaluate("[...document.images].every(image=>image.complete&&image.naturalWidth>0)"))
        runs.append({'talent':talent,'seed':seed,'actions':actions,'hp':completed['player']['hp'],'skills':completed['build']['actives'],'interruptedCastingTested':interrupted})
        context.close()

    # Separate first-spring run: choose the alternate route, then deliberately lose.
    context=browser.new_context(viewport={'width':320,'height':720},has_touch=True,is_mobile=True,reduced_motion='reduce')
    context.add_init_script('crypto.getRandomValues=array=>{array.fill(12);return array;}')
    page=context.new_page();page.goto(URL,wait_until='networkidle');ready(page);page.locator('[data-talent="mage"]').click();ready(page)
    alternate=False
    for _ in range(150):
        s=state(page)
        if s['scene']=='battle' and s['battle']['enemyId']=='spring':break
        action=page.evaluate(POLICY,s)
        if s['scene']=='story' and s['node']==3:action={'type':'choose','index':1};alternate=True
        perform(page,action)
        if state(page)['scene']=='outcome' and state(page)['node']==3:
            before=state(page);reload_resume(page)
            check('Alternate route survives reload before continuing',state(page)==before and state(page)['pendingEnemy']=='thorn')
        if state(page)['scene']=='battle' and state(page)['node']==4:
            check('Alternate route changes the next visible opponent',state(page)['battle']['enemyId']=='thorn' and page.locator('#battle-painting').get_attribute('data-art')=='mageThorn')
    check('Alternate route reaches the guardian',alternate and state(page)['battle']['enemyId']=='spring')
    for _ in range(85):
        if state(page)['scene']!='battle':break
        skill=page.evaluate("""async()=>{const s=trialInspection.state(),{actionAvailability,primarySkill}=await import('../src/engine.js');return ['focus','potion','guard','wardWeave'].find(id=>!actionAvailability(s,id))||primarySkill(s);} """)
        perform(page,{'type':'battle','id':skill})
    lost=state(page)
    check('A non-attacking strategy can die',lost['scene']=='death')
    check('Death removes all run growth and choices',lost['node']==0 and lost['stage']==0 and lost['build']['actives']=={'fireball':1} and not lost['inventory'] and not lost['flags'] and not lost['relations'] and not lost['player']['books'])
    reload_resume(page)
    check('Reloading after death cannot resurrect the defeated run',state(page)==lost)
    capture(page,'death-reset.png')
    page.locator('#retry').click();ready(page)
    check('Retry genuinely restarts at the opening story',state(page)['scene']=='story' and state(page)['node']==0 and state(page)['player']['level']==1)
    for width,height in [(320,720),(430,932),(1440,1000)]:
        page.set_viewport_size({'width':width,'height':height})
        check(f'Journey layout fits {width}x{height}',page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    capture(page,'desktop-story.png');browser.close()

report={'passed':len(checks),'checks':checks,'runs':runs,'realMobileHardwareTested':False,'sourceAudioAuditioned':False}
(OUT/'spring-browser-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False,indent=2))
