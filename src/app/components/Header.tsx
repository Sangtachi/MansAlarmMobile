import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { Menu, X, AlarmClock, ShoppingBag, MessageSquare, User, Settings, LogIn, ChevronRight, ShieldCheck } from "lucide-react";
import { getStoredProfile, type UserProfile } from "@/lib/userAuth";
import { AuthModal } from "./AuthModal";
import { ProfileEditModal } from "./ProfileEditModal";

type HeaderProps = {
  title: string;
  subtitle: string;
};

export function Header({ title, subtitle }: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const refreshProfile = () => {
    setProfile(getStoredProfile());
  };

  useEffect(() => {
    refreshProfile();
  }, [drawerOpen]);

  const navItems = [
    { path: "/", label: "알람 홈", icon: AlarmClock },
    { path: "/store", label: "맨즈 스토어", icon: ShoppingBag },
    { path: "/club", label: "맨즈 클럽", icon: MessageSquare },
  ];

  return (
    <>
      <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-black text-white relative z-30">
        <div>
          <h1
            className="text-4xl tracking-tighter"
            style={{ fontFamily: "'Black Han Sans', sans-serif" }}
          >
            {title}
          </h1>
          <p className="text-zinc-500 text-xs tracking-widest uppercase mt-0.5">{subtitle}</p>
        </div>

        {/* Top Right Hamburger Button (☰) */}
        <button
          onClick={() => setDrawerOpen(true)}
          className="w-11 h-11 bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-2xl flex items-center justify-center text-white transition-all active:scale-95 shadow-md"
          aria-label="메뉴 열기"
        >
          <Menu className="w-6 h-6 text-white" />
        </button>
      </div>

      {/* Slide-over Hamburger Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm animate-fade-in">
          {/* Backdrop click to close */}
          <div className="flex-1" onClick={() => setDrawerOpen(false)} />

          <div className="w-80 h-full bg-zinc-950 border-l border-zinc-800 p-6 flex flex-col justify-between shadow-2xl relative animate-slide-left text-white">
            <div>
              {/* Close Button */}
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-6">
                <span className="text-xs text-zinc-500 font-bold uppercase tracking-wider">NAVIGATION</span>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="text-zinc-400 hover:text-white p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Profile Card Section */}
              <div className="bg-zinc-900 border border-zinc-800/80 rounded-2xl p-4 mb-6">
                {profile ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white/10 border border-white/20 rounded-xl flex items-center justify-center text-sm font-bold text-white">
                        {profile.nickname.slice(0, 1)}
                      </div>
                      <div className="overflow-hidden">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white truncate">{profile.nickname}</span>
                          <span className="px-2 py-0.5 text-[9px] bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-full flex-shrink-0">
                            회원
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-500 truncate">{profile.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setProfileModalOpen(true)}
                      className="w-full py-2 px-3 bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 rounded-xl flex items-center justify-center gap-2 transition-all"
                    >
                      <Settings className="w-3.5 h-3.5 text-zinc-400" />
                      개인정보 수정
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-2 space-y-3">
                    <div className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center mx-auto text-zinc-400">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">게스트 이용 중</p>
                      <p className="text-[11px] text-zinc-500">로그인하고 갓생 미션과 커뮤니티에 참여하세요</p>
                    </div>
                    <button
                      onClick={() => setAuthModalOpen(true)}
                      className="w-full py-2.5 bg-white text-black font-bold text-xs rounded-xl hover:bg-zinc-200 transition-all flex items-center justify-center gap-2"
                    >
                      <LogIn className="w-4 h-4 text-black" />
                      로그인 / 회원가입
                    </button>
                  </div>
                )}
              </div>

              {/* Main Navigation Links */}
              <div className="space-y-2">
                <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest px-2 mb-2">MENU</p>
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentPath === item.path;

                  return (
                    <button
                      key={item.path}
                      onClick={() => {
                        setDrawerOpen(false);
                        navigate(item.path);
                      }}
                      className={`w-full py-3.5 px-4 rounded-xl flex items-center justify-between text-xs font-bold transition-all ${
                        isActive
                          ? "bg-white text-black shadow-lg"
                          : "bg-zinc-900/60 text-zinc-300 border border-zinc-800/60 hover:border-zinc-700 hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${isActive ? "text-black" : "text-zinc-400"}`} />
                        <span>{item.label}</span>
                      </div>
                      <ChevronRight className={`w-4 h-4 ${isActive ? "text-black" : "text-zinc-600"}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-zinc-900 pt-4 text-center">
              <div className="flex items-center justify-center gap-1.5 text-[10px] text-zinc-500 font-bold tracking-widest uppercase">
                <ShieldCheck className="w-3.5 h-3.5 text-zinc-500" />
                MANS ALARM v1.0.4
              </div>
              <p className="text-[9px] text-zinc-600 mt-1">BLACK OPS EDITION</p>
            </div>
          </div>
        </div>
      )}

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(updated) => {
          setProfile(updated);
          setAuthModalOpen(false);
        }}
      />

      {/* Profile Edit Modal */}
      <ProfileEditModal
        isOpen={profileModalOpen}
        profile={profile}
        onClose={() => setProfileModalOpen(false)}
        onUpdate={(updated) => setProfile(updated)}
        onLogout={() => {
          setProfile(null);
          setProfileModalOpen(false);
        }}
      />
    </>
  );
}
