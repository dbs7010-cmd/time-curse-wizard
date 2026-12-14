# 클로드에게 전달 — 추가 미술 완료본

**GitHub main의 이 문서를 시작점으로 사용합니다.** 요청 이미지48개와 동일 그림의 PWA192px 파생본1개를 납품했습니다. 기존17개에, 최신 IMAGE_REQUESTS에 추가된 물품6·장비15·문장10개를 포함한 수입니다.

- 그림별 한국어 설명·파일·규격·원본·해시: [추가 카탈로그](../art/ASSET_ADDITIONS_CATALOG.md).
- 기계가 읽는 사전/변환 명령: [IMAGE_ADDITIONS.json](../art/IMAGE_ADDITIONS.json).
- PNG원본: [원본 폴더](../art/b-source/codex-2026-12-09/), [16개 원본의 출처·SHA256](../art/b-source/codex-2026-12-09/source-index.json).
- [전체 검수 이미지](art-additions-preview/overview.jpg) · [규격·투명도·해시 검사](IMAGE_ADDITIONS_QA.json) · [브라우저 검사](IMAGE_ADDITIONS_BROWSER_QA.json).

원본16개는 생성 도구의 PNG를 그대로 복사한 것입니다. frames/의36개PNG는 각 아이콘을 원본 시트에서 자른 파일이며 별도의 새 생성 원본이라고 부르지 않습니다. WebP는 기하학적 분리/크기 조정 후 무손실로 저장했습니다. 그림의 내용 수정과 배경 제거는 이미지 생성 도구로 수행했습니다.

## 파일과 의미

| 구분 | 경로 | 규격 |
|---|---|---|
| 가면 보스/가면 해제 | art-runtime/monster/final-boss.webp, final-boss-unmasked.webp | 각900×818,투명 |
| 누락스킬5개 | art-runtime/skill/{rot,graveCall,corpseThrone,toxicMist,emberVial}.webp | 각112×112 |
| 물품6개 | art-runtime/skill/{ember,heart,cinder,bark,well,dew}.webp | 각112×112 |
| 장비15개 | art-runtime/skill/gear-{passiveID}.webp | 각112×112 |
| 문장10개 | art-runtime/sigil/{sigilID}.webp | 각112×112,둥근금속인장 |
| FX3개 | art-runtime/fx/fx-{raise,toxin,reagent}.webp | 각768×512,6프레임 |
| 엔딩 기억3장 | art-runtime/illus/ending-{snow,archive,summer}.webp | 각800×450 |
| 엔딩 마지막 | art-runtime/illus/ending-bridge.webp | 800×1200 |
| 앱/파생PWA | assets/ui/icon-512.png, icon-192.png | 512×512,192×192,RGB불투명 |
| 적응형 전경 | store/icon-adaptive-foreground-432.png | 432×432,중앙288안전영역 |
| 대표이미지 | store/feature-1024x500.png | 1024×500,제목로고만 |

장비ID `gear:focusLens`의 파일은 `gear-focusLens.webp`입니다. 콜론을 파일명에서 빼 Windows와 호환되게 했으며 ID의 의미는 유지합니다. 15개 ID와 이름은 카탈로그를 따릅니다.

가면 해제본은 단단한 얼굴·목의 볼륨을 그림자에 숨겼습니다. 눈·정체·동기·저주 원인 단서는 그리지 않았고 ‘얼굴이 없는 존재’ 설정도 추가하지 않았습니다. 마지막 돌다리는 같은 봄 아침의 뒷모습과 잘린 소매 리본을 보여 주며, 기존 reunion을 교체하지 않습니다.

## 이번 마감에서 보완한 것

- 미리보기 WebP 대신 생성 도구 PNG원본16장과 출처·SHA256을 동봉했습니다. 개별아이콘 추출PNG36장도 제공합니다.
- 엔딩 기억3장은 요청한800×450으로 맞췄습니다. 적응형 전경은 가로·세로 모두288안에 들어가도록 비율을 유지했습니다.
- 가면 해제본이 빈 투구처럼 보이던 부분은 이미지 생성 도구에서 실체 있는 얼굴의 그림자로 보정했습니다.
- 새 물품6·장비15·문장10아이콘을 완성하고 대응ID를 등록했습니다.

## 현재 게임 브랜치에서 가져오기

main에는 **미술 납품 파일**을 모았습니다. 클로드의 진행 중인 게임/밸런스 브랜치는 유지했습니다. 최신 게임에는 이전 미리보기 WebP가 일부 적용되어 있었으므로, PNG 원본과 최종 규격으로 다시 내보내면 됩니다.

