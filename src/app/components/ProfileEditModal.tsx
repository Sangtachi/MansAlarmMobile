import { useState, useEffect } from "react";
import { X, User, Mail, Sparkles, LogOut, Check } from "lucide-react";
import { type UserProfile, logoutUser, updateUserProfile } from "@/lib/userAuth";

type ProfileEditModalProps = {
  isOpen: boolean;
  profile: UserProfile | null;
  onClose: () => void;
  onUpdate: (updated: UserProfile) => void;
  onLogout: () => void;
};

const JOB_TAG_OPTIONS = [
  "🏢 갓생 직장인",
  "🏋️ 헬스/운동",
  "⚡ 아침 루틴",
  "💼 자기계발",
  "🔥 자유 라운지",
];

export function ProfileEditModal({
  isOpen,
  profile,
  onClose,
  onUpdate,
  onLogout,
}: ProfileEditModalProps) {
  const [nickname, setNickname] = useState("");
  const [jobTag, setJobTag] = useState(JOB_TAG_OPTIONS[0]);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (profile) {
      setNickname(profile.nickname || "");
      setJobTag(profile.jobTag || JOB_TAG_OPTIONS[0]);
    }
  }, [profile]);

  if (!isOpen || !profile) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg("");
    try {
      const updated = await updateUserProfile({
        nickname: nickname.trim() || profile.nickname,
        jobTag,
      });
      onUpdate(updated);
      setSavedSuccess(true);
      setTimeout(() => {
        setSavedSuccess(false);
        onClose();
      }, 1000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "저장에 실패했습니다.");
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
          <div className="w-14 h-14 bg-gradient-to-tr from-zinc-800 to-zinc-700 border border-zinc-600 rounded-2xl flex items-center justify-center mx-auto mb-3 text-xl font-bold shadow-lg">
            {profile.nickname.slice(0, 1)}
          </div>
          <h3 className="text-xl font-bold tracking-tight">개인정보 수정</h3>
          <p className="text-xs text-zinc-400 mt-1">{profile.email}</p>
        </div>

        {savedSuccess && (
          <div className="p-3 bg-emerald-950/80 border border-emerald-500/50 rounded-xl text-emerald-300 text-xs font-bold flex items-center justify-center gap-2 mb-4">
            <Check className="w-4 h-4 text-emerald-400" />
            회원정보가 수정되었습니다!
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-[10px] text-zinc-400 mb-1 uppercase font-bold">닉네임</label>
            <div className="relative">
              <User className="w-4 h-4 text-zinc-500 absolute left-3 top-3.5" />
              <input
                type="text"
                required
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-3 py-3 text-xs text-white focus:outline-none focus:border-zinc-500"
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
            {busy ? "저장 중..." : "수정 내용 저장"}
          </button>
        </form>

        <div className="border-t border-zinc-900 mt-6 pt-4">
          <button
            type="button"
            onClick={() => {
              logoutUser();
              onLogout();
              onClose();
            }}
            className="w-full py-3 bg-red-950/40 border border-red-900/50 text-red-400 hover:bg-red-950 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all"
          >
            <LogOut className="w-4 h-4 text-red-400" />
            로그아웃
          </button>
        </div>
      </div>
    </div>
  );
}
