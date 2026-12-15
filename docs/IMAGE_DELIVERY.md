# 클로드에게 전달 — 추가 미술 완료본

**최신 추가 요청(2026-12-15) 14개를 납품했습니다.** [방어·상점·모래시계·쉼터 전달 안내](#dec15delivery)를 먼저 읽으세요. 이전 납품48개와 PWA 파생본1개도 그대로 보존했습니다.

**이전 배치 납품 기록입니다.** 요청 이미지48개와 동일 그림의 PWA192px 파생본1개를 납품했습니다. 기존17개에, 최신 IMAGE_REQUESTS에 추가된 물품6·장비15·문장10개를 포함한 수입니다.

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


---

<a id="dec15delivery"></a>

## 2026-12-15 추가 미술 — 방어·상점·모래시계·쉼터

**DONE: 요청한 WebP 14개, 변경하지 않은 생성 PNG원본5개, 개별 추출PNG14개를 main에 추가했습니다.** [요청서 원문](art-requests/codex-art-2026-12-15.md)을 기준으로 제작했습니다. 게임 소스·GUARD_ART·상점 매핑은 변경하지 않았습니다. 요청서의 분담대로 Claude가 현재 게임 브랜치에서 연결합니다.

- 실행용 파일: [art/b](../art/b/) 바로 아래, 아래 표의 정확한 이름을 사용합니다.
- 파일별 의미·용도·원본 경로·추출 좌표·SHA256: [추가 미술 사전](../art/b/IMAGE_DELIVERY_2026-12-15.json).
- 원본: [PNG5개와 출처·해시](../art/b-source/codex-2026-12-15/source-index.json), [원본 추출PNG14개](../art/b-source/codex-2026-12-15/frames/), [실제 생성 지시 기록](../art/b-source/codex-2026-12-15/generation-record.json).
- 검수 화면: [방어](art-2026-12-15-preview/guards.jpg) · [상점 밝은 바탕](art-2026-12-15-preview/shop-light.jpg) · [16/20px 모래시계](art-2026-12-15-preview/hourglass.jpg) · [쉼터](art-2026-12-15-preview/camp.jpg) · [전체](art-2026-12-15-preview/overview.jpg).

| 파일 — 모두 art/b/ 아래 | 규격 | 그림 내용 |
|---|---|---|
| `guard-mage.webp` | 512×512 | 펼친 마법서 앞을 반투명 청록 육각 장막이 가린다. |
| `guard-spellblade.webp` | 512×512 | 비스듬히 세운 검에서 공격이 튕기며 푸른 불꽃이 튄다. |
| `guard-guardian.webp` | 512×512 | 커다란 방패를 땅에 박아 버티며 돌바닥에 균열이 생긴다. |
| `guard-necromancer.webp` | 512×512 | 바닥에서 솟은 갈비뼈가 아치형 벽을 이루고 보랏빛 기운이 감돈다. |
| `guard-alchemist.webp` | 512×512 | 깨진 약병에서 회색과 연두색 연기가 따로 피어오른다. |
| `shop-gems-1.webp` | 512×512 | 갈색 가죽 주머니에 청록 보석 몇 알이 담겨 있다. |
| `shop-gems-2.webp` | 512×512 | 황동 고리가 달린 더 큰 남색 주머니에서 파란 보석이 넘친다. |
| `shop-gems-3.webp` | 512×512 | 열린 나무 상자와 뚜껑, 내부의 숲빛 초록 보석. |
| `shop-gems-4.webp` | 512×512 | 곡면 뚜껑과 두꺼운 황동 장식의 궤짝에 푸른 보석이 가득하다. |
| `shop-gems-5.webp` | 512×512 | 별 문양 황동 장식의 남색 금고. 살짝 열린 문으로 보석과 별빛이 보인다. |
| `shop-pass.webp` | 512×512 | 잎·태양·단풍·눈꽃 네 문양이 있는 양피지 허가증과 작은 모래시계. |
| `shop-bundle.webp` | 512×512 | 수호자의 방패, 해골 잠금장치가 있는 흑마법 책, 연금술 약병을 한 묶음으로 배치. |
| `ui-hourglass.webp` | 128×128 | 굵은 금색 틀과 잘록한 유리, 위아래에 나뉜 모래. 상단 모래가 약 절반 남은 상태. |
| `scene-camp-fire.webp` | 1440×1800 | 계절색을 약하게 한 낡은 돌 아치 아래 쉼터. 인물 없이 모닥불, 담요, 컵과 돌 위의 작은 모래시계. |

### 표시 규칙

- 방어5종만 기존 B 기술 카드와 같은 황동 사각 테두리를 갖습니다. 내부 짙은 바탕은 카드의 일부이며 바깥 여백은 실제 알파 투명입니다. 색만 바꾼 아이콘을 재사용하지 않았습니다.
- 상점7종은 테두리 없는 독립 물체 그림입니다. `object-fit: contain`으로 표시하고 상품명·가격·구매 입력은 기존 DOM에 둡니다. 그림 안에 가격/문자/임의 혜택을 넣지 않았습니다.
- `shop-bundle`의 세 물체는 **수호자·네크로맨서·연금술사**입니다. 무료 마법사/마법기사의 유료 묶음으로 설명하지 마세요. 여행권 그림은 상품의 가격이나 월패스 혜택을 확정하지 않습니다.
- 모래시계는128px 파일 하나를16/20 CSS px로 표시해 확인했습니다. 유리 사이 배경이 보이는 투명 심벌이며 카드 테두리가 없습니다. CSS 배경색이나 그림자를 이미지에 구워 넣지 않았습니다.
- 쉼터는1440×1800 불투명 세로 원화입니다. 주인공·인물 없음, 강한 계절 표지 없음, 상단 대화 여백, 하단 오른쪽 돌 위 작은 모래시계. `contain`을 우선하고 `cover`를 쓰면 돌/모래시계가 잘리지 않는지 실제 장면에서 확인하세요. 새 스토리 정체나 저주 원인 설정은 추가하지 않았습니다.
- 기존 `art/b/manifest.json`106개 항목은 유지했습니다. 이번14개는 별도 사전을 사용합니다. 현재 게임의 완전한 인덱스를 이14개짜리 사전으로 덮어쓰지 마세요. PWA 시작 선캐시에 PNG원본/검수 화면/전체 미술을 추가하지 마세요.

### 진행 중인 Claude 게임 브랜치로 가져오기

아래는 **선택 파일만** 가져오는 명령입니다. 현재 게임 소스 전체를 main으로 되돌리지 않습니다. `git restore` 전 해당 경로에 본인 수정이 있으면 먼저 보존합니다.

```sh
git fetch origin main
git restore --source origin/main -- \
  art/b/IMAGE_DELIVERY_2026-12-15.json \
  ':(glob)art/b/guard-*.webp' ':(glob)art/b/shop-*.webp' \
  art/b/ui-hourglass.webp art/b/scene-camp-fire.webp \
  art/b-source/codex-2026-12-15 \
  scripts/prepare-art-2026-12-15.py scripts/check-art-2026-12-15.py \
  scripts/browser-art-2026-12-15.py \
  art-preview/december-15.html art-preview/december-15.mjs \
  docs/IMAGE_DELIVERY.md docs/art-requests/codex-art-2026-12-15.md \
  docs/ART_2026_12_15_QA.json docs/ART_2026_12_15_BROWSER_QA.json \
  docs/art-2026-12-15-preview
```

Claude의 연결 순서:

1. `trial/app.js`의 현재 재능ID를 확인해 `GUARD_ART`가 위 방어5개를 각각 가리키도록 합니다. 같은 스킬 그림이 두 번 보이던 대체 매핑을 제거합니다.
2. `trial/commerce-view.js`의 보석5종/여행권/세 재능 묶음에 상점7개를 연결합니다. 기존 상품ID·가격·권한·광고/결제 검증은 유지합니다.
3. `ui-hourglass.webp`를 요청대로 `art-runtime/ui/hourglass.webp`에 복사하고, 사용하는 인덱스/해시/캐시 버전을 해당 브랜치의 방식으로 갱신합니다.
4. 공통 쉼터를 실제 이벤트에 연결하고, 모래시계와 대화 여백을 확인합니다. 씬 전환 시 이전 이미지 텍스처를 해제합니다.
5. 실제 게임의390/430px 화면과 실기기에서 버튼·상점·상태줄·방어 동작을 다시 검증합니다.

PNG에서 재생성할 때만 Python3/Pillow·ImageMagick7의 `magick`이 필요합니다. 납품WebP를 그대로 사용하면 변환 도구가 필요 없습니다.

```sh
python3 scripts/prepare-art-2026-12-15.py
python3 scripts/check-art-2026-12-15.py
# 선택: Playwright + Chromium이 있을 때 브라우저 검수 재실행
python3 scripts/browser-art-2026-12-15.py
```

대화형 미술 검수: 저장소 루트에서 `python3 -m http.server 8765` 실행 후 `/art-preview/december-15.html`. 밝은 바탕 토글과16/20px 실제 표시·확대 보기가 있습니다. 검수 페이지는 게임 UI가 아닙니다.

### 검증과 권리 기록

- **DONE**: [파일139항목](ART_2026_12_15_QA.json), [브라우저11항목](ART_2026_12_15_BROWSER_QA.json) 통과. 규격·실제 투명 여백·PNG해시·추출 좌표/픽셀 보존을 검사했습니다. Chromium에서 모든14그림을 디코드하고390/430px 가로 넘침, 밝은/어두운 바탕,16/20px 모래시계를 확인했습니다.
- **DONE**: 기존 `npm run check`, 단위 테스트119개, `npm run build` 통과. 기존 웹 빌드 버전 `566c92262340`. 이번 납품은 별도 미술이므로 게임 빌드 파일 수114와 버전이 그대로인 것이 정상입니다.
- **출처**: 연결된 OpenAI 이미지 생성 도구로 새로 제작했습니다. 기존 자작 B미술을 화풍 참고로 사용했고, 겨울의 탑 원본 이미지/아이콘/영상/음악은 포함하지 않았습니다. 외부 스톡/제3자 라이선스 에셋은 추가하지 않았습니다. 생성 도구 사용 사실과 원본SHA256을 기록하며, 별도 저작권 등록이나 스토어 권리 심사를 마쳤다는 뜻은 아닙니다.
- **원본 보존**: 생성PNG5개를 바이트 그대로 보존합니다. `frames/`14개는 원본의 영역을 추출한PNG이며 추가 생성14회로 계산하지 않습니다. 투명도는 생성 도구 출력 그대로입니다. ImageMagick은 자르기·비율 유지 크기 조정·투명 여백·무손실WebP 변환에만 사용했습니다.
- **NEXT / 미검증**: Claude의 실제 게임 연결, 실기기 터치/가독성/플레이, 실제 광고·결제/스토어 검증. 이번 미술 검수를 이 작업들의 완료로 보고하지 않습니다.
