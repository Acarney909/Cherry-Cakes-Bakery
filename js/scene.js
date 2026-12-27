// The bakery itself: the shopfront on the home screen and the inside during a shift.
import { TAU, clamp, mix, dark, light, ell, rr, poly, line, curve, text, star, heart, rnd, sprite, DISPLAY, INK } from './draw.js';
import { eq, S } from './store.js';
import { food, DONE, topping } from './art-food.js';
import { RECIPES } from './recipes.js';
import { NEW, shopOf } from './shops.js';

const AWN = [['#d8314f', '#fff4f2'], ['#8dbf72', '#fbfff3'], ['#f7bb2f', '#fffbe8'], ['#5a78c9', '#f3f7ff'], ['#a987d8', '#fbf5ff'], null, ['#2fa79c', '#fff3dc']];
const RAINBOW = ['#f0536e', '#fb9a4b', '#ffd64f', '#7fc97b', '#5fb7e0', '#a987d8'];
// what the shop looks like in each town: awning, counter, and the front of the building
const LOOKS = {
  sea: { awn: ['#2fa7b8', '#f4fdff'], counter: ['#d9b98c', '#fff6e4', '#c29d6c'], wall: '#f6fbfa', line: 'rgba(47,140,160,.16)', trim: ['#2f9db0', '#1f7686'], post: '#bfe6ea', frame: '#2f9db0', sign: ['#2f9db0', '#1c6673'], ink: '#23808f', door: ['#1f7686', '#7fd0da', '#2f9db0'], street: ['#f4dfae', '#e4c98d'], flower: ['#ff9250', '#fff'] },
  snow: { awn: ['#4a9fcb', '#f6fcff'], counter: ['#8fbfdc', '#f4fbff', '#74a8c8'], wall: '#e4f2fb', line: 'rgba(80,140,180,.22)', trim: ['#4a9fcb', '#2f7ba6'], post: '#c4e1f2', frame: '#3f8fba', sign: ['#3f8fba', '#235f80'], ink: '#2f7ba6', door: ['#2f7ba6', '#a9dcf2', '#4a9fcb'], street: ['#f1f7fc', '#d3e1f0'], flower: ['#8fd0f2', '#fff'] },
  china: { awn: ['#c9302c', '#ffd35c'], counter: ['#7a2f26', '#d9983e', '#5e211b'], wall: '#f6e3c4', line: 'rgba(160,60,40,.16)', trim: ['#2f7d62', '#1f5a46'], post: '#c9302c', frame: '#a82a28', sign: ['#a82a28', '#6e1717'], ink: '#c9302c', door: ['#8f1f20', '#ffd35c', '#c9302c'], street: ['#e2c9ae', '#cbac8d'], flower: ['#ff8fb0', '#ffd35c'] },
  space: { awn: ['#6b4fc0', '#8ff0e0'], counter: ['#4a4478', '#dcd8f4', '#38325f'], wall: '#d9d6ee', line: 'rgba(80,70,140,.2)', trim: ['#7d68cf', '#54429c'], post: '#b4aede', frame: '#54429c', sign: ['#54429c', '#2c2260'], ink: '#6b4fc0', door: ['#3d2f7c', '#8ff0e0', '#6b4fc0'], street: ['#cfc9dc', '#b0a8c4'], flower: ['#8ff0e0', '#ff8fd0'] },
  ...Object.fromEntries(NEW.map(b => [b.town.id, b.look])),
};
const HOME = { wall: '#fff3ee', line: 'rgba(214,72,98,.10)', trim: ['#e0405b', '#b72541'], post: '#ffd3da', frame: '#d8314f', sign: ['#d8314f', '#8e1c33'], ink: '#d8314f', door: ['#b72541', '#ff8fa3', '#d8314f'], street: ['#f1c9c0', '#e2ada5'], flower: ['#ff6f91', '#fff'] };
const lookOf = () => LOOKS[S.town] || HOME;
export const lookAt = id => LOOKS[id] || HOME;
const awn = i => { const t = LOOKS[S.town]; if (t) return t.awn[i % 2]; const a = AWN[eq('awning')]; return a ? a[i % 2] : RAINBOW[i % 6]; };
const COUNTER = [['#a8563c', '#c97250', '#8e4430'], ['#e9e4ea', '#ffffff', '#cfc8d3'], ['#2f9a92', '#c8f0ea', '#227a74'], ['#f0b63a', '#ffe08a', '#d69a1f'], ['#5b3323', '#7c4a34', '#452416'], ['#c08a24', '#ffe28c', '#9a6a12'], ['#e3a0b6', '#fff0f4', '#c98199']];
const by = (id, n) => RECIPES.find(r => r.id === id + n);

export function sky(h = new Date().getHours()) { return h < 6 || h >= 20 ? 'night' : h < 9 ? 'dawn' : h >= 17 ? 'dusk' : 'day'; }
const SKY = { day: ['#8fd3f4', '#d9f2fb', '#fff'], dawn: ['#f9b8c4', '#ffe4c9', '#fff'], dusk: ['#ef8f8a', '#ffc98f', '#ffe9d2'], night: ['#2b2a5c', '#54488a', '#8478b8'] };

