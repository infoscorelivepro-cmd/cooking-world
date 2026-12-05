// IAPService.js - Cooking World
// Acquisti reali con RevenueCat (react-native-purchases).
// - Abbonamenti Remove Ads (settimanale/mensile) -> entitlement "no_ads".
// - Gemme e monete -> prodotti consumabili.
// - Finché la chiave API in lib/config.js è un segnaposto, o in Expo Go,
//   gli acquisti sono disattivati e purchase() restituisce { success:false }.

import {
  REVENUECAT_API_KEY,
  ENTITLEMENT_NO_ADS,
  PRODUCTS,
  SUBSCRIPTIONS,
  PRODUCT_REWARDS,
  isPlaceholder,
} from './config';

let Purchases = null;
try {
  // eslint-disable-next-line global-require
  Purchases = require('react-native-purchases').default;
} catch (e) {
  Purchases = null; // Expo Go o web
}

class IAPServiceImpl {
  ready = false;
  noAds = false;
  products = {}; // id -> PurchasesStoreProduct
  listeners = new Set();

  get available() {
    return !!Purchases && this.ready;
  }

  async init() {
    if (this.ready) return;
    if (!Purchases || isPlaceholder(REVENUECAT_API_KEY)) {
      console.warn('[IAPService] RevenueCat non configurato: acquisti disattivati');
      return;
    }
    try {
      if (__DEV__) Purchases.setLogLevel(Purchases.LOG_LEVEL.DEBUG);
      Purchases.configure({ apiKey: REVENUECAT_API_KEY });
      this.ready = true;
      Purchases.addCustomerInfoUpdateListener((info) => this.applyCustomerInfo(info));
      this.applyCustomerInfo(await Purchases.getCustomerInfo());
      await this.loadProducts();
    } catch (e) {
      console.warn('[IAPService] init fallita', e);
    }
  }

  applyCustomerInfo(info) {
    const active = !!info?.entitlements?.active?.[ENTITLEMENT_NO_ADS];
    if (active !== this.noAds) {
      this.noAds = active;
      this.listeners.forEach((fn) => fn(active));
    }
  }

  // Avvisa quando cambia lo stato Remove Ads (acquisto, scadenza, ripristino).
  onNoAdsChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  async loadProducts() {
    const consumables = Object.values(PRODUCTS).filter((id) => !SUBSCRIPTIONS.includes(id));
    const [subs, items] = await Promise.all([
      Purchases.getProducts(SUBSCRIPTIONS, Purchases.PRODUCT_CATEGORY.SUBSCRIPTION),
      Purchases.getProducts(consumables, Purchases.PRODUCT_CATEGORY.NON_SUBSCRIPTION),
    ]);
    [...subs, ...items].forEach((p) => {
      // Su Android gli abbonamenti arrivano come "id:base-plan"
      const baseId = p.identifier.split(':')[0];
      this.products[baseId] = p;
    });
    return this.products;
  }

  // Prezzo localizzato dallo store (es. "2,99 €"), o null se non disponibile.
  getPrice(productId) {
    return this.products[productId]?.priceString ?? null;
  }

  // Acquista un prodotto. Ritorna:
  // { success, cancelled, noAds, reward: { gems?, coins? } }
  async purchase(productId) {
    if (!this.available) return { success: false, error: 'unavailable' };
    try {
      let product = this.products[productId];
      if (!product) {
        await this.loadProducts();
        product = this.products[productId];
      }
      if (!product) return { success: false, error: 'product_not_found' };
      const { customerInfo } = await Purchases.purchaseStoreProduct(product);
      this.applyCustomerInfo(customerInfo);
      return {
        success: true,
        noAds: this.noAds,
        reward: PRODUCT_REWARDS[productId] ?? null,
      };
    } catch (e) {
      if (e?.userCancelled) return { success: false, cancelled: true };
      console.warn('[IAPService] acquisto fallito', e);
      return { success: false, error: e?.message ?? 'unknown' };
    }
  }

  // Ripristina gli acquisti (obbligatorio su iOS). Ritorna { noAds }.
  async restore() {
    if (!this.available) return { noAds: false };
    try {
      this.applyCustomerInfo(await Purchases.restorePurchases());
    } catch (e) {
      console.warn('[IAPService] ripristino fallito', e);
    }
    return { noAds: this.noAds };
  }
}

const IAPService = new IAPServiceImpl();
export default IAPService;
export { PRODUCTS };
