import React, { useRef } from 'react';
import { Animated, ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BG, CANDY, COLORS, F, outline, shadow } from '../theme';
import SoundService from '../../lib/SoundService';

export function T({ style, children, b, ...rest }) {
  return <Text {...rest} style={[{ fontFamily: b ? F.b : F.sb, color: COLORS.text }, style]}>{children}</Text>;
}

// Sfondo a gradiente con motivo di cibo appena visibile
const PATTERN = ['🍕', '🍔', '🍣', '🧁', '🥐', '🍩', '🌮', '🍜'];
export function ScreenBg({ colors = BG.home, pattern = true, image, tint, children }) {
  if (image) {
    // Sfondo illustrato, con una leggera velatura per leggere bene l'interfaccia
    return (
      <ImageBackground source={image} style={StyleSheet.absoluteFill} resizeMode="cover">
        <LinearGradient
          colors={tint || ['rgba(255,240,215,0.10)', 'rgba(255,240,215,0)', 'rgba(60,30,10,0.18)']}
          style={StyleSheet.absoluteFill}
        />
        {children}
      </ImageBackground>
    );
  }
  return (
    <LinearGradient colors={colors} style={StyleSheet.absoluteFill} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }}>
      {pattern ? (
        <View pointerEvents="none" style={styles.pattern}>
          {Array.from({ length: 48 }, (_, i) => (
            <Text key={i} style={[styles.patternItem, { transform: [{ rotate: `${(i % 5) * 15 - 30}deg` }] }]}>
              {PATTERN[i % PATTERN.length]}
            </Text>
          ))}
        </View>
      ) : null}
      {children}
    </LinearGradient>
  );
}

// Bottone "caramella": gradiente, bordo 3D, riflesso lucido
export function Btn({ title, onPress, color = 'green', style, textStyle, small, big, disabled, sound = 'tap', children }) {
  const s = useRef(new Animated.Value(0)).current;
  const [top, bottom, edge] = CANDY[color] || CANDY.green;
  const press = (v) => Animated.spring(s, { toValue: v, friction: 5, tension: 300, useNativeDriver: true }).start();
  const h = small ? 40 : big ? 68 : 54;
  const depth = small ? 4 : 6;
  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => press(1)}
      onPressOut={() => press(0)}
      onPress={() => { if (sound) SoundService.play(sound); onPress?.(); }}
      style={[{ opacity: disabled ? 0.5 : 1 }, style]}
    >
      <View style={[styles.btnEdge, { backgroundColor: edge, borderRadius: h / 2.4, paddingBottom: depth }]}>
        <Animated.View style={{ transform: [{ translateY: s.interpolate({ inputRange: [0, 1], outputRange: [0, depth - 1] }) }] }}>
          <LinearGradient colors={[top, bottom]} style={[styles.btn, { minHeight: h, borderRadius: h / 2.4, paddingHorizontal: small ? 16 : 26 }]}>
            <View style={[styles.gloss, { borderRadius: h / 2.4 }]} />
            {children || (
              <Text style={[styles.btnTxt, { fontSize: small ? 16 : big ? 28 : 21 }, outline(edge, small ? 2 : 3), textStyle]}>{title}</Text>
            )}
          </LinearGradient>
        </Animated.View>
      </View>
    </Pressable>
  );
}

// Valuta in alto (monete, gemme)
export function Pill({ icon, value, onPress }) {
  return (
    <Pressable onPress={onPress} style={styles.pill}>
      <View style={styles.pillIcon}><Text style={{ fontSize: 22 }}>{icon}</Text></View>
      <Text style={styles.pillTxt}>{value}</Text>
      {onPress ? <LinearGradient colors={CANDY.green.slice(0, 2)} style={styles.pillPlus}><Text style={styles.pillPlusTxt}>+</Text></LinearGradient> : null}
    </Pressable>
  );
}

export function RoundBtn({ icon, onPress, color = 'cream', size = 46, badge }) {
  const [top, bottom, edge] = CANDY[color];
  return (
    <Pressable onPress={() => { SoundService.play('tap'); onPress?.(); }} hitSlop={6}>
      <View style={{ backgroundColor: edge, borderRadius: size / 2, paddingBottom: 4 }}>
        <LinearGradient colors={[top, bottom]} style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: size * 0.5 }}>{icon}</Text>
        </LinearGradient>
      </View>
      <Badge n={badge} />
    </Pressable>
  );
}

