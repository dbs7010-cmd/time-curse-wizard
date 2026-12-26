# 구글 플레이·앱스토어 출시 절차

2026-12-13 기준. 코드 쪽 준비는 끝났고, **아래 [사용자] 표시는 계정·키·기기가 있어야 해서 사용자만 할 수 있는 일**입니다. 아직 실제 기기·실제 결제·실제 서버로 확인한 적은 없습니다.

## 들어 있는 것
- `android/`, `ios/`: Capacitor 9 앱 프로젝트. 앱은 `trial/play.html`(지금의 게임)을 바로 엽니다. 서비스 워커 없음.
- `src/native.js`: Google·Apple 로그인(Firebase Authentication), 클라우드 저장, 인앱 결제(cordova-plugin-purchase: Google Play Billing·StoreKit), 보상형 광고(AdMob). 브라우저에서는 꺼져 있고 웹 동작 그대로입니다.
- `server/functions`: Firebase Cloud Functions. 영수증을 구글·애플 서버로 확인한 뒤에만 보석·재능·여행권을 줍니다. 보석 원장, 여행권 매일 보석, 광고 보상(AdMob 서버 확인), 클라우드 여정 저장(죽은 여정이 늦게 온 저장으로 되살아나지 않음), 계정 삭제.
- 상품 9개(`src/catalog.js`, 가격은 `docs/PRICING.md` 12/25 확정가): 계절 여행권 12,900원, 보석 5종 1,900~99,000원, 재능 3종(각 5,900원). 재능은 상점이 아니라 재능 고르는 화면에서 연다.
- 설정 창: 로그아웃, 계정 삭제(두 스토어 모두 필수).

## 순서
1. [사용자] 정할 것: 앱 ID(지금 임시 `com.timecursewizard.game`, 스토어에 한 번 올리면 못 바꿈), 개인정보 처리방침을 올릴 웹 주소, 문의 이메일.
2. [사용자] 계정 만들기: Google Play Console(등록비 1회), Apple Developer Program(연회비), Firebase 프로젝트(Blaze 요금제: Cloud Functions에 필요), AdMob.
3. Firebase
   - [사용자] Authentication에서 Google·Apple 로그인 켜기. 안드로이드 앱(패키지명·SHA-1)과 iOS 앱(번들 ID)을 등록하고 `google-services.json` → `android/app/`, `GoogleService-Info.plist` → `ios/App/App/`.
   - [사용자] 비밀값 등록: `firebase functions:secrets:set PLAY_SERVICE_ACCOUNT`(Play Console에 연결한 서비스 계정 JSON), `APPLE_KEY_ID`, `APPLE_ISSUER_ID`, `APPLE_PRIVATE_KEY`(App Store Connect의 인앱 구매 키 .p8). Apple 루트 인증서(AppleRootCA-G3.cer)를 `server/functions/certs/`에.
   - `firebase deploy --only functions,firestore` 후 나온 주소를 `src/native-config.js`의 `apiBase`에.
4. AdMob
   - [사용자] 앱 2개(안드로이드·iOS)와 보상형 광고 단위 만들기. 앱 ID를 `AndroidManifest.xml`·`Info.plist`(지금 구글 공개 테스트 ID), 광고 단위를 `src/native-config.js`에. `testing`을 `false`로.
   - 보상형 광고의 서버 측 확인(SSV) 주소를 `admobSsv` 함수 주소로.
5. 스토어 상품: 두 콘솔에 `src/catalog.js`의 상품 ID 그대로 등록(재능은 비소모성, 나머지는 소모성), 가격은 `docs/PRICING.md`.
6. 빌드 (Node 24 필요 — Capacitor 9 CLI 조건)
   - `npm ci && npm run build:native`
   - 안드로이드: Android Studio로 `android/` 열기 → 서명 키 만들고(잃어버리면 갱신 불가, 안전하게 보관) → AAB → 플레이 콘솔 내부 테스트.
   - iOS: Mac의 Xcode로 `ios/App/App.xcodeproj` → Signing에 팀 지정 → Sign in with Apple·In-App Purchase 기능 추가 → TestFlight.
7. [사용자] 실기기 확인 목록: 로그인·로그아웃·재설치 후 여정 복구, 각 상품 테스트 결제(구글 라이선스 테스터, 애플 Sandbox), 구매 복원, 보상형 광고 두 곳(새로고침·보석), 계정 삭제, 소리·터치·화면 크기, 저사양 폰 끊김·발열.
8. 스토어 등록 자료: `docs/store/` (설명문, 개인정보 처리방침, 데이터 보안·연령 등급 답변).

## 일부러 안 한 것
- 사람 테스트(봇으로만 밸런스 측정). 실제 기기 빌드는 GitHub Actions로 원격 빌드·업로드 가능: `docs/REMOTE_RELEASE.md`.
- 광고 제거 상품(코드에 자리만 있음, 판매 안 함).
