// All the food, drawn live so it changes as it is made. Items fit a box from -50 to 50.
// p is the progress of one item: fill, baked (1 = golden, above 1 = burning), frost, tops, scoops, cuts, stack, offs, rolled.
import { TAU, clamp, lerp, mix, dark, light, ell, rr, poly, line, curve, star, heart, rnd, sprite } from './draw.js';
import { FLAVORS, TOPPINGS } from './recipes.js';
import { DRAWN } from './shops.js';

export const DONE = { fill: 1, baked: 1, frost: 1, tops: 9, scoops: 9, cuts: 9, stack: 9, offs: [], rolled: 1, stamped: 1, filled: 1, stick: 1, twist: 1 };
const col = k => (k ? (k[0] === '#' ? k : FLAVORS[k][1]) : '#f0cf94');
// raw dough is paler, golden is warm, burnt goes to charcoal
export function toast(c, b = 0) { return b <= 1 ? mix(light(c, 0.18), mix(c, '#c9792f', 0.28), b) : mix(mix(c, '#c9792f', 0.28), '#2b1a18', (b - 1) * 1.6); }

export const SPOTS = {
  cupcake: [[0, -45], [-19, -21], [20, -23]],
  drink: [[-12, -36], [13, -38]],
  pie: [[0, 0], [-21, -14], [21, -12], [0, 25]],
  sundae: [[0, -44], [-22, -14], [22, -14]],
  layer: [[-26, -36], [0, -40], [26, -36], [0, -29]],
  scoop: [[-21, -19], [21, -19], [-21, 20], [21, 20], [0, 0], [0, -26]],
  pipe: [[-24, -12], [24, -12], [0, 20]],
  cookie: [[-16, -14], [14, -18], [20, 10], [-2, 4], [-20, 14], [6, 24]],
  pastry: [[-14, -10], [14, -10], [0, 6]], bread: [[-18, -16], [8, -20], [20, -8], [-4, -6]], macaron: [[0, -24], [-16, -16], [16, -16]],
  cakepop: [[0, -34], [-17, -20], [17, -21], [1, -9]], pretzel: [[0, 37], [-33, 22], [33, 21], [-43, -2], [43, -3], [0, 4]], waffle: [[0, -3], [-20, -17], [21, -15], [-18, 17], [20, 18]],
  donut: [[-27, -10], [-12, -27], [14, -26], [28, -4], [20, 20], [-2, 29], [-23, 18]],
};

