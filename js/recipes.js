// Every recipe in the bakery. A recipe is a category plus up to three ingredients:
//   a = first pick (batter, dough, filling...), b = second pick (frosting, glaze...), t = topping.
// To add one, append a row to its category. Never reorder or rename ids: saves refer to them.

export const FLAVORS = {
  van: ['Vanilla', '#f8e2a8'], choc: ['Chocolate', '#6d3b24'], cherry: ['Cherry', '#d3213f'],
  straw: ['Strawberry', '#f27a92'], lemon: ['Lemon', '#ffdf4f'], blue: ['Blueberry', '#5c62b8'],
  velvet: ['Red velvet', '#a91d32'], carrot: ['Carrot', '#d9823b'], match: ['Matcha', '#9dbb58'],
  coco: ['Coconut', '#fff6e8'], caramel: ['Caramel', '#d28a34'], pump: ['Pumpkin', '#e07b28'],
  banana: ['Banana', '#fbe07c'], cream: ['Whipped cream', '#fffaf0'], cheese: ['Cream cheese', '#fdf1d6'],
  mint: ['Mint', '#a5e0c4'], rasp: ['Raspberry', '#d43a6b'], lav: ['Lavender', '#bba2e0'],
  pb: ['Peanut butter', '#c98f4e'], coffee: ['Coffee', '#7d5239'], orange: ['Orange', '#fb9a34'],
  apple: ['Apple', '#e6b863'], peach: ['Peach', '#ffb27d'], pecan: ['Pecan', '#9a5b2d'],
  lime: ['Key lime', '#c6e08a'], ube: ['Ube', '#8a5cb5'], maple: ['Maple', '#b9692b'],
  ginger: ['Gingerbread', '#a8632f'], oat: ['Oatmeal', '#d6ae76'], sugar: ['Sugar dough', '#f5dcae'],
  snick: ['Cinnamon', '#c98a55'], rose: ['Rose', '#f7b1c1'], pist: ['Pistachio', '#b3c77a'],
  honey: ['Honey', '#efb136'], black: ['Blackberry', '#5a2a5e'], rhu: ['Rhubarb', '#e0586b'],
  hazel: ['Hazelnut', '#8a5636'], white: ['White chocolate', '#fbeed3'], cotton: ['Cotton candy', '#ffb6dd'],
  almond: ['Almond', '#e9c794'], custard: ['Custard', '#fbd669'], ham: ['Ham and cheese', '#f4a58c'],
  spin: ['Spinach feta', '#6f9a4c'], milk: ['Milk tea', '#cfa27a'], cola: ['Cherry cola', '#5b1f23'],
  plain: ['Plain flour', '#f3ddb3'], wheat: ['Whole wheat', '#bd8a52'], rye: ['Dark rye', '#7a4f34'],
  garlic: ['Garlic butter', '#f3d36d'], olive: ['Olive and herb', '#a3a35a'], raisin: ['Cinnamon raisin', '#b77a4a'],
  jala: ['Jalapeño', '#8cbc4e'], sour: ['Sourdough', '#e6c793'], melon: ['Watermelon', '#ff6b74'],
  mango: ['Mango', '#ffb52e'], hibi: ['Hibiscus', '#c42c5e'], fudge: ['Hot fudge', '#4a2416'],
  toffee: ['Toffee', '#b5702f'], guava: ['Guava', '#ff8f8a'], passion: ['Passion fruit', '#f6b93b'], grape: ['Grape', '#7b4aa0'],
  fig: ['Fig', '#7a3f5e'], churro: ['Churro', '#d99a52'], tres: ['Three milks', '#fff1d8'], kiwi: ['Kiwi', '#9ccb4a'],
  bubble: ['Bubblegum', '#ff9ac9'], cran: ['Cranberry', '#b81f3c'], sesame: ['Black sesame', '#6b6670'], potato: ['Sweet potato', '#e8853a'],
};

