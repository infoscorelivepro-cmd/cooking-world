import React from 'react';
import { Text, View } from 'react-native';
import { F } from '../theme';

// Testo con contorno vero: copie spostate in 8 direzioni + ombra sotto.
export default function OutlineText({ text, size = 40, color = '#fff', stroke = '#5a2e12', width = 3, depth = 4, style }) {
  const base = { fontFamily: F.b, fontSize: size, letterSpacing: 1, textAlign: 'center' };
  const offsets = [];
  for (let a = 0; a < 16; a += 1) {
    const ang = (a / 16) * Math.PI * 2;
    offsets.push([Math.cos(ang) * width, Math.sin(ang) * width]);
  }
  return (
    <View style={style}>
      <Text style={[base, { color: stroke, position: 'absolute', left: 0, right: 0, top: depth }]}>{text}</Text>
      {offsets.map(([x, y], i) => (
        <Text key={i} style={[base, { color: stroke, position: 'absolute', left: x, right: -x, top: y }]}>{text}</Text>
      ))}
      <Text style={[base, { color }]}>{text}</Text>
    </View>
  );
}