export function Badge({ n }) {
  if (!n) return null;
  return <View style={styles.badge}><Text style={styles.badgeTxt}>{n}</Text></View>;
}

// Pannello crema con bordo
export function Panel({ children, style }) {
  return (
    <View style={[styles.panelEdge, style]}>
      <View style={styles.panel}>{children}</View>
    </View>
  );
}

// Nastro con titolo
export function Ribbon({ title, color = 'orange', style }) {
  const [top, bottom, edge] = CANDY[color];
  return (
    <View style={[{ alignItems: 'center' }, style]}>
      <View style={{ backgroundColor: edge, borderRadius: 16, paddingBottom: 5, ...shadow }}>
        <LinearGradient colors={[top, bottom]} style={styles.ribbon}>
          <Text style={[styles.ribbonTxt, outline(edge, 3)]}>{title}</Text>
        </LinearGradient>
      </View>
    </View>
  );
}

// Finestra modale: pannello con nastro e X di chiusura
export function Sheet({ title, children, onClose, color = 'orange' }) {
  return (
    <View style={styles.sheetBg}>
      <View style={{ marginTop: 26 }}>
        <Panel style={{ paddingTop: 30 }}>
          {children}
        </Panel>
        <Ribbon title={title} color={color} style={styles.sheetRibbon} />
        {onClose ? (
          <View style={styles.sheetClose}><RoundBtn icon="✖️" color="red" size={40} onPress={onClose} /></View>
        ) : null}
      </View>
    </View>
  );
}

export function Stars({ n, size = 18 }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3].map((i) => <Text key={i} style={{ fontSize: size, opacity: i <= n ? 1 : 0.25 }}>⭐</Text>)}
    </View>
  );
}

const styles = StyleSheet.create({
  pattern: { ...StyleSheet.absoluteFillObject, flexDirection: 'row', flexWrap: 'wrap', opacity: 0.09, padding: 10, overflow: 'hidden' },
  patternItem: { fontSize: 34, width: '16.6%', textAlign: 'center', marginVertical: 18 },
  btnEdge: { ...shadow },
  btn: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  gloss: { position: 'absolute', top: 3, left: 8, right: 8, height: '42%', backgroundColor: 'rgba(255,255,255,0.35)' },
  btnTxt: { color: '#fff', fontFamily: F.b, letterSpacing: 0.5 },
  pill: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(90,46,18,0.55)', borderRadius: 22, paddingRight: 4, height: 38, minWidth: 112, borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)' },
  pillIcon: { width: 40, height: 40, marginLeft: -6, alignItems: 'center', justifyContent: 'center' },
  pillTxt: { flex: 1, color: '#fff', fontFamily: F.b, fontSize: 18, textAlign: 'center' },
  pillPlus: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#fff' },
  pillPlusTxt: { color: '#fff', fontFamily: F.b, fontSize: 18, lineHeight: 22 },
  badge: { position: 'absolute', top: -6, right: -6, backgroundColor: COLORS.red, minWidth: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, borderWidth: 2, borderColor: '#fff' },
  badgeTxt: { color: '#fff', fontSize: 11, fontFamily: F.b },
  panelEdge: { backgroundColor: COLORS.creamEdge, borderRadius: 28, padding: 5, ...shadow, shadowOpacity: 0.45, shadowRadius: 14 },
  panel: { backgroundColor: COLORS.cream, borderRadius: 24, padding: 16, borderWidth: 2, borderColor: '#fffdf6' },
  ribbon: { paddingHorizontal: 34, paddingVertical: 8, borderRadius: 16, minWidth: 200, alignItems: 'center' },
  ribbonTxt: { color: '#fff', fontFamily: F.b, fontSize: 26, letterSpacing: 1 },
  sheetBg: { flex: 1, backgroundColor: 'rgba(40,18,5,0.65)', justifyContent: 'center', padding: 18 },
  sheetRibbon: { position: 'absolute', top: -26, left: 0, right: 0 },
  sheetClose: { position: 'absolute', top: -14, right: -8 },
});
