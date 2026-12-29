// Every recipe in the bakery. A recipe is a category plus up to three ingredients:
//   a = first pick (batter, dough, filling...), b = second pick (frosting, glaze...), t = topping, m = what is folded into the batter (muffins only).
// To add one, append a row to its category. Never reorder or rename ids: saves refer to them.

import { NEW, TOPS, TASTES } from './shops.js';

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
  mango: ['Mango', '#ffb52e'], fudge: ['Hot fudge', '#4a2416'],
  toffee: ['Toffee', '#b5702f'], guava: ['Guava', '#ff8f8a'], passion: ['Passion fruit', '#f6b93b'], grape: ['Grape', '#7b4aa0'],
  fig: ['Fig', '#7a3f5e'], churro: ['Churro', '#d99a52'], tres: ['Three milks', '#fff1d8'], kiwi: ['Kiwi', '#9ccb4a'],
  // only sold in the other towns
  salt: ['Salted caramel', '#dba155'], pine: ['Pineapple', '#ffd84a'], lychee: ['Lychee', '#fbd3dc'], lagoon: ['Blue lagoon', '#3fb6dc'], spice: ['Mulled spice', '#9c3b2e'], chest: ['Chestnut', '#8f5b3a'], snow: ['Snow cream', '#eef6ff'], cocoa: ['Hot cocoa', '#7a4a35'], redb: ['Red bean', '#8e3b3a'], lotus: ['Lotus paste', '#c4853f'], taro: ['Taro', '#b79ad6'], jas: ['Jasmine', '#dcebb4'],
  galaxy: ['Galaxy grape', '#5b3fa8'], moon: ['Moon cheese', '#f6e08a'], sdust: ['Stardust', '#ffd3ee'], mars: ['Blood orange', '#e2502f'], comet: ['Blue raspberry', '#5fcdee'], glow: ['Green apple', '#93ee6a'],
  bubble: ['Bubblegum', '#ff9ac9'], cran: ['Cranberry', '#b81f3c'], sesame: ['Black sesame', '#6b6670'], potato: ['Sweet potato', '#e8853a'],
  ...TASTES,
  bday: ['Birthday cake', '#ffd8c4'], cdough: ['Cookie dough', '#dcae72'], bscotch: ['Butterscotch', '#e39a2f'], bmilk: ['Buttermilk', '#f6dfa6'], cheddar: ['Cheese sauce', '#f9b233'], mustard: ['Honey mustard', '#dcab2c'], corn: ['Golden corn', '#f0c650'],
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
  flk: ['Chocolate flakes', '#5b3220', 'flk'], wcurl: ['White chocolate curls', '#fff1d2', 'curl'], pbcup: ['Peanut butter cups', '#6d3b24', 'pbcup'], gbear: ['Gummy bears', '#e8344e', 'gbear'], gworm: ['Gummy worms', '#ff9d2e', 'gworm'],
  gring: ['Sour gummy rings', '#ff8a3c', 'gring'], gdrop: ['Gumdrops', '#b066d6', 'gdrop'], jbean: ['Jelly beans', '#f0568a', 'jbean'], hcomb: ['Honeycomb bits', '#eda52a', 'cube'],
  cdriz: ['Chocolate squiggles', '#4a2416', 'zig'], wdriz: ['White squiggles', '#fff6e2', 'zig'], pdriz: ['Pink squiggles', '#ff86b0', 'zig'], spearl: ['Sugar pearls', '#f6edf6', 'spearl'], butter: ['Butter pats', '#ffe272', 'pat'], bana: ['Banana slices', '#fbe59a', 'bana'],
  // for pretzels: 2 keeps them out of the contests, where nobody asked for a salty cake
  csalt: ['Salt crystals', '#ffffff', 'salt', 2], parm: ['Grated cheese', '#ffe07a', 'grate', 2],
  // from the other towns: 2 keeps them out of the contests
  shell: ['Candy shells', '#ffb59a', 'shell', 2], sfish: ['Sugar starfish', '#ff9250', 'sfish', 2], taffy: ['Saltwater taffy', '#ff9ac0', 'taffy', 2],
  snowf: ['Snowflake sprinkles', '#8fd0f2', 'snowsp', 2], gman: ['Gingerbread men', '#b5722f', 'gman', 2], stick: ['Cinnamon sticks', '#9a5a30', 'stick', 2], sball: ['Snowballs', '#ffffff', 'sball', 2],
  boba: ['Tapioca pearls', '#4a2a22', 'boba', 2], fort: ['Fortune cookies', '#e5ab5c', 'fort', 2], drag: ['Dragon fruit', '#f03f8c', 'drag', 2], mochi: ['Mochi bites', '#ffd0dc', 'mochi', 2], coinc: ['Chocolate coins', '#f0b62f', 'coinc', 2],
  // space: mostly real candy, and a few silly ones
  srock: ['Space rocks', '#7d7396', 'srock', 2], planet: ['Candy planets', '#ff9d5c', 'planet', 2], rocket: ['Sugar rockets', '#f4f1f8', 'rocket', 2], popc: ['Popping candy', '#5fd0e8', 'popc', 2], crys: ['Rock candy', '#9d7ae0', 'crys', 2],
  ...TOPS,
  // for the tops of muffins
  streu: ['Streusel crumbs', '#dba45c', 'streu', 2], psug: ['Crunchy sugar', '#fffaf0', 'salt', 2],
  // for the silliest contest only: never on an order, never on a normal shelf
  sock: ['Old socks', '#8c9bb0', 'sock', 1], fish: ['Fish bones', '#e6ecef', 'fish', 1], worm: ['Wiggly worms', '#d98a94', 'worm', 1], eye: ['Eyeballs', '#ffffff', 'eye', 1], slime: ['Green slime', '#8ccf3c', 'slime', 1], shroom: ['Soggy mushrooms', '#a98a6d', 'shroom', 1], onion: ['Raw onions', '#d9b3dd', 'onion', 1],
};

