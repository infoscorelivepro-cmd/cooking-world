import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, ScrollView, Alert, Modal } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AdService from './lib/AdService';
import IAPService, { PRODUCTS } from './lib/IAPService';

const COLORS = { bg: '#1a0f0a', surface: '#2a1810', gold: '#f5c518', orange: '#f97316', green: '#22c55e' };

const RECIPES = [
  { id: 1, name: 'Burger', ingredients: ['\ud83c\udf5e','\ud83e\udd69','\ud83e\uddc0'], icon: '\ud83c\udf54' },
  { id: 2, name: 'Pizza', ingredients: ['\ud83e\uded3','\ud83c\udf45','\ud83e\uddc0'], icon: '\ud83c\udf55' },
  { id: 3, name: 'Salad', ingredients: ['\ud83e\udd6c','\ud83c\udf45','\ud83e\udd52'], icon: '\ud83e\udd57' },
  { id: 4, name: 'Sushi', ingredients: ['\ud83c\udf5a','\ud83d\udc1f','\ud83e\udd51'], icon: '\ud83c\udf63' },
  { id: 5, name: 'Pasta', ingredients: ['\ud83c\udf5d','\ud83c\udf45','\ud83e\uddc0'], icon: '\ud83c\udf5d' },
];

const ALL_ING = ['\ud83c\udf5e','\ud83e\udd69','\ud83e\uddc0','\ud83e\uded3','\ud83c\udf45','\ud83e\udd6c','\ud83e\udd52','\ud83c\udf5a','\ud83d\udc1f','\ud83e\udd51','\ud83c\udf5d','\ud83c\udf2e','\ud83c\udf5c','\ud83e\udd5a','\ud83e\udd5b','\ud83c\udf53'];

const LEVELS = Array.from({ length: 100 }, (_, i) => ({
  id: i + 1,
  recipes: [RECIPES[i % RECIPES.length], RECIPES[(i+1) % RECIPES.length]],
  time: Math.max(30, 60 - i),
  coins: 20 + i * 2,
}));

