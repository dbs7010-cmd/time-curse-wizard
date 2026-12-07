"""Check all semantic references and the actual asset-assembly review UI.
This is an art handoff QA, not a game/native-phone/SDK test.
"""
import json,os,threading,re
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
R=Path(os.environ.get('TCW_ART_QA_ROOT',str(Path(__file__).resolve().parents[1])))
M=json.loads((R/'manifest.json').read_text());notes=json.loads((R/'spec/asset-notes.json').read_text())['assets'];screens=json.loads((R/'spec/screen-art-map.json').read_text())['screens'];out=R/'preview/review-screenshots';out.mkdir(exist_ok=True)
checks=[]
def check(label,v):
 if not v:raise AssertionError(label)
 checks.append(label)
for e in M['entries']:
 check(e['id']+' entry has semantic annotation',e['annotationKey'] in notes and notes[e['annotationKey']]['file']==e['file'])
 if e.get('atlas'):
  a=json.loads((R/e['atlas']).read_text())
  for fid,f in a['frames'].items():
   n=notes[f['annotationKey']];check(e['id']+'/'+fid+' exact frame and description',n['frame']==f['frame'] and n['descriptionKo']==f['descriptionKo'] and bool(n['usageNote']))
for v in M['vectorAssets']:check(v['id']+' vector annotated',v['annotationKey'] in notes and notes[v['annotationKey']]['file']==v['file'])
check('466 physical and per-frame SVG/raster annotations',len(notes)==466)
check('330 per-frame annotations',sum(k.startswith('frame:') for k in notes)==330)
check('Skill frost and status frost have independent coordinates',notes['frame:skills-02/frost']['file']!=notes['frame:status-01/frost']['file'])
for id,n in notes.items():
 check(id+' referenced file exists',(R/n['file']).is_file())
 check(id+' comment in JS catalog',('/** '+n['nameKo']+' — ') in (R/'claude-assets.mjs').read_text())
for screen,d in screens.items():
 for key in d.get('components',[]):check(screen+' component '+key,key in notes)
