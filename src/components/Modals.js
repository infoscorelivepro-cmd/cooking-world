import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { COLORS } from '../theme';
import { Btn, Sheet } from './ui';
import Pop from './Pop';
import Confetti from './Confetti';
import { DAILY_REWARDS, missionsForToday, freshMissions } from '../meta';

const rewardText = (r) => [r.coins ? `🪙 ${r.coins}` : null, r.gems ? `💎 ${r.gems}` : null].filter(Boolean).join('  ');

// ------------------------------------------------------------------ Vittoria
export function WinModal({ visible, result, onNext, onLevels, hasNext }) {
  if (!result) return null;
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.center}>
        <Confetti />
        <Pop style={styles.winBox}>
          <Text style={{ fontSize: 56 }}>👨‍🍳</Text>
          <Text style={styles.winTitle}>{result.stars === 3 ? 'Perfect!' : result.stars === 2 ? 'Delicious!' : 'Well done!'}</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3].map((i) => (
              <Pop key={i} delay={250 + i * 250} from={0}>
                <Text style={[styles.star, i > result.stars && styles.starOff, i === 2 && { fontSize: 52, marginTop: -10 }]}>⭐</Text>
              </Pop>
            ))}
          </View>
          <Pop delay={1100}><Text style={styles.reward}>+{result.coins} 🪙</Text></Pop>
          <Text style={styles.winSub}>⏱ {result.timeLeft}s left  ·  ❌ {result.mistakes} mistakes</Text>
          {hasNext ? <Btn title="NEXT LEVEL ▶" onPress={onNext} color={COLORS.green} style={{ marginTop: 16, alignSelf: 'stretch' }} /> : null}
          <Btn title="Levels" onPress={onLevels} color={COLORS.surface} small style={{ marginTop: 10, alignSelf: 'stretch' }} />
        </Pop>
      </View>
    </Modal>
  );
}

// ---------------------------------------------------------------------- Shop
function ShopRow({ icon, title, sub, price, onPress, best }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.shopRow, best && styles.bestRow, pressed && { opacity: 0.7 }]}>
      <Text style={{ fontSize: 30 }}>{icon}</Text>
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        {sub ? <Text style={styles.rowSub}>{sub}</Text> : null}
      </View>
      <View style={styles.priceTag}><Text style={styles.priceTxt}>{price}</Text></View>
      {best ? <Text style={styles.bestTag}>BEST VALUE</Text> : null}
    </Pressable>
  );
}

export function ShopModal({ visible, coins, gems, price, onBuy, onClose, onWatchVideo, onGemsToCoins, P }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Sheet title="🛒 Shop" onClose={onClose}>
        <Text style={styles.balance}>🪙 {coins}   💎 {gems}</Text>
        <ScrollView>
          <ShopRow icon="💎" title="50 Gems" price={price(P.gems50, '€0.99')} onPress={() => onBuy(P.gems50)} />
          <ShopRow icon="💎" title="150 Gems" sub="+20% bonus" price={price(P.gems150, '€2.99')} onPress={() => onBuy(P.gems150)} />
          <ShopRow icon="💰" title="400 Gems" sub="+60% bonus" price={price(P.gems400, '€6.99')} onPress={() => onBuy(P.gems400)} best />
          <ShopRow icon="🪙" title="500 Coins" price={price(P.coins500, '€0.99')} onPress={() => onBuy(P.coins500)} />
          <Text style={styles.sectionLbl}>FREE</Text>
          <ShopRow icon="🎬" title="Watch a video" sub="Get 25 coins" price="FREE" onPress={onWatchVideo} />
          <ShopRow icon="🔁" title="Trade 10 gems" sub="Get 300 coins" price="💎 10" onPress={onGemsToCoins} />
        </ScrollView>
      </Sheet>
    </Modal>
  );
}

