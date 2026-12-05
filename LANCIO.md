# Cooking World: guida al lancio

## 1. Cosa compilare

| Dove | Cosa | Valore attuale |
|---|---|---|
| `app.json` → plugin `react-native-google-mobile-ads` | `androidAppId`, `iosAppId` (AdMob → App → Impostazioni app) | App ID di **test** di Google |
| `lib/config.js` → `AD_UNITS_ANDROID` / `AD_UNITS_IOS` | ID unità banner, native, interstitial, rewarded | `ca-app-pub-XXXX/...` → usa annunci di test |
| `lib/config.js` → `REVENUECAT_API_KEY` | Chiavi pubbliche RevenueCat (`goog_...`, `appl_...`) | `XXXX` → acquisti disattivati |
| `lib/config.js` → `PRODUCTS` | ID prodotti negli store | `cooking_world_*` |
| `app.json` → `ios.bundleIdentifier`, `android.package` | Identificativo definitivo dell'app (non si cambia dopo la pubblicazione) | `com.cookingworld.game` |

Finché un ID resta segnaposto l'app **non si rompe**: mostra annunci di test e disattiva gli acquisti.

## 2. RevenueCat (una volta)

1. Crea un progetto su app.revenuecat.com e aggiungi le app Android e iOS.
2. Collega Play Console (service account) e App Store Connect (chiave In-App Purchase).
3. Crea nei due store i prodotti con gli ID di `lib/config.js`:
   - abbonamenti: `cooking_world_weekly_299` (€2,99/settimana), `cooking_world_monthly_1299` (€12,99/mese)
   - consumabili: `cooking_world_gems_50`, `cooking_world_gems_150`, `cooking_world_gems_400`, `cooking_world_coins_500`
4. In RevenueCat crea l'entitlement **`no_ads`** e assegnagli i due abbonamenti.
5. Copia le chiavi API pubbliche in `lib/config.js`.

## 3. Build con EAS

```powershell
npm install -g eas-cli
eas login
eas init            # collega il progetto al tuo account Expo
npm run build:preview   # APK Android da installare sul telefono per i test
npm run build:android   # AAB per il Play Store
npm run build:ios       # build per App Store (serve Apple Developer)
npm run submit:android  # invia al Play Store (traccia "internal", bozza)
npm run submit:ios      # invia a App Store Connect / TestFlight
```

Nota: AdMob e RevenueCat sono moduli nativi, quindi **non funzionano in Expo Go**. Per provarli serve una build (`build:preview` o il profilo `development` con `npx expo start --dev-client`). In Expo Go il gioco funziona lo stesso, senza annunci né acquisti.

## 4. Prima della pubblicazione

- Icona (`icon`, 1024×1024) e splash in `app.json`.
- Privacy policy online (obbligatoria per annunci e acquisti) e link nello store.
- Play Console: modulo "Sicurezza dei dati" e "Contiene annunci".
- App Store: "App Privacy" e bottone **Ripristina acquisti** nello shop (`IAPService.restore()`).
- AdMob: messaggio GDPR (Privacy e messaggi → GDPR) da creare e pubblicare, altrimenti in UE non vengono serviti annunci.