// name, colour, shape drawn by art-food.js
export const TOPPINGS = {
  cherry: ['Cherries', '#d3152f', 'cherry'], straw: ['Strawberries', '#ee3f55', 'straw'],
  blue: ['Blueberries', '#4b57ad', 'ball'], rasp: ['Raspberries', '#d8326b', 'berry'],
  black: ['Blackberries', '#4d2456', 'berry'], rain: ['Rainbow sprinkles', '#ff6fa3', 'sprink'],
  csprink: ['Chocolate sprinkles', '#59301d', 'sprink1'], chip: ['Chocolate chips', '#4c2717', 'chip'],
  wchip: ['White chips', '#fff3da', 'chip'], nut: ['Chopped nuts', '#b97a43', 'nut'],
  pecan: ['Pecans', '#8d4f26', 'pecan'], mint: ['Mint leaves', '#57b27c', 'leaf'],
  lemon: ['Lemon slices', '#ffe15a', 'slice'], orange: ['Orange slices', '#ff9d35', 'slice'],
  lime: ['Lime slices', '#a5d653', 'slice'], star: ['Star candy', '#ffd23e', 'star'],
  heart: ['Candy hearts', '#ff5d86', 'heart'], mallow: ['Marshmallows', '#ffffff', 'mallow'],
  cookie: ['Cookie crumble', '#3d2b28', 'cookie'], flower: ['Sugar flowers', '#c6a3ec', 'flower'],
  coco: ['Coconut flakes', '#fffdf4', 'flake'], cara: ['Caramel cubes', '#cf8630', 'cube'],
  cane: ['Candy canes', '#e8384a', 'cane'], dust: ['Powdered sugar', '#ffffff', 'dust'],
  cinn: ['Cinnamon sugar', '#b26d38', 'dust'], carrot: ['Sugar carrots', '#f58a33', 'carrot'],
  bacon: ['Candied bacon', '#a93c2b', 'bacon'], cream: ['Cream puffs', '#fffaf0', 'dollop'],
  gold: ['Gold leaf', '#f5c542', 'star'], pump: ['Candy pumpkins', '#f07f24', 'pumpkin'],
  pretz: ['Pretzel bits', '#a9612b', 'nut'], seed: ['Seeds', '#f4e3b9', 'sprink1'],
  kiwi: ['Kiwi slices', '#9ccb4a', 'slice'], grape: ['Grapes', '#8a55b0', 'ball'], pop: ['Caramel popcorn', '#f3cf7a', 'mallow'], toff: ['Toffee bits', '#b5702f', 'cube'],
  cran: ['Cranberries', '#c9203f', 'ball'], bstar: ['Blue stars', '#6fb4ec', 'star'], daisy: ['Sugar daisies', '#fffaf0', 'flower'], ghost: ['Gummy hearts', '#8fd05c', 'heart'],
};

// steps: [kind, options]. Kinds live in steps.js. "bake" steps run in an oven on their own.
export const CATS = {
  cupcake: { name: 'Cupcakes', one: 'Cupcake', lvl: 1, price: 12, aName: 'Batter', bName: 'Frosting',
    steps: [['pick', 'a'], ['pour'], ['bake', 6], ['pick', 'b'], ['swirl'], ['place', 't']] },
  cookie: { name: 'Cookies', one: 'Cookie', lvl: 1, price: 9, aName: 'Dough',
    steps: [['pick', 'a'], ['scoop'], ['bake', 5], ['sprinkle', 't']] },
  drink: { name: 'Drinks', one: 'Drink', lvl: 2, price: 8, aName: 'Drink',
    steps: [['pick', 'a'], ['pour'], ['stir'], ['place', 't']] },
  donut: { name: 'Donuts', one: 'Donut', lvl: 3, price: 12, aName: 'Dough', bName: 'Glaze',
    steps: [['stamp'], ['bake', 4.5, 'fry'], ['pick', 'b'], ['dunk'], ['sprinkle', 't']] },
  pie: { name: 'Pies', one: 'Pie', lvl: 5, price: 17, aName: 'Filling',
    steps: [['pick', 'a'], ['pour'], ['lattice'], ['bake', 8], ['place', 't']] },
  sundae: { name: 'Sundaes', one: 'Sundae', lvl: 7, price: 15, aName: 'Ice cream', bName: 'Sauce',
    steps: [['pick', 'a'], ['stack', 3], ['pick', 'b'], ['drizzle'], ['place', 't']] },
  pastry: { name: 'Pastries', one: 'Pastry', lvl: 9, price: 16, aName: 'Filling', bName: 'Drizzle',
    steps: [['roll'], ['pick', 'a'], ['fold'], ['bake', 6.5], ['drizzle']] },
  bread: { name: 'Breads', one: 'Bread', lvl: 12, price: 15, aName: 'Dough',
    steps: [['pick', 'a'], ['knead'], ['score'], ['bake', 8.5]] },
  macaron: { name: 'Macarons', one: 'Macaron', lvl: 15, price: 20, aName: 'Shells', bName: 'Filling',
    steps: [['pick', 'a'], ['pipe'], ['bake', 5], ['pick', 'b'], ['stack', 1]] },
  layer: { name: 'Layer cakes', one: 'Layer cake', lvl: 18, price: 30, aName: 'Batter', bName: 'Frosting',
    steps: [['pick', 'a'], ['pour'], ['bake', 8], ['stack', 2], ['pick', 'b'], ['spread'], ['place', 't']] },
};

