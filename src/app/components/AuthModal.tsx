import { useState } from "react";
import { X, Lock, Mail, User, ShieldCheck, Sparkles } from "lucide-react";
import { loginUser, signupUser, type UserProfile } from "@/lib/userAuth";

type AuthModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (profile: UserProfile) => void;
  initialMode?: "login" | "signup";
};

const JOB_TAG_OPTIONS = [
  "🏢 갓생 직장인",
  "🏋️ 헬스/운동",
  "⚡ 아침 루틴",
  "💼 자기계발",
  "🔥 자유 라운지",
];

export function AuthModal({ isOpen, onClose, onSuccess, initialMode = "login" }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [jobTag, setJobTag] = useState(JOB_TAG_OPTIONS[0]);
  const [errorMsg, setErrorMsg] = useState("");
  const [busy, setBusy] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg("이메일과 비밀번호를 모두 입력해 주세요.");
      return;
    }

    if (mode === "signup" && !nickname.trim()) {
      setErrorMsg("닉네임을 입력해 주세요.");
      return;
    }

    setBusy(true);
    setErrorMsg("");

    try {
      let profile: UserProfile;
      if (mode === "login") {
        profile = await loginUser(email.trim(), password.trim());
      } else {
        profile = await signupUser(email.trim(), password.trim(), nickname.trim(), jobTag);
      }
      onSuccess(profile);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "인증에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-sm bg-zinc-950 border border-zinc-800 rounded-3xl p-6 shadow-2xl relative text-white">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-zinc-400 hover:text-white p-1"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6 text-center">
          <div className="w-12 h-12 bg-white/10 border border-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-xl font-bold tracking-tight">
            {mode === "login" ? "맨즈클럽 로그인" : "맨즈클럽 회원가입"}
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            {mode === "login"
              ? "미션 성공 기록을 다른 기기에서도 이어가려면 로그인하세요"
              : "가입하면 미션 성공 기록이 계정에 저장됩니다 (게스트는 이 기기에만)"}
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-zinc-900 rounded-xl mb-5 border border-zinc-800">
          <button
            type="button"
            onClick={() => { setMode("login"); setErrorMsg(""); }}
            className={`py-2 text-xs font-bold rounded-lg transition-all ${
              mode === "login" ? "bg-white text-black shadow-md" : "text-zinc-400 hover:text-white"
            }`}
          >
            로그인
          </button>
          <button
            type="button"
            onClick={() => { setMode("signup"); setErrorMsg(""); }}
            className={`py-2 text-xs font-bold rounded-lg transition-all ${
              mode === "signup" ? "bg-white text-black shadow-md" : "text-zinc-400 hover:text-white"
            }`}
          >
            회원가입
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-[10px] text-zinc-400 mb-1 uppercase font-bold">EMAIL</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-3.5" />
              <input
                type="email"
                required
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-3 py-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-zinc-400 mb-1 uppercase font-bold">PASSWORD</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-3.5" />
              <input
                type="password"
                required
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-3 py-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {mode === "signup" && (
            <>
              <div>
                <label className="block text-[10px] text-zinc-400 mb-1 uppercase font-bold">NICKNAME</label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-500 absolute left-3 top-3.5" />
                  <input
                    type="text"
                    required
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-3 py-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                    placeholder="익명 닉네임 (예: 06시30분출근러)"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-zinc-400 mb-1 uppercase font-bold">주요 관심 직군 / 주제</label>
                <select
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-zinc-500"
                  value={jobTag}
                  onChange={(e) => setJobTag(e.target.value)}
                >
                  {JOB_TAG_OPTIONS.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {errorMsg && (
            <div className="p-2.5 bg-red-950/60 border border-red-800/50 rounded-xl text-xs text-red-300 text-center">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-4 bg-white text-black font-bold text-sm rounded-xl hover:bg-zinc-200 disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-2"
          >
            <Sparkles className="w-4 h-4 text-black" />
            {busy ? "처리 중..." : mode === "login" ? "로그인하기" : "가입 완료 및 시작"}
          </button>
        </form>
      </div>
    </div>
  );
}
