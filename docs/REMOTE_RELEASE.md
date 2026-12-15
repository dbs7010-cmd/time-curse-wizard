# 원격으로 스토어에 올리기 (GitHub Actions)

2026-12-15. 컴퓨터에 Android Studio나 Xcode 없이, GitHub에서 버튼 하나로 빌드해서 스토어에 올립니다.
아직 실제로 돌려 본 적은 없습니다. 아래 비밀값을 넣은 뒤 첫 실행에서 확인이 필요합니다.

## 쓰는 법
- 저장소 > **Actions** 탭 > 왼쪽에서 워크플로 선택 > **Run workflow**
  - `Release Android`: 서명된 AAB를 만들어 구글 플레이 **내부 테스트**에 올림(트랙 선택 가능, production은 초안으로만 올라감)
  - `Release iOS`: 빌드해서 **TestFlight**에 올림
  - `Deploy server`: Firebase 함수·Firestore 규칙 배포
- `v1.0.3` 같은 태그를 push하면 안드로이드·iOS가 함께 돌고, 그 태그가 버전 이름이 됩니다. 빌드 번호는 실행 번호로 자동 증가.
- 비밀값이 없으면: 안드로이드는 AAB만 만들어 실행 결과(Artifacts)에 남기고 업로드는 건너뜀. iOS는 멈추고 무엇이 없는지 알려 줌.

## 비밀값 (저장소 Settings > Secrets and variables > Actions > New repository secret)
키 값은 채팅이나 Git에 넣지 않고 여기에만 넣습니다.

### 안드로이드
| 이름 | 무엇 | 만드는 법 |
|---|---|---|
| `ANDROID_KEYSTORE_BASE64` | 업로드 키 파일 | `keytool -genkey -v -keystore release.keystore -alias upload -keyalg RSA -keysize 2048 -validity 10000` 후 `base64 -w0 release.keystore` 결과. 원본 파일은 따로 안전하게 보관(잃어버리면 구글에 재설정 요청 필요) |
| `ANDROID_KEYSTORE_PASSWORD` | 키 저장소 비밀번호 | 위에서 정한 것 |
| `ANDROID_KEY_ALIAS` | 별칭 | 위 예시면 `upload` |
| `ANDROID_KEY_PASSWORD` | 키 비밀번호 | 위에서 정한 것 |
| `PLAY_SERVICE_ACCOUNT_JSON` | 플레이 업로드 권한 | Google Cloud에서 서비스 계정 만들고 JSON 키 발급 → Play Console > 사용자 및 권한에서 그 계정에 '출시 관리' 권한. JSON 내용 전체를 붙여 넣기 |
| `GOOGLE_SERVICES_JSON_BASE64` | Firebase 안드로이드 설정 | Firebase에서 받은 `google-services.json`을 `base64 -w0` |

주의: 플레이 콘솔은 **첫 번째 AAB만은 직접 올려야** API 업로드가 열립니다. 첫 실행 결과의 Artifacts에서 AAB를 받아 내부 테스트에 한 번 손으로 올려 주세요. 그 뒤부터는 자동입니다.

### iOS
| 이름 | 무엇 | 만드는 법 |
|---|---|---|
| `APPLE_TEAM_ID` | 팀 ID | developer.apple.com > Membership의 10자리 |
| `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_PRIVATE_KEY` | App Store Connect API 키 | App Store Connect > 사용자 및 액세스 > 통합 > App Store Connect API > 키 생성(역할: 앱 관리자). .p8 파일 내용 전체를 `ASC_PRIVATE_KEY`에 |
| `GOOGLE_SERVICE_INFO_PLIST_BASE64` | Firebase iOS 설정 | `GoogleService-Info.plist`를 `base64` |

인증서·프로비저닝 프로필은 API 키로 자동 생성됩니다(Xcode 자동 서명). 앱 ID(지금 `com.timecursewizard.game`)를 App Store Connect에 먼저 만들고 'Sign in with Apple'·'In-App Purchase' 기능을 켜 두세요.

### 서버
| 이름 | 무엇 |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT` | Firebase 프로젝트의 서비스 계정 JSON(Firebase Admin 권한) |
| `FIREBASE_PROJECT_ID` | Firebase 프로젝트 ID |

Play·Apple 영수증 확인 키는 여기 말고 Firebase 비밀 저장소에 둡니다(`docs/STORE_RELEASE.md` 3번).

## 아직 사람이 해야 하는 것
- 스토어 등록 정보(설명·스크린샷·개인정보 처리방침 주소·연령 등급)와 심사 제출
- 플레이 첫 AAB 수동 업로드(위 주의)
- 실기기에서 로그인·결제·광고 확인
