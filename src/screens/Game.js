import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, shadow } from '../theme';
import { ING, MAX_PLATE, WORLDS, starsFor } from '../data';
import { Btn, Sheet } from '../components/ui';
import Pop from '../components/Pop';
import AdService, { AdBanner } from '../../lib/AdService';
import SoundService from '../../lib/SoundService';
import { REWARDED_BONUS_SECONDS } from '../../lib/config';

const WRONG_PENALTY = 3;
const PEEK_COST = 2;
const CONTINUE_GEMS = 5;

function OrderCard({ recipe, done, hidden, onPeek }) {
  const s = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (done) {
      Animated.sequence([
        Animated.spring(s, { toValue: 1.2, friction: 3, tension: 200, useNativeDriver: true }),
        Animated.spring(s, { toValue: 0.92, friction: 5, useNativeDriver: true }),
      ]).start();
    }
  }, [done]);
  return (
    <Pressable onPress={hidden && !done ? onPeek : undefined}>
      <Animated.View style={[styles.order, done && styles.orderDone, { transform: [{ scale: s }] }]}>
        <Text style={styles.orderIcon}>{recipe.icon}</Text>
        <Text style={styles.orderName} numberOfLines={1}>{recipe.name}</Text>
        <View style={styles.orderIngs}>
          {recipe.ingredients.map((k, i) => (
            <Text key={i} style={styles.orderIng}>{hidden && !done ? '❓' : ING[k]}</Text>
          ))}
        </View>
        {done ? <View style={styles.check}><Text style={styles.checkTxt}>✓</Text></View> : null}
      </Animated.View>
    </Pressable>
  );
}

function PlateItem({ k }) {
  return <Pop from={0.2}><Text style={styles.plateIng}>{ING[k]}</Text></Pop>;
}

