import { Capacitor } from '@capacitor/core';
import { AdMob, BannerAdPosition, BannerAdSize } from '@capacitor-community/admob';

/** 하단 배너 예약 높이 (adaptive 468x60 등 대응) */
export const ADMOB_HEIGHT = 60;

export async function showCommonBottomBanner(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await AdMob.initialize({ initializeForTesting: !import.meta.env.VITE_ADMOB_USE_PROD });
    try { await AdMob.removeBanner(); } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));

    // 화면 최하단에 붙임 (margin 0) + 가로 중앙
    await AdMob.showBanner({
      adId: import.meta.env.VITE_ADMOB_USE_PROD === '1' ? 'ca-app-pub-4213603824572038/8555895404' : 'ca-app-pub-3940256099942544/6300978111',
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
    });
  } catch (error) {
    console.warn('[admob] failed', error);
  }
}

export async function hideAllBanners(): Promise<void> {
  if (Capacitor.isNativePlatform()) try { await AdMob.removeBanner(); } catch {}
}
