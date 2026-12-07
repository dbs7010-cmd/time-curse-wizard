"""Asset integrity and real browser rendering/playback; not game testing."""
import json,hashlib,threading,os,math
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
R=Path(os.environ.get('TCW_ART_QA_ROOT',str(Path(__file__).resolve().parents[1])));SOURCE=Path(os.environ.get('TCW_ART_MASTER_ROOT',str(R)));M=json.loads((R/'manifest.json').read_text());roster=json.loads((R/'spec/seasonal-roster.json').read_text());out=R/'preview/expansion-screenshots';out.mkdir(parents=True,exist_ok=True)
compressed=M.get('runtimeEncoding',{}).get('colorLossy',False);color_scores=[]
checks=[];warnings=[]
def check(label,value):
 if not value:raise AssertionError(label)
 checks.append(label)
jobs=[json.loads(p.read_text()) for p in (R/'spec/expansion-jobs').glob('*.json')]
check('All 79 expansion image jobs are complete',len(jobs)==79 and all(j['status']=='complete' for j in jobs))
entries={e['id']:e for e in M['entries']};check('All 106 selected image files are indexed',len(entries)==106)
atlases={e['id']:json.loads((R/e['atlas']).read_text()) for e in M['entries'] if e.get('atlas')}
for e in M['entries']:
 p=R/e['file'];q=SOURCE/e['png'];check(e['id']+' file hash',hashlib.sha256(p.read_bytes()).hexdigest()==e['sha256']);check(e['id']+' untouched selected PNG',hashlib.sha256(q.read_bytes()).hexdigest()==e['sourceSha256'])
 a=np.array(Image.open(p).convert('RGBA'));b=np.array(Image.open(q).convert('RGBA'));check(e['id']+' identical alpha',np.array_equal(a[:,:,3],b[:,:,3]));v=a[:,:,3]>0
 if compressed:
  delta=(a[:,:,:3].astype(np.float32)-b[:,:,:3].astype(np.float32))*(b[:,:,3:4]/255.0);mse=float((delta[b[:,:,3]>32]**2).mean());psnr=999.0 if mse==0 else 10*math.log10(255**2/mse);color_scores.append(psnr);check(e['id']+' compressed color exceeds 36 dB on visible alpha-weighted pixels',psnr>=36)
 else:check(e['id']+' identical visible color',np.array_equal(a[:,:,:3][v],b[:,:,:3][v]))
 if e['category'] not in ['backgrounds','illustrations']:check(e['id']+' true transparent area',float((a[:,:,3]<8).mean())>.02)
 if not e.get('atlas'):continue
 for id,f in atlases[e['id']]['frames'].items():
  box=f['frame'];x,y,w,h=[box[k] for k in ['x','y','w','h']];check(id+' frame bounds',0<=x<x+w<=a.shape[1] and 0<=y<y+h<=a.shape[0]);check(id+' visible frame',int(a[y:y+h,x:x+w,3].max())>64)
for season in ['spring','summer','autumn','winter']:
 ordinary=[r for r in roster['monsters'] if r['season']==season and r['kind']=='ordinary'];bosses=[r for r in roster['monsters'] if r['season']==season and r['kind']=='boss']
 check(season+' ten ordinary pairs',len(ordinary)==10);check(season+' separate boss pair',len(bosses)==1)
 for r in ordinary+bosses:
  for stage in ['base','returned']:
   a=r[stage];check(r['id']+' '+stage+' image exists',a['entry'] in entries)
   if a['frame']:check(r['id']+' '+stage+' mapped frame exists',a['frame'] in atlases[a['entry']]['frames'])
  check(r['id']+' returned file is distinct',entries[r['base']['entry']]['sha256']!=entries[r['returned']['entry']]['sha256'])
