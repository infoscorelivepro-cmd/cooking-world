import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, shadow } from '../theme';
import SoundService from '../../lib/SoundService';

// Bottone con effetto pressione + suono
export function Btn({ title, onPress, color = COLORS.orange, style, textStyle, small, disabled, sound = 'tap', children }) {
  const s = useRef(new Animated.Value(1)).current;
  const to = (v) => Animated.spring(s, { toValue: v, friction: 4, tension: 300, useNativeDriver: true }).start();
  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => to(0.94)}
      onPressOut={() => to(1)}
      onPress={() => { if (sound) SoundService.play(sound); onPress?.(); }}
    >
      <Animated.View style={[styles.btn, small && styles.btnSmall, { backgroundColor: color, opacity: disabled ? 0.4 : 1, transform: [{ scale: s }] }, style]}>
        {children || <Text style={[styles.btnTxt, small && { fontSize: 14 }, textStyle]}>{title}</Text>}
      </Animated.View>
    </Pressable>
  );
}

export function Pill({ icon, value, onPress }) {
  return (
    <Pressable onPress={onPress} style={styles.pill}>
      <Text style={styles.pillIcon}>{icon}</Text>
      <Text style={styles.pillTxt}>{value}</Text>
      {onPress ? <Text style={styles.pillPlus}>+</Text> : null}
    </Pressable>
  );
}

export function Badge({ n }) {
  if (!n) return null;
  return <View style={styles.badge}><Text style={styles.badgeTxt}>{n}</Text></View>;
}

export function Stars({ n, size = 18, max = 3 }) {
  return (
    <Text style={{ fontSize: size }}>
      {Array.from({ length: max }, (_, i) => (i < n ? '⭐' : '☆')).join('')}
    </Text>
  );
}

export function Sheet({ title, children, onClose, closeLabel = 'Close' }) {
  return (
    <View style={styles.sheetBg}>
      <View style={styles.sheet}>
        <View style={styles.handle} />
        {title ? <Text style={styles.sheetTitle}>{title}</Text> : null}
        {children}
        {onClose ? (
          <Pressable onPress={onClose} hitSlop={10}><Text style={styles.close}>{closeLabel}</Text></Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  btn: { paddingHorizontal: 28, paddingVertical: 14, borderRadius: 16, alignItems: 'center', justifyContent: 'center', ...shadow },
  btnSmall: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 12 },
  btnTxt: { color: '#fff', fontSize: 18, fontWeight: '900', letterSpacing: 0.5 },
  pill: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: 20, paddingLeft: 8, paddingRight: 10, paddingVertical: 5, borderWidth: 1, borderColor: COLORS.border },
  pillIcon: { fontSize: 16, marginRight: 4 },
  pillTxt: { color: COLORS.text, fontWeight: '800', fontSize: 15 },
  pillPlus: { color: COLORS.gold, fontWeight: '900', marginLeft: 6 },
  badge: { position: 'absolute', top: -6, right: -6, backgroundColor: COLORS.red, minWidth: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeTxt: { color: '#fff', fontSize: 11, fontWeight: '900' },
  sheetBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: COLORS.surface2, padding: 20, paddingBottom: 32, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%' },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.dim, marginBottom: 12 },
  sheetTitle: { color: COLORS.text, fontSize: 22, fontWeight: '900', textAlign: 'center', marginBottom: 12 },
  close: { color: COLORS.muted, textAlign: 'center', marginTop: 14, fontSize: 15 },
});
