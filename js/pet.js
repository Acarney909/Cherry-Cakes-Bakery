// The shop pet: a cat, a dog, a bunny, or somebody from the family. It naps on the counter, wears outfits, and now and then finds a coin.
import { TAU, INK, dark, light, ell, rr, line, curve, poly, heart, star, coin, text, sprite, DISPLAY } from './draw.js';
import { S } from './store.js';
import { critterHead, eyesShut, mouthOf, faceOf, dress, seat, ears, hasEars, blush } from './art-people.js';
import { lim, soft as ease, sway, foot, track, hold } from './motion.js';
import { pose, eyesOff, actTime, travel, gait, reach, down, steps, rise, find, STAYS, LAPS } from './moves.js';
import { CLOTH, RARE } from './people.js';

export const KINDS = { cat: 'Cat', dog: 'Dog', bunny: 'Bunny' };
export const kindName = k => KINDS[k] || RARE[k]?.[0] || 'Friend';
// what it says when it is petted
export const voice = g => ({ dog: 'bark', bunny: 'boing', turtle: 'tuck', mouse: 'squeak', squirrel: 'chitter', parrot: 'caw', worm: 'curl', fly: 'swat', crab: 'clack', fish: 'splash', mushroom: 'jig', pond: 'ribbit', bandit: 'peekaboo', axolotl: 'bloop', dino: 'roar', duck: 'chirp', owl: 'chirp', penguin: 'chirp' }[g?.animal] || 'purr');
export { actTime }; // how long its trick takes. How it moves is all in moves.js
const lerp = (a, b, q) => a + (b - a) * q;
// folded into its shell so far that only the inside of it can be seen
const inside = P => P.tuck > 0.3;
const SAYS = { cat: 'purrr', dog: 'woof!', mouse: 'squeak!', parrot: 'caw!', crab: 'click click!', pond: 'rib-bit!', bandit: 'boo!', axolotl: 'bloop!', dino: 'raaa... eep!' };
const treat = (c, x, y, r, t) => { ell(c, x, y, r * 1.35, r * 1.35, `rgba(255,230,120,${0.5 + Math.sin(t * 6) * 0.15})`); coin(c, x, y, r); };
// the colors each kind really comes in. The first one is how it looks when it moves in
export const COATS = {
  fish: [['#f58a2e', 'Goldfish'], ['#f7c33c', 'Lemon'], ['#fbf3e6', 'Pearl'], ['#e2503f', 'Red'], ['#f59ab0', 'Pink'], ['#4a86d4', 'Blue'], ['#8a64c4', 'Violet'], ['#4a4652', 'Black moor']],
  cat: [['#e8a04c', 'Ginger'], ['#f6d9ae', 'Cream'], ['#fbf3e6', 'White'], ['#9a9aa6', 'Gray'], ['#7f8ea3', 'Russian blue'], ['#8a6446', 'Brown tabby'], ['#4a4048', 'Black']],
  dog: [['#8a5a3a', 'Chocolate'], ['#d8a05c', 'Golden'], ['#f0d9b0', 'Cream'], ['#b5653a', 'Red'], ['#fbf3e6', 'White'], ['#9a9aa6', 'Silver'], ['#4a4048', 'Black']],
  bunny: [['#fbf3e6', 'White'], ['#e6cfa8', 'Sandy'], ['#c99a6b', 'Fawn'], ['#94694a', 'Chestnut'], ['#a9a4ac', 'Gray'], ['#7c8798', 'Blue gray'], ['#4a4048', 'Black']],
  turtle: [['#8cbf6a', 'Leaf green'], ['#5fa35c', 'Forest green'], ['#a9b85a', 'Olive'], ['#6fb8a0', 'Sea green'], ['#c9b26a', 'Sand'], ['#8f8a5c', 'Mossy brown']],
  mouse: [['#a9a4b2', 'Gray'], ['#f7f1ec', 'White'], ['#b98d66', 'Field brown'], ['#e2bf94', 'Fawn'], ['#7a5c4a', 'Chocolate'], ['#5a5260', 'Black']],
  squirrel: [['#c4743c', 'Red'], ['#a8683e', 'Chestnut'], ['#d99a5a', 'Golden'], ['#9b98a0', 'Gray'], ['#6b4a38', 'Dark brown'], ['#f3ece2', 'White'], ['#4e444a', 'Black']],
  parrot: [['#e0483e', 'Scarlet'], ['#3f9fd8', 'Sky blue'], ['#4fae5a', 'Green'], ['#f2bf35', 'Sunny yellow'], ['#3d62c4', 'Deep blue'], ['#f3a0a8', 'Galah pink'], ['#9aa0ac', 'African gray'], ['#f7f3ea', 'White']],
  worm: [['#ee9ba0', 'Pink'], ['#d9827a', 'Rosy'], ['#c47862', 'Clay'], ['#a8685c', 'Earth brown'], ['#e8b49a', 'Peach']],
  fly: [['#56607a', 'Blue gray'], ['#3f78a8', 'Bluebottle'], ['#3f8f6a', 'Greenbottle'], ['#9a7a3c', 'Bronze'], ['#4a4652', 'Black']],
  crab: [['#e63a3f', 'Red'], ['#ef7d3a', 'Orange'], ['#4f86c2', 'Blue'], ['#8a5fa8', 'Purple'], ['#d8a468', 'Sand'], ['#9c5a48', 'Rock brown']],
  frog: [['#74b65c', 'Leaf green'], ['#b2d254', 'Tree frog lime'], ['#5a9ad8', 'Blue poison dart'], ['#e8714c', 'Tomato frog'], ['#f3c24a', 'Golden'], ['#a08a5a', 'Mossy brown'], ['#7fc6b6', 'Minty tree frog'], ['#e0647a', 'Strawberry dart']],
  mushroom: [['#e4585c', 'Toadstool red'], ['#f294b0', 'Pink'], ['#f0935a', 'Orange'], ['#f2c450', 'Sunny yellow'], ['#52b3a6', 'Teal'], ['#74b2e4', 'Sky blue'], ['#a98cd8', 'Lilac'], ['#93644c', 'Chocolate brown']],
  raccoon: [['#a29dab', 'Silver gray'], ['#a88c74', 'Forest brown'], ['#cd9560', 'Cinnamon'], ['#e6c793', 'Blond'], ['#f6f0ea', 'White'], ['#7c7686', 'Charcoal'], ['#95a3bf', 'Blue gray']],
  axolotl: [['#f8b9c6', 'Pink'], ['#f5cf78', 'Golden'], ['#9c8c68', 'Wild brown'], ['#d49468', 'Copper'], ['#c0b8d4', 'Lavender gray'], ['#626b8e', 'Blue black']],
  dino: [['#a6c89c', 'Sage'], ['#9ecae8', 'Sky'], ['#f7c0a0', 'Peach'], ['#c8b6e6', 'Lilac'], ['#e4ce9f', 'Sand'], ['#7fc6bd', 'Teal'], ['#efadbb', 'Rose'], ['#f4d680', 'Sunny']],
};
// what some frogs are known for: spot = blotches, toe = other feet, belly, eye = the ring around the pupil
const FROGS = { '#b2d254': { toe: '#f2995a', eye: '#ff9d7a' }, '#5a9ad8': { spot: '#34527e', belly: '#a9cdf0', eye: '#dcebff' }, '#e8714c': { belly: '#ffd9a8' }, '#f3c24a': { belly: '#fff0b8', eye: '#fff7d8' }, '#a08a5a': { spot: '#7d6a42', belly: '#eadcb4' }, '#7fc6b6': { belly: '#eafaf2' }, '#e0647a': { toe: '#6a86c8', belly: '#ffc2c6', eye: '#ffeccc' } };
// the raccoon's mask (and the rings on his tail), hands, ears, the pale parts and the ring around the eye. The axolotl's gills, fin, dots and the ring around the eye. The plates and dots of the little dinosaur
const MASKS = { '#a88c74': { mask: '#614b40', hand: '#6d564a' }, '#cd9560': { mask: '#80533c', hand: '#8a5d45' }, '#e6c793': { mask: '#a37a52', hand: '#a37a52', pale: '#fff8ea' }, '#f6f0ea': { mask: '#cdb9bd', hand: '#e0b4b8', ring: '#dccbcc', pale: '#fffdfa', ear: '#eeb8bf' }, '#7c7686': { mask: '#484253', hand: '#544d60', pale: '#e9e3ea' }, '#95a3bf': { mask: '#525a78', hand: '#5c6482' } };
const GILLS = { '#f8b9c6': { gill: '#ea7591', fin: '#f59fb4' }, '#f5cf78': { gill: '#ee9268', fin: '#f2b27a' }, '#9c8c68': { gill: '#a4616c', fin: '#8a7258', dots: '#7f7050', line: '#d9cba4' }, '#d49468': { gill: '#b8574e', fin: '#c9705c', dots: '#b9764c' }, '#c0b8d4': { gill: '#9379b8', fin: '#a894c8', dots: '#a89fc0' }, '#626b8e': { gill: '#a184c4', stalk: '#55597c', fin: '#8a7cb4', dots: '#535b7c', line: '#c8d0ea' } };
const PLATES = { '#a6c89c': { plate: '#f0b98e' }, '#9ecae8': { plate: '#f5cd86' }, '#f7c0a0': { plate: '#e58f8b' }, '#c8b6e6': { plate: '#f3adc6' }, '#e4ce9f': { plate: '#cf9c70' }, '#7fc6bd': { plate: '#f7cf92' }, '#efadbb': { plate: '#b89ad8' }, '#f4d680': { plate: '#f0a07a' } };
// a point on a bent line, and which way is up there
const bez = ([a, b, d, e], q) => { const p = 1 - q, f = i => p * p * p * a[i] + 3 * p * p * q * b[i] + 3 * p * q * q * d[i] + q * q * q * e[i], g = i => p * p * (b[i] - a[i]) + 2 * p * q * (d[i] - b[i]) + q * q * (e[i] - d[i]), x = g(0), y = g(1), n = Math.hypot(x, y) || 1; return [f(0), f(1), y / n, -x / n]; };
// a soft tail along such a line, or a piece of it. fat(q) = half as thick as it is there. Made of rounds, so it stays plump in the tightest bend
const plume = (c, B, fat, from, to, k) => { const N = Math.ceil((to - from) * 80) + 1; c.beginPath(); for (let i = 0; i <= N; i++) { const q = from + (to - from) * i / N, [x, y] = bez(B, q), f = Math.max(0.5, fat(q)); c.moveTo(x + f, y); c.arc(x, y, f, 0, TAU); } c.fillStyle = k; c.fill(); };
// one soft plate, standing on 0, 0
const leaf = (c, r, k) => { c.beginPath(); c.moveTo(-r * 0.85, r * 0.5); c.bezierCurveTo(-r * 1.05, -r * 0.5, -r * 0.45, -r * 1.35, 0, -r * 1.35); c.bezierCurveTo(r * 0.45, -r * 1.35, r * 1.05, -r * 0.5, r * 0.85, r * 0.5); c.closePath(); c.fillStyle = k; c.fill(); ell(c, -r * 0.2, -r * 0.6, r * 0.24, r * 0.42, light(k, 0.35), 0.3); };
// a clever little hand. up = 1 shows the palm
const paw = (c, x, y, q, up, k) => { c.save(); c.translate(x, y); c.rotate(q * lerp(0.35, 0.2, lim(up))); for (const e of [-1, 0, 1]) ell(c, e * 4.1, (Math.abs(e) * 1.2 - 5.6) * (up > 0.4 ? 1 : 0.8), 2.4, 4, k, e * 0.35); ell(c, 0, 0, 6.6, 5.8, k); if (up > 0.4) ell(c, 0, 0.6, 3.2, 2.6, '#d9a3a8'); c.restore(); };
// one eye. how: 0 shut, 1 open, 2 glad. line = the ring around it, big = 1 when it cannot believe what it sees
const wink = (c, x, y, r, u, w, how, line, ink, lit, big = 0) => { if (!how) return curve(c, x - r * 0.85, y, x, y + r * 0.85, x + r * 0.85, y, line && line !== '#fff' ? line : ink, 3.4); if (how === 2) return curve(c, x - r * 0.9, y + r * 0.4, x, y - r * 0.95, x + r * 0.9, y + r * 0.4, line && line !== '#fff' ? line : ink, 3.6); if (line) ell(c, x, y, r * 1.2, r * 1.3, line); const z = 1 - big * 0.22; ell(c, x + u, y + w * 0.8, r * z, r * 1.12 * z, ink); ell(c, x + u, y + w + r * 0.55 * z, r * 0.62 * z, r * 0.42 * z, '#7a5148'); ell(c, x + u - r * 0.3, y + w - r * 0.42, r * 0.38 * z, r * 0.42 * z, lit); ell(c, x + u + r * 0.36 * z, y + w + r * 0.36 * z, r * 0.18, r * 0.2, lit); };
// a cape seen from the front: from the shoulders at y, a = how wide there, b = how wide at the bottom
const drape = (c, P, t, y, a, b, z) => { const w = sway(t * 0.8, 3) * 2 - P.lag * 0.5, h = Math.max(-26, -Math.max(0, P.drop) * 1.1); y *= z; c.beginPath(); c.moveTo(-a, y); c.bezierCurveTo(-a - 24, y + 4, -b + 6 + w, y * 0.5, -b + w, -1 + h); c.quadraticCurveTo(-b * 0.7 + w, -9 + h, -b * 0.46, h * 0.7); c.lineTo(b * 0.46, h * 0.7); c.quadraticCurveTo(b * 0.7 + w, -9 + h, b + w, -1 + h); c.bezierCurveTo(b - 6 + w, y * 0.5, a + 24, y + 4, a, y); c.closePath(); c.fillStyle = '#d5304c'; c.fill(); for (const q of [-1, 1]) curve(c, q * b * 0.63, y * 0.72, q * b * 0.77 + w, y * 0.45 + h * 0.5, q * b * 0.82 + w, -9 + h, '#b3243f', 3); };
const fossil = (c, r) => { ell(c, 0, 0.8, r, r * 0.95, '#a5917d'); ell(c, 0, 0, r * 0.94, r * 0.9, '#cbb9a3'); c.beginPath(); for (let i = 0; i <= 44; i++) { const a = i * 0.34, q = r * 0.74 * (1 - i / 47); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } c.strokeStyle = '#94806c'; c.lineWidth = 2.2; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
const soft2 = q => ease(lim(q)), note = (c, k, two) => { ell(c, 0, 0, 4.4, 3.4, k, -0.35); line(c, [[3.6, -1], [3.6, -14]], k, 2.2); if (two) { ell(c, 11, -1.5, 4.4, 3.4, k, -0.35); line(c, [[14.6, -2.5], [14.6, -15.5]], k, 2.2); line(c, [[3.6, -14], [14.6, -15.5]], k, 3.6); } else curve(c, 3.6, -14, 10, -11, 9, -5, k, 2.4); };
export const coat = kind => COATS[kind] || COATS.cat;
export const WEAR = { '': ['Nothing', 0], bow: ['Red bow', 60], flower: ['Daisy', 90], scarf: ['Cozy scarf', 140], party: ['Party hat', 180], cap: ['Cap', 220], beret: ['Beret', 260], glasses: ['Reading glasses', 320], hat: ['Sun hat', 400], cape: ['Hero cape', 600], headphones: ['Headphones', 800], chef: ["Chef's hat", 1200], crown: ['Royal crown', 3000] };
export const adoptable = () => S.learn >= 3 && S.lvl >= 3;
// the pet as something to draw. A family pet always looks the way it does in the personal touches
export function pet(q = S.pet) {
  if (!q.kind) return null; const f = q.from && (S.personal?.people || []).find(p => p.id === q.from && p.animal), kind = f ? f.animal : q.kind, fur = f ? f.fur : q.fur, wear = q.wear || '', clash = kind === 'mushroom' && ['#e4585c', '#f294b0', '#f0935a'].includes(fur); /* a red cap on a red cap is no cap at all */
  return { id: 'pet', name: (f ? f.name : q.name) || kindName(kind), animal: (!q.from && { frog: 'pond', raccoon: 'bandit' }[kind]) || kind, /* the one from the shop is not one from the family */ fur, cloth: CLOTH.c, hatC: clash ? '#5f8fd0' : CLOTH.c, trim: clash ? '#5f8fd0' : '', wear, extra: ['scarf', 'cape', 'party', ''].includes(wear) ? [] : [wear], from: f ? f.id : '' };
}

const heads = new Map();
// part: 'head' without the hat, 'hat' without the head, or both in one picture
function head(g, z, part = '') {
  const key = `${g.animal},${g.fur},${part === 'head' ? '' : g.wear + g.hatC},${Math.round(z * 40)},${part}`; if (!heads.has(key)) { if (heads.size > 24) heads.clear(); heads.set(key, sprite(124, 158, Math.max(0.6, z * Math.min(3, window.devicePixelRatio || 2) * 1.15), c => { c.translate(12, 58); if (SMALL[g.animal]) { if (part !== 'hat') SMALL[g.animal].head(c, g.fur); if (part !== 'head') dress(c, { ...g, skull: SMALL[g.animal].skull, specs: SMALL[g.animal].specs, lift: SMALL[g.animal].lift, phones: SMALL[g.animal].phones }); } else if (part === 'hat') dress(c, g); else critterHead(c, part ? { ...g, extra: [], noears: true } : g); if (g.wear === 'party' && part !== 'head') seat(c, { ...g, skull: SMALL[g.animal]?.skull, lift: SMALL[g.animal]?.lift }, 'party', () => { poly(c, [[34, 26], [66, 26], [50, -20]], '#5fb7e0'); for (const [x, y] of [[43, 18], [56, 14], [49, 2], [51, 22]]) ell(c, x, y, 2.8, 2.8, '#ffd23e'); ell(c, 50, -18, 6, 6, '#ff6f91'); }); })); } return heads.get(key);
}
const scarf = (c, long = 27) => { ell(c, 0, 30, 29, 10, '#4faa84'); if (long) { rr(c, 8, 30, 15, long, 5, '#4faa84'); rr(c, 8, 40, 15, 5, 0, '#fff'); } };
const cape = (c, br) => { c.beginPath(); c.moveTo(-14, -34 - br); c.bezierCurveTo(8, -72 - br, 50, -72 - br, 76, -42 - br); c.quadraticCurveTo(70, -22, 78, -8); c.quadraticCurveTo(54, -18, 40, -8); c.quadraticCurveTo(20, -20, -6, -10); c.closePath(); c.fillStyle = '#d5304c'; c.fill(); star(c, 34, -36 - br, 12, '#ffd23e'); };
// the ones from the pet shelf are not shaped like a cat, so each brings its own head (in a box of 100 by 100) and body (lying on y = 0).
// at = where the middle of the head goes when it is awake and when it sleeps, and how big it is. cape = where a cape goes, and how big
const cheeks = c => { for (const x of [24, 76]) ell(c, x, 67, 6, 4, 'rgba(240,80,100,.3)'); };
const LINE = Array.from({ length: 41 }, () => [0, 0, 0]);
const SMALL = {
  // a wide, soft muzzle on a long neck, big wet eyes, and a tall shell to pull it all into
  turtle: { at: [-42, -50, -42, -26, 0.8], cape: [6, -8, 0.92], tall: 16, skull: [50, 55, 30, 31], specs: [17, 52, 13], mouth: 2, under: true,
    pose: P => ({ dx: P.tuck * 62 + P.hx, dy: P.tuck * 24 + P.hy, turn: P.hr, z: 1 - lim(P.tuck) * 0.42 }),
    head: (c, k) => {
      const shape = () => { c.beginPath(); c.moveTo(50, 24); c.bezierCurveTo(68, 24, 79, 34, 81, 50); c.bezierCurveTo(83, 58, 92, 62, 91, 72); c.bezierCurveTo(89, 85, 68, 89, 50, 89); c.bezierCurveTo(32, 89, 11, 85, 9, 72); c.bezierCurveTo(8, 62, 17, 58, 19, 50); c.bezierCurveTo(21, 34, 32, 24, 50, 24); c.closePath(); };
      shape(); c.fillStyle = k; c.fill(); c.save(); c.clip(); ell(c, 50, 86, 44, 19, light(k, 0.42)); for (const [x, y, r] of [[50, 30, 6], [38, 33, 4], [62, 33, 4], [45, 39, 2.6], [56, 39, 2.6]]) ell(c, x, y, r, r * 0.75, dark(k, 0.14)); c.restore();
      for (const x of [46, 54]) ell(c, x, 66, 1.5, 1.9, dark(k, 0.5)); for (const x of [18, 82]) ell(c, x, 71, 7, 4.6, 'rgba(245,105,120,.42)');
    },
    eyes: (c, k, mood, blink, { P }) => { const u = P.lx * 2.4, w = P.ly * 1.6; for (const q of [-1, 1]) { const x = 50 + q * 17; if (!mood || blink) curve(c, x - 8, 51, x, 58, x + 8, 51, '#26321c', 3.4); else if (mood === 2 && P.tuck < 0.2) curve(c, x - 8, 55, x, 43, x + 8, 55, '#26321c', 3.8); else { ell(c, x, 51, 11, 12.5, '#fff'); ell(c, x + u, 52 + w, 9, 10.5, '#26321c'); ell(c, x + u, 57 + w, 6, 4.4, '#5f7a35'); ell(c, x + u - 2.6, 47.5 + w, 3.6, 3.9, '#fff'); ell(c, x + u + 3.2, 56 + w, 1.8, 1.9, '#fff'); } } },
    pre: (c, k, o) => { const u = lim(o.P.tuck), p = SMALL.turtle.pose(o.P), y = lerp(-26, -50, o.up) + p.dy; if (u < 0.6) { curve(c, 12, -18, -14, -16, -36 + p.dx, y + 14, dark(k, 0.1), 27); for (const q of [0, 1]) curve(c, -14 - q * 9, -8 + (y + 50) * 0.2, -9 - q * 9, -16, -13 - q * 9, -27, dark(k, 0.2), 3); } },
    body: (c, k, { br, act, P, ph, v }) => {
      const u = lim(P.tuck), y = -20 - br * 0.5 + u * 17;
      if (u < 0.9) { const m = 1 - u; poly(c, [[84, y - 4], [84 + 22 * m, y + 3 + P.tip * 0.8], [82, y + 7]], k); for (const [x, p] of [[2, 0], [74, 0.5]]) { const F = foot(v ? ph + p : 0, down('plod')), q = v ? -F.x * reach('plod') * lim(v * 3) : 0, h = v ? P.y - F.y * 7 * lim(v * 3) : -P.p1 * 4; line(c, [[x, y], [x + q - 2, -9 * m + y * u + h]], dark(k, 0.08), 21 * m); ell(c, x + q - 5, -6 * m + y * u + h, 14 * m, 6.5 * m, dark(k, 0.08)); for (const e of [-13, -7, -1]) ell(c, x + q - 3 + e, -3.6 * m + y * u + h, 2.4 * m, 2.6 * m, '#fff3d6'); } }
      rr(c, -10, y - 4, 96, 11, 5, '#f0d49a');
      c.beginPath(); c.moveTo(-19, y); c.bezierCurveTo(-16, y - 82, 90, y - 82, 95, y); c.closePath(); c.fillStyle = '#8a5f3a'; c.fill(); c.save(); c.clip();
      for (const [a, b, r] of [[38, -45, 18], [4, -31, 15], [72, -31, 15], [38, -11, 15], [-19, -7, 13], [95, -7, 13]]) for (const [z, q] of [[1, '#b98550'], [0.62, '#cf9d64']]) { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(a + Math.cos(i * TAU / 6) * r * z, y + b + Math.sin(i * TAU / 6) * r * z * 0.88); c.closePath(); c.fillStyle = q; c.lineJoin = 'round'; c.strokeStyle = q; c.lineWidth = 4; c.stroke(); c.fill(); }
      curve(c, 0, y - 38, 12, y - 56, 34, y - 59, 'rgba(255,240,205,.55)', 5); c.restore(); rr(c, -25, y - 6, 126, 12, 6, '#6d4a2c'); for (let i = 0; i < 7; i++) rr(c, -20 + i * 17, y - 4, 13, 6, 3, '#a9794a');
      if (u > 0.9) { ell(c, -6, y + 1, 17, 8, '#3a2417'); for (const x of [-12, 0]) if (act > 0.42 && !(act > 0.8 && act < 0.9) && !(act > 1.04 && act < 1.13)) { ell(c, x, y + 1, 3.6, 4, '#fff'); ell(c, x, y + 1.4, 2, 2.4, '#26321c'); } }
    }, hold: (c, { t }) => treat(c, 38, -99 + Math.abs(Math.sin(t * 9)) * -2, 20, t) },
  mouse: { at: [-14, -54, -14, -34, 0.88], cape: [4, 0, 0.88], skull: [50, 58, 33, 30],
    head: (c, k) => { for (const x of [18, 82]) { ell(c, x, 26, 21, 21, dark(k, 0.1)); ell(c, x, 27, 14, 14, '#f6b3bb'); } ell(c, 50, 58, 33, 30, k); ell(c, 50, 72, 14, 10, light(k, 0.6)); cheeks(c); },
    live: (c, k, { P }) => { const w = P.nose, on = Math.abs(w) > 0.05, u = -w * 0.7; for (const q of [-1, 1]) for (const y of [66, 71]) line(c, [[50 + q * 15, y], [50 + q * 37, y - 3 + (y - 66) * 1.6 + w * q * 4]], dark(k, 0.25), 1.5); ell(c, 50 + w * 3.2, 65 + u * 1.6, on ? 6 : 5, on ? 4.8 : 4, '#ef7f90'); ell(c, 48.6 + w * 3.2, 63.8 + u * 1.6, 1.5, 1, '#fbd0d6'); },
    body: (c, k, { up, br, P, ph, v }) => { c.beginPath(); c.moveTo(56, -8); c.bezierCurveTo(104, 2 + P.tail * 0.3, 78 + v * 14, -34 + P.tail + v * 14, 106 + v * 12 + Math.abs(P.tip) * 0.2, -44 + P.tip * 1.4 + v * 22); c.strokeStyle = '#e88f9b'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(); c.beginPath(); c.moveTo(-22, 0); c.bezierCurveTo(-28, -44 - br, 22, -56 - br, 46, -46 - br); c.bezierCurveTo(76, -34 - br, 74, 0, 58, 0); c.closePath(); c.fillStyle = k; c.fill(); ell(c, 44, -12, 17, 13, light(k, 0.12)); ell(c, 34, -3.5, 13, 5, '#f3a9b2'); const U = Math.min(1.1, up), z = lim(v * 3); [[-22, 0, P.p1], [2, 0.5, P.p2]].forEach(([x, p, q]) => { const F = foot(ph + p, down('scurry')), a = v ? -F.x * reach('scurry') * z : -q * 5, h = v ? P.y - F.y * 7 * z : -Math.max(0, q) * 15; if (U > 0.15) rr(c, x - 7 + a * 0.5, -36 * U + h * 0.5, 15, 34 * U, 7, k); ell(c, x - 1 + a, -4 + h, 9, 5, '#f3a9b2'); }); } },
  // sits up on its haunches with an acorn in its paws and the tail curled up behind. Asleep, it is a ball under its own tail
  squirrel: { at: [-4, -75, -20, -31, 0.84], cape: [-27, 4, 0.88], behind: true, tall: 62, skull: [50, 59, 34, 31], specs: [17, 55, 13], lift: { cap: 4, hat: 4, beret: 2, flower: 4 },
    snap: true,
    head: (c, k) => {
      const d = dark(k, 0.2), cream = '#fff1de';
      for (const q of [-1, 1]) { c.save(); c.translate(50 + q * 23, 29); c.rotate(q * 0.3); for (const a of [-0.34, 0, 0.34]) line(c, [[a * 8, -12], [a * 24, -23 + Math.abs(a) * 10]], d, 3); ell(c, 0, 0, 10.5, 16, k); ell(c, 0, 2, 5.8, 10.5, '#f5b7a6'); c.restore(); }
      c.beginPath(); c.moveTo(50, 27); c.bezierCurveTo(70, 27, 82, 40, 85, 57); c.bezierCurveTo(90, 78, 70, 90, 50, 90); c.bezierCurveTo(30, 90, 10, 78, 15, 57); c.bezierCurveTo(18, 40, 30, 27, 50, 27); c.closePath(); c.fillStyle = k; c.fill();
      c.save(); c.clip(); for (const q of [-1, 1]) { ell(c, 50 + q * 19, 54, 14.5, 15.5, cream, q * 0.15); ell(c, 50 + q * 21, 79, 21, 15, cream); } ell(c, 50, 78, 15, 15, cream); curve(c, 50, 24, 50, 34, 50, 42, d, 5); for (const q of [-1, 1]) curve(c, 50 + q * 8, 26, 50 + q * 8, 32, 50 + q * 6, 37, d, 3); c.restore();
      for (const x of [22, 78]) ell(c, x, 72, 7, 4.8, 'rgba(245,105,120,.42)'); rr(c, 46, 77, 8, 7, 2.4, '#fff'); line(c, [[50, 78], [50, 83]], '#e2cfc6', 1.2); ell(c, 50, 67.5, 4.4, 3.4, '#7a3a34'); ell(c, 49, 66.5, 1.4, 0.9, '#c98a84');
    },
    // big, dark and wet, like the real thing
    eyes: (c, k, mood, blink, { P }) => { const u = P.lx * 2, w = P.ly * 1.4; for (const q of [-1, 1]) { const x = 50 + q * 17; if (!mood || blink) curve(c, x - 8, 55, x, 62, x + 8, 55, '#3a1822', 3.4); else if (mood === 2) curve(c, x - 8, 58, x, 46, x + 8, 58, '#3a1822', 3.8); else { ell(c, x + u, 55 + w, 9.4, 11, '#2a1210'); ell(c, x + u, 60 + w, 6.4, 4.8, '#7a4326'); ell(c, x + u, 56.5 + w, 6.2, 6.6, '#2a1210'); ell(c, x + u * 1.3 - 2.6, 50.5 + w, 3.7, 4, '#fff'); ell(c, x + u + 3.4, 59.5 + w, 1.8, 1.9, '#fff'); } } },
    body: (c, k, { P, up, br, cape }) => {
      const d = dark(k, 0.16), glow = light(k, 0.32), cream = '#fff1de';
      if (up < 0.5) { ell(c, 14, -23 - br * 0.6, 50, 24 + br * 0.6, k); curve(c, 6, -40 - br, 30, -48 - br, 50, -34 - br, light(k, 0.14), 6); c.save(); c.translate(24, 6); cape?.(); c.restore(); return; }
      const w = P.tail, tw = P.tip - P.tail, m = P.nib;
      const tail = (z, q) => { c.save(); c.translate(64, -62); c.rotate(w * 0.008); c.scale(z, z); c.translate(-64, 62); const b = tw * 0.7; c.beginPath(); c.moveTo(12, -2); c.bezierCurveTo(66, 10, 98, -16, 88, -52); c.bezierCurveTo(83 + b * 0.4, -70, 88 + b, -78, 100 + b, -80); c.bezierCurveTo(112 + b * 1.4, -104, 88 + b * 1.4, -126, 62 + b * 1.2, -119); c.bezierCurveTo(32 + b, -110, 30 + b * 0.4, -78, 40, -56); c.bezierCurveTo(48, -36, 34, -22, 12, -18); c.closePath(); c.fillStyle = q; c.fill(); c.restore(); };
      tail(1, d); tail(0.8, k); c.save(); c.globalAlpha = 0.8; for (const [a, b, e, f, g, h] of [[62, -104, 50, -84, 58, -60], [76, -100, 64, -82, 70, -58], [66, -46, 66, -30, 54, -18]]) curve(c, a + w * 0.4 + tw * 0.6, b, e + tw * 0.2, f, g, h, glow, 5); c.restore(); cape?.();
      for (const [x, a] of [[-24, 0.08], [16, -0.08]]) ell(c, x, -4.5, 14, 6.5, d, a);
      c.beginPath(); c.moveTo(-4, -62 - br); c.bezierCurveTo(22, -62 - br, 24, -36, 31, -20); c.bezierCurveTo(37, -4, 20, 0, -4, 0); c.bezierCurveTo(-28, 0, -45, -4, -39, -20); c.bezierCurveTo(-32, -36, -30, -62 - br, -4, -62 - br); c.closePath(); c.fillStyle = k; c.fill(); ell(c, -4, -22, 18, 21, cream);
      for (const q of [-1, 1]) ell(c, -4 + q * 24, -13, 11.5, 13, light(k, 0.1), q * 0.25);
      const y = -28 + m; ell(c, -4, y + 2, 9, 10.5, '#d1924e'); ell(c, -7, y + 3, 2.4, 4.4, '#e8b878'); ell(c, -4, y - 6, 11, 6, '#7c4a2c'); ell(c, -4, y - 8, 8, 3, '#966040'); line(c, [[-4, y - 11], [-3, y - 15]], '#7c4a2c', 2.8);
      for (const q of [-1, 1]) { line(c, [[-4 + q * 24, -41], [-4 + q * 20, y + 1], [-4 + q * 10, y + 2]], d, 9.5); line(c, [[-4 + q * 24, -42], [-4 + q * 20, y], [-4 + q * 10, y + 1]], k, 7.5); ell(c, -4 + q * 9, y + 1.5, 5, 4.4, light(k, 0.3)); }
    },
    front: (c, k, { t, br }) => { const b = br * 0.5, d = dark(k, 0.16); c.beginPath(); c.moveTo(66, -34 - b); c.bezierCurveTo(88, -14, 66, 2, 30, 2); c.bezierCurveTo(-6, 3, -40, 5, -60, -6); c.bezierCurveTo(-68, -14, -56, -22, -44, -18); c.bezierCurveTo(-10, -13, 18, -20 - b, 30, -27 - b); c.bezierCurveTo(42, -36 - b, 56, -40 - b, 66, -34 - b); c.closePath(); c.fillStyle = d; c.fill(); curve(c, 62, -24 - b, 40, -10, -44, -8, light(k, 0.12), 10); curve(c, 56, -24 - b, 36, -14, -10, -10, light(k, 0.36), 4); } },
  parrot: { at: [-6, -76, -6, -60, 0.8], cape: [-4, -4, 0.86], tall: 48, skull: [50, 56, 35, 33],
    head: (c, k) => { for (const [x, y, a, h] of [[42, 20, -0.4, '#ffd23e'], [50, 15, 0, '#5fb7e0'], [58, 20, 0.4, '#ffd23e']]) ell(c, x, y, 5.5, 14, h, a); ell(c, 50, 56, 35, 33, k); for (const x of [35, 65]) ell(c, x, 56, 13.5, 14.5, '#fff8ee'); c.beginPath(); c.moveTo(38, 62); c.quadraticCurveTo(50, 50, 62, 62); c.quadraticCurveTo(62, 76, 49, 86); c.quadraticCurveTo(50, 78, 42, 74); c.quadraticCurveTo(37, 70, 38, 62); c.closePath(); c.fillStyle = '#3b3340'; c.fill(); curve(c, 43, 64, 49, 58, 56, 63, '#6b6072', 3); },
    live: (c, k, { P }) => { const o = lim(P.open); if (o > 0.05) { c.save(); c.translate(48, 76); c.rotate(o * 0.5); poly(c, [[-8, 0], [9, 0], [1, 10 + o * 9]], '#3b3340'); ell(c, 1, 3, 5, 1 + o * 5, '#ff8a9a'); c.restore(); } },
    body: (c, k, { br, P }) => {
      const fly = lim(P.fly), f = fly * 1.35 + P.wing, wing = () => { ell(c, 6, 20, 14, 29, '#3f7fc9'); ell(c, 5, 13, 13, 19, '#ffd23e'); ell(c, 4, 7, 13, 14, dark(k, 0.12)); };
      for (const [a, b] of [['#3f7fc9', 0], ['#ffd23e', 7], [dark(k, 0.15), 14]]) line(c, [[34, -20], [88 - b, -6 + b * 0.2 + P.tip + b * 0.02 * P.tail]], a, 11);
      if (fly > 0.12) { c.save(); c.translate(-14, -54); c.scale(-1, 1); c.rotate(-0.35 - f); c.scale(0.4 + 0.75 * fly, 0.5 + 0.85 * fly); wing(); c.restore(); }
      ell(c, 8, -34 - br * 0.5, 32, 34 + br * 0.5, k); ell(c, -6, -28, 18, 24, light(k, 0.35)); c.save(); c.translate(24, -52); c.rotate(-0.35 - f); c.scale(1 + 0.15 * fly, 1 + 0.35 * fly); wing(); c.restore();
      for (const x of [-6, 12]) for (const q of [-5, 0, 5]) line(c, [[x, -4], [x + q * (1 - fly * 0.5) + fly * P.lag * 0.4, 3 * fly]], '#8a7f88', 4);
    }, bite: [48, 97, 23] },
  // no face, just a round end. It inches along, a little even in its sleep: bunches up in the middle, stretches out again, and noses about with its front
  worm: { at: [-29, -32, -34, -16, 0.5], cape: [-22, 10, 0.66], blank: true,
    skull: [50, 57, 34, 33],
    back: o => { const P = SMALL.worm.spine(o), [x, y, r] = P[17]; return [x - 12, y + r + 6]; }, // a cape rides on the hump
    pose: (P, o) => { const q = SMALL.worm.spine(o)[40], u = P.curl; return { dx: q[0] - lerp(-34, -29, o.up), dy: q[1] - lerp(-16 + o.br * 0.4, -32, o.up), turn: P.hr * 2.2 * (1 - lim(u)), z: 1 - u * 0.12 }; },
    // the middle line of its body, from the tail to the nose: [x, y, how thick]
    spine: ({ t, up, br, P }) => {
      if (LINE.t === t && LINE.up === up && LINE.of === P.bunch + P.curl * 7 + P.hy + P.roll * 31 + P.hx * 3) return LINE; LINE.t = t; LINE.up = up; LINE.of = P.bunch + P.curl * 7 + P.hy + P.roll * 31 + P.hx * 3; // asked for a few times in every picture
      const v = P.bunch + br * 0.012, u = P.curl, N = 40, tail = 94 - v * 30, nx = lerp(-39, -34, up) + v * 13 + P.hx, ny = lerp(-16, -32, up) + P.hy, roll = P.roll, flow = t * 2.4 + 2 * sway(t * 0.6, 4);
      for (let i = 0; i <= N; i++) {
        const q = i / N, x = tail + (nx - tail) * q, lift = Math.max(0, (q - 0.76) / 0.24), hump = Math.sin(Math.min(1, q / 0.8) * Math.PI) ** 2 * (5 + v * 34), r = (i < 7 ? 6.5 + i * 1.1 : 14) + Math.sin(q * 15 + flow) * (0.4 + 0.5 * up), y = -r - hump + (ny + r) * lift * lift * (3 - 2 * lift);
        const a = q * TAU * 1.45 + 0.9 + roll, R = 27 - q * 20, bx = 16 + roll * 26 + Math.cos(a) * R, by = -41 + Math.sin(a) * R; const L = LINE[i]; L[0] = x + (bx - x) * u; L[1] = y + (by - y) * u; L[2] = r;
      } return LINE;
    },
    head: (c, k) => { ell(c, 50, 57, 34, 33, k); ell(c, 38, 42, 10, 6.5, light(k, 0.45), -0.5); },
    body: (c, k, o) => {
      const P = SMALL.worm.spine(o), N = 40;
      P.forEach(([x, y, r]) => ell(c, x, y, r, r, k)); for (let i = 22; i <= 27; i++) ell(c, P[i][0], P[i][1], P[i][2] + 0.8, P[i][2] + 0.8, light(k, 0.32));
      for (let i = 4; i < N - 3; i += 3) { const [x, y, r] = P[i], [a, b] = P[i + 1], n = Math.hypot(a - x, b - y) || 1, u = (a - x) / n, w = (b - y) / n; curve(c, x - w * r * 0.92, y + u * r * 0.92, x - u * 4, y - w * 4, x + w * r * 0.92, y - u * r * 0.92, dark(k, i > 21 && i < 28 ? 0.02 : 0.13), 2); }
    }, hold: (c, o) => { const [x, y, r] = SMALL.worm.spine(o)[17]; treat(c, x, y - r - 17, 20, o.t); } },
  fly: { at: [-30, -44, -32, -30, 0.72], cape: [6, -2, 0.72], hover: true, skull: [50, 54, 34, 31], specs: [21, 51, 18], lift: { cap: 13, beret: 9, hat: 13, chef: 8, flower: 12, bow: 11, side: { flower: -22, bow: -12 } }, mouth: 9,
    // two huge eyes made of hundreds of little ones, that nearly meet in the middle
    head: (c, k) => {
      const d = dark(k, 0.35); ell(c, 50, 60, 31, 30, k); ell(c, 50, 76, 15, 11, light(k, 0.22)); for (const q of [-1, 1]) { curve(c, 50 + q * 4, 34, 50 + q * 5, 24, 50 + q * 12, 21, d, 4.4); line(c, [[50 + q * 11, 21], [50 + q * 21, 13]], d, 1.8); for (const a of [14, 18]) line(c, [[50 + q * a, 31 - a * 0.68], [50 + q * (a + 4), 33 - a * 0.68]], d, 1.2); }
      for (const q of [-1, 1]) {
        c.save(); c.translate(50 + q * 21.5, 51); c.rotate(q * -0.22); ell(c, 0, 0, 21, 25, '#6e1429'); c.beginPath(); c.ellipse(0, 0, 19, 23, 0, 0, TAU); const g = c.createRadialGradient(-5, -8, 2, 0, 0, 25); g.addColorStop(0, '#ff8a66'); g.addColorStop(0.45, '#dc3a45'); g.addColorStop(1, '#8c1836'); c.fillStyle = g; c.fill(); c.clip();
        c.strokeStyle = 'rgba(90,10,34,.42)'; c.lineWidth = 0.9; for (let r = -7; r <= 7; r++) for (let i = -5; i <= 5; i++) { const x = i * 5.2 + (r % 2 ? 2.6 : 0), y = r * 4.5; c.beginPath(); for (let j = 0; j < 6; j++) c.lineTo(x + Math.sin(j * TAU / 6) * 3, y + Math.cos(j * TAU / 6) * 3); c.closePath(); c.stroke(); } c.restore();
      }
    },
    eyes: (c, k, mood) => { for (const q of [-1, 1]) { c.save(); c.translate(50 + q * 21.5, 51); c.rotate(q * -0.22); c.beginPath(); c.ellipse(0, 0, 19.6, 23.6, 0, 0, TAU); c.save(); c.clip(); ell(c, -6, -11, 5.2, 7, 'rgba(255,255,255,.9)', 0.5); ell(c, 6, 11, 2.6, 3.4, 'rgba(255,255,255,.6)', 0.5); const lid = dark(k, 0.12); if (!mood) ell(c, 0, -14, 30, 30, lid); if (!mood) curve(c, -21, 9, 0, 23, 21, 9, '#2a1822', 3); else if (mood === 2) ell(c, 0, 29, 30, 19, lid); c.restore(); c.restore(); } },
    body: (c, k, { t, up, br, gold, P }) => { const d = dark(k, 0.35), f = Math.sin(t * 60) * (0.27 + 0.09 * sway(t * 1.7, 2)) * lim(up * 1.6), rub = lim(Math.abs(P.nib) * 0.8), hang = up * (P.lag * 0.5); if (gold) { treat(c, 14, 14, 20, t); for (const q of [-1, 1]) for (const i of [0, 1, 2]) line(c, [[14 + q * (5 + i * 7), -16], [14 + q * (18 + i * 5), -4 + i * 3], [14 + q * (12 + i * 3), 6 + i * 7]], d, 3.6); } else for (let i = 0; i < 3; i++) { const x = -8 + i * 18, y = 6 * up + (i - 1) * hang * 0.15, z = i ? 0 : rub; line(c, [[x, -16], [x - 7 - z * 6, -5 - z * 2], [x - 11 - z * 6 + hang + P.nib * 2.2 * z, y - z * 7 - P.nib * z]], d, 3.4); line(c, [[x + 6, -16], [x + 13 - z * 18, -5 + z * 2], [x + 17 - z * 34 + hang - P.nib * 2.2 * z, y - z * 7 + P.nib * z]], d, 3.4); } ell(c, 52, -24 - br * 0.4, 34, 19, k, 0.12); c.save(); c.beginPath(); c.ellipse(52, -24 - br * 0.4, 34, 19, 0.12, 0, TAU); c.clip(); for (const x of [38, 56, 74]) rr(c, x, -50, 7, 56, 0, light(k, 0.28)); c.restore(); ell(c, 8, -28, 23, 21, dark(k, 0.12)); curve(c, -4, -40, 6, -47, 18, -43, light(k, 0.35), 3.4); for (const [r, a] of [[-0.42, 0.62], [-0.12, 0.85]]) { c.save(); c.translate(14, -42); c.rotate(r + f); ell(c, 34, -5, 38, 13, `rgba(214,238,250,${a})`); curve(c, 6, -4, 32, -12, 62, -6, 'rgba(120,160,190,.6)', 1.6); curve(c, 8, -2, 34, 0, 58, 0, 'rgba(120,160,190,.5)', 1.4); c.restore(); } } },
  // wide and flat, with a pale belly, big dark eyes and a smile. All of it folds into the shell, and the eyes come up over the edge first
  crab: { at: [0, -45, 0, -36, 1.04], cape: [-48, 4, 1.5], behind: true, tall: 20, skull: [50, 53, 36, 33], specs: [18, 41, 13.5], lift: { cap: 11, beret: 8, hat: 11, chef: 6, crown: 1, party: 1, flower: 9, bow: 7, side: { flower: -22, bow: -10 } },
    // its eyes come up under the hat, so the hat rides on top of them
    rise: P => Math.max(0, 17 * lim(P.tuck) - Math.min(P.s1, P.s2) * 21 - Math.max(-5, Math.min(5, P.drop * 0.35))), mouth: -13, shell: true,
    pose: P => ({ dx: P.hx * lim(1 - P.tuck), dy: P.tuck * 9 + P.hy * 0.5, turn: P.hr * 0.6 }),
    scarf: c => { curve(c, 5, 62, 50, 85, 95, 62, '#4faa84', 10); rr(c, 72, 68, 12, 22, 4, '#4faa84'); rr(c, 72, 80, 12, 4.5, 0, '#fff'); },
    head: (c, k) => {
      const ink = dark(k, 0.55), shape = () => { c.beginPath(); c.moveTo(-1, 59); c.bezierCurveTo(12, 36, 30, 25, 50, 25); c.bezierCurveTo(70, 25, 88, 36, 101, 59); c.bezierCurveTo(92, 82, 72, 91, 50, 91); c.bezierCurveTo(28, 91, 8, 82, -1, 59); c.closePath(); };
      shape(); c.fillStyle = k; c.fill(); c.save(); c.clip(); ell(c, 50, 24, 24, 9, light(k, 0.2)); ell(c, 50, 30, 8, 2.6, dark(k, 0.2)); for (const q of [-1, 1]) curve(c, 50 + q * 45, 56, 50 + q * 37, 43, 50 + q * 29, 37, light(k, 0.4), 4);
      const belly = (d, q) => { c.beginPath(); c.moveTo(-4, 60 + d); c.quadraticCurveTo(50, 87 + d * 1.6, 104, 60 + d); c.lineTo(104, 100); c.lineTo(-4, 100); c.closePath(); c.fillStyle = q; c.fill(); }; belly(0, light(k, 0.55)); belly(9, light(k, 0.68)); curve(c, -4, 60, 50, 87, 104, 60, ink, 2.4); c.restore(); shape(); c.strokeStyle = ink; c.lineWidth = 3; c.stroke();
      for (const x of [21, 79]) ell(c, x, 58, 7.5, 5, light(k, 0.55));
    },
    eye: (c, k, x, y, look, shut) => { ell(c, x, y, 13.4, 15, dark(k, 0.55)); ell(c, x, y, 11.6, 13.2, k); if (shut) return curve(c, x - 7.5, y, x, y + 7, x + 7.5, y, '#3a1822', 3.4); ell(c, x + look, y + 0.8, 10, 11.6, '#1d1216'); ell(c, x + look, y + 7, 6, 3.6, '#6b4038'); ell(c, x + look - 2.6, y - 4, 4, 4.6, '#fff'); ell(c, x + look + 3.6, y + 4, 1.9, 2.1, '#fff'); },
    // folded in, the eyes are behind the edge of the shell
    look: (c, k, P, shut) => { const x = P.lag * 0.55, y = Math.max(-5, Math.min(5, P.drop * 0.35)); for (const q of [-1, 1]) SMALL.crab.eye(c, k, 50 + q * 18 + x, 41 + (q < 0 ? P.s1 : P.s2) * 21 - 17 * lim(P.tuck) + y, P.lx * 2.6, shut); },
    under2: (c, k, { P }) => { if (inside(P)) SMALL.crab.look(c, k, P, false); },
    eyes: (c, k, mood, blink, { P }) => { if (inside(P)) return; SMALL.crab.look(c, k, P, !mood || blink); if (mood) { c.beginPath(); c.moveTo(39, 52); c.quadraticCurveTo(50, 55, 61, 52); c.bezierCurveTo(62, 74, 38, 74, 39, 52); c.closePath(); c.fillStyle = '#4a1420'; c.fill(); c.save(); c.clip(); ell(c, 50, 68, 7.5, 5.5, '#ff8fa3'); c.restore(); } },
    body: (c, k, { gold, br, cape, up, P, ph, v }) => {
      const u = lim(P.tuck), m = 1 - u, ink = dark(k, 0.55), U = lim(up), z = lim(v * 4), R = reach('scuttle') * z; c.save(); c.scale(1 - u * 0.4, 1 - u * 0.5); c.translate(0, 8 * (1 - U)); cape?.(); c.restore(); if (m < 0.06) return;
      // three pointed legs on each side
      for (const q of [-1, 1]) for (let i = 2; i >= 0; i--) { const F = foot(ph + i * 0.37 + (q > 0 ? 0.52 : 0), down('scuttle')), l = v ? F.y * 7 * z - P.y : (i === (q < 0 ? 0 : 2) ? P.p1 : i === 1 && q > 0 ? P.p2 : 0) * 7, far = v ? -F.x * R * q : 0, x = 37 + i * 8, y = -13 - i * 5, a = (x + 13 + i * 3) * m + far * 0.5, b = (y - 5) * m - l * 0.5; c.beginPath(); c.moveTo(q * (x - 6) * m, y * m); c.quadraticCurveTo(q * a, b - 3, q * ((x + 13 + i * 5) * m + far), -1 - i * 1.5 - l); c.quadraticCurveTo(q * (a - 9), b + 6, q * (x - 8) * m, (y + 8) * m); c.closePath(); c.fillStyle = i === 1 ? k : dark(k, 0.12); c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); }
      // the pincers: big, and up in the air unless it is asleep
      for (const q of [-1, 1]) {
        const clap = Math.max(0, 0.45 + (q < 0 ? P.k1 : P.k2)), jab = clap - 0.45, x = gold ? 29 : lerp(66, 70, U) + P.lag * 0.35 * q, y = gold ? -92 : lerp(-13, -64, U) + (P.drop * 0.5 + br * (q < 0 ? 1.6 : 2.2)) * U + jab * 5, a = gold ? 0.62 : lerp(-0.5, -0.06, U) - jab * 0.12, z = gold ? 1 : lerp(0.86, 1.1, U);
        c.save(); c.scale(q, 1); if (U > 0.3) for (const [w, h] of [[ink, 16], [k, 11.5]]) curve(c, 42 * m, -30, 70 * m, -26 * m - 10 * u, (x + 1) * m, (y + 11) * m - 8 * u, h === 16 ? ink : w, h); c.translate(x * m, y * m - 12 * u); c.scale(m * z, m * z); c.rotate(-a); c.strokeStyle = ink; c.lineWidth = 2.6; c.lineJoin = 'round';
        const finger = (r, col, pts) => { c.save(); c.rotate(r); c.beginPath(); pts(); c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); c.restore(); };
        finger(-clap * 0.3, light(k, 0.12), () => { c.moveTo(-13, 3); c.bezierCurveTo(-21, -10, -18, -23, -9, -29); c.lineTo(-7, -21); c.lineTo(-3, -18); c.lineTo(-5, -12); c.lineTo(2, -4); });
        finger(clap * 0.3, k, () => { c.moveTo(14, 5); c.bezierCurveTo(25, -13, 17, -34, -2, -37); c.bezierCurveTo(3, -31, 3, -27, 1, -24); c.lineTo(5, -20); c.lineTo(1, -15); c.lineTo(3, -10); c.lineTo(-3, -3); });
        ell(c, 0, 4, 15.5, 13.5, ink); ell(c, 0, 4, 14.2, 12.2, k); ell(c, 0, -3, 8, 5, k); ell(c, 4, 11, 8, 3.4, dark(k, 0.14), -0.2); ell(c, -6, 0, 4.4, 3, light(k, 0.6), -0.6); curve(c, 13, -8, 15, -17, 10, -25, light(k, 0.45), 2.8); c.restore();
      }
    }, hold: (c, { t }) => treat(c, 0, -124, 20, t) },
  // lives in a bowl on the counter and never leaves it: a round goldfish with big eyes, gravel, some green, and a treasure chest. dig = seconds since it went to look in the chest
  fish: { at: [0, -52, 2, -36, 0.5], cape: [44, 100, 1], behind: true, blank: true, tall: 20, skull: [50, 56, 36, 32], specs: [15, 53, 11], bite: [50, 110, 26], scarf: () => {},
    // P.spin is where he looks, in turns: 0 at you, 0.25 to the right, 0.5 away from you. near: closer to the glass, or at the back of the bowl
    pose: (P, { dig, up, br }) => { const go = SMALL.fish.dive(dig), nose = dig > 0.75 && dig < 1.75 ? Math.sin(dig * 26) * 0.06 : 0; return { dx: P.fx + P.hx * 0.5 - go * 9, dy: P.fy + P.hy * 0.6 - br * 0.8 * lim(up) + go * 14, turn: P.hr * 1.3 - go * 0.42 + nose, z: 1 + P.near * 0.17 }; },
    dive: dig => dig == null ? 0 : track(dig, [0.1, 0, 0.75, 1, 1.75, 1, 2.5, 0]), yaw: o => o.P.spin * TAU - SMALL.fish.dive(o.dig) * 0.75, /* the face stays a bit more towards you than the rest of him, so there are always two eyes to see from the side */ face: a => a - 0.62 * Math.sin(a), turned: o => { const a = SMALL.fish.face(SMALL.fish.yaw(o)); return [Math.sin(a) * 25, Math.cos(a)]; },
    tail: (c, k, { P, t, mood, act, dig }, a) => { const w = Math.sin(t * (act != null || dig != null ? 11 : mood ? 5 : 1.6)) * (mood ? 0.2 : 0.08) + P.tail * 0.012, x = -Math.sin(a), m = Math.abs(x), back = Math.cos(a) < 0, col = back ? light(dark(k, 0.1), 0.16) : dark(k, 0.1); c.save(); c.translate(50 + x * 31, 52); c.save(); c.globalAlpha *= lim(m * 3.2 - 0.3); c.scale((m * 0.85 + 0.15) * (x < 0 ? -1 : 1), 1); c.rotate(w * 0.8 - 0.12); for (const q of [-1, 1]) ell(c, 19, q * 12, 21, 12, col, q * 0.6); c.restore(); if (back && m < 0.42) { /* straight from behind: a little heart that wags */ c.globalAlpha *= lim((0.42 - m) * 8); c.rotate(w * 1.6); heart(c, 0, 2, 17, col); } c.restore(); },
    under2: (c, k, o) => { const a = SMALL.fish.yaw(o), w = Math.sin(o.t * 2.2) * 2; if (Math.cos(a) >= 0) SMALL.fish.tail(c, k, o, a); c.beginPath(); c.moveTo(50 - Math.sin(a) * 6 - 15, 32); c.quadraticCurveTo(50 - Math.sin(a) * 16 + w, 6, 50 - Math.sin(a) * 6 + 15, 32); c.closePath(); c.fillStyle = dark(k, 0.1); c.fill(); o.cape?.(); },
    // a round little fish: one color, a light belly, one shine
    head: (c, k) => { ell(c, 50, 56, 36, 32, k); c.save(); c.beginPath(); c.ellipse(50, 56, 36, 32, 0, 0, TAU); c.clip(); ell(c, 50, 89, 32, 20, light(k, 0.45)); c.restore(); ell(c, 35, 36, 7, 3.6, light(k, 0.5), -0.6); },
    eyes: (c, k, mood, blink, o) => {
      const { P } = o, F = SMALL.fish, a = F.yaw(o), e = F.face(a), ink = '#3a1822', flap = Math.sin(o.t * (o.act != null ? 13 : 4)) * 0.3; if (Math.cos(a) < 0) F.tail(c, k, o, a);
      // what sits on a round head goes around with it
      const on = (b, y, f) => { const z = Math.cos(e + b); if (z < 0.08) return; c.save(); c.translate(50 + Math.sin(e + b) * 34, y); c.scale(Math.min(1, z * 1.15), 1); f(); c.restore(); };
      for (const q of [-1, 1]) { on(q * 0.46, 53, () => { if (!mood || blink) curve(c, -6.5, 0, 0, 6.5, 6.5, 0, ink, 3.6); else if (mood === 2) curve(c, -7, 3.5, 0, -7.5, 7, 3.5, ink, 4); else { const u = P.lx * 1.6, w = P.ly * 1.4; ell(c, u, w, 7.4, 8.8, '#33202a'); ell(c, u - 2.2, w - 3.2, 3, 3.3, '#fff'); ell(c, u + 2.6, w + 3, 1.4, 1.5, '#fff'); } }); on(q * 0.86, 64, () => ell(c, 0, 0, 7, 4.4, 'rgba(255,110,125,.5)')); }
      on(0, 63, () => { if (mood === 2 || P.open > 0.3) { c.beginPath(); c.moveTo(-5.6, 0); c.quadraticCurveTo(0, -1, 5.6, 0); c.bezierCurveTo(5.6, 9.5, -5.6, 9.5, -5.6, 0); c.closePath(); c.fillStyle = '#7c2233'; c.fill(); ell(c, 0, 5.2, 2.8, 1.7, '#ff8a9a'); } else curve(c, -4.6, 0, 0, mood ? 5.6 : 3.4, 4.6, 0, ink, 2.8); });
      for (const q of [-1, 1]) { const b = a + q * 1.42, x = Math.sin(b), z = Math.cos(b); if (z < -0.2) continue; c.save(); c.translate(50 + x * 33, 71); c.scale(x < 0 ? -1 : 1, 1); c.rotate(0.55 + flap); ell(c, 7, 0, 10.5, 6.2, dark(k, 0.1)); c.restore(); }
    },
    glass: c => { c.beginPath(); c.moveTo(-36, -102); c.bezierCurveTo(-40, -94, -60, -86, -60, -50); c.bezierCurveTo(-60, -20, -42, 0, -26, 0); c.lineTo(38, 0); c.bezierCurveTo(54, 0, 72, -20, 72, -50); c.bezierCurveTo(72, -86, 52, -94, 48, -102); c.closePath(); },
    // the water: how high it stands at x. It rocks a little when he swims his laps
    wave: (o, x) => -84 + Math.sin(o.t * 1.7 + x * 0.05) * 1.3 + (o.act > 0 ? Math.sin(o.act * 7 - x * 0.06) * 2.6 * lim(o.act * 2) * lim((3.1 - o.act) * 1.6) : 0),
    water: (c, o) => { c.beginPath(); c.moveTo(-70, 4); for (let x = -70; x <= 82; x += 8) c.lineTo(x, SMALL.fish.wave(o, x)); c.lineTo(82, 4); c.closePath(); },
    body: (c, k, o) => {
      const { t, dig, gold } = o, open = dig != null ? track(dig, [0.7, 0, 0.95, 1, 2.3, 1, 2.7, 0]) : 0; c.beginPath(); c.ellipse(6, -102, 42, 7, 0, 0, TAU); c.strokeStyle = '#a9cfe0'; c.lineWidth = 4; c.stroke(); SMALL.fish.glass(c); c.fillStyle = 'rgba(226,245,252,.75)'; c.fill(); c.save(); c.clip(); SMALL.fish.water(c, o); c.fillStyle = '#a5dcf1'; c.fill(); ell(c, 4, -58, 44, 24, 'rgba(255,255,255,.22)');
      for (const [x, h, s] of [[45, 58, 0], [53, 42, 2], [38, 34, 4]]) { const w = Math.sin(t * 1.2 + s) * 5; curve(c, x, -8, x - 5 - w * 0.4, -8 - h * 0.5, x + w, -8 - h, '#4fae6a', 5.5); curve(c, x, -8, x - 5 - w * 0.4, -8 - h * 0.5, x + w, -8 - h, '#7ccf86', 2); }
      ell(c, 6, 0, 72, 17, '#f0c98f'); for (let i = 0; i < 26; i++) ell(c, -50 + (i * 47) % 114, -13 + (i * 29) % 13 + Math.abs(-50 + (i * 47) % 114 - 6) * 0.05, 4.2, 3.2, ['#ff9db0', '#ffd98a', '#8fd0ea', '#fff', '#c9a7ea'][i % 5]);
      c.save(); c.translate(-34, -11); if (open > 0.05) ell(c, 0, -14, 16 * open, 13 * open, 'rgba(255,226,110,.55)'); c.save(); c.translate(11, -13); c.rotate(open * 0.95); rr(c, -23, -9, 24, 10, 5, '#a8683e'); c.fillStyle = '#ffd23e'; c.fillRect(-14, -9, 5, 10); c.restore(); if (open > 0.3 || gold) for (const [x, y] of [[-6, -13], [0, -15], [6, -13]]) ell(c, x, y, 4, 3.2, '#ffc62e'); rr(c, -13, -13, 26, 15, 3, '#8a5232'); c.fillStyle = '#ffd23e'; c.fillRect(-3, -13, 5, 7); c.restore();
      c.restore();
    },
    over: (c, k, o, wear) => {
      const { t, act, dig, mood } = o; c.save(); SMALL.fish.glass(c); c.clip(); SMALL.fish.water(c, o); c.fillStyle = 'rgba(120,200,232,.08)'; c.fill(); c.beginPath(); for (let x = -70; x <= 82; x += 8) c.lineTo(x, SMALL.fish.wave(o, x)); c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.stroke();
      const busy = dig > 0.8 && dig < 2.2; for (let i = 0; i < (busy ? 7 : 3); i++) { const q = (t * (busy ? 0.9 : mood ? 0.3 : 0.16) + i * (busy ? 0.143 : 0.37)) % 1, r = 2 + (i * 7 % 4) * 0.7, x = (busy ? -40 : 36) + (i * 11) % 14 + Math.sin(q * 9 + i) * 3; c.globalAlpha = Math.min(1, (1 - q) * 5, q * 6); ell(c, x, -28 - q * 54, r, r, 'rgba(255,255,255,.75)'); } c.globalAlpha = 1; curve(c, -50, -58, -51, -28, -36, -12, 'rgba(255,255,255,.75)', 6); ell(c, -46, -72, 3.6, 5, 'rgba(255,255,255,.8)', 0.4); c.restore();
      SMALL.fish.glass(c); c.strokeStyle = 'rgba(120,170,192,.75)'; c.lineWidth = 2.4; c.stroke(); c.beginPath(); c.ellipse(6, -102, 42, 7, 0, 0, Math.PI); c.strokeStyle = '#d8eef6'; c.lineWidth = 5; c.stroke();
      if (wear === 'scarf') { curve(c, -38, -95, 6, -80, 50, -95, '#4faa84', 11); rr(c, 24, -88, 13, 27, 4, '#4faa84'); rr(c, 24, -72, 13, 5, 0, '#fff'); }
      // small bubbles where he has been
      if (act != null) for (let i = 0; i < 9; i++) { const b = 0.35 + i * 0.27, a = act - b, q = a / 0.9; if (a > 0 && q < 1) { const y = (LAPS(b) - 0.07) * TAU; c.globalAlpha = Math.min(1, (1 - q) * 3) * 0.85; ell(c, 2 - Math.cos(y) * 31 + (i % 3 - 1) * 4, -50 + Math.sin(y) * 9 - q * 22, 2.2 + i % 3, 2.2 + i % 3, 'rgba(255,255,255,.85)'); c.globalAlpha = 1; } }
    } },
  // a chubby little toadstool in a clay pot. The pot stays where it is, he sways in it, cap and all. ay = the middle of the face, the pot reaches up to -36
  mushroom: { turned: ({ P }) => [Math.sin(P.spin * TAU) * 27, Math.cos(P.spin * TAU)], at: [0, -61, 0, -56, 1], cape: [0, 0, 1], blank: true, tall: 44, shade: [0, 46], skull: [50, 34, 40, 37], specs: [13, 62, 10], phones: [50, 47, 50, 48],
    // he bends from where he grows out of the soil
    pose: P => { const r = P.hr * 0.9 + P.hx * 0.006, h = 30; return { dx: Math.sin(r) * h + P.hx * 0.35, dy: h * (1 - Math.cos(r)) + P.hy * 0.4, turn: r }; },
    head: (c, k) => { c.beginPath(); c.moveTo(50, 27); c.bezierCurveTo(33, 27, 27, 33, 27, 41); c.bezierCurveTo(26, 54, 20, 62, 20, 76); c.bezierCurveTo(19, 92, 28, 98, 50, 98); c.bezierCurveTo(72, 98, 81, 92, 80, 76); c.bezierCurveTo(80, 62, 74, 54, 73, 41); c.bezierCurveTo(73, 33, 67, 27, 50, 27); c.closePath(); c.fillStyle = '#f7dfba'; c.fill(); c.save(); c.clip(); ell(c, 48, 72, 27.5, 44, '#fff0d6'); ell(c, 50, 38, 40, 14, '#f0d5af'); ell(c, 30, 72, 3, 8, '#fffdf6', 0.16); c.restore(); },
    // where the cap is, for the cap itself and for the hat on it. It sits on his head at all times: it never tips, slips or lifts
    tip: (c, P) => { const q = Math.max(-0.1, Math.min(0.1, P.drop * 0.007)); c.translate(50, 47); c.scale(1 + q, 1 - q * 0.8); },
    // around the cap: [where, how high up, how big]
    dots: [[-0.42, 0.56, 11], [0.5, 0.36, 9.5], [0.42, 0.84, 7.5], [-1.12, 0.26, 9], [1.2, 0.66, 8], [-0.02, 0.13, 6], [-0.9, 0.86, 6], [1.02, 0.1, 5.5], [2, 0.4, 10], [2.8, 0.66, 10], [3.4, 0.22, 8], [-2.1, 0.5, 9]],
    crown: (c, k, o) => {
      const { P } = o, shape = () => { c.beginPath(); c.moveTo(-56, -11); c.bezierCurveTo(-56, -37, -33, -57, 0, -57); c.bezierCurveTo(33, -57, 56, -37, 56, -11); c.bezierCurveTo(56, 1, 46, 7, 33, 5); c.quadraticCurveTo(0, 0, -33, 5); c.bezierCurveTo(-46, 7, -56, 1, -56, -11); c.closePath(); }, turn = P.spin * TAU + P.lx * 0.07;
      shape(); c.fillStyle = k; c.fill(); c.save(); c.clip(); c.beginPath(); c.moveTo(-60, -14); c.bezierCurveTo(-46, 2, -30, -1, 0, -3); c.bezierCurveTo(30, -1, 46, 2, 60, -14); c.lineTo(60, 12); c.lineTo(-60, 12); c.closePath(); c.fillStyle = dark(k, 0.13); c.fill(); c.beginPath(); c.moveTo(-47, -14); c.bezierCurveTo(-46, -36, -28, -50, -4, -51); c.bezierCurveTo(-24, -44, -38, -32, -47, -14); c.closePath(); c.fillStyle = light(k, 0.3); c.fill();
      for (const [a, h, r] of SMALL.mushroom.dots) { const z = Math.cos(a + turn); if (z < 0.06) continue; const w = 55 * Math.sqrt(1 - h * h * 0.92), x = Math.sin(a + turn) * w, y = -4 - h * 50; ell(c, x + 0.6, y + 1.4, r * Math.min(1, z + 0.12), r * 0.9, dark(k, 0.16)); ell(c, x, y, r * Math.min(1, z + 0.12), r * 0.88, '#fffaf0'); } c.restore();
    },
    eyes: (c, k, mood, blink, o) => {
      const { P } = o, a = P.spin * TAU, z = Math.cos(a), x0 = 50 + Math.sin(a) * 27 + P.lx * 2.6, y = 62 + P.ly * 1.2, ink = '#3a1822';
      if (z > 0.1) { c.save(); c.translate(x0, y); c.scale(z, 1); for (const q of [-1, 1]) { ell(c, q * 20.5, 8.5, 5.8, 3.9, 'rgba(255,120,130,.5)'); if (!mood || blink) curve(c, q * 13 - 6, 0, q * 13, 6.4, q * 13 + 6, 0, ink, 3); else if (mood === 2) curve(c, q * 13 - 6.4, 3, q * 13, -7.4, q * 13 + 6.4, 3, ink, 3.4); else { const u = P.lx * 0.9, w = P.ly * 0.9; ell(c, q * 13 + u, w, 7, 8.6, '#33202a'); ell(c, q * 13 + u, w + 4.4, 4.6, 3, '#7a4a52'); ell(c, q * 13 + u - 2, w - 3.4, 2.8, 3.1, '#fff'); ell(c, q * 13 + u + 2.6, w + 2.8, 1.3, 1.4, '#fff'); } }
        if (mood === 2 || o.dig > 1.07 && o.dig < 1.6) { c.beginPath(); c.moveTo(-5.4, 6.4); c.quadraticCurveTo(0, 5.2, 5.4, 6.4); c.bezierCurveTo(5.6, 15, -5.6, 15, -5.4, 6.4); c.closePath(); c.fillStyle = '#7c2233'; c.fill(); ell(c, 0, 11.4, 2.8, 1.7, '#ff8a9a'); } else if (!mood) curve(c, -2.6, 9.5, 0, 11.6, 2.6, 9.5, ink, 2.2); else curve(c, -4.6, 7.2, 0, 12.6, 4.6, 7.2, ink, 2.5); c.restore(); }
      c.save(); SMALL.mushroom.tip(c, P); SMALL.mushroom.crown(c, k, o); c.restore();
    },
    cloak: (c, { P, t }) => { const x = SMALL.mushroom.pose(P).dx, w = sway(t * 0.8, 3) * 2 - P.lag * 0.5; c.beginPath(); c.moveTo(-22 + x * 0.6, -58); c.bezierCurveTo(-44, -52, -58 + w, -30, -64 + w, -5); c.quadraticCurveTo(-46 + w, -12, -32, -3); c.lineTo(32, -3); c.quadraticCurveTo(46 + w, -12, 64 + w, -5); c.bezierCurveTo(58 + w, -30, 44, -52, 22 + x * 0.6, -58); c.closePath(); c.fillStyle = '#d5304c'; c.fill(); for (const q of [-1, 1]) curve(c, q * 40, -44, q * 50 + w, -28, q * 52 + w, -13, '#b3243f', 3); },
    scarf: () => {},
    body: (c, k, o) => { o.cape?.(); ell(c, 0, -36, 38, 7.5, '#a85a3c'); ell(c, 0, -34, 33, 6, '#6a4634'); },
    over: (c, k, o, wear) => {
      const { P, t, act, gold, up } = o, x = SMALL.mushroom.pose(P).dx * 0.35, clay = '#dd8f6a', cream = '#fff3de'; const n = 5 * (1 - lim(up)); if (wear === 'scarf') curve(c, -29 + x, -45 + n, x, -30 + n * 1.5, 29 + x, -45 + n, '#4faa84', 10);
      // the coin he finds grows out of his soil,
      if (o.dig > 1.06 && o.dig <= 1.36 && !gold && !o.paid) { const u = 1 - (1 - lim((o.dig - 1.06) / 0.28)) ** 3; treat(c, lerp(-26, -50, u), lerp(-24, -74, u), lerp(9, 14, u), t); }
      for (const [a, r] of [[-27, 6], [-19, 7.5], [-10, 5.5], [21, 6.5], [29, 5]]) ell(c, a, -34, r, r * 0.75, a % 2 ? '#8dbb6a' : '#78a95c');
      // the pot: a round belly under a thick rim
      c.beginPath(); c.moveTo(-33, -28); c.lineTo(-26, -6); c.quadraticCurveTo(-24.5, 0, -18, 0); c.lineTo(18, 0); c.quadraticCurveTo(24.5, 0, 26, -6); c.lineTo(33, -28); c.closePath(); c.fillStyle = clay; c.fill(); c.save(); c.clip(); poly(c, [[18, -30], [40, -30], [40, 2], [13, 2]], '#cb7b58'); c.beginPath(); c.moveTo(-40, -26); c.quadraticCurveTo(0, -14, 40, -26); c.lineTo(40, -32); c.lineTo(-40, -32); c.closePath(); c.fillStyle = '#c2714f'; c.fill(); curve(c, -24, -17, -22, -10, -20, -6, '#efb394', 4); c.restore(); heart(c, 0, -10.5, 5.6, '#fff0dc');
      c.beginPath(); c.moveTo(-38.5, -36); c.quadraticCurveTo(0, -23.5, 38.5, -36); c.quadraticCurveTo(41, -31, 37, -26); c.quadraticCurveTo(0, -13.5, -37, -26); c.quadraticCurveTo(-41, -31, -38.5, -36); c.closePath(); c.fillStyle = '#e8a27e'; c.fill(); curve(c, -34, -31.5, -22, -27.5, -10, -26.4, '#f6c6a8', 3);
      // a clover that came with the soil
      { const w = sway(t * 0.7, 8) * 4 - P.lag * 0.35, X = 43 + w * 0.5, Y = -47 - Math.min(3, P.y * 0.1); curve(c, 30, -33, 32, -43, X, Y, '#6fa257', 2.4); for (const [a, b] of [[-5, -1], [5, -1], [0, -6.5]]) { ell(c, X + a, Y + b, 4.8, 4.2, '#8cc56c'); ell(c, X + a * 0.7, Y - 2 + (b + 2) * 0.7, 1.7, 1.5, '#bfe3a4'); } }
      if (wear === 'scarf') { const w = P.lag * 0.4; c.save(); c.translate(-15 + x, -37); c.rotate(0.12 + w * 0.02); rr(c, -6, -2, 12, 25, 4, '#4faa84'); rr(c, -6, 13, 12, 4.5, 0, '#fff'); c.restore(); ell(c, -14 + x, -37, 7, 6, '#418f6e'); } if (wear === 'cape') { curve(c, -27 + x, -44 + n, x, -31 + n * 1.5, 27 + x, -44 + n, '#d5304c', 6); star(c, x, -36 + n * 1.8, 8, '#ffd23e'); }
      if (gold) treat(c, 0, -19, 14, t);
      // and hops to the front of his pot. (He has no arms and no hands, and never gets any)
      if (o.dig > 1.36 && !gold && o.dig < 1.75 && !o.paid) { const u = lim((o.dig - 1.36) / 0.34); treat(c, lerp(-50, 0, u ** 3) - Math.sin(u * Math.PI) * 8, lerp(-74, -19, u) - Math.sin(u * Math.PI) * 10, 14, t); }
      // notes while he dances, a puff from the cap when he lands, and hearts because he is happy
      if (act != null) {
        for (let i = 0; i < 5; i++) { const a = act - 0.08 - i * 0.2, q = a / 1.1; if (a > 0 && q < 1) { const s = i % 2 ? 1 : -1; c.save(); c.globalAlpha = Math.min(1, (1 - q) * 2.4, q * 8); c.translate(s * (50 + 14 * q + Math.sin(a * 6 + i) * 5), -78 - q * 46 - (i % 3) * 8); c.rotate(Math.sin(a * 7 + i) * 0.25); c.scale(1.25, 1.25); note(c, ['#e97fa2', '#8f7fd0', '#4fb0a4', '#ee9a55', '#6a9fd8'][i], i % 3 === 1); c.restore(); } }
        const b = act - 1.84; if (b > 0 && b < 0.8) for (let i = 0; i < 9; i++) { const g = Math.PI * (1.08 + i * 0.105), r = 52 + 34 * (1 - Math.exp(-b * 5)); c.globalAlpha = lim((0.8 - b) * 2.4) * 0.9; ell(c, Math.cos(g) * r, -78 + Math.sin(g) * r * 0.72 - b * 8, 3.6 - (i % 3) * 0.8, 3.6 - (i % 3) * 0.8, i % 2 ? '#fff6e4' : light(k, 0.55)); } c.globalAlpha = 1;
        for (let i = 0; i < 3; i++) { const a = act - 2.06 - i * 0.07, q = a / 0.72; if (a > 0 && q < 1) { c.globalAlpha = Math.min(1, (1 - q) * 2.5); heart(c, (i - 1) * (48 + q * 8), -112 - (i === 1 ? 24 : 0) - q * 16, 8 * soft2(q), '#f0708a'); c.globalAlpha = 1; } }
      }
    } },
  // the frog that can be bought: sits up like a gentleman on his own lily pad, with eyes as big as cherries. (One from the family is drawn like everybody from the family)
  pond: { at: [0, -59, 0, -40, 0.92], cape: [0, 0, 1], blank: true, tall: 34, brow: true, shade: [0, 70], skull: [50, 57, 35, 30], specs: [23, 28, 16.5], phones: [50, 56, 43, 41], /* hats rest on the two eyes, a bow or a flower sits on one of them */ lift: { side: { flower: 3, bow: 4 }, chef: 8, crown: 15, party: 3, bow: 26, flower: 29, beret: 10, hat: 10, cap: 9 }, atop: ['bow', 'flower'],
    pose: P => ({ dx: P.hx, dy: P.hy, turn: P.hr }),
    // blotches, belly, toes and the ring around the pupil, for the coats that are known for them
    look: k => FROGS[k] || {},
    ground: (c, g, { P, act, t, up, wear }) => { // the pad stays on the counter when he jumps, and dips when he comes back
      const b = act == null ? 0 : act - 1.78, dip = b > 0 ? Math.exp(-5 * b) * Math.sin(b * 19) * 3 : act > 0.7 && act < 1.12 ? 1.2 : 0, w = sway(t * 0.5, 2) * 0.4, y = -3 + dip * 0.6; ell(c, 0, y + 3.5, 73, 10.5, '#4f8f5c'); const pad = (r, col) => { c.beginPath(); c.moveTo(6, y - 1); c.ellipse(0, y, 73 * r, 11 * r, 0, 0.62 - w * 0.02, 0.3 + TAU, false); c.closePath(); c.fillStyle = col; c.fill(); }; pad(1, '#71b578'); pad(0.88, '#83c487'); for (const a of [1.2, 2, 2.75, 3.4, 5.6, 6.1]) line(c, [[0, y], [Math.cos(a) * 58, y + Math.sin(a) * 8.4]], '#71b578', 1.8);
      const lift = Math.max(0, P.y); ell(c, 0, y + 0.5, 46 - Math.min(16, lift * 0.16), 6.5 - Math.min(2, lift * 0.02), 'rgba(35,80,50,.28)');
      for (const [r, h, k] of [[0.9, 9, '#f49ab8'], [-0.9, 9, '#f49ab8'], [0.45, 12, '#f9b6cc'], [-0.45, 12, '#f9b6cc'], [0, 13, '#fdd0de']]) { c.save(); c.translate(60, y - 1 + dip * 0.5); c.rotate(r); ell(c, 0, -h * 0.6, 4, h * 0.66, k); c.restore(); } ell(c, 60, y - 2.5 + dip * 0.5, 3.6, 2.4, '#ffd98a'); },
    bite: [50, 85, 17], cloak: (c, { P, t }) => { const w = sway(t * 0.8, 3) * 2 - P.lag * 0.5, h = Math.max(-26, -P.drop * 1.1); c.beginPath(); c.moveTo(-18, -44); c.bezierCurveTo(-42, -40, -54 + w, -22, -60 + w, -1 + h); c.quadraticCurveTo(-42 + w, -9 + h, -28, h * 0.7); c.lineTo(28, h * 0.7); c.quadraticCurveTo(42 + w, -9 + h, 60 + w, -1 + h); c.bezierCurveTo(54 + w, -22, 42, -40, 18, -44); c.closePath(); c.fillStyle = '#d5304c'; c.fill(); for (const q of [-1, 1]) curve(c, q * 38, -32, q * 46 + w, -20 + h * 0.5, q * 49 + w, -9 + h, '#b3243f', 3); },
    body: (c, k, o) => {
      const { P, up, br, act } = o, L = SMALL.pond.look(k), d = dark(k, 0.13), toe = L.toe || light(k, 0.24), f = lim(P.fly), U = lim(up), pale = L.belly || light(k, 0.55), b = br * 0.7; o.cape?.();
      // folded legs, and long ones in the air
      for (const q of [-1, 1]) { const x = q * lerp(38, 21, f), y = Math.min(lerp(-4, 33, f), Math.max(-4, P.y - 4)); if (f > 0.05) { curve(c, q * 24, -14, q * lerp(44, 34, f), lerp(-16, 8, f), x, y, d, lerp(16, 11, f)); } for (const e of [-1, 0, 1]) { ell(c, x + e * lerp(8, 6, f) + q * 3, y + 1.2 + f * 4 - Math.abs(e) * f * 2, lerp(6.4, 4.4, f), lerp(4, 7, f), toe, e * -0.35 * f); } if (f < 0.95) ell(c, q * lerp(30, 24, f), -16, 18 * (1 - f * 0.4), 14.5 * (1 - f * 0.35), d, q * 0.35); if (f < 0.4) curve(c, q * 20, -23, q * 34, -30, q * 43, -17, light(k, 0.12), 3); }
      ell(c, 0, lerp(-20, -29, U), lerp(38, 29, U) + b, lerp(19, 28, U) + b, k); ell(c, 0, lerp(-14, -23, U), lerp(26, 20, U) + b, lerp(13, 21, U), pale);
      if (L.spot) for (const [x, y, r] of [[-25, -34, 4], [25, -30, 5], [-33, -17, 4], [34, -15, 3.4]]) if (f < 0.4) ell(c, x, y, r, r * 0.8, L.spot);
      SMALL.pond.arms(c, k, o, false); if (o.cape) star(c, P.hx * 0.4, lerp(-9, -21, U), 7.5, '#ffd23e');
    },
    // a hand on the pad is behind the chin, one up in the air is in front of it
    arms: (c, k, { P, up }, high) => { const U = lim(up), f = lim(P.fly), toe = SMALL.pond.look(k).toe || light(k, 0.24); for (const [q, p] of [[-1, P.p1], [1, P.p2]]) { const u = Math.max(lim(p), f * 0.9); if (u > 0.3 !== high) continue; const hx = q * (lerp(13, 46, u) + Math.sin(u * Math.PI) * 6), hy = lerp(-5, -50, u); if (U > 0.2) curve(c, q * lerp(21, 24, u), lerp(-34, -25, u) * U, q * lerp(23, 41, u), lerp(-20, -22, u), hx, hy, dark(k, 0.13), 9.5); for (const e of [-1, 0, 1]) ell(c, hx + e * 5.2, hy + 1 - (e ? 0 : u * 4) - u * 2, 4, 3.6 + u * 0.8, toe); } },
    // the throat, in front of the body and under the chin
    under2: (c, k, { P }) => { const p = Math.max(0, P.puff), L = SMALL.pond.look(k), z = L.belly || light(k, 0.55); ell(c, 50, 80 + p * 11, 25 + p * 10, 10 + p * 15, dark(z, 0.07)); ell(c, 50, 79 + p * 11, 24 + p * 9.5, 9.5 + p * 14.5, z); if (p > 0.3) ell(c, 40 - p * 4, 82 + p * 7, 4 * p + 1, 6 * p, 'rgba(255,255,255,.6)', 0.5); },
    head: (c, k) => {
      const L = SMALL.pond.look(k), shape = () => { c.beginPath(); c.moveTo(50, 32); c.bezierCurveTo(74, 30, 95, 42, 96, 62); c.bezierCurveTo(97, 80, 76, 88, 50, 88); c.bezierCurveTo(24, 88, 3, 80, 4, 62); c.bezierCurveTo(5, 42, 26, 30, 50, 32); c.closePath(); }; shape(); c.fillStyle = k; c.fill(); c.save(); c.clip(); ell(c, 50, 93, 50, 25, L.belly || light(k, 0.55)); if (L.spot) for (const [x, y, r] of [[50, 38, 6], [40, 47, 3.4], [61, 47, 4], [10, 58, 5], [91, 56, 5.4], [50, 54, 2.6]]) ell(c, x, y, r, r * 0.8, L.spot); else ell(c, 50, 39, 12, 4, light(k, 0.2)); c.restore();
      for (const x of [46, 54]) ell(c, x, 56, 1.4, 1.7, dark(k, 0.5)); for (const x of [14, 86]) ell(c, x, 66, 6.6, 4.4, 'rgba(248,158,152,.85)');
    },
    eyes: (c, k, mood, blink, o) => {
      const { P, act, t } = o, L = SMALL.pond.look(k), ink = '#3f2a2c', glad = mood === 2 && !(act > 0.6 && act < 1.86) && !(o.dig > 0), busy = o.dig != null || P.tug > 0, late = act == null && mood && !busy && eyesOff('pond', t - 0.1);
      for (const q of [-1, 1]) { const x = 50 + q * 23, y = 28 - lim(P.fly) * 1.5, shut = !mood || (P.shut > 0.4 || (q < 0 ? blink && !busy : late)) || (q < 0 ? P.w1 : P.w2) > 0.4, u = P.lx * 2.6, w = P.ly * 2.2; ell(c, x, y + 1, 18, 18, dark(k, 0.1)); ell(c, x, y, 17.4, 17.4, k); if (shut) { curve(c, x - 9, y + 1, x, y + 9.5, x + 9, y + 1, ink, 3.4); continue; } if (glad) { curve(c, x - 9, y + 4.5, x, y - 9, x + 9, y + 4.5, ink, 3.8); continue; } ell(c, x, y, 14, 14, L.eye || '#ffe9a8'); ell(c, x + u, y + 0.6 + w, 11, 11.8, '#2b1c22'); ell(c, x + u, y + 6.4 + w, 6.6, 3.8, '#6b4a3c'); ell(c, x + u - 3.6, y - 4.4 + w, 4.3, 4.6, '#fff'); ell(c, x + u + 4, y + 4 + w, 2, 2.1, '#fff'); }
      const wide = Math.max(lim(P.tug * 3), 0); if (wide > 0.1) { c.beginPath(); c.ellipse(50, 71, 11, 2 + 7 * wide, 0, 0, TAU); c.fillStyle = '#7c2233'; c.fill(); }
      else if (glad && act != null) { c.beginPath(); c.moveTo(27, 64); c.quadraticCurveTo(50, 72, 73, 64); c.bezierCurveTo(68, 84, 32, 84, 27, 64); c.closePath(); c.fillStyle = '#7c2233'; c.fill(); c.save(); c.clip(); ell(c, 50, 82, 13, 7, '#ff8a9a'); c.restore(); } else { const s = mood ? 0 : 2; curve(c, 24 + s, 64, 50, 80 - s, 76 - s, 64, ink, 3); for (const q of [-1, 1]) curve(c, 50 + q * (27 - s), 61.6, 50 + q * (27.5 - s), 64, 50 + q * (24.6 - s), 65.4, ink, 2.6); }
    },
    // where the tongue goes: to a fly, or to a coin that rolls by
    over: (c, k, o, wear) => {
      const { P, t, dig, gold } = o, tug = lim(P.tug), mx = P.hx, my = -45 + P.hy, seek = dig != null; SMALL.pond.arms(c, k, o, true);
      const roll = lim(dig / 1.3), X = seek ? 78 : -74, Y = seek ? -17 : -104, coinX = seek ? 78 + 110 * (1 - roll) * (1 - roll * 0.35) : 0; if (tug > 0.02) { const x = lerp(mx, X, tug), y = lerp(my, Y, tug); curve(c, mx, my, (mx + x) / 2, (my + y) / 2 - (seek ? 9 : -9) * tug, x, y, '#e5607c', 7.5); curve(c, mx, my, (mx + x) / 2, (my + y) / 2 - (seek ? 9 : -9) * tug, x, y, '#ff8fa5', 5); ell(c, x, y, 6.4, 6, '#ff8fa5'); }
      if (seek && !gold && !o.paid && dig < 1.72) { const back = dig > 1.42; treat(c, back ? lerp(mx, X, tug) : coinX, back ? lerp(my + 6, Y, tug) : Y - Math.abs(Math.sin(dig * 8.2)) * 24 * (1 - roll), 17, t); }
      if (P.bug > 0 && P.bug < 0.555 && !seek) { const a = P.bug * 2.9, h = a > 1.5 ? 1 : lim(a / 1.05), x = a > 1.5 ? lerp(mx, X, tug) : lerp(-150, X, soft2(h)) + Math.sin(a * 9) * 12 * (1 - h) + Math.sin(a * 23) * 1.6, y = a > 1.5 ? lerp(my, Y, tug) : Y + Math.sin(a * 6.5) * 16 * (1 - h) + Math.sin(a * 19) * 1.6, f = Math.sin(t * 70) * 0.5; c.save(); c.globalAlpha = lim(a * 6); for (const q of [-1, 1]) ell(c, x + q * 4.6, y - 5, 5.6, 3, 'rgba(205,228,244,.95)', q * (0.5 + f)); ell(c, x, y, 5, 4.4, '#56607a'); c.restore(); }
    } },
  // the raccoon that can be bought: sits up, with hands that cannot leave things alone and a paper bag full of finds. (One from the family is drawn like everybody from the family)
  bandit: { at: [0, -69, 3, -39, 0.88], cape: [0, 0, 1], blank: true, tall: 40, shade: [4, 66], skull: [50, 56, 38, 31], specs: [18, 55, 13.5], phones: [50, 56, 43, 35], lift: { cap: 7, hat: 7, beret: 4, side: { flower: -4 }, flower: 6, chef: 2 },
    pose: P => ({ dx: P.hx, dy: P.hy, turn: P.hr }),
    // the mask, the rings on the tail and the hands
    look: k => MASKS[k] || { mask: '#5f5668', hand: '#6a6072' },
    // the tail: beside him, all the way out, in front of his face, and around him while he sleeps
    tail: (c, k, { P, up }, from = 0, to = 1) => {
      const U = lim(up), h = P.hide * U, a = lim(h / 0.45), b = lim((h - 0.45) / 0.55), Y = -51 - 17 * (h > 1 ? h - 1 : 0) + (h > 1 ? P.hy * 0.5 : 0), w = P.tail * (1 - b * 0.8), tw = P.tip * (1 - b * 0.55) + Math.min(0, h) * 40, mix = (A, B, q) => A.map((p, i) => [lerp(p[0], B[i][0], q), lerp(p[1], B[i][1], q)]), B = mix(mix(mix([[24, -24], [98, -30], [84, 6], [-32, -10]], [[22, -13], [58, 0], [84 + w * 0.5, -30], [64 + tw * 1.1, -74 + Math.abs(tw) * 0.25]], U), [[24, -10], [86, 8], [120, -40], [92, -86]], a), [[28, -10], [126, -4], [120, Y * 1.3], [-42 + tw * 0.4, Y + 3 + P.tail * 0.3]], b);
      const L = SMALL.bandit.look(k), Z = lerp(0.8, 1, U), fat = q => (8.5 + 7.5 * Math.sin(Math.min(1, q * 1.15) * Math.PI * 0.62) - 9 * Math.max(0, q - 0.8)) * Z, ring = L.ring || L.mask, at = [0, 0.18, 0.3, 0.42, 0.54, 0.66, 0.78, 0.92, 1]; if (from && b > 0.3) { c.globalAlpha = lim(b * 2 - 0.6); plume(c, B, q => fat(q) + 1.8, 0.62, 1, light(k, 0.4)); c.globalAlpha = 1; } /* a light edge, or its tip melts into the mask */ for (let i = 0; i < 8; i++) if (at[i] >= from && at[i] < to) plume(c, B, fat, at[i], at[i + 1], i % 2 ? ring : k); /* each ring lies on the one before */
    },
    head: (c, k) => {
      const L = SMALL.bandit.look(k), pale = L.pale || '#fbf3ec', d = dark(k, 0.14);
      for (const q of [-1, 1]) { c.save(); c.translate(50 + q * 27, 31); c.rotate(q * 0.42); ell(c, 0, 0, 13, 15, d); ell(c, 0, -0.6, 11.6, 13.4, pale); ell(c, 0, 2, 8, 10, L.ear || '#b98a92'); c.restore(); }
      const shape = () => { c.beginPath(); c.moveTo(50, 25); c.bezierCurveTo(70, 25, 84, 35, 88, 50); c.bezierCurveTo(91, 58, 99, 62, 97, 67); c.bezierCurveTo(96, 71, 92, 70, 90, 72); c.bezierCurveTo(90, 76, 86, 77, 83, 78); c.bezierCurveTo(74, 88, 62, 90, 50, 90); c.bezierCurveTo(38, 90, 26, 88, 17, 78); c.bezierCurveTo(14, 77, 10, 76, 10, 72); c.bezierCurveTo(8, 70, 4, 71, 3, 67); c.bezierCurveTo(1, 62, 9, 58, 12, 50); c.bezierCurveTo(16, 35, 30, 25, 50, 25); c.closePath(); };
      shape(); c.fillStyle = k; c.fill(); c.save(); c.clip(); for (const q of [-1, 1]) { ell(c, 50 + q * 22, 49, 20, 12, pale, q * 0.34); ell(c, 50 + q * 34, 76, 22, 12, light(k, 0.35), q * -0.3); } ell(c, 50, 80, 26, 17, pale);
      // the mask: two soft drops that nearly meet over the nose
      for (const q of [-1, 1]) { c.beginPath(); c.moveTo(50 + q * 2, 54); c.bezierCurveTo(50 + q * 8, 42, 50 + q * 24, 41, 50 + q * 33, 51); c.bezierCurveTo(50 + q * 41, 60, 50 + q * 45, 69, 50 + q * 37, 72); c.bezierCurveTo(50 + q * 26, 74, 50 + q * 14, 70, 50 + q * 7, 64); c.bezierCurveTo(50 + q * 3, 61, 50 + q * 1, 58, 50 + q * 2, 54); c.closePath(); c.fillStyle = L.mask; c.fill(); }
      c.beginPath(); c.moveTo(45, 24); c.lineTo(55, 24); c.bezierCurveTo(54, 36, 53, 46, 54, 60); c.lineTo(46, 60); c.bezierCurveTo(47, 46, 46, 36, 45, 24); c.closePath(); c.fillStyle = L.mask; c.fill(); c.restore();
      ell(c, 50, 71, 15, 10.5, pale); for (const x of [16, 84]) ell(c, x, 72, 5.6, 3.8, 'rgba(244,130,140,.5)');
    },
    eyes: (c, k, mood, blink, o) => {
      const { P, act, t } = o, ink = '#33222a', L = SMALL.bandit.look(k), glad = mood === 2 && (act == null || act > 2.04) && o.dig == null, big = lim(P.open);
      for (const q of [-1, 1]) wink(c, 50 + q * 18, 55, 9.4, P.lx * 2.2, P.ly * 1.8, !mood || blink || (q < 0 ? P.w1 : P.w2) > 0.4 ? 0 : glad ? 2 : 1, L.line || '#fff6ee', ink, '#fff');
      const sn = P.nose * 1.4; ell(c, 50 + sn, 66.5, 6, 4.4, ink); ell(c, 48.4 + sn, 65, 2, 1.2, '#a08a94');
      if (big > 0.08) { c.beginPath(); c.moveTo(42.5, 73); c.quadraticCurveTo(50, 75.5, 57.5, 73); c.bezierCurveTo(58, 74 + big * 13, 42, 74 + big * 13, 42.5, 73); c.closePath(); c.fillStyle = '#7c2233'; c.fill(); c.save(); c.clip(); ell(c, 50, 76 + big * 6, 5, 3.4, '#ff8a9a'); c.restore(); if (glad) poly(c, [[43.8, 73.6], [47.4, 74.4], [45.4, 78]], '#fff'); }
      else if (mood && act != null && !glad) curve(c, 45, 75.5, 52, 79, 58, 73, ink, 2.4); /* up to something */ else { curve(c, 43.6, 74.6, 46.8, 79, 50, 75, ink, 2.4); curve(c, 50, 75, 53.2, 79, 56.4, 74.6, ink, 2.4); }
    },
    scarf: () => {}, cloak: (c, { P, t, up }) => { const U = lim(up); drape(c, P, t, -52, lerp(30, 20, U), 74, lerp(0.95, 1, U)); },
    body: (c, k, o) => {
      const { P, up, br } = o, U = lim(up), L = SMALL.bandit.look(k), pale = L.pale || '#fbf3ec', d = dark(k, 0.13), b = br * 0.7; o.cape?.(); if (U >= 0.5) SMALL.bandit.tail(c, k, o, 0, P.hide * U < 0.45 ? 1 : 0.5); /* it grows out of his back, only the far half comes round to the front */ SMALL.bandit.bag(c, o, false);
      // round below, narrow above, and two feet to look at
      for (const q of [-1, 1]) ell(c, q * lerp(30, 21, U), lerp(-15, -17, U), 17, 16, d, q * 0.3);
      c.beginPath(); const W = lerp(41, 32, U) + b, H = lerp(-42, -62, U) - b, n = lerp(26, 17, U); c.moveTo(0, H); c.bezierCurveTo(n, H, lerp(40, 28, U), H * 0.62, W, -18); c.bezierCurveTo(W + 2, -4, W * 0.6, 0, 0, 0); c.bezierCurveTo(-W * 0.6, 0, -W - 2, -4, -W, -18); c.bezierCurveTo(-lerp(40, 28, U), H * 0.62, -n, H, 0, H); c.closePath(); c.fillStyle = k; c.fill(); ell(c, 0, lerp(-13, -20, U), lerp(26, 20, U) + b, lerp(13, 20, U), light(k, 0.46));
      if (U > 0.3) for (const q of [-1, 1]) { ell(c, q * 21, -6.5, 12.5, 7.6, L.hand, q * -0.16); ell(c, q * 21.4, -5.4, 5.4, 3.3, '#d9a3a8', q * -0.16); for (const e of [-1, 0, 1]) ell(c, q * 21 + e * 6, -11.2 + Math.abs(e) * 1.6, 2, 1.8, '#d9a3a8'); }
    },
    // the bag: paper, with a heart on it. It stands there all the time, and it rustles when he is at it
    bag: (c, { P, t, dig }, front) => { const r = P.dip * P.nib * 0.018, X = -57; c.save(); c.translate(X - P.x, Math.max(0, P.y)); /* he hops, the bag does not */ c.rotate(r); c.scale(1 - Math.abs(r) * 0.6, 1 + Math.abs(r) * 0.8); if (!front) { ell(c, 0, -34, 15.5, 4.6, '#a9805a'); { const y = lim(P.dip) * 15; ell(c, 5, y - 37, 5, 5, '#f4a9bb'); ell(c, 5, y - 37, 1.7, 1.7, '#c98a9c'); line(c, [[-7, y - 33], [-9, y - 46]], '#8fc4e2', 3.4); line(c, [[-8, y - 40], [-8.4, y - 43]], '#fff', 3.4); } } else { c.beginPath(); c.moveTo(-16, -34); c.quadraticCurveTo(0, -27, 16, -34); c.lineTo(18, -3); c.quadraticCurveTo(18, 0, 14, 0); c.lineTo(-14, 0); c.quadraticCurveTo(-18, 0, -18, -3); c.closePath(); c.fillStyle = '#dcb488'; c.fill(); c.save(); c.clip(); poly(c, [[9, -40], [22, -40], [22, 4], [11, 4]], '#cda274'); c.restore(); c.beginPath(); c.moveTo(-17, -35.5); c.quadraticCurveTo(0, -28.5, 17, -35.5); c.lineTo(16.6, -28); c.quadraticCurveTo(0, -21, -16.6, -28); c.closePath(); c.fillStyle = '#ecc99f'; c.fill(); heart(c, -2, -12.5, 6.4, '#e98a9c'); } c.restore(); },
    over: (c, k, o, wear) => {
      const { P, up, gold, dig, t, act } = o, U = lim(up), L = SMALL.bandit.look(k), d = dark(k, 0.16), h = P.hide * U, hid = lim((h - 0.55) / 0.35), dip = lim(P.dip); if (U < 0.5) SMALL.bandit.tail(c, k, o);
      // what he does not want flies over his shoulder
      if (dig > 0.5 && dig < 1.7) for (const [at, vx, vy, what] of [[0.52, 96, -250, 0], [0.86, -34, -170, 1]]) { const a = dig - at, y = -36 + vy * a + 190 * a * a; if (a > 0 && y < 4) { c.save(); c.globalAlpha = lim((4 - y) / 12); c.translate(-58 + vx * a * lim(a * 2.4), y); /* straight up past his face first */ c.rotate(a * 7); if (what) { rr(c, -2.4, -10, 4.8, 17, 2.4, '#c9ced8'); ell(c, 0, -11, 5, 6.6, '#dfe3ea'); } else { ell(c, 0, 0, 7.5, 7.5, '#6fb7c4'); ell(c, 0, 0, 5.6, 5.6, '#8fd0da'); for (const [x, y] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) ell(c, x, y, 1, 1, '#4d8f9c'); } c.restore(); } }
      const wag = P.tail * 0.1, Y = -47 - 13 * lim(h - 1) + (h > 1 ? P.hy * 0.5 : 0); if (h >= 0.45 && U >= 0.5) SMALL.bandit.tail(c, k, o, 0.5);
      if (U > 0.25) for (const [q, p] of [[-1, P.p1], [1, P.p2]]) {
        const e = Math.max(0, p), low = q < 0 ? dip : 0, sx = q * (21 + 4 * low), sy = -44 * U + 10 * low, /* the shoulder goes down with him, below the chin */ wash = q * P.nib * (P.cook > 0.1 ? 0.9 : 1.1); let x = q * 8.5 + (P.cook > 0.1 ? 0 : wash * 0.5) + P.lean * 20, y = -29 + wash; if (P.cook > 0) { x = lerp(x, q * 11.5, lim(P.cook)); y = lerp(y, -31 + wash, lim(P.cook)); }
        if (e > 0) { x = lerp(x, q * 47, e) + q * Math.sin(lim(e) * Math.PI) * 10; y = lerp(y, -74, e); } if (hid > 0) { x = lerp(x, q * 15 - 5, hid); y = lerp(y, Y + 5, hid); } if (gold) { x = q * 14; y = -30; } if (q < 0 && dip > 0) { x = lerp(x, -56, dip); y = lerp(y, -30 + P.nib * 1.6, dip) - Math.sin(dip * Math.PI) * 16; }
        const ex = (sx + x) / 2 + q * lerp(9, 2, Math.max(lim(e), q < 0 ? dip : 0)), ey = (sy + y) / 2 + 7 * (1 - lim(e)); curve(c, sx, sy, ex, ey, x, y, d, 11); curve(c, sx, sy, ex, ey, x, y, k, 8.4); if (q < 0 && dip > 0.75) continue;
        if (gold || (P.cook > 0.05 && q > 0)) continue; paw(c, x, y, q, e, L.hand);
      }
      // what he wears around his neck, asleep it goes around the tail as well
      if (wear === 'scarf' || wear === 'cape') { const x = P.hx * 0.5 + lerp(3, 0, U), y = lerp(-15, -37, U) + P.hy * 0.4, w = lerp(36, 23, U), red = wear === 'cape'; if (h < 0.5) { curve(c, x - w, y - 9, x, y + 5, x + w, y - 9, red ? '#d5304c' : '#4faa84', red ? 5 : 8.5); if (red) star(c, x, y - 1, 7, '#ffd23e'); else { c.save(); c.translate(x + w * 0.62, y - 3); c.rotate(-0.16 - P.lag * 0.02); rr(c, -5, 0, 10.5, lerp(11, 21, U), 4, '#4faa84'); rr(c, -5, lerp(5, 12, U), 10.5, 4, 0, '#fff'); c.restore(); ell(c, x + w * 0.62, y - 3, 6, 5.2, '#418f6e'); } } }
      SMALL.bandit.bag(c, o, true);
      if (P.cook > 0.05 && !gold) { const z = soft2(P.cook * 1.3), y = -31 + P.nib * 0.12; c.save(); c.translate(0, y); c.rotate(P.nib * 0.07); c.scale(z, z); ell(c, 0, 0.8, 11.5, 11.5, '#b97f48'); ell(c, 0, 0, 11, 11, '#dca769'); ell(c, -2.6, -3, 6, 4.6, '#e8bd84', -0.5); for (const [x, y] of [[-4.6, -3.6], [3.4, -5], [5.4, 2.4], [-1, 1.4], [-5.6, 4], [1.8, 6.4]]) ell(c, x, y, 1.9, 1.6, '#7a4a34'); c.restore(); for (const q of [-1, 1]) paw(c, q * 11.5, y + 1 + q * P.nib * 0.9, q, 0, L.hand); if (Math.abs(P.nib) > 0.6) for (let i = 0; i < 4; i++) { const u = (t * 1.6 + i * 0.27) % 1; c.globalAlpha = (1 - u) * 0.8; ell(c, (i - 1.5) * 9 + Math.sin(i * 5 + t) * 2, -31 - u * 17, 1.4 + (i % 2) * 1.2, 1.4 + (i % 2) * 1.2, '#cfeaf6'); c.globalAlpha = 1; } }
      else if (Math.abs(P.nib) > 0.8 && !P.dip) for (let i = 0; i < 3; i++) { const u = (t * 1.5 + i * 0.33) % 1; c.globalAlpha = (1 - u) * 0.8; ell(c, (i - 1) * 11 + Math.sin(i * 5 + t) * 2, -32 - u * 16, 1.6 + (i % 2), 1.6 + (i % 2), '#cfeaf6'); c.globalAlpha = 1; }
      // here it is
      if (dig > 1.24 && dig < 1.75 && !gold && !o.paid) { const u = lim((dig - 1.24) / 0.42); treat(c, lerp(-56, 0, u), lerp(-38, -30, u) - Math.sin(u * Math.PI) * 92, lerp(12, 16, u), t); }
      if (gold) { treat(c, 0, -30, 16, t); for (const q of [-1, 1]) paw(c, q * 14, -29, q, 0, L.hand); }
      if (act > 2.1) for (let i = 0; i < 7; i++) { const a = act - 2.1, u = a / 0.7, g = Math.PI * (1.12 + i * 0.127), r = 54 + 34 * (1 - Math.exp(-a * 5)); if (u >= 1) break; c.globalAlpha = lim((1 - u) * 2); star(c, Math.cos(g) * r, -72 + Math.sin(g) * r * 0.86, 5.5 - (i % 3), ['#ffd76a', '#f7a9bd', '#a8d8ee'][i % 3]); c.globalAlpha = 1; }
    }, hold: () => {} },
  // the axolotl: bathes in the biggest teacup of the house. Under water he cannot be seen, all the way out of it he can
  axolotl: { at: [0, -66, 0, -60, 0.84], cape: [0, 0, 1], blank: true, tall: 26, shade: [0, 62], skull: [50, 57, 38, 29], specs: [24, 55, 13], phones: [50, 57, 42, 34], lift: { cap: 5, hat: 5, beret: 2, chef: 1, flower: 7, bow: 5, side: { flower: -2 } },
    look: k => GILLS[k] || { gill: dark(k, 0.3) },
    pose: P => ({ dx: P.fx + P.hx * 0.6, dy: P.fy + P.hy * 0.5 + P.sink * 47, turn: P.hr + P.roll * TAU, z: P.roll > 0.02 && P.roll < 0.98 ? 0.94 : 1 }),
    // only what is above the water or inside the cup
    clip: c => { c.beginPath(); c.moveTo(-400, -600); c.lineTo(400, -600); c.lineTo(400, -50); c.lineTo(46, -50); c.ellipse(0, -50, 46, 8.5, 0, 0, Math.PI); c.lineTo(-400, -50); c.closePath(); c.clip(); },
    // three on each side: a stalk with soft fringes on it, and they never stop waving
    under2: (c, k, o) => {
      const { P, t } = o, L = SMALL.axolotl.look(k), out = P.fy < -26, fold = lim(P.sink * 1.2) * (out ? 0 : 1);
      if (out) { // the rest of him, for once: a round tummy, small hands and feet, and a tail like a leaf
        const b = P.lag * 0.35, q = Math.sin(o.act * 13) * 7; c.save(); c.translate(50, 70); c.beginPath(); c.moveTo(-13, 26); c.bezierCurveTo(-26, 46, -20 + q, 72, 6 + q * 1.6 + b, 92); c.bezierCurveTo(24 + q, 70, 26, 46, 13, 26); c.closePath(); c.fillStyle = L.fin || light(L.gill, 0.35); c.fill(); for (const m of [-1, 1]) { curve(c, m * 15, 12, m * 27, 14, m * 32, 6 + q * 0.5, k, 8); curve(c, m * 11, 36, m * 24, 42, m * 28, 50 + q * 0.4, k, 9); } c.beginPath(); c.moveTo(-20, -6); c.bezierCurveTo(-27, 18, -20, 42, -8, 54); c.quadraticCurveTo(2 + q, 74, 5 + q * 1.4 + b, 84); c.quadraticCurveTo(10 + q * 0.6, 68, 10, 54); c.bezierCurveTo(20, 42, 27, 18, 20, -6); c.closePath(); c.fillStyle = k; c.fill(); ell(c, 0, 18, 13, 18, light(k, 0.5)); c.restore(); }
      for (const m of [-1, 1]) for (const [i, a, l] of [[0, -0.98, 29], [2, 0.3, 25], [1, -0.36, 33]]) {
        const w = Math.sin(t * 1.35 + i * 1.15 + m * 0.6 + 2 * sway(t * 0.3, i + 4)) * 0.1 + m * P.lag * 0.007 - P.drop * 0.006, A = a + w * 0.8 - fold * (0.5 + a * 0.3), z = l * (1 - fold * 0.35); c.save(); c.translate(50 + m * (i === 1 ? 34 : 31), 45 + i * 10); c.scale(m, 1); c.rotate(A);
        const bend = w * 26, F = q => -bend * q * q, n = 6; for (const s of [-1, 1]) for (let j = n; j >= 0; j--) { const q = (j + 0.5) / (n + 1), r = 9.5 * Math.sin((0.2 + q * 0.72) * Math.PI) ** 0.7 + 2; c.save(); c.translate(q * z, F(q)); c.rotate(s * (0.95 - q * 0.3) - bend * 0.02 + Math.sin(t * 2.1 + j * 0.7 + i) * 0.05); ell(c, r * 0.55, 0, r * 0.72, 3.3, j % 2 ? L.gill : light(L.gill, 0.16)); c.restore(); } ell(c, z, F(1), 4.4, 3.2, light(L.gill, 0.16)); curve(c, -3, 0, z * 0.5, F(0.5) + bend * 0.1, z, F(1), L.stalk || dark(k, 0.06), 5); c.restore();
      }
    },
    head: (c, k) => {
      const L = SMALL.axolotl.look(k), shape = () => { c.beginPath(); c.moveTo(50, 28); c.bezierCurveTo(72, 27, 89, 38, 90, 56); c.bezierCurveTo(91, 74, 74, 85, 50, 85); c.bezierCurveTo(26, 85, 9, 74, 10, 56); c.bezierCurveTo(11, 38, 28, 27, 50, 28); c.closePath(); }; shape(); c.fillStyle = k; c.fill(); c.save(); c.clip(); ell(c, 50, 90, 40, 18, light(k, 0.4)); ell(c, 40, 34, 13, 4.6, light(k, 0.38), -0.2);
      for (const [x, y, r] of L.dots ? [[50, 36, 3], [62, 40, 2.4], [38, 44, 2], [70, 34, 1.8], [56, 46, 1.6], [16, 50, 2.6], [84, 48, 2.8], [80, 40, 1.8], [22, 41, 2]] : [[62, 38, 1.7], [67, 42, 1.3], [57, 42, 1.2]]) ell(c, x, y, r, r * 0.85, L.dots || dark(k, 0.12)); c.restore();
      for (const x of [19, 81]) ell(c, x, 67, 7, 4.8, L.cheek || 'rgba(248,110,140,.5)');
    },
    eyes: (c, k, mood, blink, o) => {
      const { P, act } = o, ink = '#33202a', L = SMALL.axolotl.look(k), glad = mood === 2 && !(act > 0.3 && act < 3.1) && o.dig == null, puff = lim(P.puff), ring = lim(P.tug), y = 55;
      for (const q of [-1, 1]) wink(c, 50 + q * 24, y, 8.2, P.lx * 1.5, P.ly * 1.4, !mood || blink ? 0 : glad ? 2 : 1, L.line, ink, '#fff');
      if (puff > 0.1) for (const q of [-1, 1]) ell(c, 50 + q * 33, 71, 6 + puff * 5, 5 + puff * 5, light(k, 0.14));
      if (ring > 0.1 || puff > 0.35) { ell(c, 50, 69.5, 3 + ring * 2.4, 3 + ring * 3, '#7c2233'); return; }
      const g = lim(P.open); if (g > 0.08 || (glad && act != null) || (act > 0.78 && act < 1.6)) { const e = Math.max(g, 0.8); c.beginPath(); c.moveTo(35, 63); c.quadraticCurveTo(50, 71, 65, 63); c.bezierCurveTo(65, 66 + e * 17, 35, 66 + e * 17, 35, 63); c.closePath(); c.fillStyle = '#7c2233'; c.fill(); c.save(); c.clip(); ell(c, 50, 77, 9, 5, '#ff8a9a'); c.restore(); }
      else { const s = mood ? 0 : 2; c.beginPath(); c.moveTo(38 + s, 65.5); c.bezierCurveTo(40, 72.5 - s, 46.5, 72.5 - s, 50, 68.5); c.bezierCurveTo(53.5, 72.5 - s, 60, 72.5 - s, 62 - s, 65.5); c.strokeStyle = ink; c.lineWidth = 2.8; c.lineCap = c.lineJoin = 'round'; c.stroke(); }
    },
    scarf: () => {}, cloak: (c, { P, t }) => { drape(c, P, t, -74, 34, 74, 1); },
    body: (c, k, o) => {
      const { P, t, br, up, dig, act } = o, L = SMALL.axolotl.look(k); o.cape?.(); // the handle, the far edge, the water
      ell(c, 0, -2.5, 66, 9, '#e3c8cf'); ell(c, 0, -4, 65, 8.6, '#fff8f0'); ell(c, 0, -4.4, 50, 6, '#f3e2dc'); c.beginPath(); c.ellipse(52, -32, 15, 13, -0.2, 0, TAU); c.strokeStyle = '#6fb9b4'; c.lineWidth = 8; c.stroke(); c.beginPath(); c.ellipse(52, -32.6, 15, 13, -0.2, 0, TAU); c.strokeStyle = '#9ad6cf'; c.lineWidth = 5.4; c.stroke();
      ell(c, 0, -50, 51, 10.5, '#fffaf2'); ell(c, 0, -49.5, 47, 8.6, '#9fd7e6'); ell(c, 0, -48.6, 40, 6.2, '#bfe7f0'); const rings = (a, z) => { if (a > 0 && a < 0.9) { c.beginPath(); c.ellipse(0, -48.6, 14 + a * 34, 2.4 + a * 6, 0, 0, TAU); c.globalAlpha = (0.9 - a) * z; c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.stroke(); c.globalAlpha = 1; } }; for (const a of [act - 0.35, act - 0.78, act - 1.62, act - 1.8, dig - 0.35, dig - 0.8, dig - 1.05]) rings(a, 1); rings((t * 0.42) % 1.5, 0.6);
      // a bit of green, and the end of his tail with a mind of its own
      for (const [x, h, s] of [[-24, 50, 0], [-33, 38, 3]]) { const w = Math.sin(t * 0.9 + s + sway(t * 0.4, s)) * 3; curve(c, x, -48, x + 7, -50 - h * 0.5, x - 9 + w, -50 - h, '#6fb98a', 4.4); for (const [q, m] of [[0.32, -1], [0.55, 1], [0.78, -1], [1, 1]]) ell(c, x + 7 * 2 * q * (1 - q) - (9 - w) * q * q + m * 4.6, -50 - h * q, 6.4 - q, 3.4, '#8fd0a0', m * -0.55); }
      const down = lim(P.sink * 1.5) * 44, w = P.tail * 0.7, tw = P.tip * 1.1; if (P.fy > -20 && down < 42) { c.save(); SMALL.axolotl.clip(c); c.translate(P.fx * 0.5 - down * 0.7, down + br * 0.6); c.beginPath(); c.moveTo(22, -44); c.bezierCurveTo(36, -62, 40 + w * 0.6, -92, 54 + tw, -108); c.bezierCurveTo(72 + tw, -90, 66 + w * 0.4, -60, 46, -42); c.closePath(); c.fillStyle = L.fin || light(L.gill, 0.35); c.fill(); c.beginPath(); c.moveTo(28, -42); c.bezierCurveTo(42, -62, 50 + w * 0.6, -80, 54 + tw * 0.9, -98); c.bezierCurveTo(58 + w * 0.5, -74, 52, -56, 42, -42); c.closePath(); c.fillStyle = k; c.fill(); c.restore(); }
    },
    over: (c, k, o, wear) => {
      const { P, t, up, dig, act, gold } = o, L = SMALL.axolotl.look(k), x0 = P.fx, busy = P.puff > 0.2 && P.sink > 0.3 && act == null;
      // the cup itself: wide, round, with a wavy band and a heart
      const cup = () => { c.beginPath(); c.moveTo(-51, -50); c.ellipse(0, -50, 51, 10.5, 0, Math.PI, 0, true); c.bezierCurveTo(51, -22, 38, -5, 22, -4); c.lineTo(-22, -4); c.bezierCurveTo(-38, -5, -51, -22, -51, -50); c.closePath(); }; ell(c, 0, -3.4, 25, 4.4, '#7cc4be'); cup(); c.fillStyle = '#9ad6cf'; c.fill(); c.save(); c.clip(); poly(c, [[28, -60], [60, -60], [60, 0], [10, 0]], 'rgba(60,140,140,.14)'); c.beginPath(); c.moveTo(-54, -34); for (let i = 0; i <= 9; i++) { const x = -54 + i * 12, y = -26 + 9 * (1 - (x / 54) ** 2); c.quadraticCurveTo(x - 6, y + 9, x, y); } c.lineTo(60, 6); c.lineTo(-60, 6); c.closePath(); c.fillStyle = '#fff6ec'; c.fill(); curve(c, -41, -36, -39, -20, -28, -11, 'rgba(255,255,255,.55)', 4); c.restore(); heart(c, 0, -22.5, 7, '#ee8fa6');
      c.beginPath(); c.ellipse(0, -50, 49, 9.6, 0, 0.04, Math.PI - 0.04); c.strokeStyle = '#fffaf2'; c.lineWidth = 4.4; c.lineCap = 'round'; c.stroke();
      if (wear === 'scarf' || wear === 'cape') { const cl = wear === 'cape' ? '#d5304c' : '#4faa84', red = wear === 'cape'; if (red) { curve(c, -47, -42, 0, -25, 47, -42, cl, 5); star(c, 0, -31, 8, '#ffd23e'); } else { curve(c, -46, -38, 0, -20, 46, -38, cl, 8.5); rr(c, 20, -28, 11, 22, 4, cl); rr(c, 20, -16, 11, 4.4, 0, '#fff'); ell(c, 25, -29, 6.5, 5.6, '#418f6e'); } }
      ell(c, -52, -6, 7.4, 4.8, '#b9b4c6'); ell(c, -53.6, -7.4, 3, 1.5, '#d8d4e2'); ell(c, -41, -3.6, 4.6, 3, '#e6b9a8');
      // tiny hands on the edge, and one that waves
      const held = lim(1 - P.sink * 2.6); if (P.fy > -14) for (const [q, p] of [[-1, P.p1], [1, P.p2]]) { const e = Math.max(0, p) * held, X = q * (gold ? 15 : lerp(25, 47, e)) + x0 * 0.5, Y = gold ? -44 : lerp(-41, -74, e) + (1 - held) * 7, z = held; if (z < 0.05) continue; if (e > 0.06) { const m = lim(e * 5), n = dark(k, 0.2); /* an edge, or the arm is lost in front of the gills */ curve(c, q * 29 + x0 * 0.5, -48, q * 42, -50, X, Y, n, (8 + 3.4 * m) * z); for (const f of [-1, 0, 1]) ell(c, X + f * 4.2, Y + 1.6 - (f ? 0 : -1) - e * 7, 2.7 + 1.5 * m, 4 + 1.5 * m, n, f * -0.35 * (1 - 2 * e)); ell(c, X, Y - 1.5, 5.4 + 1.6 * m, 4.4 + 1.6 * m, n); curve(c, q * 29 + x0 * 0.5, -48, q * 42, -50, X, Y, k, 8 * z); } c.save(); c.translate(X, Y); c.scale(z, z); if (e < 0.06) ell(c, 0, -4, 5.6, 6.4, k); for (const f of [-1, 0, 1]) ell(c, f * 4.2, 1.6 - (f ? 0 : -1) - e * 7, 2.7, 4, k, f * -0.35 * (1 - 2 * e)); ell(c, 0, -1.5, 5.4, 4.4, k); c.restore(); }
      if (gold) { treat(c, x0 * 0.5, -38, 15, t); for (const q of [-1, 1]) { ell(c, q * 15 + x0 * 0.5, -41, 5, 5.4, k); for (const f of [-1, 0, 1]) ell(c, q * 11 + x0 * 0.5, -40 + f * 4, 3.6, 2.2, k); } }
      // bubbles: when he is down there, and the one with the coin in it
      if (act == null || dig != null) { const n = busy || (dig > 0.35 && dig < 1.1) ? 6 : 0; for (let i = 0; i < n; i++) { const u = (t * 1.1 + i / n) % 1, r = (busy ? 1.6 : 2.2) + (i * 5 % 4) * 0.8, x = x0 + (busy ? 0 : 6 * Math.sin(i * 9)) + (i % 2 ? 1 : -1) * (busy ? 1.5 + (i * 5) % 9 : 6 + (i * 7) % 16), y = busy ? -41 - u * 6 : -46 - u * 13; /* blub, blub: they stay at the edge, below his eyes */ c.globalAlpha = Math.min(1, u * 7, (1 - u) * 4); if (busy) ell(c, x, y, r + 0.9, r + 0.9, '#8cc9dc'); ell(c, x, y, r, r, busy ? '#eefaff' : 'rgba(255,255,255,.85)'); } c.globalAlpha = 1; }
      if (dig > 0.7 && dig < 1.72 && !gold && !o.paid) { const u = track(dig, [0.7, 0, 1.24, 1, 1.46, 1.02]), y = lerp(-40, -128, u) + Math.sin(dig * 9) * 1.6, x = Math.sin(dig * 6) * 5 * (1 - lim((dig - 1.3) * 6)); if (dig < 1.47) { c.save(); SMALL.axolotl.clip(c); treat(c, x, y, 12, t); const z = 19 + Math.sin(dig * 17) * 0.8; ell(c, x, y, z, 38 - z, 'rgba(214,240,250,.45)'); c.beginPath(); c.ellipse(x, y, z, 38 - z, 0, 0, TAU); c.strokeStyle = 'rgba(120,186,212,.95)'; c.lineWidth = 2; c.stroke(); curve(c, x - 13, y - 3, x - 12, y - 11, x - 4, y - 14, '#fff', 3); c.restore(); } else { const v = (dig - 1.47) / 0.25; treat(c, 0, lerp(-128, -38, v * v), lerp(12, 15, v), t); for (let i = 0; i < 7; i++) { const g = i / 7 * TAU + 0.3; c.globalAlpha = 1 - lim(v * 0.8); ell(c, Math.cos(g) * (20 + v * 14), -128 + Math.sin(g) * (20 + v * 14), 2.4, 2.4, '#a9dbea'); c.globalAlpha = 1; } } }
      if (act != null) {
        for (const at of [0.78, 1.6]) { const a = act - at; if (a > 0 && a < 0.62) for (let i = 0; i < 9; i++) { const q = (i - 4) / 4, u = a / 0.62; ell(c, q * (16 + a * 92) + Math.sin(i * 5) * 4, -52 - (58 - Math.abs(q) * 22 - (i * 7 % 4) * 9) * 4 * u * (1 - u) * 0.8 + a * 26, 4.4 * (1 - u * 0.8), 5.6 * (1 - u * 0.8), i % 2 ? '#8fd3ee' : '#bfe7f4'); } }
        if (act > 0.42 && act < 0.78) for (let i = 0; i < 6; i++) { const u = lim((act - 0.42 - i * 0.05) / 0.2); if (u > 0 && u < 1) ell(c, (i - 2.5) * 9, -48 - u * 9, 3.4 * (1 - u * 0.4), 3.4 * (1 - u * 0.4), 'rgba(255,255,255,.9)'); }
        // the ring: grows, tilts, wobbles, and is gone with a tiny pop
        const a = act - 2.72; if (a > 0 && a < 1.05) { const u = a / 0.95, y = -56 - 82 * (1 - Math.exp(-a * 2.7)), r = 7 + 27 * (1 - Math.exp(-a * 3.2)), x = x0 + 6 * Math.sin(a * 4); if (u < 1) { c.save(); c.translate(x, y); c.rotate(-0.12 + Math.sin(a * 6) * 0.08); c.globalAlpha = Math.min(1, u * 9); for (const [w, col] of [[8, 'rgba(120,186,212,.95)'], [5.4, '#d9f1f9']]) { c.beginPath(); c.ellipse(0, 0, r, r * (0.4 + 0.05 * Math.sin(a * 13)), 0, 0, TAU); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } c.beginPath(); c.ellipse(0, 0, r, r * 0.4, 0, Math.PI * 1.1, Math.PI * 1.45); c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round'; c.stroke(); c.restore(); } else for (let i = 0; i < 9; i++) { const g = i / 9 * TAU, v = (a - 0.95) / 0.1; c.globalAlpha = 1 - v; ell(c, x + Math.cos(g) * (r + v * 8), y + Math.sin(g) * (r * 0.4 + v * 8), 2.6, 2.6, '#a9dbea'); c.globalAlpha = 1; } }
      }
    }, hold: () => {} },
  // the little dinosaur: a neck that is still growing, four short legs, soft plates all the way down, and the eggshell he came in
  dino: { at: [-24, -91, -22, -34, 0.86], cape: [2, -14, 0.92], blank: true, tall: 62, shade: [10, 72], skull: [50, 55, 36, 32], specs: [18, 52, 13.5], phones: [50, 55, 40, 35], lift: { cap: 6, hat: 6, beret: 3, chef: 2, flower: 5, bow: 1, side: { flower: -4 } },
    look: k => PLATES[k] || { plate: light(k, 0.4) },
    pose: P => ({ dx: P.hx, dy: P.hy, turn: P.hr }), back: o => { const U = lim(o.up); return [lerp(4, 2, U), lerp(10, -17, U)]; },
    // round he goes: each half turn is quick, and he is never seen as thin as a leaf
    about: (c, { P }) => { const a = Math.cos(P.face * Math.PI); if (P.face) { c.translate(8, 0); c.scale((a < 0 ? -1 : 1) * Math.max(0.46, Math.abs(a) ** 0.45), 1); c.translate(-8, 0); } },
    shell: (c, x, y, a, z, wear) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(z, z); c.beginPath(); c.moveTo(-21, -15); for (const [u, v] of [[-14, -21], [-7, -14], [0, -21], [7, -14], [14, -21], [21, -15]]) c.lineTo(u, v); c.bezierCurveTo(22, 2, 12, 9, 0, 9); c.bezierCurveTo(-12, 9, -22, 2, -21, -15); c.closePath(); c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = '#fbeacd'; c.lineWidth = 3; c.stroke(); c.fill(); c.save(); c.clip(); poly(c, [[12, -26], [26, -26], [26, 12], [4, 12]], '#ecd5b4'); for (const [u, v, r, h] of [[-10, -6, 4.4, '#a9d3c4'], [4, 1, 3.6, '#f2b5a8'], [10, -9, 3.4, '#a9d3c4'], [-3, -12, 2.4, '#f2b5a8'], [-13, 3, 2.4, '#f6d58e']]) ell(c, u, v, r, r * 0.9, h); c.restore(); c.restore(); },
    // where the shell is just now: on the counter behind him, in the air, or upside down on his head. With a hat on, the hat catches it... so it lands on his back instead
    where: (o, wear) => { const q = lim(o.P.egg), P = o.P, on = wear && !['scarf', 'cape', 'glasses'].includes(wear), X = on ? 26 : -24 + P.hx + P.hr * 34, Y = on ? -76 : -141 + P.hy, hop = o.act != null ? 9 * (hold(o.act - 2.19, 0.07, 0, 0.12) + hold(o.act - 2.53, 0.07, 0, 0.12)) + 15 * hold(o.act - 3, 0.09, 0, 0.17) : 0; return [lerp(80, X, q), lerp(-9, Y, q) - Math.sin(q * Math.PI) * 42 - hop, q * Math.PI + (q > 0.98 ? P.hr : Math.sin(q * Math.PI) * 2.4) + hop * 0.014, lerp(1, on ? 1 : 1.42, q)]; },
    ground: (c, g, o) => { // stomp: rings on the counter, and everything on it hops
      if (lim(o.P.egg) < 0.02) SMALL.dino.shell(c, ...SMALL.dino.where(o, g.wear)); const { act, dig } = o; if (act != null) for (const [at, z] of [[2.19, 0.8], [2.53, 0.8], [3, 1.25]]) { const a = act - at; if (a > 0 && a < 0.5) { c.globalAlpha = (0.5 - a) * 1.5; c.beginPath(); c.ellipse(6, 1, (56 + a * 90) * z, (8 + a * 13) * z, 0, 0, TAU); c.strokeStyle = '#c99aa0'; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1; for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, x = 6 + s * (52 + (i * 13) % 30), u = a / 0.42; if (u < 1) ell(c, x + s * u * 10, 2 - 4 * u * (1 - u) * (12 + (i * 7) % 11) * z, 2.6 - (i % 3) * 0.5, 2.4 - (i % 3) * 0.5, ['#e2b98a', '#f3a7b8', '#cfa06c'][i % 3]); } } }
    },
    tail: (c, k, o) => { const { P, up } = o, U = lim(up), L = SMALL.dino.look(k), w = P.tail, tw = P.tip, B = [[lerp(36, 28, U), lerp(-22, -44, U)], [lerp(98, 60, U), lerp(-26, -36 + w * 0.15, U)], [lerp(80, 72, U), lerp(6, -14 - w * 0.4, U)], [lerp(-6, 93, U) + w * 0.12, lerp(-6, -28 - tw * 1.05, U)]], fat = q => lerp(15, 23, U) * (1 - q) ** 1.2 + 5; if (U > 0.5) for (const [q, r] of [[0.36, 8], [0.56, 6.6], [0.74, 5], [0.9, 3.8]]) { const [x, y, nx, ny] = bez(B, q), f = fat(q); c.save(); c.translate(x + nx * f, y + ny * f); c.rotate(Math.atan2(ny, nx) + Math.PI / 2); leaf(c, r, L.plate); c.restore(); } plume(c, B, fat, 0, 1, k); },
    head: (c, k) => {
      const L = SMALL.dino.look(k), shape = () => { c.beginPath(); c.moveTo(50, 23); c.bezierCurveTo(70, 23, 84, 35, 86, 52); c.bezierCurveTo(87, 58, 92, 62, 91, 70); c.bezierCurveTo(89, 84, 70, 89, 50, 89); c.bezierCurveTo(30, 89, 11, 84, 9, 70); c.bezierCurveTo(8, 62, 13, 58, 14, 52); c.bezierCurveTo(16, 35, 30, 23, 50, 23); c.closePath(); };
      for (const [x, y, r, a] of [[36, 27, 7, -0.42], [64, 27, 7, 0.42], [50, 23, 9.4, 0]]) { c.save(); c.translate(x, y); c.rotate(a); leaf(c, r, L.plate); c.restore(); }
      shape(); c.fillStyle = k; c.fill(); c.save(); c.clip(); ell(c, 50, 84, 39, 20, light(k, 0.42)); ell(c, 50, 29, 14, 4.6, light(k, 0.22)); for (const [x, y, r] of [[25, 40, 2.6], [31, 35, 1.9], [21, 47, 1.7], [75, 40, 2.6], [69, 35, 1.9], [79, 47, 1.7]]) ell(c, x, y, r, r * 0.9, L.dot || dark(k, 0.13)); c.restore();
      for (const x of [45, 55]) ell(c, x, 66, 1.7, 2.1, dark(k, 0.45)); for (const x of [18, 82]) ell(c, x, 69, 7, 4.8, 'rgba(246,116,132,.46)');
    },
    eyes: (c, k, mood, blink, o) => {
      const { P, act, t } = o, ink = '#33202a', W = lim(P.wide), g = lim(P.open), glad = mood === 2 && act == null && o.dig == null, brave = act > 0.5 && act < 1.2, set = act > 1.96 && act < 3.05, smug = act > 3.18;
      for (const q of [-1, 1]) wink(c, 50 + q * 18, 52, 9.6 + W * 1.8, P.lx * 2.2 + (P.daze > 0.3 ? Math.cos(t * 13 + q) * 2.4 : 0), P.ly * 1.8 + (P.daze > 0.3 ? Math.sin(t * 13 + q) * 2.4 : 0), !mood || blink ? 0 : glad || brave || smug ? 2 : 1, '#fff', ink, '#fff', W);
      if (set || (act > 0.2 && act < 0.55)) for (const q of [-1, 1]) line(c, [[50 + q * 28, 36], [50 + q * 12, 40.5]], dark(k, 0.55), 3.2); if (W > 0.3) for (const q of [-1, 1]) curve(c, 50 + q * 11, 36 - W * 3, 50 + q * 18, 32 - W * 3, 50 + q * 25, 36 - W * 3, dark(k, 0.5), 2.8);
      if (g > 0.08) { c.beginPath(); c.moveTo(38, 71.5); c.quadraticCurveTo(50, 74, 62, 71.5); c.bezierCurveTo(63, 73 + g * 17, 37, 73 + g * 17, 38, 71.5); c.closePath(); c.fillStyle = '#7c2233'; c.fill(); c.save(); c.clip(); ell(c, 50, 74 + g * 10, 8, 4.6, '#ff8a9a'); if (g > 0.35) for (const x of [43, 57]) ell(c, x, 72, 2.6, 3, '#fff'); c.restore(); } else if (W > 0.35) ell(c, 50, 75, 3.2, 3.8, '#7c2233'); else if (set) curve(c, 44, 76.5, 50, 73.5, 56, 76.5, ink, 2.6);
      else curve(c, smug ? 40 : 42, 73.5, 50, smug ? 83 : 80.5, smug ? 60 : 58, 73.5, ink, 2.7); if (P.gust < 0) { const r = -P.gust * 10; ell(c, 57 + r * 0.7, 66 + r * 0.45, r, r, 'rgba(214,238,248,.8)'); c.beginPath(); c.arc(57 + r * 0.7, 66 + r * 0.45, Math.max(0, r), 0, TAU); c.strokeStyle = 'rgba(140,190,212,.9)'; c.lineWidth = 1.4; c.stroke(); ell(c, 57 + r * 0.3, 66 + r * 0.02, r * 0.22, r * 0.18, '#fff'); }
    },
    body: (c, k, o) => {
      const { P, up, br } = o, U = lim(up), L = SMALL.dino.look(k), d = dark(k, 0.1), b = br * 0.8, cy = lerp(-25, -42, U), H = SMALL.dino.pose(P), hx = lerp(-22, -24, U) + H.dx, hy = lerp(-34, -91, U) + H.dy;
      const leg = (x, p, col) => { const h = 23 * U, l = p * 13; if (U > 0.15) { rr(c, x - 10, -h - 14, 20, h + 14 - l, 9, col); ell(c, x - 1, -5 - l, 11.5, 5.6, col); for (const e of [-6, 0, 6]) ell(c, x - 1 + e, -3.4 - l, 2.6, 2.3, light(k, 0.62)); } }; const p1 = Math.max(0, P.p1), p2 = Math.max(0, P.p2);
      leg(4, p2, d); leg(46, p1, d); if (U > 0.5) SMALL.dino.tail(c, k, o);
      // plates down the neck and over the back, then neck and body in one go
      const top = x => cy - (32 + b) * Math.sqrt(Math.max(0, 1 - ((x - 13) / 44) ** 2)); if (U > 0.3) for (const [q, r] of [[0.42, 8], [0.72, 8.6]]) { const x = lerp(hx + 14, -1, q), y = lerp(hy + 6, top(4), q); c.save(); c.translate(x + 4, y); c.rotate(1.1 - q * 0.5); leaf(c, r * U, L.plate); c.restore(); } for (const [x, r, a] of [[8, 9.6, -0.05], [25, 9.8, 0.3], [41, 8.6, 0.72]]) { c.save(); c.translate(x, top(x) + 3); c.rotate(a); leaf(c, r, L.plate); c.restore(); }
      c.beginPath(); c.moveTo(hx - 15, hy + 8); c.bezierCurveTo(hx - 17, lerp(hy + 14, -62, U), lerp(-44, -30, U), cy - 14, lerp(-40, -31, U) - b, cy + 2); c.bezierCurveTo(lerp(-42, -31, U) - b, cy + 24, -14, cy + lerp(25, 32, U) + b, 13, cy + lerp(25, 32, U) + b); c.bezierCurveTo(42, cy + lerp(25, 32, U) + b, 58 + b, cy + 20, 57 + b, cy); c.bezierCurveTo(56, cy - 22, 38, cy - lerp(26, 32, U) - b, 18, cy - lerp(26, 32, U) - b); c.bezierCurveTo(4, cy - lerp(26, 32, U) - b, hx + 18, lerp(hy + 14, -66, U), hx + 15, hy + 8); c.closePath(); c.fillStyle = k; c.fill();
      c.save(); c.clip(); ell(c, lerp(-20, -21, U), cy + lerp(22, 16, U), 26, lerp(16, 30, U), light(k, 0.42), 0.2); for (const [x, y, r] of [[26, -18, 4.4], [37, -9, 3.2], [16, -12, 2.8], [31, 2, 2.6], [44, 3, 2.2], [20, -23, 2.2]]) ell(c, x, cy + y, r, r * 0.88, L.dot || dark(k, 0.13)); c.restore();
      leg(-16, p1, k); leg(31, p2, k); if (U <= 0.5) SMALL.dino.tail(c, k, o); if (U < 0.5) for (const [x, p] of [[34, p2], [-38, p1]]) { ell(c, x - p * 9, -5 - p * 5, 12, 6, light(k, 0.1)); for (const e of [-6, 0, 6]) ell(c, x - 1 + e - p * 9, -3 - p * 5, 2.5, 2.1, light(k, 0.62)); }
    },
    over: (c, k, o, wear) => {
      const { P, t, dig, gold, act } = o; if (lim(P.egg) >= 0.02) SMALL.dino.shell(c, ...SMALL.dino.where(o, wear));
      if (P.daze > 0.05) for (let i = 0; i < 4; i++) { const a = t * 5.2 + i * TAU / 4, y = Math.sin(a) * 7; c.globalAlpha = lim(P.daze) * (y < 0 ? 0.55 : 1); star(c, -24 + P.hx + Math.cos(a) * 36, -124 + P.hy + y, 6 + y * 0.18, i % 2 ? '#ffd76a' : '#f7a9bd'); c.globalAlpha = 1; }
      if (P.gust > 0) for (let i = 0; i < 9; i++) { const u = lim(P.gust * 1.15), v = 1 - Math.exp(-u * 3.4), g = Math.PI * (0.86 + i * 0.035); c.globalAlpha = lim((1 - u) * 2) * 0.95; ell(c, -30 - P.x + Math.cos(g) * (14 + v * (46 + (i * 17) % 34)), -76 + (i - 4) * v * 7 + u * u * 14, 3 + (i % 3) * 1.8 * (0.4 + v), 3 + (i % 3) * 1.8 * (0.4 + v), i % 2 ? '#e3f2f8' : '#fff'); c.globalAlpha = 1; }
      // the smallest roar in the world
      if (act > 0.58 && act < 1.3) for (let i = 0; i < 3; i++) { const u = (act - 0.58 - i * 0.13) / 0.42; if (u > 0 && u < 1) { c.globalAlpha = lim((1 - u) * 2.2) * lim(u * 8); c.beginPath(); c.arc(-34 + P.hx, -76 + P.hy, 42 + u * 26, Math.PI * 0.86, Math.PI * 1.1); c.strokeStyle = ['#f0a35e', '#ef8fa6', '#8fbfe0'][i]; c.lineWidth = 4.4; c.lineCap = 'round'; c.stroke(); c.globalAlpha = 1; } }
      if (act > 3.3) for (let i = 0; i < 3; i++) { const a = act - 3.3 - i * 0.09, u = a / 0.7; if (u > 0 && u < 1) { c.globalAlpha = Math.min(1, (1 - u) * 2.5); star(c, [-78, 22, -30][i], [-104, -112, -146][i] - u * 8, 8.5 * soft2(u * 4), '#ffd76a', 4, 0.36); c.globalAlpha = 1; } }
      // the dig: a small heap of crumbs, a stone with a spiral in it, and the spiral is a coin
      if (dig != null) {
        const m = track(dig, [0.26, 0, 0.9, 1, 2.5, 1, 3, 0]), X = -60; if (m > 0.02) { c.beginPath(); c.moveTo(X - 27 * m, 2); c.bezierCurveTo(X - 14 * m, -1, X - 12 * m, -13 * m, X, -13 * m); c.bezierCurveTo(X + 12 * m, -13 * m, X + 14 * m, -1, X + 27 * m, 2); c.closePath(); c.fillStyle = '#e6c394'; c.fill(); for (const [x, y, r] of [[-9, -3, 2.4], [4, -6, 2.2], [12, -1, 2], [-2, -1, 1.8]]) ell(c, X + x * m, y * m, r * m, r * 0.8 * m, '#cfa06c'); }
        if (dig > 0.32 && dig < 1.25) for (let i = 0; i < 9; i++) { const at = 0.32 + i * 0.075, u = (dig - at) / 0.42, s = i % 3 === 0 ? -1 : 1; if (u > 0 && u < 1) ell(c, X + s * u * (16 + (i * 11) % 24), -8 - 4 * u * (1 - u) * (26 + (i * 13) % 22), 3 - (i % 3) * 0.6, 2.6 - (i % 3) * 0.5, i % 2 ? '#e2b98a' : '#cfa06c'); }
        const old = lim((dig - 1.6) / 0.12); if (dig > 0.94 && !gold && !o.paid && dig < 1.8) { const u = lim((dig - 0.94) / 0.4), x = lerp(X, -24 + P.hx, u), y = lerp(-6, -64 + P.hy, u) - Math.sin(u * Math.PI) * 38; if (old < 1) { c.save(); c.translate(x, y); c.rotate(u * 5.2 + (1 - u)); fossil(c, 15); c.restore(); } if (old > 0) { c.globalAlpha = old; treat(c, x, y, 16, t); c.globalAlpha = 1; } }
        if (dig > 1.56 && dig < 2.05) for (let i = 0; i < 8; i++) { const u = (dig - 1.56) / 0.46, g = i / 8 * TAU + 0.4; if (u < 1) { c.globalAlpha = 1 - u; ell(c, -24 + P.hx + Math.cos(g) * (14 + u * 20), -64 + P.hy + Math.sin(g) * (12 + u * 12) + u * u * 24, 3 - (i % 3) * 0.7, 2.6 - (i % 3) * 0.6, i % 2 ? '#c9b8a4' : '#e0d2bf'); c.globalAlpha = 1; } }
      }
      if (gold) treat(c, -24 + P.hx, -64 + P.hy, 16, t);
    }, hold: () => {} },
};
function small(c, g, s, o) {
  const { mood, t, br, P, up } = o, q = SMALL[g.animal], [ax, ay, bx, by, z] = q.at, U = q.snap ? (up < 0.5 ? 0 : 1) : up; if (q.hover) c.translate(P.fx, lerp(-16, -42, o.hang ?? (o.gold ? 1 : 0)) * Math.min(1, up) + P.fy); q.about?.(c, o);
  const cloak = g.wear === 'cape' && (q.cloak ? () => q.cloak(c, o) : () => { const [x, y, k] = q.cape, on = q.back?.(o) || [0, 0]; c.save(); c.translate(q.back ? on[0] : x, q.back ? on[1] : y); c.scale(k, k); cape(c, br); c.restore(); }), p = q.pose?.(P, o) || { dx: P.hx, dy: P.hy, turn: P.hr };
  const top = () => {
    c.save(); if (q.under && up < 0.5) { c.beginPath(); c.rect(-300, -500, 600, 501); c.clip(); } q.clip?.(c); c.translate(lerp(bx, ax, U) + p.dx, lerp(by, ay, U) + p.dy); c.rotate(p.turn - 0.07 * (1 - U)); c.scale(z * (p.z ?? 1), z * (p.z ?? 1)); if (g.wear === 'scarf' && (up >= 0.5 || !q.front) && !q.scarf) scarf(c, g.animal === 'dino' && up < 0.5 ? 0 /* he lies on the end of it */ : 27); c.translate(-50, -56); const pic = part => c.drawImage(head(g, s, part), -12, -58, 124, 158), blink = P.shut > 0.4 || (o.act == null && eyesOff(g.animal, t));
    q.under2?.(c, g.fur, { ...o, cape: cloak || null }); pic(q.eyes ? 'head' : ''); if (q.eyes) { const hat = g.wear && g.wear !== 'glasses' && !q.atop?.includes(g.wear); if (q.brow && hat) pic('hat'); q.eyes(c, g.fur, mood, blink, o); if (q.tip && hat && g.wear !== 'headphones') { c.save(); q.tip(c, P); c.translate(-50, -47); pic('hat'); c.restore(); } else if (g.wear === 'glasses' && q.turned) { const [x, z] = q.turned(o); if (z > 0.1) { c.save(); c.translate(50 + x, 0); c.scale(z, 1); c.translate(-50, 0); pic('hat'); c.restore(); } } else if (g.wear && !(q.brow && hat) && !(q.shell && g.wear === 'glasses' && inside(P))) { const h = g.wear !== 'glasses' && q.rise?.(P) || 0; c.translate(0, -h); pic('hat'); c.translate(0, h); } if (g.wear === 'scarf') q.scarf?.(c); } else if (q.blank) { /* nothing to see */ } else if (mood) { c.save(); c.translate(P.lx * 2.4, P.ly * 1.8); faceOf(c, g, blink && mood > 1 ? 1 : mood, blink); c.restore(); } else eyesShut(c, g);
    q.live?.(c, g.fur, o); const give = o.gold && !q.hold && !q.hover && g.animal !== 'mushroom'; if (give) treat(c, ...(q.bite || [50, 90, 23]), t); c.translate(0, q.mouth || 0); if (!q.blank && !(q.shell && (mood || inside(P)))) mouthOf(c, g, give ? 1 : mood || 1); c.restore();
  };
  q.pre?.(c, g.fur, o); if (q.under) top(); q.body(c, g.fur, { ...o, cape: ((q.behind || q.cloak) && cloak) || null }); if (cloak && !q.behind && !q.cloak) cloak(); if (!q.under) top(); if (o.gold) q.hold?.(c, o); q.over?.(c, g.fur, o, g.wear);
  if (up < 0.5 && q.front) { q.front(c, g.fur, { t, br }); if (g.wear === 'scarf') { c.save(); curve(c, -47, -13, -22, 1, 6, -13, '#4faa84', 10); c.translate(-6, -9); c.rotate(-0.5); rr(c, 0, 0, 11, 15, 4, '#4faa84'); rr(c, 0, 8, 11, 3.5, 0, '#fff'); c.restore(); } }
}
// x, y = the middle of where it lies. s = 1 makes the head about 100 wide. mood: 0 asleep, 1 awake, 2 delighted
// act = seconds since it was petted, go = it is on the move, gold = it has a coin to give, high = how far up it flies
// up = how much it has got up (0 lies, 1 is up), ph and v = how many steps it has walked and how fast it goes, ready and home: see pose() in moves.js. flip = true, or -1 to 1 while it turns around (1 looks left)
export function petArt(c, g, x, y, s, { mood = 0, t = 0, flip = false, act = null, go = false, gold = false, high = 0, step = 1, up = mood ? 1 : 0, joy = mood === 2 && act == null && !go, ph = go ? steps(g.animal, t) : 0, v = go ? 1 : 0, ready = 0, home = null, idle = 1, hang, dig = null, paid = false } = {}) {
  const A = g.animal, k = g.fur, d = dark(k, 0.16), pale = light(k, 0.55), bird = ['duck', 'owl', 'penguin', 'frog'].includes(A), side = typeof flip === 'number' ? (Math.abs(flip) < 0.14 ? (flip < 0 ? -0.14 : 0.14) : flip) : flip ? -1 : 1; v *= step; flip = side < 0; if (v < 0.03) v = 0;
  c.save(); c.translate(x, y); c.scale(side * s, s); if (A === 'fly' && act != null) { splat(c, g, s, act, t); c.restore(); return; }
  const P = pose(A, { t, act, up, joy, ph: v || go ? ph : null, v, ready, home, idle }); if (dig != null) find(A, P, dig); const br = P.br * lerp(3, 1.3, lim(up)), o = { mood, t, br, act, go, gold, P, up, ph, v, hang, dig, paid }, lift = P.y + high; let sq = P.sq, sx = 1 / sq; if (SMALL[A]?.snap && up > 0 && up < 1) { const q = Math.min(1, up * (1 - up) * 5) ** 2; if (up < 0.5) { sq *= 1 + 0.1 * q; sx *= 1 + 0.1 * q; } else { sq *= 1 - 0.42 * q; sx *= 1 - 0.08 * q; } } // it curls and uncurls in one go: sitting it ducks until it is as low as the curled up one, and there they change places
  { const [at, w] = SMALL[A]?.shade || [8, 74]; ell(c, at + P.x, 0, w - Math.min(w / 3, lift * 0.4), 7, 'rgba(67,18,31,.2)'); } SMALL[A]?.ground?.(c, g, o); c.translate(P.x, -lift - (v ? 0 : Math.max(0, (P.rot > 0 ? 58 : -26) * P.rot - lift))); /* what tips over stands on its edge, it does not sink in */ c.transform(1, 0, -P.lean, 1, 0, 0); c.rotate(P.rot); c.scale(sx, sq);
  if (SMALL[A]) { small(c, g, s, o); c.restore(); if (act != null) says(c, A, x, y, s, act, flip); const by = A === 'mushroom' ? 13 * s : 0; return zzz(c, x + (flip ? by : -by), y - by * 1.5, s, mood, t, flip); }
  const U = Math.min(1.12, up), walk = v > 0.04 ? Math.min(1, v * 4) : 0;
  if (walk) { c.translate(0, -13 * walk); legs(c, A, k, d, bird, P, ph, walk); }
  // the back half: a round body, a tail that sways
  if (!bird && A !== 'bunny') curve(c, 66, -16, 98 + P.tail, -30 - Math.abs(P.tail) * 0.6, 88 + P.tip * 0.8, -56 + Math.abs(P.tip) * 0.35 - (P.tip - P.tail) * 0.3, d, A === 'dog' || A === 'cat' ? 13 : 16); if (A === 'bunny') ell(c, 78 + P.lag * 0.2, -20 + P.drop * 0.15, 12, 12, '#fff');
  c.beginPath(); c.moveTo(-20, 0); c.bezierCurveTo(-28, -50 - br, 20, -70 - br, 50, -58 - br); c.bezierCurveTo(88, -46 - br, 86, 0, 66, 0); c.closePath(); c.fillStyle = k; c.fill();
  if (A === 'cat') for (const q of [24, 40, 56]) curve(c, q, -57 - br, q + 5, -46 - br, q + 2, -36 - br, d, 5); if (A === 'panda') { c.save(); c.clip(); ell(c, -4, -20, 30, 50, '#3a3038'); c.restore(); }
  if (g.wear === 'cape') cape(c, br);
  if (!bird) { ell(c, 52, -13, 21, 15, light(k, 0.1)); if (!walk) ell(c, 40, -5, 15, 7, pale); }
  if (!walk) for (const q of [0, 1]) { const p = Math.max(0, q ? P.p2 : P.p1), w = q * 26; c.save(); if (p) { c.translate(-19 + w, -38); c.rotate(p * 0.75); c.scale(1, 1 - 0.18 * p); c.translate(19 - w, 38); } if (U > 0.1) rr(c, -30 + w - q * 4, -46 * U, 22, 46 * U, 10, k); ell(c, -24 + w, -6, 13, 7.5, bird ? '#f39a2b' : pale); c.restore(); }
  // the head
  c.save(); c.translate(-14 + P.hx, lerp(-39, -58, U) + P.hy); c.rotate(P.hr - 0.07 * (1 - U)); if (g.wear === 'scarf') scarf(c); c.translate(-50, -56);
  const loose = hasEars(A), hat = g.extra?.length || g.wear === 'party', put = part => c.drawImage(head(g, s, part), -12, -58, 124, 158), blink = P.shut > 0.4 || (act == null && eyesOff(A, t));
  if (!loose) put(''); else { const l = P.er - P.e1, r = P.er + P.e2; if (A !== 'dog') ears(c, g, l, r); put('head'); if (A === 'dog') { ears(c, g, l + P.e1 * 2, r - P.e2 * 2); blush(c); } if (hat) put('hat'); }
  if (mood) { c.save(); c.translate(P.lx * 2.6, P.ly * 1.8); faceOf(c, g, blink && mood > 1 ? 1 : mood, blink); c.restore(); } else eyesShut(c, g); if (gold) treat(c, 50, 88, 21, t); mouthOf(c, g, gold ? 1 : P.open > 0.05 && mood > 1 ? 1 : mood || 1); if (P.open > 0.05) { const b = Math.min(1, P.open); ell(c, 50, 78, 9, 3 + b * 9, '#7c2233'); ell(c, 50, 81 + b * 4, 6, 1 + b * 4, '#ff8a9a'); } c.restore(); c.restore();
  if (act != null) says(c, A, x, y, s, act, flip); zzz(c, x, y, s, mood, t, flip);
}
// the legs while it walks. A foot on the ground stays on it, whatever the body above it does. Who hops pushes off with the back ones and reaches out with the front ones
const HIPS = [[-24, 0, 0], [2, 1, 0.5], [40, 1, 0.5], [62, 0, 0]], SLOW = [0, 0.5, 0.75, 0.25];
function legs(c, A, k, d, bird, P, ph, w) {
  const G = gait(A), hops = G === 'hop' || G === 'leap', R = reach(G), D = down(G), n = bird ? 2 : 4, f = ph - Math.floor(ph), b = G === 'leap' ? 0.3 : 0.17, u = (f - b) / (1 - b);
  for (let i = 0; i < n; i++) {
    const [q, p, off] = HIPS[i], x = bird ? (i ? 14 : -16) : q, col = bird ? '#f39a2b' : p ? k : d; let fx, fy; if (hops) { const back = bird || i > 1; fx = u < 0 ? (back ? 2 * f / b - 1 : 0) : back ? -Math.cos(u * Math.PI) * -1 : -Math.sin(u * Math.PI); fx *= 17; fy = u < 0 ? 8 : 8 - Math.sin(u * Math.PI) * (back ? 2 : 6); }
    else { const F = foot(ph + (G === 'prowl' || G === 'lumber' ? SLOW[i] : off), D); fx = -F.x * R; fy = 8 + P.y - F.y * 10; } line(c, [[x, -10], [x + fx * w, 8 + (fy - 8) * w - (1 - w) * 8]], col, 13);
  }
}
function says(c, A, x, y, s, a, flip) { const w = SAYS[A], from = { crab: 2.42, bandit: 2.05, axolotl: 2.68, dino: 0.55 }[A] || 0.05, q = (a - from) / 1.1; if (!w || q <= 0 || q >= 1) return; c.save(); c.globalAlpha = Math.min(1, (1 - q) * 3); text(c, w, x + (flip ? 1 : -1) * s * 74, y - s * (({ crab: 128, bandit: 122, axolotl: 104, dino: 142 }[A] || 98) + q * 16), 9 + s * 11, '#a8466a', { font: DISPLAY, stroke: '#fff', sw: 3.5 }); c.restore(); }
// a fly has it rough: flat as a pancake, off to fly heaven, and then a brand new one drops in as if nothing happened
function splat(c, g, s, a, t) {
  const k = g.fur, d = dark(k, 0.35), gone = lim((a - 1.1) / 0.7);
  if (gone < 1) {
    c.save(); c.globalAlpha = 1 - gone; const z = a < 0.12 ? 0.6 + a / 0.12 * 0.55 : 1 + Math.max(0, 0.15 - (a - 0.12)) , w = Math.sin(a * 30) * 3 * lim(1 - a / 0.55) + Math.sin(a * 44) * 2.4 * lim(1 - Math.abs(a - 0.86) * 9); c.scale(z, z);
    for (const [x, y, r] of [[-58, -7, 9], [66, -4, 8], [-30, 5, 10], [40, 6, 11], [84, -14, 5], [-76, -16, 4]]) ell(c, x, y, r * 1.5, r * 0.8, '#b6d977'); ell(c, 4, -4, 62, 15, '#b6d977'); ell(c, -8, -8, 38, 6, '#d3ec9f');
    for (const q of [-1, 1]) for (let i = 0; i < 3; i++) line(c, [[4 + q * (14 + i * 9), -10], [4 + q * (30 + i * 13), -22 + i * 9], [4 + q * (42 + i * 11) + w, -28 + i * 13 + w]], d, 3.6);
    for (const q of [-1, 1]) ell(c, 24 + q * 6, -13 + q * 7, 42, 9, 'rgba(214,238,250,.85)', q * 0.22); ell(c, 24, -9, 30, 10, k); for (const x of [16, 28, 40]) line(c, [[x, -17], [x + 2, -1]], light(k, 0.28), 5); ell(c, -22, -11, 25, 13, dark(k, 0.12));
    for (const x of [-35, -11]) { ell(c, x, -15, 13, 11, '#8c1836'); ell(c, x, -16, 11, 9, '#dc3a45'); for (const q of [-1, 1]) line(c, [[x - 5, -16 - q * 5], [x + 5, -16 + q * 5]], '#fff', 3.2); } ell(c, -23, -1, 5, 3, '#7c2233'); ell(c, -21, 2, 4, 4, '#ff8a9a');
    if (a < 0.3) for (let i = 0; i < 9; i++) { const q = Math.PI * (1 + (i + 0.5) / 9), r = 50 + a * 120; line(c, [[Math.cos(q) * r, Math.sin(q) * r * 0.8 - 6], [Math.cos(q) * (r + 20), Math.sin(q) * (r + 20) * 0.8 - 6]], '#ffd23e', 5); }
    c.restore();
  }
  // off it goes, with a halo
  if (a > 0.6 && a < 2.1) { const q = (a - 0.6) / 1.5, h = 0.25 * ease(q / 0.35) + 0.75 * q * q; c.save(); c.globalAlpha = Math.min(1, q * 5) * lim((1 - q) * 2.4) * 0.6; c.translate(Math.sin(q * 7.5) * 11 * (0.4 + q), -14 - h * 68); c.rotate(Math.cos(q * 7.5) * 0.13); c.scale(0.62, 0.62); small(c, { ...g, fur: '#dfe8f5', wear: '' }, s, buzz(2, t)); c.beginPath(); c.ellipse(-30, -90 - Math.sin(q * 11) * 2.5, 20, 6, 0, 0, TAU); c.strokeStyle = '#ffd23e'; c.lineWidth = 5; c.stroke(); c.restore(); }
  // a new one: rushes in, stops to look, goes round once, and has always been here
  if (a > 1.9) { const b = a - 1.9, x = track(b, FROM), y = track(b, OVER); c.save(); c.globalAlpha = lim(b * 5); ell(c, 8 + x * 0.5, 0, 74 * (1 - x / 260), 7, 'rgba(67,18,31,.2)'); c.translate(x, y); c.rotate((track(b - 0.07, FROM) - x) * -0.006); small(c, g, s, buzz(a > 3.1 ? 2 : 1, t)); c.restore(); }
}
const FROM = [0, 210, 0.42, 62, 0.62, 70, 0.95, -34, 1.2, 16, 1.42, -4, 1.7, 0], OVER = [0, -78, 0.4, -22, 0.62, -34, 0.82, -2, 1.05, -46, 1.3, 9, 1.48, -5, 1.75, 0];
const buzz = (mood, t) => ({ mood, t, br: 0, act: null, up: 1, ph: 0, v: 0, P: pose('fly', { t }) });
function zzz(c, x, y, s, mood, t, flip) {
  if (!mood) for (let i = 0; i < 2; i++) { const q = (t * 0.45 + i * 0.5) % 1; c.globalAlpha = Math.sin(q * Math.PI) * 0.9; text(c, 'z', x + (flip ? 1 : -1) * s * (52 + q * 14 + sway(t * 0.8 + i * 9, 5) * 5 * q), y - s * (70 + q * 46), 11 + s * 12 * (0.5 + q), '#8478b8', { font: DISPLAY, stroke: '#fff', sw: 3 }); c.globalAlpha = 1; }
}
// before anyone has moved in: a cardboard box with a pair of eyes in it
export function stray(c, x, y, s, t) {
  const up = Math.max(0, Math.sin(t * 1.1)) * 15; c.save(); c.translate(x, y); c.scale(s, s); ell(c, 0, 0, 56, 7, 'rgba(67,18,31,.2)'); rr(c, -44, -48, 88, 20, 2, '#8a5a35');
  c.save(); c.beginPath(); c.rect(-60, -130, 120, 92); c.clip(); c.translate(0, -up); for (const q of [-1, 1]) { poly(c, [[q * 8, -52], [q * 30, -74], [q * 32, -40]], '#e8a04c'); poly(c, [[q * 14, -52], [q * 27, -66], [q * 28, -42]], '#f6a3ac'); } ell(c, 0, -34, 34, 28, '#e8a04c'); for (const q of [-12, 12]) if (t % 3.3 < 0.13) line(c, [[q - 5, -45], [q + 5, -45]], INK, 3); else { ell(c, q, -45, 5.4, 6.8, INK); ell(c, q + 2, -47.5, 2, 2.4, '#fff'); } c.restore();
  rr(c, -46, -40, 92, 40, 3, '#c98f58'); c.fillStyle = '#b67b46'; c.fillRect(-46, -40, 92, 6); poly(c, [[-46, -40], [-62, -26], [-58, -22], [-46, -30]], '#dba56c'); poly(c, [[46, -40], [62, -26], [58, -22], [46, -30]], '#dba56c'); heart(c, 0, -17, 10, '#e0405b'); c.restore();
}
const ROOM = g => (g.animal === 'mushroom' ? 5 + (['hat', 'beret', 'crown', 'cap'].includes(g.wear) ? 20 : 0) : { pond: 4, dino: 22, bandit: 4 }[g.animal] || 0); // a tall one, and one on a wide leaf
export const petPic = (g, z, mood = 1, w = z) => { const v = sprite(w, z, 3, c => petArt(c, g, w * ({ squirrel: 0.42, bandit: 0.45, dino: 0.46, axolotl: 0.49 }[g.animal] || 0.47), z * (g.animal === 'pond' ? 0.89 : 0.93), z / (136 + ROOM(g) + (g.animal === 'crab' ? 14 : 0) + (g.animal === 'squirrel' ? 10 : 0) + (['party', 'chef', 'gold'].includes(g.wear) ? (['squirrel', 'parrot', 'frog', 'pond', 'dino', 'bandit'].includes(g.animal) ? 28 : g.animal === 'mushroom' ? 42 : 14) : 0)), { mood, t: 1 })); v.className = 'wide'; return v; };
// only its shape, for one that has not moved in yet
export const petShade = (g, z, w = z) => { const v = petPic(g, z, 1, w), c = v.getContext('2d'); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#b9a7ae'; c.fillRect(0, 0, w, z); return v; };

// what it is up to during a shift. It sleeps, and up to twice a shift it wakes up with something shiny
const TRIP = 3.4; // off to fetch a coin and back again
export class Nap {
  constructor(shift) { this.shift = shift; this.g = pet(); this.lift = SMALL[this.g?.animal]?.tall || 0; this.left = shift.teach || shift.calm ? 0 : 2; this.next = 18 + Math.random() * 25; this.awake = 0; this.gold = 0; this.t = 0; this.trip = 0; this.act = null; this.paid = false; this.up = this.upWas = 0; this.on = false; this.turned = 9; this.home = 9; this.hang = 0; }
  // a family pet cannot be on the counter and in the line at the same time
  get here() { return !!this.g && !(this.g.from && this.shift.guests.some(q => q.g.id === this.g.from)); }
  // there is a coin to take: on the way back already, or waiting with it
  get has() { return this.gold > 0 || (this.trip > 0 && this.trip < 1.5 && !this.paid); }
  get dead() { return this.g?.animal === 'fly' && this.act != null; } // no hearts for that
  update(dt) {
    if (!this.g || !dt) return ''; const e = this.live(dt), on = this.mood > 0; if (on !== this.on) { this.on = on; this.upWas = this.up; this.turned = 0; } this.turned += dt; this.hang = lim(this.hang + (this.has ? dt : -dt) / 0.35); this.up = rise(on, this.upWas, this.turned); return e; }
  get mood() { return this.trip > 0 ? (this.paid ? 2 : 1) : this.awake > 0 ? 2 : this.gold > 0 ? 1 : 0; }
  live(dt) {
    this.t += dt; this.home += dt; this.awake = Math.max(0, this.awake - dt); if (this.act != null && (this.act += dt) > actTime(this.g)) this.act = null;
    if (this.trip > 0) {
      if (!this.here) { if (!this.paid) this.left++; this.trip = 0; this.paid = false; this.next = 25; return ''; } // its family just walked in: another time
      this.trip = Math.max(0, this.trip - dt); if (this.trip) return ''; this.home = 0; if (!this.paid) { this.gold = 9; return 'found'; } this.paid = false; this.next = 25; return this.tap().trick ? 'home' : '';
    } else if (this.gold > 0) { if (!this.here) return ''; this.gold = Math.max(0, this.gold - dt); if (!this.gold) this.next = 25; }
    else if (this.left && this.here && (this.next -= dt) <= 0 && this.act == null) /* the clock runs on while it shows off, or petting it all day would cost its coin */ { this.left--; this.trip = TRIP; this.next = 30 + Math.random() * 25; return 'off'; }
    return '';
  }
  // how far it is from its spot. far = how far the edge of the screen is, units = the same for its own size. Everybody has a way of getting there: in rushes, in hops, or slowly off and slowly to a stop
  where(far, units = far / 0.4) { if (!this.trip || STAYS.includes(this.g.animal)) return [0, 0]; /* looks in its own bowl, or under its own cap */ const a = TRIP - this.trip, back = a >= 1.8, w = travel(this.g.animal, back ? (a - 1.8) / 1.5 : (a - 0.35) / 1.1, units), q = back ? 1 - w.q : w.q, air = ['parrot', 'fly'].includes(this.g.animal); this.ph = w.ph; this.v = w.v; return [far * q, air ? -34 * Math.sin(q * Math.PI / 2) : 0]; }
  // null: nobody there. trick: it starts to show off. A fly with a coin in its arms is left in peace
  tap() {
    if (!this.here || (this.trip && !this.has && !this.paid)) return null; const coins = this.has ? 5 + S.lvl : 0; this.gold = 0; if (this.trip) { this.paid = true; return { coins, trick: false }; }
    this.awake = Math.max(this.awake, 2.4); const trick = this.act == null && !(coins && this.g.animal === 'fly'); if (trick) { this.act = 0; this.awake = actTime(this.g) + 0.6; } return { coins, trick };
  }
  draw(c, x, y, s, far = 160) {
    if (!this.here) return; const [dx, dy] = this.where(far, far / s), off = this.trip > 0, a = TRIP - this.trip, rest = off ? (a > 3.3 ? a - 3.3 : a < 0.35 ? (0.35 - a) * 1.4 : 0) : this.home + 0.1, crab = this.g.animal === 'crab', fish = STAYS.includes(this.g.animal), go = !fish && off && a > 0.35 && a < 3.3;
    petArt(c, this.g, x + dx, y, s, { high: -dy / s, mood: this.mood, up: this.up, t: this.t, act: this.act, joy: false, go, hang: ease(this.hang), idle: ease(lim(rest / 0.5)), /* what it does out of boredom fades out before it leaves, and in again once it is back */ ph: go ? this.ph : 0, v: go ? this.v : 0, dig: fish && off ? a - 0.2 : null, paid: this.paid, ready: !fish && off && a < 0.42 ? ease((a - 0.12) / 0.2) * (1 - ease((a - 0.35) / 0.07)) : 0, home: fish ? null : off ? (a > 3.3 ? a - 3.3 : null) : this.home < 1.4 ? this.home + 0.1 : null,
      flip: off && !crab && !fish ? (a < 0.35 ? 1 - 2 * ease((a - 0.2) / 0.13) : a < 1.75 ? -1 : 1) : false, gold: this.has });
  }
}
