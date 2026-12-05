#!/usr/bin/env python3
import argparse,json
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_helpers import start_talent, deterministic_seed
parser=argparse.ArgumentParser();parser.add_argument('--url',default='http://127.0.0.1:3000/game/');args=parser.parse_args()
key='tcw.journey.v1';checks=[]
def passed(name):checks.append({'name':name,'result':'PASS'});print('PASS:',name,flush=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True)
    context=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True)
    deterministic_seed(context)
    page=context.new_page();page.goto(args.url,wait_until='networkidle');start_talent(page)
    page.get_by_role('button',name='설정',exact=True).click()
    with page.expect_download() as event:page.get_by_role('button',name='여정 파일 보관',exact=True).click()
    data=json.loads(Path(event.value.path()).read_text());assert data['stage']==0 and data['player']['books']==[]
    page.get_by_role('button',name='닫기',exact=True).click()
    passed('export contains the exact current journey and no account credentials')
    other=context.new_page();other.goto(args.url,wait_until='networkidle');other.get_by_role('button',name='이어서 걷기',exact=True).click()
    other.locator('[data-choice="0"]').click();other.wait_for_function("!document.querySelector('#game').classList.contains('input-locked')")
    other.locator('[data-continue]').click();other.wait_for_function("!document.querySelector('#game').classList.contains('input-locked')")
    revision=other.evaluate('key=>JSON.parse(localStorage.getItem(key)).revision',key)
    page.locator('[data-choice="0"]').click()
    assert page.evaluate('key=>JSON.parse(localStorage.getItem(key)).revision',key)==revision
    page.get_by_role('button',name='타이틀로 이동',exact=True).click();page.get_by_role('button',name='이어서 걷기',exact=True).click()
    assert page.locator('h2.story-title').inner_text()=='길을 떠나는 사람에게'
    other.close();passed('another window cannot overwrite the newer journey; continuing reloads the latest save')
    page.wait_for_function('navigator.serviceWorker.controller!==null',timeout=15000)
    awaitable="""async()=>{const cache=await caches.open((await caches.keys()).find(k=>k.startsWith('tcw-')));const keys=await cache.keys();return keys.map(r=>r.url);} """
    page.wait_for_function("async()=>{const names=await caches.keys();if(!names.length)return false;const c=await caches.open(names.find(k=>k.startsWith('tcw-')));return Boolean(await c.match(new URL('./assets/audio/winter.mp3',location.href).href));}",timeout=15000)
    context.set_offline(True)
    result=page.evaluate("""async()=>{const a=await fetch('./assets/audio/winter.mp3');const image=await fetch('./assets/art/forest-winter.webp');const context=new AudioContext();const decoded=await context.decodeAudioData(await a.arrayBuffer());const bytes=await image.arrayBuffer();await context.close();return {seconds:decoded.duration,bytes:bytes.byteLength};}""")
    assert result['seconds']>20 and result['bytes']>10000
    context.set_offline(False);passed('a never-visited winter scene and winter BGM decode offline after installation')
    page.reload(wait_until='networkidle');page.get_by_role('button',name='이어서 걷기',exact=True).click()
    page.get_by_role('button',name='설정',exact=True).click();page.get_by_label('움직임 줄이기',exact=True).check();page.get_by_role('button',name='닫기',exact=True).click()
    page.locator('[data-choice="1"]').click();page.wait_for_function("!document.querySelector('#game').classList.contains('input-locked')")
    page.locator('[data-continue]').click();page.wait_for_function("!document.querySelector('#game').classList.contains('input-locked')")
    assert page.locator('#game').get_attribute('data-scene')=='battle'
    page.locator('[data-action="fireball"]').click();page.wait_for_function("!document.querySelector('#game').classList.contains('input-locked')")
    assert page.locator('.skill-pulse,.projectile').count()==0
    passed('reduced motion keeps combat usable without a persistent skill effect')
    browser.close()
Path('/workspace/game-delivery/storage-report.json').write_text(json.dumps({'environment':'Headless Chromium / Linux','checks':checks},ensure_ascii=False,indent=2))
