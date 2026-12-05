import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, ScrollView, Alert, Modal } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AdService, { AdBanner, NativeAdCard } from './lib/AdService';
import IAPService, { PRODUCTS } from './lib/IAPService';

const COLORS = { bg: '#1a0f0a', surface: '#2a1810', gold: '#f5c518', orange: '#f97316', green: '#22c55e' };

const RECIPES = [
  { id: 1, name: 'Burger', ingredients: ['🍞','🥩','🧀'], icon: '🍔' },
  { id: 2, name: 'Pizza', ingredients: ['🫓','🍅','🧀'], icon: '🍕' },
  { id: 3, name: 'Salad', ingredients: ['🥬','🍅','🥒'], icon: '🥗' },
  { id: 4, name: 'Sushi', ingredients: ['🍚','🐟','🥑'], icon: '🍣' },
  { id: 5, name: 'Pasta', ingredients: ['🍝','🍅','🧀'], icon: '🍝' },
];

const ALL_ING = ['🍞','🥩','🧀','🫓','🍅','🥬','🥒','🍚','🐟','🥑','🍝','🌮','🍜','🥚','🥛','🍓'];

const LEVELS = Array.from({ length: 100 }, (_, i) => ({
  id: i + 1,
  recipes: [RECIPES[i % RECIPES.length], RECIPES[(i+1) % RECIPES.length]],
  time: Math.max(30, 60 - i),
  coins: 20 + i * 2,
}));

const WORLDS = [
  { id: 1, name: 'Street Food', icon: '🌮', from: 1, to: 10 },
  { id: 2, name: 'Italian Bistro', icon: '🍝', from: 11, to: 20 },
  { id: 3, name: 'Sushi Bar', icon: '🍣', from: 21, to: 30 },
  { id: 4, name: 'Fine Dining', icon: '🥩', from: 31, to: 40 },
  { id: 5, name: 'Dessert House', icon: '🍰', from: 41, to: 50 },
  { id: 6, name: 'Seafood Grill', icon: '🦞', from: 51, to: 60 },
  { id: 7, name: 'Bakery', icon: '🥐', from: 61, to: 70 },
  { id: 8, name: 'World Tour', icon: '🌍', from: 71, to: 80 },
  { id: 9, name: 'Breakfast Cafe', icon: '🍳', from: 81, to: 90 },
  { id: 10, name: 'BBQ House', icon: '🍖', from: 91, to: 100 },
];