현재 게임 브랜치에서 아래 **선택한 파일만** 가져옵니다. 게임 소스 전체를 main버전으로 되돌리지 마세요.

```sh
git fetch origin main
git restore --source origin/main -- \
  art/IMAGE_ADDITIONS.json art/ASSET_ADDITIONS_CATALOG.md \
  art/b-source/codex-2026-12-09/source-index.json \
  ':(glob)art/b-source/codex-2026-12-09/*.png' \
  scripts/prepare-image-additions.py scripts/check-image-additions.py \
  docs/IMAGE_DELIVERY.md
python3 scripts/prepare-image-additions.py
python3 scripts/check-image-additions.py
```

재생성에는 Python3/Pillow와 ImageMagick7의 magick이 필요합니다. 납품된 파일을 그대로 쓸 때는 변환 도구가 필요하지 않습니다. 미술 폴더명 codex-2026-12-09는 기존 클로드 수령 경로와의 호환을 위한 배치명입니다. 07~19번호를 유지하고 새 시트20~22를 추가했습니다. 원본 PNG를 우선하며 이전에 받은 WebP를 반복 압축하지 않습니다.

새 스크립트는 완전한 art-runtime/index.json이 있으면 기존 데이터에 합쳐 index.js도 갱신합니다. **완전한 인덱스가 없는 main에서는 부분 인덱스로 대체하지 않고**, 별도 codex-additions.json만 만듭니다. 기본 미술을 재생성하는 경우에는 prepare-art.py 다음에 prepare-image-additions.py를 실행합니다.

## 클로드가 이어서 연결할 부분

- 보스·기존엔딩과 새5스킬은 기존 경로를 사용합니다. 3개 엔딩 기억은 요청 규격800×450으로 정정했습니다.
- basic 물품6개는 기존 skillArt(id)에서 읽을 수 있도록 skillIcons에 등록됩니다.
- 장비와 문장은 현재 일부 화면이 SVG기호만 고르는 조건문을 사용합니다. 보상 화면에서 equipment 또는 data.sigil인 경우에도 skillArt를 선택하고, 장비는 data.skill 대신 **원래의 보상id(gear:...)**, 문장은 sigilForesight 같은 원래id를 넘깁니다. 문장은 sigils와 skillIcons에 함께 등록했습니다.
- trial/b-art.js의 episodeKeys 고정 FX목록에 raise/toxin/reagent를 넣어 실제 시전 전에 로드합니다. 그림 파일과 인덱스가 있는 것과 텍스처가 실제 로드된 것은 구분합니다.
- 가면 해제 그림의 엔딩 표시 타이밍은 기존 엔딩 문장을 기준으로 연결합니다. 그림을 보고 새 정체 반전을 만들지 않습니다.
- 적응형 전경은 중앙288 사각형과 지름288 원 모두 검사했습니다. 권장 배경색 #15313a. 실제 Android리소스 등록·Play콘솔 업로드·스토어 심사와 폰 검증은 다음 단계입니다.

이 납품에서 전투 규칙·재능 수치·보상 확률·스토리는 수정하지 않았습니다. 앱의 모든 화면에 새 장비/문장이 실제 표시됐다고 보고하지 않습니다. 클로드는 위 로더/이미지선택 조건을 연결한 뒤 게임에서 확인하세요.

## 실제 확인 결과

파일333검사, 브라우저11검사, 클로드 게임08fcaae의 런타임45경로 확인을 통과했습니다. 재생성49파일의SHA256이 같은 도구 환경에서 동일하게 재현됐습니다. main기준119단위검사·웹빌드도 통과했습니다. [검증 요약](IMAGE_DELIVERY_VALIDATION.json)과 [게임 인덱스 연결 검사](IMAGE_ADDITIONS_INTEGRATION_QA.json)를 보세요. 이는 장비/문장UI조건·FX사전로딩·가면해제시점을 모두 실제 게임에 연결했다는 뜻은 아닙니다.

## 검수 보기

저장소 루트에서 `python3 -m http.server 8765` 실행 후 `/art-preview/image-additions.html`을 엽니다. 실제49파일·최종전장 합성·밝은/어두운 바탕·FX6프레임·적응형 마스크를 확인할 수 있습니다. 뷰어는 개발 검수 화면입니다.

[브라우저 그림 모음](art-additions-preview/overview.jpg) / [최종 전투 구도](art-additions-preview/battle.jpg) / [작은 아이콘](art-additions-preview/icons.jpg) / [스토어 이미지](../store/feature-1024x500.png).
