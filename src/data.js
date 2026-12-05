// data.js - contenuti di gioco: ingredienti, ricette, mondi, livelli.

export const ING = {
  bread: '🍞', meat: '🥩', cheese: '🧀', dough: '🫓', tomato: '🍅',
  lettuce: '🥬', cucumber: '🥒', rice: '🍚', fish: '🐟', avocado: '🥑',
  egg: '🥚', milk: '🥛', strawberry: '🍓', chocolate: '🍫', shrimp: '🦐',
  lemon: '🍋', butter: '🧈', bacon: '🥓', potato: '🥔', onion: '🧅',
  pepper: '🌶️', honey: '🍯', flour: '🌾', garlic: '🧄', salt: '🧂',
  carrot: '🥕', banana: '🍌', mushroom: '🍄',
  sausage: '🌭', bun: '🍔', mustard: '🟡', tortilla: '🫓', spaghetti: '🍝',
  patty: '🥩', mozzarella: '⚪', nori: '🟩', basil: '🌿', soy: '🍶',
  icecream: '🍨', cream: '🍦', sugar: '🧂', lobster: '🦞', curry: '🟠',
  syrup: '🍯', bbq: '🟤', cherry: '🍒', parmesan: '🧀', ribs: '🍖',
  oil: '🫒', peas: '🫛', bellpepper: '🫑', ginger: '🫚', corn: '🌽',
  beans: '🫘', creamcheese: '🧈', watermelon: '🍉',
};

// world = primo mondo in cui la ricetta appare
export const RECIPES = [
  // 1 Street Food
  { id: 'burger', name: 'Burger', icon: '🍔', world: 1, ingredients: ['bun', 'patty', 'cheese', 'lettuce'] },
  { id: 'hotdog', name: 'Hot Dog', icon: '🌭', world: 1, ingredients: ['bread', 'sausage', 'mustard', 'onion'] },
  { id: 'fries', name: 'Fries', icon: '🍟', world: 1, ingredients: ['potato', 'oil', 'salt'] },
  { id: 'taco', name: 'Taco', icon: '🌮', world: 1, ingredients: ['tortilla', 'meat', 'tomato', 'cheese'] },
  // 2 Italian Bistro
  { id: 'pizza', name: 'Pizza', icon: '🍕', world: 2, ingredients: ['dough', 'tomato', 'mozzarella', 'basil'] },
  { id: 'pasta', name: 'Pasta', icon: '🍝', world: 2, ingredients: ['spaghetti', 'tomato', 'basil', 'parmesan'] },
  { id: 'salad', name: 'Salad', icon: '🥗', world: 2, ingredients: ['lettuce', 'tomato', 'cucumber', 'oil'] },
  // 3 Sushi Bar
  { id: 'sushi', name: 'Sushi', icon: '🍣', world: 3, ingredients: ['rice', 'nori', 'fish', 'avocado'] },
  { id: 'ramen', name: 'Ramen', icon: '🍜', world: 3, ingredients: ['spaghetti', 'egg', 'meat', 'soy'] },
  { id: 'onigiri', name: 'Onigiri', icon: '🍙', world: 3, ingredients: ['rice', 'nori', 'fish', 'salt'] },
  // 4 Fine Dining
  { id: 'paella', name: 'Paella', icon: '🥘', world: 4, ingredients: ['rice', 'shrimp', 'peas', 'lemon'] },
  { id: 'fondue', name: 'Fondue', icon: '🫕', world: 4, ingredients: ['cheese', 'bread', 'garlic'] },
  // 5 Dessert House
  { id: 'cake', name: 'Cake', icon: '🍰', world: 5, ingredients: ['flour', 'egg', 'sugar', 'strawberry'] },
  { id: 'icecream', name: 'Sundae', icon: '🍨', world: 5, ingredients: ['icecream', 'chocolate', 'cream', 'cherry'] },
  // 6 Seafood Grill
  { id: 'friedshrimp', name: 'Fried Shrimp', icon: '🍤', world: 6, ingredients: ['shrimp', 'flour', 'egg', 'oil'] },
  { id: 'lobsterroll', name: 'Lobster Roll', icon: '🦞', world: 6, ingredients: ['bread', 'lobster', 'butter', 'lemon'] },
  // 7 Bakery
  { id: 'croissant', name: 'Croissant', icon: '🥐', world: 7, ingredients: ['flour', 'butter', 'egg', 'sugar'] },
  { id: 'bagel', name: 'Bagel', icon: '🥯', world: 7, ingredients: ['flour', 'creamcheese', 'salt'] },
  // 8 World Tour
  { id: 'burrito', name: 'Burrito', icon: '🌯', world: 8, ingredients: ['tortilla', 'rice', 'beans', 'meat'] },
  { id: 'curry', name: 'Curry', icon: '🍛', world: 8, ingredients: ['rice', 'meat', 'curry', 'onion'] },
  // 9 Breakfast Cafe
  { id: 'pancakes', name: 'Pancakes', icon: '🥞', world: 9, ingredients: ['flour', 'milk', 'egg', 'syrup'] },
  { id: 'eggs', name: 'Eggs & Bacon', icon: '🍳', world: 9, ingredients: ['egg', 'bacon', 'butter'] },
  // 10 BBQ House
  { id: 'ribs', name: 'Ribs', icon: '🍖', world: 10, ingredients: ['ribs', 'bbq', 'honey', 'garlic'] },
  { id: 'skewer', name: 'Skewer', icon: '🍢', world: 10, ingredients: ['meat', 'mushroom', 'bellpepper', 'onion'] },
];

