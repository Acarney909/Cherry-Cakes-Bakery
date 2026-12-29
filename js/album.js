// Cake photos. A photo is kept as { name, r, p, bg, who, date }: what was baked and how it was posed. The picture itself is painted when it is needed.
import { S } from './store.js';
import { INK, DISPLAY, ell, rr, text, heart, star, rnd, sprite } from './draw.js';
import { food, topping } from './art-food.js';
import { person } from './art-people.js';
import { petArt, pet } from './pet.js';
import { view } from './scene.js';
import { TOWNS } from './towns.js';

export const FULL = 40, W = 360, H = 440;
export const SCENES = { shop: 'Bakery', picnic: 'Picnic', hearts: 'Hearts', party: 'Party', stars: 'Starry night' };
export const scenes = () => [...Object.entries(SCENES), ...TOWNS.filter(t => t.id !== 'home' && S.trips[t.id]).map(t => [t.id, t.name])];
export const fresh = (d, name) => ({ name: name || '', r: d.r, p: d.p, bg: 'shop', who: '', date: 0 });
const TABLE = { shop: ['#c97250', '#e39a76'], picnic: ['#e0405b', '#fff4f2'], hearts: ['#ff9db0', '#ffc4d0'], party: ['#a987d8', '#c9b3ea'], stars: ['#54488a', '#7467b0'], sea: ['#d9b98c', '#fff6e4'], snow: ['#8fbfdc', '#f4fbff'], china: ['#a82a28', '#d9983e'], space: ['#4a4478', '#dcd8f4'] };

