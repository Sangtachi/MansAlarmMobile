import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { AlarmClock, Calendar, Flame, Music2, PlayCircle } from "lucide-react";
import {
  getTodayContent,
  resolvePlayback,
  resolveRewardYouTubeUrl,
  type TodayContent,
} from "@/lib/supabase";
import {
  formatAlarmTime,
  loadAlarmPrefs,
  saveAlarmPrefs,
  type AlarmPrefs,
} from "@/lib/alarmPrefs";
import {
  applyAlarmToNative,
  getExactAlarmPermission,
  isNativeAlarmAvailable,
  openExactAlarmSettings,
  requestIgnoreBatteryOptimizations,
  type AlarmReliabilityIssue,
} from "@/lib/nativeAlarm";
import { BOTTOM_CHROME_HEIGHT } from "@/app/components/BottomNav";
import { Header } from "@/app/components/Header";
import { SponsorAdSlot } from "@/app/components/SponsorAdSlot";
import { AlarmReliabilityModal } from "@/app/components/AlarmReliabilityModal";
import { loadCompletedDaysForCurrentUser, type CompletedDays } from "@/lib/missionCompletions";
import { AlarmReliabilityModal } from "@/app/components/AlarmReliabilityModal";

export function Home() {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [completedDays, setCompletedDays] = useState<CompletedDays>({});
  const [currentDate] = useState(new Date());

  const getTodayDateStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const [selectedDateStr, setSelectedDateStr] = useState<string>(getTodayDateStr());
  const [todayContent, setTodayContent] = useState<TodayContent | null>(null);
  const [contentLoading, setContentLoading] = useState(true);
  const [alarmPrefs, setAlarmPrefs] = useState<AlarmPrefs>(() => loadAlarmPrefs());
  const [reliabilityIssue, setReliabilityIssue] = useState<AlarmReliabilityIssue | null>(null);

  useEffect(() => {
    void (async () => {
      const map = await loadCompletedDaysForCurrentUser();
      setCompletedDays(map);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      setContentLoading(true);
      const content = await getTodayContent(selectedDateStr);
      setTodayContent(content);
      setContentLoading(false);
    })();
  }, [selectedDateStr]);

  useEffect(() => {
    if (videoRef.current && todayContent) {
      videoRef.current.play().catch(() => {});
    }
  }, [todayContent]);

  const syncAlarmAndPrompt = async (next: AlarmPrefs) => {
    const result = await applyAlarmToNative(next);
    if (!next.enabled) {
      setReliabilityIssue(null);
      return;
    }
    // 정확 알람 → 배터리 예외 순으로 안내
    if (result.issues.includes("exact_alarm")) {
      setReliabilityIssue("exact_alarm");
    } else if (result.issues.includes("battery_optimization")) {
      setReliabilityIssue("battery_optimization");
    } else {
      setReliabilityIssue(null);
    }
  };

  const handleTimeChange = (value: string) => {
    const [h, m] = value.split(":").map(Number);
    const next = { ...alarmPrefs, hour: h, minute: m };
    saveAlarmPrefs(next);
    setAlarmPrefs(next);
    void syncAlarmAndPrompt(next);
  };

  const handleToggle = () => {
    const next = { ...alarmPrefs, enabled: !alarmPrefs.enabled };
    saveAlarmPrefs(next);
    setAlarmPrefs(next);
    void syncAlarmAndPrompt(next);
  };

  const handleReliabilityConfirm = async () => {
    if (reliabilityIssue === "exact_alarm") {
      await openExactAlarmSettings();
    } else if (reliabilityIssue === "battery_optimization") {
      await requestIgnoreBatteryOptimizations();
    }
    setReliabilityIssue(null);
    // 설정 다녀온 뒤 다시 동기화 시도
    if (alarmPrefs.enabled) {
      void syncAlarmAndPrompt(alarmPrefs);
    }
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    return { daysInMonth: lastDay.getDate(), startingDayOfWeek: firstDay.getDay() };
  };

  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);
  const monthName = currentDate.toLocaleDateString("ko-KR", { year: "numeric", month: "long" });

  const isCompleted = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return completedDays[dateStr]?.completed || false;
  };

  const todayStr = getTodayDateStr();
  const isTodayCompleted = completedDays[todayStr]?.completed || false;
  const totalCompleted = Object.values(completedDays).filter((d) => d.completed).length;
  const playback = resolvePlayback(todayContent);
  const rewardYouTubeUrl = resolveRewardYouTubeUrl(todayContent);

  return (
    <div className="flex-1 bg-black text-white flex flex-col min-h-screen">
      {/* Scrollable Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar">
        <Header title="맨즈알림" subtitle="MEN'S ALARM" />

        {/* Stats & Alarm */}
        <div className="mx-6 mt-4 border border-zinc-800 bg-zinc-950 p-5 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <AlarmClock className="w-5 h-5 text-white" />
              <p className="text-2xl font-bold" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>{formatAlarmTime(alarmPrefs)}</p>
            </div>
            <button onClick={handleToggle} className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors ${alarmPrefs.enabled ? "bg-white text-black" : "border border-zinc-700 text-zinc-400"}`}>
              {alarmPrefs.enabled ? "ON" : "OFF"}
            </button>
          </div>
          <input type="time" value={formatAlarmTime(alarmPrefs)} onChange={(e) => handleTimeChange(e.target.value)} className="w-full bg-black border border-zinc-800 px-4 py-3 rounded-xl text-white" />
          {isNativeAlarmAvailable() && alarmPrefs.enabled && (
            <button
              type="button"
              onClick={async () => {
                const exact = await getExactAlarmPermission();
                if (!exact.granted) {
                  setReliabilityIssue("exact_alarm");
                  return;
                }
                setReliabilityIssue("battery_optimization");
              }}
              className="mt-3 w-full text-left text-[11px] text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              알람이 안 울릴 때 · 배터리/권한 설정 확인 →
            </button>
          )}
        </div>

        <div className="px-6 py-4 flex items-center gap-3">
          <Flame className="w-6 h-6 text-white" />
          <div className="flex-1">
            <p className="text-xl font-bold">{totalCompleted}일 완료 기록</p>
            <p className="text-[10px] text-zinc-500 mt-0.5">
              게스트는 이 기기에만 저장 · 로그인 시 계정에 동기화
            </p>
          </div>
        </div>

        {/* Content Player */}
        <div className="mx-6 my-4 bg-zinc-950 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="flex items-center justify-between px-5 pt-5">
            <p className="text-[10px] text-zinc-600 tracking-widest uppercase">{selectedDateStr}</p>
            {rewardYouTubeUrl && <span className="flex items-center gap-1 text-[10px] text-zinc-500 tracking-widest font-bold"><Music2 className="w-3 h-3" />TAP FOR ANTHEM</span>}
          </div>
          <div className="flex items-center justify-center p-4">
            {contentLoading ? (
              <p className="text-zinc-600 text-sm animate-pulse uppercase tracking-widest py-16">Loading...</p>
            ) : todayContent && playback ? (
              <button onClick={() => { if (rewardYouTubeUrl) window.location.href = rewardYouTubeUrl; }} className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden">
                {playback.type === "video" ? <video ref={videoRef} className="w-full h-full object-contain" src={playback.url} autoPlay muted loop playsInline /> : <img className="w-full h-full object-contain" src={playback.url} alt="" />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-left">
                  <p className="text-2xl sm:text-3xl leading-tight" style={{ fontFamily: "'Black Han Sans', sans-serif" }}>{todayContent.phrase}</p>
                  {todayContent.sub_phrase && <p className="mt-1 text-sm text-zinc-400">{todayContent.sub_phrase}</p>}
                </div>
              </button>
            ) : <div className="p-8 bg-zinc-900/30 rounded-2xl text-zinc-700 text-xs font-bold uppercase tracking-widest">No Content Available</div>}
          </div>
        </div>

        {/* 맨즈알림 스폰서 광고 (콘텐츠 ↔ 달력) */}
        <SponsorAdSlot />

        {/* Calendar */}
        <div className="px-4 sm:px-6 py-6 overflow-x-hidden">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-2xl sm:text-3xl font-bold" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>{monthName}</h2>
            <Calendar className="w-5 h-5 text-zinc-600 shrink-0" />
          </div>

          {/* 요일 헤더 */}
          <div className="grid grid-cols-7 gap-1.5 mb-2 text-center">
            {["일", "월", "화", "수", "목", "금", "토"].map((d) => (
              <div key={d} className="text-zinc-600 text-[10px] font-bold tracking-wide py-1">
                {d}
              </div>
            ))}
          </div>

          {/* 날짜 그리드 */}
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {Array.from({ length: startingDayOfWeek }).map((_, i) => (
              <div key={`pad-${i}`} className="aspect-square" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const isToday = dateStr === todayStr;
              const isSelected = dateStr === selectedDateStr;
              const isFuture = dateStr > todayStr;
              const completed = isCompleted(day);

              return (
                <motion.button
                  type="button"
                  key={day}
                  disabled={isFuture}
                  onClick={() => !isFuture && setSelectedDateStr(dateStr)}
                  className={[
                    "aspect-square w-full min-w-0 flex items-center justify-center relative rounded-xl border-2 box-border transition-colors",
                    isFuture
                      ? "border-zinc-800 text-zinc-600 cursor-default"
                      : "cursor-pointer active:scale-95",
                    // 성공 날짜(오늘 포함): 흰 배경 + 황금 O — 선택 시 검정 테두리
                    completed
                      ? isSelected
                        ? "bg-white text-black font-black border-black"
                        : "bg-white text-black font-black border-white"
                      : "",
                    // 미완료 날짜
                    !completed && !isFuture && isSelected
                      ? "border-white bg-white/10 text-white"
                      : "",
                    !completed && !isFuture && !isSelected && isToday
                      ? "border-white/40 text-zinc-200"
                      : "",
                    !completed && !isFuture && !isSelected && !isToday
                      ? "border-zinc-800 text-zinc-400"
                      : "",
                  ].filter(Boolean).join(" ")}
                >
                  <span className="relative z-[1] text-xs leading-none tabular-nums">{day}</span>

                  {/* 성공 날짜(오늘 포함): 황금색 O */}
                  {completed && (
                    <span
                      className="absolute inset-[3px] flex items-center justify-center pointer-events-none font-black leading-none"
                      style={{ color: "#D4AF37", fontSize: "1.75rem", opacity: 0.95 }}
                      aria-hidden
                    >
                      O
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* 오늘의 미션 버튼 (달력 바로 밑에 위치하며 스크롤됨) */}
        <div className="px-6 py-6 flex items-center justify-center">
          <button
            onClick={() => navigate("/mission")}
            disabled={!todayContent}
            className={`w-full py-5 rounded-2xl text-xl font-bold flex items-center justify-center gap-3 text-center shadow-2xl transition-all active:scale-95 ${!todayContent ? "bg-zinc-900 text-zinc-700 border border-zinc-800" : isTodayCompleted ? "bg-zinc-900 text-zinc-400 border border-zinc-800" : "bg-white text-black shadow-[0_0_30px_rgba(255,255,255,0.1)]"}`}
            style={{ fontFamily: "'Bebas Neue', sans-serif" }}
          >
            <PlayCircle className="w-6 h-6 shrink-0" />
            <span className="text-center">
              {isTodayCompleted ? "오늘의 미션 다시 하기" : "오늘의 미션 시작"}
            </span>
          </button>
        </div>

        {/* 하단 메뉴 + 광고 바 높이만큼 여백 */}
        <div style={{ height: BOTTOM_CHROME_HEIGHT }} aria-hidden />
      </div>

      {reliabilityIssue && (
        <AlarmReliabilityModal
          issue={reliabilityIssue}
          onConfirm={() => { void handleReliabilityConfirm(); }}
          onDismiss={() => setReliabilityIssue(null)}
        />
      )}
    </div>
  );
}
