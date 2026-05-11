# MansAlarm

`MansAlarm`은 맨즈알림 모바일 앱 저장소입니다.

현재 활성 앱은 아래 경로에 있습니다.

- `/Users/wh.choi/Desktop/Code/MansAlarm/apps/mobile`

제품 구조는 두 저장소로 나뉩니다.

- `MansAlarm`: Expo 기반 모바일 앱
- `MansAlarmServer`: 운영용 관리자 웹, Supabase 스키마, 숏폼 파이프라인, 워커

전체 데이터 흐름은 아래와 같습니다.

`MansAlarmServer -> Supabase -> MansAlarm mobile`

## 지금 구현된 모바일 범위

- 홈 기반 알람 UI
- 홈 위 풀스크린 미션 오버레이
- 문구 입력, 숫자 기억, QR, 사진 미션
- 미션 성공 후 reward 화면 전환
- 오늘 콘텐츠(`phrase`, `sub_phrase`, `description`, `app_playback_url`) 소비
- Android 위젯/알람 연동
- 스플래시/아이콘 브랜딩 반영

## 지금 바로 실행하는 명령

```bash
cd /Users/wh.choi/Desktop/Code/MansAlarm/apps/mobile
npm install
npm run android
```

다른 개발 실행 명령:

```bash
cd /Users/wh.choi/Desktop/Code/MansAlarm/apps/mobile
npm run typecheck
npm run build:android:apk-release
npm run build:android:release
```

## 환경 변수

모바일은 아래 값이 필요합니다.

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

위 값은 `apps/mobile/.env.local` 또는 배포 빌드 환경에 넣습니다.

## 문서

- 모바일 백엔드 계약: `/Users/wh.choi/Desktop/Code/MansAlarm/apps/mobile/docs/backend-integration.md`
- 새 컴퓨터 이전 체크리스트: `/Users/wh.choi/Desktop/Code/MansAlarmServer/docs/handoff-checklist.md`

## 주의 사항

- 모바일 앱은 Vercel에 배포하지 않습니다.
- Android는 APK/AAB, iOS는 App Store 빌드로 배포합니다.
- 서버/운영 설정은 반드시 `MansAlarmServer` 문서를 기준으로 맞춥니다.
