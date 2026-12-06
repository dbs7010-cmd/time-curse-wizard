"""Check summer ambience, real WebAudio starts, and short blade/magic feedback."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=Path('/workspace/game-delivery/summer-play')
URL=os.environ.get('SPRING_URL','http://127.0.0.1:3000/game/trial/play.html?debug=1')
policy='\n'.join(line for line in (ROOT/'tests/policy.mjs').read_text().splitlines() if not line.startswith('import ')).replace('export function','function')
POLICY="""async s=>{const {actionAvailability,currentNode,intent,knownSpells,primarySkill}=await import('../src/engine.js');const {SKILLS,TALENTS,rewardInfo,skillLevel}=await import('../src/skills.js');"""+policy+"return choosePolicy(s,2,{rerolls:'free'});}"
checks=[]
def check(name,value):
    assert value,name
    checks.append(name)
def ready(page):page.wait_for_function("document.body.dataset.phase==='ready'")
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
with sync_playwright() as api:
    browser=api.chromium.launch(executable_path='/usr/bin/chromium',headless=True)
    context=browser.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce',service_workers='block')
    context.add_init_script('crypto.getRandomValues=array=>{array.fill(7);return array;}')
    page=context.new_page();errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(URL,wait_until='networkidle');ready(page);page.locator('[data-talent="spellblade"]').click();ready(page)
    for _ in range(200):
        s=page.evaluate('trialInspection.state()')
        if s['stage']==1 and s['scene']=='battle':break
        perform(page,page.evaluate(POLICY,s))
    check('Presentation check reaches a summer fight without injected state',s['stage']==1 and s['scene']=='battle')
    page.wait_for_function("trialInspection.audio().played.includes('summer')")
    check('Summer music actually starts through WebAudio',page.evaluate("trialInspection.audio().state==='running'&&!trialInspection.audio().error"))
    page.locator('#settings-open').click();page.locator('[data-setting="reducedMotion"]').uncheck();page.locator('[data-setting="fast"]').check();page.locator('#dialog-close').click()
    page.wait_for_function('trialInspection.renderer().petals>0')
    check('Summer light motes animate within the four-particle cap',page.evaluate("trialInspection.renderer().ambient==='light'&&trialInspection.renderer().petals<=4"))
    page.locator('[data-skill="runeEdge"]').click();page.wait_for_function("document.body.dataset.event==='cast'")
    check('Magic resolves with locked inputs',page.evaluate("document.body.dataset.phase==='resolving'") and page.locator('[data-skill="arcslash"]').is_disabled())
    ready(page)
    check('The cast produces a short result and spent use',page.evaluate("trialInspection.state().build.uses.runeEdge>0") and page.locator('#turn-log p').count()==2)
    perform(page,{'type':'battle','id':'arcslash'})
    page.wait_for_function("trialInspection.audio().played.includes('blade-cast')&&trialInspection.audio().played.includes('cast')")
    check('Magic and blade have separate playing sound cues',True)
    page.locator('#settings-open').click();page.locator('[data-setting="reducedMotion"]').check();page.locator('#dialog-close').click()
    check('Reduced motion clears all ambient motes',page.evaluate('trialInspection.renderer().petals')==0)
    for _ in range(160):
        s=page.evaluate('trialInspection.state()')
        if s['scene']=='battle' and s['battle']['enemyId']=='summer':break
        perform(page,page.evaluate(POLICY,s))
    check('The scene reaches the summer guardian',s['scene']=='battle' and s['battle']['enemyId']=='summer')
    page.wait_for_function("trialInspection.audio().played.includes('boss')&&trialInspection.audio().played.includes('boss-intro')")
    check('Guardian entry cue and boss music actually start',True)
    audio=page.evaluate('trialInspection.audio()')
    check('No browser exceptions or audio decoding failures',not errors and not audio['error'])
    browser.close()
report={'passed':len(checks),'checks':checks,'audio':audio,'realMobileHardwareTested':False,'referenceAudioAuditioned':False}
(OUT/'summer-presentation-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
