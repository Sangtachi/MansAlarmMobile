package com.mansalarm.app.alarm;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

public final class AlarmScheduler {
  private AlarmScheduler() {}

  public static long schedule(Context context, int hour, int minute) {
    Context app = context.getApplicationContext();
    AlarmStore.saveSchedule(app, hour, minute, true);

    long triggerAt = AlarmStore.nextTriggerAtMillis(hour, minute);
    AlarmManager alarmManager = (AlarmManager) app.getSystemService(Context.ALARM_SERVICE);
    if (alarmManager == null) {
      return triggerAt;
    }

    PendingIntent operation = alarmPendingIntent(app);
    PendingIntent showIntent = ringingPendingIntent(app);

    AlarmManager.AlarmClockInfo info = new AlarmManager.AlarmClockInfo(triggerAt, showIntent);
    alarmManager.setAlarmClock(info, operation);
    return triggerAt;
  }

  public static void cancel(Context context) {
    Context app = context.getApplicationContext();
    AlarmStore.saveSchedule(app, AlarmStore.getHour(app), AlarmStore.getMinute(app), false);

    AlarmManager alarmManager = (AlarmManager) app.getSystemService(Context.ALARM_SERVICE);
    if (alarmManager == null) {
      return;
    }
    alarmManager.cancel(alarmPendingIntent(app));
  }

  public static void rescheduleIfEnabled(Context context) {
    Context app = context.getApplicationContext();
    if (!AlarmStore.isEnabled(app)) {
      return;
    }
    schedule(app, AlarmStore.getHour(app), AlarmStore.getMinute(app));
  }

  public static void scheduleSnooze(Context context, int minutes) {
    Context app = context.getApplicationContext();
    if (!AlarmStore.isEnabled(app) || AlarmStore.isMissionCompletedToday(app)) {
      return;
    }

    long triggerAt = System.currentTimeMillis() + (minutes * 60 * 1000L);
    AlarmStore.setSnoozeActive(app, true);

    AlarmManager alarmManager = (AlarmManager) app.getSystemService(Context.ALARM_SERVICE);
    if (alarmManager == null) {
      return;
    }

    PendingIntent operation = alarmPendingIntent(app);
    PendingIntent showIntent = ringingPendingIntent(app);

    AlarmManager.AlarmClockInfo info = new AlarmManager.AlarmClockInfo(triggerAt, showIntent);
    alarmManager.setAlarmClock(info, operation);
  }

  public static void completeMissionToday(Context context) {
    Context app = context.getApplicationContext();
    AlarmStore.markMissionCompletedToday(app);
    // Re-schedule regular alarm for tomorrow
    if (AlarmStore.isEnabled(app)) {
      schedule(app, AlarmStore.getHour(app), AlarmStore.getMinute(app));
    }
  }

  public static boolean canScheduleExactAlarms(Context context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
      return true;
    }
    AlarmManager alarmManager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
    return alarmManager != null && alarmManager.canScheduleExactAlarms();
  }

  private static PendingIntent alarmPendingIntent(Context context) {
    Intent intent = new Intent(context, AlarmReceiver.class);
    intent.setAction(AlarmReceiver.ACTION_FIRE);
    int flags = PendingIntent.FLAG_UPDATE_CURRENT;
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
      flags |= PendingIntent.FLAG_IMMUTABLE;
    }
    return PendingIntent.getBroadcast(context, AlarmStore.ALARM_REQUEST_CODE, intent, flags);
  }

  private static PendingIntent ringingPendingIntent(Context context) {
    Intent intent = new Intent(context, AlarmRingingActivity.class);
    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
    int flags = PendingIntent.FLAG_UPDATE_CURRENT;
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
      flags |= PendingIntent.FLAG_IMMUTABLE;
    }
    return PendingIntent.getActivity(context, AlarmStore.ALARM_REQUEST_CODE + 1, intent, flags);
  }
}
