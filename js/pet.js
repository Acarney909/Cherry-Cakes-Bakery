// The shop pet: a cat, a dog, a bunny, or somebody from the family. It naps on the counter, wears outfits, and now and then finds a coin.
import { TAU, INK, dark, light, ell, rr, line, curve, poly, heart, star, coin, text, sprite, DISPLAY } from './draw.js';
import { S } from './store.js';
import { critterHead, eyesShut, mouthOf, faceOf, dress } from './art-people.js';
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
function head(g, z) {
  const key = [g.animal, g.fur, g.wear, Math.round(z * 40)].join(); if (!heads.has(key)) { if (heads.size > 24) heads.clear(); heads.set(key, sprite(124, 124, Math.max(0.6, z * Math.min(3, window.devicePixelRatio || 2) * 1.15), c => { c.translate(12, 24); if (SMALL[g.animal]) { SMALL[g.animal].head(c, g.fur); dress(c, g); } else critterHead(c, g); if (g.wear === 'party') { poly(c, [[34, 26], [66, 26], [50, -20]], '#5fb7e0'); for (const [x, y] of [[43, 18], [56, 14], [49, 2], [51, 22]]) ell(c, x, y, 2.8, 2.8, '#ffd23e'); ell(c, 50, -18, 6, 6, '#ff6f91'); } })); } return heads.get(key);
}
const scarf = c => { ell(c, 0, 30, 29, 10, '#4faa84'); rr(c, 8, 30, 15, 27, 5, '#4faa84'); rr(c, 8, 40, 15, 5, 0, '#fff'); };
const cape = (c, br) => { c.beginPath(); c.moveTo(-14, -34 - br); c.bezierCurveTo(8, -72 - br, 50, -72 - br, 76, -42 - br); c.quadraticCurveTo(70, -22, 78, -8); c.quadraticCurveTo(54, -18, 40, -8); c.quadraticCurveTo(20, -20, -6, -10); c.closePath(); c.fillStyle = '#d5304c'; c.fill(); star(c, 34, -36 - br, 12, '#ffd23e'); };
// the ones from the pet shelf are not shaped like a cat, so each brings its own head (in a box of 100 by 100) and body (lying on y = 0).
// at = where the middle of the head goes when it is awake and when it sleeps, and how big it is. cape = where a cape goes, and how big
const cheeks = c => { for (const x of [24, 76]) ell(c, x, 67, 6, 4, 'rgba(240,80,100,.3)'); };
const SMALL = {
  turtle: { at: [-38, -46, -40, -29, 0.84], cape: [6, -8, 0.92],
    head: (c, k) => { ell(c, 50, 58, 34, 31, k); for (const [x, y, r] of [[38, 33, 4.5], [50, 30, 3.5], [61, 34, 4]]) ell(c, x, y, r, r * 0.8, dark(k, 0.18)); ell(c, 50, 74, 20, 11, light(k, 0.35)); for (const x of [47, 53]) ell(c, x, 64, 1.3, 1.6, dark(k, 0.5)); cheeks(c); },
    body: (c, k, { t, mood, br }) => { poly(c, [[80, -12], [100, -5 + Math.sin(t * 3) * 3], [80, -2]], k); for (const [x, a] of [[70, 0.25], [6, -0.25]]) ell(c, x + (mood === 2 ? Math.sin(t * 12 + x) * 3 : 0), -5, 15, 9, dark(k, 0.1), a); const y = -9 - br * 0.5; c.beginPath(); c.moveTo(-18, y); c.bezierCurveTo(-14, y - 74, 88, y - 74, 92, y); c.closePath(); c.fillStyle = '#8a5f3a'; c.fill(); c.save(); c.clip(); for (const [a, b, r] of [[37, -47, 17], [6, -30, 14], [68, -30, 14], [37, -14, 14], [-14, -10, 11], [90, -10, 11]]) { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(a + Math.cos(i * TAU / 6) * r, b + Math.sin(i * TAU / 6) * r * 0.86); c.closePath(); c.fillStyle = '#a9794a'; c.fill(); } curve(c, 2, -44, 14, -60, 34, -61, '#c9995f', 4); c.restore(); rr(c, -24, y - 5, 122, 10, 5, '#6d4a2c'); } },
  mouse: { at: [-14, -54, -14, -34, 0.88], cape: [4, 0, 0.88],
    head: (c, k) => { for (const x of [18, 82]) { ell(c, x, 26, 21, 21, dark(k, 0.1)); ell(c, x, 27, 14, 14, '#f6b3bb'); } ell(c, 50, 58, 33, 30, k); ell(c, 50, 72, 14, 10, light(k, 0.6)); for (const q of [-1, 1]) for (const y of [66, 71]) line(c, [[50 + q * 15, y], [50 + q * 37, y - 3 + (y - 66) * 1.6]], dark(k, 0.25), 1.5); ell(c, 50, 65, 5, 4, '#ef7f90'); cheeks(c); },
    body: (c, k, { t, mood, br }) => { c.beginPath(); c.moveTo(56, -8); c.bezierCurveTo(104, 2, 78, -34 + Math.sin(t * 2) * 5, 106, -44 + Math.sin(t * 2.4) * 6); c.strokeStyle = '#e88f9b'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(); c.beginPath(); c.moveTo(-22, 0); c.bezierCurveTo(-28, -44 - br, 22, -56 - br, 46, -46 - br); c.bezierCurveTo(76, -34 - br, 74, 0, 58, 0); c.closePath(); c.fillStyle = k; c.fill(); ell(c, 44, -12, 17, 13, light(k, 0.12)); ell(c, 34, -3.5, 13, 5, '#f3a9b2'); if (mood) for (const x of [-22, 2]) rr(c, x - 7, -36, 15, 34, 7, k); for (const x of [-23, 2]) ell(c, x, -4, 9, 5, '#f3a9b2'); } },
  squirrel: { at: [-14, -58, -14, -37, 0.92], cape: [2, 0, 0.9],
    head: (c, k) => { for (const q of [-1, 1]) { poly(c, [[50 + q * 12, 34], [50 + q * 33, 0], [50 + q * 36, 46]], k); poly(c, [[50 + q * 18, 34], [50 + q * 30, 13], [50 + q * 32, 42]], '#f3b8a0'); line(c, [[50 + q * 33, 2], [50 + q * 36, -7]], dark(k, 0.25), 4); } ell(c, 50, 57, 34, 31, k); ell(c, 34, 68, 15, 12, light(k, 0.72)); ell(c, 66, 68, 15, 12, light(k, 0.72)); ell(c, 50, 72, 13, 11, light(k, 0.72)); rr(c, 45, 78, 10, 8, 2, '#fff'); line(c, [[50, 79], [50, 85]], '#d8c4bd', 1.2); ell(c, 50, 63, 4.6, 3.5, '#3a1822'); cheeks(c); },
    body: (c, k, { t, mood, br }) => { const w = Math.sin(t * 1.9) * 3, d = dark(k, 0.14); for (const [a, b, r] of [[72, -18, 21], [86, -44, 24], [80 + w, -74, 25], [62 + w, -92, 17]]) ell(c, a, b, r, r, d); for (const [a, b, r] of [[72, -20, 13], [85, -45, 15], [79 + w, -73, 16], [63 + w, -90, 9]]) ell(c, a, b, r, r, light(k, 0.3)); c.beginPath(); c.moveTo(-20, 0); c.bezierCurveTo(-28, -48 - br, 18, -66 - br, 46, -54 - br); c.bezierCurveTo(80, -42 - br, 78, 0, 60, 0); c.closePath(); c.fillStyle = k; c.fill(); ell(c, 46, -13, 19, 14, light(k, 0.1)); ell(c, 36, -4, 15, 6, light(k, 0.55)); if (mood) for (const x of [-24, -2]) rr(c, x - 6, -40, 16, 38, 8, k); const n = mood ? -14 : -7; ell(c, -36, n, 8, 9.5, '#c98a4a'); ell(c, -36, n - 7, 9.5, 5, '#7c4a2c'); line(c, [[-36, n - 11], [-35, n - 16]], '#7c4a2c', 2.6); for (const x of [-24, 0]) ell(c, x, -5, 11, 6.5, light(k, 0.4)); } },
  parrot: { at: [-6, -76, -6, -60, 0.8], cape: [-4, -4, 0.86],
    head: (c, k) => { for (const [x, y, a, h] of [[42, 20, -0.4, '#ffd23e'], [50, 15, 0, '#5fb7e0'], [58, 20, 0.4, '#ffd23e']]) ell(c, x, y, 5.5, 14, h, a); ell(c, 50, 56, 35, 33, k); for (const x of [35, 65]) ell(c, x, 56, 13.5, 14.5, '#fff8ee'); c.beginPath(); c.moveTo(38, 62); c.quadraticCurveTo(50, 50, 62, 62); c.quadraticCurveTo(62, 76, 49, 86); c.quadraticCurveTo(50, 78, 42, 74); c.quadraticCurveTo(37, 70, 38, 62); c.closePath(); c.fillStyle = '#3b3340'; c.fill(); curve(c, 43, 64, 49, 58, 56, 63, '#6b6072', 3); },
    body: (c, k, { t, mood, br }) => { const f = mood === 2 ? Math.sin(t * 16) * 0.5 : 0; for (const [a, b] of [['#3f7fc9', 0], ['#ffd23e', 7], [dark(k, 0.15), 14]]) line(c, [[34, -20], [88 - b, -6 + b * 0.2 + Math.sin(t * 2) * 2]], a, 11); ell(c, 8, -34 - br * 0.5, 32, 34 + br * 0.5, k); ell(c, -6, -28, 18, 24, light(k, 0.35)); c.save(); c.translate(24, -52); c.rotate(-0.35 - f); ell(c, 6, 20, 14, 29, '#3f7fc9'); ell(c, 5, 13, 13, 19, '#ffd23e'); ell(c, 4, 7, 13, 14, dark(k, 0.12)); c.restore(); for (const x of [-6, 12]) for (const q of [-5, 0, 5]) line(c, [[x, -4], [x + q, 0]], '#8a7f88', 4); } },
  worm: { at: [-30, -44, -34, -22, 0.7], cape: [4, 2, 0.74],
    head: (c, k) => { ell(c, 50, 57, 35, 33, k); curve(c, 24, 38, 50, 27, 76, 38, dark(k, 0.12), 3); curve(c, 33, 31, 50, 23, 67, 31, dark(k, 0.12), 2.6); ell(c, 50, 76, 15, 8, light(k, 0.3)); cheeks(c); },
    body: (c, k, { t, mood, br }) => { const P = [], w = mood ? 10 : 6; for (let i = 0; i <= 34; i++) { const q = i / 34; P.push([96 - q * 126, -13 - Math.max(0, Math.sin(q * Math.PI * 2.1 + 0.3 + (mood ? t * (mood === 2 ? 9 : 3) : 0))) * (w + 9 * (1 - q)) - (q > 0.8 ? (q - 0.8) * (mood ? 120 : 24) : 0)]); } P.forEach(([x, y], i) => ell(c, x, y, i < 5 ? 7 + i * 1.3 : 13.5, i < 5 ? 7 + i * 1.3 : 13.5, k)); for (let i = 5; i < 33; i += 3) { const [x, y] = P[i]; curve(c, x, y - 12, x - 4, y, x, y + 12, dark(k, 0.13), 2.2); } for (const i of [17, 18, 19, 20, 21]) ell(c, ...P[i], 14.5, 14.5, light(k, 0.32)); } },
  fly: { at: [-30, -44, -32, -30, 0.72], cape: [6, -2, 0.72], hover: true,
    head: (c, k) => { for (const q of [-1, 1]) { curve(c, 50 + q * 8, 30, 50 + q * 12, 16, 50 + q * 22, 12, dark(k, 0.3), 3.4); ell(c, 50 + q * 23, 11.5, 3.6, 3.6, dark(k, 0.3)); } ell(c, 50, 57, 34, 31, k); for (const q of [-1, 1]) { ell(c, 50 + q * 21, 50, 19, 21, '#a32442', q * 0.2); ell(c, 50 + q * 21, 49, 16.5, 18.5, '#e0564f', q * 0.2); for (const [a, b] of [[-6, -9], [2, -12], [8, -6], [-9, 0], [9, 4], [-6, 8], [2, 11]]) ell(c, 50 + q * 21 + a, 49 + b, 1.9, 1.9, 'rgba(163,36,66,.55)'); } },
    body: (c, k, { t, mood, br }) => { const d = dark(k, 0.35), f = mood ? Math.sin(t * 60) * 0.32 : 0; for (let i = 0; i < 3; i++) { const x = -8 + i * 18, y = mood ? 6 : 0; line(c, [[x, -16], [x - 7, -5], [x - 11, y]], d, 3.4); line(c, [[x + 6, -16], [x + 13, -5], [x + 17, y]], d, 3.4); } ell(c, 52, -24 - br * 0.4, 34, 19, k, 0.12); c.save(); c.beginPath(); c.ellipse(52, -24 - br * 0.4, 34, 19, 0.12, 0, TAU); c.clip(); for (const x of [38, 56, 74]) rr(c, x, -50, 7, 56, 0, light(k, 0.28)); c.restore(); ell(c, 8, -28, 23, 21, dark(k, 0.12)); curve(c, -4, -40, 6, -47, 18, -43, light(k, 0.35), 3.4); for (const [r, a] of [[-0.42, 0.62], [-0.12, 0.85]]) { c.save(); c.translate(14, -42); c.rotate(r + f); ell(c, 34, -5, 38, 13, `rgba(214,238,250,${a})`); curve(c, 6, -4, 32, -12, 62, -6, 'rgba(120,160,190,.6)', 1.6); curve(c, 8, -2, 34, 0, 58, 0, 'rgba(120,160,190,.5)', 1.4); c.restore(); } } },
};
function small(c, g, s, mood, t, br) {
  const q = SMALL[g.animal], [ax, ay, bx, by, z] = q.at; if (q.hover && mood) c.translate(Math.sin(t * 2.3) * 5, -16 + Math.sin(t * 5) * 5); q.body(c, g.fur, { t, mood, br });
  if (g.wear === 'cape') { const [x, y, k] = q.cape; c.save(); c.translate(x, y); c.scale(k, k); cape(c, br); c.restore(); }
  c.save(); c.translate(mood ? ax : bx, mood ? ay : by + br * 0.4); if (!mood) c.rotate(-0.07 + br * 0.006); c.scale(z, z); if (g.wear === 'scarf') scarf(c); c.translate(-50, -56); c.drawImage(head(g, s), -12, -24, 124, 124); if (mood) faceOf(c, g, mood, t % 3.7 < 0.13); else eyesShut(c, g); mouthOf(c, g, mood || 1); c.restore();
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
  const h = head(g, s); c.drawImage(h, -12, -24, 124, 124); if (mood) faceOf(c, g, mood, t % 3.7 < 0.13); else eyesShut(c, g); mouthOf(c, g, mood || 1); c.restore(); c.restore();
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
export const petPic = (g, z, mood = 1, w = z) => { const v = sprite(w, z, 3, c => petArt(c, g, w * (g.animal === 'squirrel' ? 0.42 : 0.47), z * 0.93, z / (g.animal === 'squirrel' ? 146 : 136), { mood, t: 1 })); v.className = 'wide'; return v; };
// only its shape, for one that has not moved in yet
export const petShade = (g, z, w = z) => { const v = petPic(g, z, 1, w), c = v.getContext('2d'); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#b9a7ae'; c.fillRect(0, 0, w, z); return v; };

// what it is up to during a shift. It sleeps, and up to twice a shift it wakes up with something shiny
export class Nap {
  constructor(shift) { this.shift = shift; this.g = pet(); this.left = shift.teach || shift.calm ? 0 : 2; this.next = 18 + Math.random() * 25; this.awake = 0; this.gold = 0; this.t = 0; this.hop = 0; }
  // a family pet cannot be on the counter and in the line at the same time
  get here() { return !!this.g && !(this.g.from && this.shift.guests.some(q => q.g.id === this.g.from)); }
  update(dt) { if (!this.g || !dt) return ''; this.t += dt; this.awake = Math.max(0, this.awake - dt); if (this.gold > 0) { this.gold = Math.max(0, this.gold - dt); if (!this.gold) this.next = 25; } else if (this.left && this.here && (this.next -= dt) <= 0) { this.left--; this.gold = 9; this.next = 30 + Math.random() * 25; return 'found'; } return ''; }
  tap() { if (!this.here) return null; this.awake = 2.4; if (this.gold > 0) { this.gold = 0; return { coins: 5 + S.lvl }; } return { coins: 0 }; }
  draw(c, x, y, s) { if (!this.here) return; const m = this.gold > 0 || this.awake > 0 ? 2 : 0; petArt(c, this.g, x, y, s, { mood: this.gold > 0 && !this.awake ? 1 : m, t: this.t }); if (this.gold > 0) { const b = Math.sin(this.t * 6) * 3; ell(c, x + 4, y - 58 * s - 25 + b, 17, 17, 'rgba(255,230,120,.55)'); coin(c, x + 4, y - 58 * s - 25 + b, 11.5); } }
}
