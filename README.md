# MansAlarm Mobile (Android/iOS)

이 저장소는 **맨즈알림(MansAlarm)**의 모바일 앱 프로젝트입니다. React 기반의 웹 기술을 Capacitor를 이용해 네이티브 안드로이드 앱으로 패키징하며, '하드코어 동기부여 알람'을 핵심 가치로 합니다.

## 🚀 프로젝트 아키텍처

- **Core**: React 18 + Vite + TailwindCSS 4
- **Native Bridge**: Capacitor 8 (Android)
- **Database/Auth**: Supabase
- **Ads**: Capacitor AdMob (Google AdMob)
- **State Management**: React Hooks + LocalStorage (for persistence)

## 🔑 핵심 기능 및 로직 (AI 개발 가이드)

### 1. 하드코어 알람 시스템 (Native Logic)
- **전용 사운드**: `res/raw/mans_alarm.mp3`를 `USAGE_ALARM`으로 루프 재생 (실패 시 시스템 알람음 폴백).
- **배터리 최적화 예외**: 알람 ON 시 미허용이면 설정 유도 팝업 (`REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`).
- **정확 알람 권한**: Android 12+ exact alarm 미허용 시 설정 딥링크 안내.
- **강제 진입**: 알람이 울리면 `AlarmRingingActivity`가 미션 화면(`/mission`)으로 이동.
- **성공 시 중단**: 미션 완료 시 `completeMissionNative()`로 소리 정지.

### 2. 미션 시스템 (Web Logic)
- **타이핑 미션**: 서버에서 받아온 명언(`phrase`)을 한 글자씩 입력합니다.
- **실시간 피드백**: 
  - 정답 시: 글자가 **황금색(#FFD700)**으로 변하며 커지는 애니메이션 발생.
  - 오답 시: 글자가 **빨간색**으로 변하며 화면이 흔들림(`shake`).
- **공백 무시**: "묵묵정진"과 "묵 묵 정 진" 모두 동일하게 처리되도록 공백을 제거한 후 글자 수와 일치 여부를 검증합니다.

### 3. 광고 레이아웃 (UI/UX Layering)
- **싱글 배너 원칙**: 현재 플러그인 제약으로 한 화면에 하나의 배너만 허용됩니다.
- **하단 3단 스택**: 
  - 1층(Bottom 0px): **AdMob 배너 (50px 고정)**
  - 2층(Bottom 50px): **BottomNav 메뉴 바 (64~70px)**
  - 3층: 페이지 컨텐츠 및 미션 버튼 (스크롤 가능)
- **배너 ID 스위칭**:
  - 홈 화면: `ca-app-pub-4213603824572038/6371288026` (중간 광고 단위 활용)
  - 기타 화면: `ca-app-pub-4213603824572038/8555895404` (하단 배너 단위 활용)

## 🛠 실행 및 빌드 명령어

### 개발 환경 설정
```bash
npm install
npx cap sync
```

### Android 실행 (Studio Java 환경 사용)
```bash
npm run android
```

### 빌드 및 배포용 APK 생성
```bash
npm run build:android
```

## 📂 주요 파일 위치
- `src/app/pages/`: 각 화면(Home, Mission, Reward, Store, Club)
- `src/lib/admob.ts`: 광고 노출 및 레이아웃 제어 로직
- `src/lib/nativeAlarm.ts`: 네이티브 알람 소리 및 경로 제어 브릿지
- `android/app/src/main/java/com/mansalarm/app/alarm/`: 알람 소리 재생 및 화면 강제 전환 자바 코드

## 📝 AI 작업 시 주의사항
1. **Z-Index 및 레이아웃**: AdMob 배너는 웹 위에 떠 있는 스티커와 같습니다. `BottomNav`와 겹치지 않게 `admob.ts`의 `ADMOB_HEIGHT` 상수를 기준으로 레이아웃을 잡으세요.
2. **네이티브 소리 제어**: 미션 성공 시 반드시 `completeMissionNative`를 호출해야 벨소리가 꺼집니다.
3. **환경 변수**: `.env` 파일에 Supabase URL과 Key가 정확히 설정되어 있어야 콘텐츠가 로드됩니다.
