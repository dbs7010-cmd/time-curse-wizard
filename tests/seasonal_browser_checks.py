"""Reach the final threshold through all eight seasons using real UI and normal run states."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=Path('/workspace/game-delivery/seasonal-play');OUT.mkdir(parents=True,exist_ok=True)
URL=os.environ.get('SPRING_URL','http://127.0.0.1:3000/game/trial/play.html?debug=1')
SAVE='tcw.spring-preview.run.v1'
ROUTE=['spring','summer','autumn','winter','winter','autumn','summer','spring']
policy='\n'.join(line for line in (ROOT/'tests/policy.mjs').read_text().splitlines() if not line.startswith('import ')).replace('export function','function')
POLICY="""async s=>{const {actionAvailability,currentNode,intent,knownSpells,primarySkill}=await import('../src/engine.js');const {SKILLS,TALENTS,rewardInfo,skillLevel}=await import('../src/skills.js');"""+policy+"return choosePolicy(s,2,{rerolls:'free'});}"
checks=[];runs=[];checkpoint=None
def check(name,value):
    assert value,name
    if name not in checks:checks.append(name)
def ready(page):page.wait_for_function("document.body.dataset.phase==='ready'")
def state(page):return page.evaluate('trialInspection.state()')
def capture(page,name):
    page.evaluate("scrollTo({top:0,behavior:'instant'})");page.evaluate('document.fonts.ready')
    frame=page.evaluate('trialInspection.renderer().frame')
    page.wait_for_function('(n)=>trialInspection.renderer().frame>=n+2',arg=frame)
    page.screenshot(path=str(OUT/name),full_page=True)
def motion(page,reduced):
    page.locator('#settings-open').click();page.locator('[data-setting="reducedMotion"]').set_checked(reduced);page.locator('[data-setting="fast"]').check();page.locator('#dialog-close').click()
def perform(page,a):
    kind=a['type']
    if kind=='choose':page.locator('[data-choice="'+str(a['index'])+'"]').click()
    elif kind=='continue':page.locator('[data-continue]').click()
    elif kind=='battle':page.locator('[data-skill="'+a['id']+'"]').click()
    elif kind=='travel':page.locator('[data-travel]').click()
    elif kind=='reroll':page.locator('#reroll-reward').click()
    elif kind=='take':
        page.locator('[data-reward]').nth(a['index']).click()
        if a.get('replace'):page.locator('#replace-skill').select_option(a['replace'])
        page.locator('#confirm-reward').click()
    else:raise AssertionError(str(a))
    ready(page)
def resume(page):
    page.reload(wait_until='networkidle');ready(page);page.locator('#resume-journey').click();ready(page)

with sync_playwright() as api:
    browser=api.chromium.launch(executable_path='/usr/bin/chromium',headless=True)
    for talent in ['mage','spellblade']:
        context=browser.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce',service_workers='block')
        context.add_init_script('crypto.getRandomValues=array=>{array.fill(1);return array;}')
        page=context.new_page();errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto(URL,wait_until='networkidle');ready(page)
        page.evaluate("localStorage.setItem('tcw.account-rights.v1','rights-sentinel');localStorage.setItem('tcw.journey.v1','main-sentinel')")
        page.locator('[data-talent="'+talent+'"]').click();ready(page)
        stages=[];seen=set();ambience=set();restored=set();cast=set();studied=[];actions=0
        for _ in range(900):
            s=state(page)
            if s['scene'] in ['threshold','death']:break
            if s['scene']=='chapter':
                if s['stage'] not in stages:
                    stages.append(s['stage'])
                    check(talent+': book count at stage '+str(s['stage']),len(s['player']['books'])==min(s['stage']+1,4))
                    if s['stage']>=4:check('Return chapter does not pretend to award a fifth book','마법서 획득' not in page.locator('.eyebrow').inner_text())
                if s['stage'] in [2,3]:
                    season='autumn' if s['stage']==2 else 'winter';spell='gale' if s['stage']==2 else 'frost'
                    if spell not in s['build']['actives']:
                        before=s;page.locator('.book-study summary').click()
                        learn=page.locator('[data-study-book="'+season+'"]')
                        check('A full skill bar requires explicit book replacement',learn.is_disabled())
                        primary='fireball' if talent=='mage' else 'arcslash'
                        select=page.locator('[data-book-replace="'+season+'"]')
                        check('The starting skill is protected from book replacement',select.locator('option[value="'+primary+'"]').count()==0)
                        replace=next(key for key in ['comet','sunburst','wardWeave'] if key in s['build']['actives'])
                        select.select_option(replace);capture(page,talent+'-study-'+season+'.png');learn.click();ready(page)
                        after=state(page)
                        check(talent+': '+season+' book teaches the chosen spell',after['build']['actives'].get(spell)==1 and replace not in after['build']['actives'] and after['player']==before['player'])
                        studied.append(spell);actions+=1;s=after
                before=s
                if 3<=s['stage']<7:check('Reverse seasons are identified before traveling',page.locator('[data-travel]').inner_text().startswith('돌아오는 '))
                if s['stage']==1 and talent=='mage':
                    stored=page.evaluate('(key)=>localStorage.getItem(key)',SAVE)
                    page.route('**/assets/art/autumn-mage-guardian.webp',lambda route:route.abort())
                    page.locator('[data-travel]').click();ready(page)
                    check('Autumn art failure preserves progress and save',state(page)==before and page.evaluate('(key)=>localStorage.getItem(key)',SAVE)==stored)
                    check('Failed autumn transition remains retryable','다시 시도' in page.locator('#action-panel').inner_text())
                    page.unroute('**/assets/art/autumn-mage-guardian.webp')
                if s['stage']==2 and talent=='mage':
                    (OUT/'autumn-chapter-checkpoint.json').write_text(json.dumps(context.storage_state()))
                perform(page,{'type':'travel'});actions+=1
                after=state(page)
                if after['scene']=='threshold':continue
                check(talent+': stage '+str(after['stage'])+' keeps run growth',after['build']==before['build'] or after['build']['actives']==before['build']['actives'])
                keys=page.evaluate('trialInspection.renderer().residentArt')
                expected=page.evaluate("async s=>(await import('./assets.js')).episodeArt(s.talent,s.stage)",after)
                check(talent+': stage '+str(after['stage'])+' holds only its seasonal art',set(keys)==set(expected) and len(keys)<=6)
                check(talent+': route identity at '+str(after['stage']),page.evaluate('trialInspection.renderer().reverse')==(after['stage']>=4))
                if after['stage'] in [2,3]:
                    page.wait_for_function('(name)=>trialInspection.audio().played.includes(name)',arg=ROUTE[after['stage']])
                    check(talent+': '+ROUTE[after['stage']]+' music starts',not page.evaluate('trialInspection.audio().error'))
                if after['stage']>=2:capture(page,talent+'-arrival-'+str(after['stage'])+'.png')
                continue
            if s['scene']=='battle' and s['stage']>=2:
                enemy=s['battle']['enemyId'];key=(s['stage'],enemy)
                if key not in seen:
                    seen.add(key)
                    expected=page.evaluate("async s=>(await import('./assets.js')).combatArt(s.talent,s.battle.enemyId,s.stage)",s)
                    check(talent+': stage '+str(s['stage'])+' '+enemy+' painting matches',page.locator('#battle-painting').get_attribute('data-art')==expected)
                    check('Later battles preserve canvas and concise information',page.evaluate('trialInspection.renderer().canvasHeight')==1125 and page.locator('#turn-log p').count()<=2)
                    if enemy in ['autumn','winter'] or s['stage'] in [2,3]:capture(page,talent+'-'+str(s['stage'])+'-'+enemy+'.png')
                if s['stage'] in [2,3] and s['stage'] not in ambience and talent=='mage':
                    motion(page,False);page.wait_for_function('trialInspection.renderer().petals>0')
                    check('Seasonal '+ROUTE[s['stage']]+' particles animate',page.evaluate('trialInspection.renderer().ambient')==('leaves' if s['stage']==2 else 'snow'))
                    motion(page,True);check('Reduced motion clears '+ROUTE[s['stage']]+' particles',page.evaluate('trialInspection.renderer().petals')==0);ambience.add(s['stage'])
                if s['stage'] in [2,3,4] and s['stage'] not in restored:
                    before=s;resume(page);check(talent+': late battle '+str(s['stage'])+' resumes exactly',state(page)==before);restored.add(s['stage'])
                if s['stage']==3 and enemy=='winter' and talent=='mage' and checkpoint is None:checkpoint=context.storage_state()
                skill=page.evaluate("async s=>{const {actionAvailability}=await import('../src/engine.js');return ['gale','frost'].find(id=>!s.cast.includes(id)&&!actionAvailability(s.state,id))||null;}",{'state':state(page),'cast':list(cast)}) if s['stage']>=3 else None
                if skill:
                    symbol='wind' if skill=='gale' else 'snow';check('Seasonal '+skill+' has its own icon',page.locator('[data-skill="'+skill+'"] use').get_attribute('href').endswith('#'+symbol))
                    motion(page,False);page.locator('[data-skill="'+skill+'"]').click();page.wait_for_function("document.body.dataset.event==='cast'",polling=10)
                    check('Seasonal '+skill+' cast locks input',page.evaluate("document.body.dataset.phase==='resolving'"))
                    ready(page);motion(page,True);cast.add(skill);actions+=1;continue
            if s['scene']=='reward' and s['stage'] in [2,3] and ('reward',s['stage']) not in restored:
                before=s;resume(page);check(talent+': late reward '+str(s['stage'])+' resumes exactly',state(page)==before)
                page.locator('#reroll-reward').click();ready(page)
                check('Late-season unavailable ads never change rewards',state(page)==before)
                restored.add(('reward',s['stage']))
            perform(page,page.evaluate(POLICY,state(page)));actions+=1
        final=state(page)
        check(talent+': full locked route reaches the final threshold',final['scene']=='threshold' and stages==list(range(8)) and final['completed']==list(range(8)))
        check(talent+': exactly four books survive the reverse journey',final['player']['books']==['spring','summer','autumn','winter'])
        check(talent+': both new seasonal spells were used',cast=={'gale','frost'})
        check('The missing final boss is not presented as a completed ending',page.locator('[data-travel]').count()==0 and '최종 장은 준비 중' in page.locator('.preview-boundary').inner_text())
        capture(page,talent+'-threshold.png');resume(page)
        check('Threshold progress restores without a fabricated boss',state(page)==final)
        check('Full seasonal run leaves account and original game untouched',page.evaluate("localStorage.getItem('tcw.account-rights.v1')==='rights-sentinel'&&localStorage.getItem('tcw.journey.v1')==='main-sentinel'"))
        check('No uncaught errors in '+talent+' full seasonal run',not errors)
        for width,height in [(320,720),(430,932),(1440,1000)]:
            page.set_viewport_size({'width':width,'height':height});check('Final threshold layout fits '+str(width),page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        runs.append({'talent':talent,'seed':1,'actions':actions,'hp':final['player']['hp'],'actives':final['build']['actives'],'studiedBooks':studied,'route':ROUTE})
        page.locator('#retry').click();ready(page)
        check('Restart from the threshold clears all growth',state(page)['stage']==0 and not state(page)['player']['books'] and len(state(page)['build']['actives'])==1)
        check('Restart releases later-season textures',len(page.evaluate('trialInspection.renderer().residentArt'))==5)
        context.close()
    check('A real first-winter boss checkpoint was captured',checkpoint is not None)
    # Resume an actual earlier UI checkpoint in isolation, then deliberately lose.
    context=browser.new_context(storage_state=checkpoint,viewport={'width':390,'height':844},reduced_motion='reduce',service_workers='block')
    page=context.new_page();page.goto(URL,wait_until='networkidle');ready(page);page.locator('#resume-journey').click();ready(page)
    check('Death check resumes the actual winter boss',state(page)['stage']==3 and state(page)['battle']['enemyId']=='winter')
    for _ in range(150):
        if state(page)['scene']!='battle':break
        action=page.evaluate("""async()=>{const s=trialInspection.state(),{actionAvailability,primarySkill}=await import('../src/engine.js');return {type:'battle',id:['focus','potion','guard','wardWeave','bloom','mend'].find(id=>!actionAvailability(s,id))||primarySkill(s)};}""")
        perform(page,action)
    dead=state(page)
    check('Winter death resets books, skills, equipment, relations and choices',dead['scene']=='death' and dead['stage']==0 and dead['build']['actives']=={'fireball':1} and not dead['player']['books'] and not dead['inventory'] and not dead['flags'] and not dead['relations'])
    capture(page,'winter-death.png');resume(page);check('Reloading winter death cannot restore the old build',state(page)==dead)
    page.locator('#retry').click();ready(page);check('Winter death can restart a playable first spring',state(page)['scene']=='story' and len(page.evaluate('trialInspection.renderer().residentArt'))==5)
    browser.close()
report={'passed':len(checks),'checks':checks,'runs':runs,'realMobileHardwareTested':False,'realAdSdkTested':False,'deathScenario':'An actual first-winter boss UI checkpoint was resumed in an isolated browser context.'}
(OUT/'seasonal-browser-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