// [name, a, b, t, shape]
const ROWS = {
  cupcake: [
    ['Cherry Vanilla Cupcake', 'van', 'cherry', 'cherry'], ['Double Chocolate Cupcake', 'choc', 'choc', 'chip'],
    ['Strawberry Cloud Cupcake', 'straw', 'cream', 'straw'], ['Lemon Drop Cupcake', 'lemon', 'lemon', 'lemon'],
    ['Red Velvet Cupcake', 'velvet', 'cheese', 'heart'], ['Blueberry Morning Cupcake', 'blue', 'cream', 'blue'],
    ['Birthday Cupcake', 'van', 'straw', 'rain'], ['Carrot Patch Cupcake', 'carrot', 'cheese', 'carrot'],
    ['Mint Chip Cupcake', 'choc', 'mint', 'chip'], ['Coconut Snowball Cupcake', 'coco', 'coco', 'coco'],
    ['Salted Caramel Cupcake', 'caramel', 'caramel', 'cara'], ['Lavender Honey Cupcake', 'honey', 'lav', 'flower'],
    ['Matcha Raspberry Cupcake', 'match', 'rasp', 'rasp'], ['Pumpkin Patch Cupcake', 'pump', 'cheese', 'pump'],
    ['Midnight Ube Cupcake', 'ube', 'ube', 'star'],
    ['Bubblegum Pop Cupcake', 'bubble', 'bubble', 'rain'], ['Churro Cupcake', 'churro', 'caramel', 'cinn'], ['Passion Sunrise Cupcake', 'passion', 'orange', 'orange'], ['Toffee Crunch Cupcake', 'toffee', 'cream', 'toff'], ['Movie Night Cupcake', 'choc', 'caramel', 'pop']],
  cookie: [
    ['Chocolate Chip Cookie', 'van', '', 'chip'], ['Rainbow Sugar Cookie', 'sugar', '', 'rain'],
    ['Cherry Almond Cookie', 'almond', '', 'cherry'], ['Peanut Butter Cookie', 'pb', '', 'nut'],
    ['Snickerdoodle', 'snick', '', 'cinn'], ['Oatmeal Berry Cookie', 'oat', '', 'blue'],
    ['Triple Chocolate Cookie', 'choc', '', 'wchip'], ['Lemon Crinkle Cookie', 'lemon', '', 'dust'],
    ['Gingerbread Cookie', 'ginger', '', 'star'], ["S'mores Cookie", 'choc', '', 'mallow'],
    ['Maple Pecan Cookie', 'maple', '', 'pecan'], ['Red Velvet Heart Cookie', 'velvet', '', 'heart'],
    ['Matcha White Chip Cookie', 'match', '', 'wchip'], ['Peppermint Mocha Cookie', 'coffee', '', 'cane'],
    ['Cookies and Cream Cookie', 'coco', '', 'cookie'],
    ['Cranberry Orange Cookie', 'orange', '', 'cran'], ['Black Sesame Cookie', 'sesame', '', 'seed'], ['Toffee Crunch Cookie', 'toffee', '', 'toff'], ['Daisy Garden Cookie', 'lav', '', 'daisy'], ['Candied Bacon Cookie', 'maple', '', 'bacon']],
  drink: [
    ['Cherry Soda', 'cherry', '', 'cherry', 'glass'], ['Hot Chocolate', 'choc', '', 'mallow', 'mug'],
    ['Pink Lemonade', 'straw', '', 'lemon', 'glass'], ['Vanilla Latte', 'coffee', '', 'cinn', 'mug'],
    ['Strawberry Milkshake', 'rose', '', 'straw', 'glass'], ['Matcha Latte', 'match', '', 'dust', 'mug'],
    ['Blueberry Fizz', 'blue', '', 'mint', 'glass'], ['Caramel Macchiato', 'caramel', '', 'cara', 'mug'],
    ['Orange Creamsicle', 'orange', '', 'orange', 'glass'], ['Peppermint Mocha', 'fudge', '', 'cane', 'mug'],
    ['Mango Smoothie', 'mango', '', 'mint', 'glass'], ['Pumpkin Spice Latte', 'pump', '', 'cinn', 'mug'],
    ['Watermelon Cooler', 'melon', '', 'lime', 'glass'], ['Lavender Milk Tea', 'lav', '', 'flower', 'mug'],
    ['Cherry Cola Float', 'cola', '', 'cream', 'glass'],
    ['Kiwi Cooler', 'kiwi', '', 'kiwi', 'glass'], ['Guava Splash', 'guava', '', 'mint', 'glass'], ['Toffee Nut Latte', 'toffee', '', 'nut', 'mug'], ['Grape Soda Pop', 'grape', '', 'grape', 'glass'], ['Ube Latte', 'ube', '', 'star', 'mug']],
  donut: [
    ['Cherry Glazed Donut', '', 'cherry', 'wchip'], ['Sprinkle Party Donut', '', 'straw', 'rain'],
    ['Chocolate Frosted Donut', '', 'choc', 'csprink'], ['Lemon Zinger Donut', '', 'lemon', 'dust'],
    ['Maple Bacon Donut', '', 'maple', 'bacon'], ['Cookies and Cream Donut', '', 'white', 'cookie'],
    ['Blueberry Glazed Donut', '', 'blue', 'blue'], ['Boston Peanut Donut', '', 'pb', 'nut'],
    ['Coconut Cloud Donut', '', 'coco', 'coco'], ['Starry Night Donut', '', 'ube', 'star'],
    ['Mint Garden Donut', '', 'mint', 'flower'], ['Caramel Crunch Donut', '', 'caramel', 'pretz'],
    ['Sweetheart Donut', '', 'rose', 'heart'], ['Orange Sunrise Donut', '', 'orange', 'orange'],
    ['Cotton Candy Donut', '', 'cotton', 'mallow'],
    ['Passion Fruit Donut', '', 'passion', 'daisy'], ['Bubblegum Donut', '', 'bubble', 'rain'], ['Movie Theater Donut', '', 'caramel', 'pop'], ['Kiwi Lime Donut', '', 'lime', 'kiwi'], ['Raspberry Rose Donut', '', 'rasp', 'rasp']],
  pie: [
    ['Classic Cherry Pie', 'cherry', '', 'cherry'], ['Grandma Apple Pie', 'apple', '', 'cinn'],
    ['Wild Blueberry Pie', 'blue', '', 'blue'], ['Pumpkin Pie', 'pump', '', 'cream'],
    ['Peach Cobbler Pie', 'peach', '', 'mint'], ['Southern Pecan Pie', 'pecan', '', 'pecan'],
    ['Key Lime Pie', 'lime', '', 'lime'], ['Strawberry Rhubarb Pie', 'rhu', '', 'straw'],
    ['Lemon Meringue Pie', 'lemon', '', 'cream'], ['Blackberry Pie', 'black', '', 'black'],
    ['Chocolate Silk Pie', 'choc', '', 'cream'], ['Coconut Cream Pie', 'coco', '', 'coco'],
    ['Banana Cream Pie', 'banana', '', 'dust'], ['Raspberry Heart Pie', 'rasp', '', 'heart'],
    ['Peanut Butter Cup Pie', 'pb', '', 'chip'],
    ['Sweet Potato Pie', 'potato', '', 'mallow'], ['Cranberry Pie', 'cran', '', 'cran'], ['Fig and Honey Pie', 'fig', '', 'nut'], ['Passion Fruit Pie', 'passion', '', 'cream'], ['Concord Grape Pie', 'grape', '', 'grape']],
  sundae: [
    ['Cherry on Top Sundae', 'van', 'fudge', 'cherry'], ['Strawberry Sundae', 'straw', 'straw', 'straw'],
    ['Brownie Batter Sundae', 'choc', 'fudge', 'cookie'], ['Banana Split', 'banana', 'choc', 'cherry'],
    ['Mint Chip Sundae', 'mint', 'fudge', 'chip'], ['Caramel Pecan Sundae', 'pecan', 'caramel', 'pecan'],
    ['Birthday Sundae', 'cotton', 'white', 'rain'], ['Blueberry Swirl Sundae', 'blue', 'white', 'blue'],
    ['Peach Melba Sundae', 'peach', 'rasp', 'rasp'], ['Coffee Crunch Sundae', 'coffee', 'caramel', 'nut'],
    ['Tropical Sundae', 'mango', 'coco', 'coco'], ['Pistachio Rose Sundae', 'pist', 'rose', 'flower'],
    ['Campfire Sundae', 'hazel', 'fudge', 'mallow'], ['Citrus Burst Sundae', 'orange', 'lemon', 'orange'],
    ['Galaxy Sundae', 'ube', 'white', 'star'],
    ['Bubblegum Sundae', 'bubble', 'white', 'ghost'], ['Churro Sundae', 'churro', 'caramel', 'cinn'], ['Black Sesame Sundae', 'sesame', 'honey', 'seed'], ['Guava Paradise Sundae', 'guava', 'passion', 'kiwi'], ['Movie Night Sundae', 'van', 'caramel', 'pop']],
  pastry: [
    ['Butter Croissant', 'plain', 'honey', '', 'croissant'], ['Cherry Danish', 'cherry', 'white', '', 'danish'],
    ['Cinnamon Roll', 'snick', 'cheese', '', 'roll'], ['Chocolate Croissant', 'choc', 'choc', '', 'croissant'],
    ['Chocolate Eclair', 'custard', 'fudge', '', 'eclair'], ['Apple Turnover', 'apple', 'caramel', '', 'turnover'],
    ['Blueberry Danish', 'blue', 'white', '', 'danish'], ['Almond Croissant', 'almond', 'white', '', 'croissant'],
    ['Strawberry Eclair', 'straw', 'rose', '', 'eclair'], ['Orange Morning Roll', 'orange', 'orange', '', 'roll'],
    ['Peach Turnover', 'peach', 'honey', '', 'turnover'], ['Lemon Curd Danish', 'lemon', 'lemon', '', 'danish'],
    ['Pecan Sticky Bun', 'pecan', 'maple', '', 'roll'], ['Matcha Eclair', 'match', 'match', '', 'eclair'],
    ['Raspberry Turnover', 'rasp', 'white', '', 'turnover'],
    ['Guava Danish', 'guava', 'cheese', '', 'danish'], ['Fig Croissant', 'fig', 'honey', '', 'croissant'], ['Cranberry Morning Bun', 'cran', 'orange', '', 'roll'], ['Pistachio Eclair', 'pist', 'pist', '', 'eclair'], ['Pumpkin Turnover', 'pump', 'maple', '', 'turnover']],
  bread: [
    ['Country Loaf', 'plain', '', '', 'loaf'], ['French Baguette', 'sour', '', '', 'baguette'],
    ['Banana Bread', 'banana', '', '', 'loaf'], ['Sourdough Round', 'sour', '', '', 'round'],
    ['Garlic Baguette', 'garlic', '', '', 'baguette'], ['Honey Wheat Loaf', 'wheat', '', '', 'loaf'],
    ['Cinnamon Raisin Loaf', 'raisin', '', '', 'loaf'], ['Olive Herb Round', 'olive', '', '', 'round'],
    ['Pumpkin Bread', 'pump', '', '', 'loaf'], ['Dark Rye Round', 'rye', '', '', 'round'],
    ['Jalapeño Cheddar Round', 'jala', '', '', 'round'], ['Spinach Feta Baguette', 'spin', '', '', 'baguette'],
    ['Cherry Chocolate Loaf', 'cherry', '', '', 'loaf'], ['Lemon Blueberry Loaf', 'blue', '', '', 'loaf'],
    ['Ham and Cheese Baguette', 'ham', '', '', 'baguette'],
    ['Cranberry Walnut Round', 'cran', '', '', 'round'], ['Sweet Potato Loaf', 'potato', '', '', 'loaf'], ['Fig Baguette', 'fig', '', '', 'baguette'], ['Black Sesame Loaf', 'sesame', '', '', 'loaf'], ['Maple Oat Round', 'oat', '', '', 'round']],
  macaron: [
    ['Cherry Blossom Macaron', 'rose', 'cherry', ''], ['Vanilla Bean Macaron', 'van', 'cream', ''],
    ['Pistachio Macaron', 'pist', 'white', ''], ['Raspberry Macaron', 'rasp', 'rasp', ''],
    ['Lemon Macaron', 'lemon', 'custard', ''], ['Chocolate Macaron', 'choc', 'fudge', ''],
    ['Lavender Macaron', 'lav', 'blue', ''], ['Salted Caramel Macaron', 'caramel', 'caramel', ''],
    ['Mint Chocolate Macaron', 'mint', 'choc', ''], ['Coffee Macaron', 'coffee', 'hazel', ''],
    ['Matcha Macaron', 'match', 'straw', ''], ['Coconut Lime Macaron', 'coco', 'lime', ''],
    ['Ube Macaron', 'ube', 'coco', ''], ['Orange Blossom Macaron', 'orange', 'honey', ''],
    ['Cotton Candy Macaron', 'cotton', 'mint', ''],
    ['Passion Fruit Macaron', 'passion', 'choc', ''], ['Bubblegum Macaron', 'bubble', 'cream', ''], ['Black Sesame Macaron', 'sesame', 'white', ''], ['Guava Cream Macaron', 'guava', 'cheese', ''], ['Churro Macaron', 'churro', 'fudge', '']],
  layer: [
    ['The Cherry Cake', 'van', 'cherry', 'cherry'], ['Black Forest Cake', 'choc', 'cream', 'cherry'],
    ['Birthday Layer Cake', 'van', 'cotton', 'rain'], ['Strawberry Shortcake', 'van', 'cream', 'straw'],
    ['Red Velvet Cake', 'velvet', 'cheese', 'rasp'], ['Carrot Cake', 'carrot', 'cheese', 'carrot'],
    ['Lemon Layer Cake', 'lemon', 'lemon', 'blue'], ['Death by Chocolate Cake', 'choc', 'fudge', 'chip'],
    ['Coconut Dream Cake', 'coco', 'coco', 'coco'], ['Hummingbird Cake', 'banana', 'cheese', 'pecan'],
    ['Lavender Garden Cake', 'lav', 'lav', 'flower'], ['Tiramisu Cake', 'coffee', 'cream', 'cinn'],
    ['Peppermint Winter Cake', 'choc', 'mint', 'cane'], ['Sweetheart Cake', 'straw', 'rose', 'heart'],
    ['Royal Wedding Cake', 'white', 'white', 'gold'],
    ['Tres Leches Cake', 'tres', 'cream', 'cinn'], ['Bubblegum Party Cake', 'bubble', 'bubble', 'bstar'], ['Sticky Toffee Cake', 'toffee', 'toffee', 'toff'], ['Daisy Chain Cake', 'lemon', 'mint', 'daisy'], ['Fig and Honey Cake', 'honey', 'cheese', 'pecan']],
};

