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
   assert not any(w in page.locator('.intent').inner_text() for w in ['강공','중공','약공'])
   assert page.locator('.player-health').bounding_box()['height']>=13
   assert page.locator('.enemy-health').bounding_box()['height']>=13
   assert not page.locator('.player-portrait,.sprite.hero').count()
   assert page.locator('.caster-foreground').count()==1
   frame=page.locator('.shared-stage').bounding_box()
   assert frame['height']>=430
   caster=page.locator('.caster-foreground').bounding_box()
   assert caster['x']>=frame['x'] and caster['y']>=frame['y']
   assert caster['x']+caster['width']<=frame['x']+frame['width']+.5
   assert caster['y']+caster['height']<=frame['y']+frame['height']+.5
   assert page.locator('.enemy-portrait .sprite').bounding_box()['width']>page.locator('.caster-foreground').bounding_box()['width']
   assert page.locator('.skill-slots>*').count()==5
   assert page.locator('.skill-action:visible').count()==1
   assert not page.locator('.empty-skill:visible').count()
   assert page.locator('.duel-journal').bounding_box()['height']<=70
   assert page.locator('.enemy-portrait .sprite').evaluate("el=>getComputedStyle(el).getPropertyValue('--facing').trim()")==('-1' if stage in [0,1,3] else '1')
   assert frame['y']>page.locator('.combat-overview').bounding_box()['y']
   assert page.locator('.caster-foreground').get_attribute('data-facing')=='right'
   assert page.locator('.enemy-portrait').get_attribute('data-facing')=='left'
   assert page.evaluate("document.fonts.check('14px Pretendard')")
   assert len(page.locator('#combat-feed').inner_text())<100
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   positions.append(page.locator('.caster-foreground').evaluate("el=>[getComputedStyle(el).backgroundPosition,getComputedStyle(el).backgroundImage]"))
   image_url=page.locator('.shared-stage').evaluate("el=>getComputedStyle(el,'::before').backgroundImage")
   assert ('forest.webp' if stage==0 else 'forest-'+season+'.webp') in image_url
   page.screenshot(path=str(out/('visual-'+talent+'-'+season+'.png')),full_page=True,animations='disabled')
  assert all(position==positions[0] for position in positions)
  checks.append({'name':talent+': fixed talent portrait reused in four seasons; uncropped upper body and opposing portraits, large scrolling art, sticky health and telegraph, no horizontal overflow','result':'PASS'})
 # The full loadout uses real glyph assets and stays in reach at compact mobile sizes.
 page.evaluate("""async()=>{const e=await import('./src/engine.js'),c=await import('./src/combat-skills.js');let s=e.newRun(3014);for(const a of [{type:'choose',index:0},{type:'continue'},{type:'choose',index:1},{type:'continue'}])s=e.step(s,a).state;s.node=7;s.battle.enemyId='spring';s.battle.hp=130;s.battle.maxHp=e.enemyStats(s).maxHp;s.battle.index=2;s.battle.turn=5;s.player.hp=67;for(const id of ['comet','splitSpark','ashBrand','mend'])c.learnSkill(s,id);s.battle.cooldowns.comet=2;s.battle.turnLog=[{side:'hero',icon:'fire',text:'파이어볼 · 18'},{side:'enemy',icon:'shield',text:'강공 · 7 (방어)'}];localStorage.setItem('tcw.journey.v1',JSON.stringify(s));}""")
 page.reload(wait_until='networkidle');page.get_by_role('button',name='이어서 걷기',exact=True).click()
 for width,height in [(360,740),(390,844),(430,932)]:
  page.set_viewport_size({'width':width,'height':height})
  assert page.locator('.skill-action:visible').count()==5 and page.locator('.spell-emblem').count()==5
  assert not page.locator('.empty-skill:visible').count()
  assert page.locator('.skill-slots').bounding_box()['height']>=220
  assert page.locator('.skill-action').first.bounding_box()['width']>=150
  page.locator('.utility-actions').scroll_into_view_if_needed()
  assert page.locator('.combat-overview').bounding_box()['y']>=40
  assert page.locator('.combat-overview').bounding_box()['y']<65
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.screenshot(path=str(out/('duel-controls-'+str(width)+'.png')),full_page=False,animations='disabled')
  page.evaluate('window.scrollTo(0,0)')
  page.screenshot(path=str(out/('duel-full-loadout-'+str(width)+'.png')),full_page=True,animations='disabled')
 page.set_viewport_size({'width':390,'height':844})
 page.locator('[data-action="ashBrand"]').click()
 page.wait_for_function("document.querySelectorAll('.damage-float').length>0")
 page.screenshot(path=str(out/'duel-live-damage.png'))
 page.wait_for_function("!document.querySelector('#game').classList.contains('input-locked')")
 assert page.evaluate("JSON.parse(localStorage.getItem('tcw.journey.v1')).build.uses.ashBrand")==3
 assert page.locator('#combat-feed .combat-line').count()==2
 checks.append({'name':'five glyph buttons, cooldown and uses, two-line result and live damage; 360/390/430px touch layouts','result':'PASS'})
 # Legacy automatic-save resume also uses the migration path, not only JSON import.
 page.evaluate("""async()=>{const e=await import('./src/engine.js');let s=e.newRun(23);for(const a of [{type:'choose',index:0},{type:'continue'},{type:'choose',index:1},{type:'continue'}])s=e.step(s,a).state;delete s.talent;delete s.build;delete s.events;delete s.relations;delete s.player.level;delete s.player.xp;localStorage.setItem('tcw.journey.v1',JSON.stringify(s));}""")
 page.reload(wait_until='networkidle');page.get_by_role('button',name='이어서 걷기',exact=True).click();assert page.locator('[data-action="fireball"]').is_enabled()
 checks.append({'name':'legacy battle resumes through normalization without losing progress','result':'PASS'})
 assert not errors,errors;assert not bad,bad
 b.close()
(out/'visual-report.json').write_text(json.dumps({'environment':'Chromium/Linux mobile emulation','checks':checks,'limitations':['Human art direction and physical devices are not validated by these assertions']},ensure_ascii=False,indent=2))
print('PASS:',len(checks),'checks, 20 composition screenshots; no failed assets or runtime errors',flush=True)
