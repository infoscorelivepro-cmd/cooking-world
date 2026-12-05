import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, shadow } from '../theme';
import { WORLDS } from '../data';
import { Badge, Btn, Pill } from '../components/ui';
import { AdBanner, NativeAdCard } from '../../lib/AdService';

function MenuTile({ icon, label, onPress, badge }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.tile, pressed && { transform: [{ scale: 0.94 }] }]}>
      <Text style={styles.tileIcon}>{icon}</Text>
      <Text style={styles.tileLabel}>{label}</Text>
      <Badge n={badge} />
    </Pressable>
  );
}

export default function Home({ coins, gems, noAds, unlocked, dailyReady, missionsReady, onPlay, onLevels, onShop, onPremium, onDaily, onMissions, onLeaderboard, onSettings }) {
  const bob = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(bob, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.timing(glow, { toValue: 0, duration: 900, useNativeDriver: true }),
    ])).start();
  }, []);

  const world = WORLDS[Math.ceil(Math.min(unlocked, 100) / 10) - 1];
  const translateY = bob.interpolate({ inputRange: [0, 1], outputRange: [0, -12] });
  const playScale = glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] });

  return (
    <View style={styles.home}>
      <View style={styles.top}>
        <Pill icon="🪙" value={coins} onPress={onShop} />
        <Pill icon="💎" value={gems} onPress={onShop} />
        <Pressable onPress={onSettings} hitSlop={10}><Text style={{ fontSize: 24 }}>⚙️</Text></Pressable>
      </View>

      <Text style={styles.title}>COOKING</Text>
      <Text style={styles.titleGold}>WORLD</Text>

      <Animated.View style={{ transform: [{ translateY }] }}>
        <Text style={styles.chef}>👨‍🍳</Text>
      </Animated.View>

      <View style={styles.worldCard}>
        <Text style={styles.worldIcon}>{world.icon}</Text>
        <View>
          <Text style={[styles.worldName, { color: world.color }]}>{world.name}</Text>
          <Text style={styles.worldSub}>Level {Math.min(unlocked, 100)} of 100</Text>
        </View>
      </View>

      <Animated.View style={{ transform: [{ scale: playScale }] }}>
        <Btn title={`▶  PLAY  ${Math.min(unlocked, 100)}`} onPress={onPlay} style={styles.play} textStyle={{ fontSize: 22 }} />
      </Animated.View>

      <View style={styles.row}>
        <MenuTile icon="📖" label="Levels" onPress={onLevels} />
        <MenuTile icon="🎁" label="Daily" onPress={onDaily} badge={dailyReady ? '!' : 0} />
        <MenuTile icon="🎯" label="Missions" onPress={onMissions} badge={missionsReady} />
        <MenuTile icon="🏆" label="Ranking" onPress={onLeaderboard} />
      </View>
      <View style={styles.row}>
        <MenuTile icon="🛒" label="Shop" onPress={onShop} />
        {!noAds ? <MenuTile icon="⭐" label="No Ads" onPress={onPremium} /> : null}
      </View>

      <View style={{ flex: 1 }} />
      <View style={styles.ads}>
        <NativeAdCard />
        <AdBanner style={{ marginTop: 8 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  home: { flex: 1, alignItems: 'center', paddingTop: 8 },
  top: { flexDirection: 'row', width: '100%', paddingHorizontal: 16, alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontSize: 34, fontWeight: '900', color: COLORS.text, letterSpacing: 6, marginTop: 18 },
  titleGold: { fontSize: 46, fontWeight: '900', color: COLORS.gold, letterSpacing: 2, marginTop: -6, textShadowColor: '#b45309', textShadowOffset: { width: 0, height: 3 }, textShadowRadius: 0 },
  chef: { fontSize: 86, marginVertical: 6 },
  worldCard: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.surface, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: COLORS.border, marginBottom: 14 },
  worldIcon: { fontSize: 28 },
  worldName: { fontWeight: '900', fontSize: 16 },
  worldSub: { color: COLORS.muted, fontSize: 12 },
  play: { paddingHorizontal: 54, paddingVertical: 16, borderRadius: 20, borderBottomWidth: 5, borderBottomColor: '#c2410c' },
  row: { flexDirection: 'row', gap: 10, marginTop: 14 },
  tile: { backgroundColor: COLORS.surface, width: 74, paddingVertical: 10, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, ...shadow },
  tileIcon: { fontSize: 24 },
  tileLabel: { color: COLORS.muted, fontSize: 11, fontWeight: '700', marginTop: 4 },
  ads: { width: '100%', paddingHorizontal: 16, paddingBottom: 6 },
});
