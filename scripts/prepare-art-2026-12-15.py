#!/usr/bin/env python3
"""Reproduce the current v2 art delivery; never restore the rejected campfire scene."""
from pathlib import Path
import hashlib
import json
import shutil
import subprocess
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'art/b-source/codex-2026-12-15-v2'
MANIFEST = ROOT / 'art/b/IMAGE_DELIVERY_2026-12-15.json'
LEGACY = ROOT / 'art/b-source/codex-2026-12-15/delivery-v1.json'
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()

# ID, Korean title, source sheet, cell, talent/path, actual picture contents.
NEW = [
 ('guard-flameWard', '불꽃 장막', 'path-guards-a', 0, '마법사·화염', '작은 인물 앞에 수직으로 일렁이는 주황 불꽃 방어벽. 파이어볼과 구별.'),
 ('guard-frostArmor', '서리 갑옷', 'path-guards-a', 1, '마법사·서리', '어깨와 팔을 감싸는 푸른 얼음 결정 갑옷.'),
 ('guard-sidestep', '흘려 베기', 'path-guards-a', 2, '마법기사·검무', '상체를 틀어 빗겨 피하며 검과 푸른 잔상이 남는 모습.'),
 ('guard-runeWard', '룬 방패', 'path-guards-a', 3, '마법기사·마검', '검 앞에 떠오르는 푸른 원형 방패. 마법서의 육각 장막과 다른 형태.'),
 ('guard-thornArmor', '가시 갑옷', 'path-guards-a', 4, '수호자·가시', '철제 방패와 어깨 갑옷에 함께 감긴 굵은 가시덩굴.'),
 ('guard-brace', '맞받을 자세', 'path-guards-a', 5, '수호자·돌격', '낮게 앞으로 내민 방패와 단단히 디딘 한 발. 수직으로 꽂는 버티기와 구별.'),
 ('guard-wispGuard', '망령 방패', 'path-guards-b', 0, '네크로맨서·망령', '작은 인물의 몸 주위를 도는 푸른 망령 불빛 세 개.'),
 ('guard-smoke', '연막', 'path-guards-b', 1, '연금술사·폭발', '깨진 약병과 파편 위로 피어오르는 회색 연기. 초록 독 안개 없음.'),
 ('guard-smokeVeil', '짙은 연막', 'path-guards-b', 2, '연금술사·독', '겹쳐진 짙은 연두·초록 독 안개와 작은 물방울. 약병·회색 연기 없음.'),
 ('guard-deviceWall', '장치 방벽', 'path-guards-b', 3, '연금술사·기계', '겹쳐진 금속 판과 맞물린 황동 톱니가 만든 보호벽.'),
 ('guard-default', '기본 방어', 'path-guards-b', 4, '공통 예비', '황동 테두리와 중앙 돌기가 있는 단순한 둥근 철제 방패.'),
 ('stance-firm', '굳히기', 'stances', 0, '전 재능 공용', '넓게 디딘 두 장화와 돌바닥을 둘러싼 납작한 금빛 원.'),
 ('stance-riposte', '되받기', 'stances', 1, '전 재능 공용', '공격을 막은 한 손바닥에서 오른쪽 위로 되튀는 붉은 충격 화살표.'),
 ('stance-poise', '노리기', 'stances', 2, '전 재능 공용', '같은 23세 주인공의 가늘게 뜬 눈과 겨눈 검지 끝의 얇은 빛.'),
 ('scene-water-clock', '돌수로·물시계 쉼터', 'water-clock-rest', 0, '계절 공통', '인물과 불 없이 물이 흐르는 돌수로, 낮은 다리, 청동 물시계, 빈 벤치 위 작은 모래시계. 상단 벽은 대화 여백.'),
]
# Existing appropriate art is reused byte-for-byte; only names change to the requested path IDs.
REUSE = [
 ('guard-veil', 'guard-mage', '마력 장막', '마법사·비전'),
 ('guard-parry', 'guard-spellblade', '받아치기', '마법기사·반격검'),
 ('guard-hold', 'guard-guardian', '버티기', '수호자·철벽'),
 ('guard-boneWall', 'guard-necromancer', '뼈 방벽', '네크로맨서·시체/흑마법'),
]
ORDER = ['guard-flameWard','guard-veil','guard-frostArmor','guard-sidestep','guard-runeWard',
         'guard-parry','guard-hold','guard-thornArmor','guard-brace','guard-boneWall',
         'guard-wispGuard','guard-smoke','guard-smokeVeil','guard-deviceWall','guard-default',
         'stance-firm','stance-riposte','stance-poise']


