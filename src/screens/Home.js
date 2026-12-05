import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, F } from '../theme';
import { WORLDS } from '../data';
import { Btn, Panel, Pill, RoundBtn, ScreenBg, T } from '../components/ui';
import OutlineText from '../components/Logo';
import { AdBanner, NativeAdCard } from '../../lib/AdService';
import { BG_HOME, CHEF_IMG, DishImg } from '../art';
import { RECIPES } from '../data';

function SideBtn({ icon, label, onPress, badge, color }) {
  return (
    <View style={styles.side}>
      <RoundBtn icon={icon} onPress={onPress} badge={badge} color={color} size={58} />
      <OutlineText text={label} size={13} width={1.5} depth={2} style={{ marginTop: 2 }} />
    </View>
  );
}

export default function Home({ coins, gems, noAds, unlocked, stars, dailyReady, missionsReady, onPlay, onLevels, onShop, onPremium, onDaily, onMissions, onLeaderboard, onSettings }) {
  const bob = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const ease = Easing.inOut(Easing.sin);
    Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: 1, duration: 1300, easing: ease, useNativeDriver: true }),
      Animated.timing(bob, { toValue: 0, duration: 1300, easing: ease, useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 800, easing: ease, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 800, easing: ease, useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.timing(spin, { toValue: 1, duration: 16000, easing: Easing.linear, useNativeDriver: true })).start();
  }, []);

  const lvl = Math.min(unlocked, 100);
  const world = WORLDS[Math.ceil(lvl / 10) - 1];
  const worldDone = lvl - world.from;
  const totalStars = Object.values(stars || {}).reduce((a, b) => a + b, 0);

  return (
    <View style={{ flex: 1 }}>
      <ScreenBg image={BG_HOME} />
      <View style={styles.top}>
        <Pill icon="🪙" value={coins} onPress={onShop} />
        <Pill icon="💎" value={gems} onPress={onShop} />
        <RoundBtn icon="⚙️" onPress={onSettings} size={40} />
      </View>

      <View style={{ flex: 1 }} />
      <View style={styles.logo}>
        <OutlineText text="COOKING" size={46} width={4} depth={6} />
        <OutlineText text="WORLD" size={58} color={COLORS.gold} width={5} depth={7} style={{ marginTop: -14 }} />
      </View>

      <View style={styles.stage}>
        {/* Lato sinistro */}
        <View style={styles.sideCol}>
          <SideBtn icon="🎁" label="Daily" onPress={onDaily} badge={dailyReady ? '!' : 0} color="pink" />
          <SideBtn icon="🎯" label="Missions" onPress={onMissions} badge={missionsReady} color="blue" />
        </View>

        {/* Chef al centro con raggi di luce */}
        <View style={styles.chefWrap}>
          <Animated.View style={[styles.rays, { transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }]}>
            {Array.from({ length: 12 }, (_, i) => (
              <View key={i} style={[styles.ray, { transform: [{ rotate: `${i * 30}deg` }] }]} />
            ))}
          </Animated.View>
          <LinearGradient colors={['#fffbe8', '#ffe39a']} style={styles.chefCircle} />
          <Animated.Image source={CHEF_IMG} resizeMode="contain" style={[styles.chef, { transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) }] }]} />
          <View style={styles.chefShadow} />
        </View>

        {/* Lato destro */}
        <View style={styles.sideCol}>
          <SideBtn icon="🏆" label="Ranking" onPress={onLeaderboard} color="gold" />
          <SideBtn icon="🛒" label="Shop" onPress={onShop} color="green" />
        </View>
      </View>

      <View style={{ flex: 0.6 }} />
      <Panel style={styles.worldPanel}>
        <View style={styles.worldRow}>
          <View style={[styles.worldIcon, { backgroundColor: world.color }]}><DishImg id={RECIPES.find((r) => r.world === world.id).id} size={42} /></View>
          <View style={{ flex: 1 }}>
            <T b style={styles.worldName}>{world.name}</T>
            <View style={styles.bar}>
              <LinearGradient colors={[COLORS.gold, '#ff9f1a']} style={[styles.barFill, { width: `${Math.max(6, worldDone * 10)}%` }]} />
              <Text style={styles.barTxt}>{worldDone}/10</Text>
            </View>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 22 }}>⭐</Text>
            <T b style={{ fontSize: 14 }}>{totalStars}</T>
          </View>
        </View>
      </Panel>

      <Animated.View style={[styles.playWrap, { transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }) }] }]}>
        <Btn big title={`PLAY  ${lvl}`} onPress={onPlay} color="green" style={{ width: 250 }} />
      </Animated.View>

      <View style={styles.bottomBtns}>
        <Btn small title="🗺️  Levels" color="blue" onPress={onLevels} style={{ flex: 1 }} />
        {!noAds ? <Btn small title="🚫 No Ads" color="purple" onPress={onPremium} style={{ flex: 1 }} /> : null}
      </View>

      <View style={{ flex: 1.2 }} />
      <View style={styles.ads}>
        <NativeAdCard />
        <AdBanner style={{ marginTop: 6 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', paddingHorizontal: 14, paddingTop: 6, alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  logo: { alignItems: 'center', marginTop: 10 },
  stage: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, marginTop: 4 },
  sideCol: { gap: 14 },
  side: { alignItems: 'center', width: 70 },
  chefWrap: { width: 190, height: 190, alignItems: 'center', justifyContent: 'center' },
  rays: { position: 'absolute', width: 260, height: 260, alignItems: 'center', justifyContent: 'center', opacity: 0.35 },
  ray: { position: 'absolute', width: 26, height: 260, backgroundColor: '#fff8d6', borderRadius: 13 },
  chefCircle: { position: 'absolute', width: 160, height: 160, borderRadius: 80, borderWidth: 5, borderColor: '#fff' },
  chef: { width: 178, height: 178, marginTop: -6 },
  chefShadow: { position: 'absolute', bottom: 22, width: 90, height: 12, borderRadius: 6, backgroundColor: 'rgba(90,46,18,0.18)' },
  worldPanel: { marginHorizontal: 18, marginTop: 6 },
  worldRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  worldIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#fff' },
  worldName: { fontSize: 19 },
  bar: { height: 18, backgroundColor: COLORS.cream2, borderRadius: 9, marginTop: 4, overflow: 'hidden', justifyContent: 'center', borderWidth: 1.5, borderColor: COLORS.creamEdge },
  barFill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 9 },
  barTxt: { textAlign: 'center', fontFamily: F.b, fontSize: 11, color: COLORS.brown },
  playWrap: { alignItems: 'center', marginTop: 16 },
  bottomBtns: { flexDirection: 'row', gap: 12, paddingHorizontal: 40, marginTop: 14 },
  ads: { paddingHorizontal: 14, paddingBottom: 4 },
});
