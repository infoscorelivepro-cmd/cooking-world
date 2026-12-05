// AdService.js - Cooking World
// AdMob reale con react-native-google-mobile-ads.
// - In sviluppo (__DEV__) o finché gli ID in lib/config.js sono segnaposto,
//   usa sempre gli annunci di TEST di Google.
// - In Expo Go il modulo nativo non esiste: il servizio si spegne da solo
//   (nessun crash) e il rewarded concede comunque la ricompensa.
// - Chiede il consenso GDPR (UMP) prima di inizializzare l'SDK.

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  AD_UNITS,
  INTERSTITIAL_EVERY_N_LEVELS,
  isPlaceholder,
} from './config';

let Ads = null;
try {
  // eslint-disable-next-line global-require
  Ads = require('react-native-google-mobile-ads');
} catch (e) {
  Ads = null; // Expo Go o web: niente annunci
}

const unitId = (type) => {
  const testIds = {
    banner: Ads?.TestIds.ADAPTIVE_BANNER,
    native: Ads?.TestIds.NATIVE,
    interstitial: Ads?.TestIds.INTERSTITIAL,
    rewarded: Ads?.TestIds.REWARDED,
  };
  if (__DEV__ || isPlaceholder(AD_UNITS[type])) return testIds[type];
  return AD_UNITS[type];
};

class AdServiceImpl {
  ready = false;
  noAds = false;
  interstitial = null;
  rewarded = null;
  levelsSinceInterstitial = 0;
  listeners = new Set();

  get available() {
    return !!Ads && this.ready;
  }

  async init() {
    if (!Ads || this.ready) return;
    try {
      // Consenso GDPR/UMP (mostra il modulo solo se richiesto, es. in UE)
      try {
        await Ads.AdsConsent.gatherConsent();
      } catch (e) {
        // Se il modulo consenso fallisce si prosegue: Google servirà
        // annunci non personalizzati dove necessario.
      }
      await Ads.default().initialize();
      this.ready = true;
      this.notify();
      if (!this.noAds) this.loadInterstitial();
      this.loadRewarded();
    } catch (e) {
      console.warn('[AdService] init fallita', e);
    }
  }

  // Chiamare quando cambia lo stato "Remove Ads" (da IAPService).
  setNoAds(value) {
    this.noAds = !!value;
    if (this.noAds) this.interstitial = null;
    else if (this.ready && !this.interstitial) this.loadInterstitial();
    this.notify();
  }

  // Per i componenti banner/native: si aggiornano quando cambia noAds/ready.
  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    this.listeners.forEach((fn) => fn());
  }

  get showBanners() {
    return this.available && !this.noAds;
  }

  // ---------------------------------------------------------------- interstitial
  loadInterstitial() {
    if (!Ads || this.noAds) return;
    const ad = Ads.InterstitialAd.createForAdRequest(unitId('interstitial'));
    ad.addAdEventListener(Ads.AdEventType.CLOSED, () => this.loadInterstitial());
    ad.addAdEventListener(Ads.AdEventType.ERROR, () => {
      setTimeout(() => this.loadInterstitial(), 30000);
    });
    ad.load();
    this.interstitial = ad;
  }

  showInterstitial() {
    if (this.noAds || !this.interstitial?.loaded) return false;
    this.interstitial.show();
    return true;
  }

  // Da chiamare a ogni livello completato: mostra l'interstitial ogni N livelli.
  onLevelCompleted() {
    if (this.noAds) return false;
    this.levelsSinceInterstitial += 1;
    if (this.levelsSinceInterstitial < INTERSTITIAL_EVERY_N_LEVELS) return false;
    const shown = this.showInterstitial();
    if (shown) this.levelsSinceInterstitial = 0;
    return shown;
  }

  // -------------------------------------------------------------------- rewarded
  loadRewarded() {
    if (!Ads) return;
    const ad = Ads.RewardedAd.createForAdRequest(unitId('rewarded'));
    ad.addAdEventListener(Ads.AdEventType.ERROR, () => {
      setTimeout(() => this.loadRewarded(), 30000);
    });
    ad.load();
    this.rewarded = ad;
  }

  isRewardedReady() {
    return !Ads || !!this.rewarded?.loaded;
  }

  // Mostra il video; chiama onReward solo se l'utente lo guarda fino in fondo.
  // Ritorna una Promise<boolean> (true = ricompensa ottenuta).
  // Il "Remove Ads" NON toglie i rewarded: sono scelti dall'utente.
  showRewarded(onReward) {
    return new Promise((resolve) => {
      if (!Ads) {
        // Expo Go / web: niente annunci, ricompensa diretta per poter testare.
        onReward?.();
        resolve(true);
        return;
      }
      const ad = this.rewarded;
      if (!ad?.loaded) {
        this.loadRewarded();
        resolve(false);
        return;
      }
      let earned = false;
      const unsubs = [
        ad.addAdEventListener(Ads.RewardedAdEventType.EARNED_REWARD, () => {
          earned = true;
        }),
        ad.addAdEventListener(Ads.AdEventType.CLOSED, () => {
          unsubs.forEach((u) => u());
          if (earned) onReward?.();
          resolve(earned);
          this.loadRewarded();
        }),
      ];
      ad.show().catch(() => {
        unsubs.forEach((u) => u());
        resolve(false);
        this.loadRewarded();
      });
    });
  }
}

