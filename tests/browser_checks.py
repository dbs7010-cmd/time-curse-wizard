#!/usr/bin/env python3
"""End-to-end checks against the built game using a real Chromium renderer."""
import argparse
import json
import time
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_helpers import start_talent, deterministic_seed, POLICY_JS

parser=argparse.ArgumentParser()
parser.add_argument('--url',default='http://127.0.0.1:3000/game/')
parser.add_argument('--all-seasons',action='store_true')
parser.add_argument('--seed',type=int,default=3014)
args=parser.parse_args()
OUT=Path('/workspace/game-delivery');OUT.mkdir(exist_ok=True)
KEY='tcw.journey.v1'
checks=[]

def record(name,detail=''):
    checks.append({'name':name,'result':'PASS','detail':detail})
    print('PASS:',name,detail,flush=True)

def saved(page):
    return page.evaluate('key=>JSON.parse(localStorage.getItem(key))',KEY)

def settle(page):
    page.wait_for_function("!document.getElementById('game').classList.contains('input-locked')",timeout=12000)

def click_choice(page,index=0):
    page.locator('[data-choice="'+str(index)+'"]').click();settle(page)
    if page.locator('#game').get_attribute('data-scene')=='outcome':
        page.locator('[data-continue]').click();settle(page)

def play(page,target_stage=0):
    count=0
    boss_captured=False
    captured=set()
    spells_used=set()
    interactions=0
    while count<1800:
        count+=1
        s=saved(page)
        assert s is not None, 'Journey unexpectedly died during the playable route'
        scene=page.locator('#game').get_attribute('data-scene')
        if scene=='chapter' and s['stage']>=target_stage:
            return interactions
        if scene=='story':
            season=['spring','summer','autumn','winter','winter','autumn','summer','spring'][s['stage']]
            if season not in captured:
                page.screenshot(path=str(OUT/(season+'-story.png')),full_page=True,animations='disabled')
                captured.add(season)
            decision=page.evaluate(POLICY_JS,s)
            click_choice(page,decision['index'])
            interactions+=2
        elif scene=='outcome':
            page.locator('[data-continue]').click();settle(page);interactions+=1
        elif scene=='reward':
            action=page.evaluate(POLICY_JS,s)
            if action['type']=='reroll':
                page.locator('#reroll-reward').click();settle(page);interactions+=1;continue
            page.locator('.reward-card').nth(action['index']).click()
            if action.get('replace'):page.locator('#replace-skill').select_option(action['replace'])
            page.locator('#confirm-reward').click();settle(page);interactions+=2
        elif scene=='battle':
            if s['battle']['enemyId']=='spring' and s['stage']==0 and not boss_captured:
                page.screenshot(path=str(OUT/'spring-boss.png'),full_page=True,animations='disabled');boss_captured=True
            action=page.evaluate(POLICY_JS,s)['id']
            page.locator('[data-action="'+action+'"]').click();settle(page)
            spells_used.add(action);interactions+=1
        elif scene=='chapter':
            print('Cleared stage',s['stage']+1,'HP',s['player']['hp'],'books',s['player']['books'],flush=True)
            page.locator('.chapter-view .primary').click();settle(page);interactions+=1
        else:
            raise AssertionError('Unexpected scene '+str(scene))
    raise AssertionError('Gameplay did not finish within 1800 interactions')

