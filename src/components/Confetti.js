import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, View } from 'react-native';

const COLORS = ['#f5c518', '#f97316', '#22c55e', '#ec4899', '#0ea5e9', '#a855f7', '#fff7ed'];
const { width: W, height: H } = Dimensions.get('window');

function Piece({ i }) {
  const fall = useRef(new Animated.Value(0)).current;
  const cfg = useMemo(() => ({
    x: Math.random() * W,
    drift: (Math.random() - 0.5) * 120,
    size: 6 + Math.random() * 8,
    delay: Math.random() * 400,
    dur: 1600 + Math.random() * 1200,
    color: COLORS[i % COLORS.length],
    round: Math.random() > 0.6,
    spin: Math.random() > 0.5 ? 1 : -1,
  }), [i]);

  useEffect(() => {
    Animated.timing(fall, {
      toValue: 1, duration: cfg.dur, delay: cfg.delay, easing: Easing.in(Easing.quad), useNativeDriver: true,
    }).start();
  }, []);

  const style = {
    position: 'absolute',
    left: cfg.x,
    top: -20,
    width: cfg.size,
    height: cfg.round ? cfg.size : cfg.size * 0.5,
    borderRadius: cfg.round ? cfg.size / 2 : 2,
    backgroundColor: cfg.color,
    opacity: fall.interpolate({ inputRange: [0, 0.85, 1], outputRange: [1, 1, 0] }),
    transform: [
      { translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [0, H + 40] }) },
      { translateX: fall.interpolate({ inputRange: [0, 1], outputRange: [0, cfg.drift] }) },
      { rotate: fall.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${cfg.spin * 720}deg`] }) },
    ],
  };
  return <Animated.View style={style} />;
}

export default function Confetti({ count = 60 }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: count }, (_, i) => <Piece key={i} i={i} />)}
    </View>
  );
}
