#!/usr/bin/env python3
"""Inspect the delivered assets in Chromium; no claim of actual game integration."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import json
import threading
from playwright.sync_api import sync_playwright

R = Path(__file__).resolve().parents[1]
O = R / 'docs/art-2026-12-15-preview'; O.mkdir(exist_ok=True)
checks, errors = [], []


def check(label, value):
    if not value:
        raise AssertionError(label)
    checks.append(label)


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(R)))
threading.Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path='/usr/bin/chromium', headless=True)
        p = browser.new_page(viewport={'width': 1280, 'height': 1000})
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(f'http://127.0.0.1:{server.server_port}/art-preview/december-15.html')
        p.wait_for_function("document.body.dataset.ready==='true'", timeout=60000)
        check('All 27 unique delivery images decoded', p.evaluate('new Set([...document.images].map(i=>i.src)).size===27 && [...document.images].every(i=>i.complete&&i.naturalWidth>0)'))
        check('15 defense cards present', p.locator('#guards .asset').count() == 15)
        check('Three common stance cards present', p.locator('#stances .asset').count() == 3)
        check('Seven shop illustrations present', p.locator('#shop .asset').count() == 7)
        check('Hourglass displayed at native 16 and 20 CSS pixels', p.evaluate("[...document.querySelectorAll('.chip img')].map(i=>i.getBoundingClientRect().width).join(',')==='16,20'"))
        check('Two tiny hourglass raster inspections', p.evaluate("[...document.querySelectorAll('canvas')].map(c=>c.width).join(',')==='16,20'"))
        for section in ['guards', 'stances', 'shop', 'hourglass', 'camp']:
            p.locator('#' + section).screenshot(path=str(O / (section + '.jpg')), type='jpeg', quality=94)
        p.locator('#matte').click()
        check('Light matte toggle responds', p.locator('#matte').get_attribute('aria-pressed') == 'true')
        for section in ['guards', 'stances', 'shop', 'hourglass']:
            p.locator('#' + section).screenshot(path=str(O / (section + '-light.jpg')), type='jpeg', quality=94)
        p.locator('#matte').click()
        for width in [390, 430]:
            p.set_viewport_size({'width': width, 'height': 844})
            check(str(width) + 'px no horizontal overflow', p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
            check(str(width) + 'px images fit their card bounds', p.evaluate("[...document.querySelectorAll('.asset img')].every(i=>i.getBoundingClientRect().right<=i.closest('.asset').getBoundingClientRect().right)"))
            p.locator('#guards').screenshot(path=str(O / f'guards-{width}.jpg'), type='jpeg', quality=94)
        p.set_viewport_size({'width': 1280, 'height': 1000})
        p.screenshot(path=str(O / 'overview.jpg'), full_page=True, type='jpeg', quality=86)
        check('No JavaScript errors', not errors)
        check('Current rest is the water-clock image', p.locator('#camp img').get_attribute('src').endswith('/scene-water-clock.webp'))
        browser.close()
finally:
    server.shutdown()
report = {'status': 'DONE', 'passed': len(checks), 'checks': checks, 'errors': errors,
          'scope': 'Chromium art viewer on desktop and 390/430px viewports; dark/light mattes, 16/20px hourglass.',
          'physicalPhoneTested': False, 'gameplayIntegrationTested': False}
(R / 'docs/ART_2026_12_15_BROWSER_QA.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps(report, ensure_ascii=False))
