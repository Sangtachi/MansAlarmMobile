import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { ThumbsUp, Plus, X, Lock, CheckCircle2, AlertCircle, ShieldAlert, Sparkles, MessageSquare } from "lucide-react";
import { Header } from "../components/Header";
import { AuthModal } from "../components/AuthModal";
import { BOTTOM_CHROME_HEIGHT } from "../components/BottomNav";
import {
  fetchCommunityPosts,
  createCommunityPost,
  type CommunityPost,
} from "@/lib/supabase";
import {
  getStoredProfile,
  getLikedPostIds,
  toggleLikedPost,
  type UserProfile,
} from "@/lib/userAuth";
import { loadCompletedDaysForCurrentUser } from "@/lib/missionCompletions";

const TOPIC_TAGS = [
  "🏢 갓생 직장인",
  "🏋️ 헬스/운동",
  "⚡ 아침 루틴",
  "💼 자기계발",
  "🔥 자유 수다",
];

export function Club() {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [activeTab, setActiveTab] = useState<"proof" | "talk">("proof");
  const [loading, setLoading] = useState(true);
  const [likedIds, setLikedIds] = useState<string[]>([]);

  // Post creation modal state
  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [selectedTag, setSelectedTag] = useState(TOPIC_TAGS[0]);
  const [isProofPost, setIsProofPost] = useState(true);

  // Auth gate modal & alarm proof gate alert state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [proofGateAlertOpen, setProofGateAlertOpen] = useState(false);
  const [isTodayCompleted, setIsTodayCompleted] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const checkTodayAlarmCompleted = async () => {
    try {
      const map = await loadCompletedDaysForCurrentUser();
      const todayStr = new Date().toISOString().slice(0, 10);
      setIsTodayCompleted(Boolean(map[todayStr]?.completed));
    } catch {
      setIsTodayCompleted(false);
    }
  };

  const loadData = async () => {
    setLoading(true);
    const data = await fetchCommunityPosts();
    setPosts(data);
    setLikedIds(getLikedPostIds());
    setUserProfile(getStoredProfile());
    await checkTodayAlarmCompleted();
    setLoading(false);
  };

  useEffect(() => {
    void loadData();
  }, []);

  // Handle Write Click (Auth Gate & Alarm Proof Gate)
  const handleOpenWrite = () => {
    const profile = getStoredProfile();
    if (!profile) {
      setAuthModalOpen(true);
      return;
    }

    if (activeTab === "proof" && !isTodayCompleted) {
      setProofGateAlertOpen(true);
      return;
    }

    setIsProofPost(activeTab === "proof");
    setIsWriteModalOpen(true);
  };

  // Toggle Like (+1 / -1)
  const handleToggleLike = (postId: string) => {
    const { isLiked } = toggleLikedPost(postId);
    setLikedIds(getLikedPostIds());

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const delta = isLiked ? 1 : -1;
          return { ...p, likes_count: Math.max(0, p.likes_count + delta) };
        }
        return p;
      })
    );
  };

  // Create Post
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const profile = getStoredProfile();
    const authorName = profile ? `${selectedTag.split(" ")[0]} ${profile.nickname}` : "익명 전사";

    await createCommunityPost({
      title: newTitle.trim(),
      content: newContent.trim(),
      author_name: authorName,
      is_proof: isProofPost,
    });

    setNewTitle("");
    setNewContent("");
    setIsWriteModalOpen(false);
    await loadData();
  };

  const filteredPosts = posts.filter((p) =>
    activeTab === "proof" ? p.is_proof : !p.is_proof
  );

  return (
    <div className="min-h-screen bg-black text-white flex flex-col" style={{ paddingBottom: BOTTOM_CHROME_HEIGHT + 24 }}>
      {/* Universal Header with Top-Right Hamburger Menu */}
      <Header title="맨즈 클럽" subtitle="REAL MEN'S COMMUNITY & PROOF FEED" />

      {/* Tabs Selector */}
      <div className="p-6 border-b border-zinc-800 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-1 bg-zinc-950 border border-zinc-800 rounded-2xl flex-1">
          <button
            onClick={() => setActiveTab("proof")}
            className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "proof"
                ? "bg-white text-black shadow-lg"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <CheckCircle2 className={`w-3.5 h-3.5 ${activeTab === "proof" ? "text-emerald-600" : "text-zinc-500"}`} />
            알람 성공 인증
          </button>
          <button
            onClick={() => setActiveTab("talk")}
            className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "talk"
                ? "bg-white text-black shadow-lg"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <MessageSquare className={`w-3.5 h-3.5 ${activeTab === "talk" ? "text-orange-500" : "text-zinc-500"}`} />
            남자들의 익명 톡
          </button>
        </div>

        {/* Floating Write Button */}
        <button
          onClick={handleOpenWrite}
          className="py-3 px-4 bg-white text-black font-bold text-xs rounded-2xl hover:bg-zinc-200 transition-all flex items-center gap-1.5 shadow-lg active:scale-95 flex-shrink-0"
        >
          <Plus className="w-4 h-4 text-black" />
          글쓰기
        </button>
      </div>

      {/* Today Alarm Status Banner */}
      {activeTab === "proof" && (
        <div className={`mx-6 mt-4 p-4 rounded-2xl border flex items-center justify-between text-xs font-bold ${
          isTodayCompleted
            ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-300"
            : "bg-zinc-900/80 border-zinc-800 text-zinc-400"
        }`}>
          <div className="flex items-center gap-2">
            {isTodayCompleted ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            ) : (
              <Lock className="w-4 h-4 text-zinc-500 flex-shrink-0" />
            )}
            <span>
              {isTodayCompleted
                ? "오늘 아침 알람 미션 성공 증명됨! 인증글 작성이 가능합니다."
                : "오늘 미션을 해제해야 알람 성공 인증글을 올릴 수 있습니다."}
            </span>
          </div>
        </div>
      )}

      {/* Feed List (Blind Style Cards) */}
      <div className="flex-1 px-6 py-6 space-y-4">
        {loading ? (
          <div className="py-20 text-center text-zinc-600 text-xs">피드 불러오는 중...</div>
        ) : filteredPosts.length === 0 ? (
          <div className="py-20 text-center text-zinc-600 text-xs">
            {activeTab === "proof"
              ? "오늘의 첫 번째 알람 미션 성공 인증글을 남겨보세요!"
              : "익명 수다 피드에 첫 글을 작성해보세요!"}
          </div>
        ) : (
          filteredPosts.map((post) => {
            const isLiked = likedIds.includes(post.id);

            return (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-zinc-950 border border-zinc-800/80 hover:border-zinc-700 rounded-3xl p-5 shadow-lg transition-all space-y-3"
              >
                {/* Post Card Header (Blind Style) */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-zinc-900 border border-zinc-800 text-[10px] font-bold text-zinc-300 rounded-full">
                      {post.author_name}
                    </span>
                    {post.is_proof && (
                      <span className="px-2 py-0.5 text-[9px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-800/50 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        미션 증명됨
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-zinc-500">
                    {new Date(post.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {/* Content */}
                <div>
                  <h3 className="text-base font-bold text-white mb-1.5 leading-snug">{post.title}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed whitespace-pre-wrap">{post.content}</p>
                </div>

                {/* Actions Footer */}
                <div className="pt-3 border-t border-zinc-900 flex items-center justify-between text-xs text-zinc-500">
                  <button
                    onClick={() => handleToggleLike(post.id)}
                    className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl transition-all ${
                      isLiked
                        ? "bg-amber-950/80 border border-amber-500/50 text-amber-300 font-bold"
                        : "bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
                    }`}
                  >
                    <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? "fill-amber-300 text-amber-300" : ""}`} />
                    <span>리스펙트 {post.likes_count}</span>
                  </button>
                </div>
              </motion.article>
            );
          })
        )}
      </div>

      {/* Alarm Proof Gate Alert Modal */}
      {proofGateAlertOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-xs bg-zinc-950 border border-zinc-800 rounded-3xl p-6 shadow-2xl text-center space-y-4 text-white">
            <div className="w-12 h-12 bg-amber-950/80 border border-amber-500/40 rounded-2xl flex items-center justify-center mx-auto text-amber-400">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold">오늘 미션 해제 필요</h3>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                성공 인증 피드는 오늘 아침 알람 타자 미션을 성공적으로 완료해야 글을 올릴 수 있습니다!
              </p>
            </div>
            <button
              onClick={() => setProofGateAlertOpen(false)}
              className="w-full py-3 bg-white text-black font-bold text-xs rounded-xl hover:bg-zinc-200"
            >
              확인
            </button>
          </div>
        </div>
      )}

      {/* Write Post Modal (Blind Style) */}
      {isWriteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-sm bg-zinc-950 border border-zinc-800 rounded-3xl p-6 shadow-2xl relative text-white">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-4">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                {isProofPost ? "알람 미션 성공 인증하기" : "남자들의 익명 톡 쓰기"}
              </h3>
              <button onClick={() => setIsWriteModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4">
              <div>
                <label className="block text-[10px] text-zinc-400 mb-1 font-bold uppercase">주제 태그 선택</label>
                <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                  {TOPIC_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(tag)}
                      className={`px-3 py-1.5 text-xs rounded-full whitespace-nowrap transition-all flex-shrink-0 ${
                        selectedTag === tag
                          ? "bg-white text-black font-bold"
                          : "bg-zinc-900 text-zinc-400 border border-zinc-800"
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-zinc-400 mb-1 font-bold uppercase">제목</label>
                <input
                  type="text"
                  required
                  placeholder="예: 오늘 06:30 알람 1초만에 상쾌하게 깨부쉈습니다!"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] text-zinc-400 mb-1 font-bold uppercase">내용</label>
                <textarea
                  required
                  rows={4}
                  placeholder="타자 미션 풀고 바로 운동 다녀왔습니다. 오늘 하루도 다들 승리합시다 👊"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 resize-none"
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                />
              </div>

              <div className="p-3 bg-zinc-900/60 border border-zinc-800 rounded-xl flex items-center gap-2 text-[11px] text-zinc-400">
                <ShieldAlert className="w-4 h-4 text-zinc-500 flex-shrink-0" />
                <span>블라인드 익명성이 보호되는 보안 피드입니다.</span>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-white text-black font-bold text-sm rounded-xl hover:bg-zinc-200 transition-all"
              >
                게시글 등록하기
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Auth Modal Trigger */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(updated) => {
          setUserProfile(updated);
          setAuthModalOpen(false);
        }}
      />
    </div>
  );
}
