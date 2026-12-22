// The bakery itself: the shopfront on the home screen and the inside during a shift.
import { TAU, clamp, mix, dark, light, ell, rr, poly, line, curve, text, star, heart, rnd, sprite, DISPLAY, INK } from './draw.js';
import { eq } from './store.js';
import { food, DONE, topping } from './art-food.js';
import { RECIPES } from './recipes.js';

const AWN = [['#d8314f', '#fff4f2'], ['#8dbf72', '#fbfff3'], ['#f7bb2f', '#fffbe8'], ['#5a78c9', '#f3f7ff'], ['#a987d8', '#fbf5ff'], null];
const RAINBOW = ['#f0536e', '#fb9a4b', '#ffd64f', '#7fc97b', '#5fb7e0', '#a987d8'];
const awn = i => { const a = AWN[eq('awning')]; return a ? a[i % 2] : RAINBOW[i % 6]; };
const COUNTER = [['#a8563c', '#c97250', '#8e4430'], ['#e9e4ea', '#ffffff', '#cfc8d3'], ['#2f9a92', '#c8f0ea', '#227a74'], ['#f0b63a', '#ffe08a', '#d69a1f'], ['#5b3323', '#7c4a34', '#452416'], ['#c08a24', '#ffe28c', '#9a6a12']];
const by = (id, n) => RECIPES.find(r => r.id === id + n);

export function sky(h = new Date().getHours()) { return h < 6 || h >= 20 ? 'night' : h < 9 ? 'dawn' : h >= 17 ? 'dusk' : 'day'; }
const SKY = { day: ['#8fd3f4', '#d9f2fb', '#fff'], dawn: ['#f9b8c4', '#ffe4c9', '#fff'], dusk: ['#ef8f8a', '#ffc98f', '#ffe9d2'], night: ['#2b2a5c', '#54488a', '#8478b8'] };

function wall(c, w, h) {
  const k = eq('wall'); const B = ['#ffdbe2', '#fff1ee', '#dff4e6', '#d6edf9', '#ece2fa', '#2f2d5e'][k]; c.fillStyle = B; c.fillRect(0, 0, w, h);
  if (k === 0) { c.fillStyle = '#ffcdd7'; for (let x = 0; x < w; x += 52) c.fillRect(x, 0, 26, h); }
  if (k === 1) for (let y = 14, r = 0; y < h; y += 44, r++) for (let x = r % 2 ? 26 : 0; x < w + 20; x += 52) topping(c, 'cherry', x, y, 0.75);
  if (k === 2) { c.fillStyle = 'rgba(120,200,155,.28)'; for (let x = 0; x < w; x += 44) c.fillRect(x, 0, 22, h); for (let y = 0; y < h; y += 44) c.fillRect(0, y, w, 22); }
  if (k === 3) for (let y = 10, r = 0; y < h; y += 28, r++) for (let x = r % 2 ? 20 : 0; x < w + 10; x += 40) ell(c, x, y, 6, 6, '#fff');
  if (k === 4) for (let y = 14, r = 0; y < h; y += 36, r++) for (let x = r % 2 ? 24 : 0; x < w + 10; x += 48) heart(c, x, y, 7, r % 3 ? '#d5c0f2' : '#ffc4d8');
  if (k === 5) for (let i = 0; i < 70; i++) star(c, rnd(i) * w, rnd(i * 3 + 1) * h, 2 + rnd(i * 7) * 4, i % 3 ? '#ffe9a8' : '#b7a9ec');
}
function outside(c, x, y, w, h, look) {
  const s = SKY[sky()], g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, s[0]); g.addColorStop(1, s[1]); c.save(); rr(c, x, y, w, h, 16); c.clip(); c.fillStyle = g; c.fillRect(x, y, w, h);
  if (sky() === 'night') { for (let i = 0; i < 14; i++) ell(c, x + rnd(i) * w, y + rnd(i * 4) * h * 0.6, 1.4, 1.4, '#fff'); ell(c, x + w * 0.78, y + h * 0.24, 12, 12, '#fff2c2'); } else ell(c, x + w * 0.8, y + h * 0.26, 13, 13, sky() === 'day' ? '#ffe27a' : '#fff0c8');
  for (const [a, b, q] of [[0.25, 0.3, 1], [0.55, 0.18, 0.7]]) for (const d of [-13, 0, 13]) ell(c, x + w * a + d * q, y + h * b + Math.abs(d) * 0.2, 11 * q, 8 * q, s[2]);
  const hill = look === 'snow' ? ['#dfeaf6', '#f7fbff'] : look === 'leaves' ? ['#d8914f', '#e8ab57'] : ['#9bcf8a', '#7fbd78']; ell(c, x + w * 0.2, y + h * 1.1, w * 0.6, h * 0.4, hill[0]); ell(c, x + w * 0.85, y + h * 1.14, w * 0.6, h * 0.42, hill[1]);
  for (const a of [0.15, 0.42, 0.72]) { rr(c, x + w * a, y + h * 0.63, 22, 30, 3, ['#f7c6b0', '#fff1e0', '#c8d8f0'][Math.round(a * 4) % 3]); poly(c, [[x + w * a - 4, y + h * 0.64], [x + w * a + 11, y + h * 0.5], [x + w * a + 26, y + h * 0.64]], look === 'snow' ? '#fff' : '#d8546a'); rr(c, x + w * a + 7, y + h * 0.71, 8, 9, 2, '#ffe28c'); }
  c.restore();
}
export function valance(c, y, w, h = 20) { const n = 13, q = w / n; for (let i = 0; i < n; i++) { c.fillStyle = awn(i); c.fillRect(i * q, 0, q + 0.6, y); ell(c, i * q + q / 2, y, q / 2 + 0.3, h * 0.62, awn(i)); } c.fillStyle = 'rgba(67,18,31,.10)'; c.fillRect(0, y - 5, w, 5); }

