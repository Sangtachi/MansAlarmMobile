import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { Home, Zap } from "lucide-react";

const ANTHEMS = [
  {
    title: "Eye of the Tiger - Survivor",
    videoId: "btPJPFnesV4",
  },
  {
    title: "Lose Yourself - Eminem",
    videoId: "_Yhyp-_hX2s",
  },
  {
    title: "Remember the Name - Fort Minor",
    videoId: "VDvr08sCPOc",
  },
  {
    title: "Till I Collapse - Eminem",
    videoId: "ytQ5CYE1VZw",
  },
  {
    title: "Thunderstruck - AC/DC",
    videoId: "v2AC41dglnM",
  },
  {
    title: "Stronger - Kanye West",
    videoId: "PsO6ZnUZI0g",
  },
];

export function Reward() {
  const navigate = useNavigate();
  const [anthem, setAnthem] = useState(ANTHEMS[0]);
  const [quote, setQuote] = useState("");
  const [confetti, setConfetti] = useState(true);

  useEffect(() => {
    const randomAnthem = ANTHEMS[Math.floor(Math.random() * ANTHEMS.length)];
    setAnthem(randomAnthem);

    const storedQuote = localStorage.getItem("mensalarm_today_quote");
    if (storedQuote) {
      setQuote(storedQuote);
    }

    // Confetti effect
    setTimeout(() => setConfetti(false), 3000);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col relative overflow-hidden">
      {/* Animated background lines */}
      {confetti && (
        <>
          {Array.from({ length: 20 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute bg-white opacity-10"
              initial={{ 
                x: Math.random() * window.innerWidth,
                y: -100,
                rotate: Math.random() * 360,
              }}
              animate={{ 
                y: window.innerHeight + 100,
              }}
              transition={{ 
                duration: 2 + Math.random() * 2,
                ease: "linear"
              }}
              style={{
                width: Math.random() * 4 + 1 + "px",
                height: Math.random() * 100 + 50 + "px",
              }}
            />
          ))}
        </>
      )}

      {/* Content */}
      <div className="relative z-10 flex-1 flex flex-col">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 border-b border-zinc-800 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <Zap className="w-6 h-6 text-white" />
            <div>
              <h2 
                className="text-2xl"
                style={{ fontFamily: "'Bebas Neue', sans-serif" }}
              >
                미션 완료
              </h2>
              <p className="text-xs text-zinc-600">MISSION ACCOMPLISHED</p>
            </div>
          </div>
          <button
            onClick={() => navigate("/")}
            className="text-zinc-600 hover:text-white transition-colors"
          >
            <Home className="w-5 h-5" />
          </button>
        </motion.div>

        {/* YouTube Player */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="mx-6 mt-6 mb-4"
        >
          <p className="text-xs text-zinc-600 mb-3 tracking-widest">TODAY'S ANTHEM</p>
          <div className="aspect-video bg-zinc-900 rounded-lg overflow-hidden border border-zinc-800">
            <iframe
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${anthem.videoId}?autoplay=1`}
              title={anthem.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
          <motion.h3
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-4 text-xl"
            style={{ fontFamily: "'Bebas Neue', sans-serif" }}
          >
            {anthem.title}
          </motion.h3>
        </motion.div>

        {/* Quote recap */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mx-6 mb-6 bg-zinc-950 border border-zinc-800 p-6 rounded-lg"
        >
          <p className="text-xs text-zinc-600 mb-3">오늘 당신이 증명한 것</p>
          <p 
            className="text-2xl sm:text-3xl leading-tight"
            style={{ fontFamily: "'Black Han Sans', sans-serif" }}
          >
            {quote}
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mx-6 mb-6 grid grid-cols-3 gap-4"
        >
          {[
            { label: "완료", value: "100%" },
            { label: "상태", value: "전설" },
            { label: "등급", value: "S+" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + i * 0.1 }}
              className="bg-zinc-950 border border-zinc-800 p-4 text-center"
            >
              <p 
                className="text-2xl mb-1"
                style={{ fontFamily: "'Bebas Neue', sans-serif" }}
              >
                {stat.value}
              </p>
              <p className="text-xs text-zinc-600">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Bottom CTA */}
      <div className="p-6 border-t border-zinc-800">
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate("/")}
          className="w-full py-6 bg-white text-black text-xl font-bold hover:bg-zinc-200 transition-colors"
          style={{ fontFamily: "'Bebas Neue', sans-serif" }}
        >
          홈으로 돌아가기
        </motion.button>
      </div>
    </div>
  );
}