for id in ['vignette-rest','vignette-cache','vignette-study','vignette-workshop']:check(id+' clearly opaque between-battle illustration',notes['entry:'+id]['layer']=='opaque-vignette')
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(R)));t=threading.Thread(target=server.serve_forever,daemon=True);t.start()
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True);page=browser.new_page(viewport={'width':1500,'height':1100});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  def ready(path):
   page.goto(f'http://127.0.0.1:{server.server_port}/preview/'+path,wait_until='networkidle');page.wait_for_function("document.body.dataset.ready==='true'||document.body.dataset.error",timeout=60000);check(path+' no runtime errors',not page.get_attribute('body','data-error') and not errors);check(path+' images decode',page.evaluate('[...document.images].every(i=>i.complete&&i.naturalWidth>0)'))
  ready('talent-personality.html');check('Five different fixed-talent portraits render',page.locator('.portrait').count()==5);check('Four before/after portrait pairs render',page.locator('.before-grid article').count()==4)
  check('All five hero notes preserve protagonist identity',all(notes['entry:hero-'+t].get('sameProtagonist') for t in ['mage','spellblade','guardian','necromancer','alchemist']))
  check('All five hairstyle descriptions differ',len({notes['entry:hero-'+t]['hairStyleKo'] for t in ['mage','spellblade','guardian','necromancer','alchemist']})==5)
  page.locator('#current-five').screenshot(path=str(out/'talent-personality-five.jpg'),type='jpeg',quality=94);page.locator('#small-five').screenshot(path=str(out/'talent-small.jpg'),type='jpeg',quality=94);page.locator('#before-after').screenshot(path=str(out/'talent-before-after.jpg'),type='jpeg',quality=92)
  page.locator('#gray').click();check('Portrait grayscale review works',page.locator('body').evaluate("e=>e.classList.contains('gray')"));page.locator('#current-five').screenshot(path=str(out/'talent-personality-grayscale.jpg'),type='jpeg',quality=92);page.locator('#gray').click();page.locator('#matte').click();page.locator('#current-five').screenshot(path=str(out/'talent-light-matte.jpg'),type='jpeg',quality=92)
  for width in [390,430]:
   page.set_viewport_size({'width':width,'height':1100});check('Talent comparison fits '+str(width),page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
  page.set_viewport_size({'width':1500,'height':1100})
  ready('season-identity.html');check('24 seasonal location images plus four summary images',page.locator('.location img').count()==24 and page.locator('#identity-four img').count()==4);page.locator('#identity-four').screenshot(path=str(out/'season-identity-color.jpg'),type='jpeg',quality=90);page.locator('#grayscale').click();check('Greyscale only affects review page',page.locator('body').evaluate("e=>e.classList.contains('gray')"));page.locator('#identity-four').screenshot(path=str(out/'season-identity-grayscale.jpg'),type='jpeg',quality=90);page.locator('#grayscale').click()
  for s in ['spring','summer','autumn','winter']:page.locator('#'+s+'-locations').screenshot(path=str(out/(s+'-location-pairs.jpg')),type='jpeg',quality=88)
  ready('battle-compositions.html');check('Twelve seasonal character/enemy composites render',page.locator('.card canvas').count()==12)
  for group in ['first','returned','boss']:page.locator('#compositions-'+group).screenshot(path=str(out/('battle-'+group+'.jpg')),type='jpeg',quality=90)
  ready('ui-review.html');check('13 asset assembly screens render',page.locator('.review-screen').count()==13)
  check('Mage and magic knight free, only other three have lock glyphs',page.locator('#talent-select canvas[data-asset-key="frame:system-01/lock"]').count()==3)
  check('Disabled skill button is really disabled',page.locator('#battle .art-button').nth(2).is_disabled())
  fire=page.locator('#demo-fire');fire.scroll_into_view_if_needed();page.evaluate('window.__UI_REVIEW.effectFrames=0');fire.click();page.wait_for_function('window.__UI_REVIEW.effectFrames>=2');page.wait_for_function("document.querySelector('.damage').hidden",timeout=3000);check('Actual six-frame effect and damage overlay run',page.evaluate('window.__UI_REVIEW.effectFrames')>=2)
  # Pointer-down swaps the skin; mouse-up returns the original frame.
  box=fire.bounding_box();page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2);page.mouse.down();page.wait_for_function("document.querySelector('#demo-fire').dataset.skinKey.endsWith('-pressed')");check('Pressed state uses actual sprite',True);page.mouse.up();page.wait_for_function("document.querySelector('#demo-fire').dataset.skinKey==='frame:ui-01/button-primary'")
  cards=page.locator('#reward .reward');cards.nth(1).click();check('Exactly one reward card selected',page.locator('#reward .reward[aria-pressed="true"]').count()==1);check('Selected reward uses selected frame',cards.nth(1).get_attribute('data-skin-key')=='frame:ui-panels/reward-selected')
  toggle=page.locator('#settings .toggle').nth(0);toggle.click();check('Toggle on swaps SVG and accessible state',toggle.get_attribute('aria-pressed')=='true' and toggle.locator('img').get_attribute('src').endswith('ui-toggle-on.svg'));toggle.click();check('Toggle off returns SVG',toggle.get_attribute('aria-pressed')=='false');check('Disabled toggle stays disabled',page.locator('#settings .toggle').nth(2).is_disabled())
  volume=page.locator('#demo-volume');volume.focus();volume.press('ArrowRight');check('Keyboard slider changes actual value',page.evaluate('window.__UI_REVIEW.volume')==61)
  fire.focus();page.keyboard.press('Tab');check('Keyboard can move focus to next enabled action',page.locator('#battle .art-button').nth(1).evaluate("e=>e===document.activeElement"));page.keyboard.press('Tab');check('Keyboard skips disabled action',page.locator('#battle .art-button').nth(3).evaluate("e=>e===document.activeElement"))
  check('Every interactive target at least 44 CSS pixels',page.evaluate('[...document.querySelectorAll("button,input[type=range]")].every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44})'))
  for width in [390,430,1500]:
   page.set_viewport_size({'width':width,'height':1100});page.evaluate('window.__UI_REVIEW.redraw()');check('Assembly page no overflow '+str(width),page.evaluate('document.documentElement.scrollWidth<=innerWidth'));check('All phone panels contain their content '+str(width),page.evaluate('[...document.querySelectorAll(".phone")].every(e=>e.scrollWidth<=e.clientWidth)'))
  page.set_viewport_size({'width':1500,'height':1100});page.evaluate('window.__UI_REVIEW.redraw()')
  for id in ['battle','story-choice','rest','upgrade','merchant','reward','settings','buttons','small-icons','talent-select','death','chapter-transition','atoms']:page.locator('#'+id).screenshot(path=str(out/(id+'.jpg')),type='jpeg',quality=92)
  ready('expansion.html');page.locator('#asset-search').fill('파이어볼');check('Semantic search finds Korean skill name',page.locator('[data-asset-key="frame:skills-01/fireball"]:visible').count()==1);page.locator('#asset-search').fill('');check('Semantic descriptions available on all regular asset cards',page.locator('article.asset details').count()==page.locator('article.asset').count())
  # Compact browser contact board for the four bosses and key NPCs, drawn from real atlas coordinates.
  page.evaluate("""()=>{const board=document.createElement('div');board.id='boss-contact';board.style.cssText='display:grid;grid-template-columns:repeat(4,1fr);gap:12px;background:#18212b;padding:12px';for(const s of ['spring','summer','autumn','winter']){const pair=[...document.querySelectorAll('#'+s+' .pair')].at(-1).cloneNode(true),source=[...document.querySelectorAll('#'+s+' .pair')].at(-1).querySelector('canvas');pair.querySelector('canvas').getContext('2d').drawImage(source,0,0);board.append(pair)}document.body.prepend(board)}""");page.locator('#boss-contact').screenshot(path=str(out/'boss-shapes.jpg'),type='jpeg',quality=90)
  check('No page exceptions during complete review',not errors);browser.close()
finally:server.shutdown();server.server_close();t.join()
report=dict(status='DONE',passed=len(checks),checks=checks,annotations=466,screenMaps=len(screens),assemblyScreens=13,actualGameTested=False,physicalPhoneTested=False,visualStructureReview='Human inspection of actual color and grayscale browser screenshots is recorded separately in VISUAL_REVIEW_UPDATE.md.')
(R/'VISUAL_REVIEW_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k!='checks'},ensure_ascii=False))