export default function App() {
  const [screen, setScreen] = useState('home');
  const [coins, setCoins] = useState(500);
  const [gems, setGems] = useState(20);
  const [noAds, setNoAds] = useState(false);
  const [level, setLevel] = useState(1);
  const [unlocked, setUnlocked] = useState(1);
  const [shop, setShop] = useState(false);
  const [sub, setSub] = useState(false);
  const [win, setWin] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AdService.init();
    const unsub = IAPService.onNoAdsChange((v) => setNoAds(v));
    IAPService.init().then(() => {
      // RevenueCat è la fonte di verità per Remove Ads (gestisce anche le scadenze)
      if (IAPService.available) setNoAds(IAPService.noAds);
    });
    (async () => {
      try {
        const s = await AsyncStorage.getItem('cooking_world');
        if (s) {
          const d = JSON.parse(s);
          setUnlocked(d.unlocked || 1);
          setCoins(d.coins ?? 500);
          setGems(d.gems ?? 20);
          setNoAds(d.noAds || false);
        }
      } catch (e) {}
      setLoaded(true);
    })();
    return unsub;
  }, []);

  useEffect(() => { AdService.setNoAds(noAds); }, [noAds]);

  // Acquisto reale: la ricompensa arriva solo se lo store conferma il pagamento.
  const buy = async (productId) => {
    const res = await IAPService.purchase(productId);
    if (res.success) {
      if (res.reward?.gems) setGems(g => g + res.reward.gems);
      if (res.reward?.coins) setCoins(c => c + res.reward.coins);
      if (res.noAds) { setNoAds(true); setSub(false); }
    } else if (!res.cancelled) {
      Alert.alert('Acquisto non riuscito', res.error === 'unavailable' ? 'Gli acquisti non sono disponibili su questo dispositivo.' : 'Riprova più tardi.');
    }
  };

  const restore = async () => {
    const { noAds: restored } = await IAPService.restore();
    if (restored) { setNoAds(true); setSub(false); }
    Alert.alert('Ripristino acquisti', restored ? 'Remove Ads ripristinato.' : 'Nessun acquisto da ripristinare.');
  };

  const price = (id, fallback) => IAPService.getPrice(id) || fallback;

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem('cooking_world', JSON.stringify({ unlocked, coins, gems, noAds }));
  }, [unlocked, coins, gems, noAds, loaded]);

  const play = (l) => {
    if (l > unlocked) return Alert.alert('Locked');
    setLevel(l);
    setScreen('game');
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      {screen === 'home' && <Home coins={coins} gems={gems} noAds={noAds} onPlay={() => play(unlocked)} onLevels={() => setScreen('levels')} onShop={() => setShop(true)} onSub={() => setSub(true)} />}
      {screen === 'levels' && <Levels unlocked={unlocked} onSelect={play} onBack={() => setScreen('home')} />}
      {screen === 'game' && <Game data={LEVELS[level-1]} noAds={noAds} onWin={() => { if (level === unlocked && unlocked < 100) setUnlocked(u => u+1); setCoins(c => c + LEVELS[level-1].coins); setWin(true); }} onBack={() => setScreen('home')} onReward={() => setCoins(c => c+15)} />}

      <Modal visible={shop} transparent animationType="slide">
        <View style={styles.modalBg}><View style={styles.modal}>
          <Text style={styles.mTitle}>Shop</Text>
          <Text style={styles.balance}>🪙 {coins}  💎 {gems}</Text>
          <ShopRow t="50 Gems" p={price(PRODUCTS.gems50, '€0.99')} on={() => buy(PRODUCTS.gems50)} />
          <ShopRow t="150 Gems" p={price(PRODUCTS.gems150, '€2.99')} on={() => buy(PRODUCTS.gems150)} />
          <ShopRow t="400 Gems" p={price(PRODUCTS.gems400, '€6.99')} on={() => buy(PRODUCTS.gems400)} />
          <ShopRow t="500 Coins" p={price(PRODUCTS.coins500, '€0.99')} on={() => buy(PRODUCTS.coins500)} />
          <TouchableOpacity onPress={() => setShop(false)}><Text style={styles.close}>Close</Text></TouchableOpacity>
        </View></View>
      </Modal>

      <Modal visible={sub} transparent animationType="slide">
        <View style={styles.modalBg}><View style={styles.modal}>
          <Text style={styles.mTitle}>Remove Ads</Text>
          <TouchableOpacity style={styles.subBtn} onPress={() => buy(PRODUCTS.weekly)}>
            <Text style={styles.subPrice}>{price(PRODUCTS.weekly, '€2.99')} / week</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.subBtn, styles.subBest]} onPress={() => buy(PRODUCTS.monthly)}>
            <Text style={styles.best}>BEST</Text>
            <Text style={styles.subPrice}>{price(PRODUCTS.monthly, '€12.99')} / month</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={restore}><Text style={styles.close}>Restore purchases</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => setSub(false)}><Text style={styles.close}>Later</Text></TouchableOpacity>
        </View></View>
      </Modal>

      <Modal visible={win} transparent animationType="fade">
        <View style={styles.modalBg}><View style={styles.winBox}>
          <Text style={{ fontSize: 48 }}>👨‍🍳</Text>
          <Text style={styles.mTitle}>Delicious!</Text>
          <Text style={styles.reward}>+{LEVELS[level-1]?.coins || 20} Coins</Text>
          <TouchableOpacity style={styles.playBtn} onPress={() => { setWin(false); setScreen('levels'); AdService.onLevelCompleted(); }}>
            <Text style={styles.playTxt}>Continue</Text>
          </TouchableOpacity>
        </View></View>
      </Modal>
    </SafeAreaView>
  );
}

