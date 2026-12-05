// meta.js - Daily Reward, Missioni giornaliere, Classifica.

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);

// ------------------------------------------------------------- Daily Reward
export const DAILY_REWARDS = [
  { coins: 50 }, { coins: 75 }, { gems: 5 }, { coins: 100 },
  { coins: 150 }, { gems: 10 }, { coins: 200, gems: 25 },
];

// daily = { last: 'YYYY-MM-DD' | null, streak: n }
export const dailyStatus = (daily) => {
  const t = today();
  if (daily?.last === t) return { canClaim: false, day: daily.streak % 7 };
  const continues = daily?.last && daysBetween(daily.last, t) === 1;
  const streak = continues ? daily.streak : 0;
  return { canClaim: true, day: streak % 7, streak };
};

export const claimDaily = (daily) => {
  const st = dailyStatus(daily);
  if (!st.canClaim) return null;
  return {
    reward: DAILY_REWARDS[st.day],
    daily: { last: today(), streak: st.streak + 1 },
  };
};

// ------------------------------------------------------------------ Missioni
const MISSION_TEMPLATES = [
  { key: 'levels', label: (n) => `Complete ${n} levels`, targets: [3, 5], reward: { coins: 100 } },
  { key: 'dishes', label: (n) => `Serve ${n} dishes`, targets: [15, 25], reward: { coins: 120 } },
  { key: 'stars3', label: (n) => `Get 3 stars ${n} times`, targets: [2, 3], reward: { gems: 5 } },
  { key: 'videos', label: () => 'Watch 1 video', targets: [1, 1], reward: { coins: 60 } },
  { key: 'coins', label: (n) => `Earn ${n} coins`, targets: [300, 500], reward: { gems: 3 } },
  { key: 'perfect', label: (n) => `Finish ${n} levels with no mistakes`, targets: [2, 3], reward: { coins: 150 } },
];

const hash = (str) => [...str].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export const missionsForToday = () => {
  const t = today();
  const h = hash(t);
  const picked = [];
  let i = h;
  while (picked.length < 3) {
    const tpl = MISSION_TEMPLATES[i % MISSION_TEMPLATES.length];
    if (!picked.find((m) => m.key === tpl.key)) {
      const target = tpl.targets[(h >> picked.length) % 2];
      picked.push({ key: tpl.key, label: tpl.label(target), target, reward: tpl.reward });
    }
    i += h % 2 ? 1 : 5; // passi coprimi con 6: visita tutti i modelli
  }
  return picked;
};

// missions = { date, progress: {key: n}, claimed: [key] }
export const freshMissions = (missions) =>
  missions?.date === today() ? missions : { date: today(), progress: {}, claimed: [] };

export const addProgress = (missions, key, amount = 1) => {
  const m = freshMissions(missions);
  return { ...m, progress: { ...m.progress, [key]: (m.progress[key] || 0) + amount } };
};

export const claimableMissions = (missions) => {
  const m = freshMissions(missions);
  return missionsForToday().filter((x) => (m.progress[x.key] || 0) >= x.target && !m.claimed.includes(x.key)).length;
};

// ---------------------------------------------------------------- Classifica
// Classifica locale contro chef CPU (nessun server). Il punteggio del
// giocatore = stelle totali * 100 + livelli completati * 25.
const RIVALS = [
  ['Chef Marco', 7200], ['Chef Yuki', 6100], ['Chef Amélie', 5200],
  ['Chef Diego', 4300], ['Chef Priya', 3400], ['Chef Hans', 2600],
  ['Chef Lina', 1800], ['Chef Omar', 1100], ['Chef Sofia', 600], ['Chef Leo', 250],
];

export const playerScore = (stars, unlocked) =>
  Object.values(stars || {}).reduce((a, b) => a + b, 0) * 100 + (unlocked - 1) * 25;

export const leaderboard = (score) =>
  [...RIVALS.map(([name, s]) => ({ name, score: s, cpu: true })), { name: 'You', score, me: true }]
    .sort((a, b) => b.score - a.score)
    .map((r, i) => ({ ...r, rank: i + 1 }));