const AdService = new AdServiceImpl();
export default AdService;

const useShowAds = () => {
  const [show, setShow] = useState(AdService.showBanners);
  useEffect(() => AdService.subscribe(() => setShow(AdService.showBanners)), []);
  return show;
};

// Banner adattivo. Uso: <AdBanner /> in fondo a Home e schermata di gioco.
export function AdBanner({ style }) {
  const show = useShowAds();
  if (!show) return null;
  return (
    <View style={[styles.banner, style]}>
      <Ads.BannerAd
        unitId={unitId('banner')}
        size={Ads.BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
      />
    </View>
  );
}

// Native ad in stile card per la Home. Uso: <NativeAdCard />
export function NativeAdCard({ style }) {
  const show = useShowAds();
  const [ad, setAd] = useState(null);

  useEffect(() => {
    if (!show) return undefined;
    let current = null;
    let cancelled = false;
    Ads.NativeAd.createForAdRequest(unitId('native'))
      .then((loaded) => {
        if (cancelled) loaded.destroy();
        else {
          current = loaded;
          setAd(loaded);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      current?.destroy();
      setAd(null);
    };
  }, [show]);

  if (!show || !ad) return null;
  const { NativeAdView, NativeAsset, NativeAssetType } = Ads;
  return (
    <NativeAdView nativeAd={ad} style={[styles.native, style]}>
      <View style={styles.nativeRow}>
        <Text style={styles.adBadge}>AD</Text>
        <View style={{ flex: 1 }}>
          <NativeAsset assetType={NativeAssetType.HEADLINE}>
            <Text style={styles.nativeTitle} numberOfLines={1}>{ad.headline}</Text>
          </NativeAsset>
          <NativeAsset assetType={NativeAssetType.BODY}>
            <Text style={styles.nativeBody} numberOfLines={2}>{ad.body}</Text>
          </NativeAsset>
        </View>
      </View>
      {ad.callToAction ? (
        <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
          <Text style={styles.nativeCta}>{ad.callToAction}</Text>
        </NativeAsset>
      ) : null}
    </NativeAdView>
  );
}

const styles = StyleSheet.create({
  banner: { alignItems: 'center', width: '100%' },
  native: {
    backgroundColor: 'rgba(255,240,220,0.08)',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,200,140,0.25)',
  },
  nativeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  adBadge: {
    backgroundColor: '#f2b33d',
    color: '#1a0f0a',
    fontWeight: '800',
    fontSize: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  nativeTitle: { color: '#fff3e0', fontWeight: '700', fontSize: 15 },
  nativeBody: { color: '#d8c3a5', fontSize: 12, marginTop: 2 },
  nativeCta: {
    marginTop: 10,
    textAlign: 'center',
    backgroundColor: '#e8743b',
    color: '#fff',
    fontWeight: '800',
    paddingVertical: 8,
    borderRadius: 10,
    overflow: 'hidden',
  },
});
