// The shop pet: a cat, a dog, a bunny, or somebody from the family. It naps on the counter, wears outfits, and now and then finds a coin.
import { TAU, INK, dark, light, ell, rr, line, curve, poly, heart, star, coin, text, sprite, DISPLAY } from './draw.js';
import { S } from './store.js';
import { critterHead, eyesShut, mouthOf, faceOf, dress, seat } from './art-people.js';
import { CLOTH, RARE } from './people.js';

export const KINDS = { cat: 'Cat', dog: 'Dog', bunny: 'Bunny' };
export const kindName = k => KINDS[k] || RARE[k]?.[0] || 'Friend';
// what it says when it is petted
export const voice = g => ({ mouse: 'squeak', squirrel: 'squeak', parrot: 'chirp', fly: 'buzz' }[g?.animal] || 'purr');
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
  const key = [g.animal, g.fur, g.wear, Math.round(z * 40), part].join(); if (!heads.has(key)) { if (heads.size > 24) heads.clear(); heads.set(key, sprite(124, 138, Math.max(0.6, z * Math.min(3, window.devicePixelRatio || 2) * 1.15), c => { c.translate(12, 38); if (SMALL[g.animal]) { if (part !== 'hat') SMALL[g.animal].head(c, g.fur); if (part !== 'head') dress(c, { ...g, skull: SMALL[g.animal].skull, specs: SMALL[g.animal].specs }); } else critterHead(c, g); if (g.wear === 'party' && part !== 'head') seat(c, { ...g, skull: SMALL[g.animal]?.skull }, 'party', () => { poly(c, [[34, 26], [66, 26], [50, -20]], '#5fb7e0'); for (const [x, y] of [[43, 18], [56, 14], [49, 2], [51, 22]]) ell(c, x, y, 2.8, 2.8, '#ffd23e'); ell(c, 50, -18, 6, 6, '#ff6f91'); }); })); } return heads.get(key);
}
const scarf = c => { ell(c, 0, 30, 29, 10, '#4faa84'); rr(c, 8, 30, 15, 27, 5, '#4faa84'); rr(c, 8, 40, 15, 5, 0, '#fff'); };
const cape = (c, br) => { c.beginPath(); c.moveTo(-14, -34 - br); c.bezierCurveTo(8, -72 - br, 50, -72 - br, 76, -42 - br); c.quadraticCurveTo(70, -22, 78, -8); c.quadraticCurveTo(54, -18, 40, -8); c.quadraticCurveTo(20, -20, -6, -10); c.closePath(); c.fillStyle = '#d5304c'; c.fill(); star(c, 34, -36 - br, 12, '#ffd23e'); };
// the ones from the pet shelf are not shaped like a cat, so each brings its own head (in a box of 100 by 100) and body (lying on y = 0).
// at = where the middle of the head goes when it is awake and when it sleeps, and how big it is. cape = where a cape goes, and how big
const cheeks = c => { for (const x of [24, 76]) ell(c, x, 67, 6, 4, 'rgba(240,80,100,.3)'); };
const SMALL = {
  turtle: { at: [-38, -46, -40, -29, 0.84], cape: [6, -8, 0.92], skull: [50, 58, 34, 31],
    head: (c, k) => { ell(c, 50, 58, 34, 31, k); for (const [x, y, r] of [[38, 33, 4.5], [50, 30, 3.5], [61, 34, 4]]) ell(c, x, y, r, r * 0.8, dark(k, 0.18)); ell(c, 50, 74, 20, 11, light(k, 0.35)); for (const x of [47, 53]) ell(c, x, 64, 1.3, 1.6, dark(k, 0.5)); cheeks(c); },
    body: (c, k, { t, mood, br }) => { poly(c, [[80, -12], [100, -5 + Math.sin(t * 3) * 3], [80, -2]], k); for (const [x, a] of [[70, 0.25], [6, -0.25]]) ell(c, x + (mood === 2 ? Math.sin(t * 12 + x) * 3 : 0), -5, 15, 9, dark(k, 0.1), a); const y = -9 - br * 0.5; c.beginPath(); c.moveTo(-18, y); c.bezierCurveTo(-14, y - 74, 88, y - 74, 92, y); c.closePath(); c.fillStyle = '#8a5f3a'; c.fill(); c.save(); c.clip(); for (const [a, b, r] of [[37, -47, 17], [6, -30, 14], [68, -30, 14], [37, -14, 14], [-14, -10, 11], [90, -10, 11]]) { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(a + Math.cos(i * TAU / 6) * r, b + Math.sin(i * TAU / 6) * r * 0.86); c.closePath(); c.fillStyle = '#a9794a'; c.fill(); } curve(c, 2, -44, 14, -60, 34, -61, '#c9995f', 4); c.restore(); rr(c, -24, y - 5, 122, 10, 5, '#6d4a2c'); } },
  mouse: { at: [-14, -54, -14, -34, 0.88], cape: [4, 0, 0.88], skull: [50, 58, 33, 30],
    head: (c, k) => { for (const x of [18, 82]) { ell(c, x, 26, 21, 21, dark(k, 0.1)); ell(c, x, 27, 14, 14, '#f6b3bb'); } ell(c, 50, 58, 33, 30, k); ell(c, 50, 72, 14, 10, light(k, 0.6)); for (const q of [-1, 1]) for (const y of [66, 71]) line(c, [[50 + q * 15, y], [50 + q * 37, y - 3 + (y - 66) * 1.6]], dark(k, 0.25), 1.5); ell(c, 50, 65, 5, 4, '#ef7f90'); cheeks(c); },
    body: (c, k, { t, mood, br }) => { c.beginPath(); c.moveTo(56, -8); c.bezierCurveTo(104, 2, 78, -34 + Math.sin(t * 2) * 5, 106, -44 + Math.sin(t * 2.4) * 6); c.strokeStyle = '#e88f9b'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(); c.beginPath(); c.moveTo(-22, 0); c.bezierCurveTo(-28, -44 - br, 22, -56 - br, 46, -46 - br); c.bezierCurveTo(76, -34 - br, 74, 0, 58, 0); c.closePath(); c.fillStyle = k; c.fill(); ell(c, 44, -12, 17, 13, light(k, 0.12)); ell(c, 34, -3.5, 13, 5, '#f3a9b2'); if (mood) for (const x of [-22, 2]) rr(c, x - 7, -36, 15, 34, 7, k); for (const x of [-23, 2]) ell(c, x, -4, 9, 5, '#f3a9b2'); } },
  // sits up on its haunches with an acorn in its paws and the tail curled up behind. Asleep, it is a ball under its own tail
  squirrel: { at: [-4, -75, -20, -31, 0.84], cape: [-27, 4, 0.88], behind: true, tall: 62, skull: [50, 59, 34, 31], specs: [17, 55, 13],
    head: (c, k) => {
      const d = dark(k, 0.2), cream = '#fff1de';
      for (const q of [-1, 1]) { c.save(); c.translate(50 + q * 23, 29); c.rotate(q * 0.3); for (const a of [-0.34, 0, 0.34]) line(c, [[a * 8, -12], [a * 24, -23 + Math.abs(a) * 10]], d, 3); ell(c, 0, 0, 10.5, 16, k); ell(c, 0, 2, 5.8, 10.5, '#f5b7a6'); c.restore(); }
      c.beginPath(); c.moveTo(50, 27); c.bezierCurveTo(70, 27, 82, 40, 85, 57); c.bezierCurveTo(90, 78, 70, 90, 50, 90); c.bezierCurveTo(30, 90, 10, 78, 15, 57); c.bezierCurveTo(18, 40, 30, 27, 50, 27); c.closePath(); c.fillStyle = k; c.fill();
      c.save(); c.clip(); for (const q of [-1, 1]) { ell(c, 50 + q * 19, 54, 14.5, 15.5, cream, q * 0.15); ell(c, 50 + q * 21, 79, 21, 15, cream); } ell(c, 50, 78, 15, 15, cream); curve(c, 50, 24, 50, 34, 50, 42, d, 5); for (const q of [-1, 1]) curve(c, 50 + q * 8, 26, 50 + q * 8, 32, 50 + q * 6, 37, d, 3); c.restore();
      for (const x of [22, 78]) ell(c, x, 72, 7, 4.8, 'rgba(245,105,120,.42)'); rr(c, 46, 77, 8, 7, 2.4, '#fff'); line(c, [[50, 78], [50, 83]], '#e2cfc6', 1.2); ell(c, 50, 67.5, 4.4, 3.4, '#7a3a34'); ell(c, 49, 66.5, 1.4, 0.9, '#c98a84');
    },
    // big, dark and wet, like the real thing
    eyes: (c, k, mood, blink) => { for (const q of [-1, 1]) { const x = 50 + q * 17; if (!mood || blink) curve(c, x - 8, 55, x, 62, x + 8, 55, '#3a1822', 3.4); else if (mood === 2) curve(c, x - 8, 58, x, 46, x + 8, 58, '#3a1822', 3.8); else { ell(c, x, 55, 9.4, 11, '#2a1210'); ell(c, x, 60, 6.4, 4.8, '#7a4326'); ell(c, x, 56.5, 6.2, 6.6, '#2a1210'); ell(c, x - 2.6, 50.5, 3.7, 4, '#fff'); ell(c, x + 3.4, 59.5, 1.8, 1.9, '#fff'); } } },
    body: (c, k, { t, mood, br, cape }) => {
      const d = dark(k, 0.16), glow = light(k, 0.32), cream = '#fff1de';
      if (!mood) { ell(c, 14, -23 - br * 0.6, 50, 24 + br * 0.6, k); curve(c, 6, -40 - br, 30, -48 - br, 50, -34 - br, light(k, 0.14), 6); c.save(); c.translate(24, 6); cape?.(); c.restore(); return; }
      const w = Math.sin(t * 1.9) * 3, m = Math.sin(t * (mood === 2 ? 12 : 2.4)) * (mood === 2 ? 2 : 0.8);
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
    body: (c, k, { t, mood, br }) => { const f = mood === 2 ? Math.sin(t * 16) * 0.5 : 0; for (const [a, b] of [['#3f7fc9', 0], ['#ffd23e', 7], [dark(k, 0.15), 14]]) line(c, [[34, -20], [88 - b, -6 + b * 0.2 + Math.sin(t * 2) * 2]], a, 11); ell(c, 8, -34 - br * 0.5, 32, 34 + br * 0.5, k); ell(c, -6, -28, 18, 24, light(k, 0.35)); c.save(); c.translate(24, -52); c.rotate(-0.35 - f); ell(c, 6, 20, 14, 29, '#3f7fc9'); ell(c, 5, 13, 13, 19, '#ffd23e'); ell(c, 4, 7, 13, 14, dark(k, 0.12)); c.restore(); for (const x of [-6, 12]) for (const q of [-5, 0, 5]) line(c, [[x, -4], [x + q, 0]], '#8a7f88', 4); } },
  // no face, just a round end. It inches along, a little even in its sleep: bunches up in the middle, stretches out again, and noses about with its front
  worm: { at: [-29, -32, -34, -16, 0.5], cape: [-22, 10, 0.66], blank: true,
    back: (t, mood) => { const { v, dx } = SMALL.worm.inch(t, mood), tail = 94 - v * 30; return [tail + ((mood ? -29 : -34) + dx - tail) * 0.4, -v * 34]; }, // a cape rides on the hump skull: [50, 57, 34, 33],
    inch: (t, mood) => { const v = (0.5 - 0.5 * Math.cos(t * (mood === 2 ? 7 : mood ? 2.6 : 1.2))) * (mood ? 1 : 0.5); return { v, dx: v * 13 - 5, dy: mood ? Math.sin(t * (mood === 2 ? 7 : 2.6) + 0.9) * 5 : 0, turn: mood ? Math.sin(t * (mood === 2 ? 5 : 1.3)) * 0.2 : 0 }; },
    head: (c, k) => { ell(c, 50, 57, 34, 33, k); ell(c, 38, 42, 10, 6.5, light(k, 0.45), -0.5); },
    body: (c, k, { t, mood, br }) => {
      const { v, dx, dy } = SMALL.worm.inch(t, mood), P = [], N = 40, tail = 94 - v * 30, nose = mood ? [-29 + dx, -32 + dy] : [-34 + dx, -16];
      for (let i = 0; i <= N; i++) { const q = i / N, x = tail + (nose[0] - tail) * q, lift = Math.max(0, (q - 0.76) / 0.24), hump = Math.sin(Math.min(1, q / 0.8) * Math.PI) ** 2 * (5 + v * 34), r = (i < 7 ? 6.5 + i * 1.1 : 14) + Math.sin(q * 15 + t * (mood ? 5 : 2)) * 0.9; P.push([x, -r - hump + (nose[1] + r) * lift * lift * (3 - 2 * lift), r]); }
      P.forEach(([x, y, r]) => ell(c, x, y, r, r, k)); for (let i = 22; i <= 27; i++) ell(c, P[i][0], P[i][1], P[i][2] + 0.8, P[i][2] + 0.8, light(k, 0.32));
      for (let i = 4; i < N - 3; i += 3) { const [x, y, r] = P[i], [a, b] = P[i + 1], n = Math.hypot(a - x, b - y) || 1, u = (a - x) / n, w = (b - y) / n; curve(c, x - w * r * 0.92, y + u * r * 0.92, x - u * 4, y - w * 4, x + w * r * 0.92, y - u * r * 0.92, dark(k, i > 21 && i < 28 ? 0.02 : 0.13), 2); }
    } },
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
    body: (c, k, { t, mood, br }) => { const d = dark(k, 0.35), f = mood ? Math.sin(t * 60) * 0.32 : 0; for (let i = 0; i < 3; i++) { const x = -8 + i * 18, y = mood ? 6 : 0; line(c, [[x, -16], [x - 7, -5], [x - 11, y]], d, 3.4); line(c, [[x + 6, -16], [x + 13, -5], [x + 17, y]], d, 3.4); } ell(c, 52, -24 - br * 0.4, 34, 19, k, 0.12); c.save(); c.beginPath(); c.ellipse(52, -24 - br * 0.4, 34, 19, 0.12, 0, TAU); c.clip(); for (const x of [38, 56, 74]) rr(c, x, -50, 7, 56, 0, light(k, 0.28)); c.restore(); ell(c, 8, -28, 23, 21, dark(k, 0.12)); curve(c, -4, -40, 6, -47, 18, -43, light(k, 0.35), 3.4); for (const [r, a] of [[-0.42, 0.62], [-0.12, 0.85]]) { c.save(); c.translate(14, -42); c.rotate(r + f); ell(c, 34, -5, 38, 13, `rgba(214,238,250,${a})`); curve(c, 6, -4, 32, -12, 62, -6, 'rgba(120,160,190,.6)', 1.6); curve(c, 8, -2, 34, 0, 58, 0, 'rgba(120,160,190,.5)', 1.4); c.restore(); } } },
};
function small(c, g, s, mood, t, br) {
  const q = SMALL[g.animal], [ax, ay, bx, by, z] = q.at; if (q.hover && mood) c.translate(Math.sin(t * 2.3) * 5, -16 + Math.sin(t * 5) * 5); const cloak = g.wear === 'cape' && (() => { const [x, y, k] = q.cape, on = q.back?.(t, mood) || [0, 0]; c.save(); c.translate(x + on[0], y + on[1]); c.scale(k, k); cape(c, br); c.restore(); }); q.body(c, g.fur, { t, mood, br, cape: (q.behind && cloak) || null });
  if (cloak && !q.behind) cloak();
  const go = q.inch?.(t, mood); c.save(); c.translate((mood ? ax : bx) + (go?.dx || 0), (mood ? ay : by + br * 0.4) + (go?.dy || 0)); if (go) c.rotate(go.turn); if (!mood) c.rotate(-0.07 + br * 0.006); c.scale(z, z); if (g.wear === 'scarf' && (mood || !q.front)) scarf(c); c.translate(-50, -56); const pic = part => c.drawImage(head(g, s, part), -12, -38, 124, 138); pic(q.eyes ? 'head' : ''); if (q.eyes) { q.eyes(c, g.fur, mood, t % 3.7 < 0.13); if (g.wear) pic('hat'); } else if (q.blank) { /* nothing to see */ } else if (mood) faceOf(c, g, mood, t % 3.7 < 0.13); else eyesShut(c, g); c.translate(0, q.mouth || 0); if (!q.blank) mouthOf(c, g, mood || 1); c.restore(); if (!mood && q.front) { q.front(c, g.fur, { t, br }); if (g.wear === 'scarf') { c.save(); curve(c, -47, -13, -22, 1, 6, -13, '#4faa84', 10); c.translate(-6, -9); c.rotate(-0.5); rr(c, 0, 0, 11, 15, 4, '#4faa84'); rr(c, 0, 8, 11, 3.5, 0, '#fff'); c.restore(); } }
}
// x, y = the middle of where it lies. s = 1 makes the head about 100 wide. mood: 0 asleep, 1 awake, 2 delighted
export function petArt(c, g, x, y, s, { mood = 0, t = 0, flip = false } = {}) {
  const k = g.fur, d = dark(k, 0.16), pale = light(k, 0.55), bird = ['duck', 'owl', 'penguin', 'frog'].includes(g.animal), br = Math.sin(t * (mood ? 4 : 1.7)) * (mood ? 1.2 : 2.2), up = mood === 2 ? Math.abs(Math.sin(t * 8)) * 9 : 0, hy = mood ? -58 : -39 + br * 0.4;
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); ell(c, 8, 0, 74, 7, 'rgba(67,18,31,.2)'); c.translate(0, -up);
  if (SMALL[g.animal]) { small(c, g, s, mood, t, br); c.restore(); return zzz(c, x, y, s, mood, t, flip); }
  // the back half: a round body, a tail that sways
  if (!bird && g.animal !== 'bunny') curve(c, 66, -16, 98 + Math.sin(t * 2) * 5, -30 - Math.sin(t * 2) * 5, 88, -56 + Math.sin(t * 2.6) * 6, d, g.animal === 'dog' || g.animal === 'cat' ? 13 : 16); if (g.animal === 'bunny') ell(c, 78, -20, 12, 12, '#fff');
  c.beginPath(); c.moveTo(-20, 0); c.bezierCurveTo(-28, -50 - br, 20, -70 - br, 50, -58 - br); c.bezierCurveTo(88, -46 - br, 86, 0, 66, 0); c.closePath(); c.fillStyle = k; c.fill();
  if (g.animal === 'cat') for (const q of [24, 40, 56]) curve(c, q, -57 - br, q + 5, -46 - br, q + 2, -36 - br, d, 5); if (g.animal === 'panda') { c.save(); c.clip(); ell(c, -4, -20, 30, 50, '#3a3038'); c.restore(); }
  if (g.wear === 'cape') cape(c, br);
  if (!bird) { ell(c, 52, -13, 21, 15, light(k, 0.1)); ell(c, 40, -5, 15, 7, pale); }
  if (mood) { rr(c, -30, -46, 22, 46, 10, k); rr(c, -8, -46, 22, 46, 10, k); } ell(c, -24, -6, 13, 7.5, bird ? '#f39a2b' : pale); ell(c, 2, -6, 13, 7.5, bird ? '#f39a2b' : pale);
  // the head
  c.save(); c.translate(-14, hy); if (!mood) c.rotate(-0.07 + br * 0.006); if (g.wear === 'scarf') scarf(c); c.translate(-50, -56);
  const h = head(g, s); c.drawImage(h, -12, -38, 124, 138); if (mood) faceOf(c, g, mood, t % 3.7 < 0.13); else eyesShut(c, g); mouthOf(c, g, mood || 1); c.restore(); c.restore();
  zzz(c, x, y, s, mood, t, flip);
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
export const petPic = (g, z, mood = 1, w = z) => { const v = sprite(w, z, 3, c => petArt(c, g, w * (g.animal === 'squirrel' ? 0.42 : 0.47), z * 0.93, z / (136 + (g.animal === 'squirrel' ? 10 : 0) + (['party', 'chef', 'gold'].includes(g.wear) ? (['squirrel', 'parrot', 'frog'].includes(g.animal) ? 28 : 14) : 0)), { mood, t: 1 })); v.className = 'wide'; return v; };
// only its shape, for one that has not moved in yet
export const petShade = (g, z, w = z) => { const v = petPic(g, z, 1, w), c = v.getContext('2d'); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#b9a7ae'; c.fillRect(0, 0, w, z); return v; };

// what it is up to during a shift. It sleeps, and up to twice a shift it wakes up with something shiny
export class Nap {
  constructor(shift) { this.shift = shift; this.g = pet(); this.lift = SMALL[this.g?.animal]?.tall || 0; this.left = shift.teach || shift.calm ? 0 : 2; this.next = 18 + Math.random() * 25; this.awake = 0; this.gold = 0; this.t = 0; this.hop = 0; }
  // a family pet cannot be on the counter and in the line at the same time
  get here() { return !!this.g && !(this.g.from && this.shift.guests.some(q => q.g.id === this.g.from)); }
  update(dt) { if (!this.g || !dt) return ''; this.t += dt; this.awake = Math.max(0, this.awake - dt); if (this.gold > 0) { this.gold = Math.max(0, this.gold - dt); if (!this.gold) this.next = 25; } else if (this.left && this.here && (this.next -= dt) <= 0) { this.left--; this.gold = 9; this.next = 30 + Math.random() * 25; return 'found'; } return ''; }
  tap() { if (!this.here) return null; this.awake = 2.4; if (this.gold > 0) { this.gold = 0; return { coins: 5 + S.lvl }; } return { coins: 0 }; }
  draw(c, x, y, s) { if (!this.here) return; const m = this.gold > 0 || this.awake > 0 ? 2 : 0; petArt(c, this.g, x, y, s, { mood: this.gold > 0 && !this.awake ? 1 : m, t: this.t }); if (this.gold > 0) { const b = Math.sin(this.t * 6) * 3; ell(c, x + 4, y - (58 + this.lift) * s - 25 + b, 17, 17, 'rgba(255,230,120,.55)'); coin(c, x + 4, y - (58 + this.lift) * s - 25 + b, 11.5); } }
}
