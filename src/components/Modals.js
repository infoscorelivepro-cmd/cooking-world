import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CANDY, COLORS, F, outline, shadow } from '../theme';
import { Btn, Panel, Ribbon, Sheet, T } from './ui';
import OutlineText from './Logo';
import Pop from './Pop';
import Confetti from './Confetti';
import { DAILY_REWARDS, missionsForToday, freshMissions } from '../meta';

const rewardText = (r) => [r.coins ? `🪙${r.coins}` : null, r.gems ? `💎${r.gems}` : null].filter(Boolean).join(' ');

// ------------------------------------------------------------------ Vittoria
export function WinModal({ visible, result, onNext, onLevels, hasNext }) {
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!visible) return;
    Animated.loop(Animated.timing(spin, { toValue: 1, duration: 9000, easing: Easing.linear, useNativeDriver: true })).start();
  }, [visible]);
  if (!result) return null;
  const title = result.stars === 3 ? 'PERFECT!' : result.stars === 2 ? 'DELICIOUS!' : 'WELL DONE!';
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.center}>
        <Animated.View style={[styles.rays, { transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }]}>
          {Array.from({ length: 14 }, (_, i) => <View key={i} style={[styles.ray, { transform: [{ rotate: `${i * (360 / 14)}deg` }] }]} />)}
        </Animated.View>
        <Confetti />
        <Pop style={{ alignSelf: 'stretch' }}>
          <View style={{ marginTop: 30 }}>
            <Panel style={{ paddingTop: 34 }}>
              <View style={styles.starsRow}>
                {[1, 2, 3].map((i) => (
                  <Pop key={i} delay={300 + i * 280} from={0}>
                    <Text style={[styles.star, i === 2 && styles.starMid, i > result.stars && styles.starOff]}>⭐</Text>
                  </Pop>
                ))}
              </View>
              <Pop delay={1200}>
                <View style={styles.rewardBox}>
                  <Text style={{ fontSize: 34 }}>🪙</Text>
                  <OutlineText text={`+${result.coins}`} size={36} color={COLORS.gold} width={3} depth={4} />
                </View>
              </Pop>
              <T style={styles.winSub}>⏱ {result.timeLeft}s left   ·   ❌ {result.mistakes} mistakes</T>
              {hasNext ? <Btn big title="NEXT ▶" onPress={onNext} color="green" style={{ marginTop: 14 }} /> : null}
              <Btn small title="🗺️ Levels" onPress={onLevels} color="blue" style={{ marginTop: 12, alignSelf: 'center', width: 160 }} />
            </Panel>
            <Ribbon title={title} color="gold" style={styles.winRibbon} />
          </View>
        </Pop>
      </View>
    </Modal>
  );
}

// ---------------------------------------------------------------------- Shop
function ShopCard({ icon, title, sub, price, onPress, best, color = 'green' }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, best && styles.bestCard, pressed && { transform: [{ scale: 0.96 }] }]}>
      {best ? <View style={styles.bestTag}><Text style={styles.bestTxt}>BEST VALUE</Text></View> : null}
      <Text style={{ fontSize: 40 }}>{icon}</Text>
      <T b style={styles.cardTitle}>{title}</T>
      {sub ? <T style={styles.cardSub}>{sub}</T> : null}
      <LinearGradient colors={CANDY[color].slice(0, 2)} style={styles.priceBtn}>
        <Text style={[styles.priceTxt, outline(CANDY[color][2], 2)]}>{price}</Text>
      </LinearGradient>
    </Pressable>
  );
}

export function ShopModal({ visible, coins, gems, price, onBuy, onClose, onWatchVideo, onGemsToCoins, P }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Sheet title="SHOP" color="green" onClose={onClose}>
        <View style={styles.balance}>
          <T b style={styles.balanceTxt}>🪙 {coins}</T>
          <T b style={styles.balanceTxt}>💎 {gems}</T>
        </View>
        <ScrollView style={{ maxHeight: 460 }} contentContainerStyle={styles.grid}>
          <ShopCard icon="💎" title="50 Gems" price={price(P.gems50, '€0.99')} onPress={() => onBuy(P.gems50)} />
          <ShopCard icon="💎💎" title="150 Gems" sub="+20% bonus" price={price(P.gems150, '€2.99')} onPress={() => onBuy(P.gems150)} />
          <ShopCard icon="💰" title="400 Gems" sub="+60% bonus" price={price(P.gems400, '€6.99')} onPress={() => onBuy(P.gems400)} best />
          <ShopCard icon="🪙" title="500 Coins" price={price(P.coins500, '€0.99')} onPress={() => onBuy(P.coins500)} />
          <ShopCard icon="🎬" title="25 Coins" sub="Watch a video" price="FREE" color="blue" onPress={onWatchVideo} />
          <ShopCard icon="🔁" title="300 Coins" sub="Trade gems" price="💎 10" color="purple" onPress={onGemsToCoins} />
        </ScrollView>
      </Sheet>
    </Modal>
  );
}