function back(c, bg, x, y, w, h) {
  if (bg === 'picnic' || !SCENES[bg]) return view(c, bg === 'picnic' ? 'home' : bg, x, y, w, h, bg === 'space' ? 'night' : 'day');
  c.fillStyle = { shop: '#ffdbe2', hearts: '#ffe9ef', party: '#fff0c4', stars: '#2b2a5c' }[bg]; c.fillRect(x, y, w, h);
  if (bg === 'shop') { c.fillStyle = '#ffcdd7'; for (let i = 0; i < w; i += 48) c.fillRect(x + i, y, 24, h); for (let i = 0; i < 9; i++) { const q = w / 9, k = i % 2 ? '#fff4f2' : '#d8314f'; c.fillStyle = k; c.fillRect(x + i * q, y, q + 0.6, 26); ell(c, x + i * q + q / 2, y + 26, q / 2 + 0.3, 14, k); } for (const [a, b] of [[0.14, 0.34], [0.86, 0.34], [0.05, 0.62], [0.95, 0.62]]) topping(c, 'cherry', x + w * a, y + h * b, 1.3); }
  if (bg === 'hearts') for (let i = 0; i < 26; i++) heart(c, x + rnd(i) * w, y + rnd(i * 3) * h, 8 + rnd(i * 7) * 14, ['#ffc4d2', '#ffb0c2', '#ffd9e2'][i % 3]);
  if (bg === 'party') { for (let i = 0; i < 60; i++) { c.save(); c.translate(x + rnd(i) * w, y + rnd(i * 3) * h); c.rotate(rnd(i * 5) * 6); rr(c, -5, -3, 10, 6, 1.5, ['#ff6f91', '#5fb7e0', '#a987d8', '#7fc97b', '#fb9a4b'][i % 5]); c.restore(); } for (let i = 0; i < 9; i++) { const a = x + (i + 0.5) * w / 9, b = y + 8 + Math.sin((i + 0.5) / 9 * Math.PI) * 22; c.beginPath(); c.moveTo(a - 16, b); c.lineTo(a + 16, b); c.lineTo(a, b + 30); c.closePath(); c.fillStyle = ['#ff6f91', '#5fb7e0', '#ffc62e', '#7fc97b'][i % 4]; c.fill(); } }
  if (bg === 'stars') { for (let i = 0; i < 70; i++) star(c, x + rnd(i) * w, y + rnd(i * 3) * h, 1.6 + rnd(i * 7) * 4.5, i % 4 ? '#fff' : '#ffe28c', 5, 0.45); ell(c, x + w * 0.84, y + h * 0.17, 27, 27, '#fff2c2'); ell(c, x + w * 0.84 + 11, y + h * 0.17 - 6, 23, 23, '#2b2a5c'); }
}
// how much room a bake takes up, found by drawing it small and looking. A tower of thirty layers has to fit in the frame, and everything has to stand on its plate
const M = 0.4; let probe = null;
function room(ph) {
  probe ||= Object.assign(document.createElement('canvas'), { width: 160, height: 900 }); const c = probe.getContext('2d', { willReadFrequently: true }); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 160, 900); food(c, ph.r, { ...ph.p, cam: false }, 80, 840, M); const d = c.getImageData(0, 0, 160, 900).data; let t = 900, b = 0, l = 160, r = 0;
  for (let y = 0; y < 900; y++) for (let x = 0; x < 160; x++) if (d[(y * 160 + x) * 4 + 3] > 110) { if (y < t) t = y; b = y; if (x < l) l = x; if (x > r) r = x; } return b ? { up: (840 - t) / M, down: (b + 1 - 840) / M, wide: (r - l) / M } : null;
}
// the whole picture, 360 x 440, in a white frame with the name written under it
export function paint(c, ph, me) {
  const x = 16, y = 16, w = 328, h = 328, ty = y + 262, [tk, tl] = TABLE[ph.bg] || TABLE.shop, g = pet(), withPet = (ph.who === 'pet' || ph.who === 'both') && g, withMe = ph.who === 'me' || ph.who === 'both';
  c.fillStyle = '#fffdf8'; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); back(c, ph.bg, x, y, w, h);
  if (withMe) person(c, me, x + 66, ty + 34, 196, 2, 1, 0); if (withPet) petArt(c, g, x + w - (g.animal === 'squirrel' ? 80 : ['worm', 'mouse', 'turtle', 'fish', 'pond', 'bandit', 'dino', 'axolotl'].includes(g.animal) ? 74 : 66), ty + (['mushroom', 'pond', 'bandit', 'axolotl', 'dino'].includes(g.animal) ? 1 : 6), g.animal === 'squirrel' ? 0.68 : 0.72, { mood: 2, t: 0.2, flip: g.animal === 'dino' /* his face is in front, so his tail goes behind the cake */ });
  c.fillStyle = tk; c.fillRect(x, ty, w, h); c.fillStyle = tl; c.fillRect(x, ty, w, 9); if (ph.bg === 'picnic') for (let i = 0; i < 14; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { c.fillStyle = 'rgba(255,244,242,.85)'; c.fillRect(x + i * 24, ty + 9 + j * 20, 24, 20); }
  let q = null; try { q = room(ph); } catch { /* a photo from a damaged save: show the plate */ }
  const cx = x + w / 2 + (withMe && !withPet ? 34 : withPet && !withMe ? -34 : 0), z = q ? Math.min(2.1, (ph.who ? 200 : 232) / (q.up + q.down), (ph.who ? 150 : 210) / q.wide) : 1, by = ty + 26, pw = Math.max(62, Math.min(ph.who ? 88 : 116, q ? q.wide * z * 0.68 : 90)); ell(c, cx, by + 5, pw * 1.04, 13, 'rgba(67,18,31,.22)'); ell(c, cx, by, pw, 12, '#e0d3da'); ell(c, cx, by - 3, pw, 11.5, '#fff'); if (q) food(c, ph.r, { ...ph.p, cam: false }, cx, by - q.down * z, z);
  c.restore(); c.strokeStyle = 'rgba(67,18,31,.12)'; c.lineWidth = 1.5; c.strokeRect(x, y, w, h);
  text(c, ph.name || 'Fresh from the oven', W / 2, 377, 29, INK, { font: DISPLAY, max: 324 }); const d = ph.date ? new Date(ph.date) : new Date(), who = S.personal?.her;
  text(c, `${who ? `Baked by ${who}, ` : ''}${d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`, W / 2, 402, 14.5, '#8a5a66', { max: 324 }); text(c, 'Cherry Cakes Bakery', W / 2 + 9, 423, 13, '#d8314f', { font: DISPLAY }); topping(c, 'cherry', W / 2 - 60, 424, 0.62);
}
export const picture = (ph, me, scale = 2) => sprite(W, H, scale, c => paint(c, ph, me));
