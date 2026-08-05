import { Capacitor } from "@capacitor/core";
import { ADMOB_HEIGHT } from "@/lib/admob";

/** 광고 슬롯 높이 — 배너와 동일, 화면 맨 아래에 붙임 */
export const AD_SLOT_HEIGHT = ADMOB_HEIGHT; // 60

/**
 * 하단 고정 광고 슬롯 (화면 맨 아래).
 * - 웹: 슬롯에 꽉 차게 가운데 정렬 플레이스홀더
 * - 네이티브: AdMob 배너가 margin 0 으로 같은 자리 오버레이
 */
export function BottomAdSlot() {
  const isNative = Capacitor.isNativePlatform();

  return (
    <div
      className="w-full bg-black flex items-center justify-center overflow-hidden"
      style={{ height: AD_SLOT_HEIGHT }}
      aria-label="advertisement"
    >
      {isNative ? (
        <div className="w-full bg-black" style={{ height: ADMOB_HEIGHT }} />
      ) : (
        <div
          className="w-full h-full flex items-center justify-center border-t border-zinc-900 bg-zinc-950"
        >
          <div className="flex items-center justify-center gap-2 px-3 text-zinc-500 min-w-0">
            <span className="shrink-0 text-[9px] font-bold tracking-[0.2em] uppercase text-zinc-600">Ad</span>
            <span className="shrink-0 h-3 w-px bg-zinc-800" />
            <span className="text-[11px] tracking-tight truncate">맨즈알림 · 광고 영역</span>
          </div>
        </div>
      )}
    </div>
  );
}
