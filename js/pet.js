// The shop pet: a cat, a dog, a bunny, or somebody from the family. It naps on the counter, wears outfits, and now and then finds a coin.
import { TAU, INK, dark, light, ell, rr, line, curve, poly, heart, star, coin, text, sprite, DISPLAY } from './draw.js';
import { S } from './store.js';
import { critterHead, eyesShut, mouthOf, faceOf, dress, seat, ears, hasEars, blush } from './art-people.js';
import { lim, soft as ease, sway, foot, track } from './motion.js';
import { pose, eyesOff, actTime, travel, gait, reach, down, steps, rise } from './moves.js';
import { CLOTH, RARE } from './people.js';

export const KINDS = { cat: 'Cat', dog: 'Dog', bunny: 'Bunny' };
export const kindName = k => KINDS[k] || RARE[k]?.[0] || 'Friend';
// what it says when it is petted
export const voice = g => ({ dog: 'bark', bunny: 'boing', turtle: 'tuck', mouse: 'squeak', squirrel: 'chitter', parrot: 'caw', worm: 'curl', fly: 'swat', crab: 'clack', fish: 'splash', duck: 'chirp', owl: 'chirp', penguin: 'chirp' }[g?.animal] || 'purr');
export { actTime }; // how long its trick takes. How it moves is all in moves.js
const lerp = (a, b, q) => a + (b - a) * q;
// folded into its shell so far that only the inside of it can be seen
const inside = P => P.tuck > 0.3;
const SAYS = { cat: 'purrr', dog: 'woof!', mouse: 'squeak!', parrot: 'caw!', crab: 'click click!' };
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
};
export const coat = kind => COATS[kind] || COATS.cat;
export const WEAR = { '': ['Nothing', 0], bow: ['Red bow', 60], flower: ['Daisy', 90], scarf: ['Cozy scarf', 140], party: ['Party hat', 180], cap: ['Cap', 220], beret: ['Beret', 260], glasses: ['Reading glasses', 320], hat: ['Sun hat', 400], cape: ['Hero cape', 600], headphones: ['Headphones', 800], chef: ["Chef's hat", 1200], crown: ['Royal crown', 3000] };
export const adoptable = () => S.learn >= 3 && S.lvl >= 3;
// the pet as something to draw. A family pet always looks the way it does in the personal touches
export function pet(q = S.pet) {
  if (!q.kind) return null; const f = q.from && (S.personal?.people || []).find(p => p.id === q.from && p.animal), kind = f ? f.animal : q.kind, fur = f ? f.fur : q.fur, wear = q.wear || '';
  return { id: 'pet', name: (f ? f.name : q.name) || kindName(kind), animal: kind, fur, cloth: CLOTH.c, hatC: CLOTH.c, wear, extra: ['scarf', 'cape', 'party', ''].includes(wear) ? [] : [wear], from: f ? f.id : '' };
}

