import { ShieldAlert, BatteryWarning, BellRing } from "lucide-react";
import type { AlarmReliabilityIssue } from "@/lib/nativeAlarm";

type AlarmReliabilityModalProps = {
  issue: AlarmReliabilityIssue;
  onConfirm: () => void;
  onDismiss: () => void;
};

const COPY: Record<
  AlarmReliabilityIssue,
  { title: string; body: string; confirm: string; icon: "battery" | "bell" }
> = {
  battery_optimization: {
    title: "배터리 최적화 제외 필요",
    body: "폰이 절전 모드에 들어가면 알람이 울리지 않을 수 있습니다. 맨즈알림을 배터리 최적화에서 제외해 주세요.",
    confirm: "설정으로 이동",
    icon: "battery",
  },
  exact_alarm: {
    title: "정확한 알람 권한 필요",
    body: "안드로이드에서 정각 알람을 울리려면 '알람 및 리마인더' 권한이 필요합니다. 설정에서 맨즈알림을 허용해 주세요.",
    confirm: "설정으로 이동",
    icon: "bell",
  },
};

export function AlarmReliabilityModal({ issue, onConfirm, onDismiss }: AlarmReliabilityModalProps) {
  const copy = COPY[issue];
  const Icon = copy.icon === "battery" ? BatteryWarning : BellRing;

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldAlert className="w-3.5 h-3.5 text-zinc-500" />
              <p className="text-[10px] font-bold tracking-widest text-zinc-500 uppercase">Alarm Reliability</p>
            </div>
            <h3 className="text-lg font-bold text-white leading-snug">{copy.title}</h3>
          </div>
        </div>

        <p className="text-sm text-zinc-400 leading-relaxed mb-6">{copy.body}</p>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onConfirm}
            className="w-full py-3.5 rounded-2xl bg-white text-black font-bold text-sm active:scale-[0.98] transition-transform"
          >
            {copy.confirm}
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="w-full py-3 rounded-2xl border border-zinc-800 text-zinc-400 font-bold text-sm"
          >
            나중에
          </button>
        </div>
      </div>
    </div>
  );
}