// the world outside, for windows, postcards and the back of the shopfront. Fills x, y, w, h down to the ground
export function view(c, town, x, y, w, h, time = sky(), t = 0) {
  const B = shopOf(town); if (B?.air) { const a = c.createLinearGradient(0, y, 0, y + h); a.addColorStop(0, B.air[0]); a.addColorStop(1, B.air[1]); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = a; c.fillRect(x, y, w, h); B.view(c, x, y, w, h, time, t); c.restore(); return; }
  const s = SKY[time], g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, s[0]); g.addColorStop(1, s[1]); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = g; c.fillRect(x, y, w, h); const z = Math.min(w / 172, h / 130), nt = time === 'night', dim = k => (nt ? mix(k, '#2b2a5c', 0.42) : time === 'dusk' ? mix(k, '#ef8f8a', 0.16) : k), X = q => x + w * q, Y = q => y + h * q;
  if (nt) { for (let i = 0; i < 22; i++) ell(c, X(rnd(i)), Y(rnd(i * 4) * 0.55), 1.3, 1.3, '#fff'); ell(c, X(0.72), Y(0.16), 11 * z, 11 * z, '#fff2c2'); } else ell(c, X(0.72), Y(0.17), 12 * z, 12 * z, time === 'day' ? '#ffe27a' : '#fff0c8');
  for (const [a, b, q] of [[0.3, 0.2, 1], [0.56, 0.11, 0.7]]) for (const d of [-13, 0, 13]) ell(c, X(a) + d * q * z, Y(b) + Math.abs(d) * 0.2, 11 * q * z, 8 * q * z, s[2]);
  if (B) B.view(c, x, y, w, h, time, t);
  else if (town === 'sea') {
    const o = c.createLinearGradient(0, Y(0.5), 0, Y(0.86)); o.addColorStop(0, dim('#3f9fc9')); o.addColorStop(1, dim('#8fdbe0')); c.fillStyle = o; c.fillRect(x, Y(0.5), w, h * 0.4); for (let i = 0; i < 16; i++) line(c, [[X(rnd(i * 2)), Y(0.54 + rnd(i * 5) * 0.26)], [X(rnd(i * 2)) + 9 * z, Y(0.54 + rnd(i * 5) * 0.26)]], 'rgba(255,255,255,.55)', 1.5);
    const bx = X(0.42), by1 = Y(0.6); poly(c, [[bx, by1 - 4 * z], [bx, by1 - 34 * z], [bx + 20 * z, by1 - 6 * z]], '#fff'); poly(c, [[bx - 3 * z, by1 - 5 * z], [bx - 3 * z, by1 - 26 * z], [bx - 15 * z, by1 - 6 * z]], '#ffd0d8'); poly(c, [[bx - 18 * z, by1 - 3 * z], [bx + 21 * z, by1 - 3 * z], [bx + 13 * z, by1 + 6 * z], [bx - 11 * z, by1 + 6 * z]], '#d8314f');
    ell(c, X(0.94), Y(0.86), 38 * z, 24 * z, dim('#8a9a8c')); const lx = X(0.92), lh = h * 0.5; for (let i = 0; i < 5; i++) { const a = Y(0.76) - lh * (i + 1) / 6, q = 11 - i * 0.9; poly(c, [[lx - q * z, a + lh / 6 + 1], [lx + q * z, a + lh / 6 + 1], [lx + (q - 0.9) * z, a], [lx - (q - 0.9) * z, a]], dim(i % 2 ? '#fff' : '#e0405b')); } rr(c, lx - 6 * z, Y(0.76) - lh * 5 / 6 - 10 * z, 12 * z, 11 * z, 2, '#ffe28c'); poly(c, [[lx - 9 * z, Y(0.76) - lh * 5 / 6 - 9 * z], [lx, Y(0.76) - lh * 5 / 6 - 19 * z], [lx + 9 * z, Y(0.76) - lh * 5 / 6 - 9 * z]], dim('#b72541'));
    ell(c, X(0.4), Y(1.06), w * 0.85, h * 0.23, dim('#f6e0ae')); const px = X(0.06); curve(c, px, Y(0.98), px - 5 * z, Y(0.68), px + 7 * z, Y(0.42), dim('#a9743f'), 6 * z); for (const a of [-2.9, -2.3, -1.4, -0.6, 0.1]) curve(c, px + 7 * z, Y(0.42), px + 7 * z + Math.cos(a) * 18 * z, Y(0.42) + Math.sin(a) * 18 * z, px + 7 * z + Math.cos(a) * 31 * z, Y(0.42) + (Math.sin(a) * 12 + 12) * z, dim('#4f9b58'), 5 * z);
  } else if (town === 'snow') {
    if (nt) for (const [k, b, q] of [['rgba(120,240,190,.4)', 0.3, 0], ['rgba(110,200,240,.32)', 0.22, 2], ['rgba(200,140,240,.26)', 0.4, 4]]) { c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(X(i / 20), Y(b + Math.sin(i * 0.6 + q) * 0.06)); for (let i = 20; i >= 0; i--) c.lineTo(X(i / 20), Y(b + 0.17 + Math.sin(i * 0.6 + q + 0.5) * 0.08)); c.closePath(); c.fillStyle = k; c.fill(); }
    c.fillStyle = dim('#5fa9cf'); c.fillRect(x, Y(0.62), w, h * 0.4); for (const [a, q, t] of [[0.16, 1.1, 0.34], [0.46, 0.7, 0.46], [0.82, 1.25, 0.3]]) { const u = X(a), m = 27 * q * z, y0 = Y(0.66); poly(c, [[u - m, y0], [u - m * 0.55, Y(t + 0.08)], [u - m * 0.1, Y(t)], [u + m * 0.35, Y(t + 0.13)], [u + m, y0]], dim('#dff2fb')); poly(c, [[u - m * 0.1, Y(t)], [u + m * 0.35, Y(t + 0.13)], [u + m, y0], [u + m * 0.1, y0]], dim('#b5d9ec')); }
    for (let i = 0; i < 6; i++) ell(c, X(rnd(i * 3)), Y(0.7 + rnd(i * 5) * 0.08), 13 * z, 2.6 * z, dim('#eef8fd'));
    ell(c, X(0.2), Y(1.04), w * 0.6, h * 0.24, dim('#e6f1fa')); ell(c, X(0.85), Y(1.06), w * 0.55, h * 0.27, dim('#f8fcff'));
    const cx = X(0.66), cy = Y(0.93), q = 27 * z; c.beginPath(); c.arc(cx, cy, q, Math.PI, 0); c.closePath(); c.fillStyle = dim('#fff'); c.fill(); for (const v of [0.34, 0.66]) line(c, [[cx - q * Math.sqrt(1 - v * v), cy - q * v], [cx + q * Math.sqrt(1 - v * v), cy - q * v]], dim('#bcd9ea'), 1.6); for (const [u, a, b] of [[-0.45, 0, 0.34], [0.5, 0, 0.34], [-0.15, 0.34, 0.66], [0.3, 0.34, 0.66], [0, 0.66, 0.98]]) line(c, [[cx + u * q, cy - q * a], [cx + u * q * 0.92, cy - q * b]], dim('#bcd9ea'), 1.6); c.beginPath(); c.arc(cx - q * 0.55, cy, q * 0.42, Math.PI, 0); c.closePath(); c.fillStyle = dim('#e3f0f8'); c.fill(); c.beginPath(); c.arc(cx - q * 0.55, cy, q * 0.28, Math.PI, 0); c.closePath(); c.fillStyle = '#ffd98a'; c.fill();
    const bx = X(0.2), by0 = Y(0.92); ell(c, bx, by0 - 9 * z, 17 * z, 10 * z, dim('#fffdf6')); ell(c, bx - 15 * z, by0 - 17 * z, 8 * z, 7 * z, dim('#fffdf6')); for (const d of [-19, -11]) ell(c, bx + d * z, by0 - 23 * z, 2.6 * z, 2.6 * z, dim('#fffdf6')); for (const d of [-10, 9]) rr(c, bx + d * z - 3 * z, by0 - 5 * z, 7 * z, 8 * z, 3 * z, dim('#f0ebe0')); ell(c, bx - 21 * z, by0 - 16 * z, 1.7 * z, 1.4 * z, INK); ell(c, bx - 16 * z, by0 - 19 * z, 1 * z, 1.2 * z, INK);
  } else if (town === 'china') {
    const roof = (u, v, m, k = '#2f7d62') => { c.beginPath(); c.moveTo(u - m - 8 * z, v - 5 * z); c.quadraticCurveTo(u - m, v + 1 * z, u - m * 0.7, v - 1 * z); c.lineTo(u - m * 0.62, v - 12 * z); c.lineTo(u + m * 0.62, v - 12 * z); c.lineTo(u + m * 0.7, v - 1 * z); c.quadraticCurveTo(u + m, v + 1 * z, u + m + 8 * z, v - 5 * z); c.lineTo(u + m, v + 5 * z); c.lineTo(u - m, v + 5 * z); c.closePath(); c.fillStyle = dim(k); c.fill(); rr(c, u - m * 0.66, v - 14 * z, m * 1.32, 3.4 * z, 1.5 * z, dim('#ffc62e')); };
    for (const [a, q, top, k, rk] of [[0.1, 24, 0.36, '#e8b98a', '#2f7d62'], [0.34, 17, 0.5, '#f0d3a4', '#a82a28'], [0.68, 17, 0.46, '#e6a98c', '#a82a28'], [0.92, 25, 0.32, '#f0cf9a', '#2f7d62']]) { const u = X(a), m = q * z, v = Y(top); c.fillStyle = dim(k); c.fillRect(u - m, v, m * 2, h); for (let j = 0; j < 4; j++) for (const d of [-0.5, 0.5]) { const wy = v + (13 + j * 19) * z; if (wy < Y(0.86)) { rr(c, u + d * m - 5 * z, wy, 10 * z, 11 * z, 1, dim('#8f3a2c')); rr(c, u + d * m - 3.6 * z, wy + 1.4 * z, 7.2 * z, 8.2 * z, 0.6, '#ffe6a0'); } } roof(u, v, m, rk); }
    const gx = X(0.51), gw = 27 * z, gy = Y(0.92); for (const d of [-1, 1]) rr(c, gx + d * gw - 3.4 * z, gy - 47 * z, 6.8 * z, 49 * z, 1, dim('#c9302c')); rr(c, gx - gw - 5 * z, gy - 43 * z, gw * 2 + 10 * z, 10 * z, 1, dim('#ffc62e')); rr(c, gx - 12 * z, gy - 42 * z, 24 * z, 8 * z, 1, dim('#a82a28')); roof(gx, gy - 48 * z, gw + 4 * z);
    c.fillStyle = dim('#d6b797'); c.fillRect(x, Y(0.91), w, h * 0.1);
    for (const [y0, sag, n] of [[0.27, 0.1, 7], [0.42, 0.08, 6]]) { curve(c, X(0), Y(y0), X(0.5), Y(y0 + sag * 2), X(1), Y(y0), dim('#7a4a2b'), 1.4); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, v = Y(y0 + sag * 4 * u * (1 - u)) + 7 * z; if (nt) ell(c, X(u), v, 13 * z, 12 * z, 'rgba(255,170,80,.28)'); ell(c, X(u), v, 7.4 * z, 6.2 * z, '#e0362f'); ell(c, X(u), v, 3.2 * z, 6.2 * z, '#f2604f'); rr(c, X(u) - 3 * z, v - 7.4 * z, 6 * z, 2 * z, 1, '#ffd23e'); rr(c, X(u) - 3 * z, v + 5.4 * z, 6 * z, 2 * z, 1, '#ffd23e'); } }
  } else if (town === 'space') {
    const sg = c.createLinearGradient(0, y, 0, y + h); sg.addColorStop(0, '#1d1746'); sg.addColorStop(1, '#5a3a92'); c.fillStyle = sg; c.fillRect(x, y, w, h); for (let i = 0; i < 60; i++) ell(c, X(rnd(i * 2)), Y(rnd(i * 5) * 0.8), 0.6 + rnd(i * 7) * 1.2, 0.6 + rnd(i * 7) * 1.2, i % 5 ? '#fff' : '#ffe28c'); for (const [a, b] of [[0.42, 0.13], [0.95, 0.5], [0.06, 0.52]]) star(c, X(a), Y(b), 5 * z, '#fff6c9', 4, 0.26);
    const ex = X(0.76), ey = Y(0.25), er = 21 * z; ell(c, ex, ey, er * 1.22, er * 1.22, 'rgba(140,220,255,.2)'); c.save(); c.beginPath(); c.arc(ex, ey, er, 0, TAU); c.fillStyle = '#4fa8dc'; c.fill(); c.clip(); for (const [a, b, q, m] of [[-0.5, -0.3, 0.55, 0.34], [0.35, 0.05, 0.42, 0.5], [-0.35, 0.6, 0.4, 0.24]]) ell(c, ex + a * er, ey + b * er, q * er, m * er, '#79c46a', 0.3); ell(c, ex, ey - er * 0.95, er * 0.6, er * 0.2, '#fff'); ell(c, ex + er * 0.1, ey + er * 0.42, er * 0.7, er * 0.09, 'rgba(255,255,255,.75)'); c.restore();
    const px = X(0.2), py = Y(0.3), pr = 14 * z; ell(c, px, py, pr, pr, '#ff9d6b'); ell(c, px - 3 * z, py - 4 * z, pr * 0.6, pr * 0.3, '#ffc19c'); c.beginPath(); c.ellipse(px, py + 1, pr * 1.75, pr * 0.42, -0.3, -0.3, Math.PI + 0.3); c.strokeStyle = '#ffe7a3'; c.lineWidth = 4 * z; c.stroke();
    ell(c, X(0.2), Y(1.08), w * 0.62, h * 0.32, '#a9a2c0'); ell(c, X(0.8), Y(1.1), w * 0.62, h * 0.33, '#cfc9dc'); for (const [a, b, q] of [[0.1, 0.86, 9], [0.36, 0.93, 12], [0.9, 0.89, 11], [0.66, 0.95, 7]]) { ell(c, X(a), Y(b), q * z, q * 0.36 * z, '#8d86a8'); ell(c, X(a), Y(b) + 1.2 * z, q * 0.84 * z, q * 0.25 * z, '#b7b0cb'); }
    const rx = X(0.53), ry = Y(0.86); topping(c, 'rocket', rx, ry - 24 * z, 2.3 * z); for (const d of [-1, 1]) line(c, [[X(0.86) + d * 7 * z, Y(0.84)], [X(0.86), Y(0.84) - 13 * z]], '#e6e2f2', 2); poly(c, [[X(0.86) - 12 * z, Y(0.84) - 25 * z], [X(0.86) + 11 * z, Y(0.84) - 17 * z], [X(0.86) - 3 * z, Y(0.84) - 11 * z]], '#fff'); ell(c, X(0.86) + 6 * z, Y(0.84) - 27 * z, 2.2 * z, 2.2 * z, '#e0405b');
  }
  else {
    ell(c, X(0.12), Y(1.02), w * 0.5, h * 0.3, dim('#8cc47a')); ell(c, X(0.85), Y(1.04), w * 0.55, h * 0.36, dim('#79b76a'));
    for (const [a, k] of [[0.62, '#ffe0c8'], [0.84, '#d9e8fb']]) { const u = X(a), v = Y(0.86); rr(c, u - 15 * z, v - 24 * z, 30 * z, 25 * z, 2, dim(k)); poly(c, [[u - 19 * z, v - 22 * z], [u, v - 39 * z], [u + 19 * z, v - 22 * z]], dim('#d8314f')); rr(c, u - 4 * z, v - 12 * z, 8 * z, 13 * z, 1, dim('#a8563c')); for (const q of [-9, 9]) rr(c, u + q * z - 3 * z, v - 18 * z, 6 * z, 6 * z, 1, '#ffe28c'); }
    for (const [a, q] of [[0.1, 1.1], [0.32, 0.8]]) { const u = X(a), v = Y(0.9); rr(c, u - 3 * q * z, v - 22 * q * z, 6 * q * z, 24 * q * z, 2, dim('#8d5a3a')); for (const [m, n, r] of [[0, -36, 17], [-13, -27, 12], [13, -27, 12]]) ell(c, u + m * q * z, v + n * q * z, r * q * z, r * q * z, dim('#6ba85a')); for (const [m, n] of [[-9, -34], [6, -42], [10, -26], [-3, -25]]) ell(c, u + m * q * z, v + n * q * z, 2.6 * q * z, 2.6 * q * z, dim('#e0405b')); }
    ell(c, X(0.5), Y(1.1), w * 0.8, h * 0.2, dim('#a6d68c'));
  }
  c.restore();
}
function townWall(c, w, h) {
  shopOf(S.town)?.wall(c, w, h);
  if (S.town === 'sea') { c.fillStyle = '#dff3f3'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 24) { c.fillStyle = '#c6e6e8'; c.fillRect(0, y, w, 2); for (let i = 0; i < 2; i++) c.fillRect(rnd(y + i * 5) * w, y, 2, 24); } for (let i = 0; i < 9; i++) topping(c, i % 2 ? 'sfish' : 'shell', 24 + (i % 5) * 86, 30 + Math.floor(i / 5) * 110 + (i % 2) * 40, 0.85); }
  if (S.town === 'snow') { c.fillStyle = '#b9dcef'; c.fillRect(0, 0, w, h); for (let y = 0, q = 0; y < h; y += 34, q++) for (let x = q % 2 ? -36 : 0; x < w; x += 72) { const k = ['#dcf0fa', '#e8f6fd', '#d0e9f6'][Math.floor(rnd(x + y * 3) * 3)]; rr(c, x + 1.5, y + 1.5, 69, 31, 7, k); line(c, [[x + 10, y + 9], [x + 24, y + 9]], '#fff', 3); } for (let i = 0; i < 6; i++) topping(c, 'flake', 30 + (i % 3) * 160, 40 + Math.floor(i / 3) * 120, 0.9); }
  if (S.town === 'china') { c.fillStyle = '#f7dfb4'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 46) for (let x = 0; x < w; x += 46) { c.strokeStyle = 'rgba(201,48,44,.24)'; c.lineWidth = 2.4; c.strokeRect(x + 4, y + 4, 38, 38); c.strokeRect(x + 13, y + 13, 20, 20); line(c, [[x + 4, y + 23], [x + 13, y + 23]], 'rgba(201,48,44,.24)', 2.4); line(c, [[x + 33, y + 23], [x + 42, y + 23]], 'rgba(201,48,44,.24)', 2.4); line(c, [[x + 23, y + 4], [x + 23, y + 13]], 'rgba(201,48,44,.24)', 2.4); line(c, [[x + 23, y + 33], [x + 23, y + 42]], 'rgba(201,48,44,.24)', 2.4); } }
  if (S.town === 'space') { c.fillStyle = '#c9c4e6'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 62) for (let x = 0; x < w; x += 78) { rr(c, x + 2, y + 2, 74, 58, 9, (x / 78 + y / 62) % 2 ? '#dedaf2' : '#d3cfec'); for (const [a, b] of [[9, 9], [69, 9], [9, 53], [69, 53]]) ell(c, x + a, y + b, 2, 2, '#a7a0d0'); } for (let i = 0; i < 5; i++) rr(c, 0, 50 + i * 124, w, 4, 0, i % 2 ? '#8ff0e0' : '#ff9ad4'); }
}
function wall(c, w, h) {
  if (S.town !== 'home') return townWall(c, w, h);
  const k = eq('wall'); const B = ['#ffdbe2', '#fff1ee', '#dff4e6', '#d6edf9', '#ece2fa', '#2f2d5e', '#fdf4e6'][k]; c.fillStyle = B; c.fillRect(0, 0, w, h);
  if (k === 0) { c.fillStyle = '#ffcdd7'; for (let x = 0; x < w; x += 52) c.fillRect(x, 0, 26, h); }
  if (k === 1) for (let y = 14, r = 0; y < h; y += 44, r++) for (let x = r % 2 ? 26 : 0; x < w + 20; x += 52) topping(c, 'cherry', x, y, 0.75);
  if (k === 2) { c.fillStyle = 'rgba(120,200,155,.28)'; for (let x = 0; x < w; x += 44) c.fillRect(x, 0, 22, h); for (let y = 0; y < h; y += 44) c.fillRect(0, y, w, 22); }
  if (k === 3) for (let y = 10, r = 0; y < h; y += 28, r++) for (let x = r % 2 ? 20 : 0; x < w + 10; x += 40) ell(c, x, y, 6, 6, '#fff');
  if (k === 4) for (let y = 14, r = 0; y < h; y += 36, r++) for (let x = r % 2 ? 24 : 0; x < w + 10; x += 48) heart(c, x, y, 7, r % 3 ? '#d5c0f2' : '#ffc4d8');
  if (k === 5) for (let i = 0; i < 70; i++) star(c, rnd(i) * w, rnd(i * 3 + 1) * h, 2 + rnd(i * 7) * 4, i % 3 ? '#ffe9a8' : '#b7a9ec');
  if (k === 6) for (let i = 0; i * 78 < w + 40; i++) { const X = y => 20 + i * 78 + Math.sin(y / 38 + i) * 11; c.beginPath(); for (let y = -10; y <= h + 10; y += 10) c.lineTo(X(y), y); c.strokeStyle = '#a9c795'; c.lineWidth = 3; c.stroke(); for (let y = 6 + (i % 2) * 22, n = 0; y < h; y += 23, n++) { const d = n % 2 ? 1 : -1, x = X(y); if (n % 2 === i % 2) { ell(c, x + d * 8, y, 8.5, 8, '#f3a9b9'); ell(c, x + d * 8, y, 5.4, 5, '#e98aa0'); curve(c, x + d * 8 - 2.5, y + 0.5, x + d * 8, y - 3, x + d * 8 + 2.5, y + 0.5, '#fbd0d9', 1.6); } else ell(c, x + d * 8, y, 7.5, 4, '#bcd6a8', d * -0.5); } }
}
function outside(c, x, y, w, h, look) {
  if (S.town !== 'home') { c.save(); rr(c, x, y, w, h, 16); c.clip(); view(c, S.town, x, y, w, h); c.restore(); return; }
  const s = air(), g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, s[0]); g.addColorStop(1, s[1]); c.save(); rr(c, x, y, w, h, 16); c.clip(); c.fillStyle = g; c.fillRect(x, y, w, h);
  if (sky() === 'night') { for (let i = 0; i < 14; i++) ell(c, x + rnd(i) * w, y + rnd(i * 4) * h * 0.6, 1.4, 1.4, '#fff'); ell(c, x + w * 0.78, y + h * 0.24, 12, 12, '#fff2c2'); } else ell(c, x + w * 0.8, y + h * 0.26, 13, 13, sky() === 'day' ? '#ffe27a' : '#fff0c8');
  for (const [a, b, q] of [[0.25, 0.3, 1], [0.55, 0.18, 0.7]]) for (const d of [-13, 0, 13]) ell(c, x + w * a + d * q, y + h * b + Math.abs(d) * 0.2, 11 * q, 8 * q, s[2]);
  const hill = look === 'snow' ? ['#dfeaf6', '#f7fbff'] : look === 'leaves' ? ['#d8914f', '#e8ab57'] : ['#9bcf8a', '#7fbd78']; ell(c, x + w * 0.2, y + h * 1.1, w * 0.6, h * 0.4, hill[0]); ell(c, x + w * 0.85, y + h * 1.14, w * 0.6, h * 0.42, hill[1]);
  for (const a of [0.15, 0.42, 0.72]) { rr(c, x + w * a, y + h * 0.63, 22, 30, 3, ['#f7c6b0', '#fff1e0', '#c8d8f0'][Math.round(a * 4) % 3]); poly(c, [[x + w * a - 4, y + h * 0.64], [x + w * a + 11, y + h * 0.5], [x + w * a + 26, y + h * 0.64]], look === 'snow' ? '#fff' : '#d8546a'); rr(c, x + w * a + 7, y + h * 0.71, 8, 9, 2, '#ffe28c'); }
  c.restore();
}
export function valance(c, y, w, h = 20) { const n = 13, q = w / n; for (let i = 0; i < n; i++) { c.fillStyle = awn(i); c.fillRect(i * q, 0, q + 0.6, y); ell(c, i * q + q / 2, y, q / 2 + 0.3, h * 0.62, awn(i)); } c.fillStyle = 'rgba(67,18,31,.10)'; c.fillRect(0, y - 5, w, 5); }

