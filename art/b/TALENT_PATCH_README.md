# 재능별 인상·헤어 교체 파일

이전 `TCW-B-REVIEWED-RUNTIME.zip` 또는 그 PART 묶음을 받은 경우, 작은 `TCW-B-TALENTS-PATCH.zip`을 같은 위치에 풀어 `tcw-art-b-expanded` 폴더의 파일을 덮어쓰세요. 교체 ZIP에는 바뀐 런타임 파일과 새 원본 PNG 4장도 들어 있습니다. 처음 받는 경우 `TCW-B-TALENTS-RUNTIME.zip` 또는 새 PART 전체를 사용합니다.

## 실제 교체 원화

| ID | 인상·자세 | 헤어 |
|---|---|---|
| hero-spellblade | 닫힌 입·날카로운 눈, 단단한 흉갑과 목갑, 대각선 검의 경계 자세 | 짧게 뒤로 넘긴 머리 |
| hero-guardian | 차분한 표정, 넓고 둥근 중갑과 전면 큰 방패, 안정된 자세 | 단정한 짧은 옆가르마 |
| hero-necromancer | 낮춘 눈과 턱, 높은 옷깃·내려앉은 어깨·세로 로브 주름·낮은 손 | 무겁게 내려오는 긴 앞머리 |
| hero-alchemist | 고글·약병·가죽 작업 앞치마·황동 기계 새 | 고글과 작은 반묶음 |

마법사의 자연스러운 짧은 웨이브를 기준으로 다섯 머리 형태가 구분됩니다. 모두 같은 23세 청년의 얼굴 골격·짙은 갈색 머리색을 공유합니다. 각 재능의 외형은 회차 동안 고정이며 레벨별 새 원화를 요구하지 않습니다.

`spec/talent-visual-guide.json`과 `claude-assets.mjs`에 실제 그림 설명·표정·실루엣·머리 형태·시전 위치 힌트를 기록했습니다. `manifest.json`의 새 크기와 파일 해시를 사용하세요. 얼굴·시전 손·검끝·방패 끝을 자르지 않는 contain 배치가 기본입니다.

`preview/talent-personality.html`에서 다섯 재능, 수정 전/후, 흑백, 밝은 바탕, 150px 표시를 확인할 수 있습니다. `preview/battle-compositions.html`은 실제 계절 배경 위 조립 예시입니다. 파일 열기가 차단되면 패키지 폴더에서 `python3 -m http.server 8765`를 실행하고 해당 preview 경로를 여세요.

교체 압축은 이전 REVIEWED 묶음과 합쳐 새 전체 런타임 파일을 모두 재현하는지 검사합니다. 게임 코드·능력치·재능 해금 정책을 변경한 패치가 아닙니다.
