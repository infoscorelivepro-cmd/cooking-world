// SoundService.js - Cooking World
// Effetti sonori con expo-audio + vibrazione con expo-haptics.
// Rispetta i toggle "Sound" e "Vibration" delle impostazioni.

import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';

const SOURCES = {
  tap: require('../assets/sounds/tap.wav'),
  serve: require('../assets/sounds/serve.wav'),
  wrong: require('../assets/sounds/wrong.wav'),
  coin: require('../assets/sounds/coin.wav'),
  win: require('../assets/sounds/win.wav'),
  lose: require('../assets/sounds/lose.wav'),
  tick: require('../assets/sounds/tick.wav'),
};

const HAPTIC = {
  tap: () => Haptics.selectionAsync(),
  serve: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  wrong: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
  win: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  lose: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
  coin: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
};

class SoundServiceImpl {
  enabled = true;
  haptics = true;
  players = {};

  async init() {
    try {
      // Non interrompe la musica dell'utente e segue l'interruttore silenzioso su iOS
      await setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' });
    } catch (e) {}
    Object.entries(SOURCES).forEach(([key, src]) => {
      try {
        this.players[key] = createAudioPlayer(src);
      } catch (e) {}
    });
  }

  setEnabled(v) { this.enabled = !!v; }
  setHaptics(v) { this.haptics = !!v; }

  play(name) {
    if (this.haptics && HAPTIC[name]) HAPTIC[name]().catch(() => {});
    if (!this.enabled) return;
    const p = this.players[name];
    if (!p) return;
    try {
      p.seekTo(0)?.catch?.(() => {});
      p.play();
    } catch (e) {}
  }
}

export default new SoundServiceImpl();
