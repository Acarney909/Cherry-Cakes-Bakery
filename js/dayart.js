// What the special days look like: a small mark for each, the tag at the top of the screen, and decorations behind the guests. EVENTS in shift.js has the rules.
// Also the small things that belong to kitchen upgrades and stand on the counter.
import { TAU, INK, ell, rr, poly, line, curve, text, dark, light } from './draw.js';
import { RECIPES, CATS } from './recipes.js';
import { icon } from './art-food.js';
import { skullOf } from './art-people.js';

const KEY = { craze: '#e0405b', critters: '#a9683c', cater: '#4b83c4', party: '#8f6cc0', fussy: '#c22240', double: '#e08a1e', hot: '#e8672c', sweet: '#d8508c' };
const FLAGS = { craze: ['#ff9db0', '#ffd98a'], critters: ['#e7c08e', '#a9d3a0'], cater: ['#a9cfe8', '#ffe0a0'], party: ['#ff8fa8', '#ffd35c', '#8fd0c0', '#b9a0e6'], fussy: ['#ff9db0', '#fff3dc'], double: ['#ffc46b', '#ff9d7a'], hot: ['#ffb45c', '#ffe08a'], sweet: ['#ffa6cd', '#c9b3ea'] };
const MARK = {
  critters: (c, k) => { ell(c, 0, 4, 6, 4.8, k); for (const [x, y] of [[-7.4, -1], [-2.8, -5.6], [2.8, -5.6], [7.4, -1]]) ell(c, x, y, 2.4, 3, k, x * 0.05); },
  cater: c => { rr(c, -9, -4, 18, 13, 2, '#d9a066'); rr(c, -10, -7, 20, 5.5, 2, '#e8b67e'); c.fillStyle = '#e0405b'; c.fillRect(-2, -7, 4, 16); for (const d of [-1, 1]) ell(c, d * 3.6, -8.6, 3.6, 2.2, '#e0405b', d * 0.4); },
  party: c => { curve(c, 0, 5, 2, 8, -1, 11, '#8a5a66', 1.2); ell(c, 0, -2, 7, 8, '#8f6cc0'); poly(c, [[-2, 7.6], [2, 7.6], [0, 5]], '#7a58ab'); ell(c, -2.6, -5, 1.8, 2.6, '#cbb8ea', 0.5); },
  fussy: c => { ell(c, 0, 0, 9, 9, '#c22240'); text(c, '!', 0, 0.8, 15, '#fff', { weight: 900 }); },
  double: c => { for (const x of [4.5, -4.5]) { ell(c, x, 0, 7.2, 7.2, '#fff'); c.strokeStyle = '#e08a1e'; c.lineWidth = 2; c.stroke(); line(c, [[x, -4], [x, 0], [x + 2.8, 1.6]], INK, 1.6); } },
  hot: (c, k, t = 0) => { for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * 0.3; line(c, [[Math.cos(a) * 7.6, Math.sin(a) * 7.6], [Math.cos(a) * 10.4, Math.sin(a) * 10.4]], '#ff9d35', 2.2); } ell(c, 0, 0, 6, 6, '#ffc62e'); },
  sweet: c => { for (const d of [-1, 1]) poly(c, [[d * 5, 0], [d * 11, -5], [d * 11, 5]], '#ff9dc6'); ell(c, 0, 0, 6.4, 6.4, '#e8508c'); curve(c, -3, -3.6, 1, 0, -2.4, 4.2, '#ffd3e6', 2); curve(c, 1.6, -4.4, 5, 0, 2, 4.4, '#ffd3e6', 2); },
};
// the mark of a day, about 20 points wide
export function mark(c, ev, x, y, s = 1, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); if (ev.id === 'craze') { const r = RECIPES.find(r => r.cat === ev.cat), k = r && icon(r, 40); if (k) c.drawImage(k, -13, -13, 26, 26); } else MARK[ev.id]?.(c, KEY[ev.id], t); c.restore();
}
// what the tag says: short, and true at this very moment
const SAY = {
  craze: s => CATS[s.plan.ev.cat].name + ' +40%', critters: s => (s.stat.ev.n ? s.stat.ev.n + (s.stat.ev.n > 1 ? ' presents' : ' present') : 'Critters!'), cater: s => (s.stat.ev.n ? s.stat.ev.n + (s.stat.ev.n > 1 ? ' boxes done' : ' box done') : 'Catering'),
  party: () => 'Tips +50%', fussy: () => 'Wishes +20%', double: s => (s.rushing ? 'Tips +50%!' : 'Two rushes'), hot: () => 'Cold +25%', sweet: () => 'Tips ×2',
};
// between the hearts and the goals, at the height of both
export function tag(c, s, x0, x1, y, t) {
  const ev = s.plan.ev, say = SAY[ev.id]; if (!say || s.mode !== 'day') return; const str = say(s), k = KEY[ev.id], on = ev.id === 'double' && s.rushing;
  c.font = '900 13.5px Nunito, "Arial Rounded MT Bold", system-ui, sans-serif'; const w = Math.min(x1 - x0, c.measureText(str).width + 40), x = (x0 + x1 - w) / 2; rr(c, x, y - 11, w, 22, 11, on ? k : '#fff'); c.strokeStyle = k; c.lineWidth = 2; c.stroke();
  mark(c, ev, x + 16, y, 0.84 + Math.sin(t * 3) * 0.03, t); text(c, str, x + 29, y + 0.8, 13.5, on ? '#fff' : dark(k, 0.18), { align: 'left', weight: 900, max: w - 37 });
}
// strings of flags along the ceiling, and something of its own for some days. Drawn behind the guests
export function dress(c, s, W, top, low, t) {
  const ev = s.plan.ev, F = FLAGS[ev.id]; if (!F || s.mode !== 'day') return; c.save(); c.beginPath(); c.rect(0, top, W, low - top); c.clip();
  if (ev.id === 'hot') { const g = c.createLinearGradient(0, top, 0, low); g.addColorStop(0, 'rgba(255,176,84,.34)'); g.addColorStop(1, 'rgba(255,176,84,.06)'); c.fillStyle = g; c.fillRect(0, top, W, low - top); }
  const n = 4, w = W / n, at = (i, f) => [i * w + f * w, top + 34 + Math.sin(f * Math.PI) * 17 + Math.sin(t * 1.3 + i) * 1.2]; let q = 0;
  for (let i = 0; i < n; i++) {
    c.beginPath(); for (let f = 0; f <= 1.001; f += 0.1) c[f ? 'lineTo' : 'moveTo'](...at(i, f)); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    for (const f of [0.14, 0.38, 0.62, 0.86]) { const [x, y] = at(i, f), k = F[q++ % F.length], a = (0.5 - f) * 0.5 + Math.sin(t * 2 + q) * 0.05; c.save(); c.translate(x, y); c.rotate(a); poly(c, [[-10.5, 0], [10.5, 0], [0, 24]], k); c.fillStyle = light(k, 0.45); c.fillRect(-10.5, 0, 21, 3); if (q % 2) mark(c, ev, 0, 9.5, 0.5); c.restore(); }
  }
  if (ev.id === 'party') for (const [x, y, k, d] of [[24, 0.62, '#ff8fa8', 0], [48, 0.5, '#ffd35c', 1], [W - 26, 0.6, '#8fd0c0', 2], [W - 50, 0.47, '#b9a0e6', 3]]) { const b = Math.sin(t * 1.1 + d * 2) * 4, X = x + Math.sin(t * 0.8 + d) * 3, Y = top + (low - top) * y + b; curve(c, X, Y + 20, x + 8, (Y + low) / 2, x, low, 'rgba(120,80,100,.55)', 1.4); ell(c, X, Y, 16, 19, k); poly(c, [[X - 4, Y + 23], [X + 4, Y + 23], [X, Y + 17]], dark(k, 0.12)); ell(c, X - 6, Y - 7, 3.6, 5.6, light(k, 0.55), 0.5); }
  c.restore();
}
// everybody at a party gets a paper hat, unless there is something on that head already. Drawn by person() in js/art-people.js, so it moves along
export function hat(c, g, i) {
  if ((g.extra || []).some(e => ['cap', 'hat', 'beret', 'crown', 'chef', 'headphones', 'party', 'pearls', 'toadstool', 'froggy', 'cloud', 'lolly', 'ringer', 'ranch', 'dino', 'hearts'].includes(e))) return; const [x, y, , b] = skullOf(g), k = FLAGS.party[i % 4]; c.save(); c.translate(x + 9, y - b - 5); c.rotate(0.16);
  poly(c, [[-17, 4], [17, 4], [0, -34]], k); c.save(); c.beginPath(); c.moveTo(-17, 4); c.lineTo(17, 4); c.lineTo(0, -34); c.clip(); for (const q of [-6, -19]) line(c, [[-18, q + 4], [18, q - 4]], light(k, 0.6), 4); c.restore(); ell(c, 0, 4, 17, 3.6, dark(k, 0.12)); ell(c, 0, -34, 6, 6, '#fff'); c.restore();
}
// ---- things from the kitchen shop
// a plate with nibbles for whoever is first in line
export function nibbles(c, x, y) { ell(c, x, y + 3, 17, 4.6, 'rgba(67,18,31,.2)'); ell(c, x, y, 17, 5, '#fff'); ell(c, x, y - 0.6, 13, 3.4, '#ffe3ea'); for (const [a, b] of [[-6, -3], [6, -3], [0, -6]]) { ell(c, x + a, y + b, 5.6, 4.2, '#c98444'); ell(c, x + a, y + b - 1, 5.2, 3.5, '#e8b06a'); ell(c, x + a - 1.6, y + b - 1.6, 1, 0.9, '#6b3a20'); ell(c, x + a + 1.8, y + b - 0.6, 1, 0.9, '#6b3a20'); } }
// why somebody's clock stands still or runs slowly: a chair, the sign, or a ribbon
export function calm(c, kind, x, y) {
  ell(c, x, y, 9, 9, '#fff'); ell(c, x, y, 7.6, 7.6, kind === 'wrap' ? '#ffdbe6' : '#dcecf8'); const k = '#3f7fb0';
  if (kind === 'chair') { line(c, [[x - 3, y - 5], [x - 3, y + 5]], k, 2); line(c, [[x - 3, y + 0.6], [x + 3.4, y + 0.6], [x + 3.4, y + 5]], k, 2); } else if (kind === 'sign') { rr(c, x - 5, y - 4.6, 10, 6.4, 1.4, k); line(c, [[x, y + 2], [x, y + 5.4]], k, 1.8); line(c, [[x - 2.6, y - 1.4], [x + 2.6, y - 1.4]], '#fff', 1.4); }
  else { for (const d of [-1, 1]) poly(c, [[x, y], [x + d * 5.6, y - 3.8], [x + d * 5.6, y + 3.8]], '#e0405b'); ell(c, x, y, 2, 2, '#a32442'); }
}