// ----------------------------------------------------------------- Remove Ads
export function PremiumModal({ visible, price, onBuy, onRestore, onClose, P }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Sheet title="⭐ Remove Ads" onClose={onClose} closeLabel="Maybe later">
        <Text style={styles.premiumSub}>No banners, no interstitials.{'\n'}Bonus videos stay available whenever you want them.</Text>
        <ShopRow icon="📅" title="Weekly" sub="Cancel anytime" price={`${price(P.weekly, '€2.99')}/wk`} onPress={() => onBuy(P.weekly)} />
        <ShopRow icon="🗓️" title="Monthly" sub="Save over 15%" price={`${price(P.monthly, '€12.99')}/mo`} onPress={() => onBuy(P.monthly)} best />
        <Text style={styles.legal}>Subscriptions renew automatically until cancelled in your store account settings.</Text>
        <Pressable onPress={onRestore}><Text style={styles.restore}>Restore purchases</Text></Pressable>
      </Sheet>
    </Modal>
  );
}

// -------------------------------------------------------------- Daily Reward
export function DailyModal({ visible, status, onClaim, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Sheet title="🎁 Daily Reward" onClose={onClose}>
        <Text style={styles.premiumSub}>Come back every day to grow your streak!</Text>
        <View style={styles.dailyGrid}>
          {DAILY_REWARDS.map((r, i) => {
            const claimed = i < status.day;
            const today = status.canClaim && i === status.day;
            return (
              <View key={i} style={[styles.dayBox, i === 6 && styles.dayBig, today && styles.dayToday, claimed && styles.dayClaimed]}>
                <Text style={styles.dayLbl}>Day {i + 1}</Text>
                <Text style={{ fontSize: i === 6 ? 30 : 22 }}>{claimed ? '✅' : r.gems ? '💎' : '🪙'}</Text>
                <Text style={styles.dayReward}>{rewardText(r)}</Text>
              </View>
            );
          })}
        </View>
        {status.canClaim
          ? <Btn title="CLAIM" onPress={onClaim} color={COLORS.green} sound="coin" style={{ marginTop: 12 }} />
          : <Text style={styles.premiumSub}>Come back tomorrow for Day {(status.day % 7) + 1}!</Text>}
      </Sheet>
    </Modal>
  );
}

// ------------------------------------------------------------------ Missioni
export function MissionsModal({ visible, missions, onClaim, onClose }) {
  const m = freshMissions(missions);
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Sheet title="🎯 Daily Missions" onClose={onClose}>
        <Text style={styles.premiumSub}>New missions every day</Text>
        {missionsForToday().map((x) => {
          const p = Math.min(x.target, m.progress[x.key] || 0);
          const done = p >= x.target;
          const claimed = m.claimed.includes(x.key);
          return (
            <View key={x.key} style={styles.mission}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{x.label}</Text>
                <View style={styles.progress}><View style={[styles.progressFill, { width: `${(p / x.target) * 100}%` }]} /></View>
                <Text style={styles.rowSub}>{p}/{x.target}  ·  {rewardText(x.reward)}</Text>
              </View>
              {claimed
                ? <Text style={styles.claimed}>✅</Text>
                : <Btn small title="Claim" disabled={!done} color={COLORS.green} sound="coin" onPress={() => onClaim(x)} />}
            </View>
          );
        })}
      </Sheet>
    </Modal>
  );
}

