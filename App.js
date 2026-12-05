import React, { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts, Fredoka_500Medium, Fredoka_600SemiBold, Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import AdService from './lib/AdService';
import IAPService, { PRODUCTS } from './lib/IAPService';
import SoundService from './lib/SoundService';
import { COLORS } from './src/theme';
import { LEVELS } from './src/data';
import {
  addProgress, claimDaily, claimableMissions, dailyStatus, freshMissions, leaderboard, playerScore,
} from './src/meta';
import Home from './src/screens/Home';
import Levels from './src/screens/Levels';
import Game from './src/screens/Game';
import {
  DailyModal, LeaderboardModal, MissionsModal, PremiumModal, SettingsModal, ShopModal, WinModal,
} from './src/components/Modals';

const SAVE_KEY = 'cooking_world';

export default function App() {
  const [fontsLoaded] = useFonts({ Fredoka_500Medium, Fredoka_600SemiBold, Fredoka_700Bold });
  // Progressi salvati
  const [unlocked, setUnlocked] = useState(1);
  const [coins, setCoins] = useState(500);
  const [gems, setGems] = useState(20);
  const [noAds, setNoAds] = useState(false);
  const [stars, setStars] = useState({});
  const [sound, setSound] = useState(true);
  const [haptics, setHaptics] = useState(true);
  const [daily, setDaily] = useState({ last: null, streak: 0 });
  const [missions, setMissions] = useState(freshMissions(null));
  const [loaded, setLoaded] = useState(false);

  // Navigazione e finestre
  const [screen, setScreen] = useState('home');
  const [levelId, setLevelId] = useState(1);
  const [gameKey, setGameKey] = useState(0);
  const [modal, setModal] = useState(null); // shop | premium | daily | missions | ranking | settings
  const [win, setWin] = useState(null);

  // ------------------------------------------------------------- avvio
  useEffect(() => {
    SoundService.init();
    AdService.init();
    const unsub = IAPService.onNoAdsChange((v) => setNoAds(v));
    IAPService.init().then(() => {
      // RevenueCat è la fonte di verità per Remove Ads (gestisce anche le scadenze)
      if (IAPService.available) setNoAds(IAPService.noAds);
    });
    (async () => {
      try {
        const s = await AsyncStorage.getItem(SAVE_KEY);
        if (s) {
          const d = JSON.parse(s);
          setUnlocked(d.unlocked || 1);
          setCoins(d.coins ?? 500);
          setGems(d.gems ?? 20);
          setNoAds(d.noAds || false);
          setStars(d.stars || {});
          setSound(d.sound ?? true);
          setHaptics(d.haptics ?? true);
          setDaily(d.daily || { last: null, streak: 0 });
          setMissions(freshMissions(d.missions));
          if (dailyStatus(d.daily).canClaim) setModal('daily');
        } else {
          setModal('daily');
        }
      } catch (e) {}
      setLoaded(true);
    })();
    return unsub;
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(SAVE_KEY, JSON.stringify({
      unlocked, coins, gems, noAds, stars, sound, haptics, daily, missions,
    }));
  }, [unlocked, coins, gems, noAds, stars, sound, haptics, daily, missions, loaded]);

  useEffect(() => { AdService.setNoAds(noAds); }, [noAds]);
  useEffect(() => { SoundService.setEnabled(sound); }, [sound]);
  useEffect(() => { SoundService.setHaptics(haptics); }, [haptics]);

  const progress = (key, n = 1) => setMissions((m) => addProgress(m, key, n));
  const give = (r) => {
    if (r?.coins) { setCoins((c) => c + r.coins); progress('coins', r.coins); }
    if (r?.gems) setGems((g) => g + r.gems);
  };

  // ------------------------------------------------------------- gioco
  const startLevel = (id) => {
    if (id > unlocked) return;
    setWin(null);
    setLevelId(id);
    setGameKey((k) => k + 1);
    setScreen('game');
  };

  const onWin = ({ stars: st, timeLeft, mistakes }) => {
    const level = LEVELS[levelId - 1];
    const earned = level.coins + st * 10;
    SoundService.play('win');
    setCoins((c) => c + earned);
    setStars((s) => ({ ...s, [levelId]: Math.max(s[levelId] || 0, st) }));
    if (levelId === unlocked) setUnlocked((u) => Math.min(101, u + 1));
    setMissions((m) => {
      let x = addProgress(m, 'levels');
      x = addProgress(x, 'coins', earned);
      if (st === 3) x = addProgress(x, 'stars3');
      if (mistakes === 0) x = addProgress(x, 'perfect');
      return x;
    });
    setWin({ stars: st, timeLeft, mistakes, coins: earned });
  };

  const afterWin = (next) => {
    setWin(null);
    AdService.onLevelCompleted(); // interstitial ogni 3 livelli (se non Remove Ads)
    if (next && levelId < 100) startLevel(levelId + 1);
    else setScreen('levels');
  };

  const spendGems = (n) => {
    if (gems < n) { setModal('shop'); return false; }
    setGems((g) => g - n);
    return true;
  };

  // ------------------------------------------------------------- acquisti
  const price = (id, fallback) => IAPService.getPrice(id) || fallback;

  // La ricompensa arriva solo se lo store conferma il pagamento.
  const buy = async (productId) => {
    const res = await IAPService.purchase(productId);
    if (res.success) {
      SoundService.play('coin');
      give(res.reward);
      if (res.noAds) { setNoAds(true); setModal(null); }
    } else if (!res.cancelled) {
      Alert.alert(
        'Purchase not available',
        res.error === 'unavailable'
          ? 'In-app purchases are not available in this version of the app.'
          : 'Something went wrong. Please try again later.',
      );
    }
  };

  const restore = async () => {
    const { noAds: restored } = await IAPService.restore();
    if (restored) setNoAds(true);
    Alert.alert('Restore purchases', restored ? 'Remove Ads restored!' : 'No purchases to restore.');
  };

  const watchForCoins = async () => {
    const ok = await AdService.showRewarded(() => { give({ coins: 25 }); progress('videos'); });
    if (ok) SoundService.play('coin');
    else Alert.alert('Video not ready', 'Please try again in a few seconds.');
  };

  const gemsToCoins = () => {
    if (gems < 10) return Alert.alert('Not enough gems');
    setGems((g) => g - 10);
    give({ coins: 300 });
    SoundService.play('coin');
    return null;
  };

  // ------------------------------------------------------------- meta
  const dStatus = dailyStatus(daily);
  const claimDailyReward = () => {
    const res = claimDaily(daily);
    if (!res) return;
    give(res.reward);
    setDaily(res.daily);
    setTimeout(() => setModal(null), 600);
  };

  const claimMission = (m) => {
    setMissions((x) => ({ ...freshMissions(x), claimed: [...freshMissions(x).claimed, m.key] }));
    give(m.reward);
  };

  const rows = useMemo(() => leaderboard(playerScore(stars, unlocked)), [stars, unlocked]);
  const close = () => setModal(null);

  if (!loaded || !fontsLoaded) return <View style={styles.root} />;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        {screen === 'home' && (
          <Home
            coins={coins} gems={gems} noAds={noAds} unlocked={unlocked} stars={stars}
            dailyReady={dStatus.canClaim} missionsReady={claimableMissions(missions)}
            onPlay={() => startLevel(Math.min(unlocked, 100))}
            onLevels={() => setScreen('levels')}
            onShop={() => setModal('shop')}
            onPremium={() => setModal('premium')}
            onDaily={() => setModal('daily')}
            onMissions={() => setModal('missions')}
            onLeaderboard={() => setModal('ranking')}
            onSettings={() => setModal('settings')}
          />
        )}
        {screen === 'levels' && (
          <Levels unlocked={unlocked} stars={stars} onSelect={startLevel} onBack={() => setScreen('home')} />
        )}
        {screen === 'game' && (
          <Game
            key={gameKey}
            level={LEVELS[levelId - 1]}
            gems={gems}
            onWin={onWin}
            onBack={() => setScreen('levels')}
            onRetry={() => startLevel(levelId)}
            onSpendGems={spendGems}
            onVideoWatched={() => progress('videos')}
            onDishServed={() => progress('dishes')}
          />
        )}

        <WinModal visible={!!win} result={win} hasNext={levelId < 100} onNext={() => afterWin(true)} onLevels={() => afterWin(false)} />
        <ShopModal visible={modal === 'shop'} coins={coins} gems={gems} price={price} P={PRODUCTS} onBuy={buy} onClose={close} onWatchVideo={watchForCoins} onGemsToCoins={gemsToCoins} />
        <PremiumModal visible={modal === 'premium'} price={price} P={PRODUCTS} onBuy={buy} onRestore={restore} onClose={close} />
        <DailyModal visible={modal === 'daily'} status={dStatus} onClaim={claimDailyReward} onClose={close} />
        <MissionsModal visible={modal === 'missions'} missions={missions} onClaim={claimMission} onClose={close} />
        <LeaderboardModal visible={modal === 'ranking'} rows={rows} onClose={close} />
        <SettingsModal visible={modal === 'settings'} sound={sound} haptics={haptics} onSound={setSound} onHaptics={setHaptics} onRestore={restore} onClose={close} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#ff9a3c' },
});
