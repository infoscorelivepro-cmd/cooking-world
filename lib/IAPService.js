// IAPService.js - Cooking World
// npx expo install expo-in-app-purchases
// or use RevenueCat: npx expo install react-native-purchases

/*
import * as InAppPurchases from 'expo-in-app-purchases';

const PRODUCTS = {
  weekly: 'cooking_world_weekly_299',
  monthly: 'cooking_world_monthly_1299',
  gems_small: 'cooking_world_gems_50',
  gems_medium: 'cooking_world_gems_150',
  gems_large: 'cooking_world_gems_400',
  coins_pack: 'cooking_world_coins_500',
};

class IAPService {
  async init() {
    await InAppPurchases.connectAsync();
    InAppPurchases.setPurchaseListener(({ responseCode, results }) => {
      if (responseCode === InAppPurchases.IAPResponseCode.OK) {
        results.forEach(purchase => this.handlePurchase(purchase));
      }
    });
  }

  async getProducts() {
    const { results } = await InAppPurchases.getProductsAsync(Object.values(PRODUCTS));
    return results;
  }

  async purchase(productId) {
    await InAppPurchases.purchaseItemAsync(productId);
  }

  async restore() {
    const { results } = await InAppPurchases.getPurchaseHistoryAsync();
    return results;
  }

  handlePurchase(purchase) {
    if (purchase.productId === PRODUCTS.weekly || purchase.productId === PRODUCTS.monthly) {
      // setNoAds(true)
    }
    InAppPurchases.finishTransactionAsync(purchase, true);
  }
}

export default new IAPService();
export { PRODUCTS };
*/

const PRODUCTS = {
  weekly: 'cooking_world_weekly_299',
  monthly: 'cooking_world_monthly_1299',
  gems50: 'cooking_world_gems_50',
  gems150: 'cooking_world_gems_150',
  gems400: 'cooking_world_gems_400',
  coins500: 'cooking_world_coins_500',
};

const IAPService = {
  init: async () => console.log('IAP ready'),
  purchase: async (id) => console.log('Purchase', id),
  restore: async () => [],
};

export default IAPService;
export { PRODUCTS };
