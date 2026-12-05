import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BG, CANDY, F, outline, shadow } from '../theme';
import { LEVELS, RECIPES, WORLDS } from '../data';
import { RoundBtn, ScreenBg } from '../components/ui';
import { DishImg } from '../art';
import OutlineText from '../components/Logo';
import SoundService from '../../lib/SoundService';

const W = Dimensions.get('window').width;
const NODE = 64;
const ROW_H = 84;
// Percorso a serpentina: posizione orizzontale di ogni nodo (0..1)
const PATH_X = [0.5, 0.72, 0.82, 0.7, 0.48, 0.26, 0.16, 0.28, 0.5, 0.72];

function Node({ level, state, stars, onPress }) {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (state !== 'current') return;
    Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 700, useNativeDriver: true }),
    ])).start();
  }, [state]);
  const colors = state === 'locked' ? ['#d8d2c8', '#a9a093', '#7d7468'] : state === 'current' ? CANDY.green : CANDY.gold;
  return (
    <Pressable onPress={() => { if (state !== 'locked') { SoundService.play('tap'); onPress(); } }}>
      <Animated.View style={{ alignItems: 'center', transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] }) }] }}>
        <View style={[styles.nodeEdge, { backgroundColor: colors[2] }]}>
          <LinearGradient colors={colors.slice(0, 2)} style={styles.node}>
            <View style={styles.nodeGloss} />
            {state === 'locked'
              ? <Text style={{ fontSize: 24 }}>🔒</Text>
              : <Text style={[styles.nodeTxt, outline(colors[2], 2)]}>{level}</Text>}
          </LinearGradient>
        </View>
        {state === 'done' ? (
          <View style={styles.nodeStars}>
            {[1, 2, 3].map((i) => <Text key={i} style={[styles.nodeStar, i === 2 && { marginTop: -4 }, { opacity: i <= stars ? 1 : 0.3 }]}>⭐</Text>)}
          </View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

export default function Levels({ unlocked, stars, onSelect, onBack }) {
  const scroll = useRef(null);
  const current = Math.ceil(Math.min(unlocked, 100) / 10);
  const total = Object.values(stars).reduce((a, b) => a + b, 0);

  useEffect(() => {
    setTimeout(() => scroll.current?.scrollTo({ y: Math.max(0, (current - 1) * (ROW_H * 10 + 110) + ((unlocked - 1) % 10) * ROW_H - 200), animated: true }), 250);
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <ScreenBg colors={BG.levels} />
      <View style={styles.top}>
        <RoundBtn icon="⬅️" onPress={onBack} size={42} />
        <OutlineText text="Restaurants" size={28} width={2.5} depth={3} />
        <View style={styles.starsTag}><Text style={styles.starsTxt}>⭐ {total}</Text></View>
      </View>
      <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: 40 }}>
        {WORLDS.map((w) => {
          const locked = w.from > unlocked;
          return (
            <View key={w.id} style={styles.world}>
              <LinearGradient colors={BG[w.id]} style={[styles.worldBand, locked && { opacity: 0.55 }]}>
                <View style={styles.banner}>
                  {locked ? <Text style={{ fontSize: 34 }}>🔒</Text> : <DishImg id={RECIPES.find((r) => r.world === w.id).id} size={46} />}
                  <View>
                    <OutlineText text={w.name} size={22} width={2} depth={3} />
                    <Text style={styles.range}>Levels {w.from}–{w.to}</Text>
                  </View>
                </View>
                <View style={{ height: ROW_H * 10 }}>
                  {/* puntini del sentiero */}
                  {LEVELS.slice(w.from - 1, w.to - 1).map((l, i) => {
                    const x1 = PATH_X[i] * (W - 40);
                    const x2 = PATH_X[i + 1] * (W - 40);
                    return [0.33, 0.66].map((t) => (
                      <View key={`${l.id}-${t}`} style={[styles.dot, { left: x1 + (x2 - x1) * t + 14, top: i * ROW_H + ROW_H * t + NODE / 2 - 5, opacity: l.id < unlocked ? 0.95 : 0.45 }]} />
                    ));
                  })}
                  {LEVELS.slice(w.from - 1, w.to).map((l, i) => {
                    const state = l.id > unlocked ? 'locked' : l.id === unlocked ? 'current' : 'done';
                    return (
                      <View key={l.id} style={{ position: 'absolute', top: i * ROW_H, left: PATH_X[i] * (W - 40) - NODE / 2 + 20 }}>
                        <Node level={l.id} state={state} stars={stars[l.id] || 0} onPress={() => onSelect(l.id)} />
                      </View>
                    );
                  })}
                </View>
              </LinearGradient>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 8 },
  starsTag: { backgroundColor: 'rgba(90,46,18,0.5)', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 2, borderColor: 'rgba(255,255,255,0.6)' },
  starsTxt: { color: '#fff', fontFamily: F.b, fontSize: 15 },
  world: { marginHorizontal: 12, marginTop: 14, borderRadius: 28, overflow: 'hidden', borderWidth: 4, borderColor: 'rgba(255,255,255,0.75)', ...shadow },
  worldBand: { paddingBottom: 10 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: 'rgba(90,46,18,0.25)', marginBottom: 14 },
  range: { color: '#fff', fontFamily: F.sb, fontSize: 12, marginTop: 2 },
  dot: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: '#fff' },
  nodeEdge: { borderRadius: NODE / 2, paddingBottom: 5, ...shadow },
  node: { width: NODE, height: NODE, borderRadius: NODE / 2, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#fff', overflow: 'hidden' },
  nodeGloss: { position: 'absolute', top: 4, left: 10, right: 10, height: '38%', borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.4)' },
  nodeTxt: { color: '#fff', fontFamily: F.b, fontSize: 24 },
  nodeStars: { flexDirection: 'row', marginTop: -10 },
  nodeStar: { fontSize: 15 },
});