// pictures for stickers and scenery only, never an ingredient
const ORN = { lant: [0, '#e0362f', 'lant'], flake: [0, '#8fd0f2', 'snowf'] };
export function topping(c, key, x, y, s = 1, seed = 1) {
  const [, k, shape] = TOPPINGS[key] || ORN[key];
  c.save(); c.translate(x, y); c.scale(s, s);
  switch (shape) {
    default: DRAWN[shape]?.(c, k, seed); break; // brought by a shop in js/shops/
    case 'cherry':
      curve(c, 0, -4, 2, -15, 9, -19, '#5f8a3a', 2.2); ell(c, 11, -18, 5, 2.6, '#74a848', -0.4);
      ell(c, 0, 2, 9.5, 9, dark(k, 0.28)); ell(c, -0.5, 1, 8.8, 8.3, k); ell(c, -3.4, -2.2, 2.6, 1.8, '#ffb3bd', -0.6); break;
    case 'straw':
      c.beginPath(); c.moveTo(0, 11); c.bezierCurveTo(-13, 1, -10, -8, 0, -7); c.bezierCurveTo(10, -8, 13, 1, 0, 11); c.fillStyle = k; c.fill();
      for (const [a, b] of [[-4, -1], [3, -2], [0, 4], [5, 2], [-5, 4]]) ell(c, a, b, 0.8, 1.2, '#ffe08a');
      poly(c, [[-7, -7], [0, -11], [7, -7], [3, -4], [0, -6.5], [-3, -4]], '#5c9c45'); break;
    case 'ball':
      for (const [a, b, r] of [[-5, 3, 6], [6, 4, 5.6], [0, -4, 6]]) { ell(c, a, b, r, r, k); ell(c, a - 1.6, b - 2, 1.8, 1.3, light(k, 0.5)); star(c, a + 1, b, 2, dark(k, 0.4)); } break;
    case 'berry':
      for (let i = 0; i < 9; i++) { const a = [-5, 0, 5, -6, 0, 6, -3, 3, 0][i], b = [-5, -6, -5, 0, 0, 0, 5, 5, 8][i]; ell(c, a, b, 3.6, 3.6, i % 2 ? k : dark(k, 0.14)); ell(c, a - 1, b - 1.2, 1, 0.8, light(k, 0.55)); } break;
    case 'sprink': case 'sprink1':
      for (let i = 0; i < 7; i++) {
        const cs = shape === 'sprink' ? ['#ff5d86', '#ffd23e', '#5cc8d8', '#8fd05c', '#a883e6', '#ff9d35', '#ffffff'][i] : k;
        const a = rnd(seed + i) * TAU, q = 3 + rnd(seed + i * 3) * 8, x1 = Math.cos(a) * q, y1 = Math.sin(a) * q * 0.8, r = rnd(i + seed * 7) * TAU;
        line(c, [[x1 - Math.cos(r) * 2.2, y1 - Math.sin(r) * 2.2], [x1 + Math.cos(r) * 2.2, y1 + Math.sin(r) * 2.2]], cs, 2.6);
      } break;
    case 'chip': for (const [a, b] of [[-5, 2], [4, -3], [5, 5]]) { poly(c, [[a - 4, b + 3], [a, b - 4.5], [a + 4, b + 3]], k); ell(c, a, b + 2.6, 4, 1.8, k); } break;
    case 'nut': for (let i = 0; i < 5; i++) { const a = rnd(seed + i * 2) * 16 - 8, b = rnd(seed + i * 5) * 14 - 7; c.save(); c.translate(a, b); c.rotate(i); rr(c, -3, -2.2, 6, 4.4, 1.5, i % 2 ? k : light(k, 0.3)); c.restore(); } break;
    case 'pecan': ell(c, 0, 0, 6.5, 9.5, k, 0.5); curve(c, -3, -7, 1, 0, 3, 7, dark(k, 0.4), 1.6); curve(c, 1, -7, 5, -1, 5, 4, dark(k, 0.25), 1.1); break;
    case 'leaf': for (const r of [-0.6, 0.7]) { c.save(); c.rotate(r); ell(c, 0, -5, 4.6, 8.5, r < 0 ? k : dark(k, 0.15)); line(c, [[0, 2], [0, -11]], light(k, 0.4), 0.9); c.restore(); } break;
    case 'slice':
      ell(c, 0, 0, 10, 10, dark(k, 0.12)); ell(c, 0, 0, 8.6, 8.6, '#fffbe4');
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6; c.beginPath(); c.moveTo(Math.cos(a + 0.52) * 1.4, Math.sin(a + 0.52) * 1.4); c.arc(0, 0, 7.6, a + 0.1, a + 0.95); c.closePath(); c.fillStyle = k; c.fill(); } break;
    case 'star': star(c, 0, 1, 10, dark(k, 0.25)); star(c, 0, 0, 9, k); ell(c, -2, -2, 1.8, 1.3, '#fff6cf'); break;
    case 'heart': heart(c, 0, 1, 8, dark(k, 0.2)); heart(c, 0, 0, 7.4, k); ell(c, -3.4, -3.4, 2, 1.4, '#ffd3de'); break;
    case 'mallow': for (const [a, b, r] of [[-5, 2, -0.2], [6, -1, 0.3]]) { c.save(); c.translate(a, b); c.rotate(r); rr(c, -5.5, -5, 11, 10, 3.5, '#f3dfe3'); rr(c, -5.5, -5.6, 11, 8.6, 3.5, k); c.restore(); } break;
    case 'cookie': ell(c, 0, 0, 9, 9, dark(k, 0.2)); ell(c, 0, -0.6, 8.6, 8.4, k); for (let i = 0; i < 8; i++) ell(c, Math.cos(i * TAU / 8) * 6, Math.sin(i * TAU / 8) * 6 - 0.6, 1, 1, light(k, 0.3)); ell(c, 0, -0.6, 3.2, 3.2, '#f6eadf'); break;
    case 'flower': for (let i = 0; i < 5; i++) ell(c, Math.cos(i * TAU / 5 - 1.57) * 5.2, Math.sin(i * TAU / 5 - 1.57) * 5.2, 4.4, 4.4, i % 2 ? k : light(k, 0.2)); ell(c, 0, 0, 3.2, 3.2, '#ffd23e'); break;
    case 'flake': for (let i = 0; i < 8; i++) { const a = rnd(seed + i) * 20 - 10, b = rnd(seed + i * 4) * 15 - 8; curve(c, a - 3, b, a, b - 3, a + 3, b, '#e8dcc6', 2.8); curve(c, a - 3, b - 0.6, a, b - 3.6, a + 3, b - 0.6, k, 2); } break;
    case 'salt': for (let i = 0; i < 7; i++) { const a = rnd(seed + i * 1.7) * 18 - 9, b = rnd(seed + i * 3.1) * 14 - 7, q = 2.6 + rnd(seed + i) * 1.4; c.save(); c.translate(a, b); c.rotate(rnd(seed + i * 5) * 1.6); rr(c, -q / 2, -q / 2 + 0.9, q, q, 0.8, 'rgba(90,45,20,.45)'); rr(c, -q / 2, -q / 2, q, q, 0.8, i % 3 ? k : '#e9f1f6'); c.restore(); } break;
    case 'grate': for (let i = 0; i < 9; i++) { const a = rnd(seed + i) * 20 - 10, b = rnd(seed + i * 4) * 15 - 8, g = rnd(seed + i * 6) * 3; line(c, [[a, b + 0.8], [a + Math.cos(g) * 5, b + Math.sin(g) * 4 + 0.8]], dark(k, 0.3), 2.2); line(c, [[a, b], [a + Math.cos(g) * 5, b + Math.sin(g) * 4]], i % 2 ? k : light(k, 0.45), 1.8); } break;
    case 'cube': for (const [a, b] of [[-5, 2], [5, -2]]) { rr(c, a - 5, b - 4, 10, 9, 2, dark(k, 0.25)); rr(c, a - 5, b - 5, 10, 7.5, 2, k); rr(c, a - 3.6, b - 4, 4, 1.8, 0.9, light(k, 0.5)); } break;
    case 'cane':
      c.rotate(0.25); c.lineCap = 'round'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(3, 11); c.lineTo(3, -6); c.arc(-1.5, -6, 4.5, 0, Math.PI, true); c.strokeStyle = '#fff'; c.stroke();
      c.setLineDash([3.4, 4.6]); c.lineCap = 'butt'; c.strokeStyle = k; c.stroke(); c.setLineDash([]); break;
    case 'dust': for (let i = 0; i < 16; i++) { const a = rnd(seed + i * 1.3) * TAU, q = Math.sqrt(rnd(seed + i * 2.1)) * 12; ell(c, Math.cos(a) * q, Math.sin(a) * q * 0.8, 1.1 + rnd(i) * 0.9, 1.1 + rnd(i) * 0.9, k); } break;
    case 'carrot': poly(c, [[-5, -4], [5, -4], [0, 12]], k); ell(c, 0, -4, 5, 3, k); line(c, [[-2, 1], [2, 0]], dark(k, 0.2), 1); for (const a of [-3, 0, 3]) line(c, [[0, -6], [a, -13]], '#5c9c45', 2.2); break;
    case 'bacon': for (const [b, q] of [[-3, k], [4, light(k, 0.12)]]) { line(c, [[-9, b], [-4, b - 3], [0, b], [5, b + 3], [9, b]], q, 5); line(c, [[-9, b], [-4, b - 3], [0, b], [5, b + 3], [9, b]], '#f1b79b', 1.5); } break;
    case 'dollop': ell(c, 0, 5, 10, 5, '#eadfd0'); ell(c, 0, 3.4, 9.4, 5, k); ell(c, 0, -1, 6.6, 4.4, '#fffdf8'); poly(c, [[-4, -3], [1, -11], [4.4, -3]], k); break;
    case 'sock': poly(c, [[-5, -11], [4, -11], [4, 1], [10, 5], [8, 11], [-2, 10], [-6, 4]], k); rr(c, -6, -13, 11, 4.5, 2, '#fff'); line(c, [[-5, -5], [4, -5]], '#e0405b', 2); ell(c, 7, 7.6, 3, 2.6, '#6b7a8f'); for (const a of [-9, 9]) curve(c, a, -14, a + 3, -18, a, -22, 'rgba(120,150,60,.8)', 1.8); break;
    case 'fish': line(c, [[-9, 0], [7, 0]], k, 2.4); for (const a of [-5, -1, 3]) line(c, [[a, -5], [a, 5]], k, 2); ell(c, 9, 0, 4.6, 4.4, k); ell(c, 10, -1, 1.2, 1.2, '#43121f'); poly(c, [[-8, 0], [-14, -5], [-14, 5]], k); break;
    case 'worm': for (const [q, w] of [[dark(k, 0.25), 6.5], [k, 4.6]]) { c.beginPath(); c.moveTo(-10, 4); c.bezierCurveTo(-5, -11, 1, 13, 9, -4); c.strokeStyle = q; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); } ell(c, 9, -5, 1.1, 1.3, '#43121f'); break;
    case 'eye': ell(c, 0, 0.8, 9.4, 9.2, '#d9c7cc'); ell(c, 0, 0, 8.8, 8.6, k); ell(c, 1, 0, 4.8, 4.8, '#4b9b6a'); ell(c, 1, 0, 2.5, 2.5, '#22131a'); ell(c, -0.6, -1.6, 1.2, 1.2, '#fff'); curve(c, -8, 1, -6, 2, -4, 4, '#e0405b', 0.9); curve(c, -6, -5, -4, -4, -3, -3, '#e0405b', 0.9); break;
    case 'slime': ell(c, 0, 0, 11, 6, k); for (const [a, h] of [[-7, 9], [0, 14], [6, 7]]) { rr(c, a - 2.6, 0, 5.2, h, 2.6, k); } ell(c, -4, -2, 3.4, 1.6, light(k, 0.55)); ell(c, 5, -1, 1.5, 1.5, light(k, 0.55)); break;
    case 'shroom': rr(c, -3, -1, 6, 10, 2.5, '#e9dcc8'); c.beginPath(); c.arc(0, 0, 9, Math.PI, 0); c.closePath(); c.fillStyle = k; c.fill(); for (const [a, b] of [[-4, -4], [2, -6], [5, -2]]) ell(c, a, b, 1.5, 1.3, dark(k, 0.3)); break;
    case 'onion': for (const r of [9.5, 6.6, 3.6]) { ell(c, 0, 0, r, r * 0.92, '#fff'); c.strokeStyle = k; c.lineWidth = 1.8; c.stroke(); } break;
    case 'shell': c.beginPath(); c.moveTo(-3, 9); for (let i = 0; i <= 4; i++) { const g = Math.PI * (1.02 + i * 0.24), h = g + 0.24 * Math.PI / 2; c.quadraticCurveTo(Math.cos(h - 0.38) * 12.5, 4 + Math.sin(h - 0.38) * 12.5, Math.cos(g) * 10, 4 + Math.sin(g) * 10); } c.lineTo(3, 9); c.closePath(); c.fillStyle = dark(k, 0.14); c.fill(); c.save(); c.scale(0.86, 0.86); c.fillStyle = k; c.fill(); c.restore(); for (const q of [-6.5, -2.4, 2.4, 6.5]) line(c, [[q * 0.25, 7], [q, -3.4]], dark(k, 0.26), 1.2); rr(c, -4, 6, 8, 4, 2, dark(k, 0.2)); break;
    case 'sfish': star(c, 0, 1, 12, dark(k, 0.25), 5, 0.5); star(c, 0, 0, 11.4, k, 5, 0.5); ell(c, 0, 0, 5, 5, k); for (let i = 0; i < 5; i++) { const g = -Math.PI / 2 + i * TAU / 5; ell(c, Math.cos(g) * 6.4, Math.sin(g) * 6.4, 1.1, 1.1, light(k, 0.6)); ell(c, Math.cos(g) * 3, Math.sin(g) * 3, 1, 1, light(k, 0.6)); } break;
    case 'snowf': for (const [q, w] of [['#5aa9d6', 3.6], ['#f4fbff', 2]]) for (let i = 0; i < 6; i++) { const g = i * TAU / 6 + 0.26, u = Math.cos(g), v = Math.sin(g); line(c, [[0, 0], [u * 11, v * 11]], q, w); for (const d of [-0.7, 0.7]) line(c, [[u * 6.4, v * 6.4], [u * 6.4 + Math.cos(g + d) * 4, v * 6.4 + Math.sin(g + d) * 4]], q, w * 0.8); } break;
    case 'gman': for (const [d, q] of [[1, dark(k, 0.3)], [0, k]]) { line(c, [[-7.5, 0 + d], [7.5, 0 + d]], q, 4.6); line(c, [[0, 1 + d], [-4.4, 10 + d]], q, 5); line(c, [[0, 1 + d], [4.4, 10 + d]], q, 5); ell(c, 0, -7 + d, 5.6, 5.4, q); rr(c, -3.4, -4 + d, 6.8, 9, 3, q); } for (const [x1, y1, x2, y2] of [[-7.6, -2, -7.6, 2], [7.6, -2, 7.6, 2], [-6.4, 8.6, -2.6, 10.6], [6.4, 8.6, 2.6, 10.6]]) line(c, [[x1, y1], [x2, y2]], '#fff', 1.3); curve(c, -4.4, -9, 0, -13.4, 4.4, -9, '#fff', 1.3); for (const q of [0, 3.4]) ell(c, 0, q, 1, 1, '#ff5d86'); break;
    case 'stick': for (const [x1, r1] of [[-3.4, -0.35], [3.2, 0.3]]) { c.save(); c.translate(x1, 0); c.rotate(r1); rr(c, -3, -13, 6, 25, 2.6, dark(k, 0.2)); rr(c, -2.4, -13, 2.4, 25, 1.2, light(k, 0.18)); ell(c, 0, -12, 3, 1.6, dark(k, 0.45)); c.restore(); } break;
    case 'sball': for (const [x1, y1, r1] of [[-5, 3, 6.4], [5.4, 3.4, 5.8], [0, -4.4, 6.2]]) { ell(c, x1, y1 + 0.9, r1, r1, '#b9cfe2'); ell(c, x1, y1, r1, r1 * 0.96, k); ell(c, x1 + 1.8, y1 + 1.6, 1.4, 1, '#dce9f4'); } break;
    case 'flk': for (const [x1, y1, a, w, z] of [[-6, -3, 0.5, 11, 0], [4, -5, -0.6, 10, 1], [6, 4, 0.9, 11, 0], [-4, 6, -0.3, 12, 2], [0, 0, 0.1, 9, 2]]) { c.save(); c.translate(x1, y1); c.rotate(a + seed); const q = z ? light(k, z * 0.12) : k; poly(c, [[-w / 2, -1.4], [w / 2 - 2, -2.4], [w / 2, 1.4], [-w / 2 + 2, 2.6]], dark(k, 0.35)); poly(c, [[-w / 2, -2], [w / 2 - 2, -3], [w / 2, 0.4], [-w / 2 + 2, 1.6]], q); line(c, [[-w / 2 + 2, -1], [w / 2 - 3, -1.7]], light(k, 0.35), 0.9); c.restore(); } break;
    case 'curl': for (const [x1, y1, a] of [[-4, -4, 0.4], [4, 0, -0.5], [-2, 6, 0.1]]) { c.save(); c.translate(x1, y1); c.rotate(a + seed); rr(c, -8, -3, 16, 7, 3.4, dark(k, 0.16)); rr(c, -8, -3.6, 16, 6.6, 3.3, k); for (const q of [-4, 0, 4]) curve(c, q - 1, -3, q + 2, 0, q - 1, 2.6, dark(k, 0.13), 1); ell(c, 7, -0.4, 1.8, 2.8, dark(k, 0.2)); c.restore(); } break;
    case 'pbcup': poly(c, [[-11, -4], [11, -4], [8, 8], [-8, 8]], dark(k, 0.3)); for (let i = -4; i <= 4; i++) line(c, [[i * 2.3, -3], [i * 1.75, 7.6]], dark(k, 0.5), 1); ell(c, 0, -4, 11.4, 5.2, k); ell(c, 0, -4.4, 8.4, 3.4, light(k, 0.12)); ell(c, 0, -4.4, 4.4, 1.9, '#d99a52'); break;
    case 'gbear': { const q = [k, '#ffb52e', '#6fc04a', '#ff8a3c'][seed % 4], b = [[-4.6, -9.6, 2.9, 2.9], [4.6, -9.6, 2.9, 2.9], [0, -5.6, 6.2, 5.4], [0, 4, 6.8, 7], [-7.2, 1.4, 2.8, 3.8], [7.2, 1.4, 2.8, 3.8], [-5, 10, 3.6, 3.4], [5, 10, 3.6, 3.4]]; for (const [x1, y1, a, d] of b) ell(c, x1, y1 + 1, a, d, dark(q, 0.25)); for (const [x1, y1, a, d] of b) ell(c, x1, y1, a, d, q); ell(c, 0, 4.6, 3.8, 4.2, light(q, 0.22)); ell(c, -2.4, -8, 2, 1.1, light(q, 0.65), -0.4); ell(c, -3.4, 0.4, 1.3, 2, light(q, 0.6), 0.3); break; }
    case 'gworm': { const [q, r] = [[k, '#e8344e'], ['#6fc04a', '#ffd23e'], ['#4fb4ea', '#ff7fb5']][seed % 3], P = Array.from({ length: 13 }, (_, i) => [-12 + i * 2, Math.sin(i * 0.95) * 5.4]); line(c, P.map(p => [p[0], p[1] + 1.2]), dark(q, 0.3), 6.4); line(c, P.slice(0, 7), q, 6); line(c, P.slice(6), r, 6); for (let i = 1; i < 12; i++) line(c, [[P[i][0], P[i][1] - 2.2], [P[i][0], P[i][1] + 1.6]], 'rgba(255,255,255,.28)', 0.9); line(c, P.slice(1, 5).map(p => [p[0], p[1] - 1.6]), 'rgba(255,255,255,.65)', 1.2); break; }
    case 'gring': { const [q, r] = [[k, '#ffe15a'], ['#ff6f9c', '#ffd3e6'], ['#5fbf4a', '#e2f59a'], ['#4fb4ea', '#ff9ac0']][seed % 4]; for (const [y1, z, w] of [[1.2, dark(q, 0.25), 6.4], [0, q, 6]]) { c.beginPath(); c.arc(0, y1, 7.4, 0, TAU); c.strokeStyle = z; c.lineWidth = w; c.stroke(); } c.beginPath(); c.arc(0, 0, 7.4, 0.3, Math.PI + 0.3); c.strokeStyle = r; c.lineWidth = 6; c.stroke(); for (let i = 0; i < 16; i++) { const a = i * 2.4, d = 5.6 + rnd(i) * 3.8; ell(c, Math.cos(a) * d, Math.sin(a) * d, 0.7, 0.7, 'rgba(255,255,255,.9)'); } break; }
    case 'gdrop': { const q = [k, '#ff5d6c', '#ffb52e', '#6fc04a'][seed % 4]; for (const [y1, z] of [[1.4, dark(q, 0.28)], [0, q]]) { c.beginPath(); c.moveTo(-9, 8 + y1); c.bezierCurveTo(-9, -4, -6, -10 + y1, 0, -10 + y1); c.bezierCurveTo(6, -10 + y1, 9, -4, 9, 8 + y1); c.quadraticCurveTo(0, 11 + y1, -9, 8 + y1); c.fillStyle = z; c.fill(); } ell(c, -3.4, -4, 1.8, 3.4, light(q, 0.5), 0.3); for (let i = 0; i < 14; i++) ell(c, (rnd(i) - 0.5) * 13, rnd(i * 3) * 14 - 6, 0.7, 0.7, 'rgba(255,255,255,.85)'); break; }
    case 'jbean': [[-5, 3, 0.5, k], [5, 4, -0.5, '#6fc04a'], [0, -5, 0.1, '#ffc62e']].forEach(([x1, y1, a, q0], i) => { const q = [q0, '#4fb4ea', '#ff8a3c', '#a56fe0'][(seed + i) % 4]; c.save(); c.translate(x1, y1); c.rotate(a); ell(c, 0, 0.9, 6.6, 4.2, dark(q, 0.25)); ell(c, 0, 0, 6.4, 4, q); ell(c, -2, -1.6, 2.4, 0.9, light(q, 0.7), -0.2); c.restore(); }); break;
    case 'taffy': { const q = [k, '#8fdbe0', '#ffe08a', '#c6a3ec'][seed % 4]; c.rotate(-0.35); for (const s1 of [-1, 1]) poly(c, [[s1 * 7, 0], [s1 * 14, -5.4], [s1 * 12.4, 0], [s1 * 14, 5.4]], light(q, 0.5)); rr(c, -8.4, -5, 16.8, 11, 4, dark(q, 0.2)); rr(c, -8.4, -5.6, 16.8, 10.4, 4, q); for (const x1 of [-4.4, 0, 4.4]) line(c, [[x1 - 1.4, -4.4], [x1 + 1.4, 3.8]], '#fff', 1.8); break; }
    case 'drag': ell(c, 0, 1, 11, 10.4, dark(k, 0.25)); ell(c, 0, 0, 11, 10.2, k); for (let i = 0; i < 7; i++) { const a = i * TAU / 7; c.save(); c.rotate(a); poly(c, [[-2.4, -9], [0, -13], [2.4, -9]], '#8fcf5a'); c.restore(); } ell(c, 0, 0, 8.6, 8, '#fffafc'); for (let i = 0; i < 16; i++) { const a = i * 2.4, d = 1 + Math.sqrt(i) * 1.6; ell(c, Math.cos(a) * d, Math.sin(a) * d, 0.75, 0.95, '#3d2b33', a); } break;
    case 'mochi': [[-5, 3, k], [5.4, 3.4, '#d5ecc0'], [0, -4.6, '#fff6ea']].forEach(([x1, y1, q]) => { ell(c, x1, y1 + 1.2, 6.8, 5.4, dark(q, 0.18)); ell(c, x1, y1, 6.6, 5.2, q); ell(c, x1 - 1.8, y1 - 2, 2.6, 1.4, '#fff', -0.3); for (let i = 0; i < 4; i++) ell(c, x1 + (rnd(i) - 0.5) * 8, y1 + (rnd(i * 3) - 0.3) * 4, 0.6, 0.6, '#fff'); }); break;
    case 'snowsp': [[-6, -4, 5, k], [5, -6, 4, '#fff'], [0, 3, 5.4, '#fff'], [8, 4, 4.4, k], [-7, 7, 4, '#cfeafa']].forEach(([x1, y1, r1, q], n) => { for (const [d, w] of [[dark(q, 0.3), 2.2], [q, 1.4]]) for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + n * 0.4 + seed; line(c, [[x1 + Math.cos(a) * r1, y1 + Math.sin(a) * r1], [x1 - Math.cos(a) * r1, y1 - Math.sin(a) * r1]], d, w); } ell(c, x1, y1, 1.3, 1.3, q); }); break;
    case 'srock': [[-5, 3, 6.6, k], [6, 4, 5.4, '#a99cc4'], [1, -5, 5.8, '#5c5478']].forEach(([x1, y1, r1, q], n) => { const P = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU, d = r1 * (0.88 + 0.16 * Math.sin(i * 2.3 + n + seed)); return [x1 + Math.cos(a) * d, y1 + Math.sin(a) * d * 0.88]; }); poly(c, P.map(p => [p[0], p[1] + 1.2]), dark(q, 0.35)); poly(c, P, q); ell(c, x1 - r1 * 0.25, y1 - r1 * 0.35, r1 * 0.34, r1 * 0.18, light(q, 0.4), -0.4); ell(c, x1 + r1 * 0.3, y1 + r1 * 0.2, r1 * 0.2, r1 * 0.18, dark(q, 0.25)); for (let i = 0; i < 3; i++) ell(c, x1 + (rnd(i + n) - 0.5) * r1, y1 + (rnd(i * 3 + n) - 0.5) * r1, 0.7, 0.7, ['#ffd23e', '#8ff0e0', '#ff9ad4'][i]); }); break;
    case 'popc': for (let i = 0; i < 11; i++) { const q = [k, '#ff7fb5', '#ffd23e', '#a56fe0', '#8fdc5c'][(i + seed) % 5], x1 = (rnd(i + seed) - 0.5) * 22, y1 = (rnd(i * 3 + seed) - 0.5) * 18, r1 = 1.7 + rnd(i * 5) * 1.5; poly(c, [[x1 - r1, y1], [x1 - r1 * 0.2, y1 - r1 * 1.1], [x1 + r1, y1 - r1 * 0.2], [x1 + r1 * 0.3, y1 + r1]], dark(q, 0.1)); ell(c, x1 - r1 * 0.2, y1 - r1 * 0.2, r1 * 0.4, r1 * 0.4, light(q, 0.7)); } break;
    case 'crys': for (const [a, h1, q] of [[-0.75, 13, '#ff9ad4'], [0.75, 13, '#7cc9f2'], [-0.35, 16, k], [0.38, 15, light(k, 0.2)], [0, 18, light(k, 0.35)]]) { c.save(); c.translate(0, 8); c.rotate(a); poly(c, [[-3, 0], [-3, -h1 + 4], [0, -h1], [3, -h1 + 4], [3, 0]], dark(q, 0.15)); poly(c, [[-3, 0], [-3, -h1 + 4], [0, -h1], [0, 0]], light(q, 0.25)); c.restore(); } ell(c, 0, 8, 5, 2.4, dark(k, 0.2)); break;
    case 'boba': for (const [x1, y1] of [[-6, 4], [1, 6], [7, 2], [-3, -3], [4, -5]]) { ell(c, x1, y1, 4.4, 4.3, dark(k, 0.25)); ell(c, x1, y1 - 0.4, 4, 3.8, k); ell(c, x1 - 1.3, y1 - 1.7, 1.2, 0.9, '#c9a593'); } break;
    case 'fort': c.rotate(-0.12); c.beginPath(); c.moveTo(-12, 4); c.bezierCurveTo(-13, -11, 13, -11, 12, 4); c.bezierCurveTo(10, 11, 4, 9, 0, 2.5); c.bezierCurveTo(-4, 9, -10, 11, -12, 4); c.closePath(); c.fillStyle = k; c.fill(); c.strokeStyle = dark(k, 0.25); c.lineWidth = 1.2; c.stroke(); curve(c, 0, 2.5, 2, -2, 0, -6, dark(k, 0.25), 1.6); curve(c, -8, -2, -5, -6, -2, -6, light(k, 0.5), 2); rr(c, 5, 5, 11, 4, 0.6, '#fff'); line(c, [[7, 7], [14, 7]], '#e0405b', 0.9); break;
    case 'lant': line(c, [[0, -13], [0, -8]], '#8d4f2c', 1.4); ell(c, 0, 0, 10, 8.2, dark(k, 0.2)); ell(c, 0, -0.4, 9.4, 7.6, k); ell(c, 0, -0.4, 4.6, 7.6, light(k, 0.2)); rr(c, -4.6, -9, 9.2, 2.8, 1, '#ffd23e'); rr(c, -4.6, 6, 9.2, 2.8, 1, '#ffd23e'); for (const q of [-2, 0, 2]) line(c, [[q, 9], [q, 13.4]], '#ffb02e', 1.1); break;
    case 'planet': { const q = [k, '#9d7ae0', '#5fc4d6'][seed % 3]; ell(c, 0, 0, 8.2, 8.2, dark(q, 0.2)); ell(c, -0.5, -0.6, 7.4, 7.3, q); ell(c, -2.6, -3, 2.8, 1.8, light(q, 0.5), -0.5); c.save(); c.rotate(-0.38); c.beginPath(); c.ellipse(0, 0.6, 13, 3.6, 0, -0.25, Math.PI + 0.25); c.strokeStyle = '#ffe7a3'; c.lineWidth = 2.6; c.stroke(); c.restore(); break; }
    case 'rocket': c.rotate(0.3); poly(c, [[-4, 8], [0, 15], [4, 8]], '#ff9d35'); poly(c, [[-2, 8], [0, 11.6], [2, 8]], '#ffe15a'); poly(c, [[-5, 1], [-9.6, 9], [-4, 7]], '#e0405b'); poly(c, [[5, 1], [9.6, 9], [4, 7]], '#e0405b'); c.beginPath(); c.moveTo(0, -14); c.bezierCurveTo(8, -7, 7, 3, 4.4, 8.6); c.lineTo(-4.4, 8.6); c.bezierCurveTo(-7, 3, -8, -7, 0, -14); c.fillStyle = k; c.fill(); c.strokeStyle = '#c5bdd0'; c.lineWidth = 1; c.stroke(); poly(c, [[-4, -9.2], [0, -14], [4, -9.2]], '#e0405b'); ell(c, 0, -2.6, 3.1, 3.1, '#5b6f9c'); ell(c, 0, -2.6, 2.2, 2.2, '#9be8f2'); break;
    case 'coinc': for (const [x1, y1] of [[-4.4, 2.6], [4.6, -1.6]]) { ell(c, x1, y1 + 1.1, 7.4, 7.2, dark(k, 0.35)); ell(c, x1, y1, 7.4, 7.2, k); ell(c, x1, y1, 5.4, 5.2, light(k, 0.3)); star(c, x1, y1, 3.4, dark(k, 0.18)); } break;
    case 'zig': { const P = Array.from({ length: 8 }, (_, i) => [-14 + i * 4, (i % 2 ? 7 : -7) + (rnd(seed + i) - 0.5) * 3]), wig = (d, q, w) => { c.beginPath(); c.moveTo(P[0][0], P[0][1] + d); for (let i = 1; i < 7; i++) c.quadraticCurveTo(P[i][0], P[i][1] + d, (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2 + d); c.strokeStyle = q; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); }; c.rotate(((seed * 0.37) % 1 - 0.5) * 0.7); wig(1.1, dark(k, 0.3), 3.6); wig(0, k, 3); wig(-0.7, light(k, 0.45), 0.8); break; }
    case 'spearl': [[-7, 1, 3.4], [6, 3, 3.6], [0, -5, 3.2], [-1, 6, 2.6], [8, -5, 2.4], [-7, -6, 2.2]].forEach(([x1, y1, r1], i) => { const q = [k, '#ffdce9', '#dfeaf8'][i % 3]; ell(c, x1, y1 + 0.8, r1, r1, dark(q, 0.32)); ell(c, x1, y1, r1, r1 * 0.96, q); ell(c, x1 - r1 * 0.3, y1 - r1 * 0.35, r1 * 0.36, r1 * 0.28, '#fff'); }); break;
    case 'pat': c.rotate(-0.16 + (seed % 3) * 0.14); ell(c, 0, 6, 13, 5, light(k, 0.35)); rr(c, -9, -6.4, 18, 13.4, 2.6, dark(k, 0.24)); rr(c, -9, -8.4, 18, 12, 2.6, k); rr(c, -7, -7, 9, 2.4, 1.2, '#fffbe2'); break;
    case 'bana': for (const [x1, y1, r1] of [[-4.6, 2.8, 7], [4.8, -2, 7]]) { ell(c, x1, y1 + 1.2, r1, r1 * 0.94, '#d9ae4e'); ell(c, x1, y1, r1, r1 * 0.94, '#ffe9a0'); ell(c, x1, y1, r1 * 0.76, r1 * 0.7, '#fff8df'); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + seed; ell(c, x1 + Math.cos(a) * 1.9, y1 + Math.sin(a) * 1.8, 0.8, 1.3, '#a9824a', a + 1.57); } } break;
    case 'pumpkin': rr(c, -1.5, -10, 3, 5, 1, '#5c8a3a'); ell(c, -5, 1, 5, 7, dark(k, 0.12)); ell(c, 5, 1, 5, 7, dark(k, 0.12)); ell(c, 0, 1, 5, 7.5, k); break;
  }
  c.restore();
}
function tops(c, r, p, cat, s = 1) {
  if (p.put) { p.put.forEach((q, i) => topping(c, q.k, q.x, q.y, s * 0.92, i * 9 + 3)); return; }
  if (!r.t) return;
  SPOTS[cat].slice(0, p.tops || 0).forEach(([x, y], i) => topping(c, r.t, x, y, s, i * 9 + 3));
}
const shadow = (c, y = 44, w = 40) => ell(c, 0, y, w, 6, 'rgba(67,18,31,.16)');

