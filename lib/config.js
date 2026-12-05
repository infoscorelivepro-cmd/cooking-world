// config.js - Cooking World
// Tutti gli ID e le chiavi da compilare prima della pubblicazione.
// Finché un valore resta con "XXXX", l'app usa gli annunci di TEST di Google
// e gli acquisti restano disattivati (nessun addebito possibile).

import { Platform } from 'react-native';

// ---------------------------------------------------------------------------
// AdMob - unità pubblicitarie (AdMob > App > Unità pubblicitarie)
// Gli App ID (ca-app-pub-...~...) vanno in app.json, nel plugin
// "react-native-google-mobile-ads".
// ---------------------------------------------------------------------------
const AD_UNITS_ANDROID = {
  banner: 'ca-app-pub-XXXX/banner-android',
  native: 'ca-app-pub-XXXX/native-android',
  interstitial: 'ca-app-pub-XXXX/interstitial-android',
  rewarded: 'ca-app-pub-XXXX/rewarded-android',
};

const AD_UNITS_IOS = {
  banner: 'ca-app-pub-XXXX/banner-ios',
  native: 'ca-app-pub-XXXX/native-ios',
  interstitial: 'ca-app-pub-XXXX/interstitial-ios',
  rewarded: 'ca-app-pub-XXXX/rewarded-ios',
};

export const AD_UNITS = Platform.OS === 'ios' ? AD_UNITS_IOS : AD_UNITS_ANDROID;

// Interstitial ogni N livelli completati.
export const INTERSTITIAL_EVERY_N_LEVELS = 3;

// Secondi bonus dati dal video rewarded.
export const REWARDED_BONUS_SECONDS = 10;

// ---------------------------------------------------------------------------
// RevenueCat - chiavi API pubbliche (RevenueCat > Project > API keys)
// ---------------------------------------------------------------------------
export const REVENUECAT_API_KEY = Platform.select({
  ios: 'appl_XXXX',
  android: 'goog_XXXX',
  default: '',
});

// Entitlement RevenueCat che sblocca "Remove Ads".
export const ENTITLEMENT_NO_ADS = 'no_ads';

// ---------------------------------------------------------------------------
// ID prodotti negli store (devono essere identici in Play Console,
// App Store Connect e RevenueCat).
// ---------------------------------------------------------------------------
export const PRODUCTS = {
  weekly: 'cooking_world_weekly_299',
  monthly: 'cooking_world_monthly_1299',
  gems50: 'cooking_world_gems_50',
  gems150: 'cooking_world_gems_150',
  gems400: 'cooking_world_gems_400',
  coins500: 'cooking_world_coins_500',
};

export const SUBSCRIPTIONS = [PRODUCTS.weekly, PRODUCTS.monthly];

// Cosa riceve il giocatore per ogni acquisto consumabile.
export const PRODUCT_REWARDS = {
  [PRODUCTS.gems50]: { gems: 50 },
  [PRODUCTS.gems150]: { gems: 150 },
  [PRODUCTS.gems400]: { gems: 400 },
  [PRODUCTS.coins500]: { coins: 500 },
};

export const isPlaceholder = (value) => !value || value.includes('XXXX');
