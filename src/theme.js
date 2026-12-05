// theme.js - stile "casual mobile": colori vivaci, pannelli crema, bordi marroni.

export const COLORS = {
  cream: '#fff6e3',
  cream2: '#f8e6c4',
  creamEdge: '#e4bf86',
  brown: '#5a2e12',
  brown2: '#8a4b22',
  brownSoft: '#b07a4f',
  text: '#5a2e12',
  white: '#ffffff',
  gold: '#ffd23f',
  goldDark: '#e0a100',
  green: '#4cc22a',
  red: '#ff4d4d',
  orange: '#ff8a1f',
  shadow: 'rgba(90,46,18,0.35)',
  // compatibilità con il vecchio tema
  bg: '#ff9a3c', surface: '#fff6e3', border: '#e4bf86', muted: '#8a4b22', dim: '#b07a4f',
};

// Gradienti dei bottoni: [alto, basso, bordo 3D]
export const CANDY = {
  green: ['#9ff25a', '#45b81f', '#2c8211'],
  orange: ['#ffc24a', '#ff7f1a', '#c4500a'],
  blue: ['#7fd8ff', '#2e98ec', '#1a64ad'],
  pink: ['#ff9ad0', '#ff4fa0', '#c2266f'],
  purple: ['#c89bff', '#8b4cf0', '#5a24b0'],
  red: ['#ff8a7a', '#ef3b2f', '#a8190f'],
  gold: ['#ffe680', '#ffc21a', '#c48a00'],
  cream: ['#fffaf0', '#f3dfbd', '#c99d62'],
};

// Sfondo di ogni schermata/ristorante
export const BG = {
  home: ['#ffd36b', '#ff9a3c', '#ff6a3d'],
  levels: ['#8fd8ff', '#56b6f0', '#3a8fd8'],
  1: ['#ffd36b', '#ffa43c', '#ff7a3d'],
  2: ['#c9f27a', '#7fcf4a', '#3f9a3a'],
  3: ['#ffb3c1', '#ff7a99', '#d9466f'],
  4: ['#d6b8ff', '#9d6cf0', '#5e37b8'],
  5: ['#ffc6e6', '#ff8cc8', '#e0569f'],
  6: ['#9ee8ff', '#4cc3f0', '#2389c9'],
  7: ['#ffe0a3', '#ffbf5c', '#d98a2b'],
  8: ['#a3f0e0', '#4fd1b8', '#1f9c8a'],
  9: ['#fff2a3', '#ffd84a', '#e0a91f'],
  10: ['#ffb38a', '#ff7346', '#c9381f'],
};

export const F = {
  r: 'Fredoka_500Medium',
  sb: 'Fredoka_600SemiBold',
  b: 'Fredoka_700Bold',
};

export const shadow = {
  shadowColor: '#5a2e12',
  shadowOpacity: 0.3,
  shadowRadius: 6,
  shadowOffset: { width: 0, height: 4 },
  elevation: 6,
};

// Testo "da gioco": bianco con contorno marrone simulato
export const outline = (color = '#5a2e12', size = 3) => ({
  textShadowColor: color,
  textShadowOffset: { width: 0, height: size },
  textShadowRadius: 1,
});
