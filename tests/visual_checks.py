#!/usr/bin/env python3
"""Real-renderer composition, atlas reuse and information density checks, not art approval."""
import argparse,json
from pathlib import Path
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser();parser.add_argument('--url',default='http://127.0.0.1:3000/game/');args=parser.parse_args()
out=Path('/workspace/game-delivery');checks=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True);c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 page=c.new_page();errors=[];bad=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda r:bad.append(str(r.status)+' '+r.url) if r.status>=400 else None)
 page.goto(args.url,wait_until='networkidle')
 for index,talent in enumerate(['mage','spellblade','guardian','necromancer','alchemist']):
  positions=[]
  for stage,season in enumerate(['spring','summer','autumn','winter']):
   page.evaluate("""async ({talent,stage})=>{const e=await import('./src/engine.js');let s=e.newRun(3014,talent);for(const a of [{type:'choose',index:0},{type:'continue'},{type:'choose',index:1},{type:'continue'}])s=e.step(s,a).state;s.stage=stage;s.node=e.chapter(s).nodes.length-1;s.battle.enemyId=['spring','summer','autumn','winter'][stage];s.battle.maxHp=s.battle.hp=e.enemyStats(s).maxHp;s.battle.index=1;localStorage.setItem('tcw.journey.v1',JSON.stringify(s));}""",{'talent':talent,'stage':stage})
   page.reload(wait_until='networkidle');page.get_by_role('button',name='이어서 걷기',exact=True).click()
   assert page.locator('.intent-detail').inner_text().startswith('강공')
   assert page.locator('.player-health').bounding_box()['height']>=13
   assert page.locator('.enemy-health').bounding_box()['height']>=13
   assert not page.locator('.player-portrait,.sprite.hero').count()
   assert page.locator('.caster-foreground').count()==1 and page.locator('.encounter-art').bounding_box()['height']<=280
   assert len(page.locator('#combat-feed').inner_text())<100
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   positions.append(page.locator('.caster-foreground').evaluate("el=>[getComputedStyle(el).backgroundPosition,getComputedStyle(el).backgroundImage]"))
   image_url=page.locator('.encounter-art').evaluate("el=>getComputedStyle(el,'::before').backgroundImage")
   assert ('forest.webp' if stage==0 else 'forest-'+season+'.webp') in image_url
   page.screenshot(path=str(out/('visual-'+talent+'-'+season+'.png')),full_page=True,animations='disabled')
  assert all(position==positions[0] for position in positions)
  checks.append({'name':talent+': fixed talent portrait reused in four seasons; central art, health, telegraph, no horizontal overflow','result':'PASS'})
 # Legacy automatic-save resume also uses the migration path, not only JSON import.
 page.evaluate("""async()=>{const e=await import('./src/engine.js');let s=e.newRun(23);for(const a of [{type:'choose',index:0},{type:'continue'},{type:'choose',index:1},{type:'continue'}])s=e.step(s,a).state;delete s.talent;delete s.build;delete s.events;delete s.relations;delete s.player.level;delete s.player.xp;localStorage.setItem('tcw.journey.v1',JSON.stringify(s));}""")
 page.reload(wait_until='networkidle');page.get_by_role('button',name='이어서 걷기',exact=True).click();assert page.locator('[data-action="fireball"]').is_enabled()
 checks.append({'name':'legacy battle resumes through normalization without losing progress','result':'PASS'})
 assert not errors,errors;assert not bad,bad
 b.close()
(out/'visual-report.json').write_text(json.dumps({'environment':'Chromium/Linux mobile emulation','checks':checks,'limitations':['Human art direction and physical devices are not validated by these assertions']},ensure_ascii=False,indent=2))
print('PASS:',len(checks),'checks, 20 composition screenshots; no failed assets or runtime errors',flush=True)