// a ribbon of batter from above, landing at y with a soft ring where it meets the surface
function stream(c, p, k, x, y, ring = 10) {
  if (!p.pour) return; const { top, t } = p.pour, w = Math.sin(t * 20) * 0.7;
  if (ring) { const q = (t * 2.4) % 1; c.globalAlpha = 1 - q; c.beginPath(); c.ellipse(x, y, ring * (0.5 + q), ring * (0.5 + q) * 0.3, 0, 0, TAU); c.strokeStyle = light(k, 0.5); c.lineWidth = 1.6; c.stroke(); c.globalAlpha = 1; ell(c, x, y, 5.4, 2, light(k, 0.22)); }
  line(c, [[x, top], [x + w, y - 1]], dark(k, 0.1), 7); line(c, [[x, top], [x + w, y - 1]], k, 5.6); line(c, [[x - 1.3, top], [x - 1.3 + w, y - 3]], light(k, 0.42), 1.6);
}
const DRAW = {
  cupcake(c, r, p) {
    shadow(c, 46, 28);
    const cake = toast(col(r.a), p.baked);
    if (p.baked) { ell(c, 0, 4, 34, 17, dark(cake, 0.12)); ell(c, 0, 1, 33, 17, cake); ell(c, -10, -6, 10, 4, light(cake, 0.22), -0.3); }
    const w = light(col(r.b || r.a), 0.35);
    if (!p.baked) { ell(c, 0, 6, 31, 7.5, dark(w, 0.24)); if (p.fill) ell(c, 0, 6 + 6 * (1 - p.fill), 29 * (0.6 + 0.4 * p.fill), 6.2, dark(col(r.a), 0.06)); stream(c, p, col(r.a), 0, 14, 0); }
    poly(c, [[-31, 6], [31, 6], [23, 46], [-23, 46]], w); if (!p.baked) { c.beginPath(); c.moveTo(-31, 5.5); c.quadraticCurveTo(0, 16, 31, 5.5); c.lineTo(31, 9); c.quadraticCurveTo(0, 19, -31, 9); c.fillStyle = light(w, 0.3); }
    if (!p.baked && p.fill) { c.save(); poly(c, [[-31, 6], [31, 6], [23, 46], [-23, 46]]); c.clip(); c.fillStyle = col(r.a); const y = 46 - 40 * p.fill; c.fillRect(-40, y, 80, 60); ell(c, 0, y, 40, 3, light(col(r.a), 0.3)); c.restore(); }
    for (let i = 0; i < 7; i++) { const x = -27 + i * 9; line(c, [[x, 8], [x * 0.76, 45]], dark(w, 0.13), 1.6); }
    for (let i = 0; i < 9; i++) ell(c, -28 + i * 7, 6, 3.6, 2.6, i % 2 ? w : dark(w, 0.06));
    if (p.frost > 0) {
      const f = col(r.b), T = [[-3, 34, 11], [-14, 27, 10], [-25, 19, 9], [-34, 10, 7]];
      T.forEach(([y, w2, h], i) => {
        const k = clamp(p.frost * 4 - i); if (!k) return;
        ell(c, 0, y + 3, w2 * k, h * k, dark(f, 0.16)); ell(c, 0, y, w2 * k, h * k, f);
        curve(c, -w2 * 0.7 * k, y - 1, -w2 * 0.2 * k, y - h * 0.8, w2 * 0.35 * k, y - h * 0.55, light(f, 0.45), 3 * k);
      });
      if (p.frost >= 0.98) poly(c, [[-6, -37], [2, -48], [6, -37]], f);
    }
    tops(c, r, p, 'cupcake', 0.95);
  },
  cookie(c, r, p) {
    if (!p.baked) {
      rr(c, -46, -40, 92, 82, 10, '#8f98a6'); rr(c, -42, -37, 84, 74, 8, '#c9d0d9'); rr(c, -37, -33, 74, 66, 5, '#fbf3e3');
      SPOTS.scoop.slice(0, p.scoops === 9 ? 4 : p.scoops || 0).forEach(([x, y]) => { const k = col(r.a); ell(c, x, y + 3, 15, 13, dark(k, 0.18)); ell(c, x, y, 14.5, 13, k); ell(c, x - 4, y - 5, 5, 3, light(k, 0.45), -0.4); });
      return;
    }
    // more scoops, bigger cookie
    const z = !p.scoops || p.scoops === 9 ? 1 : cookieSize(p.scoops); if (z !== 1) c.scale(z, z);
    const k = toast(col(r.a), p.baked); shadow(c, 38, 40);
    c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = 42 + Math.sin(a * 9) * 0.5 + Math.sin(a * 3 + 1) * 1.1; c.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.94 + 4); } c.fillStyle = dark(k, 0.25); c.fill();
    c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = 41 + Math.sin(a * 9) * 0.5 + Math.sin(a * 3 + 1) * 1.1; c.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.94); } c.fillStyle = k; c.fill();
    ell(c, 0, -2, 33, 30, light(k, 0.1)); curve(c, -30, -10, -24, -30, -4, -33, light(k, 0.4), 3.4); if (p.spin) c.rotate(p.spin);
    for (let i = 0; i < 9; i++) ell(c, rnd(i + 2) * 56 - 28, rnd(i * 3 + 1) * 52 - 26, 1.6, 1.2, dark(k, 0.16));
    p.under?.(c);
    tops(c, r, p, 'cookie');
  },
  drink(c, r, p) {
    const k = col(r.a), mug = r.shape === 'mug';
    shadow(c, 46, 30);
    if (mug) {
      c.beginPath(); c.ellipse(34, 12, 13, 15, 0, 0, TAU); c.strokeStyle = '#d5304c'; c.lineWidth = 7; c.stroke();
      rr(c, -36, -22, 68, 68, 16, '#b72541'); rr(c, -36, -22, 64, 66, 16, '#e0405b'); heart(c, -3, 16, 11, '#ffe1e6'); rr(c, -30, -14, 6, 40, 3, '#f47d90');
      ell(c, -2, -22, 34, 10, '#ffeef0'); ell(c, -2, -21, 30, 8, '#8d1b32');
      if (p.fill) ell(c, -2, -21 + (1 - p.fill) * 5, 30 * (0.75 + 0.25 * p.fill), 8 * p.fill, k);
      if (p.pour) { c.save(); c.beginPath(); c.rect(-60, p.pour.top - 5, 120, -21 - p.pour.top + 5); c.ellipse(-2, -21, 30, 8, 0, 0, TAU); c.clip(); stream(c, p, k, -2, -20 + (1 - (p.fill || 0)) * 5, 9); c.restore(); }
    } else {
      const P = [[-30, -30], [30, -30], [21, 45], [-21, 45]];
      poly(c, P, 'rgba(226,244,250,.85)'); ell(c, 0, -30, 30, 6, 'rgba(255,255,255,.55)'); stream(c, p, k, 0, 42 - 68 * (p.fill || 0), 9);
      if (p.fill) { c.save(); poly(c, [[-27, -30], [27, -30], [18.5, 42], [-18.5, 42]]); c.clip(); const y = 42 - 68 * p.fill; c.fillStyle = k; c.fillRect(-40, y, 80, 90); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-40, y, 80, 9); for (let i = 0; i < 7; i++) ell(c, rnd(i) * 40 - 20, y + 14 + rnd(i * 5) * 46, 2, 2, 'rgba(255,255,255,.4)'); c.restore(); }
      line(c, [[-22, -22], [-16, 34]], 'rgba(255,255,255,.75)', 4);
      if (p.pour) { c.beginPath(); c.ellipse(0, -30, 30, 6, 0, 0, Math.PI); c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.stroke(); }
    }
    if (p.frost > 0) {
      const f = '#fffaf2', q = p.frost, ox = mug ? -2 : 0;
      if (!mug) line(c, [[14, -24], [24, -50]], '#e0405b', 5);
      for (const [x, y, w] of [[-13, -27, 14], [13, -27, 14], [0, -33, 17]]) { ell(c, x + ox, y + 2, w * q, 10 * q, '#eaddd0'); ell(c, x + ox, y, w * q, 10 * q, f); }
    }
    tops(c, r, p, 'drink', 0.95);
  },
  donut(c, r, p) {
    shadow(c, 40, 42);
    const d = toast('#f0c98c', p.baked);
    if (!p.stamped) { ell(c, 0, 3, 47, 41, dark('#f7e0b5', 0.12)); ell(c, 0, 0, 47, 41, '#f9e6c1'); for (let i = 0; i < 8; i++) ell(c, rnd(i) * 70 - 35, rnd(i * 4) * 56 - 28, 2, 1.4, '#fff'); return; }
    // a crooked cut shows: the hole sits to one side, and the edge is missing where the cutter hung over the dough
    const [ox, oy] = [0, 1].map(i => clamp(Number(p.hole?.[i]) || 0, -38, 38)), hx = ox * 0.5, hy = oy * 0.5; c.save(); if (ox || oy) { c.beginPath(); c.ellipse(-ox * 0.9, 2 - oy * 0.9, 49, 47, 0, 0, TAU); c.clip(); }
    const ring = (y, R, h, k) => { c.beginPath(); c.ellipse(0, y, R, R * 0.92, 0, 0, TAU); c.ellipse(hx, y - 1 + hy, h, h * 0.88, 0, 0, TAU, true); c.fillStyle = k; c.fill(); };
    ring(4, 43, 12, dark(d, 0.28)); ring(0, 43, 13, d);
    if (p.frost > 0) {
      const g = col(r.b); c.save(); c.globalAlpha = clamp(p.frost * 1.4);
      const wave = (R, dy, k) => { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, q = R + Math.sin(a * 6) * 2.4 + Math.sin(a * 4 + 2) * 1.5; c.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.92 + dy); } c.ellipse(hx, dy - 1 + hy, 14.5, 12.6, 0, 0, TAU, true); c.fillStyle = k; c.fill(); };
      wave(37, 1.6, dark(g, 0.2)); wave(37, -1, g); curve(c, -28, -10, -22, -28, -2, -30, light(g, 0.6), 4); ell(c, 9, -29, 2.6, 1.8, light(g, 0.6)); c.restore();
    }
    c.restore(); tops(c, r, p, 'donut', 0.85);
  },
  pie(c, r, p) {
    const ck = r.crust && FLAVORS[r.crust] ? r.crust : '', cr = ck ? toast(light(col(ck), 0.08), 0.75) : toast('#f3cf92', p.baked), k = p.baked > 1 ? toast(col(r.a), p.baked) : col(r.a);
    ell(c, 0, 6, 49, 45, 'rgba(67,18,31,.16)'); ell(c, 0, 3, 48, 44, '#b72541'); ell(c, 0, 1, 48, 44, '#e6667b');
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; ell(c, Math.cos(a) * 40.5, Math.sin(a) * 37, 6.6, 6.2, i % 2 ? cr : dark(cr, 0.1)); }
    if (ck) for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + rnd(i) * 0.1, q = 1 + rnd(i * 3) * 0.12; ell(c, Math.cos(a) * 39.5 * q, Math.sin(a) * 36 * q, 2.2, 2, ck === 'choc' ? '#fbeed3' : '#4c2717'); }
    ell(c, 0, 0, 38, 34.5, dark(cr, 0.16)); if (ck && !p.fill) for (let i = 0; i < 12; i++) ell(c, rnd(i + 4) * 50 - 25, rnd(i * 5) * 44 - 22, 2.4, 2.1, ck === 'choc' ? '#fbeed3' : '#4c2717');
    if (p.fill) { ell(c, 0, 0, 36 * Math.sqrt(p.fill), 32.5 * Math.sqrt(p.fill), dark(k, 0.12)); ell(c, 0, -1, 34 * Math.sqrt(p.fill), 30.5 * Math.sqrt(p.fill), k); for (let i = 0; i < 12; i++) { const a = rnd(i * 2) * TAU, q = Math.sqrt(rnd(i * 3 + 1)) * 28 * p.fill; ell(c, Math.cos(a) * q, Math.sin(a) * q * 0.9, 4.4, 4, light(k, 0.17)); } }
    stream(c, p, k, 0, 2, 13);
    if (p.cuts) {
      c.save(); ell(c, 0, 0, 37, 33.5); c.clip();
      const S = [[[-16, -40], [-16, 40]], [[16, -40], [16, 40]], [[-44, -14], [44, -14]], [[-44, 14], [44, 14]]];
      S.slice(0, p.cuts).forEach(s => { line(c, s.map(([x, y]) => [x + 1, y + 2.5]), dark(cr, 0.32), 9); line(c, s, cr, 9); line(c, s.map(([x, y]) => [x - 1.6, y - 1.6]), light(cr, 0.3), 2); });
      c.restore();
    }
    tops(c, r, p, 'pie', 0.95);
  },
  sundae(c, r, p) {
    shadow(c, 47, 24);
    const lay = p.lay || Array.from({ length: Math.min(3, p.stack || 0) }, (_, i) => ({ k: r.a, x: (p.offs?.[i] || 0) * 9 })), top = scoopAt(Math.max(0, lay.length - 1), lay.length), tx = top[0] + (lay.at(-1)?.x || 0);
    lay.forEach((q, i) => {
      const at = scoopAt(i, lay.length), k = col(q.k), x = at[0] + q.x, y = at[1];
      ell(c, x, y + 2, 20, 19, dark(k, 0.18)); ell(c, x, y, 19.5, 18.5, k); ell(c, x - 6, y - 8, 6, 3.6, light(k, 0.55), -0.5);
      for (let j = 0; j < 5; j++) ell(c, x + rnd(i * 7 + j) * 24 - 12, y + rnd(i * 5 + j * 3) * 22 - 9, 1.5, 1.2, dark(k, 0.25));
    });
    if (p.frost > 0) {
      const s = col(r.b), q = p.frost; c.save(); c.translate(tx, top[1] + 24);
      c.beginPath(); c.moveTo(-19 * q, -26); c.quadraticCurveTo(0, -52, 19 * q, -26); c.lineTo(17 * q, -16 + 6 * q); c.quadraticCurveTo(13 * q, -20, 9 * q, -18); c.lineTo(6 * q, -14 + 12 * q); c.quadraticCurveTo(1, -16, -4 * q, -17); c.lineTo(-10 * q, -16 + 5 * q); c.quadraticCurveTo(-14 * q, -20, -19 * q, -26); c.fillStyle = s; c.fill();
      curve(c, -10 * q, -32, -4 * q, -39, 4 * q, -39, light(s, 0.45), 2.6);
      c.restore(); if (q > 0.6 && lay.length > 1) for (const x of [-26, 26]) curve(c, x - 9, -14, x, -24, x + 8, -10, s, 5);
    }
    c.beginPath(); c.moveTo(-42, 4); c.quadraticCurveTo(-34, 32, -8, 34); c.lineTo(8, 34); c.quadraticCurveTo(34, 32, 42, 4); c.closePath(); c.fillStyle = 'rgba(214,236,246,.93)'; c.fill();
    ell(c, 0, 4, 42, 6, 'rgba(255,255,255,.75)'); curve(c, -32, 12, -26, 26, -12, 29, 'rgba(255,255,255,.9)', 4);
    rr(c, -4, 32, 8, 10, 2, '#c3dfeb'); ell(c, 0, 45, 20, 5, '#c3dfeb'); ell(c, 0, 43.5, 20, 4.4, '#e4f3f9');
    tops(c, r, p, 'sundae');
  },
  // a ball of cake. Raw it is batter in a round mold, baked it sits in the lower half of that mold until the stick goes in
  cakepop(c, r, p) {
    const X = 0, Y = -17, R = 30, b = p.baked || 0, k = b ? toast(col(r.a), b) : col(r.a);
    if (!b) {
      shadow(c, 46, 36); const m = '#ee8ba6', f = p.fill || 0; rr(c, -30, 30, 60, 16, 7, dark(m, 0.32)); rr(c, -30, 28, 60, 15, 7, dark(m, 0.12)); for (const q of [-1, 1]) { rr(c, q * 42 - 8, 0, 16, 13, 5, dark(m, 0.3)); rr(c, q * 42 - 8, -2, 16, 12, 5, m); ell(c, q * 44, 4, 2.4, 2.4, light(m, 0.6)); }
      ell(c, 0, 3.5, 40, 39, dark(m, 0.26)); ell(c, 0, 1, 40, 39, m); ell(c, 0, 1, 32, 31, '#8a3450'); poly(c, [[-13, -42], [13, -42], [10, -26], [-10, -26]], m); poly(c, [[-9, -42], [9, -42], [7, -24], [-7, -24]], '#8a3450'); ell(c, 0, -42, 13, 3.6, light(m, 0.3)); ell(c, 0, -42, 9, 2.3, '#8a3450');
      c.save(); c.beginPath(); c.ellipse(0, 1, 32, 31, 0, 0, TAU); c.rect(-7, -42, 14, 20); c.clip(); const y = 32 - 62 * f; stream(c, p, k, 0, Math.min(31, y + 1), f > 0.04 ? 9 : 0); if (f) { const w = Math.sqrt(Math.max(0, 1 - ((y - 1) / 31) ** 2)) * 32; c.fillStyle = k; c.fillRect(-40, y, 80, 80); ell(c, 0, y, Math.max(6, w), 4, light(k, 0.3)); for (let i = 0; i < 6; i++) ell(c, rnd(i + 3) * 44 - 22, y + 10 + rnd(i * 5) * 40, 1.8, 1.5, light(k, 0.35)); } c.restore();
      if (p.pour) stream(c, { pour: p.pour }, k, 0, -40, 0); curve(c, -34, -8, -31, -23, -19, -31, light(m, 0.6), 4); line(c, [[-39, 4], [-33, 4]], dark(m, 0.3), 2); line(c, [[33, 4], [39, 4]], dark(m, 0.3), 2); return;
    }
    const on = p.stick, x = clamp(Number(p.tilt) || 0, -22, 22);
    // p.hang: the bench is holding it upside down, so no stand and no bow yet
    if (on) {
      if (!p.hang) { ell(c, x, 47, 24, 5, 'rgba(67,18,31,.16)'); rr(c, x - 18, 35, 36, 12.5, 5, '#c98aa0'); rr(c, x - 18, 33, 36, 12, 5, '#f7c6d3'); rr(c, x - 14, 35, 17, 2.8, 1.4, '#fdeaf0'); ell(c, x, 34.6, 4.6, 1.5, '#b87189'); }
      rr(c, x - 3, 6, 6, p.hang ? 40 : 29, 3, '#cfc0c6'); rr(c, x - 3, 6, 4.3, p.hang ? 40 : 29, 2.1, '#fffdfb');
      if (!p.hang) { for (const q of [-1, 1]) { c.save(); c.translate(x, 26); c.scale(q, 1); poly(c, [[0, 0], [6, 9], [9.5, 6.6], [2, -1]], '#e2577a'); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(4, -8, 14, -8, 13, -0.5); c.bezierCurveTo(13, 6, 4, 5, 0, 0); c.fillStyle = '#ff7d9c'; c.fill(); ell(c, 8, -1.4, 2.8, 2, '#e2577a', -0.2); c.restore(); } ell(c, x, 25.6, 3.1, 3, '#ff9db5'); }
    }
    else { shadow(c, 38, 34); const m = '#ee8ba6'; rr(c, -24, 16, 48, 21, 7, dark(m, 0.3)); c.beginPath(); c.moveTo(-38, -7); c.bezierCurveTo(-38, 36, 38, 36, 38, -7); c.closePath(); c.fillStyle = dark(m, 0.12); c.fill(); ell(c, 0, -7, 38, 9, light(m, 0.25)); ell(c, 0, -7, 33, 7.5, '#8a3450'); }
    ell(c, X, Y + 1.6, R, R, dark(k, 0.26)); ell(c, X, Y, R, R * 0.985, k); ell(c, X - 3, Y - 4, R * 0.8, R * 0.76, light(k, 0.1)); for (let i = 0; i < 15; i++) { const a = rnd(i * 2 + 1) * TAU, q = Math.sqrt(rnd(i * 3 + 2)) * 26; ell(c, X + Math.cos(a) * q, Y + Math.sin(a) * q, 1.5, 1.2, dark(k, 0.17)); } curve(c, -21, -28, -16, -38, -4, -41, light(k, 0.45), 3.4);
    if (p.frost > 0) {
      // it was dipped head first, so the coating starts at the top. A last ring of cake stays bare around the stick, to show what is inside
      const f = clamp(p.frost), g = col(r.b), L = Y - R + 2 * R * f * 0.8, wave = d => { c.beginPath(); c.moveTo(-40, -60); c.lineTo(-40, L + d); for (let i = 0; i <= 40; i++) { const u = -36 + i * 1.8; c.lineTo(u, L + d + (1 - (u / 36) ** 2) * 6 * f + (Math.sin(u * 0.37) * 2.3 + Math.sin(u * 0.19 + 2) * 1.7) * f); } c.lineTo(40, -60); c.closePath(); };
      c.save(); c.beginPath(); c.arc(X, Y, R + 1.8, 0, TAU); c.clip(); wave(2.4); c.fillStyle = dark(g, 0.3); c.fill(); wave(0); c.clip(); ell(c, X, Y, 40, 40, dark(g, 0.15)); ell(c, X - 3, Y - 4, R * 0.98, R * 0.96, g); ell(c, X - 7, Y - 9, R * 0.62, R * 0.58, light(g, 0.12)); c.restore();
      if (f > 0.3) { curve(c, -21, -27, -17, -38, -5, -41, light(g, 0.72), 4.4); ell(c, 4, -41.4, 2.5, 1.9, light(g, 0.72)); } if (f > 0.75) curve(c, 23, -11, 21, -2, 14, 4, light(g, 0.3), 2.2);
    }
    if (!on) { const m = '#ee8ba6'; c.beginPath(); c.moveTo(-38, -7); c.bezierCurveTo(-38, 36, 38, 36, 38, -7); c.quadraticCurveTo(0, 12, -38, -7); c.closePath(); c.fillStyle = m; c.fill(); curve(c, -31, 1, -28, 14, -17, 20, light(m, 0.5), 3.4); }
    tops(c, r, p, 'cakepop', 0.92);
  },
  pretzel(c, r, p) {
    const n = TWIST.length - 1, b = p.baked || 0, raw = mix('#f6e3bd', col(r.a || 'plain'), 0.55), k = b ? toast(mix('#b0642a', col(r.a || 'plain'), 0.3), b) : raw, edge = dark(k, b ? 0.36 : 0.2);
    if (!b && !(p.twist >= 1)) {
      // on the board: a ball, then a rope, then the rope laid along the line
      const q = p.rolled || 0, tw = p.twist || 0; shadow(c, 40, 50); rr(c, -56, -46, 112, 94, 13, '#a96b3f'); rr(c, -56, -51, 112, 94, 13, '#d39a63'); for (let i = 0; i < 5; i++) line(c, [[-42, -32 + i * 15], [40, -34 + i * 15]], '#c48852', 2);
      for (let i = 0; i < 10; i++) ell(c, rnd(i) * 84 - 42, rnd(i * 4) * 62 - 36, 2, 1.4, '#f3dcb8'); if (!r.a) return;
      if (tw > 0) { rope(c, 0, Math.round(tw * n), 0, edge, k); return; } if (q >= 1) c.globalAlpha = 0.95;
      const w = lerp(23, 48, q) + Math.sin(q * 20) * 2, h = lerp(20, 6.5, q); rr(c, -w, -h + 3.5, w * 2, h * 2, h, edge); rr(c, -w, -h, w * 2, h * 2, h, k); rr(c, -w * 0.78, -h * 0.7, w * 1.1, h * 0.42, h * 0.2, light(k, 0.5)); c.globalAlpha = 1; return;
    }
    shadow(c, 45, 40); const cut = ST1, all = (w, d, q, hi) => { rope(c, cut, n - cut, w, d, q, hi); rope(c, 0, cut, w, d, q, hi); rope(c, n - cut, n, w, d, q, hi); };
    all(0, edge, k, light(k, b ? 0.42 : 0.5));
    if (b) { ell(c, 0, 36.4, 17, 3.6, light(k, 0.34)); ell(c, 0, 37.4, 14, 1.6, light(k, 0.56)); }
    if (p.frost > 0 && r.b) {
      // dipped from below, so the two loops on top stay bare
      const f = clamp(p.frost), g = col(r.b), L = 46 - 58 * f, wave = d => { c.beginPath(); c.moveTo(-60, 60); c.lineTo(-60, L + d); for (let i = 0; i <= 40; i++) { const u = -58 + i * 2.9; c.lineTo(u, L + d + (Math.sin(u * 0.24) * 2.6 + Math.sin(u * 0.11 + 2) * 2) * f); } c.lineTo(60, 60); c.closePath(); };
      c.save(); wave(-1.6); c.clip(); all(1.2, dark(g, 0.3), dark(g, 0.2)); c.restore(); c.save(); wave(0.8); c.clip(); all(1.6, dark(g, 0.28), g, light(g, 0.6)); c.restore();
    }
    tops(c, r, p, 'pretzel', 0.8);
  },
  waffle(c, r, p) {
    const b = p.baked || 0, k = b ? toast(mix(col(r.a), '#f0c070', 0.3), b) : col(r.a), all = f => { for (const [i, q] of POCKETS.entries()) f(q[0], q[1], i); };
    if (!b) {
      // the iron lies open, the batter runs out from the middle
      ell(c, 0, 6, 50, 45, 'rgba(67,18,31,.18)'); rr(c, -9, 34, 18, 17, 6, '#7a3f2a'); rr(c, -6, 36, 5, 12, 2.5, '#a9623f'); ell(c, 0, 3, 49, 44, '#2f3340'); ell(c, 0, 0, 49, 44, '#59606f'); ell(c, 0, 0.6, 44.5, 39.6, '#3d4351'); c.save(); c.beginPath(); c.ellipse(0, 0.6, 42.5, 37.8, 0, 0, TAU); c.clip(); all((x, y) => { rr(c, x - 5.4, y - 4.6, 10.8, 10, 2.6, '#2f3340'); rr(c, x - 5.4, y - 5.4, 10.8, 9.6, 2.6, '#6a7282'); }); c.restore();
      if (p.fill) { const f = Math.sqrt(p.fill), blob = (d, q) => { c.beginPath(); for (let i = 0; i <= 50; i++) { const a = i / 50 * TAU, n = 1 + (Math.sin(a * 5 + 1) * 0.035 + Math.sin(a * 3) * 0.04) * (2 - f); c.lineTo(Math.cos(a) * 43 * f * n, Math.sin(a) * 38.5 * f * n + d); } c.fillStyle = q; c.fill(); }; blob(1.8, dark(k, 0.22)); blob(0, k); c.save(); c.clip(); all((x, y) => rr(c, x - 5, y - 5, 10, 9, 3, light(k, 0.16))); c.restore(); }
      stream(c, p, k, 0, 1, 14); return;
    }
    // golden, with deep little pockets for the sauce
    ell(c, 0, 8, 47, 42, 'rgba(67,18,31,.17)'); const rim = (d, z, q) => { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, n = z + Math.sin(a * 11) * 0.5 + Math.sin(a * 4 + 1) * 0.7; c.lineTo(Math.cos(a) * n, Math.sin(a) * n * 0.93 + d); } c.closePath(); c.fillStyle = q; c.fill(); };
    rim(5, 46, dark(k, 0.36)); rim(0, 46, k); rim(0, 42.8, light(k, 0.13)); c.save(); c.beginPath(); c.ellipse(0, 0, 41, 38, 0, 0, TAU); c.clip(); all((x, y) => { rr(c, x - 5.7, y - 5.6, 11.4, 10.8, 2.8, dark(k, 0.34)); rr(c, x - 4.8, y - 2.6, 9.6, 7.4, 2.4, dark(k, 0.17)); }); c.restore(); curve(c, -38, -14, -33, -31, -15, -38, light(k, 0.5), 3);
    if (p.frost > 0) {
      const g = col(r.b), S = p.sq == null ? 2 ** Math.round(clamp(p.frost) * POCKETS.length) - 1 : p.sq | 0, has = i => S >> i & 1, gd = dark(g, 0.2), blob = (d, w, q) => { c.strokeStyle = c.fillStyle = q; c.lineWidth = w; c.lineCap = 'round'; all((x, y, i) => { if (!has(i)) return; ell(c, x, y + d, w * 0.55, w * 0.53, q); for (const j of NEXT[i]) if (has(j)) line(c, [[x, y + d], [POCKETS[j][0], POCKETS[j][1] + d]], q, w); }); };
      const pool = (d, z) => { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, n = z + Math.sin(a * 7 + 2) * 1.3 + Math.sin(a * 3) * 0.9; c.lineTo(Math.cos(a) * n, Math.sin(a) * n * 0.93 + d); } c.clip(); };
      c.save(); pool(1.6, 42); blob(1.8, 17, gd); c.restore(); c.save(); pool(0, 42); blob(0, 16.4, g); all((x, y, i) => { if (has(i)) { rr(c, x - 5, y - 4.8, 10, 9.4, 3, dark(g, 0.1)); if (i % 3 === 0) curve(c, x - 3, y - 1.6, x - 1.6, y - 3.4, x + 1.6, y - 3.2, light(g, 0.6), 1.8); } }); c.restore();
    }
    tops(c, r, p, 'waffle', 0.95);
  },
  pastry(c, r, p) {
    const k = toast('#f2c988', p.baked), f = col(r.a), z = r.b ? col(r.b) : '#fff', q = p.rolled || 0;
    if (q < 1) { shadow(c, 34, 44); const w = 24 + 23 * q, h = 26 + 6 * q; rr(c, -w, -h + 4, w * 2, h * 2, 16 - q * 8, dark('#f7e0b5', 0.13)); rr(c, -w, -h, w * 2, h * 2, 16 - q * 8, '#f9e6c1'); return; }
    if ((p.cuts || 0) < 2) {
      shadow(c, 38, 44); rr(c, -46, -30, 92, 66, 8, dark('#f7e0b5', 0.13)); rr(c, -46, -34, 92, 66, 8, '#f9e6c1');
      if (p.filled) { rr(c, -30, -18, 60, 34, 12, f); ell(c, -10, -8, 9, 4, light(f, 0.4), -0.2); }
      if (p.cuts === 1) { poly(c, [[-46, -34], [4, -34], [4, 32], [-46, 32]], '#f3d9a6'); line(c, [[4, -33], [4, 31]], dark('#f3d9a6', 0.2), 2); }
      return;
    }
    shadow(c, 36, 44);
    const drizz = pts => { if (!p.frost) return; const n = Math.max(2, Math.ceil(pts.length * p.frost)); line(c, pts.slice(0, n).map(([x, y]) => [x, y + 1.4]), dark(z, 0.2), 5); line(c, pts.slice(0, n), z, 4.4); };
    if (r.shape === 'croissant') {
      const seg = [[-39, 17, 10, 15, 0.8], [-27, -1, 14, 21, 0.45], [27, -1, 14, 21, -0.45], [39, 17, 10, 15, -0.8], [-10, -10, 15, 25, 0.12], [11, -10, 15, 25, -0.12]];
      seg.forEach(([x, y, a, b, t], i) => { ell(c, x, y + 3, a, b, dark(k, 0.3), t); ell(c, x, y, a, b, i % 2 ? k : light(k, 0.08), t); ell(c, x - 3, y - 7, a * 0.3, b * 0.45, light(k, 0.4), t); });
      drizz([[-34, 4], [-26, -14], [-18, 6], [-9, -24], [0, 6], [9, -24], [18, 6], [26, -14], [34, 4]]);
      if (r.a !== 'plain') { ell(c, -41, 26, 6, 4, f); ell(c, 41, 26, 6, 4, f); }
    } else if (r.shape === 'danish') {
      for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * TAU / 4 + 0.78); ell(c, 6, -24, 22, 21, dark(k, 0.26)); ell(c, 4, -25, 21, 20, i % 2 ? k : light(k, 0.1)); curve(c, -8, -36, 2, -43, 13, -38, light(k, 0.5), 3); c.restore(); }
      ell(c, 0, 0, 25, 24, dark(k, 0.2)); ell(c, 0, 0, 22, 21, dark(f, 0.12)); ell(c, 0, -1.5, 20, 18.5, f); ell(c, -7, -8, 6, 3.4, light(f, 0.55), -0.5);
      drizz([[-38, 8], [-26, -20], [-14, 24], [0, -28], [12, 26], [26, -20], [38, 8]]);
    } else if (r.shape === 'roll') {
      ell(c, 0, 5, 44, 40, dark(k, 0.3)); ell(c, 0, 0, 44, 40, k);
      const sp = (w, kk, d) => { c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU * 2.7, R = 3 + i / 90 * 34; c.lineTo(Math.cos(a) * R, Math.sin(a) * R * 0.9 + d); } c.strokeStyle = kk; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
      sp(6, dark(f, 0.2), 0); sp(2, light(k, 0.35), -4);
      drizz([[-34, -8], [-22, -26], [-22, 14], [-8, -34], [-6, 28], [8, -34], [10, 28], [22, -26], [24, 14], [34, -8]]);
    } else if (r.shape === 'eclair') {
      c.save(); c.rotate(-0.28); rr(c, -46, -10, 92, 34, 17, dark(k, 0.28)); rr(c, -46, -14, 92, 32, 16, k); rr(c, -44, 2, 88, 6, 3, f);
      if (p.frost) { const w = 84 * p.frost; rr(c, -42, -19, w, 21, 10, dark(z, 0.16)); rr(c, -42, -21, w, 20, 10, z); rr(c, -36, -18, w * 0.6, 4, 2, light(z, 0.5)); } c.restore();
    } else {
      poly(c, [[-46, 30], [0, -38], [46, 30]], dark(k, 0.3)); c.lineJoin = 'round'; poly(c, [[-43, 25], [0, -37], [43, 25]], k); c.strokeStyle = k; c.lineWidth = 9; c.stroke();
      for (let i = 0; i < 9; i++) line(c, [[-38 + i * 9.5, 28], [-38 + i * 9.5, 21]], dark(k, 0.24), 2.4);
      for (const x of [-10, 0, 10]) line(c, [[x - 2, 2], [x + 2, 13]], f, 4); drizz([[-28, 14], [-18, -8], [-10, 18], [0, -26], [10, 18], [18, -8], [28, 14]]);
    }
  },
  bread(c, r, p) {
    if (!r.a) { shadow(c, 38, 46); rr(c, -48, -26, 96, 60, 12, '#a96b3f'); rr(c, -48, -30, 96, 60, 12, '#d39a63'); for (let i = 0; i < 4; i++) line(c, [[-38, -16 + i * 12], [36, -18 + i * 12]], '#c48852', 2); return; }
    const fl = col(r.a), k = toast(mix('#e8b56c', fl, 0.42), p.baked), q = p.rolled || 0; shadow(c, 36, 44);
    if (q < 1) { const w = 32 + Math.sin(q * 18) * 8, h = 28 - Math.sin(q * 18) * 5; ell(c, 0, 6, w + 4, h, dark(k, 0.18)); ell(c, 0, 2, w + 3, h, k); ell(c, -10, -9, 11, 5, light(k, 0.4), -0.3); return; }
    const n = Math.min(3, p.cuts || 0), cut = (x, y, a, L) => { c.save(); c.translate(x, y); c.rotate(a); ell(c, 0, 0, L, 4, dark(k, 0.22)); ell(c, 0, 0.8, L * 0.9, 2.8, light(k, 0.5)); c.restore(); };
    if (r.shape === 'baguette') {
      c.save(); c.rotate(-0.5); rr(c, -54, -11, 108, 29, 15, dark(k, 0.3)); rr(c, -54, -15, 108, 29, 15, k); rr(c, -44, -12, 70, 5, 2.5, light(k, 0.32)); [-29, 0, 29].slice(0, n).forEach(x => cut(x, 0, -0.9, 13)); c.restore();
    } else if (r.shape === 'round') {
      ell(c, 0, 5, 44, 38, dark(k, 0.3)); ell(c, 0, 0, 44, 38, k); ell(c, -14, -17, 15, 7, light(k, 0.3), -0.4); [[0, 0, 0.6, 28], [0, 0, -0.75, 28], [0, 17, 0, 15]].slice(0, n).forEach(s => cut(...s));
    } else {
      rr(c, -46, -8, 92, 42, 11, dark(k, 0.3)); rr(c, -44, -8, 88, 38, 9, dark(k, 0.12)); c.beginPath(); c.moveTo(-47, 2); c.bezierCurveTo(-52, -36, -18, -36, 0, -36); c.bezierCurveTo(18, -36, 52, -36, 47, 2); c.closePath(); c.fillStyle = k; c.fill();
      curve(c, -34, -16, -24, -29, -4, -30, light(k, 0.38), 4); [-24, 0, 24].slice(0, n).forEach(x => cut(x, -14, -0.7, 12));
    }
    for (let i = 0; i < 9; i++) { const y = rnd(i * 5 + 2) * 22 - 16, x = rnd(i * 2 + 4) * 56 - 28; ell(c, r.shape === 'baguette' ? x : x, r.shape === 'baguette' ? -x * 0.5 + (i % 3 - 1) * 5 : y, 2.4, 2, r.a === 'plain' || r.a === 'sour' ? '#fff3d6' : p.baked > 1.2 ? dark(fl, 0.7) : dark(fl, 0.12)); }
  },
  macaron(c, r, p) {
    const k = col(r.a);
    if (!p.baked) {
      rr(c, -47, -38, 94, 78, 10, '#8f98a6'); rr(c, -43, -35, 86, 70, 8, '#fbf3e3');
      SPOTS.pipe.forEach(([x, y], i) => { c.setLineDash([4, 4]); ell(c, x, y, 15, 13); c.strokeStyle = '#d9b8a0'; c.lineWidth = 1.6; c.stroke(); c.setLineDash([]); if (i < (p.scoops || 0)) { ell(c, x, y + 2, 15, 13, dark(k, 0.16)); ell(c, x, y, 15, 13, k); ell(c, x - 4, y - 5, 5, 2.6, light(k, 0.6), -0.3); } }); return;
    }
    shadow(c, 38, 36);
    const shell = (x, y, up, k) => { ell(c, x, y + (up ? 9 : -9), 38, 6, dark(k, 0.14)); for (let i = 0; i < 13; i++) ell(c, x - 34 + i * 5.7, y + (up ? 9 : -9) + (i % 2), 4, 3.8, light(k, 0.18)); c.beginPath(); if (up) { c.moveTo(x - 38, y + 8); c.bezierCurveTo(x - 42, y - 22, x + 42, y - 22, x + 38, y + 8); } else { c.moveTo(x - 38, y - 8); c.bezierCurveTo(x - 40, y + 20, x + 40, y + 20, x + 38, y - 8); } c.closePath(); c.fillStyle = up ? k : dark(k, 0.08); c.fill(); if (up) curve(c, x - 27, y - 4, x - 18, y - 13, x + 2, y - 14, light(k, 0.55), 4); };
    const lay = p.lay || [{ k: r.a, x: 0, f: p.filled ? r.b : '' }, ...(p.stack ? [{ k: r.a, x: (p.offs?.[0] || 0) * 12 }] : [])], tint = q => (p.baked > 1 ? toast(col(q), p.baked) : col(q));
    lay.forEach((q, i) => {
      const y = i ? -8 - (i - 1) * 30 : 25; shell(q.x, y, i > 0, tint(q.k));
      if (q.f) { const g = col(q.f), fy = i ? y - 27 : 2; rr(c, q.x - 34, fy, 68, 15, 7, dark(g, 0.12)); rr(c, q.x - 34, fy - 1, 68, 12, 6, g); }
    });
    tops(c, r, p, 'macaron', 0.8);
  },
  layer(c, r, p) {
    const f = r.b ? col(r.b) : '#fff', q = p.frost || 0;
    ell(c, 0, 44, 48, 6, 'rgba(67,18,31,.16)'); ell(c, 0, 42, 47, 7, '#cfa8b2'); ell(c, 0, 39.5, 47, 7, '#fbe3e8');
    if (!p.baked) {
      const P = [[-38, 0], [38, 0], [36, 38], [-36, 38]]; ell(c, 0, 0, 38, 7.5, '#7f8896'); if (p.fill) ell(c, 0, 5 * (1 - p.fill), 36 * (0.7 + 0.3 * p.fill), 6, dark(col(r.a), 0.06)); stream(c, p, col(r.a), 0, 9, 0); poly(c, P, '#aab3c0');
      if (p.fill) { c.save(); poly(c, P); c.clip(); const y = 38 - 38 * p.fill; c.fillStyle = col(r.a); c.fillRect(-50, y, 100, 60); ell(c, 0, y, 40, 3, light(col(r.a), 0.35)); c.restore(); }
      line(c, [[-38, 0], [38, 0]], '#dfe5ec', 4); line(c, [[-30, 7], [-29, 31]], 'rgba(255,255,255,.6)', 4); return;
    }
    const lay = p.lay || Array.from({ length: 1 + Math.min(2, p.stack || 0) }, (_, i) => ({ k: r.a, x: i ? (p.offs?.[i - 1] || 0) * 9 : 0 })), n = lay.length, H = LAYER, top = 38 - n * H; if (!n) return;
    lay.forEach((g, i) => {
      const y = 38 - (i + 1) * H, x = g.x + (g.o || 0), kk = toast(col(g.k), p.baked);
      rr(c, x - 38, y, 76, H, 5, dark(kk, 0.14)); rr(c, x - 38, y, 76, H - 5, 5, kk); for (let j = 0; j < 6; j++) ell(c, x - 30 + j * 12, y + 8 + (j % 2) * 4, 1.8, 1.3, dark(kk, 0.18));
      if (i < n - 1 || g.f) rr(c, x - 39, y - 3, 78, 5.5, 2.7, g.f ? col(g.f) : r.b ? light(f, 0.1) : '#fff');
    });
    if (q > 0) {
      const tx = lay[n - 1].x; c.save(); c.beginPath(); c.rect(-90, top - 16, 40 + 140 * q, n * H + 24); c.clip();
      lay.forEach((g, i) => { const y = 38 - (i + 1) * H; rr(c, g.x - 42, y - 4, 84, H + 6, 7, dark(f, 0.12)); rr(c, g.x - 42, y - 4, 80, H + 5, 7, f); }); lay.forEach((g, i) => rr(c, g.x - 36, 38 - (i + 1) * H + 2, 5, H - 4, 2.5, light(f, 0.55)));
      const d = r.a ? mix(light(col(r.a), 0.1), f, 0.25) : light(f, 0.3), ds = r.a === 'van' ? light(f, 0.45) : d; c.save(); c.translate(tx, 0);
      c.beginPath(); c.moveTo(-43, top + 3); for (let i = 0; i < 7; i++) { const x = -43 + i * 12.3, L = top + 11 + rnd(i + 3) * 10; c.lineTo(x, L - 4); c.quadraticCurveTo(x + 6, L + 7, x + 12.3, L - 4); } c.lineTo(43, top + 3); c.quadraticCurveTo(0, top - 14, -43, top + 3); c.fillStyle = ds; c.fill(); ell(c, 0, top - 1, 42, 7.5, light(ds, 0.2)); c.restore();
      for (let i = 0; i < 9; i++) ell(c, lay[0].x - 38 + i * 9.5, 38, 5.4, 4.6, i % 2 ? light(f, 0.4) : light(f, 0.15)); c.restore();
    }
    tops(c, r, p, 'layer');
  },
};

