// AdService.js - Cooking World
// npx expo install react-native-google-mobile-ads

/*
import mobileAds, {
  BannerAd, BannerAdSize, InterstitialAd, RewardedAd,
  AdEventType, RewardedAdEventType, TestIds,
} from 'react-native-google-mobile-ads';

const IDS = {
  banner: __DEV__ ? TestIds.BANNER : 'ca-app-pub-XXXX/banner',
  interstitial: __DEV__ ? TestIds.INTERSTITIAL : 'ca-app-pub-XXXX/interstitial',
  rewarded: __DEV__ ? TestIds.REWARDED : 'ca-app-pub-XXXX/rewarded',
  native: __DEV__ ? TestIds.NATIVE : 'ca-app-pub-XXXX/native',
};

class AdService {
  interstitial = null;
  rewarded = null;

  async init() {
    await mobileAds().initialize();
    this.loadInterstitial();
    this.loadRewarded();
  }

  loadInterstitial() {
    this.interstitial = InterstitialAd.createForAdRequest(IDS.interstitial);
    this.interstitial.addAdEventListener(AdEventType.CLOSED, () => this.loadInterstitial());
    this.interstitial.load();
  }

  showInterstitial() {
    if (this.interstitial?.loaded) this.interstitial.show();
  }

  loadRewarded() {
    this.rewarded = RewardedAd.createForAdRequest(IDS.rewarded);
    this.rewarded.load();
  }

  showRewarded(onReward) {
    if (!this.rewarded?.loaded) { this.loadRewarded(); return; }
    const unsub = this.rewarded.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
      onReward();
      unsub();
    });
    this.rewarded.show();
    this.rewarded.addAdEventListener(AdEventType.CLOSED, () => this.loadRewarded());
  }
}

export default new AdService();
export { BannerAd, BannerAdSize, IDS };
*/

const AdService = {
  init: async () => {},
  showInterstitial: () => {},
  showRewarded: (cb) => cb?.(),
};

export default AdService;
