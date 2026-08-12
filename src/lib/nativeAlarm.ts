import { Capacitor, registerPlugin } from '@capacitor/core';
import type { AlarmPrefs } from './alarmPrefs';
import { nextAlarmDate } from './alarmPrefs';

export type ExactAlarmPermission = {
  granted: boolean;
  canRequest: boolean;
};

export type BatteryOptimizationStatus = {
  ignoring: boolean;
  canRequest: boolean;
};

export type PendingRouteResult = {
  path: string | null;
};

export type AlarmScheduleResult = {
  scheduled: boolean;
  nextTriggerAt: number | null;
};

export type AlarmReliabilityIssue = 'exact_alarm' | 'battery_optimization';

export type ApplyAlarmResult = {
  scheduled: boolean;
  nextTriggerAt?: number | null;
  issues: AlarmReliabilityIssue[];
};

type MansAlarmClockPlugin = {
  schedule(options: { hour: number; minute: number }): Promise<AlarmScheduleResult>;
  cancel(): Promise<{ cancelled: boolean }>;
  getStatus(): Promise<{ enabled: boolean; hour: number; minute: number; nextTriggerAt: number | null }>;
  canScheduleExactAlarms(): Promise<ExactAlarmPermission>;
  openExactAlarmSettings(): Promise<{ opened: boolean }>;
  requestNotificationPermission(): Promise<{ granted: boolean }>;
  isIgnoringBatteryOptimizations(): Promise<BatteryOptimizationStatus>;
  requestIgnoreBatteryOptimizations(): Promise<{ opened: boolean; alreadyIgnoring?: boolean; fallback?: boolean }>;
  getPendingRoute(): Promise<PendingRouteResult>;
  clearPendingRoute(): Promise<{ cleared: boolean }>;
  completeMission(): Promise<{ completed: boolean }>;
  isMissionCompletedToday(): Promise<{ completed: boolean }>;
};

const MansAlarmClock = registerPlugin<MansAlarmClockPlugin>('MansAlarmClock', {
  web: () => ({
    async schedule(options) {
      const next = nextAlarmDate(options);
      console.info('[MansAlarmClock:web] schedule', options, 'next=', next.toISOString());
      return { scheduled: true, nextTriggerAt: next.getTime() };
    },
    async cancel() {
      console.info('[MansAlarmClock:web] cancel');
      return { cancelled: true };
    },
    async getStatus() {
      return { enabled: false, hour: 7, minute: 0, nextTriggerAt: null };
    },
    async canScheduleExactAlarms() {
      return { granted: true, canRequest: false };
    },
    async openExactAlarmSettings() {
      return { opened: false };
    },
    async requestNotificationPermission() {
      return { granted: true };
    },
    async isIgnoringBatteryOptimizations() {
      return { ignoring: true, canRequest: false };
    },
    async requestIgnoreBatteryOptimizations() {
      return { opened: false, alreadyIgnoring: true };
    },
    async getPendingRoute() {
      return { path: null };
    },
    async clearPendingRoute() {
      return { cleared: true };
    },
    async completeMission() {
      console.info('[MansAlarmClock:web] completeMission');
      return { completed: true };
    },
    async isMissionCompletedToday() {
      return { completed: false };
    },
  }),
});

export function isNativeAlarmAvailable(): boolean {
  return Capacitor.isNativePlatform();
}

export async function scheduleNativeAlarm(prefs: Pick<AlarmPrefs, 'hour' | 'minute'>): Promise<AlarmScheduleResult> {
  return MansAlarmClock.schedule({ hour: prefs.hour, minute: prefs.minute });
}

export async function cancelNativeAlarm(): Promise<void> {
  await MansAlarmClock.cancel();
}

export async function getExactAlarmPermission(): Promise<ExactAlarmPermission> {
  return MansAlarmClock.canScheduleExactAlarms();
}

export async function openExactAlarmSettings(): Promise<void> {
  await MansAlarmClock.openExactAlarmSettings();
}

export async function requestNotificationPermission(): Promise<boolean> {
  const result = await MansAlarmClock.requestNotificationPermission();
  return Boolean(result.granted);
}

export async function getBatteryOptimizationStatus(): Promise<BatteryOptimizationStatus> {
  return MansAlarmClock.isIgnoringBatteryOptimizations();
}

export async function requestIgnoreBatteryOptimizations(): Promise<void> {
  await MansAlarmClock.requestIgnoreBatteryOptimizations();
}

export async function consumePendingAlarmRoute(): Promise<string | null> {
  const pending = await MansAlarmClock.getPendingRoute();
  if (!pending.path) {
    return null;
  }
  await MansAlarmClock.clearPendingRoute();
  return pending.path;
}

export async function completeMissionNative(): Promise<void> {
  await MansAlarmClock.completeMission();
}

export async function isMissionCompletedTodayNative(): Promise<boolean> {
  const result = await MansAlarmClock.isMissionCompletedToday();
  return result.completed;
}

export async function getAlarmStatusNative() {
  return MansAlarmClock.getStatus();
}

/** 알람 ON 시 스케줄 + 신뢰도 이슈(정확 알람/배터리) 점검 */
export async function applyAlarmToNative(prefs: AlarmPrefs): Promise<ApplyAlarmResult> {
  if (!prefs.enabled) {
    await cancelNativeAlarm();
    return { scheduled: false, issues: [] };
  }

  const issues: AlarmReliabilityIssue[] = [];

  if (isNativeAlarmAvailable()) {
    await requestNotificationPermission();

    const exact = await getExactAlarmPermission();
    if (!exact.granted) {
      issues.push('exact_alarm');
      return { scheduled: false, issues };
    }

    const battery = await getBatteryOptimizationStatus();
    if (battery.canRequest && !battery.ignoring) {
      issues.push('battery_optimization');
    }
  }

  const result = await scheduleNativeAlarm(prefs);
  if (!result.scheduled) {
    return {
      scheduled: false,
      issues: issues.length > 0 ? issues : (['exact_alarm'] as AlarmReliabilityIssue[]),
    };
  }
  return {
    scheduled: true,
    nextTriggerAt: result.nextTriggerAt,
    issues,
  };
}