// the line a pretzel is twisted along, from one end of the rope to the other: up through the middle, around, and back down through it
export const TWIST = (() => {
  const K = [[-25, 29], [-11, 18], [3, 8], [2, -4], [-10, -19], [-24, -31], [-39, -22], [-43, -4], [-35, 17], [-19, 32], [0, 37]], P = [...K, ...K.slice(0, -1).reverse().map(([x, y]) => [-x, y])], at = (i, u) => [0, 1].map(d => { const [a, b, e, f] = [-1, 0, 1, 2].map(j => P[clamp(i + j, 0, P.length - 1)][d]); return 0.5 * (2 * b + (e - a) * u + (2 * a - 5 * b + 4 * e - f) * u * u + (3 * b - a - 3 * e + f) * u ** 3); });
  const fine = P.slice(0, -1).flatMap((_, i) => Array.from({ length: 16 }, (_, j) => at(i, j / 16))).concat([P.at(-1)]), D = [0]; for (let i = 1; i < fine.length; i++) D.push(D[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  return Array.from({ length: 161 }, (_, i) => { const L = D.at(-1) * i / 160, j = Math.max(1, D.findIndex(v => v >= L - 1e-6)), u = (L - D[j - 1]) / (D[j] - D[j - 1]); return [0, 1].map(d => Math.round(lerp(fine[j - 1][d], fine[j][d], u) * 100) / 100); });
})();
const ST1 = 28; // how much of each end lies on top
export const onTwist = (u, v, r = 15) => TWIST.some(([x, y]) => Math.hypot(u - x, v - y) < r);
// a piece of that rope, thick in the middle and thin at the ends. d = the dark edge below it, hi = the shine
function rope(c, i0, i1, more, d, k, hi) {
  if (i1 <= i0) return; const n = TWIST.length - 1, w = i => 10 + 7 * Math.sin(Math.PI * i / n) ** 1.4 + more, run = (dy, z, q, dx = 0) => { for (let i = i0; i < i1; i += 6) { const e = Math.min(i1, i + 6); line(c, TWIST.slice(i, e + 1).map(([x, y]) => [x + dx, y + dy]), q, w((i + e) / 2) * z); } };
  run(2.6, 1, d); run(0, 1, k); if (hi) run(-2.4, 0.22, mix(k, hi, 0.55), -0.8);
}
// the pockets of a waffle, and for each the ones to its right and below. The sauce fills them one by one
export const POCKETS = Array.from({ length: 25 }, (_, i) => [(i % 5 - 2) * 15, (Math.floor(i / 5) - 2) * 14]);
const NEXT = POCKETS.map(([x, y]) => POCKETS.flatMap(([a, b], j) => ((Math.abs(a - x - 15) < 1 && Math.abs(b - y) < 1) || (Math.abs(b - y - 14) < 1 && Math.abs(a - x) < 1) ? [j] : [])));
// ---- towers. Sundaes, macarons and layer cakes can be any height; the picture shrinks to fit.
export const LAYER = 21, cookieSize = n => 0.62 + 0.095 * n;
export const scoopAt = (i, n) => n === 1 ? [0, -8] : i === 0 ? [-18, -4] : i === 1 ? [18, -4] : [0, -24 - (i - 2) * 20];
export function topY(cat, n) { return cat === 'layer' ? 38 - n * LAYER : cat === 'sundae' ? (n ? scoopAt(n - 1, n)[1] - 18 : 4) : cat === 'macaron' ? (n > 1 ? -26 - (n - 2) * 30 : 14) : cat === 'cakepop' ? -36 : -46; }
// { z, dy }: how far to shrink, and on the workbench how far to slide a giant tower down so its top stays in view
export function zoomOf(cat, p) {
  if (!p.lay) return { z: 1, dy: 0 }; const n = p.lay.length, h = 44 - topY(cat, n) + (cat === 'layer' ? 14 : 10), room = { layer: 100, sundae: 104, macaron: 88 }[cat] || 100, z = Math.min(1, room / h);
  return p.cam && z < 0.5 ? { z: 0.5, dy: h * 0.5 - room } : { z, dy: 0 };
}
// the finished look of an order: { cat, a, b, shape, n, lay, ts: [[topping, how many]], lat }
export function finished(o) {
  const tower = ['layer', 'sundae', 'macaron'].includes(o.cat), lay = tower ? Array.from({ length: o.n }, (_, i) => ({ k: o.lay?.[i] || o.a, x: 0, f: o.cat === 'macaron' && i < o.n - 1 ? o.b : '' })) : null, L = SPOTS[o.cat], put = [];
  const lift = o.cat === 'layer' ? topY('layer', o.n) + 25 : o.cat === 'sundae' ? topY('sundae', o.n) + 42 : o.cat === 'macaron' ? topY('macaron', o.n) + 26 : 0;
  const all = (o.ts || []).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => ({ k, i }))).sort((a, b) => a.i - b.i);
  all.forEach(({ k }, i) => { const [x, y] = L[i % L.length], lap = Math.floor(i / L.length); put.push({ k, x: x + (lap ? (rnd(i * 3) - 0.5) * 26 : 0), y: y + (o.cat !== 'sundae' || i === 0 ? lift : 0) + (lap ? (rnd(i * 7) - 0.5) * 14 : 0) }); });
  return [{ cat: o.cat, a: o.a, b: o.b, shape: o.shape }, { fill: 1, baked: 1, frost: o.b && o.cat !== 'macaron' ? 1 : 0, scoops: o.cat === 'cookie' ? o.n : 9, cuts: o.cat === 'pie' ? o.lat : 9, rolled: 1, stamped: 1, filled: 1, stick: 1, twist: 1, put, ...(lay ? { lay } : {}) }];
}
export function food(c, r, p, x, y, s = 1) {
  if (p === DONE && r.spec) [r, p] = finished(r.spec);
  c.save(); c.translate(x, y); c.scale(s, s); const { z, dy } = zoomOf(r.cat, p); if (z < 1) { c.translate(0, 44 + dy); c.scale(z, z); c.translate(0, -44); } DRAW[r.cat](c, r, p); c.restore();
}

