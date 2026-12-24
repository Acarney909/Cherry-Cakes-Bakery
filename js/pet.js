// The shop pet: a cat, a dog, a bunny, or somebody from the family. It naps on the counter, wears outfits, and now and then finds a coin.
import { TAU, INK, dark, light, ell, rr, line, curve, poly, heart, star, coin, text, sprite, DISPLAY } from './draw.js';
import { S } from './store.js';
import { critterHead, eyesShut, mouthOf, faceOf, dress, seat } from './art-people.js';
import { CLOTH, RARE } from './people.js';

export const KINDS = { cat: 'Cat', dog: 'Dog', bunny: 'Bunny' };
export const kindName = k => KINDS[k] || RARE[k]?.[0] || 'Friend';
// what it says when it is petted
export const voice = g => ({ dog: 'bark', bunny: 'boing', turtle: 'tuck', mouse: 'squeak', squirrel: 'chitter', parrot: 'caw', worm: 'curl', fly: 'swat', crab: 'clack', duck: 'chirp', owl: 'chirp', penguin: 'chirp' }[g?.animal] || 'purr');
// what it does when it is petted, and for how many seconds. All of it is worked out from the seconds since the tap
const ACTS = { cat: 2.4, dog: 2, bunny: 1.9, turtle: 2.9, mouse: 1.8, squirrel: 2.7, parrot: 2.6, worm: 2.8, fly: 3.6, crab: 3.4 };
export const actTime = g => ACTS[g?.animal] || 1.6;
const lim = x => Math.max(0, Math.min(1, x)), ease = x => { x = lim(x); return x * x * (3 - 2 * x); };
// a value that eases from one key to the next: [[second, value], ...]
const keys = (a, K) => { if (a == null || a <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (a < K[i][0]) { const [s, u] = K[i - 1], [e, v] = K[i]; return u + (v - u) * ease((a - s) / (e - s)); } return K.at(-1)[1]; };
// how far it is into its shell: 1 is all the way, below 0 is a proud stretch
const TUCK = { turtle: [[0, 0], [0.18, 1], [1.45, 1], [1.7, -0.16], [2, 0]], crab: [[0, 0], [0.2, 1], [1.95, 1], [2.15, -0.12], [2.35, 0]] };
// where the crab's eyes are: down inside the shell, up over the edge for a look around, and back in front
const PEEK = [[0, 41], [0.2, 62], [0.95, 62], [1.2, 24], [1.95, 24], [2.15, 41]], inside = act => act != null && act > 0.03 && act < 2.08;
const CURL = [[0, 0], [0.5, 1], [1.9, 1], [2.6, 0]], NOD = [[0, 0], [0.16, -0.42], [0.95, -0.42], [1.13, 0.42], [1.95, 0.42], [2.3, 0]];
const SAYS = { cat: 'purrr', dog: 'woof!', mouse: 'squeak!', parrot: 'caw!', crab: 'click click!' };
const treat = (c, x, y, r, t) => { ell(c, x, y, r * 1.35, r * 1.35, `rgba(255,230,120,${0.5 + Math.sin(t * 6) * 0.15})`); coin(c, x, y, r); };
export const FURS = ['#e8a04c', '#d8a05c', '#8a5a3a', '#4a4048', '#9a9aa6', '#fbf3e6', '#f3c9a0', '#c98a8f'];
export const WEAR = { '': ['Nothing', 0], bow: ['Red bow', 60], flower: ['Daisy', 90], scarf: ['Cozy scarf', 140], party: ['Party hat', 180], cap: ['Cap', 220], beret: ['Beret', 260], glasses: ['Reading glasses', 320], hat: ['Sun hat', 400], cape: ['Hero cape', 600], headphones: ['Headphones', 800], chef: ["Chef's hat", 1200], crown: ['Royal crown', 3000] };
export const adoptable = () => S.learn >= 3 && S.lvl >= 3;
// the pet as something to draw. A family pet always looks the way it does in the personal touches
export function pet(q = S.pet) {
  if (!q.kind) return null; const f = q.from && (S.personal?.people || []).find(p => p.id === q.from && p.animal), kind = f ? f.animal : q.kind, fur = f ? f.fur : q.fur, wear = q.wear || '';
  return { id: 'pet', name: (f ? f.name : q.name) || kindName(kind), animal: kind, fur, cloth: CLOTH.c, hatC: CLOTH.c, wear, extra: ['scarf', 'cape', 'party', ''].includes(wear) ? [] : [wear], from: f ? f.id : '' };
}

const heads = new Map(), LONG = ['cat', 'dog', 'fox', 'raccoon', 'bear', 'panda', 'koala', 'hamster', 'pig', 'bunny'];
// part: 'head' without the hat, 'hat' without the head, or both in one picture
function head(g, z, part = '') {
  const key = [g.animal, g.fur, g.wear, Math.round(z * 40), part].join(); if (!heads.has(key)) { if (heads.size > 24) heads.clear(); heads.set(key, sprite(124, 158, Math.max(0.6, z * Math.min(3, window.devicePixelRatio || 2) * 1.15), c => { c.translate(12, 58); if (SMALL[g.animal]) { if (part !== 'hat') SMALL[g.animal].head(c, g.fur); if (part !== 'head') dress(c, { ...g, skull: SMALL[g.animal].skull, specs: SMALL[g.animal].specs }); } else critterHead(c, g); if (g.wear === 'party' && part !== 'head') seat(c, { ...g, skull: SMALL[g.animal]?.skull }, 'party', () => { poly(c, [[34, 26], [66, 26], [50, -20]], '#5fb7e0'); for (const [x, y] of [[43, 18], [56, 14], [49, 2], [51, 22]]) ell(c, x, y, 2.8, 2.8, '#ffd23e'); ell(c, 50, -18, 6, 6, '#ff6f91'); }); })); } return heads.get(key);
}
const scarf = c => { ell(c, 0, 30, 29, 10, '#4faa84'); rr(c, 8, 30, 15, 27, 5, '#4faa84'); rr(c, 8, 40, 15, 5, 0, '#fff'); };
const cape = (c, br) => { c.beginPath(); c.moveTo(-14, -34 - br); c.bezierCurveTo(8, -72 - br, 50, -72 - br, 76, -42 - br); c.quadraticCurveTo(70, -22, 78, -8); c.quadraticCurveTo(54, -18, 40, -8); c.quadraticCurveTo(20, -20, -6, -10); c.closePath(); c.fillStyle = '#d5304c'; c.fill(); star(c, 34, -36 - br, 12, '#ffd23e'); };
// the ones from the pet shelf are not shaped like a cat, so each brings its own head (in a box of 100 by 100) and body (lying on y = 0).
// at = where the middle of the head goes when it is awake and when it sleeps, and how big it is. cape = where a cape goes, and how big
const cheeks = c => { for (const x of [24, 76]) ell(c, x, 67, 6, 4, 'rgba(240,80,100,.3)'); };
const SMALL = {
  // a wide, soft muzzle on a long neck, big wet eyes, and a tall shell to pull it all into
  turtle: { at: [-42, -50, -42, -26, 0.8], cape: [6, -8, 0.92], tall: 16, skull: [50, 55, 30, 31], specs: [17, 52, 13], mouth: 2, under: true,
    pose: ({ t, mood, br, act, go }) => { const u = keys(act, TUCK.turtle), n = mood && act == null ? 1 : 0; return { dx: u * 62 + n * Math.sin(t * 1.4) * 3, dy: u * 24 + n * Math.sin(t * (go ? 9 : 2.8)) * 2.5, turn: n * Math.sin(t * 1.4 + 0.8) * 0.07, z: 1 - lim(u) * 0.42 }; },
    head: (c, k) => {
      const shape = () => { c.beginPath(); c.moveTo(50, 24); c.bezierCurveTo(68, 24, 79, 34, 81, 50); c.bezierCurveTo(83, 58, 92, 62, 91, 72); c.bezierCurveTo(89, 85, 68, 89, 50, 89); c.bezierCurveTo(32, 89, 11, 85, 9, 72); c.bezierCurveTo(8, 62, 17, 58, 19, 50); c.bezierCurveTo(21, 34, 32, 24, 50, 24); c.closePath(); };
      shape(); c.fillStyle = k; c.fill(); c.save(); c.clip(); ell(c, 50, 86, 44, 19, light(k, 0.42)); for (const [x, y, r] of [[50, 30, 6], [38, 33, 4], [62, 33, 4], [45, 39, 2.6], [56, 39, 2.6]]) ell(c, x, y, r, r * 0.75, dark(k, 0.14)); c.restore();
      for (const x of [46, 54]) ell(c, x, 66, 1.5, 1.9, dark(k, 0.5)); for (const x of [18, 82]) ell(c, x, 71, 7, 4.6, 'rgba(245,105,120,.42)');
    },
    eyes: (c, k, mood, blink) => { for (const q of [-1, 1]) { const x = 50 + q * 17; if (!mood || blink) curve(c, x - 8, 51, x, 58, x + 8, 51, '#26321c', 3.4); else if (mood === 2) curve(c, x - 8, 55, x, 43, x + 8, 55, '#26321c', 3.8); else { ell(c, x, 51, 11, 12.5, '#fff'); ell(c, x, 52, 9, 10.5, '#26321c'); ell(c, x, 57, 6, 4.4, '#5f7a35'); ell(c, x - 2.6, 47.5, 3.6, 3.9, '#fff'); ell(c, x + 3.2, 56, 1.8, 1.9, '#fff'); } } },
    pre: (c, k, o) => { const u = lim(keys(o.act, TUCK.turtle)), p = SMALL.turtle.pose(o), y = (o.mood ? -50 : -26) + p.dy; if (u < 0.6) { curve(c, 12, -18, -14, -16, -36 + p.dx, y + 14, dark(k, 0.1), 27); for (const q of [0, 1]) curve(c, -14 - q * 9, -8 + (y + 50) * 0.2, -9 - q * 9, -16, -13 - q * 9, -27, dark(k, 0.2), 3); } },
    body: (c, k, { t, mood, br, act, go }) => {
      const u = lim(keys(act, TUCK.turtle)), y = -20 - br * 0.5 + u * 17, w = mood ? 9 : 2;
      if (u < 0.9) { const m = 1 - u; poly(c, [[84, y - 4], [84 + 22 * m, y + 3 + Math.sin(t * (mood ? 7 : 2)) * 4], [82, y + 7]], k); for (const [x, p] of [[2, 0], [74, 1]]) { const q = go ? Math.sin(t * 9 + p * Math.PI) * 9 : act == null && mood === 2 ? Math.sin(t * w + p * 2) * 4 : 0; line(c, [[x, y], [x + q - 2, -9 * m + y * u]], dark(k, 0.08), 21 * m); ell(c, x + q - 5, -6 * m + y * u, 14 * m, 6.5 * m, dark(k, 0.08)); for (const e of [-13, -7, -1]) ell(c, x + q - 3 + e, -3.6 * m + y * u, 2.4 * m, 2.6 * m, '#fff3d6'); } }
      rr(c, -10, y - 4, 96, 11, 5, '#f0d49a');
      c.beginPath(); c.moveTo(-19, y); c.bezierCurveTo(-16, y - 82, 90, y - 82, 95, y); c.closePath(); c.fillStyle = '#8a5f3a'; c.fill(); c.save(); c.clip();
      for (const [a, b, r] of [[38, -45, 18], [4, -31, 15], [72, -31, 15], [38, -11, 15], [-19, -7, 13], [95, -7, 13]]) for (const [z, q] of [[1, '#b98550'], [0.62, '#cf9d64']]) { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(a + Math.cos(i * TAU / 6) * r * z, y + b + Math.sin(i * TAU / 6) * r * z * 0.88); c.closePath(); c.fillStyle = q; c.lineJoin = 'round'; c.strokeStyle = q; c.lineWidth = 4; c.stroke(); c.fill(); }
      curve(c, 0, y - 38, 12, y - 56, 34, y - 59, 'rgba(255,240,205,.55)', 5); c.restore(); rr(c, -25, y - 6, 126, 12, 6, '#6d4a2c'); for (let i = 0; i < 7; i++) rr(c, -20 + i * 17, y - 4, 13, 6, 3, '#a9794a');
      if (u > 0.9) { ell(c, -6, y + 1, 17, 8, '#3a2417'); for (const x of [-12, 0]) if (act % 0.9 > 0.12) { ell(c, x, y + 1, 3.6, 4, '#fff'); ell(c, x, y + 1.4, 2, 2.4, '#26321c'); } }
    }, hold: (c, { t }) => treat(c, 38, -99 + Math.abs(Math.sin(t * 9)) * -2, 20, t) },
  mouse: { at: [-14, -54, -14, -34, 0.88], cape: [4, 0, 0.88], skull: [50, 58, 33, 30],
    head: (c, k) => { for (const x of [18, 82]) { ell(c, x, 26, 21, 21, dark(k, 0.1)); ell(c, x, 27, 14, 14, '#f6b3bb'); } ell(c, 50, 58, 33, 30, k); ell(c, 50, 72, 14, 10, light(k, 0.6)); cheeks(c); },
    live: (c, k, { t, act }) => { const on = act != null && act < 1.7, w = on ? Math.sin(t * 34) : 0, u = on ? Math.cos(t * 27) : 0; for (const q of [-1, 1]) for (const y of [66, 71]) line(c, [[50 + q * 15, y], [50 + q * 37, y - 3 + (y - 66) * 1.6 + w * q * 4]], dark(k, 0.25), 1.5); ell(c, 50 + w * 3.2, 65 + u * 1.6, on ? 6 : 5, on ? 4.8 : 4, '#ef7f90'); ell(c, 48.6 + w * 3.2, 63.8 + u * 1.6, 1.5, 1, '#fbd0d6'); },
    body: (c, k, { t, mood, br, go }) => { c.beginPath(); c.moveTo(56, -8); c.bezierCurveTo(104, 2, 78, -34 + Math.sin(t * 2) * 5, 106, -44 + Math.sin(t * 2.4) * 6); c.strokeStyle = '#e88f9b'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(); c.beginPath(); c.moveTo(-22, 0); c.bezierCurveTo(-28, -44 - br, 22, -56 - br, 46, -46 - br); c.bezierCurveTo(76, -34 - br, 74, 0, 58, 0); c.closePath(); c.fillStyle = k; c.fill(); ell(c, 44, -12, 17, 13, light(k, 0.12)); ell(c, 34, -3.5, 13, 5, '#f3a9b2'); const w = x => (go ? Math.sin(t * 18 + x) * 7 : 0); if (mood) for (const x of [-22, 2]) rr(c, x - 7 + w(x) * 0.5, -36, 15, 34, 7, k); for (const x of [-23, 2]) ell(c, x + w(x), -4, 9, 5, '#f3a9b2'); } },
  // sits up on its haunches with an acorn in its paws and the tail curled up behind. Asleep, it is a ball under its own tail
  squirrel: { at: [-4, -75, -20, -31, 0.84], cape: [-27, 4, 0.88], behind: true, tall: 62, skull: [50, 59, 34, 31], specs: [17, 55, 13],
    pose: ({ act }) => { const n = keys(act, NOD); return { dx: n * 12, dy: Math.abs(n) * 5, turn: n }; },
    head: (c, k) => {
      const d = dark(k, 0.2), cream = '#fff1de';
      for (const q of [-1, 1]) { c.save(); c.translate(50 + q * 23, 29); c.rotate(q * 0.3); for (const a of [-0.34, 0, 0.34]) line(c, [[a * 8, -12], [a * 24, -23 + Math.abs(a) * 10]], d, 3); ell(c, 0, 0, 10.5, 16, k); ell(c, 0, 2, 5.8, 10.5, '#f5b7a6'); c.restore(); }
      c.beginPath(); c.moveTo(50, 27); c.bezierCurveTo(70, 27, 82, 40, 85, 57); c.bezierCurveTo(90, 78, 70, 90, 50, 90); c.bezierCurveTo(30, 90, 10, 78, 15, 57); c.bezierCurveTo(18, 40, 30, 27, 50, 27); c.closePath(); c.fillStyle = k; c.fill();
      c.save(); c.clip(); for (const q of [-1, 1]) { ell(c, 50 + q * 19, 54, 14.5, 15.5, cream, q * 0.15); ell(c, 50 + q * 21, 79, 21, 15, cream); } ell(c, 50, 78, 15, 15, cream); curve(c, 50, 24, 50, 34, 50, 42, d, 5); for (const q of [-1, 1]) curve(c, 50 + q * 8, 26, 50 + q * 8, 32, 50 + q * 6, 37, d, 3); c.restore();
      for (const x of [22, 78]) ell(c, x, 72, 7, 4.8, 'rgba(245,105,120,.42)'); rr(c, 46, 77, 8, 7, 2.4, '#fff'); line(c, [[50, 78], [50, 83]], '#e2cfc6', 1.2); ell(c, 50, 67.5, 4.4, 3.4, '#7a3a34'); ell(c, 49, 66.5, 1.4, 0.9, '#c98a84');
    },
    // big, dark and wet, like the real thing
    eyes: (c, k, mood, blink) => { for (const q of [-1, 1]) { const x = 50 + q * 17; if (!mood || blink) curve(c, x - 8, 55, x, 62, x + 8, 55, '#3a1822', 3.4); else if (mood === 2) curve(c, x - 8, 58, x, 46, x + 8, 58, '#3a1822', 3.8); else { ell(c, x, 55, 9.4, 11, '#2a1210'); ell(c, x, 60, 6.4, 4.8, '#7a4326'); ell(c, x, 56.5, 6.2, 6.6, '#2a1210'); ell(c, x - 2.6, 50.5, 3.7, 4, '#fff'); ell(c, x + 3.4, 59.5, 1.8, 1.9, '#fff'); } } },
    body: (c, k, { t, mood, br, cape, act }) => {
      const d = dark(k, 0.16), glow = light(k, 0.32), cream = '#fff1de';
      if (!mood) { ell(c, 14, -23 - br * 0.6, 50, 24 + br * 0.6, k); curve(c, 6, -40 - br, 30, -48 - br, 50, -34 - br, light(k, 0.14), 6); c.save(); c.translate(24, 6); cape?.(); c.restore(); return; }
      const flick = act == null ? 0 : Math.max(0, ...[0.1, 0.5, 1.2, 1.6].map(b => (act > b && act < b + 0.34 ? Math.sin((act - b) / 0.34 * Math.PI) : 0))), w = Math.sin(t * 1.9) * 3 + flick * 34, m = act != null ? 0 : Math.sin(t * (mood === 2 ? 12 : 2.4)) * (mood === 2 ? 2 : 0.8);
      const tail = (z, q) => { c.save(); c.translate(64, -62); c.rotate(w * 0.008); c.scale(z, z); c.translate(-64, 62); c.beginPath(); c.moveTo(12, -2); c.bezierCurveTo(66, 10, 98, -16, 88, -52); c.bezierCurveTo(83, -70, 88, -78, 100, -80); c.bezierCurveTo(112, -104, 88, -126, 62, -119); c.bezierCurveTo(32, -110, 30, -78, 40, -56); c.bezierCurveTo(48, -36, 34, -22, 12, -18); c.closePath(); c.fillStyle = q; c.fill(); c.restore(); };
      tail(1, d); tail(0.8, k); c.save(); c.globalAlpha = 0.8; for (const [a, b, e, f, g, h] of [[62, -104, 50, -84, 58, -60], [76, -100, 64, -82, 70, -58], [66, -46, 66, -30, 54, -18]]) curve(c, a + w * 0.4, b, e, f, g, h, glow, 5); c.restore(); cape?.();
      for (const [x, a] of [[-24, 0.08], [16, -0.08]]) ell(c, x, -4.5, 14, 6.5, d, a);
      c.beginPath(); c.moveTo(-4, -62 - br); c.bezierCurveTo(22, -62 - br, 24, -36, 31, -20); c.bezierCurveTo(37, -4, 20, 0, -4, 0); c.bezierCurveTo(-28, 0, -45, -4, -39, -20); c.bezierCurveTo(-32, -36, -30, -62 - br, -4, -62 - br); c.closePath(); c.fillStyle = k; c.fill(); ell(c, -4, -22, 18, 21, cream);
      for (const q of [-1, 1]) ell(c, -4 + q * 24, -13, 11.5, 13, light(k, 0.1), q * 0.25);
      const y = -28 + m; ell(c, -4, y + 2, 9, 10.5, '#d1924e'); ell(c, -7, y + 3, 2.4, 4.4, '#e8b878'); ell(c, -4, y - 6, 11, 6, '#7c4a2c'); ell(c, -4, y - 8, 8, 3, '#966040'); line(c, [[-4, y - 11], [-3, y - 15]], '#7c4a2c', 2.8);
      for (const q of [-1, 1]) { line(c, [[-4 + q * 24, -41], [-4 + q * 20, y + 1], [-4 + q * 10, y + 2]], d, 9.5); line(c, [[-4 + q * 24, -42], [-4 + q * 20, y], [-4 + q * 10, y + 1]], k, 7.5); ell(c, -4 + q * 9, y + 1.5, 5, 4.4, light(k, 0.3)); }
    },
    front: (c, k, { t, br }) => { const b = br * 0.5, d = dark(k, 0.16); c.beginPath(); c.moveTo(66, -34 - b); c.bezierCurveTo(88, -14, 66, 2, 30, 2); c.bezierCurveTo(-6, 3, -40, 5, -60, -6); c.bezierCurveTo(-68, -14, -56, -22, -44, -18); c.bezierCurveTo(-10, -13, 18, -20 - b, 30, -27 - b); c.bezierCurveTo(42, -36 - b, 56, -40 - b, 66, -34 - b); c.closePath(); c.fillStyle = d; c.fill(); curve(c, 62, -24 - b, 40, -10, -44, -8, light(k, 0.12), 10); curve(c, 56, -24 - b, 36, -14, -10, -10, light(k, 0.36), 4); } },
  parrot: { at: [-6, -76, -6, -60, 0.8], cape: [-4, -4, 0.86], tall: 48, skull: [50, 56, 35, 33],
    head: (c, k) => { for (const [x, y, a, h] of [[42, 20, -0.4, '#ffd23e'], [50, 15, 0, '#5fb7e0'], [58, 20, 0.4, '#ffd23e']]) ell(c, x, y, 5.5, 14, h, a); ell(c, 50, 56, 35, 33, k); for (const x of [35, 65]) ell(c, x, 56, 13.5, 14.5, '#fff8ee'); c.beginPath(); c.moveTo(38, 62); c.quadraticCurveTo(50, 50, 62, 62); c.quadraticCurveTo(62, 76, 49, 86); c.quadraticCurveTo(50, 78, 42, 74); c.quadraticCurveTo(37, 70, 38, 62); c.closePath(); c.fillStyle = '#3b3340'; c.fill(); curve(c, 43, 64, 49, 58, 56, 63, '#6b6072', 3); },
    live: (c, k, { act }) => { const o = act == null ? 0 : Math.max(0, ...[0.1, 0.45, 0.8].map(b => (act > b && act < b + 0.27 ? Math.sin((act - b) / 0.27 * Math.PI) : 0))); if (o > 0.05) { c.save(); c.translate(48, 76); c.rotate(o * 0.5); poly(c, [[-8, 0], [9, 0], [1, 10 + o * 9]], '#3b3340'); ell(c, 1, 3, 5, 1 + o * 5, '#ff8a9a'); c.restore(); } },
    body: (c, k, { t, mood, br, act, go }) => {
      const fly = go || (act != null && act < 2.5), f = fly ? 1.35 + Math.sin(t * 24) * 0.95 : mood === 2 ? Math.sin(t * 16) * 0.5 : 0, wing = () => { ell(c, 6, 20, 14, 29, '#3f7fc9'); ell(c, 5, 13, 13, 19, '#ffd23e'); ell(c, 4, 7, 13, 14, dark(k, 0.12)); };
      for (const [a, b] of [['#3f7fc9', 0], ['#ffd23e', 7], [dark(k, 0.15), 14]]) line(c, [[34, -20], [88 - b, -6 + b * 0.2 + Math.sin(t * (fly ? 12 : 2)) * (fly ? 5 : 2)]], a, 11);
      if (fly) { c.save(); c.translate(-14, -54); c.scale(-1, 1); c.rotate(-0.35 - f); c.scale(1.15, 1.35); wing(); c.restore(); }
      ell(c, 8, -34 - br * 0.5, 32, 34 + br * 0.5, k); ell(c, -6, -28, 18, 24, light(k, 0.35)); c.save(); c.translate(24, -52); c.rotate(-0.35 - f); if (fly) c.scale(1.15, 1.35); wing(); c.restore();
      for (const x of [-6, 12]) for (const q of [-5, 0, 5]) line(c, [[x, -4], [x + q * (fly ? 0.5 : 1), fly ? 3 : 0]], '#8a7f88', 4);
    }, bite: [48, 97, 23] },
  // no face, just a round end. It inches along, a little even in its sleep: bunches up in the middle, stretches out again, and noses about with its front
  worm: { at: [-29, -32, -34, -16, 0.5], cape: [-22, 10, 0.66], blank: true,
    skull: [50, 57, 34, 33],
    back: o => { const P = SMALL.worm.spine(o), [x, y, r] = P[17]; return [x - 12, y + r + 6]; }, // a cape rides on the hump
    pose: o => { const P = SMALL.worm.spine(o), u = keys(o.act, CURL), [x, y] = P.at(-1); return { dx: x + (o.mood ? 29 : 34), dy: y - (o.mood ? -32 : -16 + o.br * 0.4), turn: (o.mood ? Math.sin(o.t * (o.mood === 2 ? 5 : 1.3)) * 0.2 : 0) * (1 - u), z: 1 - u * 0.12 }; },
    // the middle line of its body, from the tail to the nose: [x, y, how thick]
    spine: ({ t, mood, act, go }) => {
      const fast = go || (mood === 2 && act == null), v = (0.5 - 0.5 * Math.cos(t * (go ? 11 : fast ? 7 : mood ? 2.6 : 1.2))) * (mood ? 1 : 0.5), u = keys(act, CURL), N = 40, tail = 94 - v * 30, nose = mood ? [-34 + v * 13, -32 + Math.sin(t * (fast ? 7 : 2.6) + 0.9) * 5] : [-39 + v * 13, -16], roll = act == null ? 0 : Math.sin(lim((act - 0.45) / 1.5) * TAU) * 0.9, P = [];
      for (let i = 0; i <= N; i++) {
        const q = i / N, x = tail + (nose[0] - tail) * q, lift = Math.max(0, (q - 0.76) / 0.24), hump = Math.sin(Math.min(1, q / 0.8) * Math.PI) ** 2 * (5 + v * 34), r = (i < 7 ? 6.5 + i * 1.1 : 14) + Math.sin(q * 15 + t * (mood ? 5 : 2)) * 0.9, y = -r - hump + (nose[1] + r) * lift * lift * (3 - 2 * lift);
        const a = q * TAU * 1.45 + 0.9 + roll, R = 27 - q * 20, bx = 16 + roll * 26 + Math.cos(a) * R, by = -41 + Math.sin(a) * R; P.push([x + (bx - x) * u, y + (by - y) * u, r]);
      } return P;
    },
    head: (c, k) => { ell(c, 50, 57, 34, 33, k); ell(c, 38, 42, 10, 6.5, light(k, 0.45), -0.5); },
    body: (c, k, o) => {
      const P = SMALL.worm.spine(o), N = 40;
      P.forEach(([x, y, r]) => ell(c, x, y, r, r, k)); for (let i = 22; i <= 27; i++) ell(c, P[i][0], P[i][1], P[i][2] + 0.8, P[i][2] + 0.8, light(k, 0.32));
      for (let i = 4; i < N - 3; i += 3) { const [x, y, r] = P[i], [a, b] = P[i + 1], n = Math.hypot(a - x, b - y) || 1, u = (a - x) / n, w = (b - y) / n; curve(c, x - w * r * 0.92, y + u * r * 0.92, x - u * 4, y - w * 4, x + w * r * 0.92, y - u * r * 0.92, dark(k, i > 21 && i < 28 ? 0.02 : 0.13), 2); }
    }, hold: (c, o) => { const [x, y, r] = SMALL.worm.spine(o)[17]; treat(c, x, y - r - 17, 20, o.t); } },
  fly: { at: [-30, -44, -32, -30, 0.72], cape: [6, -2, 0.72], hover: true, skull: [50, 54, 34, 31], specs: [21, 51, 18], mouth: 9,
    // two huge eyes made of hundreds of little ones, that nearly meet in the middle
    head: (c, k) => {
      const d = dark(k, 0.35); ell(c, 50, 60, 31, 30, k); ell(c, 50, 76, 15, 11, light(k, 0.22)); for (const q of [-1, 1]) { curve(c, 50 + q * 4, 34, 50 + q * 5, 24, 50 + q * 12, 21, d, 4.4); line(c, [[50 + q * 11, 21], [50 + q * 21, 13]], d, 1.8); for (const a of [14, 18]) line(c, [[50 + q * a, 31 - a * 0.68], [50 + q * (a + 4), 33 - a * 0.68]], d, 1.2); }
      for (const q of [-1, 1]) {
        c.save(); c.translate(50 + q * 21.5, 51); c.rotate(q * -0.22); ell(c, 0, 0, 21, 25, '#6e1429'); c.beginPath(); c.ellipse(0, 0, 19, 23, 0, 0, TAU); const g = c.createRadialGradient(-5, -8, 2, 0, 0, 25); g.addColorStop(0, '#ff8a66'); g.addColorStop(0.45, '#dc3a45'); g.addColorStop(1, '#8c1836'); c.fillStyle = g; c.fill(); c.clip();
        c.strokeStyle = 'rgba(90,10,34,.42)'; c.lineWidth = 0.9; for (let r = -7; r <= 7; r++) for (let i = -5; i <= 5; i++) { const x = i * 5.2 + (r % 2 ? 2.6 : 0), y = r * 4.5; c.beginPath(); for (let j = 0; j < 6; j++) c.lineTo(x + Math.sin(j * TAU / 6) * 3, y + Math.cos(j * TAU / 6) * 3); c.closePath(); c.stroke(); } c.restore();
      }
    },
    eyes: (c, k, mood) => { for (const q of [-1, 1]) { c.save(); c.translate(50 + q * 21.5, 51); c.rotate(q * -0.22); c.beginPath(); c.ellipse(0, 0, 19.6, 23.6, 0, 0, TAU); c.save(); c.clip(); ell(c, -6, -11, 5.2, 7, 'rgba(255,255,255,.9)', 0.5); ell(c, 6, 11, 2.6, 3.4, 'rgba(255,255,255,.6)', 0.5); const lid = dark(k, 0.12); if (!mood) ell(c, 0, -14, 30, 30, lid); if (!mood) curve(c, -21, 9, 0, 23, 21, 9, '#2a1822', 3); else if (mood === 2) ell(c, 0, 29, 30, 19, lid); c.restore(); c.restore(); } },
    body: (c, k, { t, mood, br, gold }) => { const d = dark(k, 0.35), f = mood ? Math.sin(t * 60) * 0.32 : 0; if (gold) { treat(c, 14, 14, 20, t); for (const q of [-1, 1]) for (const i of [0, 1, 2]) line(c, [[14 + q * (5 + i * 7), -16], [14 + q * (18 + i * 5), -4 + i * 3], [14 + q * (12 + i * 3), 6 + i * 7]], d, 3.6); } else for (let i = 0; i < 3; i++) { const x = -8 + i * 18, y = mood ? 6 : 0; line(c, [[x, -16], [x - 7, -5], [x - 11, y]], d, 3.4); line(c, [[x + 6, -16], [x + 13, -5], [x + 17, y]], d, 3.4); } ell(c, 52, -24 - br * 0.4, 34, 19, k, 0.12); c.save(); c.beginPath(); c.ellipse(52, -24 - br * 0.4, 34, 19, 0.12, 0, TAU); c.clip(); for (const x of [38, 56, 74]) rr(c, x, -50, 7, 56, 0, light(k, 0.28)); c.restore(); ell(c, 8, -28, 23, 21, dark(k, 0.12)); curve(c, -4, -40, 6, -47, 18, -43, light(k, 0.35), 3.4); for (const [r, a] of [[-0.42, 0.62], [-0.12, 0.85]]) { c.save(); c.translate(14, -42); c.rotate(r + f); ell(c, 34, -5, 38, 13, `rgba(214,238,250,${a})`); curve(c, 6, -4, 32, -12, 62, -6, 'rgba(120,160,190,.6)', 1.6); curve(c, 8, -2, 34, 0, 58, 0, 'rgba(120,160,190,.5)', 1.4); c.restore(); } } },
  // wide and flat, with a pale belly, big dark eyes and a smile. All of it folds into the shell, and the eyes come up over the edge first
  crab: { at: [0, -45, 0, -36, 1.04], cape: [-48, 4, 1.5], behind: true, tall: 20, skull: [50, 53, 36, 33], specs: [18, 41, 13.5], mouth: -13, shell: true,
    pose: ({ act }) => { const u = keys(act, TUCK.crab), peek = act > 1.2 && act < 1.95; return { dx: peek ? Math.sin((act - 1.2) / 0.75 * TAU) * 4 : 0, dy: u * 9, turn: act > 0.2 && act < 1 ? Math.sin(act * 38) * 0.035 : 0 }; },
    scarf: c => { curve(c, 5, 62, 50, 85, 95, 62, '#4faa84', 10); rr(c, 72, 68, 12, 22, 4, '#4faa84'); rr(c, 72, 80, 12, 4.5, 0, '#fff'); },
    head: (c, k) => {
      const ink = dark(k, 0.55), shape = () => { c.beginPath(); c.moveTo(-1, 59); c.bezierCurveTo(12, 36, 30, 25, 50, 25); c.bezierCurveTo(70, 25, 88, 36, 101, 59); c.bezierCurveTo(92, 82, 72, 91, 50, 91); c.bezierCurveTo(28, 91, 8, 82, -1, 59); c.closePath(); };
      shape(); c.fillStyle = k; c.fill(); c.save(); c.clip(); ell(c, 50, 24, 24, 9, light(k, 0.2)); ell(c, 50, 30, 8, 2.6, dark(k, 0.2)); for (const q of [-1, 1]) curve(c, 50 + q * 45, 56, 50 + q * 37, 43, 50 + q * 29, 37, light(k, 0.4), 4);
      const belly = (d, q) => { c.beginPath(); c.moveTo(-4, 60 + d); c.quadraticCurveTo(50, 87 + d * 1.6, 104, 60 + d); c.lineTo(104, 100); c.lineTo(-4, 100); c.closePath(); c.fillStyle = q; c.fill(); }; belly(0, light(k, 0.55)); belly(9, light(k, 0.68)); curve(c, -4, 60, 50, 87, 104, 60, ink, 2.4); c.restore(); shape(); c.strokeStyle = ink; c.lineWidth = 3; c.stroke();
      for (const x of [21, 79]) ell(c, x, 58, 7.5, 5, light(k, 0.55));
    },
    eye: (c, k, x, y, look, shut) => { ell(c, x, y, 13.4, 15, dark(k, 0.55)); ell(c, x, y, 11.6, 13.2, k); if (shut) return curve(c, x - 7.5, y, x, y + 7, x + 7.5, y, '#3a1822', 3.4); ell(c, x + look, y + 0.8, 10, 11.6, '#1d1216'); ell(c, x + look, y + 7, 6, 3.6, '#6b4038'); ell(c, x + look - 2.6, y - 4, 4, 4.6, '#fff'); ell(c, x + look + 3.6, y + 4, 1.9, 2.1, '#fff'); },
    // folded in, the eyes are behind the edge of the shell
    under2: (c, k, o) => { if (!inside(o.act)) return; const look = o.act > 1.2 && o.act < 1.95 ? Math.sin((o.act - 1.2) / 0.75 * TAU) * 3 : 0; for (const q of [-1, 1]) SMALL.crab.eye(c, k, 50 + q * 18, keys(o.act, PEEK), look, false); },
    eyes: (c, k, mood, blink, o) => { if (!inside(o.act)) for (const q of [-1, 1]) SMALL.crab.eye(c, k, 50 + q * 18, 41, 0, !mood || blink); if (mood && !inside(o.act)) { c.beginPath(); c.moveTo(39, 52); c.quadraticCurveTo(50, 55, 61, 52); c.bezierCurveTo(62, 74, 38, 74, 39, 52); c.closePath(); c.fillStyle = '#4a1420'; c.fill(); c.save(); c.clip(); ell(c, 50, 68, 7.5, 5.5, '#ff8fa3'); c.restore(); } },
    body: (c, k, { t, mood, act, go, gold, br, cape }) => {
      const u = lim(keys(act, TUCK.crab)), m = 1 - u, ink = dark(k, 0.55), step = go ? t * 19 : t * 7, on = go || (mood && act == null); c.save(); c.scale(1 - u * 0.4, 1 - u * 0.5); if (!mood) c.translate(0, 8); cape?.(); c.restore(); if (m < 0.06) return;
      // three pointed legs on each side
      for (const q of [-1, 1]) for (let i = 2; i >= 0; i--) { const l = on ? Math.max(0, Math.sin(step + i * 2.1 + (q > 0 ? 1.4 : 0))) * 6 : 0, x = 37 + i * 8, y = -13 - i * 5, a = (x + 13 + i * 3) * m, b = (y - 5) * m - l * 0.5; c.beginPath(); c.moveTo(q * (x - 6) * m, y * m); c.quadraticCurveTo(q * a, b - 3, q * (x + 13 + i * 5) * m, -1 - i * 1.5 - l); c.quadraticCurveTo(q * (a - 9), b + 6, q * (x - 8) * m, (y + 8) * m); c.closePath(); c.fillStyle = i === 1 ? k : dark(k, 0.12); c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); }
      // the pincers: big, and up in the air unless it is asleep
      const clap = act != null && act > 2.2 ? Math.abs(Math.sin((act - 2.2) * 10.5)) : 0.45 + Math.sin(t * 2.6) * 0.15;
      for (const q of [-1, 1]) {
        const wave = mood ? Math.sin(t * 3 + q) * 3 : 0, [x, y, a, z] = gold ? [29, -92, 0.62, 1] : mood ? [70, -64 + wave, -0.06, 1.1] : [66, -13, -0.5, 0.86];
        c.save(); c.scale(q, 1); if (mood) for (const [w, h] of [[ink, 16], [k, 11.5]]) curve(c, 42 * m, -30, 70 * m, -26 * m - 10 * u, (x + 1) * m, (y + 11) * m - 8 * u, h === 16 ? ink : w, h); c.translate(x * m, y * m - 12 * u); c.scale(m * z, m * z); c.rotate(-a); c.strokeStyle = ink; c.lineWidth = 2.6; c.lineJoin = 'round';
        const finger = (r, col, pts) => { c.save(); c.rotate(r); c.beginPath(); pts(); c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); c.restore(); };
        finger(-clap * 0.3, light(k, 0.12), () => { c.moveTo(-13, 3); c.bezierCurveTo(-21, -10, -18, -23, -9, -29); c.lineTo(-7, -21); c.lineTo(-3, -18); c.lineTo(-5, -12); c.lineTo(2, -4); });
        finger(clap * 0.3, k, () => { c.moveTo(14, 5); c.bezierCurveTo(25, -13, 17, -34, -2, -37); c.bezierCurveTo(3, -31, 3, -27, 1, -24); c.lineTo(5, -20); c.lineTo(1, -15); c.lineTo(3, -10); c.lineTo(-3, -3); });
        ell(c, 0, 4, 15.5, 13.5, ink); ell(c, 0, 4, 14.2, 12.2, k); ell(c, 0, -3, 8, 5, k); ell(c, 4, 11, 8, 3.4, dark(k, 0.14), -0.2); ell(c, -6, 0, 4.4, 3, light(k, 0.6), -0.6); if (clap < 2) curve(c, 13, -8, 15, -17, 10, -25, light(k, 0.45), 2.8); c.restore();
      }
    }, hold: (c, { t }) => treat(c, 0, -124, 20, t) },
};
function small(c, g, s, o) {
  const { mood, t, br } = o, q = SMALL[g.animal], [ax, ay, bx, by, z] = q.at; if (q.hover && mood) c.translate(Math.sin(t * 2.3) * 5, (o.gold ? -42 : -16) + Math.sin(t * 5) * 5);
  const cloak = g.wear === 'cape' && (() => { const [x, y, k] = q.cape, on = q.back?.(o) || [0, 0]; c.save(); c.translate(q.back ? on[0] : x, q.back ? on[1] : y); c.scale(k, k); cape(c, br); c.restore(); }), p = q.pose?.(o) || { dx: 0, dy: 0, turn: 0 };
  const top = () => {
    c.save(); if (q.under && !mood) { c.beginPath(); c.rect(-300, -500, 600, 501); c.clip(); } c.translate((mood ? ax : bx) + p.dx, (mood ? ay : by + br * 0.4) + p.dy); c.rotate(p.turn); if (!mood) c.rotate(-0.07 + br * 0.006); c.scale(z * (p.z ?? 1), z * (p.z ?? 1)); if (g.wear === 'scarf' && (mood || !q.front) && !q.scarf) scarf(c); c.translate(-50, -56); const pic = part => c.drawImage(head(g, s, part), -12, -58, 124, 158), blink = t % 3.7 < 0.13;
    q.under2?.(c, g.fur, o); pic(q.eyes ? 'head' : ''); if (q.eyes) { q.eyes(c, g.fur, mood, blink, o); if (g.wear && !(q.shell && g.wear === 'glasses' && inside(o.act))) pic('hat'); if (g.wear === 'scarf') q.scarf?.(c); } else if (q.blank) { /* nothing to see */ } else if (mood) faceOf(c, g, mood, blink); else eyesShut(c, g);
    q.live?.(c, g.fur, o); const give = o.gold && !q.hold && !q.hover; if (give) treat(c, ...(q.bite || [50, 90, 23]), t); c.translate(0, q.mouth || 0); if (!q.blank && !(q.shell && (mood || inside(o.act)))) mouthOf(c, g, give ? 1 : mood || 1); c.restore();
  };
  q.pre?.(c, g.fur, o); if (q.under) top(); q.body(c, g.fur, { ...o, cape: (q.behind && cloak) || null }); if (cloak && !q.behind) cloak(); if (!q.under) top(); if (o.gold) q.hold?.(c, o);
  if (!mood && q.front) { q.front(c, g.fur, { t, br }); if (g.wear === 'scarf') { c.save(); curve(c, -47, -13, -22, 1, 6, -13, '#4faa84', 10); c.translate(-6, -9); c.rotate(-0.5); rr(c, 0, 0, 11, 15, 4, '#4faa84'); rr(c, 0, 8, 11, 3.5, 0, '#fff'); c.restore(); } }
}
// x, y = the middle of where it lies. s = 1 makes the head about 100 wide. mood: 0 asleep, 1 awake, 2 delighted
// act = seconds since it was petted, go = it is on the move, gold = it has a coin to give, high = how far up it flies
export function petArt(c, g, x, y, s, { mood = 0, t = 0, flip = false, act = null, go = false, gold = false, high = 0, step = 1 } = {}) {
  const A = g.animal, k = g.fur, d = dark(k, 0.16), pale = light(k, 0.55), bird = ['duck', 'owl', 'penguin', 'frog'].includes(A), br = Math.sin(t * (mood ? 4 : 1.7)) * (mood ? 1.2 : 2.2), hy = mood ? -58 : -39 + br * 0.4, o = { mood, t, br, act, go, gold, step };
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); if (A === 'fly' && act != null) { splat(c, g, s, act, t); c.restore(); return; }
  const [ax, lift, sq] = moves(A, o), up = lift + high; ell(c, 8, 0, 74 - Math.min(24, up * 0.4), 7, 'rgba(67,18,31,.2)'); c.translate(ax, -up); c.scale(1 / sq, sq);
  if (SMALL[A]) { small(c, g, s, o); c.restore(); if (act != null) says(c, A, x, y, s, act, flip); return zzz(c, x, y, s, mood, t, flip); }
  const bark = act != null && A === 'dog' ? barks(act) : 0, wag = act != null && A === 'dog' ? Math.sin(t * 26) * 17 : Math.sin(t * (act != null ? 3.4 : 2)) * (act != null ? 9 : 5);
  if (go) { c.translate(0, -13); for (const [q, p] of bird ? [[-16, 0], [14, 1]] : [[-24, 0], [2, 1], [40, 1], [62, 0]]) line(c, [[q, -10], [q + Math.sin(t * 15 + p * Math.PI) * 9, 8 - Math.max(0, Math.cos(t * 15 + p * Math.PI)) * 5]], bird ? '#f39a2b' : p ? k : d, 13); }
  // the back half: a round body, a tail that sways
  if (!bird && A !== 'bunny') curve(c, 66, -16, 98 + wag, -30 - Math.abs(wag) * 0.6, 88 + wag * 0.8, -56 + Math.sin(t * 2.6) * 6, d, A === 'dog' || A === 'cat' ? 13 : 16); if (A === 'bunny') ell(c, 78, -20, 12, 12, '#fff');
  c.beginPath(); c.moveTo(-20, 0); c.bezierCurveTo(-28, -50 - br, 20, -70 - br, 50, -58 - br); c.bezierCurveTo(88, -46 - br, 86, 0, 66, 0); c.closePath(); c.fillStyle = k; c.fill();
  if (A === 'cat') for (const q of [24, 40, 56]) curve(c, q, -57 - br, q + 5, -46 - br, q + 2, -36 - br, d, 5); if (A === 'panda') { c.save(); c.clip(); ell(c, -4, -20, 30, 50, '#3a3038'); c.restore(); }
  if (g.wear === 'cape') cape(c, br);
  if (!bird) { ell(c, 52, -13, 21, 15, light(k, 0.1)); if (!go) ell(c, 40, -5, 15, 7, pale); }
  if (!go) { if (mood) { rr(c, -30, -46, 22, 46, 10, k); rr(c, -8, -46, 22, 46, 10, k); } ell(c, -24, -6, 13, 7.5, bird ? '#f39a2b' : pale); ell(c, 2, -6, 13, 7.5, bird ? '#f39a2b' : pale); }
  // the head
  c.save(); c.translate(-14, hy - bark * 7); if (!mood) c.rotate(-0.07 + br * 0.006); if (act != null) c.rotate(A === 'cat' ? Math.sin(act * 5.2) * 0.13 * lim((2.4 - act) * 3) : bark * 0.13); if (g.wear === 'scarf') scarf(c); c.translate(-50, -56);
  const h = head(g, s); c.drawImage(h, -12, -58, 124, 158); if (mood) faceOf(c, g, mood, t % 3.7 < 0.13); else eyesShut(c, g); if (gold) treat(c, 50, 88, 21, t); mouthOf(c, g, gold ? 1 : mood || 1); if (bark > 0.05) { ell(c, 50, 78, 9, 3 + bark * 9, '#7c2233'); ell(c, 50, 81 + bark * 4, 6, 1 + bark * 4, '#ff8a9a'); } c.restore(); c.restore();
  if (act != null) says(c, A, x, y, s, act, flip); zzz(c, x, y, s, mood, t, flip);
}
const barks = a => Math.max(0, ...[0.05, 0.45, 1.05].map(b => (a > b && a < b + 0.26 ? Math.sin((a - b) / 0.26 * Math.PI) : 0)));
// what the whole of it does: how far to the side, how far off the ground, and how much it is squashed
function moves(A, { mood, t, act, go, step }) {
  if (act != null) {
    if (A === 'cat') return [Math.sin(t * 70) * 0.7, 0, 1]; if (A === 'dog') return [0, barks(act) * 6, 1];
    if (A === 'bunny') { const h = act < 1.8 ? Math.sin(act / 0.6 % 1 * Math.PI) : 0; return [0, h * 36, act < 1.8 ? 0.9 + h * 0.16 : 1]; }
    if (A === 'mouse') return [0, Math.abs(Math.sin(act * 9)) * 4 * lim((1.8 - act) * 4), 1]; if (A === 'parrot') return [Math.sin(act * 4.8) * 7, Math.sin(lim(act / 2.6) * TAU - Math.PI / 2) * 27 + 27 + (act > 0.65 && act < 1.95 ? Math.sin((act - 0.65) / 1.3 * Math.PI) * 6 : 0), 1];
    if (['turtle', 'worm', 'crab', 'squirrel'].includes(A)) return [0, 0, 1];
  }
  if (go) return ({ parrot: [0, 30 + Math.sin(t * 9) * 6, 1], fly: [0, 0, 1], turtle: [0, Math.abs(Math.sin(t * 9)) * 2, 1], worm: [0, 0, 1], crab: [0, Math.abs(Math.sin(t * 16)) * 2, 1], bunny: [0, Math.abs(Math.sin(t * 8)) * 24, 1], squirrel: [0, Math.abs(Math.sin(t * 9)) * 16, 1] }[A] || [0, Math.abs(Math.sin(t * 15)) * 3, 1]).map((v, i) => (i === 1 ? v * step : v));
  return [0, mood === 2 && A !== 'crab' ? Math.abs(Math.sin(t * 8)) * 9 : 0, 1];
}
function says(c, A, x, y, s, a, flip) { const w = SAYS[A], from = A === 'crab' ? 2.2 : 0.05, q = (a - from) / 1.1; if (!w || q <= 0 || q >= 1) return; c.save(); c.globalAlpha = Math.min(1, (1 - q) * 3); text(c, w, x + (flip ? 1 : -1) * s * 74, y - s * ((A === 'crab' ? 128 : 98) + q * 16), 9 + s * 11, '#a8466a', { font: DISPLAY, stroke: '#fff', sw: 3.5 }); c.restore(); }
// a fly has it rough: flat as a pancake, off to fly heaven, and then a brand new one drops in as if nothing happened
function splat(c, g, s, a, t) {
  const k = g.fur, d = dark(k, 0.35), gone = lim((a - 1.1) / 0.7);
  if (gone < 1) {
    c.save(); c.globalAlpha = 1 - gone; const z = a < 0.12 ? 0.6 + a / 0.12 * 0.55 : 1 + Math.max(0, 0.15 - (a - 0.12)) , w = Math.sin(a * 30) * 3 * lim(1 - a / 0.9); c.scale(z, z);
    for (const [x, y, r] of [[-58, -7, 9], [66, -4, 8], [-30, 5, 10], [40, 6, 11], [84, -14, 5], [-76, -16, 4]]) ell(c, x, y, r * 1.5, r * 0.8, '#b6d977'); ell(c, 4, -4, 62, 15, '#b6d977'); ell(c, -8, -8, 38, 6, '#d3ec9f');
    for (const q of [-1, 1]) for (let i = 0; i < 3; i++) line(c, [[4 + q * (14 + i * 9), -10], [4 + q * (30 + i * 13), -22 + i * 9], [4 + q * (42 + i * 11) + w, -28 + i * 13 + w]], d, 3.6);
    for (const q of [-1, 1]) ell(c, 24 + q * 6, -13 + q * 7, 42, 9, 'rgba(214,238,250,.85)', q * 0.22); ell(c, 24, -9, 30, 10, k); for (const x of [16, 28, 40]) line(c, [[x, -17], [x + 2, -1]], light(k, 0.28), 5); ell(c, -22, -11, 25, 13, dark(k, 0.12));
    for (const x of [-35, -11]) { ell(c, x, -15, 13, 11, '#8c1836'); ell(c, x, -16, 11, 9, '#dc3a45'); for (const q of [-1, 1]) line(c, [[x - 5, -16 - q * 5], [x + 5, -16 + q * 5]], '#fff', 3.2); } ell(c, -23, -1, 5, 3, '#7c2233'); ell(c, -21, 2, 4, 4, '#ff8a9a');
    if (a < 0.3) for (let i = 0; i < 9; i++) { const q = Math.PI * (1 + (i + 0.5) / 9), r = 50 + a * 120; line(c, [[Math.cos(q) * r, Math.sin(q) * r * 0.8 - 6], [Math.cos(q) * (r + 20), Math.sin(q) * (r + 20) * 0.8 - 6]], '#ffd23e', 5); }
    c.restore();
  }
  // off it goes, with a halo
  if (a > 0.6 && a < 2.1) { const q = (a - 0.6) / 1.5; c.save(); c.globalAlpha = Math.sin(q * Math.PI) * 0.6; c.translate(Math.sin(a * 5) * 8, -14 - q * 62); c.scale(0.62, 0.62); small(c, { ...g, fur: '#dfe8f5', wear: '' }, s, { mood: 2, t, br: 0, act: null }); c.beginPath(); c.ellipse(-30, -90, 20, 6, 0, 0, TAU); c.strokeStyle = '#ffd23e'; c.lineWidth = 5; c.stroke(); c.restore(); }
  if (a > 1.9) { const q = ease((a - 1.9) / 1.3); c.save(); c.globalAlpha = lim((a - 1.9) * 5); ell(c, 8, 0, 74 * q, 7, 'rgba(67,18,31,.2)'); c.translate(210 * (1 - q), -64 * (1 - q) + Math.sin(q * TAU) * 26); small(c, g, s, { mood: a > 3 ? 2 : 1, t, br: 0, act: null }); c.restore(); }
}
function zzz(c, x, y, s, mood, t, flip) {
  if (!mood) for (let i = 0; i < 2; i++) { const q = (t * 0.45 + i * 0.5) % 1; c.globalAlpha = Math.sin(q * Math.PI) * 0.9; text(c, 'z', x + (flip ? 1 : -1) * s * (52 + q * 14), y - s * (70 + q * 46), 11 + s * 12 * (0.5 + q), '#8478b8', { font: DISPLAY, stroke: '#fff', sw: 3 }); c.globalAlpha = 1; }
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
  constructor(shift) { this.shift = shift; this.g = pet(); this.lift = SMALL[this.g?.animal]?.tall || 0; this.left = shift.teach || shift.calm ? 0 : 2; this.next = 18 + Math.random() * 25; this.awake = 0; this.gold = 0; this.t = 0; this.trip = 0; this.act = null; this.paid = false; }
  // a family pet cannot be on the counter and in the line at the same time
  get here() { return !!this.g && !(this.g.from && this.shift.guests.some(q => q.g.id === this.g.from)); }
  // there is a coin to take: on the way back already, or waiting with it
  get has() { return this.gold > 0 || (this.trip > 0 && this.trip < 1.5 && !this.paid); }
  get dead() { return this.g?.animal === 'fly' && this.act != null; } // no hearts for that
  update(dt) {
    if (!this.g || !dt) return ''; this.t += dt; this.awake = Math.max(0, this.awake - dt); if (this.act != null && (this.act += dt) > actTime(this.g)) this.act = null;
    if (this.trip > 0) {
      if (!this.here) { if (!this.paid) this.left++; this.trip = 0; this.paid = false; this.next = 25; return ''; } // its family just walked in: another time
      this.trip = Math.max(0, this.trip - dt); if (this.trip) return ''; if (!this.paid) { this.gold = 9; return 'found'; } this.paid = false; this.next = 25; return this.tap().trick ? 'home' : '';
    } else if (this.gold > 0) { if (!this.here) return ''; this.gold = Math.max(0, this.gold - dt); if (!this.gold) this.next = 25; }
    else if (this.left && this.here && this.act == null && (this.next -= dt) <= 0) { this.left--; this.trip = TRIP; this.next = 30 + Math.random() * 25; return 'off'; }
    return '';
  }
  // how far it is from its spot. far = how far the edge of the screen is
  where(far) { if (!this.trip) return [0, 0]; const a = TRIP - this.trip, q = a < 1.7 ? ease((a - 0.35) / 1.1) : 1 - ease((a - 1.8) / 1.6), air = ['parrot', 'fly'].includes(this.g.animal); return [far * q, air ? -34 * Math.sin(q * Math.PI / 2) : 0]; }
  // null: nobody there. trick: it starts to show off. A fly with a coin in its arms is left in peace
  tap() {
    if (!this.here || (this.trip && !this.has && !this.paid)) return null; const coins = this.has ? 5 + S.lvl : 0; this.gold = 0; if (this.trip) { this.paid = true; return { coins, trick: false }; }
    this.awake = 2.4; const trick = this.act == null && !(coins && this.g.animal === 'fly'); if (trick) { this.act = 0; this.awake = actTime(this.g) + 0.6; } return { coins, trick };
  }
  draw(c, x, y, s, far = 160) { if (!this.here) return; const [dx, dy] = this.where(far), off = this.trip > 0, a = TRIP - this.trip; petArt(c, this.g, x + dx, y, s, { high: -dy / s, mood: off ? (this.paid ? 2 : 1) : this.awake > 0 ? 2 : this.gold > 0 ? 1 : 0, t: this.t, act: this.act, go: off && a > 0.35, step: lim(Math.min(a - 0.35, this.trip) / 0.3), flip: off && a < 1.75 && this.g.animal !== 'crab', gold: this.has }); }
}
