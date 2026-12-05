import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

// Fa "spuntare" il contenuto con una molla quando appare.
export default function Pop({ children, delay = 0, from = 0.3, style }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: 1, delay, friction: 5, tension: 120, useNativeDriver: true }).start();
  }, []);
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [from, 1] });
  return <Animated.View style={[style, { opacity: v, transform: [{ scale }] }]}>{children}</Animated.View>;
}
