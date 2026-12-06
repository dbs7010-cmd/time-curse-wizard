#!/usr/bin/env python3
"""V3 real-renderer checks; fixtures are labelled separately from ordinary play."""
import argparse,json
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_helpers import start_talent,deterministic_seed,POLICY_JS
parser=argparse.ArgumentParser();parser.add_argument('--url',default='http://127.0.0.1:3000/game/');args=parser.parse_args()
OUT=Path('/workspace/game-delivery');OUT.mkdir(exist_ok=True)
KEY='tcw.journey.v1';PROFILE='tcw.account-rights.v1';checks=[]
def saved(page):return page.evaluate('key=>JSON.parse(localStorage.getItem(key))',KEY)
def settle(page):page.wait_for_function("!document.querySelector('#game').classList.contains('input-locked')")
def passed(name,detail=''):
    checks.append({'name':name,'result':'PASS','detail':detail});print('PASS:',name,detail,flush=True)
def resume(page):page.reload(wait_until='networkidle');page.get_by_role('button',name='이어서 걷기',exact=True).click()
def act_ui(page,action):
    if action['type']=='choose':page.locator('[data-choice="'+str(action['index'])+'"]').click()
    elif action['type']=='continue':page.locator('[data-continue]').click()
    elif action['type']=='battle':page.locator('[data-action="'+action['id']+'"]').click()
    elif action['type']=='reroll':page.locator('#reroll-reward').click()
    elif action['type']=='take':
        page.locator('.reward-card').nth(action['index']).click()
        if action.get('replace'):page.locator('#replace-skill').select_option(action['replace'])
        page.locator('#confirm-reward').click()
    else:raise AssertionError('Unexpected action '+str(action))
    settle(page)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True)
    for talent,primary in [('mage','fireball'),('spellblade','arcslash'),('guardian','shieldbash'),('necromancer','wither'),('alchemist','sparkcoil')]:
        context=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        deterministic_seed(context)
        context.add_init_script("localStorage.setItem('tcw.settings.v1',JSON.stringify({music:.25,effects:.25,muted:false,reduced:false,fast:true}));")
        page=context.new_page();errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto(args.url,wait_until='networkidle')
        if talent=='mage':
            page.get_by_role('button',name='숲의 작은 상점',exact=True).click()
            assert '30일' in page.locator('.travel-pass').inner_text() and '1,200' in page.locator('.travel-pass').inner_text()
            assert page.locator('[data-product]').count()==6
            assert all(page.locator('[data-product]').nth(i).is_disabled() for i in range(6))
            page.get_by_role('button',name='광고 보기',exact=True).click()
            page.locator('#toast').get_by_text('보석 광고를 준비하고 있습니다.',exact=False).wait_for()
            assert page.locator('.shop-wallet strong').inner_text()=='0'
            page.screenshot(path=str(OUT/'polished-shop.png'),full_page=True)
            page.get_by_role('button',name='닫기',exact=True).click()
            passed('shop follows the observed 30-day redraw pass, gemstone bundles and rewarded-gem structure','No SDK: disabled checkout, failed ad grants no gems')
            page.get_by_role('button',name='새로운 여정',exact=True).click()
            assert page.locator('.talent-option').count()==5
            assert page.locator('.talent-access[aria-label="유료 해금"]').count()==3
            assert not page.locator('.talent-option small,.talent-intro').count()
            for width,height in [(360,740),(390,844)]:
                page.set_viewport_size({'width':width,'height':height})
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.screenshot(path=str(OUT/'v3-talents.png'),full_page=True)
            page.get_by_role('button',name='닫기',exact=True).click()
        start_talent(page,talent)
        initial=saved(page);assert initial['talent']==talent and list(initial['build']['actives'])==[primary]
        assert initial['trial']==(talent not in ['mage','spellblade'])
        assert page.evaluate('key=>localStorage.getItem(key)',PROFILE) is None
        interactions=0;first=True;boss=False
        for _ in range(300):
            state=saved(page);assert state is not None,talent+' died before the spring guardian'
            if state['scene']=='chapter':break
            if state['scene']=='battle' and first:
                first=False
                assert page.locator('[data-action="'+primary+'"]').is_enabled()
                assert page.locator('.hero').count()==1
                before=state
                page.locator('[data-action="'+primary+'"]').click()
                page.locator('.skill-pulse').wait_for(state='attached',timeout=3000)
                assert page.locator('.projectile,.attack-lunge').count()==0
                settle(page);interactions+=1
                assert saved(page)['revision']==before['revision']+1
                assert saved(page)['battle']['hp']<before['battle']['hp']
                page.screenshot(path=str(OUT/('v3-'+talent+'-battle.png')),full_page=True,animations='disabled')
                continue
            if state['scene']=='battle' and state['battle']['enemyId']=='spring' and not boss:
                boss=True
                page.screenshot(path=str(OUT/('v3-'+talent+'-boss.png')),full_page=True,animations='disabled')
            act_ui(page,page.evaluate(POLICY_JS,state));interactions+=1
        else:raise AssertionError('Spring UI play did not terminate')
        assert state['completed']==[0] and state['player']['books']==['spring']
        assert not errors,errors
        passed('ordinary spring UI play: '+talent,str(interactions)+' interactions; distinct '+primary+'; trial rights unchanged')
        if talent=='alchemist':
            # Test fixture: later-chapter reward, five full active slots, no ad SDK.
            page.evaluate("""async key=>{const {newRun,step}=await import('./src/engine.js');const {learnSkill}=await import('./src/combat-skills.js');let s=newRun(3014,'mage');for(const a of [{type:'choose',index:0},{type:'continue'},{type:'choose',index:1},{type:'continue'}])s=step(s,a).state;for(const id of ['comet','splitSpark','ashBrand','mend'])learnSkill(s,id);s.stage=1;s.node=3;s.scene='reward';s.battle=null;s.reward={offers:['skill:wardWeave','skill:renewal','heart'],boss:false,rerolls:1};localStorage.setItem(key,JSON.stringify(s));}""",KEY)
            resume(page);before=saved(page)
            page.locator('#reroll-reward').click()
            page.locator('#toast').get_by_text('광고를 불러올 수 없어요.',exact=False).wait_for()
            assert saved(page)==before
            page.locator('[data-reward="skill:wardWeave"]').click()
            assert page.locator('#confirm-reward').is_disabled()
            assert not page.locator('#replace-skill option[value="fireball"]').count()
            page.locator('#replace-skill').select_option('mend')
            page.locator('#confirm-reward').click();settle(page)
            learned=saved(page)['build']['actives'];assert len(learned)==5 and 'wardWeave' in learned and 'mend' not in learned and 'fireball' in learned
            passed('fixture: ad unavailability preserves rewards; five-slot replacement is explicit and protects the starter')
            page.evaluate("({key,profileKey,state})=>{localStorage.setItem(key,JSON.stringify(state));localStorage.setItem(profileKey,JSON.stringify({version:1,gems:0,unlockedTalents:['mage','spellblade'],removeAds:true,monthlyPass:null}));}",{'key':KEY,'profileKey':PROFILE,'state':before})
            resume(page);assert '광고 면제' in page.locator('#reroll-reward').inner_text()
            page.locator('#reroll-reward').click();settle(page)
            assert saved(page)['reward']['rerolls']==0
            passed('fixture: the ad-removal entitlement skips an ad while keeping the one-redraw limit')
            page.get_by_role('button',name='설정',exact=True).click()
            page.get_by_role('button',name='구매 권한 복원' ,exact=True).click()
            page.locator('#toast').get_by_text('구매 복원 서비스가 아직 연결되지 않았습니다.',exact=False).wait_for()
            page.get_by_role('button',name='닫기',exact=True).click()
            passed('fixture: real-store restore is clearly unavailable without granting rights')
            profile={'version':1,'gems':12,'unlockedTalents':['mage','spellblade','guardian'],'removeAds':True,'monthlyPass':None}
            page.evaluate("""async ({key,profileKey,profile})=>{const {newRun,step}=await import('./src/engine.js');let s=newRun(3014,'guardian');for(const a of [{type:'choose',index:0},{type:'continue'},{type:'choose',index:1},{type:'continue'}])s=step(s,a).state;s.player.hp=1;s.player.armor=0;s.player.mana=0;s.player.potions=0;localStorage.setItem(key,JSON.stringify(s));localStorage.setItem(profileKey,JSON.stringify(profile));}""",{'key':KEY,'profileKey':PROFILE,'profile':profile})
            resume(page);page.locator('[data-action="focus"]').click();settle(page)
            assert page.locator('#game').get_attribute('data-scene')=='death' and saved(page) is None
            assert page.evaluate('key=>JSON.parse(localStorage.getItem(key))',PROFILE)==profile
            page.get_by_role('button',name='첫 번째 봄에서 눈뜨기',exact=True).click();settle(page)
            reset=saved(page);assert reset['talent']=='guardian' and reset['build']=={'actives':{'shieldbash':1},'passives':{},'uses':{}} and not reset['relations']
            assert page.evaluate('key=>JSON.parse(localStorage.getItem(key))',PROFILE)==profile
            passed('fixture: death resets the guardian run while the separate test entitlement profile persists','Not an actual purchase or store-restore test')
        context.close()
    browser.close()
(OUT/'v3-browser-report.json').write_text(json.dumps({'environment':'Chromium/Linux, touch-enabled mobile emulation; no physical handset','checks':checks,'limitations':['Test profile injection is not a purchase','No real SDK ads, receipts or store restore','Human enjoyment is not established by automated play']},ensure_ascii=False,indent=2))