const heads = new Map();
// part: 'head' without the hat, 'hat' without the head, or both in one picture
function head(g, z, part = '') {
  const key = `${g.animal},${g.fur},${part === 'head' ? '' : g.wear},${Math.round(z * 40)},${part}`; if (!heads.has(key)) { if (heads.size > 24) heads.clear(); heads.set(key, sprite(124, 158, Math.max(0.6, z * Math.min(3, window.devicePixelRatio || 2) * 1.15), c => { c.translate(12, 58); if (SMALL[g.animal]) { if (part !== 'hat') SMALL[g.animal].head(c, g.fur); if (part !== 'head') dress(c, { ...g, skull: SMALL[g.animal].skull, specs: SMALL[g.animal].specs, lift: SMALL[g.animal].lift }); } else if (part === 'hat') dress(c, g); else critterHead(c, part ? { ...g, extra: [], noears: true } : g); if (g.wear === 'party' && part !== 'head') seat(c, { ...g, skull: SMALL[g.animal]?.skull, lift: SMALL[g.animal]?.lift }, 'party', () => { poly(c, [[34, 26], [66, 26], [50, -20]], '#5fb7e0'); for (const [x, y] of [[43, 18], [56, 14], [49, 2], [51, 22]]) ell(c, x, y, 2.8, 2.8, '#ffd23e'); ell(c, 50, -18, 6, 6, '#ff6f91'); }); })); } return heads.get(key);
}
const scarf = c => { ell(c, 0, 30, 29, 10, '#4faa84'); rr(c, 8, 30, 15, 27, 5, '#4faa84'); rr(c, 8, 40, 15, 5, 0, '#fff'); };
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
  fish: { at: [-1, -55, 2, -42, 0.7], cape: [44, 100, 1], behind: true, tall: 20, skull: [50, 56, 38, 34], specs: [17, 51, 14], mouth: 4, bite: [50, 97, 25], scarf: () => {},
    pose: (P, { dig, up, br }) => { const go = dig == null ? 0 : track(dig, [0.1, 0, 0.75, 1, 1.75, 1, 2.5, 0]), nose = dig > 0.75 && dig < 1.75 ? Math.sin(dig * 26) * 0.06 : 0; return { dx: P.fx + P.hx * 0.5 + go * 15, dy: P.fy + P.hy * 0.6 - br * 0.8 * lim(up) + go * 7, turn: P.hr * 1.3 - go * 0.4 + nose + P.roll * TAU }; },
    under2: (c, k, { P, t, mood, act, dig, cape }) => {
      const quick = act != null || dig != null ? 11 : mood ? 5 : 1.6, w = Math.sin(t * quick) * (mood ? 0.2 : 0.08) + P.tail * 0.012, d = dark(k, 0.13), fin = light(k, 0.22);
      c.save(); c.translate(78, 54); c.rotate(-0.22 + w); c.scale(1 - Math.abs(w) * 0.5, 1); for (const [q, z] of [[d, 1], [fin, 0.72]]) { c.save(); c.scale(z, z); c.beginPath(); c.moveTo(-10, 0); c.bezierCurveTo(8, -10, 18, -36, 40, -34); c.bezierCurveTo(52, -30, 46, -10, 36, 0); c.bezierCurveTo(48, 12, 50, 30, 36, 33); c.bezierCurveTo(16, 34, 8, 10, -10, 0); c.closePath(); c.fillStyle = q; c.fill(); c.restore(); } c.restore();
      c.beginPath(); c.moveTo(28, 30); c.bezierCurveTo(32 + w * 14, 8, 54 + w * 18, 6, 66 + w * 20, 12); c.bezierCurveTo(64, 20, 70, 24, 76, 34); c.closePath(); c.fillStyle = d; c.fill(); cape?.();
      for (const q of [-1, 1]) { c.save(); c.translate(50 + q * 32, 68); c.scale(q, 1); c.rotate(0.5 + w * 1.6 * q); ell(c, 11, 0, 14, 8.5, d); ell(c, 12, 0, 9, 5, fin); c.restore(); }
    },
    head: (c, k) => { ell(c, 50, 56, 38, 34, k); c.save(); c.beginPath(); c.ellipse(50, 56, 38, 34, 0, 0, TAU); c.clip(); ell(c, 50, 88, 33, 22, light(k, 0.5)); for (const [x, y] of [[40, 28], [50, 32], [60, 28]]) { c.beginPath(); c.arc(x, y, 5, 0.3, Math.PI - 0.3); c.strokeStyle = dark(k, 0.14); c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke(); } ell(c, 34, 34, 9, 4.5, light(k, 0.45), -0.6); c.restore(); cheeks(c); },
    eyes: (c, k, mood, blink, { P }) => { const u = P.lx * 2.6, w = P.ly * 1.8; for (const q of [-1, 1]) { const x = 50 + q * 17; if (!mood || blink) curve(c, x - 8, 51, x, 59, x + 8, 51, '#3a1822', 3.6); else { ell(c, x, 51, 13, 14, dark(k, 0.2)); ell(c, x, 51, 11.8, 12.8, '#fff'); ell(c, x + u, 52 + w, 8.8, 10, '#33202a'); ell(c, x + u - 2.8, 47.5 + w, 3.6, 4, '#fff'); ell(c, x + u + 3, 56 + w, 1.8, 2, '#fff'); } } },
    glass: c => { c.beginPath(); c.moveTo(-36, -102); c.bezierCurveTo(-40, -94, -60, -86, -60, -50); c.bezierCurveTo(-60, -20, -42, 0, -26, 0); c.lineTo(38, 0); c.bezierCurveTo(54, 0, 72, -20, 72, -50); c.bezierCurveTo(72, -86, 52, -94, 48, -102); c.closePath(); },
    // the water: how high it stands at x. It rocks when he moves, and more when he jumps
    wave: (o, x) => -84 + Math.sin(o.t * 1.7 + x * 0.05) * 1.3 + (o.act > 0.5 ? Math.sin((o.act - 0.5) * 17 - x * 0.09) * 7 * Math.exp(-(o.act - 0.5) * 2.4) : 0),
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
      for (const at of [0.5, 1.12]) { const a = act - at; if (act != null && a > 0 && a < 0.65) for (let i = 0; i < 8; i++) { const q = (i - 3.5) / 3.5; ell(c, -2 + q * (14 + a * 78), -92 - (62 - Math.abs(q) * 26) * 4 * a / 0.65 * (1 - a / 0.65) * 0.8 + a * 26, 4 * (1 - a), 5.4 * (1 - a), '#8fd3ee'); } }
    } },
};
function small(c, g, s, o) {
  const { mood, t, br, P, up } = o, q = SMALL[g.animal], [ax, ay, bx, by, z] = q.at, U = q.snap ? (up < 0.5 ? 0 : 1) : up; if (q.hover) c.translate(P.fx, lerp(-16, -42, o.hang ?? (o.gold ? 1 : 0)) * Math.min(1, up) + P.fy);
  const cloak = g.wear === 'cape' && (() => { const [x, y, k] = q.cape, on = q.back?.(o) || [0, 0]; c.save(); c.translate(q.back ? on[0] : x, q.back ? on[1] : y); c.scale(k, k); cape(c, br); c.restore(); }), p = q.pose?.(P, o) || { dx: P.hx, dy: P.hy, turn: P.hr };
  const top = () => {
    c.save(); if (q.under && up < 0.5) { c.beginPath(); c.rect(-300, -500, 600, 501); c.clip(); } c.translate(lerp(bx, ax, U) + p.dx, lerp(by, ay, U) + p.dy); c.rotate(p.turn - 0.07 * (1 - U)); c.scale(z * (p.z ?? 1), z * (p.z ?? 1)); if (g.wear === 'scarf' && (up >= 0.5 || !q.front) && !q.scarf) scarf(c); c.translate(-50, -56); const pic = part => c.drawImage(head(g, s, part), -12, -58, 124, 158), blink = P.shut > 0.4 || (o.act == null && eyesOff(g.animal, t));
    q.under2?.(c, g.fur, { ...o, cape: cloak || null }); pic(q.eyes ? 'head' : ''); if (q.eyes) { q.eyes(c, g.fur, mood, blink, o); if (g.wear && !(q.shell && g.wear === 'glasses' && inside(P))) { const h = g.wear !== 'glasses' && q.rise?.(P) || 0; c.translate(0, -h); pic('hat'); c.translate(0, h); } if (g.wear === 'scarf') q.scarf?.(c); } else if (q.blank) { /* nothing to see */ } else if (mood) { c.save(); c.translate(P.lx * 2.4, P.ly * 1.8); faceOf(c, g, blink && mood > 1 ? 1 : mood, blink); c.restore(); } else eyesShut(c, g);
    q.live?.(c, g.fur, o); const give = o.gold && !q.hold && !q.hover; if (give) treat(c, ...(q.bite || [50, 90, 23]), t); c.translate(0, q.mouth || 0); if (!q.blank && !(q.shell && (mood || inside(P)))) mouthOf(c, g, give ? 1 : mood || 1); c.restore();
  };
  q.pre?.(c, g.fur, o); if (q.under) top(); q.body(c, g.fur, { ...o, cape: (q.behind && cloak) || null }); if (cloak && !q.behind) cloak(); if (!q.under) top(); if (o.gold) q.hold?.(c, o); q.over?.(c, g.fur, o, g.wear);
  if (up < 0.5 && q.front) { q.front(c, g.fur, { t, br }); if (g.wear === 'scarf') { c.save(); curve(c, -47, -13, -22, 1, 6, -13, '#4faa84', 10); c.translate(-6, -9); c.rotate(-0.5); rr(c, 0, 0, 11, 15, 4, '#4faa84'); rr(c, 0, 8, 11, 3.5, 0, '#fff'); c.restore(); } }
}
// x, y = the middle of where it lies. s = 1 makes the head about 100 wide. mood: 0 asleep, 1 awake, 2 delighted
// act = seconds since it was petted, go = it is on the move, gold = it has a coin to give, high = how far up it flies
// up = how much it has got up (0 lies, 1 is up), ph and v = how many steps it has walked and how fast it goes, ready and home: see pose() in moves.js. flip = true, or -1 to 1 while it turns around (1 looks left)
export function petArt(c, g, x, y, s, { mood = 0, t = 0, flip = false, act = null, go = false, gold = false, high = 0, step = 1, up = mood ? 1 : 0, joy = mood === 2 && act == null && !go, ph = go ? steps(g.animal, t) : 0, v = go ? 1 : 0, ready = 0, home = null, idle = 1, hang, dig = null } = {}) {
  const A = g.animal, k = g.fur, d = dark(k, 0.16), pale = light(k, 0.55), bird = ['duck', 'owl', 'penguin', 'frog'].includes(A), side = typeof flip === 'number' ? (Math.abs(flip) < 0.14 ? (flip < 0 ? -0.14 : 0.14) : flip) : flip ? -1 : 1; v *= step; flip = side < 0; if (v < 0.03) v = 0;
  c.save(); c.translate(x, y); c.scale(side * s, s); if (A === 'fly' && act != null) { splat(c, g, s, act, t); c.restore(); return; }
  const P = pose(A, { t, act, up, joy, ph: v || go ? ph : null, v, ready, home, idle }), br = P.br * lerp(3, 1.3, lim(up)), o = { mood, t, br, act, go, gold, P, up, ph, v, hang, dig }, lift = P.y + high; let sq = P.sq, sx = 1 / sq; if (SMALL[A]?.snap && up > 0 && up < 1) { const q = Math.min(1, up * (1 - up) * 5) ** 2; if (up < 0.5) { sq *= 1 + 0.1 * q; sx *= 1 + 0.1 * q; } else { sq *= 1 - 0.42 * q; sx *= 1 - 0.08 * q; } } // it curls and uncurls in one go: sitting it ducks until it is as low as the curled up one, and there they change places
  ell(c, 8 + P.x, 0, 74 - Math.min(24, lift * 0.4), 7, 'rgba(67,18,31,.2)'); c.translate(P.x, -lift - (v ? 0 : Math.max(0, (P.rot > 0 ? 58 : -26) * P.rot - lift))); /* what tips over stands on its edge, it does not sink in */ c.transform(1, 0, -P.lean, 1, 0, 0); c.rotate(P.rot); c.scale(sx, sq);
  if (SMALL[A]) { small(c, g, s, o); c.restore(); if (act != null) says(c, A, x, y, s, act, flip); return zzz(c, x, y, s, mood, t, flip); }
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
function says(c, A, x, y, s, a, flip) { const w = SAYS[A], from = A === 'crab' ? 2.42 : 0.05, q = (a - from) / 1.1; if (!w || q <= 0 || q >= 1) return; c.save(); c.globalAlpha = Math.min(1, (1 - q) * 3); text(c, w, x + (flip ? 1 : -1) * s * 74, y - s * ((A === 'crab' ? 128 : 98) + q * 16), 9 + s * 11, '#a8466a', { font: DISPLAY, stroke: '#fff', sw: 3.5 }); c.restore(); }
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
export const petPic = (g, z, mood = 1, w = z) => { const v = sprite(w, z, 3, c => petArt(c, g, w * (g.animal === 'squirrel' ? 0.42 : 0.47), z * 0.93, z / (136 + (g.animal === 'crab' ? 14 : 0) + (g.animal === 'squirrel' ? 10 : 0) + (['party', 'chef', 'gold'].includes(g.wear) ? (['squirrel', 'parrot', 'frog'].includes(g.animal) ? 28 : 14) : 0)), { mood, t: 1 })); v.className = 'wide'; return v; };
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
    else if (this.left && this.here && this.act == null && (this.next -= dt) <= 0) { this.left--; this.trip = TRIP; this.next = 30 + Math.random() * 25; return 'off'; }
    return '';
  }
  // how far it is from its spot. far = how far the edge of the screen is, units = the same for its own size. Everybody has a way of getting there: in rushes, in hops, or slowly off and slowly to a stop
  where(far, units = far / 0.4) { if (!this.trip || this.g.animal === 'fish') return [0, 0]; /* he looks in his own bowl */ const a = TRIP - this.trip, back = a >= 1.8, w = travel(this.g.animal, back ? (a - 1.8) / 1.5 : (a - 0.35) / 1.1, units), q = back ? 1 - w.q : w.q, air = ['parrot', 'fly'].includes(this.g.animal); this.ph = w.ph; this.v = w.v; return [far * q, air ? -34 * Math.sin(q * Math.PI / 2) : 0]; }
  // null: nobody there. trick: it starts to show off. A fly with a coin in its arms is left in peace
  tap() {
    if (!this.here || (this.trip && !this.has && !this.paid)) return null; const coins = this.has ? 5 + S.lvl : 0; this.gold = 0; if (this.trip) { this.paid = true; return { coins, trick: false }; }
    this.awake = 2.4; const trick = this.act == null && !(coins && this.g.animal === 'fly'); if (trick) { this.act = 0; this.awake = actTime(this.g) + 0.6; } return { coins, trick };
  }
  draw(c, x, y, s, far = 160) {
    if (!this.here) return; const [dx, dy] = this.where(far, far / s), off = this.trip > 0, a = TRIP - this.trip, rest = off ? (a > 3.3 ? a - 3.3 : a < 0.35 ? (0.35 - a) * 1.4 : 0) : this.home + 0.1, crab = this.g.animal === 'crab', fish = this.g.animal === 'fish', go = !fish && off && a > 0.35 && a < 3.3;
    petArt(c, this.g, x + dx, y, s, { high: -dy / s, mood: this.mood, up: this.up, t: this.t, act: this.act, joy: false, go, hang: ease(this.hang), idle: ease(lim(rest / 0.5)), /* what it does out of boredom fades out before it leaves, and in again once it is back */ ph: go ? this.ph : 0, v: go ? this.v : 0, dig: fish && off ? a - 0.2 : null, ready: !fish && off && a < 0.42 ? ease((a - 0.12) / 0.2) * (1 - ease((a - 0.35) / 0.07)) : 0, home: fish ? null : off ? (a > 3.3 ? a - 3.3 : null) : this.home < 1.4 ? this.home + 0.1 : null,
      flip: off && !crab && !fish ? (a < 0.35 ? 1 - 2 * ease((a - 0.2) / 0.13) : a < 1.75 ? -1 : 1) : false, gold: this.has });
  }
}
