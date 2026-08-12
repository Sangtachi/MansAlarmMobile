import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { Home, Zap, ShoppingBag, MessageSquare, Youtube } from "lucide-react";
import { getTodayContent, resolveRewardYouTubeUrl, extractYouTubeVideoId, type TodayContent } from "@/lib/supabase";
import { ADMOB_HEIGHT, hideAllBanners, showCommonBottomBanner } from "@/lib/admob";
import { completeMissionNative } from "@/lib/nativeAlarm";
import { recordMissionSuccess } from "@/lib/missionCompletions";

export function Reward() {
  const navigate = useNavigate();
  const [content, setContent] = useState<TodayContent | null>(null);
  const [rewardUrl, setRewardUrl] = useState<string | null>(null);
  const [videoId, setVideoId] = useState<string | null>(null);
  const [quote, setQuote] = useState("");
  const [confetti, setConfetti] = useState(true);

  useEffect(() => {
    (async () => {
      const today = await getTodayContent();
      setContent(today);
      if (today?.phrase) {
        setQuote(today.phrase);
      }

      const url = resolveRewardYouTubeUrl(today);
      setRewardUrl(url);
      if (url) {
        setVideoId(extractYouTubeVideoId(url));
      }

      await completeMissionNative();
      if (today?.phrase) {
        await recordMissionSuccess(today.phrase);
      }
    })();

    void showCommonBottomBanner();

    const timer = setTimeout(() => setConfetti(false), 4000);
    return () => {
      clearTimeout(timer);
      void hideAllBanners();
    };
  }, []);

  const openYouTube = () => { if (rewardUrl) window.location.href = rewardUrl; };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col relative overflow-hidden" style={{ paddingBottom: `${ADMOB_HEIGHT + 70}px` }}>
      {confetti && (
        <div className="absolute inset-0 pointer-events-none z-50">
          {Array.from({ length: 25 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute bg-yellow-500/30"
              initial={{ y: -100, x: `${Math.random() * 100}%` }}
              animate={{ y: 2000 }}
              transition={{ duration: 3 + Math.random() * 2, ease: "linear" }}
              style={{ width: '1px', height: '120px' }}
            />
          ))}
        </div>
      )}

      {/* Header */}
      <div className="p-6 border-b border-zinc-900 flex items-center justify-between z-10 bg-black/50 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <Zap className="w-6 h-6 text-yellow-500" />
          <h2 className="text-2xl font-bold tracking-tight" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>MISSION ACCOMPLISHED</h2>
        </div>
        <button onClick={() => navigate("/")} className="text-zinc-600 hover:text-white p-2 transition-colors"><Home className="w-5 h-5" /></button>
      </div>

      {/* Main Content: Large Video & Success Phrase */}
      <div className="flex-1 flex flex-col pt-8 px-4 overflow-y-auto no-scrollbar">
        <div className="text-center mb-8">
          <p className="text-[10px] text-zinc-500 tracking-[0.4em] uppercase font-bold mb-2">You have proved yourself</p>
          <h1 className="text-4xl px-4" style={{ fontFamily: "'Black Han Sans', sans-serif" }}>{quote || "성공 완료"}</h1>
        </div>

        {/* Video Card - maximized height */}
        <div
          onClick={openYouTube}
          className="flex-1 min-h-[400px] relative rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl bg-zinc-950 cursor-pointer group mb-4"
        >
          {videoId ? (
            <iframe
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&modestbranding=1&rel=0&enablejsapi=1`}
              frameBorder="0"
              allow="autoplay; encrypted-media"
              allowFullScreen
              className="pointer-events-none absolute inset-0 w-full h-full object-cover"
            />
          ) : rewardUrl ? (
            <video
              src={rewardUrl}
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-zinc-800">
              <Zap className="w-16 h-16 opacity-20" />
              <p className="text-[10px] tracking-[0.2em] font-bold">PREPARING ANTHEM...</p>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent opacity-70 group-hover:opacity-40 transition-opacity" />

          <div className="absolute inset-x-0 bottom-0 p-8">
            <h3 className="text-2xl font-bold uppercase tracking-tight" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
              {content?.reward_title || "Today's Victory Anthem"}
            </h3>
            <div className="flex items-center gap-2 mt-2 opacity-50">
              <Youtube className="w-3 h-3 text-red-500" />
              <p className="text-[10px] tracking-widest font-bold">TAP TO OPEN IN YOUTUBE</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Stack */}
      <div className="p-6 space-y-3 z-10 bg-black/90 backdrop-blur-xl border-t border-zinc-900 shadow-[0_-20px_40px_rgba(0,0,0,0.8)]">
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => navigate("/store")} className="py-4 px-4 bg-zinc-900/50 border border-zinc-800 text-zinc-300 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 active:scale-95 transition-all">
            <ShoppingBag className="w-4 h-4 text-purple-500" /> 맨즈 스토어
          </button>
          <button onClick={() => navigate("/club")} className="py-4 px-4 bg-zinc-900/50 border border-zinc-800 text-zinc-300 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 active:scale-95 transition-all">
            <MessageSquare className="w-4 h-4 text-emerald-500" /> 성공 인증
          </button>
        </div>
        <button
          onClick={() => navigate("/")}
          className="w-full py-5 bg-white text-black text-xl font-bold rounded-2xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
          style={{ fontFamily: "'Bebas Neue', sans-serif" }}
        >
          <Home className="w-5 h-5" /> HOME
        </button>
      </div>
    </div>
  );
}