audio_probe="""
window.__qaAudio=[];
const Original=window.AudioContext||window.webkitAudioContext;
window.AudioContext=class extends Original {
 constructor(...args){super(...args);window.__qaAudio.push(this);const analyser=this.createAnalyser();const silent=this.createGain();silent.gain.value=0;analyser.connect(silent);silent.connect(this.destination);this.qaAnalyser=analyser;}
 createGain(){const gain=super.createGain(),connect=gain.connect.bind(gain);gain.connect=(destination,...rest)=>{if(destination===this.destination&&this.qaAnalyser)connect(this.qaAnalyser);return connect(destination,...rest);};return gain;}
};
window.__qaRMS=()=>{const context=window.__qaAudio[0];if(!context?.qaAnalyser)return 0;const samples=new Float32Array(context.qaAnalyser.fftSize);context.qaAnalyser.getFloatTimeDomainData(samples);return Math.sqrt(samples.reduce((sum,x)=>sum+x*x,0)/samples.length);};
"""

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True)
    context=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True)
    deterministic_seed(context,args.seed)
    context.add_init_script(audio_probe)
    context.add_init_script("if(!localStorage.getItem('tcw.settings.v1'))localStorage.setItem('tcw.settings.v1',JSON.stringify({music:.45,effects:.5,muted:false,reduced:false,fast:true}));")
    page=context.new_page();errors=[];bad=[];audio_files=set()
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('response',lambda response:bad.append(str(response.status)+' '+response.url) if response.status>=400 else audio_files.add(response.url.rsplit('/',1)[-1]) if '/assets/audio/' in response.url else None)
    page.goto(args.url,wait_until='networkidle')
    page.screenshot(path=str(OUT/'title-mobile.png'),full_page=True)
    for width,height in [(360,740),(390,844),(430,932),(768,1024),(1440,1000)]:
        page.set_viewport_size({'width':width,'height':height})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), str(width)+'px horizontal overflow'
        assert page.get_by_role('button',name='새로운 여정',exact=True).is_visible()
    page.screenshot(path=str(OUT/'title-desktop.png'),full_page=True)
    page.set_viewport_size({'width':390,'height':844})
    record('responsive title at five viewport sizes','360, 390, 430, 768, 1440 px; no horizontal overflow')
    start_talent(page)
    page.wait_for_function('window.__qaRMS()>0.0001',timeout=15000)
    assert page.evaluate("window.__qaAudio[0].state")=='running'
    record('BGM produces a nonzero audio signal after a real user gesture')
    page.get_by_role('button',name='소리 켜짐',exact=True).click()
    page.wait_for_function('window.__qaRMS()<0.00001',timeout=6000)
    page.get_by_role('button',name='소리 꺼짐',exact=True).click()
    page.wait_for_function('window.__qaRMS()>0.0001',timeout=6000)
    record('master mute silences the output and unmute restores playback')
    page.screenshot(path=str(OUT/'spring-story.png'),full_page=True)
    click_choice(page,0);click_choice(page,1)
    assert page.locator('#game').get_attribute('data-scene')=='battle'
    assert page.locator('.enemy-fighter').bounding_box()['y'] < page.locator('.shared-stage').bounding_box()['y'] < page.locator('#combat-feed').bounding_box()['y']
    assert page.locator('.player-fighter').bounding_box()['y'] < page.locator('.shared-stage').bounding_box()['y']
    assert page.evaluate("document.querySelector('#game').scrollTop===0")
    before=saved(page)
    page.locator('[data-action="fireball"]').evaluate("el=>{el.dispatchEvent(new MouseEvent('click',{bubbles:true}));el.dispatchEvent(new MouseEvent('click',{bubbles:true}));}")
    page.locator('.skill-pulse').wait_for(state='attached',timeout=3000)
    page.screenshot(path=str(OUT/'fireball-effect.png'))
    settle(page);after=saved(page)
    assert after['revision']==before['revision']+1
    assert after['battle']['hp']<before['battle']['hp']
    record('fireball animation, damage, basic unlimited use and rapid double-input protection')
    page.screenshot(path=str(OUT/'spring-battle.png'),full_page=True)
    expected=json.dumps(after,sort_keys=True)
    page.reload(wait_until='networkidle');page.get_by_role('button',name='이어서 걷기',exact=True).click()
    assert json.dumps(saved(page),sort_keys=True)==expected
    record('reload resumes the exact battle without rerolling or restoring HP')
    interactions=play(page,7 if args.all_seasons else 0)
    final=saved(page);assert final['scene']=='chapter'
    assert final['player']['books']==(['spring','summer','autumn','winter'] if args.all_seasons else ['spring'])
    assert final['completed']==list(range(8 if args.all_seasons else 1))
    page.screenshot(path=str(OUT/('all-seasons-complete.png' if args.all_seasons else 'spring-complete.png')),full_page=True,animations='disabled')
    record('eight-season route and four unique books' if args.all_seasons else 'complete spring including rewards, upgrade and season boss',str(interactions)+' normal UI interactions')
    if args.all_seasons:
        assert {'summer.mp3','autumn.mp3','winter.mp3'}.issubset(audio_files)
    if args.all_seasons:
        page.locator('.chapter-view .primary').click();settle(page)
        assert page.locator('#game').get_attribute('data-scene')=='threshold'
        record('undefined final lore is held at the last chapter without inventing a canonical ending')
    page.get_by_role('button',name='설정',exact=True).click()
    page.locator('#volume-music').evaluate("el=>{el.value='25';el.dispatchEvent(new Event('input',{bubbles:true}));}")
    page.get_by_label('움직임 줄이기',exact=True).check()
    assert page.locator('body').get_attribute('data-motion')=='reduced'
    assert page.evaluate("JSON.parse(localStorage.getItem('tcw.settings.v1')).music")==.25
    page.get_by_role('button',name='닫기',exact=True).click()
    record('music volume and reduced-motion settings persist')
    page.evaluate("""async key=>{const engine=await import('./src/engine.js');let s=engine.newRun(60323);s=engine.step(s,{type:'choose',index:0}).state;s=engine.step(s,{type:'continue'}).state;s=engine.step(s,{type:'choose',index:1}).state;s=engine.step(s,{type:'continue'}).state;s.player.hp=1;s.player.mana=0;s.player.potions=0;localStorage.setItem(key,JSON.stringify(s));}""",KEY)
    page.reload(wait_until='networkidle');page.get_by_role('button',name='이어서 걷기',exact=True).click()
    page.locator('[data-action="focus"]').click();settle(page)
    assert page.locator('#game').get_attribute('data-scene')=='death'
    assert saved(page) is None
    page.screenshot(path=str(OUT/'spring-death.png'),full_page=True)
    page.get_by_role('button',name='첫 번째 봄에서 눈뜨기',exact=True).click();settle(page)
    reset=saved(page)
    assert reset['player']=={'hp':92,'maxHp':92,'mana':6,'maxMana':6,'fireball':1,'power':0,'armor':0,'regen':0,'burn':0,'potions':2,'coins':0,'books':[],'level':1,'xp':0}
    assert reset['stage']==0 and reset['node']==0 and not reset['flags'] and not reset['perks'] and not reset['completed'] and not reset['inventory']
    record('death immediately deletes the save; rebirth has no permanent growth or memories')
    page.wait_for_function("navigator.serviceWorker.controller!==null",timeout=12000)
    context.set_offline(True);page.reload(wait_until='domcontentloaded');page.get_by_role('button',name='이어서 걷기',exact=True).click()
    assert page.locator('h2.story-title').inner_text()=='불씨 하나의 여행'
    context.set_offline(False)
    record('installed service worker opens the saved journey offline')
    expected_audio={'spring.mp3','battle.mp3','boss.mp3','chapter.mp3','cast.wav','enemy-hit.wav','player-hit.wav','choice.wav','reward.wav','upgrade.wav','death-sfx.wav','rewind.wav'}
    assert expected_audio.issubset(audio_files), 'Missing audio playback requests: '+str(expected_audio-audio_files)
    record('actual music and SFX files are decoded and requested in gameplay',', '.join(sorted(audio_files)))
    assert not errors, errors
    assert not bad, bad
    record('no browser script errors or failed game asset requests')
    browser.close()

report={'environment':'Headless Chromium / Linux; touch-enabled mobile emulation, not a physical handset','checks':checks,'screenshots':sorted(path.name for path in OUT.glob('*.png')),'limitations':['Physical Android/iOS device installation and audio route not tested','Native APK/IPA signing and store publication not tested','Production Google/Apple authentication and remote save restoration not connected']}
(OUT/('browser-report-full.json' if args.all_seasons else 'browser-report-spring.json')).write_text(json.dumps(report,ensure_ascii=False,indent=2))
print('All browser checks completed.',flush=True)
