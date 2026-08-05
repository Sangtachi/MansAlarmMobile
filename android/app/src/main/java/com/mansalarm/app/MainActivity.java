package com.mansalarm.app;

import android.content.Intent;
import android.os.Bundle;

import com.getcapacitor.BridgeActivity;
import com.mansalarm.app.alarm.AlarmStore;
import com.mansalarm.app.alarm.MansAlarmClockPlugin;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    registerPlugin(MansAlarmClockPlugin.class);
    super.onCreate(savedInstanceState);
    
    // 안드로이드 웹뷰에서 터치(유저 제스처) 없이도 미디어/유튜브 동영상이 자동 재생되도록 설정
    if (this.bridge != null && this.bridge.getWebView() != null) {
      this.bridge.getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false);
    }
    
    captureAlarmRoute(getIntent());
  }

  @Override
  protected void onNewIntent(Intent intent) {
    super.onNewIntent(intent);
    setIntent(intent);
    captureAlarmRoute(intent);
  }

  private void captureAlarmRoute(Intent intent) {
    if (intent == null) {
      return;
    }
    String route = intent.getStringExtra("alarm_route");
    if (route != null && !route.isEmpty()) {
      AlarmStore.setPendingRoute(this, route);
    }
  }
}
