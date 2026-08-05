package com.mansalarm.app.alarm;

import android.content.Context;
import android.content.SharedPreferences;

import java.util.Calendar;

public final class AlarmStore {
  public static final String PREFS_NAME = "mans_alarm_prefs";
  public static final String KEY_HOUR = "hour";
  public static final String KEY_MINUTE = "minute";
  public static final String KEY_ENABLED = "enabled";
  public static final String KEY_PENDING_ROUTE = "pending_route";
  public static final String KEY_SNOOZE_ACTIVE = "snooze_active";
  public static final String KEY_LAST_COMPLETED_DATE = "last_completed_date";
  public static final int ALARM_REQUEST_CODE = 42001;

  private AlarmStore() {}

  public static SharedPreferences prefs(Context context) {
    return context.getApplicationContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
  }

  public static void saveSchedule(Context context, int hour, int minute, boolean enabled) {
    prefs(context)
      .edit()
      .putInt(KEY_HOUR, hour)
      .putInt(KEY_MINUTE, minute)
      .putBoolean(KEY_ENABLED, enabled)
      .apply();
  }

  public static boolean isEnabled(Context context) {
    return prefs(context).getBoolean(KEY_ENABLED, false);
  }

  public static int getHour(Context context) {
    return prefs(context).getInt(KEY_HOUR, 7);
  }

  public static int getMinute(Context context) {
    return prefs(context).getInt(KEY_MINUTE, 0);
  }

  public static void setPendingRoute(Context context, String path) {
    prefs(context).edit().putString(KEY_PENDING_ROUTE, path).apply();
  }

  public static String getPendingRoute(Context context) {
    return prefs(context).getString(KEY_PENDING_ROUTE, null);
  }

  public static void clearPendingRoute(Context context) {
    prefs(context).edit().remove(KEY_PENDING_ROUTE).apply();
  }

  public static void setSnoozeActive(Context context, boolean active) {
    prefs(context).edit().putBoolean(KEY_SNOOZE_ACTIVE, active).apply();
  }

  public static boolean isSnoozeActive(Context context) {
    return prefs(context).getBoolean(KEY_SNOOZE_ACTIVE, false);
  }

  public static void markMissionCompletedToday(Context context) {
    Calendar cal = Calendar.getInstance();
    String todayStr = String.format("%04d-%02d-%02d", cal.get(Calendar.YEAR), cal.get(Calendar.MONTH) + 1, cal.get(Calendar.DAY_OF_MONTH));
    prefs(context).edit()
      .putString(KEY_LAST_COMPLETED_DATE, todayStr)
      .putBoolean(KEY_SNOOZE_ACTIVE, false)
      .apply();
  }

  public static boolean isMissionCompletedToday(Context context) {
    Calendar cal = Calendar.getInstance();
    String todayStr = String.format("%04d-%02d-%02d", cal.get(Calendar.YEAR), cal.get(Calendar.MONTH) + 1, cal.get(Calendar.DAY_OF_MONTH));
    String saved = prefs(context).getString(KEY_LAST_COMPLETED_DATE, "");
    return todayStr.equals(saved);
  }

  public static long nextTriggerAtMillis(int hour, int minute) {
    Calendar calendar = Calendar.getInstance();
    calendar.set(Calendar.SECOND, 0);
    calendar.set(Calendar.MILLISECOND, 0);
    calendar.set(Calendar.HOUR_OF_DAY, hour);
    calendar.set(Calendar.MINUTE, minute);
    if (calendar.getTimeInMillis() <= System.currentTimeMillis()) {
      calendar.add(Calendar.DAY_OF_YEAR, 1);
    }
    return calendar.getTimeInMillis();
  }
}
