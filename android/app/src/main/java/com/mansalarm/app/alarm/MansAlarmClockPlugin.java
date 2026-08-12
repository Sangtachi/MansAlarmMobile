package com.mansalarm.app.alarm;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(
  name = "MansAlarmClock",
  permissions = {
    @Permission(
      alias = "notifications",
      strings = { Manifest.permission.POST_NOTIFICATIONS }
    )
  }
)
public class MansAlarmClockPlugin extends Plugin {
  @PluginMethod
  public void schedule(PluginCall call) {
    Integer hour = call.getInt("hour");
    Integer minute = call.getInt("minute");
    if (hour == null || minute == null) {
      call.reject("hour and minute are required");
      return;
    }
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
      call.reject("hour must be 0-23 and minute must be 0-59");
      return;
    }

    if (!AlarmScheduler.canScheduleExactAlarms(getContext())) {
      JSObject result = new JSObject();
      result.put("scheduled", false);
      result.put("nextTriggerAt", null);
      call.resolve(result);
      return;
    }

    long triggerAt = AlarmScheduler.schedule(getContext(), hour, minute);
    JSObject result = new JSObject();
    result.put("scheduled", true);
    result.put("nextTriggerAt", triggerAt);
    call.resolve(result);
  }

  @PluginMethod
  public void cancel(PluginCall call) {
    AlarmScheduler.cancel(getContext());
    JSObject result = new JSObject();
    result.put("cancelled", true);
    call.resolve(result);
  }

  @PluginMethod
  public void getStatus(PluginCall call) {
    JSObject result = new JSObject();
    boolean enabled = AlarmStore.isEnabled(getContext());
    int hour = AlarmStore.getHour(getContext());
    int minute = AlarmStore.getMinute(getContext());
    result.put("enabled", enabled);
    result.put("hour", hour);
    result.put("minute", minute);
    if (enabled) {
      result.put("nextTriggerAt", AlarmStore.nextTriggerAtMillis(hour, minute));
    } else {
      result.put("nextTriggerAt", null);
    }
    call.resolve(result);
  }

  @PluginMethod
  public void canScheduleExactAlarms(PluginCall call) {
    boolean granted = AlarmScheduler.canScheduleExactAlarms(getContext());
    JSObject result = new JSObject();
    result.put("granted", granted);
    result.put("canRequest", Build.VERSION.SDK_INT >= Build.VERSION_CODES.S);
    call.resolve(result);
  }

  @PluginMethod
  public void openExactAlarmSettings(PluginCall call) {
    try {
      Intent intent;
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        intent = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM);
        intent.setData(Uri.parse("package:" + getContext().getPackageName()));
      } else {
        intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
        intent.setData(Uri.parse("package:" + getContext().getPackageName()));
      }
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      getContext().startActivity(intent);
      JSObject result = new JSObject();
      result.put("opened", true);
      call.resolve(result);
    } catch (Exception error) {
      call.reject("Unable to open exact alarm settings", error);
    }
  }

  @PluginMethod
  public void requestNotificationPermission(PluginCall call) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
      JSObject result = new JSObject();
      result.put("granted", true);
      call.resolve(result);
      return;
    }

    if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.POST_NOTIFICATIONS)
        == PackageManager.PERMISSION_GRANTED) {
      JSObject result = new JSObject();
      result.put("granted", true);
      call.resolve(result);
      return;
    }

    requestPermissionForAlias("notifications", call, "notificationPermissionCallback");
  }

  @PermissionCallback
  private void notificationPermissionCallback(PluginCall call) {
    boolean granted =
      ContextCompat.checkSelfPermission(getContext(), Manifest.permission.POST_NOTIFICATIONS)
        == PackageManager.PERMISSION_GRANTED;
    JSObject result = new JSObject();
    result.put("granted", granted);
    call.resolve(result);
  }

  @PluginMethod
  public void getPendingRoute(PluginCall call) {
    String path = AlarmStore.getPendingRoute(getContext());
    Intent intent = getActivity() != null ? getActivity().getIntent() : null;
    if ((path == null || path.isEmpty()) && intent != null) {
      String extra = intent.getStringExtra("alarm_route");
      if (extra != null && !extra.isEmpty()) {
        path = extra;
      }
    }

    JSObject result = new JSObject();
    result.put("path", path);
    call.resolve(result);
  }

  @PluginMethod
  public void clearPendingRoute(PluginCall call) {
    AlarmStore.clearPendingRoute(getContext());
    if (getActivity() != null && getActivity().getIntent() != null) {
      getActivity().getIntent().removeExtra("alarm_route");
    }
    JSObject result = new JSObject();
    result.put("cleared", true);
    call.resolve(result);
  }

  @PluginMethod
  public void completeMission(PluginCall call) {
    AlarmAudioPlayer.getInstance().stop();
    AlarmScheduler.completeMissionToday(getContext());
    JSObject result = new JSObject();
    result.put("completed", true);
    call.resolve(result);
  }

  @PluginMethod
  public void isMissionCompletedToday(PluginCall call) {
    boolean completed = AlarmStore.isMissionCompletedToday(getContext());
    JSObject result = new JSObject();
    result.put("completed", completed);
    call.resolve(result);
  }

  @PluginMethod
  public void isIgnoringBatteryOptimizations(PluginCall call) {
    boolean ignoring = true;
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
      android.os.PowerManager pm =
        (android.os.PowerManager) getContext().getSystemService(android.content.Context.POWER_SERVICE);
      if (pm != null) {
        ignoring = pm.isIgnoringBatteryOptimizations(getContext().getPackageName());
      }
    }
    JSObject result = new JSObject();
    result.put("ignoring", ignoring);
    result.put("canRequest", Build.VERSION.SDK_INT >= Build.VERSION_CODES.M);
    call.resolve(result);
  }

  @PluginMethod
  public void requestIgnoreBatteryOptimizations(PluginCall call) {
    try {
      Intent intent;
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
        android.os.PowerManager pm =
          (android.os.PowerManager) getContext().getSystemService(android.content.Context.POWER_SERVICE);
        boolean ignoring = pm != null && pm.isIgnoringBatteryOptimizations(getContext().getPackageName());
        if (ignoring) {
          JSObject result = new JSObject();
          result.put("opened", false);
          result.put("alreadyIgnoring", true);
          call.resolve(result);
          return;
        }
        intent = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
        intent.setData(Uri.parse("package:" + getContext().getPackageName()));
      } else {
        intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
        intent.setData(Uri.parse("package:" + getContext().getPackageName()));
      }
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      getContext().startActivity(intent);
      JSObject result = new JSObject();
      result.put("opened", true);
      result.put("alreadyIgnoring", false);
      call.resolve(result);
    } catch (Exception error) {
      // 일부 OEM은 직접 REQUEST 인텐트를 막음 → 배터리 설정 목록으로 폴백
      try {
        Intent fallback = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
        fallback.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(fallback);
        JSObject result = new JSObject();
        result.put("opened", true);
        result.put("alreadyIgnoring", false);
        result.put("fallback", true);
        call.resolve(result);
      } catch (Exception nested) {
        call.reject("Unable to open battery optimization settings", nested);
      }
    }
  }
}