// bake = seconds in the oven (or fryer). Pancakes need it twice, once for each side. How each one is made lives in kitchen.js.
export const CATS = {
  cupcake: { name: 'Cupcakes', one: 'Cupcake', lvl: 1, price: 12, bName: 'Frosting', bake: 6 },
  cookie: { name: 'Cookies', one: 'Cookie', lvl: 1, price: 9, bake: 5 },
  drink: { name: 'Drinks', one: 'Drink', lvl: 2, price: 8, bake: 0 },
  donut: { name: 'Donuts', one: 'Donut', lvl: 3, price: 12, bName: 'Glaze', bake: 4.5, fry: true },
  pie: { name: 'Pies', one: 'Pie', lvl: 7, price: 17, bake: 8 },
  sundae: { name: 'Sundaes', one: 'Sundae', lvl: 8, price: 15, bName: 'Sauce', bake: 0 },
  pastry: { name: 'Pastries', one: 'Pastry', lvl: 10, price: 16, bName: 'Drizzle', bake: 6.5 },
  bread: { name: 'Breads', one: 'Bread', lvl: 12, price: 15, bake: 8.5 },
  macaron: { name: 'Macarons', one: 'Macaron', lvl: 15, price: 20, bName: 'Filling', bake: 5 },
  layer: { name: 'Layer cakes', one: 'Layer cake', lvl: 5, price: 26, bName: 'Frosting', bake: 8 },
  cakepop: { name: 'Cake pops', one: 'Cake pop', lvl: 4, price: 13, bName: 'Coating', bake: 4.5 },
  waffle: { name: 'Waffles', one: 'Waffle', lvl: 9, price: 16, bName: 'Sauce', bake: 5.5, iron: true },
  pretzel: { name: 'Pretzels', one: 'Pretzel', lvl: 6, price: 14, bName: 'Dip', bake: 5.5 },
  brownie: { name: 'Brownies', one: 'Brownie', lvl: 13, price: 15, bName: 'Icing', bake: 6 },
  muffin: { name: 'Muffins', one: 'Muffin', lvl: 11, price: 14, bName: 'Glaze', bake: 6 },
  pancake: { name: 'Pancakes', one: 'Pancake', lvl: 14, price: 18, bName: 'Syrup', bake: 3.2, griddle: true },
  tart: { name: 'Toaster tarts', one: 'Toaster tart', lvl: 16, price: 17, bName: 'Icing', bake: 4.6, toast: true },
};

