export type AlarmPrefs = {
  hour: number;
  minute: number;
  enabled: boolean;
};

const STORAGE_KEY = 'mensalarm_alarm_prefs';

export const DEFAULT_ALARM_PREFS: AlarmPrefs = {
  hour: 7,
  minute: 0,
  enabled: false,
};

function clampHour(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_ALARM_PREFS.hour;
  return Math.min(23, Math.max(0, Math.trunc(value)));
}

function clampMinute(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_ALARM_PREFS.minute;
  return Math.min(59, Math.max(0, Math.trunc(value)));
}

export function loadAlarmPrefs(): AlarmPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_ALARM_PREFS };
    }
    const parsed = JSON.parse(raw) as Partial<AlarmPrefs>;
    return {
      hour: clampHour(Number(parsed.hour)),
      minute: clampMinute(Number(parsed.minute)),
      enabled: Boolean(parsed.enabled),
    };
  } catch {
    return { ...DEFAULT_ALARM_PREFS };
  }
}

export function saveAlarmPrefs(prefs: AlarmPrefs): AlarmPrefs {
  const next: AlarmPrefs = {
    hour: clampHour(prefs.hour),
    minute: clampMinute(prefs.minute),
    enabled: Boolean(prefs.enabled),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function formatAlarmTime(prefs: Pick<AlarmPrefs, 'hour' | 'minute'>): string {
  return `${String(prefs.hour).padStart(2, '0')}:${String(prefs.minute).padStart(2, '0')}`;
}

/** Next trigger Date for a daily HH:mm alarm (today if still ahead, else tomorrow). */
export function nextAlarmDate(prefs: Pick<AlarmPrefs, 'hour' | 'minute'>, from = new Date()): Date {
  const next = new Date(from);
  next.setSeconds(0, 0);
  next.setHours(prefs.hour, prefs.minute, 0, 0);
  if (next.getTime() <= from.getTime()) {
    next.setDate(next.getDate() + 1);
  }
  return next;
}