const WORLDS = [
  { id: 1, name: 'Street Food', icon: '\ud83c\udf2e', from: 1, to: 10 },
  { id: 2, name: 'Italian Bistro', icon: '\ud83c\udf5d', from: 11, to: 20 },
  { id: 3, name: 'Sushi Bar', icon: '\ud83c\udf63', from: 21, to: 30 },
  { id: 4, name: 'Fine Dining', icon: '\ud83e\udd69', from: 31, to: 40 },
  { id: 5, name: 'Dessert House', icon: '\ud83c\udf70', from: 41, to: 50 },
  { id: 6, name: 'Seafood Grill', icon: '\ud83e\udd9e', from: 51, to: 60 },
  { id: 7, name: 'Bakery', icon: '\ud83e\udd50', from: 61, to: 70 },
  { id: 8, name: 'World Tour', icon: '\ud83c\udf0d', from: 71, to: 80 },
  { id: 9, name: 'Breakfast Cafe', icon: '\ud83c\udf73', from: 81, to: 90 },
  { id: 10, name: 'BBQ House', icon: '\ud83c\udf56', from: 91, to: 100 },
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
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem('cooking_world', JSON.stringify({ unlocked, coins, gems, noAds }));
  }, [unlocked, coins, gems, noAds, loaded]);

  const play = (l) => {
    if (l > unlocked) return Alert.alert('Locked');
    if (!noAds && l > 1 && l % 3 === 0) AdService.showInterstitial();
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
          <Text style={styles.balance}>\ud83e\ude99 {coins}  \ud83d\udc8e {gems}</Text>
          <ShopRow t="50 Gems" p="\u20ac0.99" on={() => { IAPService.purchase(PRODUCTS.gems50); setGems(g => g+50); }} />
          <ShopRow t="150 Gems" p="\u20ac2.99" on={() => { IAPService.purchase(PRODUCTS.gems150); setGems(g => g+150); }} />
          <ShopRow t="500 Coins" p="\u20ac0.99" on={() => { IAPService.purchase(PRODUCTS.coins500); setCoins(c => c+500); }} />
          <TouchableOpacity onPress={() => setShop(false)}><Text style={styles.close}>Close</Text></TouchableOpacity>
        </View></View>
      </Modal>

      <Modal visible={sub} transparent animationType="slide">
        <View style={styles.modalBg}><View style={styles.modal}>
          <Text style={styles.mTitle}>Remove Ads</Text>
          <TouchableOpacity style={styles.subBtn} onPress={() => { IAPService.purchase(PRODUCTS.weekly); setNoAds(true); setSub(false); }}>
            <Text style={styles.subPrice}>\u20ac2.99 / week</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.subBtn, styles.subBest]} onPress={() => { IAPService.purchase(PRODUCTS.monthly); setNoAds(true); setSub(false); }}>
            <Text style={styles.best}>BEST</Text>
            <Text style={styles.subPrice}>\u20ac12.99 / month</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setSub(false)}><Text style={styles.close}>Later</Text></TouchableOpacity>
        </View></View>
      </Modal>

      <Modal visible={win} transparent animationType="fade">
        <View style={styles.modalBg}><View style={styles.winBox}>
          <Text style={{ fontSize: 48 }}>\ud83d\udc68\u200d\ud83c\udf73</Text>
          <Text style={styles.mTitle}>Delicious!</Text>
          <Text style={styles.reward}>+{LEVELS[level-1]?.coins || 20} Coins</Text>
          <TouchableOpacity style={styles.playBtn} onPress={() => { setWin(false); setScreen('levels'); }}>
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
        <View style={styles.pill}><Text style={styles.pillTxt}>\ud83e\ude99 {coins}</Text></View>
        <View style={styles.pill}><Text style={styles.pillTxt}>\ud83d\udc8e {gems}</Text></View>
        <TouchableOpacity onPress={onShop}><Text style={{ fontSize: 22 }}>\ud83d\uded2</Text></TouchableOpacity>
      </View>
      <Text style={styles.title}>COOKING</Text>
      <Text style={styles.titleGold}>WORLD</Text>
      <Text style={{ fontSize: 80, marginVertical: 16 }}>\ud83d\udc68\u200d\ud83c\udf73</Text>
      <TouchableOpacity style={styles.playBtn} onPress={onPlay}><Text style={styles.playTxt}>\u25b6 PLAY</Text></TouchableOpacity>
      <View style={styles.row}>
        <TouchableOpacity style={styles.menu} onPress={onLevels}><Text>\ud83d\udcd6</Text><Text style={styles.menuL}>Levels</Text></TouchableOpacity>
        <TouchableOpacity style={styles.menu} onPress={onShop}><Text>\ud83d\uded2</Text><Text style={styles.menuL}>Shop</Text></TouchableOpacity>
        {!noAds && <TouchableOpacity style={styles.menu} onPress={onSub}><Text>\u2b50</Text><Text style={styles.menuL}>Premium</Text></TouchableOpacity>}
      </View>
      {!noAds && <View style={styles.native}><Text style={styles.adB}>Ad</Text><Text style={{ color: '#fff' }}>Cooking World Pro</Text></View>}
    </View>
  );
}

function Levels({ unlocked, onSelect, onBack }) {
  return (
    <View style={{ flex: 1 }}>
      <View style={styles.top}>
        <TouchableOpacity onPress={onBack}><Text style={styles.back}>\u2190</Text></TouchableOpacity>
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
                  <Text style={styles.lvlN}>{l.id > unlocked ? '\ud83d\udd12' : l.id}</Text>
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
        <TouchableOpacity onPress={onBack}><Text style={styles.back}>\u2190</Text></TouchableOpacity>
        <Text style={styles.mTitle}>Level {data.id}</Text>
        <Text style={{ color: COLORS.gold }}>\u23f1 {time}s</Text>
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
      {!noAds && <TouchableOpacity style={styles.rew} onPress={() => AdService.showRewarded(() => { setTime(t => t+10); onReward(); })}><Text style={{ color: '#fff' }}>\u25b6 +10s</Text></TouchableOpacity>}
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
  native: { position: 'absolute', bottom: 16, left: 16, right: 16, backgroundColor: COLORS.surface, padding: 12, borderRadius: 10 },
  adB: { fontSize: 9, color: '#555' },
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
