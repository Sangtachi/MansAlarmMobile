import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { AlarmClock, ShoppingBag, MessageSquare } from "lucide-react";
import { BottomAdSlot, AD_SLOT_HEIGHT } from "@/app/components/BottomAdSlot";
import { hideAllBanners, showCommonBottomBanner } from "@/lib/admob";

const NAV_HEIGHT = 70;
/** 메뉴 ↔ 광고 사이 여백 (메뉴가 광고보다 15px 위) */
export const NAV_AD_GAP = 15;
/** 하단 메뉴 + 여백 + 광고 슬롯 */
export const BOTTOM_CHROME_HEIGHT = NAV_HEIGHT + NAV_AD_GAP + AD_SLOT_HEIGHT; // 145

export function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;
  const hideChrome = currentPath === "/mission" || currentPath === "/reward";

  useEffect(() => {
    if (hideChrome) return;
    void showCommonBottomBanner();
  }, [currentPath, hideChrome]);

  useEffect(() => {
    return () => {
      void hideAllBanners();
    };
  }, []);

  if (hideChrome) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 bg-black flex flex-col justify-end"
      style={{ height: BOTTOM_CHROME_HEIGHT }}
    >
      {/* 메뉴 — 광고 위 + 5px 여백 */}
      <div
        className="border-t border-zinc-800 flex items-center justify-around bg-black shrink-0"
        style={{ height: NAV_HEIGHT }}
      >
        {[
          { path: "/", label: "알람 홈", icon: AlarmClock },
          { path: "/store", label: "맨즈 스토어", icon: ShoppingBag },
          { path: "/club", label: "맨즈 클럽", icon: MessageSquare },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = currentPath === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center gap-1.5 py-1 px-5 rounded-2xl transition-all ${
                isActive ? "text-white font-bold" : "text-zinc-600"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-white" : "text-zinc-600"}`} />
              <span className="text-[10px] font-bold tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="shrink-0 bg-black" style={{ height: NAV_AD_GAP }} aria-hidden />

      {/* 광고 — 화면 맨 아래 */}
      <BottomAdSlot />
    </div>
  );
}