function Home({ coins, gems, noAds, onPlay, onLevels, onShop, onSub }) {
  return (
    <View style={styles.home}>
      <View style={styles.top}>
        <View style={styles.pill}><Text style={styles.pillTxt}>🪙 {coins}</Text></View>
        <View style={styles.pill}><Text style={styles.pillTxt}>💎 {gems}</Text></View>
        <TouchableOpacity onPress={onShop}><Text style={{ fontSize: 22 }}>🛒</Text></TouchableOpacity>
      </View>
      <Text style={styles.title}>COOKING</Text>
      <Text style={styles.titleGold}>WORLD</Text>
      <Text style={{ fontSize: 80, marginVertical: 16 }}>👨‍🍳</Text>
      <TouchableOpacity style={styles.playBtn} onPress={onPlay}><Text style={styles.playTxt}>▶ PLAY</Text></TouchableOpacity>
      <View style={styles.row}>
        <TouchableOpacity style={styles.menu} onPress={onLevels}><Text>📖</Text><Text style={styles.menuL}>Levels</Text></TouchableOpacity>
        <TouchableOpacity style={styles.menu} onPress={onShop}><Text>🛒</Text><Text style={styles.menuL}>Shop</Text></TouchableOpacity>
        {!noAds && <TouchableOpacity style={styles.menu} onPress={onSub}><Text>⭐</Text><Text style={styles.menuL}>Premium</Text></TouchableOpacity>}
      </View>
      <View style={styles.adArea}>
        <NativeAdCard />
        <AdBanner style={{ marginTop: 8 }} />
      </View>
    </View>
  );
}

