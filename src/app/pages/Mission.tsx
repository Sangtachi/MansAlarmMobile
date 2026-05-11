import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";

const QUOTES = [
  "고통은 일시적이지만 포기는 영원하다",
  "강한 자가 살아남는 것이 아니라 살아남는 자가 강한 것이다",
  "네가 지금 포기하면 평생 후회할 것이다",
  "약한 개는 짖고 강한 개는 물어뜯는다",
  "오늘 흘린 땀은 내일의 왕관이 된다",
  "한계는 네 머리속에만 존재한다",
  "고통 없이는 얻는 것도 없다",
  "남자는 행동으로 말한다",
  "변명은 약자의 무기다",
  "넘어지는 것은 부끄러운 일이 아니다 일어나지 않는 것이 부끄러운 일이다"
];

export function Mission() {
  const navigate = useNavigate();
  const [quote, setQuote] = useState("");
  const [input, setInput] = useState("");
  const [shake, setShake] = useState(false);

  useEffect(() => {
    const randomQuote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    setQuote(randomQuote);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInput(value);

    // Check if completed
    if (value === quote) {
      // Save to localStorage
      const today = new Date();
      const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      
      const stored = localStorage.getItem("mensalarm_completed");
      const completedDays = stored ? JSON.parse(stored) : {};
      completedDays[dateStr] = {
        quote,
        completed: true,
      };
      localStorage.setItem("mensalarm_completed", JSON.stringify(completedDays));
      localStorage.setItem("mensalarm_today_quote", quote);

      // Navigate to reward
      setTimeout(() => {
        navigate("/reward");
      }, 500);
    } else if (value.length > quote.length) {
      // Wrong input - shake
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  const progress = quote ? (input.length / quote.length) * 100 : 0;
  const isCorrectSoFar = quote.startsWith(input);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col relative overflow-hidden">
      {/* Back button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={() => navigate("/")}
        className="absolute top-6 left-6 z-10 text-zinc-600 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-6 h-6" />
      </motion.button>

      {/* Progress bar */}
      <motion.div 
        className="absolute top-0 left-0 h-1 bg-white"
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 0.2 }}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ 
            opacity: 1, 
            scale: shake ? [1, 1.02, 0.98, 1.02, 0.98, 1] : 1,
            x: shake ? [-10, 10, -10, 10, 0] : 0
          }}
          transition={{ duration: shake ? 0.5 : 0.5 }}
          className="w-full max-w-2xl"
        >
          <p className="text-xs text-zinc-600 mb-4 text-center tracking-widest">
            TODAY'S MISSION
          </p>
          
          {/* Quote display */}
          <h1 
            className="text-4xl sm:text-5xl md:text-6xl text-center leading-tight mb-12"
            style={{ fontFamily: "'Black Han Sans', sans-serif" }}
          >
            {quote.split("").map((char, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className={i < input.length 
                  ? (isCorrectSoFar ? "text-white" : "text-red-500")
                  : "text-zinc-800"
                }
              >
                {char}
              </motion.span>
            ))}
          </h1>

          {/* Input section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <p className="text-xs text-zinc-600 mb-3 text-center tracking-widest">
              TYPE TO PROVE YOURSELF
            </p>
            <input
              type="text"
              value={input}
              onChange={handleInputChange}
              autoFocus
              className={`
                w-full bg-transparent border-b-2 
                ${!isCorrectSoFar && input.length > 0 ? 'border-red-500' : 'border-white'}
                text-white text-xl sm:text-2xl text-center py-4 px-2
                focus:outline-none focus:border-white
                transition-colors
              `}
              style={{ fontFamily: "'Bebas Neue', sans-serif" }}
              placeholder="여기에 타이핑하세요..."
            />
            
            {/* Character count */}
            <div className="mt-4 text-center">
              <span className={`
                text-sm
                ${isCorrectSoFar ? 'text-white' : 'text-red-500'}
              `}>
                {input.length}
              </span>
              <span className="text-zinc-700 text-sm"> / {quote.length}</span>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="p-6 text-center"
      >
        <p className="text-xs text-zinc-700">
          명언을 정확히 타이핑하면 오늘의 앤썸이 재생됩니다
        </p>
      </motion.div>
    </div>
  );
}