const icons = new Map();
export function icon(r, size = 48) {
  const key = r.id + r.name + r.a + r.b + r.t + r.shape + size + (r.spec ? JSON.stringify(r.spec) : ''); if (icons.size > 420) icons.clear();
  if (!icons.has(key)) icons.set(key, sprite(size, size, Math.min(3, window.devicePixelRatio || 2), c => food(c, r, DONE, size / 2, size * 0.52, size / 112)));
  return icons.get(key);
}

export function jar(c, key, isTop, x, y, w, h) {
  const k = isTop ? TOPPINGS[key][1] : FLAVORS[key][1];
  ell(c, x, y + h / 2 - 1, w * 0.46, 5, 'rgba(67,18,31,.18)');
  if (isTop) {
    ell(c, x, y + h * 0.18, w * 0.48, h * 0.3, '#e9a9b6'); ell(c, x, y + h * 0.1, w * 0.48, h * 0.26, '#fff');  ell(c, x, y + h * 0.09, w * 0.41, h * 0.2, '#ffeaf0');
    topping(c, key, x - w * 0.18, y + h * 0.05, w / 56, 2); topping(c, key, x + w * 0.19, y + h * 0.05, w / 56, 8); topping(c, key, x, y - h * 0.08, w / 50, 5);
  } else {
    rr(c, x - w * 0.4, y - h * 0.3, w * 0.8, h * 0.78, 12, 'rgba(255,255,255,.95)'); rr(c, x - w * 0.34, y - h * 0.14, w * 0.68, h * 0.56, 9, dark(k, 0.1)); rr(c, x - w * 0.34, y - h * 0.14, w * 0.68, h * 0.48, 9, k);
    rr(c, x - w * 0.27, y - h * 0.07, 5, h * 0.34, 2.5, light(k, 0.6)); rr(c, x - w * 0.42, y - h * 0.44, w * 0.84, h * 0.18, 6, '#b72541'); rr(c, x - w * 0.42, y - h * 0.44, w * 0.84, h * 0.11, 5, '#e0405b');
  }
}
