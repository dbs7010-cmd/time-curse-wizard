#!/usr/bin/env python3
"""Verify delivered dimensions, alpha, original hashes and atlas extraction integrity."""
from pathlib import Path
import hashlib
import json
import numpy as np
from PIL import Image

R = Path(__file__).resolve().parents[1]
M = json.loads((R / 'art/b/IMAGE_DELIVERY_2026-12-15.json').read_text())
S = json.loads((R / M['sourceIndex']).read_text())
checks = []
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()


def check(name, result):
    if not result:
        raise AssertionError(name)
    checks.append(name)


expected = {'guard-flameWard', 'guard-veil', 'guard-frostArmor', 'guard-sidestep', 'guard-runeWard',
            'guard-parry', 'guard-hold', 'guard-thornArmor', 'guard-brace', 'guard-boneWall',
            'guard-wispGuard', 'guard-smoke', 'guard-smokeVeil', 'guard-deviceWall', 'guard-default',
            'stance-firm', 'stance-riposte', 'stance-poise', *(f'shop-gems-{n}' for n in range(1, 6)),
            'shop-pass', 'shop-bundle', 'ui-hourglass', 'scene-water-clock'}
check('Exactly the 27 current basenames', {a['id'] for a in M['assets']} == expected)
check('Nine generation PNGs including four new sources', len(S['sources']) == 9 and S['newGenerationPngs'] == 4)
check('15 path defense cards and three common stance cards',
      sum(a['role'] == 'guard' for a in M['assets']) == 15 and sum(a['role'] == 'stance' for a in M['assets']) == 3)
check('Old camp original is marked rejected provenance only',
      next(s for s in S['sources'] if s['id'] == 'camp')['historicalRejected'] is True)
for s in S['sources']:
    p = R / s['file']
    check(s['id'] + ': original PNG hash', sha(p) == s['sha256'])
    check(s['id'] + ': original PNG dimensions', Image.open(p).size == (s['w'], s['h']))
for e in M['assets']:
    p = R / e['file']; im = Image.open(p).convert('RGBA'); a = np.array(im)
    check(e['id'] + ': exact file path', e['file'] == 'art/b/' + e['id'] + '.webp')
    check(e['id'] + ': SHA256', sha(p) == e['sha256'])
    check(e['id'] + ': exact requested dimensions', im.size == (e['w'], e['h']))
    if e['transparent']:
        check(e['id'] + ': transparent outer margins', int(a[0, :, 3].max()) == 0 and
              int(a[-1, :, 3].max()) == 0 and int(a[:, 0, 3].max()) == 0 and int(a[:, -1, 3].max()) == 0)
        check(e['id'] + ': visible non-placeholder content', int((a[:, :, 3] > 128).sum()) > im.width * im.height * .2)
    else:
        check(e['id'] + ': opaque scene', int(a[:, :, 3].min()) == 255)
    if e['role'] in ('guard', 'stance'):
        check(e['id'] + ': 512px runtime icon with identical bytes', im.size == (512, 512) and
              e['runtimeFile'] == 'art-runtime/skill/' + e['id'] + '.webp' and sha(R / e['runtimeFile']) == e['sha256'])
    for alias in e.get('compatibilityAliases', []):
        check(alias + ': alias uses current water-clock image', sha(R / alias) == e['sha256'])
    check(e['id'] + ': source hash', sha(R / e['source']) == e['sourceSha256'])
    check(e['id'] + ': native extracted PNG hash', sha(R / e['nativeFramePng']) == e['nativeFrameSha256'])
    x, y, w, h = e['extractRegion']; cx, cy, cw, ch = e['atlasCell']
    check(e['id'] + ': crop remains in its own atlas cell', cx <= x and cy <= y and x + w <= cx + cw and y + h <= cy + ch)
    source = np.array(Image.open(R / e['source']).convert('RGBA').crop((x, y, x + w, y + h)))
    frame = np.array(Image.open(R / e['nativeFramePng']).convert('RGBA'))
    check(e['id'] + ': original alpha and visible pixels preserved',
          np.array_equal(source[:, :, 3], frame[:, :, 3]) and
          np.array_equal(source[:, :, :3][source[:, :, 3] > 8], frame[:, :, :3][source[:, :, 3] > 8]))
check('27 different active image hashes', len({e['sha256'] for e in M['assets']}) == 27)
legacy = {a['id']: a for a in json.loads((R / 'art/b-source/codex-2026-12-15/delivery-v1.json').read_text())['assets']}
for e in M['assets']:
    if e['role'] in ('shop', 'hourglass'):
        check(e['id'] + ': previously delivered art is unchanged', e['sha256'] == legacy[e['id']]['sha256'])
scene = next(a for a in M['assets'] if a['role'] == 'scene')
check('Rejected campfire no longer used at legacy scene path', sha(R / 'art/b/scene-camp-fire.webp') != legacy['scene-camp-fire']['sha256'])
check('Replacement scene has exact portrait dimensions', (scene['w'], scene['h']) == (1440, 1800))
check('All deliverables under GitHub blob limit', all((R / e['file']).stat().st_size < 100_000_000 for e in M['assets']))
report = {'status': 'DONE', 'passed': len(checks), 'checks': checks,
          'activeImages': 27, 'runtimeIcons': 18, 'newGenerationPngs': 4, 'newOrRenamedNativeExtractPngs': 19,
          'visualReviewByCodex': 'Water-clock rest contains no fire/camp props or characters; defense/stance shapes are distinct.',
          'gameplayIntegrationTested': False, 'physicalPhoneTested': False,
          'scope': 'Art file integrity only. Actual browser rendering is recorded separately.'}
(R / 'docs/ART_2026_12_15_QA.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({k: v for k, v in report.items() if k != 'checks'}, ensure_ascii=False))