// ----------------------------------------------------------------- Remove Ads
export function PremiumModal({ visible, price, onBuy, onRestore, onClose, P }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Sheet title="NO ADS" color="purple" onClose={onClose}>
        <Text style={{ fontSize: 60, textAlign: 'center' }}>🚫📺</Text>
        <T style={styles.sub}>No banners, no interstitials.{'\n'}Bonus videos stay available whenever you want them.</T>
        <View style={styles.grid}>
          <ShopCard icon="📅" title="Weekly" sub="Cancel anytime" price={`${price(P.weekly, '€2.99')}`} color="purple" onPress={() => onBuy(P.weekly)} />
          <ShopCard icon="🗓️" title="Monthly" sub="Save 15%+" price={`${price(P.monthly, '€12.99')}`} color="purple" onPress={() => onBuy(P.monthly)} best />
        </View>
        <T style={styles.legal}>Subscriptions renew automatically until cancelled in your App Store / Google Play account settings.</T>
        <Pressable onPress={onRestore}><T b style={styles.restore}>Restore purchases</T></Pressable>
      </Sheet>
    </Modal>
  );
}

// -------------------------------------------------------------- Daily Reward
export function DailyModal({ visible, status, onClaim, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Sheet title="DAILY GIFT" color="pink" onClose={onClose}>
        <T style={styles.sub}>Come back every day to grow your streak!</T>
        <View style={styles.dailyGrid}>
          {DAILY_REWARDS.map((r, i) => {
            const claimed = i < status.day;
            const today = status.canClaim && i === status.day;
            return (
              <View key={i} style={[styles.day, i === 6 && styles.dayBig, today && styles.dayToday, claimed && styles.dayClaimed]}>
                <T b style={[styles.dayLbl, today && { color: '#fff' }]}>Day {i + 1}</T>
                <Text style={{ fontSize: i === 6 ? 40 : 28 }}>{claimed ? '✅' : i === 6 ? '🎁' : r.gems ? '💎' : '🪙'}</Text>
                <T b style={[styles.dayReward, today && { color: '#fff' }]}>{rewardText(r)}</T>
              </View>
            );
          })}
        </View>
        {status.canClaim
          ? <Btn big title="CLAIM!" onPress={onClaim} color="green" sound="coin" style={{ marginTop: 14 }} />
          : <T style={[styles.sub, { marginTop: 12 }]}>Come back tomorrow for Day {(status.day % 7) + 1}!</T>}
      </Sheet>
    </Modal>
  );
}

// ------------------------------------------------------------------ Missioni
export function MissionsModal({ visible, missions, onClaim, onClose }) {
  const m = freshMissions(missions);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Sheet title="MISSIONS" color="blue" onClose={onClose}>
        <T style={styles.sub}>New missions every day</T>
        {missionsForToday().map((x) => {
          const p = Math.min(x.target, m.progress[x.key] || 0);
          const done = p >= x.target;
          const claimed = m.claimed.includes(x.key);
          return (
            <View key={x.key} style={styles.mission}>
              <View style={{ flex: 1 }}>
                <T b style={{ fontSize: 15 }}>{x.label}</T>
                <View style={styles.progress}>
                  <LinearGradient colors={[COLORS.gold, '#ff9f1a']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.progressFill, { width: `${Math.max(4, (p / x.target) * 100)}%` }]} />
                  <Text style={styles.progressTxt}>{p}/{x.target}</Text>
                </View>
              </View>
              {claimed
                ? <Text style={{ fontSize: 30, width: 92, textAlign: 'center' }}>✅</Text>
                : <Btn small title={rewardText(x.reward)} disabled={!done} color="green" sound="coin" onPress={() => onClaim(x)} style={{ width: 92 }} />}
            </View>
          );
        })}
      </Sheet>
    </Modal>
  );
}

// ---------------------------------------------------------------- Classifica
export function LeaderboardModal({ visible, rows, onClose }) {
  const medal = (r) => (r === 1 ? '🥇' : r === 2 ? '🥈' : r === 3 ? '🥉' : `${r}`);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Sheet title="RANKING" color="gold" onClose={onClose}>
        <T style={styles.sub}>Earn stars to beat the master chefs!</T>
        <ScrollView style={{ maxHeight: 400 }}>
          {rows.map((r) => (
            <View key={r.name} style={[styles.lbRow, r.me && styles.lbMe]}>
              <Text style={[styles.lbRank, r.rank > 3 && { fontFamily: F.b, fontSize: 17, color: COLORS.brownSoft }]}>{medal(r.rank)}</Text>
              <Text style={{ fontSize: 26, marginRight: 8 }}>{r.me ? '👨‍🍳' : '🧑‍🍳'}</Text>
              <T b style={{ flex: 1, fontSize: 16, color: r.me ? '#fff' : COLORS.text }}>{r.me ? 'You' : r.name}</T>
              <T b style={{ fontSize: 16, color: r.me ? '#fff' : COLORS.brown2 }}>{r.score.toLocaleString()}</T>
            </View>
          ))}
        </ScrollView>
      </Sheet>
    </Modal>
  );
}