// [name, a, b, t, shape, m]
const ROWS = {
  cupcake: [
    ['Cherry Vanilla Cupcake', 'van', 'cherry', 'cherry'], ['Double Chocolate Cupcake', 'choc', 'choc', 'chip'],
    ['Strawberry Cloud Cupcake', 'straw', 'cream', 'straw'], ['Lemon Drop Cupcake', 'lemon', 'lemon', 'lemon'],
    ['Red Velvet Cupcake', 'velvet', 'cheese', 'heart'], ['Blueberry Morning Cupcake', 'blue', 'cream', 'blue'],
    ['Birthday Cupcake', 'van', 'straw', 'rain'], ['Carrot Patch Cupcake', 'carrot', 'cheese', 'carrot'],
    ['Mint Chip Cupcake', 'choc', 'mint', 'chip'], ['Coconut Snowball Cupcake', 'coco', 'coco', 'coco'],
    ['Salted Caramel Cupcake', 'caramel', 'caramel', 'cara'], ['Lavender Honey Cupcake', 'honey', 'lav', 'hcomb'],
    ['Matcha Raspberry Cupcake', 'match', 'rasp', 'rasp'], ['Pumpkin Patch Cupcake', 'pump', 'cheese', 'pump'],
    ['Midnight Ube Cupcake', 'ube', 'ube', 'star'],
    ['Bubblegum Pop Cupcake', 'bubble', 'bubble', 'jbean'], ['Churro Cupcake', 'churro', 'caramel', 'cinn'], ['Passion Sunrise Cupcake', 'passion', 'orange', 'orange'], ['Toffee Crunch Cupcake', 'toffee', 'cream', 'toff'], ['Movie Night Cupcake', 'choc', 'caramel', 'pop']],
  cookie: [
    ['Chocolate Chip Cookie', 'van', '', 'chip'], ['Rainbow Sugar Cookie', 'sugar', '', 'rain'],
    ['Cherry Almond Cookie', 'almond', '', 'cherry'], ['Peanut Butter Cookie', 'pb', '', 'nut'],
    ['Snickerdoodle', 'snick', '', 'cinn'], ['Oatmeal Berry Cookie', 'oat', '', 'blue'],
    ['Triple Chocolate Cookie', 'choc', '', 'wcurl'], ['Lemon Crinkle Cookie', 'lemon', '', 'dust'],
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
    ['Blueberry Glazed Donut', '', 'blue', 'blue'], ['Peanut Butter Cup Donut', '', 'pb', 'pbcup'],
    ['Coconut Cloud Donut', '', 'coco', 'coco'], ['Starry Night Donut', '', 'ube', 'star'],
    ['Mint Garden Donut', '', 'mint', 'flower'], ['Caramel Crunch Donut', '', 'caramel', 'pretz'],
    ['Sweetheart Donut', '', 'rose', 'heart'], ['Orange Sunrise Donut', '', 'orange', 'orange'],
    ['Cotton Candy Donut', '', 'cotton', 'gdrop'],
    ['Passion Fruit Donut', '', 'passion', 'daisy'], ['Bubblegum Donut', '', 'bubble', 'gring'], ['Movie Theater Donut', '', 'caramel', 'pop'], ['Kiwi Lime Donut', '', 'lime', 'kiwi'], ['Raspberry Rose Donut', '', 'rasp', 'rasp']],
  pie: [
    ['Classic Cherry Pie', 'cherry', '', 'cherry'], ['Grandma Apple Pie', 'apple', '', 'cinn'],
    ['Wild Blueberry Pie', 'blue', '', 'blue'], ['Pumpkin Pie', 'pump', '', 'cream'],
    ['Peach Cobbler Pie', 'peach', '', 'mint'], ['Southern Pecan Pie', 'pecan', '', 'pecan'],
    ['Key Lime Pie', 'lime', '', 'lime'], ['Strawberry Rhubarb Pie', 'rhu', '', 'straw'],
    ['Lemon Meringue Pie', 'lemon', '', 'cream'], ['Blackberry Pie', 'black', '', 'black'],
    ['Chocolate Silk Pie', 'choc', '', 'flk'], ['Coconut Cream Pie', 'coco', '', 'coco'],
    ['Banana Cream Pie', 'banana', '', 'dust'], ['Raspberry Heart Pie', 'rasp', '', 'heart'],
    ['Peanut Butter Cup Pie', 'pb', '', 'pbcup'],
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
    ['Gummy Bear Sundae', 'bubble', 'white', 'gbear'], ['Churro Sundae', 'churro', 'caramel', 'cinn'], ['Black Sesame Sundae', 'sesame', 'honey', 'seed'], ['Guava Paradise Sundae', 'guava', 'passion', 'kiwi'], ['Movie Night Sundae', 'van', 'caramel', 'pop']],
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
    ['Lemon Layer Cake', 'lemon', 'lemon', 'blue'], ['Death by Chocolate Cake', 'choc', 'fudge', 'flk'],
    ['Coconut Dream Cake', 'coco', 'coco', 'coco'], ['Hummingbird Cake', 'banana', 'cheese', 'pecan'],
    ['Lavender Garden Cake', 'lav', 'lav', 'flower'], ['Tiramisu Cake', 'coffee', 'cream', 'cinn'],
    ['Peppermint Winter Cake', 'choc', 'mint', 'cane'], ['Sweetheart Cake', 'straw', 'rose', 'heart'],
    ['Royal Wedding Cake', 'white', 'white', 'gold'],
    ['Tres Leches Cake', 'tres', 'cream', 'cinn'], ['Candy Shop Cake', 'bubble', 'bubble', 'gworm'], ['Sticky Toffee Cake', 'toffee', 'toffee', 'toff'], ['Daisy Chain Cake', 'lemon', 'mint', 'daisy'], ['Fig and Honey Cake', 'honey', 'cheese', 'pecan']],
  cakepop: [
    ['Cherry Kiss Pop', 'van', 'cherry', 'wdriz'], ['Birthday Wish Pop', 'bday', 'white', 'rain'],
    ['Double Chocolate Pop', 'choc', 'choc', 'wdriz'], ['Strawberry Swirl Pop', 'straw', 'white', 'pdriz'],
    ['Cookie Dough Pop', 'cdough', 'white', 'chip'], ['Lemon Sunshine Pop', 'lemon', 'lemon', 'spearl'],
    ['Red Velvet Valentine Pop', 'velvet', 'rose', 'heart'], ['Cookies and Cream Pop', 'choc', 'white', 'cookie'],
    ['Mint Meltaway Pop', 'choc', 'mint', 'csprink'], ['Peanut Butter Cup Pop', 'choc', 'pb', 'pbcup'],
    ['Cotton Candy Cloud Pop', 'cotton', 'cotton', 'spearl'], ['Carnival Popcorn Pop', 'van', 'caramel', 'pop'],
    ['Blueberry Moon Pop', 'blue', 'lav', 'bstar'], ['Little Snowball Pop', 'coco', 'white', 'coco'],
    ["S'mores on a Stick", 'ginger', 'fudge', 'mallow'], ['Matcha Meadow Pop', 'match', 'match', 'daisy'],
    ['Bunny Hop Pop', 'carrot', 'white', 'carrot'], ['Morning Mocha Pop', 'coffee', 'white', 'cdriz'],
    ['Starlight Ube Pop', 'ube', 'ube', 'star'], ['The Golden Hour Pop', 'bscotch', 'caramel', 'gold']],
  waffle: [
    ['Sunday Morning Waffle', 'bmilk', 'maple', 'butter'], ['Strawberry Patch Waffle', 'van', 'cream', 'straw'],
    ['Going Bananas Waffle', 'banana', 'caramel', 'bana'], ['Black Forest Waffle', 'choc', 'fudge', 'cherry'],
    ['Blueberry Breakfast Waffle', 'bmilk', 'blue', 'blue'], ['Churro Fair Waffle', 'churro', 'white', 'cinn'],
    ['Lumberjack Waffle', 'wheat', 'maple', 'bacon'], ['Red Velvet Brunch Waffle', 'velvet', 'cheese', 'wchip'],
    ['Peanut Butter Jelly Waffle', 'pb', 'grape', 'nut'], ['Island Breeze Waffle', 'coco', 'mango', 'kiwi'],
    ['Midnight Snack Waffle', 'cdough', 'fudge', 'cookie'], ['Autumn Leaves Waffle', 'pump', 'bscotch', 'pecan'],
    ['Purple Dream Waffle', 'ube', 'white', 'flower'], ['Queen of Brunch Waffle', 'lemon', 'rasp', 'cream']],
  pretzel: [
    ['Old Town Salted Pretzel', 'plain', '', 'csalt'], ['Cinnamon Sugar Pretzel', 'snick', '', 'cinn'],
    ['Chocolate Dipped Pretzel', 'plain', 'choc', 'rain'], ['Game Night Cheese Pretzel', 'plain', 'cheddar', 'csalt'],
    ['Strawberry Stroll Pretzel', 'sugar', 'straw', 'wdriz'], ['Honey Mustard Pretzel', 'wheat', 'mustard', 'csalt'],
    ['Caramel Pecan Pretzel', 'plain', 'caramel', 'pecan'], ['Garlic Knot Pretzel', 'garlic', '', 'parm'],
    ['Cookies and Cream Pretzel', 'choc', 'white', 'cookie'], ['Everything Pretzel', 'sour', '', 'seed'],
    ['Peanut Butter Cup Pretzel', 'choc', 'pb', 'pbcup'], ['Maple Harvest Pretzel', 'pump', 'maple', 'cran'],
    ['Blueberry Fair Pretzel', 'sugar', 'blue', 'spearl'], ['Smoky Bacon Pretzel', 'rye', 'cheddar', 'bacon'],
    ['Midnight Mint Pretzel', 'choc', 'mint', 'csprink'], ['The Golden Twist', 'sugar', 'caramel', 'gold']],
  brownie: [
    ['Fudgy Corner Brownie', 'choc', '', 'nut'], ['Classic Blondie', 'bscotch', '', 'chip'],
    ['Birthday Sprinkle Brownie', 'choc', 'straw', 'rain'], ['Salted Caramel Brownie', 'choc', 'caramel', 'csalt'],
    ['Peanut Butter Cup Brownie', 'choc', 'pb', 'pbcup'], ['Raspberry Kiss Brownie', 'choc', 'rasp', 'wchip'],
    ['Strawberry Cheesecake Brownie', 'choc', 'cheese', 'straw'], ['Frosty Mint Brownie', 'choc', 'mint', 'mint'],
    ['Cookie Dough Blondie', 'cdough', 'choc', 'wchip'], ['Rocky Road Brownie', 'choc', 'fudge', 'mallow'],
    ["S'mores Night Brownie", 'ginger', 'cream', 'flk'], ['Red Velvet Brownie', 'velvet', 'cheese', 'heart'],
    ['Monday Mocha Brownie', 'coffee', 'white', 'cdriz'], ['Matcha Garden Brownie', 'match', 'white', 'flower'],
    ['Midnight Ube Brownie', 'ube', 'lav', 'star'], ['The Golden Square', 'choc', 'caramel', 'gold']],
  muffin: [
    ['Blueberry Burst Muffin', 'bmilk', '', 'streu', '', 'blue'], ['Double Chocolate Muffin', 'choc', '', 'flk', '', 'chip'],
    ['Banana Nut Muffin', 'banana', '', 'streu', '', 'nut'], ['Lemon Poppy Muffin', 'lemon', 'lemon', 'lemon', '', 'seed'],
    ['Cinnamon Crumble Muffin', 'snick', 'white', 'streu', '', 'pecan'], ['Raspberry Snowcap Muffin', 'van', 'white', 'wcurl', '', 'rasp'],
    ['Pumpkin Porch Muffin', 'pump', 'maple', 'pecan', '', 'cran'], ['Apple Orchard Muffin', 'apple', 'caramel', 'cinn', '', 'toff'],
    ['Coffee Break Muffin', 'coffee', '', 'psug', '', 'chip'], ['Garden Carrot Muffin', 'carrot', 'cheese', 'carrot', '', 'nut'],
    ['Honey Bacon Corn Muffin', 'corn', 'honey', 'butter', '', 'bacon'], ['Cherry Almond Muffin', 'almond', 'cherry', 'nut', '', 'cherry'],
    ['Orange Sunrise Muffin', 'orange', 'orange', 'orange', '', 'cran'], ['Coconut Hammock Muffin', 'coco', 'mango', 'coco', '', 'bana'],
    ['Matcha Meadow Muffin', 'match', 'white', 'daisy', '', 'wchip'], ['The Golden Top', 'honey', 'caramel', 'gold', '', 'cara']],
  pancake: [
    ['Buttermilk Classic Stack', 'bmilk', 'maple', 'butter'], ['Strawberry Weekend Stack', 'van', 'straw', 'straw'],
    ['Banana Boat Pancakes', 'banana', 'caramel', 'bana'], ['Blueberry Sky Pancakes', 'blue', 'maple', 'blue'],
    ['Pajama Party Pancakes', 'bday', 'white', 'rain'], ['Cocoa Cloud Pancakes', 'choc', 'fudge', 'cream'],
    ['Sunny Lemon Pancakes', 'lemon', 'honey', 'rasp'], ['Cinnamon Roll Pancakes', 'snick', 'white', 'cinn'],
    ['Hayride Pumpkin Pancakes', 'pump', 'maple', 'pecan'], ['Farmhouse Stack', 'wheat', 'maple', 'bacon'],
    ['Red Velvet Morning Stack', 'velvet', 'cream', 'heart'], ['Peanut Butter Sunrise Stack', 'pb', 'fudge', 'pbcup'],
    ['Hammock Coconut Pancakes', 'coco', 'mango', 'kiwi'], ['Tea Garden Pancakes', 'match', 'honey', 'flower'],
    ['Purple Moon Pancakes', 'ube', 'white', 'star'], ['The Royal Stack', 'bmilk', 'bscotch', 'gold']],
  tart: [
    ['Strawberry Toaster Tart', 'straw', 'white', 'rain'], ['Cinnamon Toaster Tart', 'snick', 'white', 'cinn'],
    ['Cherry Alarm Clock Tart', 'cherry', 'straw', 'wcurl'], ['Blueberry Good Morning Tart', 'blue', 'white', 'bstar'],
    ['Double Fudge Toaster Tart', 'fudge', 'choc', 'wchip'], ['School Day Grape Tart', 'grape', 'lav', 'star'],
    ['Apple Orchard Toaster Tart', 'apple', 'caramel', 'wdriz'], ["S'mores Toaster Tart", 'choc', 'white', 'mallow'],
    ['Raspberry Lemonade Tart', 'rasp', 'lemon', 'spearl'], ['Lunchbox Trade Tart', 'grape', 'pb', 'bana'],
    ['Peach Sunrise Tart', 'peach', 'orange', 'daisy'], ['Cookies and Cream Tart', 'white', 'choc', 'cookie'],
    ['Maple Bacon Toaster Tart', 'maple', 'bscotch', 'bacon'], ['Cotton Candy Morning Tart', 'cotton', 'bubble', 'heart'],
    ['Key Lime Snooze Tart', 'lime', 'white', 'lime'], ['The First Class Tart', 'caramel', 'fudge', 'gold']],
};
// Cake pops and waffles joined later, pretzels after them, and then brownies, muffins, pancakes and toaster tarts. Their levels are written down here, one by one, so that nothing older ever moved, and no level brings two new kinds at once
const LATER = {
  cakepop: [4, 4, 6, 10, 14, 19, 25, 32, 39, 46, 54, 58, 62, 66, 70, 74, 78, 82, 86, 90],
  waffle: [9, 9, 12, 21, 35, 56, 60, 64, 68, 72, 76, 80, 84, 88],
  pretzel: [6, 6, 8, 11, 16, 22, 28, 36, 44, 51, 57, 63, 69, 75, 81, 87],
  brownie: [13, 13, 15, 17, 19, 22, 25, 30, 37, 43, 49, 55, 62, 70, 78, 86],
  muffin: [11, 11, 12, 15, 17, 21, 26, 31, 38, 45, 50, 56, 64, 71, 79, 87],
  pancake: [14, 14, 16, 18, 20, 23, 27, 33, 40, 47, 53, 59, 66, 73, 80, 88],
  tart: [16, 16, 18, 20, 22, 25, 29, 34, 41, 48, 54, 61, 67, 74, 82, 88],
};