function Levels({ unlocked, onSelect, onBack }) {
  return (
    <View style={{ flex: 1 }}>
      <View style={styles.top}>
        <TouchableOpacity onPress={onBack}><Text style={styles.back}>←</Text></TouchableOpacity>
        <Text style={styles.mTitle}>Restaurants</Text>
        <View style={{ width: 30 }} />
      </View>
      <ScrollView>
        {WORLDS.map(w => (
          <View key={w.id} style={{ marginBottom: 12 }}>
            <Text style={{ color: COLORS.gold, fontSize: 16, fontWeight: '700', marginLeft: 16 }}>{w.icon} {w.name}</Text>
            <View style={styles.gridL}>
              {LEVELS.filter(l => l.id >= w.from && l.id <= w.to).map(l => (
                <TouchableOpacity key={l.id} style={[styles.lvl, l.id > unlocked && styles.locked]} onPress={() => onSelect(l.id)}>
                  <Text style={styles.lvlN}>{l.id > unlocked ? '🔒' : l.id}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function Game({ data, noAds, onWin, onBack, onReward }) {
  const [orders, setOrders] = useState(data.recipes.map(r => ({ ...r, done: false })));
  const [plate, setPlate] = useState([]);
  const [time, setTime] = useState(data.time);

  useEffect(() => {
    if (time <= 0) return;
    const t = setInterval(() => setTime(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [time]);

  const serve = () => {
    const match = orders.find(o => !o.done && o.ingredients.length === plate.length && o.ingredients.every((ing, i) => ing === plate[i]));
    if (match) {
      setOrders(prev => prev.map(o => o.id === match.id ? { ...o, done: true } : o));
      setPlate([]);
      if (orders.filter(o => o.id !== match.id && !o.done).length === 0) setTimeout(onWin, 200);
    } else {
      Alert.alert('Wrong');
      setPlate([]);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.top}>
        <TouchableOpacity onPress={onBack}><Text style={styles.back}>←</Text></TouchableOpacity>
        <Text style={styles.mTitle}>Level {data.id}</Text>
        <Text style={{ color: COLORS.gold }}>⏱ {time}s</Text>
      </View>
      <View style={styles.orders}>
        {orders.map(o => <View key={o.id} style={[styles.order, o.done && { opacity: 0.3 }]}><Text style={{ fontSize: 28 }}>{o.icon}</Text></View>)}
      </View>
      <View style={styles.plate}>
        <View style={styles.plateRow}>{plate.map((p, i) => <Text key={i} style={{ fontSize: 28 }}>{p}</Text>)}</View>
        <TouchableOpacity style={styles.serveBtn} onPress={serve}><Text style={{ color: '#fff', fontWeight: '700' }}>Serve</Text></TouchableOpacity>
      </View>
      <ScrollView horizontal style={styles.ings}>
        {ALL_ING.map((ing, i) => <TouchableOpacity key={i} style={styles.ing} onPress={() => plate.length < 3 && setPlate(p => [...p, ing])}><Text style={{ fontSize: 24 }}>{ing}</Text></TouchableOpacity>)}
      </ScrollView>
      <TouchableOpacity style={styles.rew} onPress={async () => {
        const ok = await AdService.showRewarded(() => { setTime(t => t+10); onReward(); });
        if (!ok) Alert.alert('Video non disponibile', 'Riprova tra qualche secondo.');
      }}><Text style={{ color: '#fff' }}>▶ +10s</Text></TouchableOpacity>
      <View style={{ flex: 1 }} />
      <AdBanner />
    </View>
  );
}

const ShopRow = ({ t, p, on }) => (
  <TouchableOpacity style={styles.shopR} onPress={on}><Text style={{ color: '#fff' }}>{t}</Text><Text style={{ color: COLORS.gold }}>{p}</Text></TouchableOpacity>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  home: { flex: 1, alignItems: 'center', paddingTop: 20 },
  top: { flexDirection: 'row', width: '100%', paddingHorizontal: 16, alignItems: 'center', justifyContent: 'space-between' },
  pill: { backgroundColor: COLORS.surface, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  pillTxt: { color: '#fff', fontWeight: '700' },
  title: { fontSize: 36, fontWeight: '900', color: '#fff', letterSpacing: 4, marginTop: 30 },
  titleGold: { fontSize: 42, fontWeight: '900', color: COLORS.gold },
  playBtn: { backgroundColor: COLORS.orange, paddingHorizontal: 50, paddingVertical: 14, borderRadius: 12, marginTop: 10 },
  playTxt: { color: '#fff', fontSize: 18, fontWeight: '800' },
  row: { flexDirection: 'row', gap: 12, marginTop: 20 },
  menu: { backgroundColor: COLORS.surface, padding: 14, borderRadius: 12, alignItems: 'center', minWidth: 70 },
  menuL: { color: '#aaa', fontSize: 11, marginTop: 4 },
  adArea: { position: 'absolute', bottom: 8, left: 16, right: 16 },
  gridL: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', padding: 8 },
  lvl: { width: 50, height: 50, margin: 4, backgroundColor: COLORS.surface, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.orange },
  locked: { opacity: 0.3 },
  lvlN: { color: '#fff', fontWeight: '700' },
  orders: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginVertical: 12 },
  order: { backgroundColor: COLORS.surface, padding: 10, borderRadius: 10 },
  plate: { alignItems: 'center', marginVertical: 10 },
  plateRow: { flexDirection: 'row', gap: 8, minHeight: 40 },
  serveBtn: { backgroundColor: COLORS.green, paddingHorizontal: 30, paddingVertical: 10, borderRadius: 10, marginTop: 8 },
  ings: { maxHeight: 60, marginVertical: 8 },
  ing: { backgroundColor: COLORS.surface, width: 50, height: 50, marginHorizontal: 4, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  rew: { backgroundColor: COLORS.orange, padding: 12, borderRadius: 10, alignItems: 'center', margin: 10 },
  back: { color: '#fff', fontSize: 24 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#3d2418', padding: 24, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  mTitle: { color: '#fff', fontSize: 20, fontWeight: '800', textAlign: 'center' },
  balance: { color: '#888', textAlign: 'center', marginVertical: 8 },
  shopR: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#2a1810', padding: 12, borderRadius: 8, marginBottom: 6 },
  close: { color: '#666', textAlign: 'center', marginTop: 10 },
  subBtn: { backgroundColor: '#2a1810', padding: 14, borderRadius: 10, alignItems: 'center', marginVertical: 4 },
  subBest: { borderWidth: 2, borderColor: COLORS.gold },
  best: { color: COLORS.gold, fontSize: 10 },
  subPrice: { color: '#fff', fontSize: 16, fontWeight: '700' },
  winBox: { backgroundColor: '#3d2418', margin: 24, padding: 24, borderRadius: 16, alignItems: 'center' },
  reward: { color: COLORS.gold, marginVertical: 8 },
});
