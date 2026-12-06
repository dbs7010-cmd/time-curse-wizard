"""Upgrade a real previously shipped service worker, then play while offline."""
import json
import os
import tempfile
import threading
import zipfile
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
BASELINE=Path(os.environ.get('LEGACY_BUILD_ZIP','/workspace/game-delivery/time-curse-wizard-reference-trial-c1e548138bde.zip'))
OUT=Path('/workspace/game-delivery/spring-play');OUT.mkdir(parents=True,exist_ok=True)
checks=[]
def check(name,value):
    assert value,name
    checks.append(name)
class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_GET(self):
        # Match the managed Cloud server: always validate by its actual file body.
        # ZIP extraction timestamps must not produce a false 304 for an older build.
        if 'If-Modified-Since' in self.headers:del self.headers['If-Modified-Since']
        super().do_GET()
    def end_headers(self):
        self.send_header('Cache-Control','no-cache');super().end_headers()

with tempfile.TemporaryDirectory(prefix='tcw-pwa-check-') as directory:
    base=Path(directory);old=base/'old';old.mkdir()
    with zipfile.ZipFile(BASELINE) as archive:archive.extractall(old)
    live=base/'live';live.symlink_to(old,target_is_directory=True)
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=str(live)))
    if server.server_port==50002:raise RuntimeError('Reserved port selected; rerun to choose a different local port.')
    thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    url='http://127.0.0.1:'+str(server.server_port)
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True)
            context=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
            page=context.new_page();page.goto(url+'/',wait_until='networkidle')
            page.evaluate("navigator.serviceWorker.register('/sw.js')")
            page.wait_for_function('Boolean(navigator.serviceWorker.controller)')
            old_source=page.evaluate("async()=>{const r=await caches.match(location.origin+'/trial/app.js');return r?await r.text():'';}")
            check('The browser really has the old fixture-only module cached','let state=createTrial()' in old_source)
            next_link=base/'next';next_link.symlink_to(ROOT/'dist',target_is_directory=True);os.replace(next_link,live)
            page.goto(url+'/trial/play.html?debug=1',wait_until='commit')
            try:page.wait_for_function("document.body.dataset.phase==='ready'&&document.body.dataset.scene==='menu'",timeout=35000)
            except Exception:
                page.screenshot(path=str(OUT/'pwa-failure.png'),full_page=True)
                print(json.dumps(page.evaluate("""async()=>({url:location.href,phase:document.body.dataset.phase,scene:document.body.dataset.scene,text:document.body.innerText.slice(-700),caches:await caches.keys(),workers:(await navigator.serviceWorker.getRegistrations()).map(r=>({active:r.active?.state,installing:r.installing?.state,waiting:r.waiting?.state}))})"""),ensure_ascii=False),flush=True)
                raise
            check('Old PWA cache upgrades to the new free-talent opening',page.locator('[data-talent="mage"]').count()==1 and page.evaluate('trialInspection.state()===null'))
            schema=page.evaluate("""()=>new Promise(resolve=>{const channel=new MessageChannel();channel.port1.onmessage=e=>resolve(e.data);navigator.serviceWorker.controller.postMessage({type:'tcw-schema'},[channel.port2]);})""")
            build=json.loads((ROOT/'dist/build-info.json').read_text())['version']
            check('The active worker is the current complete cache',schema.get('spring')==1 and schema.get('version')==build)
            page.screenshot(path=str(OUT/'pwa-upgraded.png'),full_page=True)
            context.set_offline(True);page.reload(wait_until='domcontentloaded')
            page.wait_for_function("document.body.dataset.phase==='ready'&&document.body.dataset.scene==='menu'")
            check('The updated opening survives an offline reload',page.locator('[data-talent="spellblade"]').is_enabled())
            page.locator('[data-talent="mage"]').click()
            for _ in range(4):
                page.wait_for_function("document.body.dataset.phase==='ready'")
                if page.locator('body').get_attribute('data-scene')=='story':page.locator('[data-choice]').first.click()
                else:page.locator('[data-continue]').click()
            page.wait_for_function("document.body.dataset.phase==='ready'&&document.body.dataset.scene==='battle'")
            check('The first fight and its painting also run offline',page.evaluate("trialInspection.state().battle.enemyId==='thorn'") and page.locator('#battle-painting').get_attribute('data-art')=='mageThorn')
            context.close()
            fresh=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,reduced_motion='reduce');page=fresh.new_page()
            page.goto(url+'/trial/play.html?debug=1&fresh=1',wait_until='networkidle')
            page.wait_for_function("document.body.dataset.phase==='ready'")
            page.wait_for_function('Boolean(navigator.serviceWorker.controller)')
            fresh.set_offline(True);page.reload(wait_until='domcontentloaded')
            page.wait_for_function("document.body.dataset.phase==='ready'&&document.body.dataset.scene==='menu'")
            check('A first visit reloads the correct game offline even with URL parameters',page.locator('[data-talent="mage"]').is_enabled())
            browser.close()
    finally:
        server.shutdown();server.server_close();thread.join()
report={'passed':len(checks),'checks':checks,'legacyBuild':'c1e548138bde','currentBuild':build,'realMobileHardwareTested':False}
(OUT/'pwa-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False,indent=2))
