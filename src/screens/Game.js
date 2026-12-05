import React, { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CANDY, COLORS, F, outline, shadow } from '../theme';
import { MAX_PLATE, WORLDS, starsFor } from '../data';
import { Btn, RoundBtn, ScreenBg, Sheet, T } from '../components/ui';
import OutlineText from '../components/Logo';
import { BG_GAME, DishImg, FACE_IMG, IngImg } from '../art';
import Pop from '../components/Pop';
import AdService, { AdBanner } from '../../lib/AdService';
import SoundService from '../../lib/SoundService';
import { REWARDED_BONUS_SECONDS } from '../../lib/config';

const WRONG_PENALTY = 3;
const PEEK_COST = 2;
const CONTINUE_GEMS = 5;

function Customer({ recipe, done, hidden, onPeek, face, compact }) {
  const s = useRef(new Animated.Value(1)).current;
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: 1, duration: 900 + Math.random() * 500, useNativeDriver: true }),
      Animated.timing(bob, { toValue: 0, duration: 900 + Math.random() * 500, useNativeDriver: true }),
    ])).start();
  }, []);
  useEffect(() => {
    if (done) {
      Animated.sequence([
        Animated.spring(s, { toValue: 1.25, friction: 3, tension: 220, useNativeDriver: true }),
        Animated.spring(s, { toValue: 1, friction: 4, useNativeDriver: true }),
      ]).start();
    }
  }, [done]);
  return (
    <Pressable onPress={hidden && !done ? onPeek : undefined} style={[styles.customer, compact && { width: 112 }]}>
      <Animated.View style={[styles.bubble, compact && styles.bubbleCompact, done && styles.bubbleDone, { transform: [{ scale: s }] }]}>
        {done ? (
          <Text style={styles.happy}>💚</Text>
        ) : (
          <>
            <DishImg id={recipe.id} size={compact ? 38 : 50} />
            <View style={styles.recipeRow}>
              {recipe.ingredients.map((k, i) => (
                hidden ? <Text key={i} style={styles.recipeIng}>❓</Text> : <IngImg key={i} k={k} size={compact ? 18 : 22} style={{ marginHorizontal: 1 }} />
              ))}
            </View>
          </>
        )}
        <View style={[styles.tail, done && { borderTopColor: '#d8ffc9' }]} />
      </Animated.View>
      <Animated.Image
        source={face}
        style={[styles.face, compact && styles.faceCompact, done && styles.faceDone, { transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) }] }]}
      />
    </Pressable>
  );
}

function PlateItem({ k, i, compact }) {
  return <Pop from={0.1} style={{ marginLeft: i ? -8 : 0 }}><IngImg k={k} size={compact ? 40 : 52} /></Pop>;
}

