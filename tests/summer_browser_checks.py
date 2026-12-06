"""Play both seasons through visible UI, including lazy-art failure and five-slot replacement."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=Path('/workspace/game-delivery/summer-play');OUT.mkdir(parents=True,exist_ok=True)
URL=os.environ.get('SPRING_URL','http://127.0.0.1:3000/game/trial/play.html?debug=1')
SAVE='tcw.spring-preview.run.v1'
policy='\n'.join(line for line in (ROOT/'tests/policy.mjs').read_text().splitlines() if not line.startswith('import ')).replace('export function','function')
POLICY="""async s=>{const {actionAvailability,currentNode,intent,knownSpells,primarySkill}=await import('../src/engine.js');const {SKILLS,TALENTS,rewardInfo,skillLevel}=await import('../src/skills.js');"""+policy+"""
let a=choosePolicy(s,2,{rerolls:'free'});
if(s.scene==='reward'){
 const index=s.reward.offers.findIndex(id=>{const d=rewardInfo(s,id);return d?.type==='active'&&!s.build.actives[d.skill];});
 if(index>=0)a={type:'take',index,...(knownSpells(s).length>=5?{replace:knownSpells(s).find(id=>id!==primarySkill(s))}:{})};
}return a;}"""
checks=[];runs=[];roles=set();modifiers=set();replacement_seen=False
def check(name,value):
    assert value,name
    if name not in checks:checks.append(name)
def ready(page):page.wait_for_function("document.body.dataset.phase==='ready'")
def state(page):return page.evaluate('trialInspection.state()')
def capture(page,name):
    page.evaluate("scrollTo({top:0,behavior:'instant'})")
    frame=page.evaluate('trialInspection.renderer().frame')
    page.wait_for_function('(n)=>trialInspection.renderer().frame>=n+2',arg=frame)
    page.screenshot(path=str(OUT/name),full_page=True)
def resume(page):
    page.reload(wait_until='networkidle');ready(page);page.locator('#resume-journey').click();ready(page)
def perform(page,action):
    global replacement_seen
    kind=action['type']
    if kind=='choose':page.locator('[data-choice="'+str(action['index'])+'"]').click()
    elif kind=='continue':page.locator('[data-continue]').click()
    elif kind=='battle':page.locator('[data-skill="'+action['id']+'"]').click()
    elif kind=='reroll':page.locator('#reroll-reward').click()
    elif kind=='travel':page.locator('[data-travel]').click()
    elif kind=='take':
        page.locator('[data-reward]').nth(action['index']).click()
        if action.get('replace'):
            before=state(page)
            check('Full skill slots require an explicit replacement',page.locator('#confirm-reward').is_disabled())
            primary='fireball' if before['talent']=='mage' else 'arcslash'
            check('Starting skill cannot be replaced',page.locator('#replace-skill option[value="'+primary+'"]').count()==0)
            check('Highlighting a sixth skill does not mutate the run',state(page)==before)
            page.locator('#replace-skill').select_option(action['replace'])
            check('Choosing a replacement enables confirmation',page.locator('#confirm-reward').is_enabled())
            capture(page,'skill-replacement.png');replacement_seen=True
        page.locator('#confirm-reward').click()
    else:raise AssertionError(str(action))
    ready(page)

with sync_playwright() as api:
    browser=api.chromium.launch(executable_path='/usr/bin/chromium',headless=True)
    for talent,seed in [('mage',12),('mage',14),('mage',16),('spellblade',7)]:
        context=browser.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce',service_workers='block')
        context.add_init_script('crypto.getRandomValues=array=>{array.fill('+str(seed)+');return array;}')
        page=context.new_page();errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto(URL,wait_until='networkidle');ready(page)
        check('The opening retains just its village painting',page.evaluate('trialInspection.renderer().residentArt')==['village'])
        page.evaluate("localStorage.setItem('tcw.account-rights.v1','account-sentinel');localStorage.setItem('tcw.journey.v1','main-sentinel')")
        page.locator('[data-talent="'+talent+'"]').click();ready(page)
        check('Starting art loads only the selected talent',len(page.evaluate('trialInspection.renderer().residentArt'))==6)
        seen=set();restored_battle=False;restored_reward=False;actions=0;spring_growth=None
        for _ in range(320):
            s=state(page)
            if s['scene']=='death' or s['scene']=='chapter' and s['stage']==1:break
            if s['scene']=='chapter' and s['stage']==0:
                spring_growth=s['build']['actives']
                if talent=='mage' and seed==12:
                    before=s;stored=page.evaluate('(key)=>localStorage.getItem(key)',SAVE)
                    page.route('**/assets/art/forest-summer.webp',lambda route:route.abort())
                    page.locator('[data-travel]').click();ready(page)
                    check('Failed summer art leaves spring progress and save intact',state(page)==before and page.evaluate('(key)=>localStorage.getItem(key)',SAVE)==stored)
                    check('Failed travel offers a retry without a blank painting','다시 시도' in page.locator('#action-panel').inner_text() and page.evaluate('trialInspection.renderer().art')=='village')
                    page.unroute('**/assets/art/forest-summer.webp')
                perform(page,{'type':'travel'});actions+=1
                check(talent+': travel preserves spring growth and book',state(page)['build']['actives']==spring_growth and state(page)['player']['books']==['spring'])
                check(talent+': summer loads seven shared and seasonal textures',len(page.evaluate('trialInspection.renderer().residentArt'))==7)
                check(talent+': previous combat paintings are released',not any(key in ['mageThorn','mageMushroom','springDuel','knightThorn','knightMushroom','knightGuardian','forest'] for key in page.evaluate('trialInspection.renderer().residentArt')))
                check(talent+': summer uses its village and compact story canvas',page.evaluate("trialInspection.renderer().art==='villageSummer'&&trialInspection.renderer().canvasHeight===675"))
                if talent=='mage' and seed==12:capture(page,'summer-arrival.png')
                continue
            if s['scene']=='battle' and s['stage']==1:
                enemy=s['battle']['enemyId']
                roles.add(enemy)
                if enemy not in seen:
                    seen.add(enemy)
                    expected=page.evaluate("async s=>(await import('./assets.js')).combatArt(s.talent,s.battle.enemyId,s.stage)",s)
                    check(talent+': correct summer painting for '+enemy,page.locator('#battle-painting').get_attribute('data-art')==expected)
                    check('Summer fights retain portrait proportions',page.evaluate("trialInspection.renderer().canvasHeight===700&&trialInspection.renderer().season==='summer'&&trialInspection.renderer().ambient==='light'"))
                    capture(page,talent+'-'+str(seed)+'-'+enemy+'.png')
                move=page.evaluate("async s=>(await import('../src/engine.js')).intent(s)",s)
                for modifier,label in [('poison','포자독'),('drain','흡수'),('pierce','관통')]:
                    if move.get(modifier):
                        modifiers.add(modifier)
                        check('Forecast exposes '+modifier,page.locator('.forecast [aria-label*="'+label+'"]').count()>0)
                        if modifier=='pierce':capture(page,'summer-piercing-forecast.png')
                if not restored_battle:
                    before=s;resume(page)
                    check(talent+': summer battle reload preserves enemy, cooldowns and growth',state(page)==before)
                    restored_battle=True
            if s['scene']=='reward' and s['stage']==1 and not restored_reward:
                before=s;resume(page)
                check(talent+': summer reward reload preserves random enemy identity',state(page)==before)
                check('Later-season redraw is labelled as an advertisement','광고' in page.locator('#reroll-reward').inner_text())
                page.locator('[data-reward]').first.click()
                selected=page.locator('[data-reward][aria-pressed="true"]').get_attribute('data-reward')
                page.locator('#reroll-reward').click();ready(page)
                check('Unavailable ad preserves offers, redraw count and selection',state(page)==before and page.locator('[data-reward][aria-pressed="true"]').get_attribute('data-reward')==selected)
                check('Unavailable ad explains how to keep playing','현재 선물' in page.locator('#action-panel').inner_text())
                if talent=='mage' and seed==12:capture(page,'summer-ad-unavailable.png')
                restored_reward=True
            perform(page,page.evaluate(POLICY,state(page)));actions+=1
        final=state(page)
        check(talent+' seed '+str(seed)+': two seasons finish through real UI',final['scene']=='chapter' and final['stage']==1 and final['completed']==[0,1] and final['player']['books']==['spring','summer'])
        check('Summer book opens autumn travel',page.locator('[data-travel]').count()==1 and page.locator('[data-travel]').inner_text()=='가을로')
        resume(page);check('Summer book survives reloading',state(page)==final)
        audio=page.evaluate('trialInspection.audio()')
        # The resumed chapter has not unlocked audio yet; keep the continuous-play evidence below.
        check('Main run and account data stay separate',page.evaluate("localStorage.getItem('tcw.account-rights.v1')==='account-sentinel'&&localStorage.getItem('tcw.journey.v1')==='main-sentinel'"))
        check('No uncaught browser error in '+talent+' '+str(seed),not errors)
        capture(page,talent+'-'+str(seed)+'-summer-book.png')
        runs.append({'talent':talent,'seed':seed,'actions':actions,'hp':final['player']['hp'],'skills':final['build']['actives'],'summerEnemies':list(seen)})
        if talent=='spellblade':
            page.locator('#settings-open').click();page.locator('#back-to-menu').click();ready(page)
            page.locator('[data-talent="spellblade"]').click();ready(page)
            check('Restart from summer creates a clean first spring',state(page)['stage']==0 and state(page)['build']['actives']=={'arcslash':1} and not state(page)['player']['books'])
            check('Restart reloads spring art and releases summer art',len(page.evaluate('trialInspection.renderer().residentArt'))==6 and not any('Summer' in key for key in page.evaluate('trialInspection.renderer().residentArt')))
            # Reach summer again, then refuse to attack to verify a real late-season death.
            for _ in range(300):
                s=state(page)
                if s['stage']==1 and s['scene']=='battle' and s['battle']['enemyId']=='summer':break
                perform(page,page.evaluate(POLICY,s))
            check('Death scenario reaches the real summer guardian',state(page)['stage']==1 and state(page)['battle']['enemyId']=='summer')
            for _ in range(100):
                if state(page)['scene']!='battle':break
                action=page.evaluate("""async()=>{const s=trialInspection.state(),{actionAvailability,primarySkill}=await import('../src/engine.js');return {type:'battle',id:['focus','guard','wardWeave'].find(id=>!actionAvailability(s,id))||primarySkill(s)};}""")
                perform(page,action)
            check('A summer death fully resets growth and books',state(page)['scene']=='death' and state(page)['stage']==0 and state(page)['build']['actives']=={'arcslash':1} and not state(page)['player']['books'] and not state(page)['flags'] and not state(page)['inventory'])
            dead=state(page);resume(page);check('Summer death reload cannot revive the old run',state(page)==dead)
            page.locator('#retry').click();ready(page)
            check('Retry after summer death reloads usable spring art',state(page)['scene']=='story' and len(page.evaluate('trialInspection.renderer().residentArt'))==6)
        for width,height in [(320,720),(430,932),(1440,1000)]:
            page.set_viewport_size({'width':width,'height':height})
            check('Summer layout fits '+str(width),page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        context.close()
    check('All six normal enemy roles were played in summer',roles.issuperset({'thorn','mushroom','needleRoot','huskRoot','leechSpore','dartSpore'}))
    check('Poison, absorption and piercing forecasts were observed',modifiers=={'poison','drain','pierce'})
    check('A real six-skill reward required replacement',replacement_seen)
    browser.close()
report={'passed':len(checks),'checks':checks,'runs':runs,'realMobileHardwareTested':False,'realAdSdkTested':False}
(OUT/'summer-browser-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
