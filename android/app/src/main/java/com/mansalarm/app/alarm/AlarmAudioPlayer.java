package com.mansalarm.app.alarm;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;

public class AlarmAudioPlayer {
  private static AlarmAudioPlayer instance;
  private Ringtone ringtone;

  private AlarmAudioPlayer() {}

  public static synchronized AlarmAudioPlayer getInstance() {
    if (instance == null) {
      instance = new AlarmAudioPlayer();
    }
    return instance;
  }

  public void start(Context context) {
    if (ringtone != null && ringtone.isPlaying()) {
      return;
    }

    try {
      Uri uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
      if (uri == null) {
        uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
      }
      ringtone = RingtoneManager.getRingtone(context.getApplicationContext(), uri);
      if (ringtone == null) {
        return;
      }
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
        ringtone.setLooping(true);
      }
      AudioAttributes attrs = new AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_ALARM)
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        .build();
      ringtone.setAudioAttributes(attrs);
      ringtone.play();
    } catch (Exception ignored) {}
  }

  public void stop() {
    if (ringtone != null && ringtone.isPlaying()) {
      ringtone.stop();
    }
    ringtone = null;
  }
}
