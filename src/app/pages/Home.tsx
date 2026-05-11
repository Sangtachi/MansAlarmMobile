import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { Calendar, Flame, X } from "lucide-react";

interface CompletedDays {
  [date: string]: {
    quote: string;
    completed: boolean;
  };
}

export function Home() {
  const navigate = useNavigate();
  const [completedDays, setCompletedDays] = useState<CompletedDays>({});
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const stored = localStorage.getItem("mensalarm_completed");
    if (stored) {
      setCompletedDays(JSON.parse(stored));
    }
  }, []);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek };
  };

  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);
  const monthName = currentDate.toLocaleDateString("ko-KR", { 
    year: "numeric", 
    month: "long" 
  });

  const isCompleted = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return completedDays[dateStr]?.completed || false;
  };

  const todayStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;
  const isTodayCompleted = completedDays[todayStr]?.completed || false;
  const todayQuote = completedDays[todayStr]?.quote || null;

  const totalCompleted = Object.values(completedDays).filter(d => d.completed).length;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 border-b border-zinc-800"
      >
        <h1 
          className="text-5xl tracking-tighter mb-2"
          style={{ fontFamily: "'Black Han Sans', sans-serif" }}
        >
          맨즈알림
        </h1>
        <p className="text-zinc-500 text-sm">MEN'S ALARM</p>
      </motion.div>

      {/* Stats */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="px-6 py-4 border-b border-zinc-800"
      >
        <div className="flex items-center gap-3">
          <Flame className="w-6 h-6 text-white" />
          <div>
            <p className="text-2xl font-bold">{totalCompleted}일</p>
            <p className="text-zinc-500 text-xs">연속 성취</p>
          </div>
        </div>
      </motion.div>

      {/* Today's Widget Preview */}
      {todayQuote && isTodayCompleted && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="mx-6 my-4 bg-zinc-950 border border-zinc-800 p-6 rounded-lg"
        >
          <p className="text-xs text-zinc-600 mb-3">오늘의 위젯</p>
          <p 
            className="text-2xl leading-tight"
            style={{ fontFamily: "'Bebas Neue', sans-serif" }}
          >
            {todayQuote}
          </p>
        </motion.div>
      )}

      {/* Calendar */}
      <div className="flex-1 px-6 py-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 
              className="text-3xl"
              style={{ fontFamily: "'Bebas Neue', sans-serif" }}
            >
              {monthName}
            </h2>
            <Calendar className="w-5 h-5 text-zinc-600" />
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-2 mb-2">
            {["일", "월", "화", "수", "목", "금", "토"].map((day) => (
              <div key={day} className="text-center text-zinc-600 text-xs py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: startingDayOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const completed = isCompleted(day);
              const isToday = day === new Date().getDate() && 
                currentDate.getMonth() === new Date().getMonth() &&
                currentDate.getFullYear() === new Date().getFullYear();

              return (
                <motion.div
                  key={day}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + (i * 0.01) }}
                  className={`
                    aspect-square flex items-center justify-center relative
                    border ${isToday ? 'border-white' : 'border-zinc-800'}
                    ${completed ? 'bg-white text-black' : 'bg-black text-zinc-600'}
                    transition-all
                  `}
                >
                  <span className="text-sm font-bold">{day}</span>
                  {completed && (
                    <X className="absolute w-8 h-8 text-black opacity-20" strokeWidth={4} />
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Start Mission Button */}
      <div className="p-6 border-t border-zinc-800">
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate("/mission")}
          disabled={isTodayCompleted}
          className={`
            w-full py-6 text-xl font-bold
            ${isTodayCompleted 
              ? 'bg-zinc-900 text-zinc-700 cursor-not-allowed' 
              : 'bg-white text-black hover:bg-zinc-200'
            }
            transition-colors
          `}
          style={{ fontFamily: "'Bebas Neue', sans-serif" }}
        >
          {isTodayCompleted ? "오늘의 미션 완료" : "오늘의 미션 시작"}
        </motion.button>
      </div>
    </div>
  );
}
