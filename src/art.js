// art.js - illustrazioni 2D (generate con Leonardo.ai, ritagliate in assets/art).
import React from 'react';
import { Image } from 'react-native';

export const ING_IMG = {
  avocado: require('../assets/art/ing/avocado.png'),
  bacon: require('../assets/art/ing/bacon.png'),
  banana: require('../assets/art/ing/banana.png'),
  bread: require('../assets/art/ing/bread.png'),
  butter: require('../assets/art/ing/butter.png'),
  carrot: require('../assets/art/ing/carrot.png'),
  cheese: require('../assets/art/ing/cheese.png'),
  chocolate: require('../assets/art/ing/chocolate.png'),
  cucumber: require('../assets/art/ing/cucumber.png'),
  dough: require('../assets/art/ing/dough.png'),
  egg: require('../assets/art/ing/egg.png'),
  fish: require('../assets/art/ing/fish.png'),
  flour: require('../assets/art/ing/flour.png'),
  garlic: require('../assets/art/ing/garlic.png'),
  honey: require('../assets/art/ing/honey.png'),
  lemon: require('../assets/art/ing/lemon.png'),
  lettuce: require('../assets/art/ing/lettuce.png'),
  meat: require('../assets/art/ing/meat.png'),
  milk: require('../assets/art/ing/milk.png'),
  mushroom: require('../assets/art/ing/mushroom.png'),
  onion: require('../assets/art/ing/onion.png'),
  pepper: require('../assets/art/ing/pepper.png'),
  potato: require('../assets/art/ing/potato.png'),
  rice: require('../assets/art/ing/rice.png'),
  salt: require('../assets/art/ing/salt.png'),
  shrimp: require('../assets/art/ing/shrimp.png'),
  strawberry: require('../assets/art/ing/strawberry.png'),
  tomato: require('../assets/art/ing/tomato.png'),
};

export const DISH_IMG = {
  bagel: require('../assets/art/dish/bagel.png'),
  burger: require('../assets/art/dish/burger.png'),
  burrito: require('../assets/art/dish/burrito.png'),
  cake: require('../assets/art/dish/cake.png'),
  croissant: require('../assets/art/dish/croissant.png'),
  curry: require('../assets/art/dish/curry.png'),
  eggs: require('../assets/art/dish/eggs.png'),
  fondue: require('../assets/art/dish/fondue.png'),
  friedshrimp: require('../assets/art/dish/friedshrimp.png'),
  fries: require('../assets/art/dish/fries.png'),
  hotdog: require('../assets/art/dish/hotdog.png'),
  icecream: require('../assets/art/dish/icecream.png'),
  lobsterroll: require('../assets/art/dish/lobsterroll.png'),
  onigiri: require('../assets/art/dish/onigiri.png'),
  paella: require('../assets/art/dish/paella.png'),
  pancakes: require('../assets/art/dish/pancakes.png'),
  pasta: require('../assets/art/dish/pasta.png'),
  pizza: require('../assets/art/dish/pizza.png'),
  ramen: require('../assets/art/dish/ramen.png'),
  ribs: require('../assets/art/dish/ribs.png'),
  salad: require('../assets/art/dish/salad.png'),
  skewer: require('../assets/art/dish/skewer.png'),
  sushi: require('../assets/art/dish/sushi.png'),
  taco: require('../assets/art/dish/taco.png'),
};

export const FACE_IMG = [
  require('../assets/art/face/c0.png'),
  require('../assets/art/face/c1.png'),
  require('../assets/art/face/c2.png'),
  require('../assets/art/face/c3.png'),
  require('../assets/art/face/c4.png'),
  require('../assets/art/face/c5.png'),
  require('../assets/art/face/c6.png'),
  require('../assets/art/face/c7.png'),
  require('../assets/art/face/c8.png'),
  require('../assets/art/face/c9.png'),
  require('../assets/art/face/c10.png'),
  require('../assets/art/face/c11.png'),
];

export const CHEF_IMG = require('../assets/art/chef.png');
export const BG_HOME = require('../assets/art/bg_home.jpg');
export const BG_GAME = require('../assets/art/bg_game.jpg');

export function IngImg({ k, size = 40, style }) {
  return <Image source={ING_IMG[k]} style={[{ width: size, height: size }, style]} resizeMode="contain" />;
}

export function DishImg({ id, size = 48, style }) {
  return <Image source={DISH_IMG[id]} style={[{ width: size, height: size }, style]} resizeMode="contain" />;
}
