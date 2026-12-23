// Secret recipes. Nobody is told what is in them: each has a riddle, and the test kitchen notices when somebody gets one right.
// [id, kind, name, main flavor, frosting (or sauce, glaze, filling), toppings, shape, riddle, what is said when it is found, flavors of the layers]. Never rename ids: saves refer to them.
import { CATS, FLAVORS, TOPPINGS, RECIPES, LOCALS } from './recipes.js';
import { STD, priceOf } from './kitchen.js';

const ROWS = [
  ['movie', 'cupcake', 'Front Row Cupcake', 'caramel', 'cream', ['pop'], '', 'Dim the lights. Caramel cake, a white cloud on top, and the snack that is always gone before the film starts.', 'Best seat in the house.'],
  ['unicorn', 'cupcake', 'Unicorn Cupcake', 'bubble', 'lav', ['rain', 'star'], '', 'Nobody has ever seen one. It chews gum, smells of purple flowers, and leaves rainbows and stars behind.', 'So they ARE real.'],
  ['potion', 'cupcake', 'Love Potion', 'velvet', 'straw', ['heart', 'cherry'], '', 'Red all the way through, blushing pink on top, and it wears its heart next to a cherry.', 'Careful who you give this to.'],
  ['camp', 'cookie', 'Campfire Cookie', 'choc', '', ['mallow', 'cookie'], '', 'Sit close to the fire. Dark dough, something white and squishy, and crumbs all over your sleeping bag.', 'Tell the one about the ghost.'],
  ['rock', 'cookie', 'Rock Star Cookie', 'pb', '', ['bacon', 'pretz'], '', 'The King ordered it at midnight: a nutty spread, something from the frying pan, and something twisted and salty.', 'Thank you very much.'],
  ['garden', 'cookie', 'Garden Cookie', 'match', '', ['flower', 'gworm'], '', 'Green as a lawn. Something is in bloom, and somebody is wriggling underneath.', 'The early bird will be furious.'],
  ['float', 'drink', 'Soda Shop Float', 'cola', 'cream', ['cherry', 'rain'], 'glass', 'Two straws, one tall glass, 1955. Fizzy and dark, a cloud of cream, a red one on top and a party of sprinkles.', 'Put another coin in the jukebox.'],
  ['sunset', 'drink', 'Sunset in a Glass', 'mango', '', ['orange', 'cherry'], 'glass', 'Pour the golden one that grows in hot places. Add a slice of evening sun, and the last red light of the day. No cream: clear skies only.', 'Same time tomorrow?'],
  ['hopper', 'drink', 'Grasshopper Mocha', 'coffee', 'cream', ['mint', 'flk'], 'mug', 'A wide-awake mug under a white cloud, with green leaves and dark flakes. It might jump.', 'That will keep you up until Tuesday.'],
  ['swamp', 'donut', 'Swamp Donut', '', 'mint', ['cookie', 'gworm'], '', 'Green water, a bit of dirt, and something that wiggles. Tastes much better than it sounds.', 'The frogs asked for the recipe.'],
  ['bee', 'donut', 'Queen Bee Donut', '', 'lemon', ['hcomb', 'daisy'], '', 'Her Majesty wears yellow, lives in little golden rooms, and only visits the white flowers.', 'Bzz. That means thank you.'],
  ['carpet', 'donut', 'Red Carpet Donut', '', 'cherry', ['gold', 'star'], '', 'Roll out the red one. Then gold, then stars. No photographs, please.', 'And the award goes to you.'],
  ['grandma', 'pie', "Grandma's Secret Pie", 'apple', '', ['cara', 'pecan'], '', 'The classic, from the tree by the gate. She only ever told the dog about the chewy cubes and the nuts.', 'The dog kept the secret for years.'],
  ['monkey', 'pie', 'Monkey Business Pie', 'banana', '', ['pbcup', 'flk'], '', 'Yellow and curved before it was filling. With it go little nutty cups and shavings of something dark.', 'Ooh ooh aah aah.'],
  ['split', 'sundae', 'The Big Decision', 'van', 'fudge', ['cherry', 'nut'], '', 'White, brown and pink: could not choose, so take all three. Something hot runs over, with crunch and one red cherry.', 'Best decision you ever made.', ['van', 'choc', 'straw']],
  ['freeze', 'sundae', 'Brain Freeze', 'mint', 'white', ['mallow', 'cane'], '', 'All scoops the coldest green there is. White sauce, white pillows, and a stripy stick from the North Pole.', 'Press your tongue to the roof of your mouth.'],
  ['paris', 'pastry', 'Midnight in Paris', 'pist', 'choc', ['gold'], 'eclair', 'A long one, folded the French way. Green nuts inside, dark drizzle, and a little gold for the lights on the tower.', 'Ooh la la.'],
  ['sunday', 'pastry', 'Slow Sunday Croissant', 'almond', 'honey', ['flower'], 'croissant', 'A moon-shaped morning. Nutty inside, a drizzle the bees made, and sugar flowers on the tray.', 'Back to bed with you.'],
  ['kiss', 'bread', 'Kiss Me Anyway', 'garlic', '', ['heart'], '', 'It keeps vampires away, and most dates. Say sorry with a few sweet hearts.', 'Now that is true love.'],
  ['patch', 'bread', 'Pumpkin Patch Loaf', 'pump', '', ['pump', 'seed'], '', 'Orange dough, with tiny orange ones on top, and what you scoop out before you carve the face.', 'The scarecrow approves.'],
  ['first', 'macaron', 'First Kiss Macaron', 'rose', 'cherry', ['heart'], '', 'A pink flower for the shells, the red of a blush between them, and one small heart.', 'You never forget your first.'],
  ['bloom', 'macaron', 'Flower Shop Macaron', 'lav', 'honey', ['daisy'], '', 'Purple shells from the sunny hills. What the bees brought home goes between, and a white flower on top.', 'No vase needed.'],
  ['wed', 'layer', 'The Big Day', 'van', 'white', ['flower', 'gold'], '', 'Something plain in every layer, something white all over, something in bloom and something golden. Somebody is crying in the front row.', 'You may now eat the cake.'],
  ['sign', 'layer', 'The Cherry Cakes Cake', 'velvet', 'cream', ['cherry', 'gold'], '', 'Look up at the sign. Red layers, white clouds, the thing we are named after, and a little gold, because you earned it.', 'It was on the sign the whole time.'],
];
export const SECRETS = ROWS.map(([id, cat, name, a, b, ts, shape, clue, says, lay]) => {
  const spec = { cat, a: lay ? lay[0] : a, b, shape: shape || { drink: 'glass', pastry: 'croissant', bread: 'loaf' }[cat] || '', n: lay ? lay.length : STD[cat] || 0, lay: lay || null, ts: ts.map(k => [k, 3]), lat: cat === 'pie' ? 4 : 0 };
  return { id: 'sec_' + id, cat, name, a: spec.a, b, t: '', shape: spec.shape, any: !shape, spec, clue, says, secret: true, mine: true, lvl: 1, price: Math.round(priceOf(spec) * 1.25) };
}).sort((x, y) => CATS[x.cat].lvl - CATS[y.cat].lvl);
for (const r of SECRETS) if ([...RECIPES, ...LOCALS].some(q => q.name === r.name)) throw new Error('name taken: ' + r.name);
for (const r of SECRETS) for (const k of [r.a, r.b, ...(r.spec.lay || [])]) if (k && !FLAVORS[k]) throw new Error('no such flavor: ' + k);
for (const r of SECRETS) for (const [k] of r.spec.ts) if (!TOPPINGS[k]) throw new Error('no such topping: ' + k);

// how a finished dish compares with a secret: one true or false for every part of it
function parts(r, d) {
  const o = r.spec, lay = (d.p.lay || []).map(q => q.k), tower = ['layer', 'sundae', 'macaron'].includes(r.cat), frost = r.cat === 'macaron' ? d.bs.at(-1) || '' : d.p.frost > 0.15 ? d.top : '', out = [];
  if (r.cat !== 'donut') out.push(tower ? lay.length > 1 && (o.lay ? o.lay.every(k => lay.includes(k)) && lay.every(k => o.lay.includes(k)) : lay.every(k => k === o.a)) : d.main === o.a);
  if (CATS[r.cat].bName || r.cat === 'drink') out.push((frost || '') === o.b); if (!r.any) out.push(d.r.shape === o.shape); for (const [k] of o.ts) out.push(d.p.put.some(q => q.k === k)); return out;
}
export const secretOf = d => SECRETS.find(r => r.cat === d?.cat && parts(r, d).every(Boolean)) || null;
// one part away from something nobody has found yet
export const nearly = (d, known) => SECRETS.find(r => r.cat === d?.cat && !known[r.id] && parts(r, d).filter(q => !q).length === 1) || null;