export default function Game({ level, gems, onWin, onBack, onRetry, onSpendGems, onVideoWatched, onDishServed }) {
  const world = WORLDS[level.world - 1];
  const [orders, setOrders] = useState(level.orders.map((r) => ({ recipe: r, done: false })));
  const [plate, setPlate] = useState([]);
  const [time, setTime] = useState(level.time);
  const [running, setRunning] = useState(true);
  const [lost, setLost] = useState(false);
  const [usedVideo, setUsedVideo] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [peek, setPeek] = useState(false);
  const [floater, setFloater] = useState(null);

  const shake = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;
  const finished = useRef(false);

  // Timer
  useEffect(() => {
    if (!running) return undefined;
    const t = setInterval(() => setTime((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (!running) return;
    if (time <= 5 && time > 0) SoundService.play('tick');
    if (time <= 10 && time > 0) {
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.25, duration: 120, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();
    }
    if (time === 0 && !finished.current) {
      setRunning(false);
      setLost(true);
      SoundService.play('lose');
    }
  }, [time, running]);

  // Ricette nascoste dopo qualche secondo nei mondi avanzati
  useEffect(() => {
    if (!level.hideRecipesAfter) return undefined;
    const t = setTimeout(() => setHidden(true), level.hideRecipesAfter * 1000);
    return () => clearTimeout(t);
  }, []);

  const showFloater = (text, color) => {
    setFloater({ text, color, key: Date.now() });
    setTimeout(() => setFloater(null), 900);
  };

  const add = (k) => {
    if (!running || plate.length >= MAX_PLATE) return;
    SoundService.play('tap');
    setPlate((p) => [...p, k]);
  };

  const serve = () => {
    if (!running || plate.length === 0) return;
    const idx = orders.findIndex((o) => !o.done && o.recipe.ingredients.length === plate.length
      && o.recipe.ingredients.every((ing, i) => ing === plate[i]));
    if (idx >= 0) {
      SoundService.play('serve');
      onDishServed?.();
      const next = orders.map((o, i) => (i === idx ? { ...o, done: true } : o));
      setOrders(next);
      setPlate([]);
      showFloater(`${orders[idx].recipe.icon} Served!`, COLORS.green);
      if (next.every((o) => o.done)) {
        finished.current = true;
        setRunning(false);
        const stars = starsFor(time, level.time);
        setTimeout(() => onWin({ stars, timeLeft: time, mistakes }), 450);
      }
    } else {
      SoundService.play('wrong');
      setMistakes((m) => m + 1);
      setTime((t) => Math.max(0, t - WRONG_PENALTY));
      showFloater(`Wrong order! -${WRONG_PENALTY}s`, COLORS.red);
      Animated.sequence(
        [12, -12, 8, -8, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 50, useNativeDriver: true })),
      ).start();
      setPlate([]);
    }
  };

  const doPeek = () => {
    if (peek || !running) return;
    setPeek(true);
    setTime((t) => Math.max(1, t - PEEK_COST));
    setTimeout(() => setPeek(false), 2000);
  };

  const extraTime = async (fromLose) => {
    if (!fromLose && !running) return;
    setRunning(false); // pausa durante il video
    const ok = await AdService.showRewarded(() => {
      onVideoWatched?.();
      setTime((t) => t + REWARDED_BONUS_SECONDS);
    });
    if (ok) SoundService.play('coin');
    if (fromLose) {
      if (ok) { setUsedVideo(true); setLost(false); setRunning(true); }
    } else if (!finished.current) {
      setRunning(true);
    }
  };

  const continueWithGems = () => {
    if (!onSpendGems(CONTINUE_GEMS)) return;
    SoundService.play('coin');
    setTime(15);
    setLost(false);
    setRunning(true);
  };

  const pct = Math.min(1, time / level.time);
  const timerColor = time <= 10 ? COLORS.red : time <= level.time * 0.4 ? COLORS.orange : COLORS.green;
  const doneCount = orders.filter((o) => o.done).length;

  return (
    <View style={{ flex: 1 }}>
      {/* Barra superiore */}
      <View style={styles.top}>
        <Pressable onPress={onBack} hitSlop={12}><Text style={styles.back}>←</Text></Pressable>
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.lvlTitle}>Level {level.id}</Text>
          <Text style={[styles.worldName, { color: world.color }]}>{world.icon} {world.name}</Text>
        </View>
        <Animated.View style={[styles.timer, { borderColor: timerColor, transform: [{ scale: pulse }] }]}>
          <Text style={[styles.timerTxt, { color: timerColor }]}>⏱ {time}s</Text>
        </Animated.View>
      </View>
      <View style={styles.bar}><View style={[styles.barFill, { width: `${pct * 100}%`, backgroundColor: timerColor }]} /></View>

      {/* Ordini */}
      <Text style={styles.section}>ORDERS {doneCount}/{orders.length}{hidden && !peek ? '  ·  tap a card to peek (-2s)' : ''}</Text>
      <View style={styles.orders}>
        {orders.map((o, i) => (
          <OrderCard key={i} recipe={o.recipe} done={o.done} hidden={hidden && !peek} onPeek={doPeek} />
        ))}
      </View>

      {/* Piatto */}
      <Animated.View style={[styles.plateWrap, { transform: [{ translateX: shake }] }]}>
        <View style={styles.plate}>
          <View style={styles.plateInner}>
            {plate.length === 0
              ? <Text style={styles.plateHint}>Tap ingredients{'\n'}in the right order</Text>
              : plate.map((k, i) => <PlateItem key={`${i}-${k}`} k={k} />)}
          </View>
        </View>
        {floater ? (
          <Pop key={floater.key} style={styles.floater}><Text style={[styles.floaterTxt, { color: floater.color }]}>{floater.text}</Text></Pop>
        ) : null}
      </Animated.View>
      <View style={styles.actions}>
        <Btn small color={COLORS.surface2} title="🗑 Clear" onPress={() => setPlate([])} disabled={!plate.length} />
        <Btn color={COLORS.green} title="SERVE 🍽️" onPress={serve} disabled={!plate.length} sound={null} style={{ paddingHorizontal: 36 }} />
      </View>

      {/* Bancone ingredienti */}
      <View style={styles.counter}>
        {level.counter.map((k) => (
          <Pressable key={k} onPress={() => add(k)} style={({ pressed }) => [styles.ing, pressed && { transform: [{ scale: 0.9 }] }]}>
            <Text style={styles.ingTxt}>{ING[k]}</Text>
          </Pressable>
        ))}
      </View>

      <View style={{ flex: 1 }} />
      <View style={styles.bottomRow}>
        <Btn small color={COLORS.orange} onPress={() => extraTime(false)}>
          <Text style={styles.rewTxt}>▶ Watch video  +{REWARDED_BONUS_SECONDS}s</Text>
        </Btn>
      </View>
      <AdBanner />

      {/* Tempo scaduto */}
      <Modal visible={lost} transparent animationType="fade">
        <Sheet title="⏰ Time's up!">
          <Text style={styles.loseTxt}>{doneCount}/{orders.length} orders served. Keep cooking?</Text>
          {!usedVideo ? (
            <Btn color={COLORS.orange} title={`▶ Watch video  +${REWARDED_BONUS_SECONDS}s`} onPress={() => extraTime(true)} style={styles.loseBtn} />
          ) : null}
          <Btn color={COLORS.surface} onPress={continueWithGems} disabled={gems < CONTINUE_GEMS} style={styles.loseBtn}>
            <Text style={styles.rewTxt}>💎 {CONTINUE_GEMS}  Continue +15s</Text>
          </Btn>
          <Btn color={COLORS.green} title="↻ Retry" onPress={onRetry} style={styles.loseBtn} />
          <Pressable onPress={onBack}><Text style={styles.quit}>Quit</Text></Pressable>
        </Sheet>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8 },
  back: { color: COLORS.text, fontSize: 28, width: 40 },
  lvlTitle: { color: COLORS.text, fontSize: 20, fontWeight: '900' },
  worldName: { fontSize: 12, fontWeight: '700' },
  timer: { borderWidth: 2, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4, minWidth: 74, alignItems: 'center', backgroundColor: COLORS.surface },
  timerTxt: { fontWeight: '900', fontSize: 15 },
  bar: { height: 6, backgroundColor: COLORS.surface, marginHorizontal: 16, marginTop: 10, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 },
  section: { color: COLORS.dim, fontSize: 11, fontWeight: '800', letterSpacing: 1, marginLeft: 16, marginTop: 12 },
  orders: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, paddingHorizontal: 10, marginTop: 6 },
  order: { width: 104, backgroundColor: COLORS.surface, borderRadius: 14, padding: 8, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, ...shadow },
  orderDone: { opacity: 0.45, borderColor: COLORS.green },
  orderIcon: { fontSize: 30 },
  orderName: { color: COLORS.text, fontSize: 11, fontWeight: '800', marginTop: 2 },
  orderIngs: { flexDirection: 'row', marginTop: 4, backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: 8, paddingHorizontal: 4, paddingVertical: 2 },
  orderIng: { fontSize: 15, marginHorizontal: 1 },
  check: { position: 'absolute', top: -6, right: -6, backgroundColor: COLORS.green, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  checkTxt: { color: '#fff', fontWeight: '900' },
  plateWrap: { alignItems: 'center', marginTop: 14 },
  plate: { width: 200, height: 110, borderRadius: 100, backgroundColor: '#e7dccf', alignItems: 'center', justifyContent: 'center', ...shadow },
  plateInner: { width: 170, height: 84, borderRadius: 90, backgroundColor: '#f8f1e7', borderWidth: 2, borderColor: '#d6c7b5', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  plateIng: { fontSize: 32 },
  plateHint: { color: '#a08c78', fontSize: 11, textAlign: 'center', fontWeight: '600' },
  floater: { position: 'absolute', top: -10, backgroundColor: 'rgba(0,0,0,0.75)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  floaterTxt: { fontWeight: '900', fontSize: 14 },
  actions: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 14 },
  counter: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 16, paddingHorizontal: 12, paddingVertical: 12, marginHorizontal: 12, backgroundColor: '#5a3a26', borderRadius: 18, borderTopWidth: 4, borderTopColor: '#7a5238' },
  ing: { width: 62, height: 62, backgroundColor: '#f3e6d4', borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 4, borderBottomColor: '#c9b296' },
  ingTxt: { fontSize: 32 },
  bottomRow: { alignItems: 'center', marginBottom: 8 },
  rewTxt: { color: '#fff', fontWeight: '800', fontSize: 14 },
  loseTxt: { color: COLORS.muted, textAlign: 'center', marginBottom: 12 },
  loseBtn: { marginTop: 8 },
  quit: { color: COLORS.muted, textAlign: 'center', marginTop: 16 },
});
