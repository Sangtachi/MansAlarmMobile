import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { getTodayContent, resolvePlayback, type PlaybackSource, type TodayContent } from "@/lib/supabase";
import { ADMOB_HEIGHT, hideAllBanners, showCommonBottomBanner } from "@/lib/admob";
import { completeMissionNative, isMissionCompletedTodayNative } from "@/lib/nativeAlarm";
import { recordMissionSuccess } from "@/lib/missionCompletions";

export function Mission() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fromAlarm = searchParams.get("from") === "alarm" || searchParams.get("from") === "app_launch";

  const [content, setContent] = useState<TodayContent | null>(null);
  const [quote, setQuote] = useState("");
  const [playback, setPlayback] = useState<PlaybackSource | null>(null);
  const [input, setInput] = useState("");
  const [shake, setShake] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isCompletedToday, setIsCompletedToday] = useState(false);

  useEffect(() => {
    (async () => {
      const completed = await isMissionCompletedTodayNative();
      setIsCompletedToday(completed);
      const today = await getTodayContent();
      if (today?.phrase) {
        setContent(today);
        setQuote(today.phrase);
        setPlayback(resolvePlayback(today));
      }
      setLoading(false);
    })();
    void showCommonBottomBanner();
    return () => { void hideAllBanners(); };
  }, []);

  const normalize = (str: string) => str.replace(/\s+/g, "");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!quote) return;
    const value = e.target.value;
    const normValue = normalize(value);
    const normQuote = normalize(quote);

    if (normValue.length > 0 && !normQuote.startsWith(normValue)) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }

    setInput(value);

    if (normValue === normQuote) {
      void (async () => {
        await completeMissionNative();
        await recordMissionSuccess(quote);
        setIsCompletedToday(true);
        setTimeout(() => navigate("/reward"), 500);
      })();
    }
  };

  const normInput = normalize(input);
  const normQuote = normalize(quote);
  const progress = normQuote ? (normInput.length / normQuote.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col relative overflow-hidden">
      {playback?.type === "video" && (
        <video className="absolute inset-0 h-full w-full object-cover opacity-40" src={playback.url} autoPlay muted loop playsInline />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black" />

      {(isCompletedToday || !fromAlarm) && (
        <motion.button onClick={() => navigate("/")} className="absolute top-6 left-6 z-50 text-white/40"><ArrowLeft className="w-6 h-6" /></motion.button>
      )}

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6">
        {loading ? (
          <p className="text-zinc-600 tracking-widest animate-pulse">LOADING...</p>
        ) : (
          <div className="w-full max-w-2xl flex flex-col items-center">
            {/* 정답 문구 표시 영역 */}
            <div className="flex flex-wrap justify-center gap-x-2 gap-y-4 mb-20">
              {quote.split("").map((char, i) => {
                const charNormUntilNow = normalize(quote.slice(0, i + 1));
                const isSpace = char === " ";
                const isReached = normInput.length >= charNormUntilNow.length && !isSpace;
                const isCorrect = isReached && normQuote.startsWith(normInput.slice(0, charNormUntilNow.length));

                return (
                  <motion.span
                    key={i}
                    initial={false}
                    animate={{
                      // 쳐야 할 글자를 하얀색(opacity 0.6)으로 잘 보이게 설정
                      color: isSpace ? "transparent" : isCorrect ? "#FFD700" : (isReached ? "#EF4444" : "rgba(255,255,255,0.6)"),
                      scale: isCorrect ? [1, 1.2, 1] : 1,
                      textShadow: isCorrect ? "0 0 15px rgba(255,215,0,0.5)" : "none"
                    }}
                    className="text-4xl sm:text-5xl font-bold"
                    style={{ fontFamily: "'Black Han Sans', sans-serif" }}
                  >
                    {isSpace ? "\u00A0" : char}
                  </motion.span>
                );
              })}
            </div>

            {/* 입력창 */}
            <motion.div
              animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
              className="w-full max-w-xs"
            >
              <input
                type="text"
                value={input}
                onChange={handleInputChange}
                autoFocus
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck="false"
                className="w-full bg-transparent border-b-2 border-white/20 text-white text-3xl text-center py-4 focus:outline-none focus:border-yellow-500 transition-colors"
                style={{ fontFamily: "'Bebas Neue', sans-serif" }}
                placeholder="TYPE TO PROVE"
              />
              <div className="mt-4 flex justify-between items-center px-2 opacity-30 text-[10px] tracking-widest font-bold">
                <span>{normInput.length} CHARS</span>
                <span>{normQuote.length} TOTAL</span>
              </div>
            </motion.div>
          </div>
        )}
      </div>
      <div className="absolute top-0 left-0 w-full h-1 bg-yellow-500/20"><motion.div className="h-full bg-yellow-500 shadow-[0_0_10px_#FFD700]" style={{ width: `${progress}%` }} /></div>
    </div>
  );
}