// ---------------------------------------------------------------- Classifica
export function LeaderboardModal({ visible, rows, onClose }) {
  const medal = (r) => (r === 1 ? '🥇' : r === 2 ? '🥈' : r === 3 ? '🥉' : `#${r}`);
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Sheet title="🏆 Chef Ranking" onClose={onClose}>
        <Text style={styles.premiumSub}>Earn stars to beat the master chefs!</Text>
        <ScrollView style={{ maxHeight: 420 }}>
          {rows.map((r) => (
            <View key={r.name} style={[styles.lbRow, r.me && styles.lbMe]}>
              <Text style={styles.lbRank}>{medal(r.rank)}</Text>
              <Text style={styles.lbName}>{r.me ? '👨‍🍳 You' : r.name}</Text>
              <Text style={styles.lbScore}>{r.score.toLocaleString()}</Text>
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
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Sheet title="⚙️ Settings" onClose={onClose}>
        <View style={styles.setRow}>
          <Text style={styles.rowTitle}>🔊 Sound</Text>
          <Switch value={sound} onValueChange={onSound} trackColor={{ true: COLORS.green }} />
        </View>
        <View style={styles.setRow}>
          <Text style={styles.rowTitle}>📳 Vibration</Text>
          <Switch value={haptics} onValueChange={onHaptics} trackColor={{ true: COLORS.green }} />
        </View>
        <Pressable onPress={onRestore} style={styles.setRow}><Text style={styles.rowTitle}>♻️ Restore purchases</Text></Pressable>
        <Text style={styles.legal}>Cooking World v1.0.0</Text>
      </Sheet>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', padding: 24 },
  winBox: { backgroundColor: COLORS.surface2, padding: 24, borderRadius: 24, alignItems: 'center', borderWidth: 2, borderColor: COLORS.gold },
  winTitle: { color: COLORS.gold, fontSize: 32, fontWeight: '900', marginTop: 4 },
  starsRow: { flexDirection: 'row', alignItems: 'flex-end', marginVertical: 8 },
  star: { fontSize: 40, marginHorizontal: 4 },
  starOff: { opacity: 0.2 },
  reward: { color: COLORS.gold, fontSize: 26, fontWeight: '900' },
  winSub: { color: COLORS.muted, marginTop: 6, fontSize: 12 },
  balance: { color: COLORS.muted, textAlign: 'center', marginBottom: 10, fontSize: 16, fontWeight: '700' },
  sectionLbl: { color: COLORS.dim, fontSize: 11, fontWeight: '800', letterSpacing: 1, marginTop: 10, marginBottom: 6 },
  shopRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, padding: 12, borderRadius: 14, marginBottom: 8, borderWidth: 1, borderColor: COLORS.border },
  bestRow: { borderColor: COLORS.gold, borderWidth: 2 },
  bestTag: { position: 'absolute', top: -8, right: 14, backgroundColor: COLORS.gold, color: '#1a0f0a', fontSize: 9, fontWeight: '900', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, overflow: 'hidden' },
  rowTitle: { color: COLORS.text, fontWeight: '800', fontSize: 15 },
  rowSub: { color: COLORS.muted, fontSize: 12, marginTop: 2 },
  priceTag: { backgroundColor: COLORS.green, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 },
  priceTxt: { color: '#fff', fontWeight: '900' },
  premiumSub: { color: COLORS.muted, textAlign: 'center', marginBottom: 14 },
  legal: { color: COLORS.dim, fontSize: 10, textAlign: 'center', marginTop: 8 },
  restore: { color: COLORS.gold, textAlign: 'center', marginTop: 12, fontWeight: '700' },
  dailyGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  dayBox: { width: 74, backgroundColor: COLORS.surface, borderRadius: 12, alignItems: 'center', paddingVertical: 8, borderWidth: 1, borderColor: COLORS.border },
  dayBig: { width: 160 },
  dayToday: { borderColor: COLORS.gold, borderWidth: 2, backgroundColor: '#4a2c18' },
  dayClaimed: { opacity: 0.5 },
  dayLbl: { color: COLORS.muted, fontSize: 10, fontWeight: '800' },
  dayReward: { color: COLORS.text, fontSize: 11, fontWeight: '800', marginTop: 2 },
  mission: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.surface, padding: 12, borderRadius: 14, marginBottom: 8 },
  progress: { height: 6, backgroundColor: COLORS.bg, borderRadius: 3, marginTop: 6, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.gold },
  claimed: { fontSize: 22 },
  lbRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, padding: 12, borderRadius: 12, marginBottom: 6 },
  lbMe: { borderWidth: 2, borderColor: COLORS.gold, backgroundColor: '#4a2c18' },
  lbRank: { width: 40, color: COLORS.muted, fontWeight: '900', fontSize: 16 },
  lbName: { flex: 1, color: COLORS.text, fontWeight: '800' },
  lbScore: { color: COLORS.gold, fontWeight: '900' },
  setRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.surface, padding: 14, borderRadius: 14, marginBottom: 8 },
});
