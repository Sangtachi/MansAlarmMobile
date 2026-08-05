package com.mansalarm.app.alarm;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class AlarmReceiver extends BroadcastReceiver {
  public static final String ACTION_FIRE = "com.mansalarm.app.action.ALARM_FIRE";

  @Override
  public void onReceive(Context context, Intent intent) {
    if (intent == null) {
      return;
    }

    String action = intent.getAction();
    if (Intent.ACTION_BOOT_COMPLETED.equals(action)
        || "android.intent.action.QUICKBOOT_POWERON".equals(action)
        || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)) {
      AlarmScheduler.rescheduleIfEnabled(context);
      return;
    }

    if (ACTION_FIRE.equals(action)) {
      Intent ringing = new Intent(context, AlarmRingingActivity.class);
      ringing.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
      context.startActivity(ringing);
    }
  }
}
