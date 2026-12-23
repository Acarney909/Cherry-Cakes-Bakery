// The troublemakers from the other towns: a seagull, ice, a dragon parade, a small thief in a saucer, and rocks from space.
import { ell, rr, poly, line, curve, dark, INK } from './draw.js';

// feet at y = +30. flap 0 = standing, 1 = wings up
export function gull(c, x, y, s, t = 0, flap = 0, dir = -1) {
  c.save(); c.translate(x, y); c.scale(-s * dir, s); const w = flap ? Math.sin(t * 16) * 18 * flap : 0;
  if (!flap) for (const q of [-5, 5]) { line(c, [[q, 16], [q, 29]], '#f39a2b', 3); line(c, [[q - 4, 30], [q + 5, 30]], '#f39a2b', 3); }
  poly(c, [[22, 4], [42, -2], [40, 8], [22, 14]], '#5b6270'); ell(c, 4, 4, 25, 16, '#fff', 0.08); ell(c, 6, 9, 20, 10, '#e9eef4', 0.08);
  if (flap) { poly(c, [[-6, 0], [16, 0], [30, -32 - w], [10, -26 - w * 0.8]], '#aab6c6'); poly(c, [[20, -20 - w * 0.6], [30, -32 - w], [15, -27 - w * 0.9]], '#4a5160'); } else { ell(c, 10, 2, 18, 9.5, '#aab6c6', 0.16); poly(c, [[22, -2], [36, 4], [24, 9]], '#4a5160'); }
  ell(c, -18, -15, 14, 13, '#fff'); ell(c, -10, -4, 13, 14, '#fff'); poly(c, [[-29, -17], [-47, -11], [-29, -8]], '#ffb02e'); line(c, [[-30, -12.5], [-42, -11]], '#d9822b', 1.6); ell(c, -40, -10.6, 2, 2, '#e0405b');
  ell(c, -21, -18, 3, 3.6, INK); ell(c, -22, -19.4, 1.1, 1.2, '#fff'); line(c, [[-28, -26], [-17, -23.5]], INK, 2.6); c.restore();
}
export function cube(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); rr(c, -34, -30, 68, 66, 12, '#7fc4ea'); rr(c, -34, -34, 68, 64, 12, '#bfe6fa'); rr(c, -27, -28, 54, 50, 9, '#dcf3fd'); line(c, [[-20, -16], [-8, -24]], '#fff', 5); line(c, [[-20, -4], [-14, -9]], '#fff', 5); for (const q of [-24, -6, 14, 26]) poly(c, [[q - 5, 29], [q + 5, 29], [q, 44]], '#bfe6fa'); c.restore();
}
// frost over an oven door: hp 4 is solid, 1 is nearly gone
export function frost(c, x, y, w, h, hp, t) {
  c.save(); c.globalAlpha = 0.5 + hp * 0.12; rr(c, x, y, w, h, 13, '#cfeefd'); c.globalAlpha = 1; rr(c, x + 3, y + 3, w - 6, 9, 5, '#fff'); for (let i = 0; i < 6; i++) { const q = x + 9 + i * (w - 18) / 5; poly(c, [[q - 6, y + 9], [q + 6, y + 9], [q, y + 18 + (i % 3) * 7 + hp * 2]], '#fff'); }
  if (hp < 4) for (let i = 0; i < (4 - hp) * 2; i++) { const a = i * 2.4 + 0.5, X = x + w / 2, Y = y + h * 0.55; line(c, [[X, Y], [X + Math.cos(a) * w * 0.2, Y + Math.sin(a) * h * 0.2], [X + Math.cos(a + 0.3) * w * 0.42, Y + Math.sin(a + 0.3) * h * 0.4]], '#6fb0d8', 2.2); }
  c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5); line(c, [[x + w * 0.2, y + h * 0.5], [x + w * 0.34, y + h * 0.32]], '#fff', 4); c.restore();
}
// the dragon parade goes past the window. x is the nose of the dragon
export function dragon(c, x, y, s, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); const R = '#e0362f', G = '#ffc62e', at = i => [-22 - i * 21, Math.sin(t * 5 - i * 0.75) * 9 + 4];
  for (let i = 9; i >= 0; i--) { const [a, b] = at(i); if (i % 2) { line(c, [[a, b], [a, 46]], '#8d4f2c', 3.4); ell(c, a, 47, 7, 5, '#33292f'); } ell(c, a, b, 16 - i * 0.7, 14.5 - i * 0.6, i % 2 ? R : dark(R, 0.12)); poly(c, [[a - 7, b - 11], [a + 1, b - 23 + i * 0.6], [a + 7, b - 11]], G); ell(c, a, b + 5, 9 - i * 0.4, 5, '#ffe08a'); }
  const hy = Math.sin(t * 5 + 0.7) * 8; c.translate(0, hy); line(c, [[4, 8], [4, 44 - hy]], '#8d4f2c', 3.6); for (const q of [-1, 1]) curve(c, -4 + q * 6, -18, -10 + q * 10, -34, -20 + q * 13, -38, G, 5); for (let i = 0; i < 6; i++) ell(c, -20 + Math.cos(i) * 3, -14 + i * 7, 9, 6, i % 2 ? G : '#ff8a2f');
  ell(c, 2, -2, 23, 19, R); ell(c, 20, 5, 15, 11, R); poly(c, [[8, 10], [33, 11], [29, 21], [8, 19]], '#7c2233'); for (const q of [13, 20, 27]) poly(c, [[q, 10], [q + 5, 10], [q + 2.5, 15]], '#fff'); ell(c, 30, 1, 2.6, 2.2, dark(R, 0.4)); curve(c, 30, 6, 44, 6, 46, -6, G, 2.6); ell(c, 5, -9, 8, 8.4, '#fff'); ell(c, 7, -8, 4, 4.6, INK); ell(c, 8, -10, 1.4, 1.5, '#fff'); curve(c, -5, -18, 5, -23, 13, -17, G, 4); ell(c, 14, 14, 3, 2, '#ff8a9a'); c.restore();
}
// v 0 to 1 = how warmed up it is, hit 0 to 1 = just struck
export function gong(c, x, y, s, v = 0, hit = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); for (const q of [-36, 36]) rr(c, q - 3.5, -36, 7, 76, 3, '#a12b2b'); rr(c, -43, -42, 86, 9, 4, '#c93a34'); for (const q of [-43, 43]) ell(c, q, -38, 5, 5, '#ffc62e'); for (const q of [-12, 12]) line(c, [[q, -34], [q, -22]], '#5b3a22', 2); c.rotate(Math.sin(hit * 14) * 0.12 * hit);
  if (v > 0) ell(c, 0, 2, 27 + v * 9, 27 + v * 9, `rgba(255,214,79,${0.15 + v * 0.3})`); ell(c, 0, 4, 27, 27, '#9a6a12'); ell(c, 0, 2, 27, 27, '#e8a92c'); ell(c, 0, 2, 21, 21, '#f7c548'); ell(c, 0, 2, 9, 9, '#ffe28c'); curve(c, -18, -5, -14, -15, -3, -18, '#fff2b0', 4); c.restore();
}
export function saucer(c, x, y, s, t = 0, beam = 0) {
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 3) * 0.07); c.scale(s, s); if (beam) { const g = c.createLinearGradient(0, 10, 0, 62); g.addColorStop(0, 'rgba(180,255,150,.75)'); g.addColorStop(1, 'rgba(180,255,150,.1)'); poly(c, [[-10, 9], [10, 9], [30, 62], [-30, 62]], g); }
  c.beginPath(); c.arc(0, -6, 19, Math.PI, 0); c.closePath(); c.fillStyle = 'rgba(214,246,255,.92)'; c.fill(); for (const q of [-1, 1]) line(c, [[q * 3, -17], [q * 6, -23]], '#5fae3c', 2); ell(c, 0, -10, 9.5, 9, '#93ee6a'); for (const q of [-3.6, 3.6]) { ell(c, q, -11, 2.4, 3.1, INK); ell(c, q + 0.7, -12.2, 0.8, 0.9, '#fff'); } curve(c, -3, -6, 0, -4.4, 3, -6.4, INK, 1.3); curve(c, -14, -10, -12, -18, -5, -22, '#fff', 3);
  ell(c, 0, 3, 38, 13, '#6a4fae'); ell(c, 0, -1, 38, 12, '#a98be0'); ell(c, 0, -4, 25, 6, '#c9b4f0'); for (let i = 0; i < 5; i++) ell(c, -28 + i * 14, 2 + (2 - Math.abs(i - 2)) * 1.9, 3.4, 3, Math.floor(t * 6 + i) % 2 ? '#ffd23e' : '#ff6f91'); c.restore();
}
// a space rock with a tail pointing back along (ax, ay). gold ones are full of coins
export function rock(c, x, y, r, t, gold = false, ax = 0, ay = -1, cracked = false) {
  const k = gold ? '#ffc62e' : '#8a7f98'; c.save(); c.translate(x, y); const px = -ay, py = ax; for (const [q, n, w] of [[gold ? 'rgba(255,214,79,.35)' : 'rgba(255,140,60,.5)', 3.6, 1], [gold ? 'rgba(255,240,170,.6)' : 'rgba(255,200,90,.8)', 2.4, 0.66]]) poly(c, [[px * r * w, py * r * w], [ax * r * n, ay * r * n], [-px * r * w, -py * r * w]], q);
  c.rotate(t * 2.6); const P = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * Math.PI * 2, q = r * (0.95 + 0.07 * Math.sin(i * 2.7 + r)); return [Math.cos(a) * q, Math.sin(a) * q]; }); poly(c, P.map(p => [p[0] * 1.08, p[1] * 1.08]), dark(k, 0.35)); poly(c, P, k); for (const [a, b, q] of [[-0.3, -0.25, 0.24], [0.36, 0.1, 0.18], [-0.05, 0.45, 0.15]]) { ell(c, a * r, b * r, q * r, q * r, dark(k, 0.22)); ell(c, a * r + 1, b * r + 1.4, q * r * 0.7, q * r * 0.66, dark(k, 0.1)); }
  if (cracked) line(c, [[-r * 0.7, -r * 0.4], [-r * 0.1, -r * 0.05], [r * 0.05, r * 0.3], [r * 0.6, r * 0.55]], '#3a3048', 3); c.restore();
}