check('Twenty-four seasonal backgrounds and one final arena',sum(e['category']=='backgrounds' for e in M['entries'])==25)
check('Delegated mentor, former lover, final boss and reunion art exist',all(id in entries for id in ['portrait-mentor','portrait-former-lover','final-boss','final-arena','reunion-illustration']))
check('All 89 monster aliases are usable',len(json.loads((R/'spec/monster-assets.json').read_text()))==89)
check('Sixteen effects with six frames each',sum(e['category']=='fx' and e.get('frameCount')==6 for e in M['entries'])==16)
check('No unresolved atlas separation warnings',not M['expansionWarnings'])
check('Thirty vector UI assets',len(M['vectorAssets'])==30)
for e in M['vectorAssets']:check(e['id']+' vector file hash',hashlib.sha256((R/e['file']).read_bytes()).hexdigest()==e['sha256'])
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(R)))
if server.server_port in {22,8000,8001,8080,8081,8082,8083,8085,9222,31460,50002}:raise RuntimeError('Reserved local port selected')
thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
try:
 with sync_playwright() as api:
  browser=api.chromium.launch(executable_path='/usr/bin/chromium',headless=True);page=browser.new_page(viewport={'width':1600,'height':1100});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  url=f'http://127.0.0.1:{server.server_port}/preview/expansion.html';page.goto(url,wait_until='networkidle');page.wait_for_function("document.body.dataset.ready==='true'",timeout=60000);check('Full gallery has no JS errors',not errors)
  check('All 44 original/strengthened pairs render',page.locator('.pair').count()==44)
  check('All gallery images decode',page.evaluate('[...document.images].every(i=>i.complete&&i.naturalWidth>0)'))
  check('All canvas drawings contain visible pixels',page.evaluate('[...document.querySelectorAll("canvas")].every(c=>{const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=4)if(d[i]>64)return true;return false})'))
  check('SUIT Korean font loaded',page.evaluate('document.fonts.check("700 20px SUIT")'))
  for section in ['spring','summer','autumn','winter','final-boss','backgrounds','characters','skills','status','system','items','props','particles','portraits','ui','illustrations','fx','vectors','fonts']:page.locator('#'+section).screenshot(path=str(out/(section+'.jpg')),type='jpeg',quality=90)
  for i in range(page.locator('.fx-card').count()):
   card=page.locator('.fx-card').nth(i);button=card.locator('button');button.scroll_into_view_if_needed()
   page.evaluate('i=>{let started=false;const c=document.querySelectorAll(".fx-card canvas")[i],b=document.querySelectorAll(".fx-card button")[i],set=new Set();window.__frames={done:false,count:0};b.addEventListener("click",()=>{started=true},{once:true});function tick(){if(b.disabled){started=true;const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let hash=2166136261,visible=false;for(let k=0;k<d.length;k+=4){visible||=d[k+3]>64;hash=Math.imul(hash^d[k],16777619);hash=Math.imul(hash^d[k+3],16777619)}if(visible)set.add(hash>>>0);window.__frames.count=set.size}else if(started){window.__frames.done=true;return}requestAnimationFrame(tick)}requestAnimationFrame(tick)}',i)
   button.click();page.wait_for_function('window.__frames.done',timeout=8000);check('Effect '+str(i+1)+' plays distinct visible frames',page.evaluate('window.__frames.count')>=2)
  for width in [390,430,1600]:
   page.set_viewport_size({'width':width,'height':1000});check('Gallery fits '+str(width),page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
  page.set_viewport_size({'width':1400,'height':1900});page.goto(f'http://127.0.0.1:{server.server_port}/preview/return-overview.html',wait_until='networkidle');page.wait_for_function("document.body.dataset.ready==='true'")
  check('Before/after composition loads actual assets',not errors);page.locator('#board').screenshot(path=str(out/'return-overview.png'))
  browser.close()
finally:server.shutdown();server.server_close();thread.join()
report={'passed':len(checks),'checks':checks,'warnings':warnings,'monsters':{'ordinary':40,'strongerReturned':40,'seasonBossesIncludingReturned':8,'finalBoss':1,'total':89},'backgrounds':25,'imageFiles':106,'gameCodeModified':False,'gameIntegrationTested':False,'physicalPhoneTested':False,'artPixelRetouchingAfterGeneration':False,'visualReview':'See EXPANSION_VISUAL_REVIEW.md; browser and data checks are not a substitute for art review.'}
report['runtimeEncoding']=M.get('runtimeEncoding',{'colorLossy':False,'codec':'WebP lossless'});report['minAlphaWeightedPsnrDb']=min(color_scores) if color_scores else None
(R/'EXPANSION_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k!='checks'},ensure_ascii=False,indent=2))
(R/'QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
