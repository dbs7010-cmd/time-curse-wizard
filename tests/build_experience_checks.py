"""Integration fixtures for build conjunctions, equipment and tactical mechanics."""
import argparse,json
from pathlib import Path
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--url',default='http://127.0.0.1:3000/game/');args=p.parse_args()
checks=[];out=Path('/workspace/game-delivery')
with sync_playwright() as api:
 b=api.chromium.launch(executable_path='/usr/bin/chromium',headless=True)
 page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(args.url,wait_until='networkidle')
 def fixture(body):
  page.evaluate("""async code=>{const e=await import('./src/engine.js'),c=await import('./src/combat-skills.js');const s=Function('e','c',code)(e,c);if(!e.validRun(s))throw new Error('Invalid integration fixture');localStorage.setItem('tcw.journey.v1',JSON.stringify(s));}""",body)
  page.reload(wait_until='networkidle');page.get_by_role('button',name='이어서 걷기',exact=True).click()
 def settle():page.wait_for_function("!document.querySelector('#game').classList.contains('input-locked')")
 def saved():return page.evaluate("JSON.parse(localStorage.getItem('tcw.journey.v1'))")
 def setup(talent='mage'):
  return "let s=e.newRun(3014,'"+talent+"');for(const a of [{type:'choose',index:0},{type:'continue'},{type:'choose',index:1},{type:'continue'}])s=e.step(s,a).state;"
 fixture(setup()+"c.learnSkill(s,'comet');c.learnSkill(s,'comet');c.learnSkill(s,'focusLens');for(const id of ['splitSpark','ashBrand','mend'])c.learnSkill(s,id);s.battle.hp=1;s=e.step(s,{type:'battle',id:'fireball'}).state;s.reward.offers=['gear:focusLens','heart','ember'];return s;")
 before=saved();page.locator('[data-reward="gear:focusLens"]').click();assert saved()==before
 page.locator('.reward-inspection summary').click();assert '고요한 초점' in page.locator('.reward-inspection').inner_text()
 page.locator('#confirm-reward').click();settle();after=saved()
 assert after['player']['power']==before['player']['power']+2 and after['build']['passives']['focusLens']==2
 assert len(after['build']['actives'])==5
 assert 'gear:focusLens' in after['inventory'] and len(after['build']['actives'])==len(before['build']['actives'])
 page.get_by_role('button',name='빌드·가방',exact=True).click();assert '집광 · 완성' in page.locator('#modal-content').inner_text();assert '유리빛 초점' in page.locator('#modal-content').inner_text();page.get_by_role('button',name='닫기',exact=True).click()
 checks.append({'name':'fixture: equipment previews, grants a passive and statistic, and completes a visible Lv.2 conjunction without taking an active slot','result':'PASS'})
 fixture(setup('guardian')+"s.node=7;s.battle.enemyId='spring';s.battle.maxHp=s.battle.hp=e.enemyStats(s).maxHp;s.battle.index=1;c.learnSkill(s,'bastion');c.learnSkill(s,'thorns');for(let i=0;i<3;i++)c.learnSkill(s,'evasion');s.rng=1;return s;")
 hp=saved()['player']['hp'];page.locator('[data-action="bastion"]').click();settle();assert saved()['player']['hp']==hp;assert '회피' in page.locator('#combat-feed').inner_text();assert saved()['battle']['shield']==6
 checks.append({'name':'fixture: a dodge is reported and prevents both incoming damage and counter damage','result':'PASS'})
 fixture(setup()+"s.stage=3;s.node=e.chapter(s).nodes.length-1;s.battle.enemyId='winter';s.battle.maxHp=e.enemyStats(s).maxHp;s.battle.hp=Math.floor(s.battle.maxHp*.3);s.battle.index=1;s.battle.shield=80;return s;")
 assert '관통' in page.locator('.intent').inner_text();hp=saved()['player']['hp'];page.locator('[data-action="guard"]').click();settle();assert saved()['player']['hp']<hp and saved()['battle']['shield']>0
 checks.append({'name':'fixture: the winter phase announces piercing and damages health through a remaining barrier','result':'PASS'})
 fixture(setup()+"s.node=7;s.battle.enemyId='spring';s.battle.hp=s.battle.maxHp=e.enemyStats(s).maxHp;s.battle.index=1;s.battle.priority=1;s.player.books=['autumn'];c.learnSkill(s,'gale');return s;")
 hp=saved()['player']['hp'];page.locator('[data-action="gale"]').click();settle();assert saved()['battle']['stanceSkip'];page.locator('[data-action="fireball"]').click();settle();assert saved()['player']['hp']==hp and '행동 저지' in page.locator('#combat-feed').inner_text()
 checks.append({'name':'fixture: control used during priority remains effective on the next enemy response','result':'PASS'})
 assert not errors,errors;b.close()
(out/'build-ui-report.json').write_text(json.dumps({'environment':'Headless Chromium/Linux touch emulation; explicit integration fixtures, not complete runs','checks':checks},ensure_ascii=False,indent=2))
for c in checks:print('PASS:',c['name'],flush=True)
