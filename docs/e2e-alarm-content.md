# E2E: Android 알람 + 오늘 콘텐츠

이 문서는 최소 서비스 경로가 실기기에서 도는지 확인하는 순서입니다.

## 사전 준비

1. Supabase env 설정

```bash
cd MansAlarmMobile
cp .env.example .env
# VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY 실제 값 입력
```

2. 관리자(`/content`)에서 **오늘 날짜** 행을 준비합니다.

- `phrase` 채워짐
- playback 자산 있음 (`app_playback_url` 또는 `shortform_video_url`)
- `is_published = true` (승인 + 게시 / 즉시 게시)

3. Android 앱 빌드·실행

```bash
cd MansAlarmMobile
npm install
npm run build
npx cap sync android
npm run android
```

## 시나리오 A — 콘텐츠 계약

1. 앱 홈 **TODAY'S CONTENT**에 오늘 숏폼이 **루프 재생**되고 `phrase`가 영상에 겹쳐 보인다.
2. 영상을 탭하면 `reward_url` / `reward_video_id` 추천 음악 YouTube로 열린다.
3. `is_published=false`면 “오늘 공개된 콘텐츠가 없습니다”가 뜬다.
4. playback URL만 비어 있으면 문구는 보이되 “재생 영상이 없습니다” 안내가 뜬다.
5. 미션 시작 → phrase 타이핑 → Reward 화면에서도 같은 YouTube가 재생된다.

운영 체크 (영상이 안 보일 때):

- 관리자 오늘 행: `is_published=true`
- `app_playback_url` 또는 `shortform_video_url` 존재
- `reward_url`(또는 `reward_video_id`) 존재
- 앱 `.env`의 `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`

## 시나리오 B — 네이티브 알람 (2분 뒤)

1. 홈에서 알람 시각을 **지금 + 2분**으로 설정한다.
2. 토글을 **ON**으로 켠다.
3. Android 12+에서 “정확한 알람 권한” 팝업이 뜨면 **설정으로 이동** → 허용한다.
4. “배터리 최적화 제외” 팝업이 뜨면 **설정으로 이동** → 맨즈알림을 제외한다.
5. 알림(POST_NOTIFICATIONS) 권한 요청이 뜨면 허용한다.
6. 앱을 홈으로 보내거나 화면을 잠근다.
7. 설정 시각에 알람이 울리고 **내장 전용음(`mans_alarm.mp3`)** 이 반복 재생된다.
8. 앱이 `/mission?from=alarm`로 진입한다.
9. 오늘 공개 phrase를 타이핑해 reward까지 간다.

전용음 교체: `android/app/src/main/res/raw/mans_alarm.mp3` 파일을 같은 이름으로 덮어쓴 뒤 재빌드.

## 시나리오 C — 재부팅 후 유지

1. 알람 ON 상태에서 기기를 재부팅한다.
2. 다음 알람 시각에 다시 울리는지 확인한다. (`BOOT_COMPLETED` 재스케줄)

## 실패 시 체크

| 증상 | 확인할 것 |
|------|-----------|
| 홈에 콘텐츠 없음 | env, `is_published`, `content_date`가 기기 로컬 날짜와 같은지 |
| 알람이 안 울림 | exact alarm 권한, 배터리 최적화 예외, 토글 ON 여부 |
| 울리지만 미션 미진입 | ringing 화면에서 **미션 시작** 탭, `pending_route` |
| 미션 배경 없음 | `app_playback_url` / `shortform_video_url` / poster public URL |

## 이번 범위에서 검증하지 않는 것

- YouTube / Instagram 자동 업로드
- iOS 알람
- Play Store 출시 패키징