def magick(*args):
    subprocess.run(['magick', *map(str, args)], check=True)


def main():
    frames = SOURCE / 'frames'; frames.mkdir(parents=True, exist_ok=True)
    legacy = {a['id']: a for a in json.loads(LEGACY.read_text())['assets']}
    previous_sources = json.loads((ROOT / 'art/b-source/codex-2026-12-15/source-index.json').read_text())['sources']
    sources = [dict(s, historicalRejected=(s['id'] == 'camp'), promptRecord='art/b-source/codex-2026-12-15/generation-record.json') for s in previous_sources]
    for job in json.loads((SOURCE / 'generation-record.json').read_text())['jobs']:
        p = SOURCE / (job['id'] + '.png'); im = Image.open(p)
        sources.append({'id': job['id'], 'file': str(p.relative_to(ROOT)), 'w': im.width,
            'h': im.height, 'sha256': sha(p), 'bytes': p.stat().st_size,
            'origin': 'OpenAI image_gen.imagegen; selected output PNG copied unchanged',
            'originalOutputBasename': Path(job['path']).name,
            'promptRecord': 'art/b-source/codex-2026-12-15-v2/generation-record.json'})
    (SOURCE / 'source-index.json').write_text(json.dumps({'batchId': 'codex-2026-12-15-v2',
        'sources': sources, 'newGenerationPngs': 4,
        'rights': 'New generated B game art; no Winter Tower original asset included.',
        'historicalNote': 'The original camp.png is retained as provenance only, marked historicalRejected; do not load it. Current rest scene is water-clock-rest.png.'}, ensure_ascii=False, indent=2) + '\n')
    assets = []
    for stem, name, sheet, cell, path, description in NEW:
        src = SOURCE / (sheet + '.png'); im = Image.open(src).convert('RGBA')
        cols, rows = (2, 2) if sheet == 'stances' else ((1, 1) if sheet == 'water-clock-rest' else (3, 2))
        assert im.width % cols == 0 and im.height % rows == 0
        cw, ch = im.width // cols, im.height // rows
        cx, cy = (cell % cols) * cw, (cell // cols) * ch
        scene = sheet == 'water-clock-rest'
        if scene:
            x, y, w, h = 0, 0, cw, ch
        else:
            box = im.crop((cx, cy, cx + cw, cy + ch)).getchannel('A').point(lambda a: 255 if a > 16 else 0).getbbox()
            assert box, stem
            x, y, w, h = cx + box[0], cy + box[1], box[2] - box[0], box[3] - box[1]
        native = frames / (stem + '.png'); target = ROOT / 'art/b' / (stem + '.webp')
        magick(src, '-crop', f'{w}x{h}+{x}+{y}', '+repage', native)
        tw, th = (1440, 1800) if scene else (512, 512)
        if scene:
            magick(native, '-filter', 'Lanczos', '-resize', f'{tw}x{th}^', '-gravity', 'center', '-extent', f'{tw}x{th}', '-define', 'webp:lossless=true', target)
        else:
            magick(native, '-filter', 'Lanczos', '-resize', '480x480', '-background', 'none', '-gravity', 'center', '-extent', '512x512', '-define', 'webp:lossless=true', target)
        assets.append({'id': stem, 'nameKo': name, 'file': str(target.relative_to(ROOT)), 'w': tw, 'h': th,
            'transparent': not scene, 'role': 'scene' if scene else ('stance' if stem.startswith('stance-') else 'guard'),
            'talentPathKo': path, 'descriptionKo': description,
            'integrationKo': '공통 쉼터. 모닥불 장면 대신 사용' if scene else ('STANCE_ART의 자세ID에 연결' if stem.startswith('stance-') else 'GUARD_ART의 길별 방어ID에 연결'),
            'source': str(src.relative_to(ROOT)), 'sourceSha256': sha(src),
            'atlasCell': [cx, cy, cw, ch], 'extractRegion': [x, y, w, h],
            'nativeFramePng': str(native.relative_to(ROOT)), 'nativeFrameSha256': sha(native),
            'export': 'Geometric extraction, proportional Lanczos resize, centered padding/crop, lossless WebP',
            'sha256': sha(target), 'bytes': target.stat().st_size, 'generatedThisRevision': True})
    for stem, old, name, path in REUSE:
        entry = dict(legacy[old]); p = ROOT / 'art/b' / (stem + '.webp')
        shutil.copy2(ROOT / entry['file'], p)
        native = frames / (stem + '.png'); shutil.copy2(ROOT / entry['nativeFramePng'], native)
        entry.update(id=stem, nameKo=name, talentPathKo=path, file=str(p.relative_to(ROOT)),
            nativeFramePng=str(native.relative_to(ROOT)), integrationKo='GUARD_ART의 길별 방어ID에 연결',
            reusedFromFile=legacy[old]['file'], generatedThisRevision=False)
        assets.append(entry)
    for key in [*(f'shop-gems-{n}' for n in range(1, 6)), 'shop-pass', 'shop-bundle', 'ui-hourglass']:
        entry = dict(legacy[key]); entry['generatedThisRevision'] = False; assets.append(entry)
    assets.sort(key=lambda e: ORDER.index(e['id']) if e['id'] in ORDER else 99)
    for entry in assets:
        if entry['role'] in ('guard', 'stance'):
            runtime = ROOT / 'art-runtime/skill' / (entry['id'] + '.webp'); runtime.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(ROOT / entry['file'], runtime); entry['runtimeFile'] = str(runtime.relative_to(ROOT))
        if entry['id'] == 'scene-water-clock':
            alias = ROOT / 'art/b/scene-camp-fire.webp'; shutil.copy2(ROOT / entry['file'], alias)
            entry['compatibilityAliases'] = [str(alias.relative_to(ROOT))]
            entry['legacyFilenameNoteKo'] = 'scene-camp-fire.webp는 경로 호환 별칭이며 실제 그림에는 불이 없다.'
    MANIFEST.write_text(json.dumps({'schemaVersion': 2, 'batchId': 'codex-2026-12-15-v2',
        'sourceIndex': 'art/b-source/codex-2026-12-15-v2/source-index.json',
        'request': 'docs/art-requests/codex-art-2026-12-15-v2.md',
        'userOverrideKo': '모닥불말고 다른걸로: 첨부 요청서의 모닥불 문구보다 사용자 최신 지시 우선.',
        'style': 'Approved B: clean ink, matte three-value cel shading, aged brass square cards',
        'scope': '27 active images: defense15 + stance3 + shop7 + hourglass1 + water-clock rest1; 18 ready-to-copy runtime icons. Game mappings remain Claude follow-up.',
        'retiredIds': ['scene-camp-fire (art ID, path kept as alias)', 'guard-mage', 'guard-spellblade', 'guard-guardian', 'guard-necromancer', 'guard-alchemist'],
        'assets': assets}, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'activeImages': len(assets), 'generatedThisRevision': sum(a['generatedThisRevision'] for a in assets),
        'reusedFromPreviousDelivery': sum(not a['generatedThisRevision'] for a in assets),
        'runtimeIcons': 18, 'newGenerationPngs': 4, 'currentRestScene': 'scene-water-clock.webp'}, ensure_ascii=False))


if __name__ == '__main__':
    main()
