package com.mansalarm.app.alarm;

import android.app.Activity;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;

import com.mansalarm.app.MainActivity;
import com.mansalarm.app.R;

public class AlarmRingingActivity extends Activity {
  public static final String MISSION_ROUTE = "/mission?from=alarm";

  @Override
  protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    turnScreenOn();
    
    // 알람 소리 시작 (전역 플레이어 사용)
    AlarmAudioPlayer.getInstance().start(this);

    // 바로 미션 화면으로 이동 (사용자 대기 없이)
    openMissionDirectly();
  }

  private void openMissionDirectly() {
    AlarmStore.setPendingRoute(this, MISSION_ROUTE);
    // 내일 알람 예약
    AlarmScheduler.rescheduleIfEnabled(this);

    Intent intent = new Intent(this, MainActivity.class);
    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
    intent.putExtra("alarm_route", MISSION_ROUTE);
    startActivity(intent);
    
    // 이 활동은 할 일을 다 했으므로 종료 (소리는 AlarmAudioPlayer에서 계속 나옴)
    finish();
  }

  private void turnScreenOn() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
      setShowWhenLocked(true);
      setTurnScreenOn(true);
    }
    getWindow().addFlags(
      WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
        | WindowManager.LayoutParams.FLAG_ALLOW_LOCK_WHILE_SCREEN_ON
        | WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
        | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
        | WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD
    );
  }
}