export const WORLDS = [
  { id: 1, name: 'Street Food', icon: '🌮', color: '#f97316' },
  { id: 2, name: 'Italian Bistro', icon: '🍝', color: '#16a34a' },
  { id: 3, name: 'Sushi Bar', icon: '🍣', color: '#e11d48' },
  { id: 4, name: 'Fine Dining', icon: '🍷', color: '#a855f7' },
  { id: 5, name: 'Dessert House', icon: '🍰', color: '#ec4899' },
  { id: 6, name: 'Seafood Grill', icon: '🦞', color: '#0ea5e9' },
  { id: 7, name: 'Bakery', icon: '🥐', color: '#d97706' },
  { id: 8, name: 'World Tour', icon: '🌍', color: '#14b8a6' },
  { id: 9, name: 'Breakfast Cafe', icon: '🍳', color: '#eab308' },
  { id: 10, name: 'BBQ House', icon: '🍖', color: '#dc2626' },
].map((w) => ({ ...w, from: (w.id - 1) * 10 + 1, to: w.id * 10 }));

// Generatore pseudo-casuale con seme: ogni livello è sempre uguale.
const rng = (seed) => {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

const shuffle = (arr, rand) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const MAX_PLATE = 4;

const buildLevel = (id) => {
  const rand = rng(id);
  const world = Math.ceil(id / 10);
  const step = (id - 1) % 10; // 0..9 dentro il mondo
  const fresh = RECIPES.filter((r) => r.world === world);
  const old = RECIPES.filter((r) => r.world < world);

  // Numero di ordini: cresce nel mondo e con i mondi (2..6)
  const count = Math.min(6, 2 + Math.floor(step / 4) + Math.floor((world - 1) / 3));
  const orders = [];
  for (let i = 0; i < count; i += 1) {
    const pool = i % 2 === 0 || old.length === 0 ? fresh : old;
    orders.push(pool[Math.floor(rand() * pool.length)]);
  }

  // Ingredienti sul bancone: quelli necessari + distrattori
  const needed = [...new Set(orders.flatMap((o) => o.ingredients))];
  const tiles = Math.max(needed.length, Math.min(15, Math.max(8, needed.length + 2 + Math.floor(world / 2))));
  const others = shuffle(Object.keys(ING).filter((k) => !needed.includes(k)), rand);
  const counter = shuffle([...needed, ...others.slice(0, tiles - needed.length)], rand);

  // Tempo: secondi per ingrediente che si riducono andando avanti
  const totalIng = orders.reduce((n, o) => n + o.ingredients.length, 0);
  const perIng = Math.max(2.1, 3.4 - world * 0.12 - step * 0.03);
  const time = Math.round(totalIng * perIng + 8);

  return {
    id,
    world,
    orders,
    counter,
    time,
    coins: 20 + id * 2,
    // Le ricette restano visibili per i primi 3 mondi; poi si vedono solo
    // per qualche secondo a inizio livello (sfida di memoria).
    hideRecipesAfter: world >= 4 ? Math.max(3, 8 - Math.floor(world / 2)) : null,
  };
};

export const LEVELS = Array.from({ length: 100 }, (_, i) => buildLevel(i + 1));

export const starsFor = (timeLeft, total) => {
  const r = timeLeft / total;
  if (r >= 0.45) return 3;
  if (r >= 0.2) return 2;
  return 1;
};