// the window of the shop, in the picture that shopBack makes
const pane = (top, counterY) => ({ x: 22, y: top + 36, w: 172, h: Math.min(140, (counterY - top - 26) * 0.62) });
// what moves behind the customers in the shops that have something for it: live() in the window, room() in front of the whole kitchen wall
export function alive(c, W, top, counterY, t) {
  const B = shopOf(S.town); if (!B?.live && !B?.room) return; if (S.set.calm) t *= 0.35;
  if (B.live) { const { x, y, w, h } = pane(top, counterY); c.save(); rr(c, x, y, w, h, 16); c.clip(); B.live(c, x, y, w, h, sky(), t); c.fillStyle = '#fff7f5'; c.fillRect(x + w / 2 - 3, y, 6, h); c.fillRect(x, y + h * 0.46, w, 6); c.restore(); sill(c, x + 74, y + h + 5); }
  if (B.room) { c.save(); c.beginPath(); c.rect(0, top, W, counterY - top); c.clip(); B.room(c, W, top, counterY, t); c.restore(); }
}
export function shopBack(W, top, counterY, scale, look) {
  return sprite(W, counterY + 30, scale, c => {
    wall(c, W, counterY + 30); const y0 = top + 26, room = counterY - y0;
    const wh = Math.min(140, room * 0.62), wx = 22, ww = 172; rr(c, wx - 9, y0 + 5, ww + 18, wh + 18, 22, lookOf().trim[1]); rr(c, wx - 7, y0 + 3, ww + 14, wh + 14, 20, '#fff7f5'); outside(c, wx, y0 + 10, ww, wh, look);
    c.fillStyle = '#fff7f5'; c.fillRect(wx + ww / 2 - 3, y0 + 10, 6, wh); c.fillRect(wx, y0 + 10 + wh * 0.46, ww, 6); rr(c, wx - 14, y0 + wh + 14, ww + 28, 9, 4, S.town === 'home' ? '#e6667b' : lookOf().trim[0]);
    sill(c, wx + 74, y0 + wh + 15);
    for (const [i, sy] of [[0, y0 + 60], [1, y0 + 60 + Math.min(76, room * 0.34)]]) {
      const items = i ? [by('bread', 0), by('layer', 0), by('bread', 3)] : [by('pie', 0), by('cakepop', 3), by('waffle', 1)];
      items.forEach((r, j) => { if (i && j === 2) corner(c, 351, sy - 1); else food(c, r, DONE, 243 + j * 54, sy - 23, 0.47); }); rr(c, 212, sy, 168, 9, 3, '#c97250'); rr(c, 212, sy, 168, 4, 2, '#e39a76'); for (const x of [226, 362]) rr(c, x, sy + 8, 6, 11, 2, '#a8563c');
    }
  });
}
function corner(c, x, y) {
  const k = eq('plant');
  if (k === 0) { food(c, by('bread', 1), DONE, x - 4, y - 32, 0.36); food(c, by('bread', 4), DONE, x + 6, y - 30, 0.36); rr(c, x - 20, y - 23, 40, 23, 6, '#b97a43'); for (let i = 0; i < 4; i++) line(c, [[x - 17, y - 18 + i * 5], [x + 17, y - 18 + i * 5]], '#d79a5f', 2); }
  if (k === 1) { for (const [d, q] of [[-11, '#f27a92'], [0, '#ffd23e'], [11, '#d3213f']]) { curve(c, x, y - 16, x + d * 0.6, y - 28, x + d, y - 36, '#5c9c45', 3); ell(c, x + d, y - 41, 6, 8, q); poly(c, [[x + d - 6, y - 42], [x + d - 4, y - 50], [x + d, y - 44], [x + d + 4, y - 50], [x + d + 6, y - 42]], q); } rr(c, x - 12, y - 21, 24, 21, 5, '#5fb7e0'); }
  if (k === 2) for (const d of [-13, 13]) { rr(c, x + d - 12, y - 34, 24, 34, 6, 'rgba(255,255,255,.85)'); for (let i = 0; i < 4; i++) ell(c, x + d + (i % 2 ? 4 : -4), y - 6 - i * 6, 7, 4, i % 2 ? '#c98a55' : '#8a5636'); rr(c, x + d - 9, y - 40, 18, 7, 3, '#d8314f'); }
  if (k === 3) { rr(c, x - 12, y - 17, 24, 17, 4, '#d8314f'); ell(c, x, y - 31, 18, 18, 'rgba(230,246,252,.95)'); for (let i = 0; i < 12; i++) ell(c, x + rnd(i) * 24 - 12, y - 20 - rnd(i * 3) * 17, 4, 4, RAINBOW[i % 6]); rr(c, x - 8, y - 53, 16, 6, 3, '#d8314f'); }
  if (k === 4) { ell(c, x, y - 15, 18, 15, '#a987d8'); ell(c, x, y - 30, 9, 4, '#8e6bc0'); ell(c, x, y - 34, 3, 3, '#ffd23e'); curve(c, x + 15, y - 12, x + 25, y - 14, x + 24, y - 26, '#a987d8', 5); heart(c, x, y - 14, 6, '#fff'); }
  if (k === 5) { ell(c, x, y - 11, 24, 12, '#ee9440'); ell(c, x - 16, y - 16, 10, 9, '#ee9440'); poly(c, [[x - 24, y - 21], [x - 21, y - 30], [x - 16, y - 23]], '#ee9440'); poly(c, [[x - 15, y - 23], [x - 9, y - 30], [x - 8, y - 20]], '#ee9440'); curve(c, x - 22, y - 15, x - 20, y - 13, x - 18, y - 15, INK, 1.6); curve(c, x - 14, y - 15, x - 12, y - 13, x - 10, y - 15, INK, 1.6); curve(c, x + 20, y - 8, x + 16, y + 1, x - 4, y - 3, '#d77a28', 7); }
  if (k === 6) { for (const d of [-14, 14]) rr(c, x + d - 5, y - 7, 10, 7, 2, '#8a5636'); rr(c, x - 24, y - 5, 48, 5, 2, '#a9683c'); ell(c, x - 2, y - 21, 23, 16, 'rgba(206,234,246,.95)'); rr(c, x + 18, y - 26, 12, 10, 2, 'rgba(206,234,246,.95)'); rr(c, x + 28, y - 27, 6, 12, 2, '#c98a55'); c.save(); c.beginPath(); c.ellipse(x - 2, y - 21, 21, 14, 0, 0, TAU); c.clip(); c.fillStyle = '#6db7dc'; c.fillRect(x - 26, y - 14, 50, 12); c.restore(); poly(c, [[x - 13, y - 17], [x + 10, y - 17], [x + 5, y - 10], [x - 9, y - 10]], '#c9503c'); line(c, [[x - 2, y - 17], [x - 2, y - 34]], '#7c4a34', 1.6); poly(c, [[x - 1, y - 33], [x - 1, y - 19], [x + 9, y - 19]], '#fff'); poly(c, [[x - 3, y - 31], [x - 3, y - 19], [x - 11, y - 19]], '#ffe3a8'); curve(c, x - 18, y - 27, x - 13, y - 34, x - 6, y - 35, '#fff', 2.2); }
}
// the prizes of the weekly challenge, on the window sill. x, y = the middle of the sill; each fits 48 wide and 48 high. Same order as RULES in week.js
export function sill(c, x, y, k = eq('prize')) {
  if (!k) return; c.save(); c.translate(x, y); ell(c, 0, 0, 21, 3, 'rgba(67,18,31,.16)');
  if (k === 1) { rr(c, -17, -7, 34, 7, 3, '#aab3c0'); ell(c, 0, -10, 19, 6, '#5b3323'); rr(c, -3.5, -40, 7, 32, 2, '#7c4a34'); for (const [b, r] of [[-20, 14], [-32, 9]]) { ell(c, 0, b, r, 4.5, '#6d3b24'); for (let i = -2; i < 3; i++) rr(c, i * r * 0.42 - 2, b, 4, 9, 2, '#6d3b24'); ell(c, 0, b - 1, r - 2, 2.8, '#8a5636'); } ell(c, 0, -42, 5, 4, '#6d3b24'); topping(c, 'straw', -13, -11, 0.55); topping(c, 'straw', 13, -11, 0.55); }
  if (k === 2) for (const q of [-1, 1]) { ell(c, q * 13, -9, 11, 8, '#fff'); ell(c, q * 17, -11, 7, 5.5, '#e6ecf4', q * 0.4); curve(c, q * 7, -12, q * 15, -30, q * 7, -34, '#fff', 5); curve(c, q * 7, -34, q * 1, -37, q * 3, -29, '#fff', 5); poly(c, [[q * 4, -29], [q * 0.4, -24], [q * 5.5, -26]], '#ff9d35'); ell(c, q * 5.5, -32, 1.2, 1.4, INK); if (q > 0) heart(c, 0, -44, 5, '#e0405b'); }
  if (k === 3) { ell(c, 0, -2, 14, 4, '#7fbd78'); line(c, [[3, -22], [3, -3]], '#e07b94', 2.4); line(c, [[-3, -20], [-6, -12], [3, -10]], '#e07b94', 2.4); ell(c, 2, -26, 13, 9, '#ff8fb0', 0.2); ell(c, 6, -27, 8, 5, '#ff6f98', 0.3); curve(c, -8, -28, -20, -36, -9, -42, '#ff8fb0', 5); ell(c, -8, -43, 5, 4.4, '#ff8fb0'); poly(c, [[-12, -44], [-19, -40], [-12, -40]], '#4a3038'); ell(c, -8.5, -44, 1.2, 1.4, INK); }
  if (k === 4) { for (const q of [-13, 13]) rr(c, q - 2, -6, 4, 6, 1, '#9a6a12'); rr(c, -18, -32, 36, 27, 5, '#d9a23a'); rr(c, -20, -35, 40, 5, 2.5, '#f2c45c'); rr(c, -11, -24, 22, 14, 3, '#7a3a1a'); ell(c, 0, -13, 7, 5, '#ff9d35'); ell(c, 0, -12, 4, 3, '#ffe15a'); for (const q of [-12, 0, 12]) ell(c, q, -28, 1.8, 1.8, '#9a6a12'); rr(c, 7, -48, 6, 14, 1, '#d9a23a'); rr(c, 5, -49, 10, 4, 2, '#f2c45c'); ell(c, -7, -38, 8, 4.5, '#b9512f'); rr(c, -17, -39, 5, 2.4, 1, '#5b3323'); }
  if (k === 5) { poly(c, [[-15, -17], [15, -17], [11, 0], [-11, 0]], '#c97250'); rr(c, -17, -21, 34, 6, 2, '#e08a63'); for (const [a, b, r] of [[-10, -28, -0.5], [0, -34, 0], [10, -28, 0.5], [-4, -25, -0.2], [6, -24, 0.2]]) ell(c, a, b, 9, 7, '#6ba85a', r); for (const [a, b] of [[-13, -20], [-3, -28], [11, -21], [4, -16]]) topping(c, 'straw', a, b, 0.62); for (const [a, b] of [[-9, -36], [9, -36]]) { ell(c, a, b, 3.4, 3.4, '#fff'); ell(c, a, b, 1.4, 1.4, '#ffd23e'); } }
  if (k === 6) { ell(c, 0, -19, 20, 19, 'rgba(214,240,251,.95)'); c.save(); c.beginPath(); c.ellipse(0, -19, 18, 17, 0, 0, TAU); c.clip(); c.fillStyle = '#7cc8e8'; c.fillRect(-20, -27, 40, 30); ell(c, 0, 0, 20, 5, '#f4d79a'); curve(c, 10, -3, 7, -12, 12, -19, '#4f9b58', 3); c.restore(); poly(c, [[6, -17], [14, -23], [14, -11]], '#fb8a2e'); ell(c, -1, -17, 9, 6, '#ff9d35'); ell(c, -5, -18.5, 1.5, 1.8, INK); ell(c, -12, -25, 1.6, 1.6, '#fff'); ell(c, -10, -30, 1.1, 1.1, '#fff'); ell(c, 0, -37, 12, 2.8, '#fff'); ell(c, 0, -37, 9, 1.7, '#bfe3f2'); }
  if (k === 7) { poly(c, [[-22, -27], [0, -48], [22, -27]], '#7c4a34'); rr(c, -15, -29, 30, 26, 2, '#a9683c'); rr(c, -19, -5, 38, 5, 2, '#7c4a34'); ell(c, 0, -13, 9, 9, '#fff7dc'); line(c, [[0, -13], [0, -19]], INK, 1.6); line(c, [[0, -13], [4, -11]], INK, 1.6); rr(c, -5, -34, 10, 9, 2, '#5b3323'); ell(c, 0, -29.5, 4, 3.6, '#5fb7e0'); poly(c, [[2.5, -30.5], [8, -29], [2.5, -27.5]], '#ffb02e'); ell(c, 1, -30.5, 0.9, 0.9, INK); for (const q of [-18, 18]) heart(c, q * 0.72, -22, 3, '#e0405b'); }
  if (k === 8) { rr(c, -15, -9, 30, 9, 4, '#a987d8'); ell(c, 0, -26, 19, 19, 'rgba(226,244,252,.96)'); ell(c, 0, -11.5, 13, 4, '#fff'); food(c, { cat: 'cupcake', a: 'van', b: 'straw', t: '' }, DONE, 0, -22, 0.24); for (let i = 0; i < 16; i++) rr(c, rnd(i) * 28 - 14, -40 + rnd(i * 3) * 24, 3.4, 1.8, 0.9, RAINBOW[i % 6]); curve(c, -13, -32, -10, -40, -3, -42, '#fff', 2.4); }
  if (k === 9) { poly(c, [[-12, 0], [12, 0], [8, -12], [-8, -12]], '#aab3c0'); poly(c, [[-9, -12], [9, -12], [6, -42], [-6, -42]], '#7a4fb5'); poly(c, [[-6, -41], [6, -41], [4, -48], [-4, -48]], '#aab3c0'); ell(c, 0, -14, 7.5, 3.5, '#ff9d35'); ell(c, -2, -23, 4.2, 5.2, '#ff7a4a'); ell(c, 2.5, -32, 3.2, 4, '#ff9d35'); ell(c, -1, -39, 2, 2.2, '#ffd23e'); ell(c, 0, -27, 14, 21, 'rgba(255,150,90,.16)'); }
  if (k === 10) { rr(c, -11, -6, 22, 6, 2, '#ffd23e'); rr(c, -3, -12, 6, 8, 1, '#e0a928'); heart(c, 0, -26, 18, '#bfe6fa'); poly(c, [[0, -8], [-17, -28], [0, -31]], 'rgba(255,255,255,.55)'); poly(c, [[0, -8], [0, -31], [10, -37], [16, -28]], 'rgba(120,190,232,.55)'); star(c, 13, -42, 5, '#fff', 4, 0.3); star(c, -15, -38, 3.5, '#fff', 4, 0.3); }
  if (k === 11) { for (const q of [-8, -3, 5, 9]) rr(c, q - 1.8, -13, 3.6, 13, 1.5, q > -5 && q < 7 ? '#d9982f' : '#f5bd4a'); ell(c, 1, -16, 13, 7, '#f5bd4a'); poly(c, [[-11, -16], [-4, -20], [-9, -41], [-15, -40]], '#f5bd4a'); ell(c, -14, -42, 7, 4.5, '#f5bd4a', 0.2); for (const q of [-13, -9]) { line(c, [[q, -45], [q, -49]], '#d9982f', 1.8); ell(c, q, -49, 1.6, 1.6, '#8d5a3a'); } ell(c, -15, -43, 1.2, 1.5, INK); for (const [a, b] of [[-4, -17], [3, -19], [8, -15], [-9, -25], [-11, -33], [1, -13]]) ell(c, a, b, 2.3, 2, '#c07a2a'); curve(c, 13, -18, 19, -14, 17, -8, '#d9982f', 2); }
  if (k === 12) { poly(c, [[-12, -15], [12, -15], [9, 0], [-9, 0]], '#e8dfe4'); rr(c, -14, -18, 28, 5, 2, '#fff'); rr(c, -7, -42, 14, 26, 7, '#6ba85a'); curve(c, -6, -26, -16, -26, -15, -35, '#6ba85a', 6); curve(c, 6, -23, 15, -23, 15, -31, '#6ba85a', 6); for (const [a, b] of [[-3, -36], [3, -31], [-2, -25], [4, -39], [2, -20]]) line(c, [[a - 1.5, b], [a + 1.5, b]], '#d6ecc4', 1.3); ell(c, 0, -43, 4.5, 3.5, '#ff8fb0'); }
  c.restore();
}
export function lights(c, y, W, t) {
  const k = eq('lights');
  if (k === 0) for (const x of [60, 195, 330]) { const s = Math.sin(t * 0.9 + x) * 2; line(c, [[x, y - 14], [x + s, y + 10]], '#b98a92', 2); ell(c, x + s, y + 18, 14, 11, '#fffbea'); ell(c, x + s, y + 18, 24, 20, 'rgba(255,240,180,.25)'); line(c, [[x + s - 13, y + 18], [x + s + 13, y + 18]], '#f3dfb7', 1.5); }
  else for (let i = 0; i < 9; i++) {
    const x = 20 + i * 44, d = y + 6 + Math.sin(i / 8 * Math.PI) * 7 + (i % 2) * 5, on = 0.75 + 0.25 * Math.sin(t * 3 + i * 2); if (i < 8) curve(c, x, d - 7, x + 22, d + 4, x + 44, y + 6 + Math.sin((i + 1) / 8 * Math.PI) * 7 + ((i + 1) % 2) * 5 - 7, '#8a5a66', 1.6); c.globalAlpha = 0.28 * on; ell(c, x, d, 14, 14, '#fff0a8'); c.globalAlpha = 1;
    if (k === 1) ell(c, x, d, 5, 6.5, mix('#ffd86b', '#fff8d8', on)); if (k === 2) heart(c, x, d, 7, mix('#ff6f91', '#ffc4d2', on * 0.5)); if (k === 3) topping(c, 'cherry', x, d + 4, 0.8); if (k === 4) star(c, x, d, 8, mix('#ffd23e', '#fff3b8', on)); if (k === 5) poly(c, [[x - 5, d - 3], [x, d - 9], [x + 5, d - 3], [x, d + 9]], mix('#a5d8ee', '#ffffff', on));
    if (k === 6) { rr(c, x - 3, d - 1, 6, 9, 3, '#fff3dc'); c.beginPath(); c.moveTo(x - 10, d + 1); c.quadraticCurveTo(x - 9, d - 11, x, d - 11); c.quadraticCurveTo(x + 9, d - 11, x + 10, d + 1); c.closePath(); c.fillStyle = mix(i % 2 ? '#f08a5a' : '#e85c6c', '#ffc6b0', on * 0.45); c.fill(); for (const [a, b, r] of [[-4, -4, 1.9], [3.5, -6.5, 1.6], [5, -1.5, 1.4]]) ell(c, x + a, d + b, r, r * 0.9, '#fffaf0'); }
  }
}
export function counterFront(c, y, W, h) {
  const k = LOOKS[S.town]?.counter || COUNTER[eq('counter')]; c.fillStyle = k[0]; c.fillRect(0, y, W, h + 10); c.fillStyle = k[2]; for (let x = 0; x < W; x += 65) c.fillRect(x, y + 14, 2.5, h); if (S.town === 'home' && eq('counter') === 2) { c.fillStyle = 'rgba(255,255,255,.18)'; for (let a = y + 26; a < y + h; a += 22) c.fillRect(0, a, W, 2); }
  c.fillStyle = 'rgba(67,18,31,.22)'; c.fillRect(0, y + 12, W, 6); rr(c, -6, y - 2, W + 12, 15, 5, k[1]); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, y, W, 3);
}

