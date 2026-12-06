"""Upgrade the shipped summer cache, then resume a genuine UI checkpoint into winter offline."""
import json
import os
import tempfile
import threading
import zipfile
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
BASE=Path(os.environ.get('SEASON_LEGACY_ZIP','/workspace/game-delivery/time-curse-wizard-spring-summer-7a6150f785c1.zip'))
OUT=Path('/workspace/game-delivery/seasonal-play')
CHECKPOINT=OUT/'autumn-chapter-checkpoint.json'
checks=[]
def check(name,value):
    assert value,name
    checks.append(name)
class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_GET(self):
        if 'If-Modified-Since' in self.headers:del self.headers['If-Modified-Since']
        super().do_GET()
    def end_headers(self):self.send_header('Cache-Control','no-cache');super().end_headers()
def ready(page):page.wait_for_function("document.body.dataset.phase==='ready'")

with tempfile.TemporaryDirectory(prefix='tcw-season-offline-') as directory:
    base=Path(directory);old=base/'old';old.mkdir()
    with zipfile.ZipFile(BASE) as z:z.extractall(old)
    live=base/'live';live.symlink_to(old,target_is_directory=True)
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=str(live)))
    if server.server_port==50002:raise RuntimeError('Reserved port selected; rerun.')
    thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    url='http://127.0.0.1:'+str(server.server_port)
    try:
        with sync_playwright() as api:
            browser=api.chromium.launch(executable_path='/usr/bin/chromium',headless=True)
            context=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
            page=context.new_page();page.goto(url+'/',wait_until='networkidle');page.evaluate("navigator.serviceWorker.register('/sw.js')")
            page.wait_for_function('Boolean(navigator.serviceWorker.controller)')
            old_source=page.evaluate("async()=>await (await caches.match(location.origin+'/trial/journey.js')).text()")
            check('A real two-season build is cached before upgrading','MAX_PLAYABLE_STAGE=1' in old_source)
            link=base/'next';link.symlink_to(ROOT/'dist',target_is_directory=True);os.replace(link,live)
            page.goto(url+'/trial/play.html?debug=1',wait_until='commit');ready(page)
            build=json.loads((ROOT/'dist/build-info.json').read_text())['version']
            page.wait_for_function('(v)=>navigator.serviceWorker.controller.scriptURL.endsWith("/sw.js")&&document.body.dataset.scene==="menu"',arg=build)
            cached=page.evaluate("async()=>await (await caches.match(location.origin+'/trial/journey.js')).text()")
            check('The summer worker updates to the eight-season module graph','MAX_PLAYABLE_STAGE=CHAPTERS.length-1' in cached)
            # Restore the unmodified localStorage payload captured by seasonal_browser_checks.py.
            entries=json.loads(CHECKPOINT.read_text())['origins'][0]['localStorage']
            save=json.loads(next(e['value'] for e in entries if e['name']=='tcw.spring-preview.run.v1'))
            check('The checkpoint is an actual autumn chapter stop',save['state']['stage']==2 and save['state']['scene']=='chapter' and len(save['state']['player']['books'])==3)
            page.evaluate('(entries)=>{for(const e of entries)localStorage.setItem(e.name,e.value)}',entries)
            context.set_offline(True);page.reload(wait_until='domcontentloaded');ready(page)
            page.locator('#resume-journey').click();ready(page)
            check('The saved autumn checkpoint resumes offline',page.evaluate('trialInspection.state()')==save['state'])
            page.locator('[data-travel]').click();ready(page)
            check('Travel loads all winter art without a network',page.evaluate("trialInspection.state().stage===3&&trialInspection.renderer().art==='villageWinter'&&trialInspection.renderer().residentArt.length===7"))
            page.locator('[data-choice="0"]').click();ready(page);page.locator('[data-continue]').click();ready(page)
            check('A real winter encounter starts offline',page.evaluate("trialInspection.state().stage===3&&trialInspection.state().scene==='battle'&&trialInspection.renderer().season==='winter'"))
            before=page.evaluate('trialInspection.state()')
            page.locator('[data-skill="fireball"]').click();ready(page)
            after=page.evaluate('trialInspection.state()')
            check('Offline combat commits a real turn',after['revision']==before['revision']+1 and after['scene'] in ['battle','reward'])
            page.reload(wait_until='domcontentloaded');ready(page);page.locator('#resume-journey').click();ready(page)
            check('An offline reload preserves the committed winter turn',page.evaluate('trialInspection.state()')==after)
            check('All twelve new encounter files exist in the current cache',page.evaluate("""async()=>{const names=['autumn','winter'].flatMap(s=>['mage','knight'].flatMap(t=>['thorn','mushroom','guardian'].map(e=>`${s}-${t}-${e}.webp`)));return (await Promise.all(names.map(n=>caches.match(location.origin+'/assets/art/'+n)))).every(r=>r?.ok)}"""))
            page.evaluate("scrollTo({top:0,behavior:'instant'})");page.screenshot(path=str(OUT/'winter-offline.png'),full_page=True)
            browser.close()
    finally:server.shutdown();server.server_close();thread.join()
report={'passed':len(checks),'checks':checks,'build':build,'legacyBuild':'7a6150f785c1','restoredCheckpoint':'Captured by normal UI play, not constructed growth.','realMobileHardwareTested':False}
(OUT/'seasonal-offline-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