export const CAT_IDS = Object.keys(CATS);
export const RECIPES = [];
for (const cat of CAT_IDS) ROWS[cat].forEach(([name, a, b, t, shape, m], i) => {
  RECIPES.push({ id: cat + i, ...(LATER[cat] ? { lvl: LATER[cat][i], later: true } : {}), cat, name, a, b, t, shape, ...(m ? { m } : {}), price: Math.round(CATS[cat].price * (1 + i * 0.045)) });
});

// Unlock order: six to start, then three each level, and four from level 10. A new category arrives with its first three.
export const START = 6, PER_LEVEL = 3;
(function setLevels() {
  const OLD = CAT_IDS.filter(c => !LATER[c]), left = Object.fromEntries(OLD.map(c => [c, RECIPES.filter(r => r.cat === c)]));
  let lvl = 1;
  while (OLD.some(c => left[c].length)) {
    let n = lvl === 1 ? START : lvl < 10 ? PER_LEVEL : PER_LEVEL + 1;
    const fresh = OLD.filter(c => CATS[c].lvl === lvl);
    while (n > 0) {
      const open = OLD.filter(c => CATS[c].lvl <= lvl && left[c].length);
      if (!open.length) break;
      const from = fresh.length && lvl > 1 ? fresh[0] : open.sort((x, y) => left[y].length - left[x].length)[0];
      const r = left[from].shift();
      r.lvl = lvl; n--;
    }
    lvl++;
  }
})();
// Each town has twelve recipes of its own. Two more unlock with every rank.
const LOCAL = {
  sea: [['drink', 'Lagoon Fizz', 'lagoon', 0, 'gring', 'glass'], ['cookie', 'Seashell Cookie', 'sugar', 0, 'shell'], ['donut', 'Lifebuoy Donut', '', 'white', 'sfish'], ['cupcake', 'Sandcastle Cupcake', 'pb', 'salt', 'shell'],
    ['drink', 'Pineapple Sunset', 'pine', 0, 'cherry', 'glass'], ['pie', 'Boardwalk Pineapple Pie', 'pine', 0, 'taffy'], ['cupcake', 'Tide Pool Cupcake', 'coco', 'lagoon', 'gring'], ['sundae', 'Shipwreck Sundae', 'salt', 'fudge', 'cookie'],
    ['cookie', 'Pirate Coin Cookie', 'coco', 0, 'coinc'], ['donut', 'Salted Caramel Donut', '', 'salt', 'sfish'], ['sundae', 'Mermaid Sundae', 'lychee', 'lagoon', 'shell'], ['pie', 'Lighthouse Lychee Pie', 'lychee', 0, 'sfish']],
  snow: [['drink', 'Fireside Cocoa', 'cocoa', 0, 'mallow', 'mug'], ['cookie', 'Snowflake Cookie', 'ginger', 0, 'snowf'], ['cupcake', 'Snow Day Cupcake', 'van', 'snow', 'sball'], ['pie', 'Cabin Chestnut Pie', 'chest', 0, 'snowf'],
    ['drink', 'Mulled Berry Mug', 'spice', 0, 'stick', 'mug'], ['donut', 'Polar Bear Donut', '', 'cocoa', 'sball'], ['cupcake', 'Iceberg Cupcake', 'chest', 'snow', 'snowf'], ['pastry', 'Chestnut Croissant', 'chest', 'cocoa', 'snowf', 'croissant'],
    ['sundae', 'Snowman Sundae', 'snow', 'fudge', 'carrot'], ['cookie', 'Gingerbread Cabin', 'ginger', 0, 'gman'], ['bread', 'Spiced Winter Loaf', 'spice', 0, 'seed', 'loaf'], ['pie', 'Northern Spice Pie', 'spice', 0, 'stick']],
  china: [['drink', 'Lantern Milk Tea', 'milk', 0, 'boba', 'glass'], ['cookie', 'Good Fortune Cookie', 'almond', 0, 'fort'], ['pastry', 'Golden Egg Tart', 'custard', 'honey', '', 'danish'], ['bread', 'Red Bean Bun', 'redb', 0, '', 'round'],
    ['cookie', 'Lotus Moon Cookie', 'lotus', 0, 'seed'], ['drink', 'Jasmine Pearl Tea', 'jas', 0, 'boba', 'mug'], ['donut', 'Dragon Fruit Donut', '', 'redb', 'drag'], ['cupcake', 'Taro Mochi Cupcake', 'taro', 'white', 'mochi'],
    ['macaron', 'Lotus Mochi Macaron', 'taro', 'lotus', 'mochi'], ['sundae', 'Lucky Coin Sundae', 'sesame', 'lotus', 'coinc'], ['pie', 'Moon Festival Pie', 'lotus', 0, 'fort'], ['layer', 'Double Happiness Cake', 'lychee', 'redb', 'drag']],
  space: [['donut', 'Flying Saucer Donut', '', 'glow', 'gring'], ['cookie', 'Crater Cookie', 'moon', 0, 'srock'], ['drink', 'Milky Way Shake', 'sdust', 0, 'popc', 'glass'], ['cupcake', 'Blast Off Cupcake', 'mars', 'comet', 'rocket'],
    ['pie', 'Moon Cheese Pie', 'moon', 0, 'flk'], ['drink', 'Comet Slush', 'comet', 0, 'gworm', 'glass'], ['donut', 'Galaxy Glaze Donut', '', 'galaxy', 'planet'], ['sundae', 'Black Hole Sundae', 'galaxy', 'fudge', 'srock'],
    ['macaron', 'Martian Macaron', 'mars', 'glow', 'gbear'], ['pastry', 'Crescent Moon Croissant', 'moon', 'comet', 'popc', 'croissant'], ['cupcake', 'Nebula Cupcake', 'galaxy', 'sdust', 'crys'], ['layer', 'Rocket Tower Cake', 'galaxy', 'comet', 'rocket']],
};
export const LOCALS = [...Object.entries(LOCAL), ...NEW.map(b => [b.town.id, b.local])].flatMap(([town, L]) => L.map(([cat, name, a, b, t, shape, m], i) => ({ id: town + i, cat, name, a, b: b || '', t, shape, ...(m ? { m } : {}), town, rank: i < 4 ? 0 : Math.floor((i - 2) / 2), lvl: 1, price: Math.round(CATS[cat].price * 1.6 + i * 0.6) })));

export const pool = (cat, key) => [...new Set(ROWS[cat].map(r => r[{ a: 1, b: 2, t: 3, m: 5 }[key]]).filter(Boolean))];
export const SHAPES = { drink: ['glass', 'mug'], pastry: ['croissant', 'danish', 'roll', 'eclair', 'turnover'], bread: ['loaf', 'baguette', 'round'] };
