# 진행·이탈 계측 (JSON v1, 2026-12-29)

민건님 지시(12/29 02:49)에 맞춘 시간마법사 계측. 기기 안에만 기록하고 **전송은 꺼져 있음**(`TELEMETRY.send=false`). 중앙 수집, 개인정보 처리방침, 스토어 데이터 보안 양식이 맞춰지기 전에는 켜지 않는다.

## 형식
`{schemaVersion:1,gameId:"time-wizard",buildId,sessionId,eventId,ts,event,stage,elapsedMs,source}` 열 칸만. 내보내기는 `{schemaVersion:1,events:[...]}`.
- buildId: 출시 버전+커밋 7자리(dist 빌드 때 생성), 개발은 `dev`
- sessionId: 앱을 열 때마다 새 무작위 값. 계정·기기 ID 없음
- source: 지금은 모두 `qa`
- 계정·기기 ID, 사용자가 입력한 글자, 위치, 영수증 원문은 넣지 않음

## 이벤트와 stage
| event | stage | 언제 |
|---|---|---|
| session_start | app_open | 앱을 열 때 |
| core_start | run_start | 여정 시작 |
| milestone | talent_{mage…} | 여정의 재능 (한 판에 1번) |
| milestone | first_battle_start / first_battle_win | 그 판의 첫 전투 시작·승리 (1번) |
| milestone | boss_s{n}_reach / boss_s{n}_clear | 계절 n 수호자 도달·격파 (1번) |
| milestone | season_s{n}_reach / season_s{n}_clear | 계절 도착·끝 (1번) |
| milestone | threshold_reach | 시간의 탑 앞 (1번) |
| failure | fallen_s{n}[_boss] / death_s{n}[_boss] | 쓰러짐 / 여정 끝 |
| retry | revive_s{n} / restart_after_death | 일어서기 / 죽은 뒤 새 여정 |
| completion | ending | 엔딩 (1번) |
| heartbeat | scene_{장면} / app_background / app_foreground | 1분마다 / 앱을 내릴 때·올릴 때 |
| session_end | page_exit | 페이지가 실제로 닫힐 때만 |

게임 엔진이 행동을 확정한 뒤의 상태 변화에만 연결(trial/app.js `act`). 앱을 내리는 것은 종료로 보지 않음. 이탈은 `scripts/telemetry-report.mjs`가 마지막 기록 뒤 30분 이상 아무것도 없는 세션으로 **추정**한다.

## 내보내기 (QA)
브라우저 콘솔 `tcwTelemetry.export()`. 폰 앱에서 꺼내는 버튼은 아직 없음.

## 수익
이 기록에서 수익을 세지 않는다. 수익은 Play Earnings, AdMob, Apple Sales & Trends·Finance 실보고서만 따로 본다.

## 기존 집계(src/metrics.js)
이벤트마다 id를 붙이고, 서버가 받았다고 답한 id만 기기 대기열에서 지운다(보내는 사이 들어온 것 유실 없음). 서버는 같은 id를 두 번 세지 않는다(metricSeen, 서버 배포 전에는 미적용). 이번 후보에서 전송도 `TELEMETRY.send`를 따르므로 **꺼짐**.

## 폰에서 꺼내기 (2026-12-29)
설정 → '기록 복사'를 누르면 이 폰의 기록(JSON v1)이 클립보드에 복사돼요. 메신저에 붙여 넣어 받은 뒤 `node scripts/telemetry-report.mjs 파일.json`으로 봐요. 비공개 테스트용이라 출시 후보에서는 `TELEMETRY.qaExport`를 꺼서 이 버튼이 보이지 않아요(2026-12-31).