// ---------------------------------------------------------------- Impostazioni
export function SettingsModal({ visible, sound, haptics, onSound, onHaptics, onRestore, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Sheet title="SETTINGS" color="orange" onClose={onClose}>
        <View style={styles.setRow}>
          <T b style={{ fontSize: 17 }}>🔊  Sound</T>
          <Switch value={sound} onValueChange={onSound} trackColor={{ true: COLORS.green }} />
        </View>
        <View style={styles.setRow}>
          <T b style={{ fontSize: 17 }}>📳  Vibration</T>
          <Switch value={haptics} onValueChange={onHaptics} trackColor={{ true: COLORS.green }} />
        </View>
        <Btn small title="♻️ Restore purchases" color="blue" onPress={onRestore} style={{ marginTop: 8 }} />
        <T style={styles.legal}>Cooking World v1.0.0</T>
      </Sheet>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: 'rgba(40,18,5,0.7)', justifyContent: 'center', alignItems: 'center', padding: 22 },
  rays: { position: 'absolute', width: 700, height: 700, alignItems: 'center', justifyContent: 'center', opacity: 0.18 },
  ray: { position: 'absolute', width: 60, height: 700, backgroundColor: '#ffe680' },
  winRibbon: { position: 'absolute', top: -24, left: 0, right: 0 },
  starsRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end' },
  star: { fontSize: 54, marginHorizontal: 2 },
  starMid: { fontSize: 72, marginBottom: 12 },
  starOff: { opacity: 0.2 },
  rewardBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.cream2, borderRadius: 18, paddingVertical: 6, marginHorizontal: 40, marginTop: 6 },
  winSub: { textAlign: 'center', marginTop: 8, color: COLORS.brownSoft },
  balance: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginBottom: 8 },
  balanceTxt: { fontSize: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  card: { width: 136, backgroundColor: '#fff', borderRadius: 20, alignItems: 'center', paddingTop: 12, paddingBottom: 10, paddingHorizontal: 8, borderWidth: 3, borderColor: COLORS.creamEdge, ...shadow, shadowOpacity: 0.15 },
  bestCard: { borderColor: COLORS.gold, borderWidth: 4, backgroundColor: '#fffbe6' },
  bestTag: { position: 'absolute', top: -11, backgroundColor: COLORS.red, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, borderWidth: 2, borderColor: '#fff' },
  bestTxt: { color: '#fff', fontFamily: F.b, fontSize: 10 },
  cardTitle: { fontSize: 16, marginTop: 2 },
  cardSub: { fontSize: 11, color: COLORS.brownSoft },
  priceBtn: { marginTop: 8, borderRadius: 14, paddingVertical: 6, alignSelf: 'stretch', alignItems: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.7)' },
  priceTxt: { color: '#fff', fontFamily: F.b, fontSize: 16 },
  sub: { textAlign: 'center', marginBottom: 12, color: COLORS.brown2, fontSize: 15 },
  legal: { fontSize: 10, textAlign: 'center', marginTop: 10, color: COLORS.brownSoft },
  restore: { textAlign: 'center', marginTop: 10, color: '#2e98ec', fontSize: 15 },
  dailyGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  day: { width: 76, backgroundColor: '#fff', borderRadius: 16, alignItems: 'center', paddingVertical: 8, borderWidth: 3, borderColor: COLORS.creamEdge },
  dayBig: { width: 160, backgroundColor: '#fffbe6', borderColor: COLORS.gold },
  dayToday: { backgroundColor: '#ff4fa0', borderColor: '#c2266f' },
  dayClaimed: { opacity: 0.5 },
  dayLbl: { fontSize: 12, color: COLORS.brown2 },
  dayReward: { fontSize: 12 },
  mission: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', padding: 12, borderRadius: 18, marginBottom: 10, borderWidth: 3, borderColor: COLORS.creamEdge },
  progress: { height: 20, backgroundColor: COLORS.cream2, borderRadius: 10, marginTop: 6, overflow: 'hidden', justifyContent: 'center', borderWidth: 1.5, borderColor: COLORS.creamEdge },
  progressFill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 10 },
  progressTxt: { textAlign: 'center', fontFamily: F.b, fontSize: 12, color: COLORS.brown },
  lbRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 16, marginBottom: 6, borderWidth: 2, borderColor: COLORS.creamEdge },
  lbMe: { backgroundColor: '#ff8a1f', borderColor: '#c4500a' },
  lbRank: { width: 36, fontSize: 24, textAlign: 'center' },
  setRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 14, borderRadius: 18, marginBottom: 10, borderWidth: 3, borderColor: COLORS.creamEdge },
});
