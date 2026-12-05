import React, { useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme';
import { LEVELS, WORLDS } from '../data';

export default function Levels({ unlocked, stars, onSelect, onBack }) {
  const scroll = useRef(null);
  const current = Math.ceil(Math.min(unlocked, 100) / 10);

  useEffect(() => {
    // Scorre fino al ristorante attuale
    setTimeout(() => scroll.current?.scrollTo({ y: (current - 1) * 190, animated: true }), 200);
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.top}>
        <Pressable onPress={onBack} hitSlop={12}><Text style={styles.back}>←</Text></Pressable>
        <Text style={styles.title}>Restaurants</Text>
        <Text style={styles.total}>⭐ {Object.values(stars).reduce((a, b) => a + b, 0)}/300</Text>
      </View>
      <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: 24 }}>
        {WORLDS.map((w) => {
          const locked = w.from > unlocked;
          const worldStars = LEVELS.slice(w.from - 1, w.to).reduce((a, l) => a + (stars[l.id] || 0), 0);
          return (
            <View key={w.id} style={[styles.world, { borderColor: locked ? COLORS.border : w.color }]}>
              <View style={styles.worldHead}>
                <Text style={styles.worldIcon}>{locked ? '🔒' : w.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.worldName, { color: locked ? COLORS.dim : w.color }]}>{w.name}</Text>
                  <Text style={styles.worldRange}>Levels {w.from}–{w.to}</Text>
                </View>
                <Text style={styles.worldStars}>⭐ {worldStars}/30</Text>
              </View>
              <View style={styles.grid}>
                {LEVELS.slice(w.from - 1, w.to).map((l) => {
                  const isLocked = l.id > unlocked;
                  const isNext = l.id === unlocked;
                  return (
                    <Pressable
                      key={l.id}
                      onPress={() => !isLocked && onSelect(l.id)}
                      style={({ pressed }) => [
                        styles.lvl,
                        isLocked && styles.locked,
                        isNext && { borderColor: COLORS.gold, borderWidth: 2, backgroundColor: '#4a2c18' },
                        pressed && !isLocked && { transform: [{ scale: 0.92 }] },
                      ]}
                    >
                      <Text style={styles.lvlN}>{isLocked ? '🔒' : l.id}</Text>
                      {!isLocked ? (
                        <Text style={styles.lvlStars}>
                          {[1, 2, 3].map((i) => (i <= (stars[l.id] || 0) ? '★' : '☆')).join('')}
                        </Text>
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8 },
  back: { color: COLORS.text, fontSize: 28, width: 60 },
  title: { color: COLORS.text, fontSize: 22, fontWeight: '900' },
  total: { color: COLORS.gold, fontWeight: '800', width: 60, textAlign: 'right', fontSize: 12 },
  world: { marginHorizontal: 12, marginTop: 12, backgroundColor: COLORS.bg2, borderRadius: 18, borderWidth: 1.5, padding: 10 },
  worldHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  worldIcon: { fontSize: 30 },
  worldName: { fontSize: 17, fontWeight: '900' },
  worldRange: { color: COLORS.dim, fontSize: 11 },
  worldStars: { color: COLORS.gold, fontWeight: '800', fontSize: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  lvl: { width: 56, height: 56, margin: 4, backgroundColor: COLORS.surface, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border },
  locked: { opacity: 0.35 },
  lvlN: { color: COLORS.text, fontWeight: '900', fontSize: 16 },
  lvlStars: { color: COLORS.gold, fontSize: 10, marginTop: 1 },
});
