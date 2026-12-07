from pathlib import Path
from PIL import Image
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
import threading,json,shutil,os
R=Path(os.environ.get('TCW_ART_MASTER_ROOT',str(Path(__file__).resolve().parents[1])));D=Path(os.environ.get('TCW_ART_QA_ROOT',str(R.parent/'tcw-art-b-mobile')));v=json.loads((D/'spec/battle-layout.json').read_text());M=json.loads((D/'manifest.json').read_text());checks=[]
def check(name,ok):
 if not ok:raise AssertionError(name)
 checks.append(name)
for id,a in v['anchors'].items():
 e=next(e for e in M['entries'] if e['id']=='hero-'+id);im=Image.open(R/e['png']).convert('RGBA');x,y=[round(n*s) for n,s in zip(a['cast'],im.size)];check(id+' cast point intersects visible source art',im.getpixel((x,y))[3]>32)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(D)));threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as api:
  b=api.chromium.launch(executable_path='/usr/bin/chromium',headless=True);p=b.new_page(viewport={'width':1600,'height':800});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(f'http://127.0.0.1:{server.server_port}/preview/cast-anchor-review.html');p.wait_for_function("document.body.dataset.ready==='true'");check('Five hero anchor examples render',p.locator('canvas').count()==5);check('No script errors',not errors)
  p.screenshot(path=str(D/'preview/review-screenshots/cast-anchor-five.jpg'),full_page=True,type='jpeg',quality=92)
  for w in [390,430]:p.set_viewport_size({'width':w,'height':844});check(str(w)+' fits',p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
  b.close()
finally:server.shutdown()
shutil.copy2(D/'preview/review-screenshots/cast-anchor-five.jpg',R/'preview/review-screenshots/cast-anchor-five.jpg')
q={'status':'DONE','passed':len(checks),'checks':checks,'sourceRastersModified':False,'liveGameProjectileTimingTested':False,'manualReviewEvidence':'preview/review-screenshots/cast-anchor-five.jpg'}
for root in [R,D]:(root/'CAST_ANCHOR_QA.json').write_text(json.dumps(q,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(q,ensure_ascii=False))