export const CAT_IDS = Object.keys(CATS);
export const RECIPES = [];
for (const cat of CAT_IDS) ROWS[cat].forEach(([name, a, b, t, shape], i) => {
  RECIPES.push({ id: cat + i, cat, name, a, b, t, shape, price: Math.round(CATS[cat].price * (1 + i * 0.045)) });
});

// Unlock order: six to start, then three each level, and four from level 10. A new category arrives with its first three.
export const START = 6, PER_LEVEL = 3;
(function setLevels() {
  const left = Object.fromEntries(CAT_IDS.map(c => [c, RECIPES.filter(r => r.cat === c)]));
  let lvl = 1;
  while (CAT_IDS.some(c => left[c].length)) {
    let n = lvl === 1 ? START : lvl < 10 ? PER_LEVEL : PER_LEVEL + 1;
    const fresh = CAT_IDS.filter(c => CATS[c].lvl === lvl);
    while (n > 0) {
      const open = CAT_IDS.filter(c => CATS[c].lvl <= lvl && left[c].length);
      if (!open.length) break;
      const from = fresh.length && lvl > 1 ? fresh[0] : open.sort((x, y) => left[y].length - left[x].length)[0];
      const r = left[from].shift();
      r.lvl = lvl; n--;
    }
    lvl++;
  }
})();
export const LAST_UNLOCK = Math.max(...RECIPES.map(r => r.lvl));

export const pool = (cat, key) => [...new Set(ROWS[cat].map(r => r[{ a: 1, b: 2, t: 3 }[key]]).filter(Boolean))];
export const SHAPES = { drink: ['glass', 'mug'], pastry: ['croissant', 'danish', 'roll', 'eclair', 'turnover'], bread: ['loaf', 'baguette', 'round'] };
