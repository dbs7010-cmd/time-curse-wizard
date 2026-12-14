#!/usr/bin/env python3
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import json,threading
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parents[1];O=R/'docs/art-additions-preview';O.mkdir(exist_ok=True);checks=[]
def check(label,value):
 if not value:raise AssertionError(label)
 checks.append(label)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(R)));threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as api:
  browser=api.chromium.launch(executable_path='/usr/bin/chromium',headless=True);p=browser.new_page(viewport={'width':1400,'height':1000});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(f'http://127.0.0.1:{server.server_port}/art-preview/image-additions.html');p.wait_for_function("document.body.dataset.ready==='true'",timeout=60000)
  check('All49 asset cards present',p.locator('.asset').count()==49);check('All delivery images decode',p.evaluate('[...document.images].every(i=>i.complete&&i.naturalWidth>0)'));check('No page errors',not errors)
  p.wait_for_function('window.__IMAGE_REVIEW.fx.every(x=>x.seen.size===6)',timeout=10000);check('All three FX display six frames',p.evaluate('__IMAGE_REVIEW.fx.length===3&&__IMAGE_REVIEW.fx.every(x=>x.seen.size===6)'))
  p.locator('#battle').screenshot(path=str(O/'battle.jpg'),type='jpeg',quality=92)
  p.locator('#role-equipment').screenshot(path=str(O/'equipment.jpg'),type='jpeg',quality=92)
  p.locator('#role-skill').screenshot(path=str(O/'icons.jpg'),type='jpeg',quality=94)
  p.locator('#role-sigil').screenshot(path=str(O/'sigils.jpg'),type='jpeg',quality=94)
  p.locator('#role-illustration').screenshot(path=str(O/'endings.jpg'),type='jpeg',quality=90)
  p.locator('#adaptive').screenshot(path=str(O/'adaptive.jpg'),type='jpeg',quality=92)
  p.locator('#matte').click();check('Light matte control works',p.locator('body').evaluate("e=>e.classList.contains('light')"));p.locator('#role-skill').screenshot(path=str(O/'icons-light.jpg'),type='jpeg',quality=92)
  p.locator('#matte').click();p.locator('#motion').click();check('Reduced FX motion works',p.evaluate('__IMAGE_REVIEW.reduced'));check('No errors after feedback controls',not errors)
  for w in [390,430]:
   p.set_viewport_size({'width':w,'height':844});check(str(w)+' no horizontal overflow',p.evaluate('document.documentElement.scrollWidth<=innerWidth'));check(str(w)+' all image cards retained',p.locator('.asset').count()==49)
  p.set_viewport_size({'width':1400,'height':1000});p.screenshot(path=str(O/'overview.jpg'),full_page=True,type='jpeg',quality=84)
  browser.close()
finally:server.shutdown()
q={'status':'DONE','passed':len(checks),'checks':checks,'errors':errors,'physicalPhoneTested':False,'gameplayIntegrationTested':False,'scope':'Actual delivered images and animated FX in asset-review page, desktop/390px/430px.'};(R/'docs/IMAGE_ADDITIONS_BROWSER_QA.json').write_text(json.dumps(q,ensure_ascii=False,indent=2)+'\n');print(json.dumps(q,ensure_ascii=False))