// ---- the shopfront poster behind the home screen
const air = () => (S.town === 'space' ? ['#1d1746', '#5a3a92'] : shopOf(S.town)?.air || SKY[sky()]);
export function facade(W, H, st, sb, scale, look, sign) {
  const base = H - sb - 208, T = lookOf(), town = S.town;
  return Object.assign(sprite(W, H, scale, c => {
    const s = air(), g = c.createLinearGradient(0, 0, 0, base); g.addColorStop(0, s[0]); g.addColorStop(1, s[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // a shop with an air of its own fills everything up to the edge, the others have plain sky behind the pills
    const own = shopOf(town)?.air, vy = own ? 0 : st + 50; if (town !== 'home') view(c, town, 0, vy, W, base - vy); c.fillStyle = town === 'space' ? '#1d1746' : s[0]; if (town !== 'home') { if (!own) c.fillRect(0, 0, W, st + 51); } else {
    if (sky() === 'night') for (let i = 0; i < 40; i++) ell(c, rnd(i) * W, rnd(i * 4) * base * 0.5, 1.3, 1.3, '#fff');
    for (const [x, y, q] of [[60, st + 84, 1.3], [320, st + 66, 1.1]]) for (const d of [-20, 0, 20]) ell(c, x + d * q, y + Math.abs(d) * 0.25, 17 * q, 12 * q, s[2]);
    for (const [x, h, k] of [[-14, 210, '#f3b9a0'], [330, 240, '#b7cdea']]) { rr(c, x, base - h, 80, h, 4, mix(k, s[0], 0.25)); poly(c, [[x - 8, base - h + 4], [x + 40, base - h - 40], [x + 88, base - h + 4]], mix('#a14a5a', s[0], 0.25)); for (let i = 0; i < 2; i++) rr(c, x + 14 + i * 32, base - h + 26, 18, 24, 3, '#ffe9a8'); }
    }
    const top = Math.max(st + 154, base - 372), bx = 28, bw = W - 56, wallC = T.wall;
    rr(c, bx, top + 30, bw, base - top - 30, 10, wallC); c.fillStyle = T.line; for (let y = top + 50; y < base; y += 15) c.fillRect(bx, y, bw, 2);
    rr(c, bx - 9, top + 18, bw + 18, 16, 6, T.trim[1]); rr(c, bx - 9, top + 14, bw + 18, 14, 6, T.trim[0]);
    for (const x of [bx, bx + bw - 12]) rr(c, x, top + 32, 12, base - top - 32, 2, T.post);
    if (look === 'snow') for (let i = 0; i < 14; i++) ell(c, 22 + i * 27, top + 15, 17, 7, '#fff');
    // sign
    const sy = top - 34; rr(c, 44, sy + 5, W - 88, 92, 26, T.sign[1]); rr(c, 44, sy, W - 88, 92, 26, T.sign[0]); rr(c, 51, sy + 7, W - 102, 78, 20, '#fff4f2');
    text(c, 'Cherry Cakes', W / 2, sy + 37, 41, T.ink, { font: DISPLAY, max: W - 124 }); text(c, sign, W / 2, sy + 67, 17, INK, { weight: 800, max: W - 140 });
    // snow lies on the sign behind the cherries, and each cherry wears its own cap of it
    if (look === 'snow') for (let i = 0; i < 9; i++) ell(c, 66 + i * 32, sy - 1, 19, 6, '#fff');
    for (const [x, y, z] of [[58, sy + 4, 2], [W - 62, sy + 6, 1.8]]) { topping(c, 'cherry', x, y, z, 1); if (look === 'snow') { const r = 9.4 * z, cy = y + 2 * z; c.beginPath(); c.arc(x, cy, r + 1.6, Math.PI * 1.1, Math.PI * 1.9); const a = Math.cos(Math.PI * 1.1) * (r + 1.6), b = cy + Math.sin(Math.PI * 1.1) * (r + 1.6); c.quadraticCurveTo(x - a * 0.72, b + 5, x - a * 0.42, b - 1.5); c.quadraticCurveTo(x - a * 0.2, b + 6, x + a * 0.05, b); c.quadraticCurveTo(x + a * 0.35, b + 7, x + a * 0.6, b - 0.5); c.quadraticCurveTo(x + a * 0.85, b + 4, x + a, b); c.closePath(); c.fillStyle = '#fff'; c.fill(); curve(c, x + 1.4 * z, cy - r * 0.86, x + 1.5 * z, cy - r * 1.15, x + 2 * z, cy - r * 1.4, '#5f8a3a', 1.5 * z); } }
    // awning
    const ay = top + 74, ah = 52, n = 12, q = (bw + 28) / n; for (let i = 0; i < n; i++) { const x = bx - 14 + i * q; poly(c, [[bx + 4 + i * (bw - 8) / n, ay], [bx + 4 + (i + 1) * (bw - 8) / n, ay], [x + q, ay + ah], [x, ay + ah]], awn(i)); ell(c, x + q / 2, ay + ah, q / 2, 10, awn(i)); } c.fillStyle = 'rgba(67,18,31,.1)'; c.fillRect(bx + 2, ay + ah + 9, bw - 4, 8);
    // window
    const wy = ay + ah + 18, wh = base - wy - 40, wx = bx + 20, ww = 176; rr(c, wx - 7, wy - 5, ww + 14, wh + 12, 10, T.frame); rr(c, wx, wy, ww, wh, 6, sky() === 'night' ? '#ffdf9a' : '#ffe9bf');
    const shelf = (y, ids, z) => { ids.forEach((r, i) => food(c, by(...r), DONE, wx + 31 + i * 57, y - 48 * z, z)); rr(c, wx, y, ww, 6, 2, '#c97250'); };
    if (wh > 128) shelf(wy + wh * 0.46, [['cupcake', 0], ['donut', 1], ['cakepop', 3]], 0.5); shelf(wy + wh - 6, [['layer', 0], ['pie', 0], ['layer', 12]], 0.55);
    c.globalAlpha = 0.25; poly(c, [[wx + 20, wy], [wx + 62, wy], [wx + 18, wy + wh], [wx, wy + wh], [wx, wy + 30]], '#fff'); c.globalAlpha = 1; rr(c, wx - 12, wy + wh + 4, ww + 24, 12, 4, '#fff7f5');
    for (let i = 0; i < 9; i++) { ell(c, wx + i * 22, wy + wh + 4, 11, 8, '#6ba85a'); ell(c, wx + i * 22 + 3, wy + wh - 2, 4.5, 4.5, T.flower[i % 2]); }
    // doorway, the baker stands here
    const dx = bx + bw - 104, dw = 82; rr(c, dx - 7, wy - 5, dw + 14, base - wy + 5, 10, T.frame); rr(c, dx, wy + 2, dw, base - wy - 2, 5, '#7c3a30'); const dg = c.createLinearGradient(0, wy, 0, base); dg.addColorStop(0, '#ffd98f'); dg.addColorStop(1, '#ffb98a'); rr(c, dx + 3, wy + 5, dw - 6, base - wy - 5, 4, dg);
    // street
    c.fillStyle = look === 'snow' ? '#eef4fb' : T.street[0]; c.fillRect(0, base - 2, W, H - base + 2); c.fillStyle = look === 'snow' ? '#d7e4f2' : T.street[1]; c.fillRect(0, base - 2, W, 5); for (let i = 0; i < 7; i++) c.fillRect(i * 62 + 12, base + 3, 2, 34);
  }), { base, doorX: W - 91, scaleD: 1 });
}

// the lower half of the door, drawn in front of the baker
export function halfDoor(c, x, base) { rr(c, x - 38, base - 50, 76, 50, 4, lookOf().door[0]); rr(c, x - 42, base - 56, 84, 10, 5, lookOf().door[1]); rr(c, x - 29, base - 38, 58, 30, 6, lookOf().door[2]); heart(c, x, base - 23, 9, '#ffd3da'); }

// ---- drifting snow, petals, leaves, hearts, confetti
export class Drift {
  constructor(look, n = 26) { if (typeof look === 'function') { this.p = []; this.own = look; return; } this.look = look; this.p = look ? Array.from({ length: n }, (_, i) => ({ x: rnd(i) * 390, y: rnd(i * 3) * 900, s: 0.6 + rnd(i * 5) * 0.8, v: 18 + rnd(i * 7) * 26, r: rnd(i * 9) * 6, i })) : []; }
  draw(c, dt, H, t) {
    if (this.own) return this.own(c, 390, H, t);
    for (const p of this.p) {
      if (this.look === 'bubbles') { p.y -= p.v * dt; if (p.y < -12) { p.y = H + 12; p.x = Math.random() * 390; } } else p.y += p.v * dt * (this.look === 'confetti' ? 2 : 1); p.x += Math.sin(t * 0.8 + p.r) * 12 * dt; if (p.y > H + 12 && this.look !== 'bubbles') { p.y = -12; p.x = Math.random() * 390; }
      c.save(); c.translate(p.x, p.y); c.rotate(p.r + t * 0.6);
      if (this.look === 'bubbles') { c.rotate(-p.r - t * 0.6); const r = 5.5 * p.s; ell(c, 0, 0, r, r, 'rgba(255,255,255,.22)'); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.4; c.stroke(); ell(c, -r * 0.35, -r * 0.4, r * 0.26, r * 0.2, '#fff'); }
      if (this.look === 'sparkles') { c.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.7 + p.i)); star(c, 0, 0, 6 * p.s, ['#fff6c9', '#ffd3ee', '#d6f3ff'][p.i % 3], 4, 0.3); } if (this.look === 'spores') { c.globalAlpha = 0.75; ell(c, 0, 0, 2.8 * p.s, 2.8 * p.s, ['#fff2d6', '#ffd9d2', '#e9f6c9'][p.i % 3]); }
      if (this.look === 'snow') ell(c, 0, 0, 3.4 * p.s, 3.4 * p.s, 'rgba(255,255,255,.92)'); if (this.look === 'petals') ell(c, 0, 0, 6 * p.s, 3.4 * p.s, '#ffb3c8');
      if (this.look === 'leaves') { ell(c, 0, 0, 7 * p.s, 3.6 * p.s, ['#d9682e', '#eda23a', '#b8432f'][p.i % 3]); } if (this.look === 'hearts') { c.rotate(-p.r - t * 0.6); heart(c, 0, 0, 7 * p.s, p.i % 2 ? '#ff6f91' : '#ffb3c8'); } if (this.look === 'confetti') rr(c, -4, -2.4, 8, 4.8, 1, RAINBOW[p.i % 6]);
      c.restore();
    }
  }
}
export { RAINBOW };