export function shopBack(W, top, counterY, scale, look) {
  return sprite(W, counterY + 30, scale, c => {
    wall(c, W, counterY + 30); const y0 = top + 26, room = counterY - y0;
    const wh = Math.min(140, room * 0.62), wx = 22, ww = 172; rr(c, wx - 9, y0 + 5, ww + 18, wh + 18, 22, '#b72541'); rr(c, wx - 7, y0 + 3, ww + 14, wh + 14, 20, '#fff7f5'); outside(c, wx, y0 + 10, ww, wh, look);
    c.fillStyle = '#fff7f5'; c.fillRect(wx + ww / 2 - 3, y0 + 10, 6, wh); c.fillRect(wx, y0 + 10 + wh * 0.46, ww, 6); rr(c, wx - 14, y0 + wh + 14, ww + 28, 9, 4, '#e6667b');
    for (const [i, sy] of [[0, y0 + 60], [1, y0 + 60 + Math.min(76, room * 0.34)]]) {
      const items = i ? [by('bread', 0), by('layer', 0), by('bread', 3)] : [by('pie', 0), by('macaron', 0), by('cupcake', 4)];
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
}
export function lights(c, y, W, t) {
  const k = eq('lights');
  if (k === 0) for (const x of [60, 195, 330]) { const s = Math.sin(t * 0.9 + x) * 2; line(c, [[x, y - 14], [x + s, y + 10]], '#b98a92', 2); ell(c, x + s, y + 18, 14, 11, '#fffbea'); ell(c, x + s, y + 18, 24, 20, 'rgba(255,240,180,.25)'); line(c, [[x + s - 13, y + 18], [x + s + 13, y + 18]], '#f3dfb7', 1.5); }
  else for (let i = 0; i < 9; i++) {
    const x = 20 + i * 44, d = y + 6 + Math.sin(i / 8 * Math.PI) * 7 + (i % 2) * 5, on = 0.75 + 0.25 * Math.sin(t * 3 + i * 2); if (i < 8) curve(c, x, d - 7, x + 22, d + 4, x + 44, y + 6 + Math.sin((i + 1) / 8 * Math.PI) * 7 + ((i + 1) % 2) * 5 - 7, '#8a5a66', 1.6); c.globalAlpha = 0.28 * on; ell(c, x, d, 14, 14, '#fff0a8'); c.globalAlpha = 1;
    if (k === 1) ell(c, x, d, 5, 6.5, mix('#ffd86b', '#fff8d8', on)); if (k === 2) heart(c, x, d, 7, mix('#ff6f91', '#ffc4d2', on * 0.5)); if (k === 3) topping(c, 'cherry', x, d + 4, 0.8); if (k === 4) star(c, x, d, 8, mix('#ffd23e', '#fff3b8', on)); if (k === 5) poly(c, [[x - 5, d - 3], [x, d - 9], [x + 5, d - 3], [x, d + 9]], mix('#a5d8ee', '#ffffff', on));
  }
}
export function counterFront(c, y, W, h) {
  const k = COUNTER[eq('counter')]; c.fillStyle = k[0]; c.fillRect(0, y, W, h + 10); c.fillStyle = k[2]; for (let x = 0; x < W; x += 65) c.fillRect(x, y + 14, 2.5, h); if (eq('counter') === 2) { c.fillStyle = 'rgba(255,255,255,.18)'; for (let a = y + 26; a < y + h; a += 22) c.fillRect(0, a, W, 2); }
  c.fillStyle = 'rgba(67,18,31,.22)'; c.fillRect(0, y + 12, W, 6); rr(c, -6, y - 2, W + 12, 15, 5, k[1]); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, y, W, 3);
}

// ---- the shopfront poster behind the home screen
export function facade(W, H, st, sb, scale, look, sign) {
  const base = H - sb - 208;
  return Object.assign(sprite(W, H, scale, c => {
    const s = SKY[sky()], g = c.createLinearGradient(0, 0, 0, base); g.addColorStop(0, s[0]); g.addColorStop(1, s[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (sky() === 'night') for (let i = 0; i < 40; i++) ell(c, rnd(i) * W, rnd(i * 4) * base * 0.5, 1.3, 1.3, '#fff');
    for (const [x, y, q] of [[60, st + 84, 1.3], [320, st + 66, 1.1]]) for (const d of [-20, 0, 20]) ell(c, x + d * q, y + Math.abs(d) * 0.25, 17 * q, 12 * q, s[2]);
    for (const [x, h, k] of [[-14, 210, '#f3b9a0'], [330, 240, '#b7cdea']]) { rr(c, x, base - h, 80, h, 4, mix(k, s[0], 0.25)); poly(c, [[x - 8, base - h + 4], [x + 40, base - h - 40], [x + 88, base - h + 4]], mix('#a14a5a', s[0], 0.25)); for (let i = 0; i < 2; i++) rr(c, x + 14 + i * 32, base - h + 26, 18, 24, 3, '#ffe9a8'); }
    const top = Math.max(st + 128, base - 372), bx = 28, bw = W - 56, wallC = '#fff3ee';
    rr(c, bx, top + 30, bw, base - top - 30, 10, wallC); c.fillStyle = 'rgba(214,72,98,.10)'; for (let y = top + 50; y < base; y += 15) c.fillRect(bx, y, bw, 2);
    rr(c, bx - 9, top + 18, bw + 18, 16, 6, '#b72541'); rr(c, bx - 9, top + 14, bw + 18, 14, 6, '#e0405b');
    for (const x of [bx, bx + bw - 12]) rr(c, x, top + 32, 12, base - top - 32, 2, '#ffd3da');
    if (look === 'snow') for (let i = 0; i < 14; i++) ell(c, 22 + i * 27, top + 15, 17, 7, '#fff');
    // sign
    const sy = top - 34; rr(c, 44, sy + 5, W - 88, 92, 26, '#8e1c33'); rr(c, 44, sy, W - 88, 92, 26, '#d8314f'); rr(c, 51, sy + 7, W - 102, 78, 20, '#fff4f2');
    text(c, 'Cherry Cakes', W / 2, sy + 37, 41, '#d8314f', { font: DISPLAY, max: W - 124 }); text(c, sign, W / 2, sy + 67, 17, INK, { weight: 800, max: W - 140 });
    topping(c, 'cherry', 58, sy + 4, 2, 1); topping(c, 'cherry', W - 62, sy + 6, 1.8, 1);
    // awning
    const ay = top + 74, ah = 52, n = 12, q = (bw + 28) / n; for (let i = 0; i < n; i++) { const x = bx - 14 + i * q; poly(c, [[bx + 4 + i * (bw - 8) / n, ay], [bx + 4 + (i + 1) * (bw - 8) / n, ay], [x + q, ay + ah], [x, ay + ah]], awn(i)); ell(c, x + q / 2, ay + ah, q / 2, 10, awn(i)); } c.fillStyle = 'rgba(67,18,31,.1)'; c.fillRect(bx + 2, ay + ah + 9, bw - 4, 8);
    // window
    const wy = ay + ah + 18, wh = base - wy - 40, wx = bx + 20, ww = 176; rr(c, wx - 7, wy - 5, ww + 14, wh + 12, 10, '#d8314f'); rr(c, wx, wy, ww, wh, 6, sky() === 'night' ? '#ffdf9a' : '#ffe9bf');
    const shelf = (y, ids, z) => { ids.forEach((r, i) => food(c, by(...r), DONE, wx + 31 + i * 57, y - 48 * z, z)); rr(c, wx, y, ww, 6, 2, '#c97250'); };
    if (wh > 128) shelf(wy + wh * 0.46, [['cupcake', 0], ['donut', 1], ['cupcake', 6]], 0.5); shelf(wy + wh - 6, [['layer', 0], ['pie', 0], ['layer', 12]], 0.55);
    c.globalAlpha = 0.25; poly(c, [[wx + 20, wy], [wx + 62, wy], [wx + 18, wy + wh], [wx, wy + wh], [wx, wy + 30]], '#fff'); c.globalAlpha = 1; rr(c, wx - 12, wy + wh + 4, ww + 24, 12, 4, '#fff7f5');
    for (let i = 0; i < 9; i++) { ell(c, wx + i * 22, wy + wh + 4, 11, 8, '#6ba85a'); ell(c, wx + i * 22 + 3, wy + wh - 2, 4.5, 4.5, i % 2 ? '#ff6f91' : '#fff'); }
    // doorway, the baker stands here
    const dx = bx + bw - 104, dw = 82; rr(c, dx - 7, wy - 5, dw + 14, base - wy + 5, 10, '#d8314f'); rr(c, dx, wy + 2, dw, base - wy - 2, 5, '#7c3a30'); const dg = c.createLinearGradient(0, wy, 0, base); dg.addColorStop(0, '#ffd98f'); dg.addColorStop(1, '#ffb98a'); rr(c, dx + 3, wy + 5, dw - 6, base - wy - 5, 4, dg);
    // street
    c.fillStyle = look === 'snow' ? '#eef4fb' : '#f1c9c0'; c.fillRect(0, base - 2, W, H - base + 2); c.fillStyle = look === 'snow' ? '#d7e4f2' : '#e2ada5'; c.fillRect(0, base - 2, W, 5); for (let i = 0; i < 7; i++) c.fillRect(i * 62 + 12, base + 3, 2, 34);
    if (look === 'snow') { for (let i = 0; i < 9; i++) ell(c, 66 + i * 32, sy - 1, 19, 6, '#fff'); }
  }), { base, doorX: W - 91, scaleD: 1 });
}

// the lower half of the door, drawn in front of the baker
export function halfDoor(c, x, base) { rr(c, x - 38, base - 50, 76, 50, 4, '#b72541'); rr(c, x - 42, base - 56, 84, 10, 5, '#ff8fa3'); rr(c, x - 29, base - 38, 58, 30, 6, '#d8314f'); heart(c, x, base - 23, 9, '#ffd3da'); }

// ---- drifting snow, petals, leaves, hearts, confetti
export class Drift {
  constructor(look, n = 26) { this.look = look; this.p = look ? Array.from({ length: n }, (_, i) => ({ x: rnd(i) * 390, y: rnd(i * 3) * 900, s: 0.6 + rnd(i * 5) * 0.8, v: 18 + rnd(i * 7) * 26, r: rnd(i * 9) * 6, i })) : []; }
  draw(c, dt, H, t) {
    for (const p of this.p) {
      p.y += p.v * dt * (this.look === 'confetti' ? 2 : 1); p.x += Math.sin(t * 0.8 + p.r) * 12 * dt; if (p.y > H + 12) { p.y = -12; p.x = Math.random() * 390; }
      c.save(); c.translate(p.x, p.y); c.rotate(p.r + t * 0.6);
      if (this.look === 'snow') ell(c, 0, 0, 3.4 * p.s, 3.4 * p.s, 'rgba(255,255,255,.92)'); if (this.look === 'petals') ell(c, 0, 0, 6 * p.s, 3.4 * p.s, '#ffb3c8');
      if (this.look === 'leaves') { ell(c, 0, 0, 7 * p.s, 3.6 * p.s, ['#d9682e', '#eda23a', '#b8432f'][p.i % 3]); } if (this.look === 'hearts') { c.rotate(-p.r - t * 0.6); heart(c, 0, 0, 7 * p.s, p.i % 2 ? '#ff6f91' : '#ffb3c8'); } if (this.look === 'confetti') rr(c, -4, -2.4, 8, 4.8, 1, RAINBOW[p.i % 6]);
      c.restore();
    }
  }
}
export { RAINBOW };
