package com.mansalarm.app.alarm;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;

import com.mansalarm.app.R;

/**
 * 맨즈알림 전용 알람음 재생.
 * 1순위: 앱 내장 mans_alarm.mp3
 * 2순위: 시스템 기본 알람 벨소리
 */
public class AlarmAudioPlayer {
  private static AlarmAudioPlayer instance;
  private MediaPlayer mediaPlayer;
  private Ringtone ringtone;

  private AlarmAudioPlayer() {}

  public static synchronized AlarmAudioPlayer getInstance() {
    if (instance == null) {
      instance = new AlarmAudioPlayer();
    }
    return instance;
  }

  public synchronized void start(Context context) {
    if (isPlaying()) {
      return;
    }
    stop();

    Context app = context.getApplicationContext();
    if (startBuiltInSound(app)) {
      return;
    }
    startSystemRingtone(app);
  }

  private boolean startBuiltInSound(Context context) {
    try {
      Uri uri = Uri.parse("android.resource://" + context.getPackageName() + "/" + R.raw.mans_alarm);
      mediaPlayer = new MediaPlayer();
      AudioAttributes attrs = new AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_ALARM)
        .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
        .build();
      mediaPlayer.setAudioAttributes(attrs);
      mediaPlayer.setDataSource(context, uri);
      mediaPlayer.setLooping(true);
      mediaPlayer.setVolume(1.0f, 1.0f);
      mediaPlayer.prepare();
      mediaPlayer.start();
      return true;
    } catch (Exception error) {
      releaseMediaPlayer();
      return false;
    }
  }

  private void startSystemRingtone(Context context) {
    try {
      Uri uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
      if (uri == null) {
        uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
      }
      ringtone = RingtoneManager.getRingtone(context, uri);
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

  public synchronized void stop() {
    releaseMediaPlayer();
    if (ringtone != null) {
      try {
        if (ringtone.isPlaying()) {
          ringtone.stop();
        }
      } catch (Exception ignored) {}
      ringtone = null;
    }
  }

  private void releaseMediaPlayer() {
    if (mediaPlayer != null) {
      try {
        if (mediaPlayer.isPlaying()) {
          mediaPlayer.stop();
        }
      } catch (Exception ignored) {}
      try {
        mediaPlayer.release();
      } catch (Exception ignored) {}
      mediaPlayer = null;
    }
  }

  private boolean isPlaying() {
    try {
      if (mediaPlayer != null && mediaPlayer.isPlaying()) {
        return true;
      }
    } catch (Exception ignored) {}
    try {
      return ringtone != null && ringtone.isPlaying();
    } catch (Exception ignored) {
      return false;
    }
  }
}