function IngTile({ k, onPress, small }) {
  const s = useRef(new Animated.Value(0)).current;
  const go = (v) => Animated.spring(s, { toValue: v, friction: 4, tension: 400, useNativeDriver: true }).start();
  return (
    <Pressable onPressIn={() => go(1)} onPressOut={() => go(0)} onPress={onPress}>
      <Animated.View style={[styles.bowlEdge, { transform: [{ scale: s.interpolate({ inputRange: [0, 1], outputRange: [1, 0.88] }) }] }]}>
        <LinearGradient colors={['#ffffff', '#f6e7cf']} style={[styles.bowl, small && styles.bowlSmall]}>
          <IngImg k={k} size={small ? 40 : 48} />
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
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

  const doneCountNow = () => orders.filter((o) => o.done).length;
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
      showFloater(["Yummy!", "Great!", "Perfect!", "Delicious!"][doneCountNow() % 4], "#7dff4a");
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
      showFloater(`Wrong! -${WRONG_PENALTY}s`, "#ff6b5e");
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
  const timerColors = time <= 10 ? CANDY.red : time <= level.time * 0.4 ? CANDY.orange : CANDY.green;
  const doneCount = orders.filter((o) => o.done).length;

  return (
    <View style={{ flex: 1 }}>
      <ScreenBg image={BG_GAME} tint={[world.color + '55', 'rgba(255,240,215,0)', 'rgba(60,30,10,0.15)']} />
      {/* Tenda del ristorante */}
      <View style={styles.awning}>
        {Array.from({ length: 12 }, (_, i) => (
          <View key={i} style={[styles.stripe, { backgroundColor: i % 2 ? '#fff' : world.color }]} />
        ))}
      </View>

      {/* HUD */}
      <View style={styles.top}>
        <RoundBtn icon="⬅️" onPress={onBack} size={42} />
        <View style={{ alignItems: 'center' }}>
          <OutlineText text={`Level ${level.id}`} size={26} width={2.5} depth={3} />
          <View style={styles.worldTag}><Text style={styles.worldTxt}>{world.name}</Text></View>
        </View>
        <Animated.View style={{ transform: [{ scale: pulse }] }}>
          <View style={[styles.timerEdge, { backgroundColor: timerColors[2] }]}>
            <LinearGradient colors={timerColors.slice(0, 2)} style={styles.timer}>
              <Text style={[styles.timerTxt, outline(timerColors[2], 2)]}>⏱ {time}</Text>
            </LinearGradient>
          </View>
        </Animated.View>
      </View>
      <View style={styles.bar}>
        <LinearGradient colors={timerColors.slice(0, 2)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.barFill, { width: `${pct * 100}%` }]} />
      </View>

      {/* Clienti */}
      <View style={{ flex: 0.5 }} />
      <View style={styles.ordersHead}>
        <Text style={styles.ordersTxt}>Orders {doneCount}/{orders.length}</Text>
        {hidden && !peek ? <Text style={styles.peekTxt}>👀 Tap a customer to peek (-{PEEK_COST}s)</Text> : null}
      </View>
      <View style={styles.customers}>
        {orders.map((o, i) => (
          <Customer key={i} recipe={o.recipe} done={o.done} hidden={hidden && !peek} onPeek={doPeek} compact={orders.length > 3} face={FACE_IMG[(level.id * 5 + i * 7) % FACE_IMG.length]} />
        ))}
      </View>
      <View style={styles.diningCounter} />

      <View style={{ flex: 1 }} />

      {/* Bancone in legno con piatto */}
      <View style={styles.counterArea}>
        <Animated.View style={[styles.plateWrap, { transform: [{ translateX: shake }] }]}>
          <View style={styles.plateShadow} />
          <LinearGradient colors={['#ffffff', '#e9e2d8']} style={[styles.plate, orders.length > 3 && styles.plateCompact]}>
            <LinearGradient colors={['#f4efe8', '#ffffff']} style={[styles.plateInner, orders.length > 3 && styles.plateInnerCompact]}>
              {plate.length === 0
                ? <Text style={styles.plateHint}>Tap ingredients{'\n'}in order</Text>
                : plate.map((k, i) => <PlateItem key={`${i}-${k}`} k={k} i={i} compact={orders.length > 3} />)}
            </LinearGradient>
          </LinearGradient>
          {floater ? (
            <Pop key={floater.key} style={styles.floater}><OutlineText text={floater.text} size={22} color={floater.color} width={2} depth={2} /></Pop>
          ) : null}
        </Animated.View>
        <View style={styles.actions}>
          <RoundBtn icon="🗑️" color="red" size={50} onPress={() => setPlate([])} />
          <Btn title="SERVE" color="green" onPress={serve} disabled={!plate.length} sound={null} style={{ width: 170 }} />
          <RoundBtn icon="🎬" color="blue" size={50} onPress={() => extraTime(false)} />
        </View>
        <LinearGradient colors={['#c98a52', '#a5652f', '#8a4f22']} style={styles.counter}>
          <View style={styles.counterTop} />
          <View style={[styles.tiles, level.counter.length > 10 && { gap: 8, paddingTop: 10 }]}>
            {level.counter.map((k) => <IngTile key={k} k={k} small={level.counter.length > 10} onPress={() => add(k)} />)}
          </View>
        </LinearGradient>
      </View>
      <AdBanner />

      {/* Tempo scaduto */}
      <Modal visible={lost} transparent animationType="fade">
        <Sheet title="Time's up!" color="red">
          <Text style={{ fontSize: 64, textAlign: 'center' }}>⏰</Text>
          <T style={styles.loseTxt}>{doneCount}/{orders.length} customers served.{'\n'}Keep cooking?</T>
          {!usedVideo ? (
            <Btn color="blue" title={`🎬 +${REWARDED_BONUS_SECONDS}s FREE`} onPress={() => extraTime(true)} style={styles.loseBtn} />
          ) : null}
          <Btn color="purple" title={`💎 ${CONTINUE_GEMS}  +15s`} onPress={continueWithGems} disabled={gems < CONTINUE_GEMS} style={styles.loseBtn} />
          <Btn color="orange" title="↻ Retry" onPress={onRetry} style={styles.loseBtn} />
          <Pressable onPress={onBack}><T style={styles.quit}>Quit</T></Pressable>
        </Sheet>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  awning: { position: 'absolute', top: 0, left: 0, right: 0, height: 22, flexDirection: 'row', opacity: 0.9 },
  stripe: { flex: 1, borderBottomLeftRadius: 12, borderBottomRightRadius: 12 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingTop: 26 },
  worldTag: { backgroundColor: 'rgba(90,46,18,0.5)', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 2, marginTop: 2 },
  worldTxt: { color: '#fff', fontFamily: F.sb, fontSize: 12 },
  timerEdge: { borderRadius: 18, paddingBottom: 4, ...shadow },
  timer: { borderRadius: 18, paddingHorizontal: 12, height: 40, justifyContent: 'center', minWidth: 78, alignItems: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.6)' },
  timerTxt: { color: '#fff', fontFamily: F.b, fontSize: 20 },
  bar: { height: 12, backgroundColor: 'rgba(90,46,18,0.35)', marginHorizontal: 18, marginTop: 10, borderRadius: 6, overflow: 'hidden', borderWidth: 2, borderColor: 'rgba(255,255,255,0.6)' },
  barFill: { height: '100%', borderRadius: 6 },
  ordersHead: { alignItems: 'center', marginBottom: 8 },
  diningCounter: { height: 16, marginHorizontal: 18, marginTop: -4, borderRadius: 8, backgroundColor: 'rgba(90,46,18,0.25)', borderTopWidth: 3, borderTopColor: 'rgba(255,255,255,0.5)' },
  ordersTxt: { color: '#fff', fontFamily: F.b, fontSize: 15, ...outline('rgba(90,46,18,0.6)', 2) },
  peekTxt: { color: '#fff', fontFamily: F.sb, fontSize: 12, marginTop: 2 },
  customers: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', paddingHorizontal: 6, marginTop: 4 },
  customer: { width: 118, alignItems: 'center', marginBottom: 2 },
  bubble: { backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 8, paddingVertical: 8, alignItems: 'center', minWidth: 104, minHeight: 88, justifyContent: 'center', borderWidth: 3, borderColor: COLORS.creamEdge, ...shadow },
  bubbleCompact: { minWidth: 96, minHeight: 68, paddingVertical: 5, paddingHorizontal: 6 },
  faceCompact: { width: 54, height: 54, marginTop: 9 },
  plateCompact: { width: 200, height: 86, borderRadius: 86 },
  plateInnerCompact: { width: 158, height: 62, borderRadius: 70 },
  bubbleDone: { backgroundColor: '#d8ffc9', borderColor: COLORS.green },
  tail: { position: 'absolute', bottom: -12, width: 0, height: 0, borderLeftWidth: 9, borderRightWidth: 9, borderTopWidth: 12, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: '#fff' },
  dish: { fontSize: 38 },
  recipeRow: { flexDirection: 'row', backgroundColor: COLORS.cream2, borderRadius: 10, paddingHorizontal: 4, paddingVertical: 1, marginTop: 2 },
  recipeIng: { fontSize: 19, marginHorizontal: 1 },
  happy: { fontSize: 38 },
  face: { width: 76, height: 76, marginTop: 10 },
  faceDone: { opacity: 0.95 },
  counterArea: { alignItems: 'center' },
  plateWrap: { alignItems: 'center', marginBottom: 8 },
  plateShadow: { position: 'absolute', bottom: -8, width: 210, height: 26, borderRadius: 100, backgroundColor: 'rgba(90,46,18,0.3)' },
  plate: { width: 230, height: 116, borderRadius: 116, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#d9cfc2' },
  plateInner: { width: 178, height: 82, borderRadius: 90, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#e8dfd3' },
  plateIng: { fontSize: 44 },
  plateHint: { color: '#b9a690', fontSize: 13, textAlign: 'center', fontFamily: F.sb },
  floater: { position: 'absolute', top: -34 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 10 },
  counter: { alignSelf: 'stretch', paddingBottom: 12, borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  counterTop: { height: 14, backgroundColor: '#e3a86c', borderBottomWidth: 3, borderBottomColor: '#7a4318' },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, paddingTop: 12, paddingHorizontal: 10 },
  bowlEdge: { borderRadius: 34, backgroundColor: '#cbb08a', paddingBottom: 5, ...shadow },
  bowl: { width: 66, height: 66, borderRadius: 33, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  ingTxt: { fontSize: 36 },
  bowlSmall: { width: 54, height: 54, borderRadius: 27 },
  loseTxt: { textAlign: 'center', marginBottom: 10, fontSize: 17 },
  loseBtn: { marginTop: 10 },
  quit: { textAlign: 'center', marginTop: 14, color: COLORS.brownSoft },
});
