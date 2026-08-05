import { Megaphone } from "lucide-react";
import { ADMOB_HEIGHT } from "@/lib/admob";

/**
 * 홈 피드 중간(콘텐츠 ↔ 달력) 스폰서 광고 영역.
 * 실제 광고 SDK 연동 전 슬롯 자리 확보용.
 */
export function SponsorAdSlot() {
  return (
    <div className="mx-6 my-2" aria-label="맨즈알림 스폰서 광고">
      <div
        className="w-full flex items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950 overflow-hidden"
        style={{ minHeight: ADMOB_HEIGHT + 16 }}
      >
        <div className="flex items-center justify-center gap-2.5 px-4 py-3 text-zinc-500 min-w-0">
          <Megaphone className="w-4 h-4 shrink-0 text-zinc-600" />
          <span className="shrink-0 text-[9px] font-bold tracking-[0.2em] uppercase text-zinc-600">
            Ad
          </span>
          <span className="shrink-0 h-3 w-px bg-zinc-800" />
          <span className="text-[11px] tracking-tight truncate">
            맨즈알림 스폰서 광고 영역
          </span>
        </div>
      </div>
    </div>
  );
}
