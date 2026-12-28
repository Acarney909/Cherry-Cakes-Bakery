// The reef, far below the waves: a bakery between the corals, with a sunken ship for a neighbor and a whale who is mostly asleep.
import { TAU, clamp, lerp, ease, mix, dark, light, ell, rr, poly, line, curve, text, star, heart, rnd } from '../draw.js';

// ---- the place. Everything stands around its own foot at 0, 0, and is moved and scaled into the picture by on()
const HOUR = {
  day: { w: ['#c4f3ea', '#62c8d6', '#2f93bb'], far: '#58b4cb', mid: '#3f9cba', sand: ['#f8e8c0', '#e8d09a'], ray: 0.2, k: 0, to: '#2f93bb' },
  dusk: { w: ['#ffd3b4', '#cf96bf', '#5f6cb2'], far: '#a886bd', mid: '#8878b2', sand: ['#f2d3b8', '#d3a99c'], ray: 0.17, k: 0.2, to: '#8a5c9e' },
  night: { w: ['#4d66ad', '#2f3f86', '#1f2660'], far: '#34448c', mid: '#2c3879', sand: ['#8c92c8', '#666cab'], ray: 0.08, k: 0.42, to: '#28306f' },
};
const hour = time => { const H = HOUR[time] || HOUR.day; return { ...H, dim: k => (H.k ? mix(k, H.to, H.k) : k) }; };
const on = (c, x, y, s, f, turn = 0) => { c.save(); c.translate(x, y); if (turn) c.rotate(turn); c.scale(s, Math.abs(s)); f(); c.restore(); };
const blob = (c, pts, fill) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 6) c.bezierCurveTo(...pts.slice(i, i + 6)); c.closePath(); c.fillStyle = fill; c.fill(); };
// the same, but the line simply runs through all of the points
const soft = (c, p, fill) => { let n = p.length / 2; if (p[0] === p[2 * n - 2] && p[1] === p[2 * n - 1]) n--; const q = i => { const j = ((i % n) + n) % n; return [p[2 * j], p[2 * j + 1]]; }; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 0; i < n; i++) { const [a, b, d, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); } c.closePath(); c.fillStyle = fill; c.fill(); };

function whale(c, k, t) {
  const up = Math.sin(t * 0.7) * 3, d = dark(k, 0.12), belly = light(k, 0.3);
  c.beginPath(); c.moveTo(-34, 1); c.bezierCurveTo(-35, -17, -10, -20, 6, -13); c.bezierCurveTo(16, -9, 24, -5 + up * 0.4, 31, -9 + up); c.quadraticCurveTo(34, -18 + up, 44, -17 + up); c.quadraticCurveTo(42, -9 + up, 35, -5 + up); c.quadraticCurveTo(43, -2 + up, 45, 5 + up); c.quadraticCurveTo(35, 5 + up, 29, -1 + up); c.bezierCurveTo(20, 9, 6, 15, -12, 15); c.bezierCurveTo(-28, 15, -34, 10, -34, 1); c.closePath(); c.fillStyle = k; c.fill();
  c.save(); c.clip(); ell(c, -16, 15, 24, 9, belly, 0.06); for (let i = 0; i < 4; i++) curve(c, -34 + i * 7, 7 + i * 0.6, -28 + i * 7, 12, -24 + i * 8, 15, k, 0.9); c.restore();
  ell(c, -7, 11, 9, 3.6, d, 0.5 + Math.sin(t * 0.7) * 0.15); curve(c, -25, 0, -22, 2.8, -19, 0, dark(k, 0.5), 1.5); curve(c, -33, 5, -28, 8, -23, 6, dark(k, 0.4), 1.2); ell(c, -17, 4, 2.6, 1.5, 'rgba(255,150,170,.4)'); curve(c, -22, -12, -14, -15, -4, -13, light(k, 0.35), 1.6);
}
const doze = (c, x, y, s, t) => { for (let i = 0; i < 3; i++) { const q = (t * 0.16 + i / 3) % 1; c.globalAlpha = Math.sin(q * Math.PI) * 0.8; text(c, 'z', x - q * 9 * s + Math.sin(q * 6 + i) * 2 * s, y - q * 22 * s, (5 + q * 5) * s, '#fff', { weight: 900 }); } c.globalAlpha = 1; };
// the old mail ship. Somebody lives in it: there are curtains
function ship(c, H, night) {
  const D = H.dim, k = D('#a8744e'), d = dark(k, 0.2), l = light(k, 0.14), glow = night ? '#ffdf8f' : D('#ffeeb8');
  line(c, [[-4, -14], [-7, -62]], d, 4); line(c, [[-22, -47], [12, -50]], d, 2.6); poly(c, [[-20, -46], [10, -49], [9, -24], [4, -29], [0, -20], [-5, -26], [-11, -19], [-14, -27], [-19, -22]], D('#f7ecd6')); curve(c, -18, -34, -5, -28, 9, -36, D('#e2cfae'), 1.4); poly(c, [[-7, -63], [-22, -58], [-7, -53]], D('#ff8a70'));
  line(c, [[17, -26], [19, -46]], d, 3.4); poly(c, [[17, -47], [21, -45], [19, -50]], d); line(c, [[-34, -11], [-54, -22]], d, 3.2); curve(c, -7, -60, -34, -30, -52, -21, D('#d8c09a'), 0.9);
  c.beginPath(); c.moveTo(-40, -13); c.lineTo(16, -14); c.lineTo(16, -27); c.lineTo(41, -29); c.bezierCurveTo(41, -12, 36, 6, 28, 13); c.lineTo(-18, 13); c.bezierCurveTo(-32, 8, -38, -2, -40, -13); c.closePath(); c.fillStyle = k; c.fill();
  c.save(); c.clip(); for (let i = 0; i < 5; i++) curve(c, -42, -7 + i * 5, 0, 0 + i * 5, 42, -9 + i * 5, d, 1.1); ell(c, -22, 10, 13, 8, l); ell(c, 6, 7, 8, 7, dark(k, 0.5)); for (const [a, b, q] of [[1, 4, 0.4], [10, 3, -0.5], [6, 12, 0.1]]) line(c, [[a, b - 4], [a + q * 6, b + 1]], l, 2); c.restore();
  rr(c, -42, -16, 59, 4, 2, l); rr(c, 14, -31, 29, 4, 2, l); for (const x of [-28, -14]) { ell(c, x, -5, 4.6, 4.6, d); ell(c, x, -5, 3.3, 3.3, glow); } rr(c, 22, -23, 13, 12, 3, d); rr(c, 23.5, -21.5, 10, 9, 2, glow); poly(c, [[23, -22], [28, -22], [23, -14]], D('#ff9ac0')); poly(c, [[34, -22], [29, -22], [34, -14]], D('#ff9ac0'));
}
function chest(c, D, t) {
  const k = D('#b5764a'), d = dark(k, 0.25), g = D('#ffcf4a'); rr(c, -14, -24, 28, 14, 7, d); rr(c, -12, -21, 24, 9, 4, dark(k, 0.5)); for (const x of [-9, 6]) rr(c, x, -24, 3, 12, 1, g);
  for (const [x, y, r] of [[-7, -11, 4], [0, -13, 5], [7, -11, 4.4], [-3, -10, 4], [4, -9, 4]]) { ell(c, x, y, r, r * 0.8, dark(g, 0.18)); ell(c, x, y - 0.7, r, r * 0.8, g); } ell(c, -10, -12, 2.5, 2.5, '#fff6f8'); ell(c, 9.6, -13, 2.1, 2.1, '#ffd9e6');
  rr(c, -14, -10, 28, 13, 3, k); rr(c, -14, -10, 28, 3, 1.5, light(k, 0.2)); for (const x of [-10, 7]) rr(c, x, -10, 3, 13, 1, g); rr(c, -3, -9, 6, 6, 1.6, g); ell(c, 0, -6, 1, 1.3, d); star(c, -4, -18, 2.6 + Math.sin(t * 2.2), '#fff', 4, 0.28);
}
// ---- what grows here
const branch = (c, k, n = 1) => { const d = dark(k, 0.14), l = light(k, 0.4), W = [[0, 2, 0, -14, 0, -30, 7], [0, -9, -9, -13, -11, -25, 5.4], [0, -13, 9, -16, 12, -27, 5.4], [-7, -14, -15, -13, -18, -19, 4], [8, -18, 15, -17, 19, -21, 4], [0, -22, 4, -27, 6, -36, 4]]; W.forEach((q, i) => curve(c, ...q.slice(0, 6), i % 2 ? d : k, q[6] * n)); for (const [x, y] of [[0, -30], [-11, -25], [12, -27], [-18, -19], [19, -21], [6, -36]]) ell(c, x, y, 1.7, 1.7, l); };
const fan = (c, k) => { const d = dark(k, 0.18); curve(c, 0, 2, 0, -4, 0, -8, d, 4); blob(c, [0, -5, -26, -8, -26, -36, -8, -38, -4, -42, 6, -42, 9, -37, 26, -34, 24, -8, 0, -5], k); for (let i = -3; i < 4; i++) curve(c, 0, -6, i * 4, -18, i * 6.4, -34 + Math.abs(i) * 3.4, d, 1.3); for (const r of [12, 20, 28]) { c.beginPath(); c.arc(0, -5, r, Math.PI * 1.16, Math.PI * 1.84); c.strokeStyle = d; c.lineWidth = 1; c.stroke(); } };
const brain = (c, k) => { const d = dark(k, 0.16); c.beginPath(); c.arc(0, 1, 15, Math.PI, 0); c.closePath(); c.fillStyle = k; c.fill(); c.save(); c.clip(); ell(c, 9, 0, 12, 14, d); ell(c, 1, -1, 14, 14, k); for (let i = 0; i < 4; i++) { const r = 4 + i * 3.4; c.beginPath(); for (let a = 0; a <= 16; a++) { const q = Math.PI * (1 + a / 16), m = r + Math.sin(a * 2.2 + i) * 1.1; c.lineTo(Math.cos(q) * m, 1 + Math.sin(q) * m); } c.strokeStyle = light(k, 0.35); c.lineWidth = 1.1; c.stroke(); } c.restore(); };
const tubes = (c, k) => { for (const [x, h, r] of [[-9, 20, 5], [9, 25, 5.4], [0, 34, 6.2], [16, 14, 4]]) { rr(c, x - r, -h, r * 2, h + 3, r * 0.7, k); rr(c, x + r * 0.3, -h + 2, r * 0.6, h, 1.4, dark(k, 0.12)); ell(c, x, -h + 1.4, r, r * 0.46, light(k, 0.35)); ell(c, x, -h + 1.6, r * 0.66, r * 0.28, dark(k, 0.45)); } };
const anem = (c, k, t) => { const l = light(k, 0.5); for (let i = 0; i < 9; i++) { const a = (i - 4) / 4, w = Math.sin(t * 1.3 + i * 0.8) * 2.6; curve(c, a * 6, 0, a * 11, -9, a * 14 + w, -15 - (1 - a * a) * 6, i % 2 ? k : light(k, 0.15), 3.6); ell(c, a * 14 + w, -15 - (1 - a * a) * 6, 2.1, 2.1, l); } rr(c, -8, -4, 16, 8, 4, dark(k, 0.16)); };
const kelp = (c, h, k, t, n) => { const P = u => [Math.sin(t * 0.8 + n * 2 + u * 3.4) * 5 * u + Math.sin(u * 7 + n) * 2.4, -h * u], m = Math.max(3, Math.round(h / 9)); c.beginPath(); for (let i = 0; i <= 10; i++) c.lineTo(...P(i / 10)); c.strokeStyle = dark(k, 0.18); c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke(); for (let i = 1; i <= m; i++) { const [x, y] = P(i / m), s = i % 2 ? 1 : -1; ell(c, x + s * 4.4, y - 2, 6, 2.5, i % 3 ? k : light(k, 0.16), s * (-0.5 + Math.sin(t + i) * 0.14)); } };
// ---- who swims here. Faces to the right; a negative scale turns them around
const fish = (c, k, t, kind = 0) => {
  const w = Math.sin(t * 7) * 2.6, d = dark(k, 0.16), l = light(k, 0.45); blob(c, [-8, 0, -12, -4, -15, -8 + w, -19, -8 + w, -17, -3 + w, -17, 3 + w, -19, 8 + w, -15, 8 + w, -12, 4, -8, 0], d); if (kind === 1) poly(c, [[-5, -6], [2, -15], [6, -5]], d);
  else blob(c, [-6, -5, -3, -11, 4, -10, 6, -5, 2, -4, -2, -4, -6, -5], d); c.beginPath(); c.ellipse(0, 0, 11, kind === 1 ? 9.4 : 7, 0, 0, TAU); c.fillStyle = k; c.fill(); c.save(); c.clip(); ell(c, 0, 6, 10, 4, l); if (kind !== 2) for (const x of kind ? [-4, 3] : [-2]) { rr(c, x - 1.8, -12, 3.6, 24, 1.6, '#fff8f0'); } c.restore(); ell(c, -1, 2.4, 3, 1.8, d, 0.5 + w * 0.06); ell(c, 6.4, -1.4, 1.7, 2, '#3a1822'); ell(c, 7, -2.1, 0.6, 0.7, '#fff'); curve(c, 7.6, 2.6, 8.8, 3.3, 9.8, 2.2, '#7c2233', 0.9);
};
const jelly = (c, k, t, glow) => {
  const p = Math.sin(t * 1.7), a = 13 + p * 1.6, b = 12 - p * 1.4; if (glow) { const g = c.createRadialGradient(0, -2, 2, 0, -2, 34); g.addColorStop(0, k + 'aa'); g.addColorStop(1, k + '00'); c.fillStyle = g; c.fillRect(-36, -38, 72, 72); }
  c.globalAlpha = glow ? 0.95 : 0.72; for (let i = -2; i < 3; i++) curve(c, i * 4.4, 0, i * 5 + Math.sin(t * 1.6 + i) * 5, 12, i * 4 + Math.sin(t * 1.6 + i + 1) * 4, 24 - Math.abs(i) * 3, light(k, i % 2 ? 0.55 : 0.25), i % 2 ? 1.5 : 2.6);
  c.beginPath(); c.moveTo(-a, 0); c.bezierCurveTo(-a, -b * 1.5, a, -b * 1.5, a, 0); for (let i = 0; i < 4; i++) c.quadraticCurveTo(a - (i + 0.5) * a / 2, 4, a - (i + 1) * a / 2, 0); c.closePath(); c.fillStyle = k; c.fill(); ell(c, -a * 0.35, -b * 0.6, a * 0.3, b * 0.2, 'rgba(255,255,255,.65)', -0.5); for (const x of [-4, 4]) curve(c, x - 1.6, -2.4, x, -1, x + 1.6, -2.4, dark(k, 0.5), 1.1); c.globalAlpha = 1;
};
const bub = (c, x, y, r, a = 0.8) => { ell(c, x, y, r, r, `rgba(255,255,255,${0.2 * a})`); c.strokeStyle = `rgba(255,255,255,${0.85 * a})`; c.lineWidth = Math.max(0.7, r * 0.2); c.stroke(); ell(c, x - r * 0.36, y - r * 0.4, r * 0.24, r * 0.18, `rgba(255,255,255,${a})`, -0.6); };
const rays = (c, x, y, w, h, a, t) => { for (let i = 0; i < 5; i++) { const u = x + w * (0.04 + i * 0.21), m = w * (0.05 + rnd(i * 3) * 0.06), s = w * (0.05 * Math.sin(t * 0.22 + i * 1.7) - 0.18), g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, `rgba(255,255,255,${a * (0.6 + 0.4 * Math.sin(t * 0.5 + i * 2))})`); g.addColorStop(1, 'rgba(255,255,255,0)'); poly(c, [[u, y], [u + m, y], [u + m * 2.6 + s, y + h], [u - m + s, y + h]], g); } };

const FISH = ['#ffb13c', '#ff8a70', '#8f9df0', '#ffd75e', '#f59ac4', '#6fd0b0'], GLOW = ['#ff9ad4', '#8fe6f0', '#c0a2ff'];
// what is alive: painted into every picture, but in the kitchen window it swims by itself, see live()
function life(c, x, y, w, h, time, t, H) {
  const z = Math.min(w / 172, h / 130), X = q => x + w * q, Y = q => y + h * q, D = H.dim, tall = h / w > 1.4, wy = tall ? 0.19 : 0.27, wx = tall ? 0.3 : 0.27 + 0.05 * Math.sin(t * 0.09);
  on(c, X(wx), Y(wy) + Math.sin(t * 0.4) * 2 * z, z * (tall ? 1.05 : 0.86), () => whale(c, mix(H.far, time === 'night' ? '#6f7fd0' : '#4f7fae', 0.62), t)); doze(c, X(wx) - 30 * z, Y(wy) - 10 * z, z, t);
  for (let i = 0; i < 7; i++) { const lap = w + 90 * z, u = ((t * 11 * z + 0.62 * lap + (i % 3) * 13 * z + i * 6 * z) % lap) - 45 * z, v = Y(tall ? 0.245 : 0.47) + ((i % 4) * 7 - 10) * z + Math.sin(t * 1.1 + i) * 2 * z; on(c, x + u, v, 0.42 * z, () => fish(c, D('#ffc861'), t + i * 0.3, 2)); }
  if (!tall) { on(c, X(0.9 - 0.06 * Math.sin(t * 0.21)), Y(0.2) + Math.sin(t * 0.8) * 3 * z, -z * 0.74, () => fish(c, D('#ff8f6b'), t, 1)); on(c, X(0.16 + 0.07 * Math.sin(t * 0.17 + 1)), Y(0.62), z * 0.66, () => fish(c, D('#f59ac4'), t + 2, 0)); }
  const n = time === 'night' ? 3 : 1; for (let i = 0; i < n; i++) on(c, X([0.62, 0.42, 0.93][i]) + Math.sin(t * 0.3 + i) * 3 * z, Y((tall ? [0.17, 0.25, 0.12] : [0.2, 0.36, 0.46])[i]) + Math.sin(t * 0.55 + i * 2) * 5 * z, z * [0.72, 0.5, 0.56][i], () => jelly(c, GLOW[i], t + i, time === 'night'));
}
const weeds = (c, x, y, w, h, t, H) => { const z = Math.min(w / 172, h / 130), tall = h / w > 1.4, D = H.dim, G = y + h * (tall ? 0.79 : 0.99); for (const [a, m, k, n] of tall ? [[0.015, 200, '#4fa676', 1], [0.06, 150, '#6bbd84', 2], [0.975, 215, '#4fa676', 3], [0.93, 140, '#6bbd84', 4]] : [[0.02, 92, '#4a9f72', 1], [0.075, 66, '#6bbd84', 2], [0.985, 84, '#4a9f72', 3], [0.94, 54, '#6bbd84', 4]]) on(c, x + w * a, G, z, () => kelp(c, m, D(k), t, n)); };
function view(c, x, y, w, h, time, t) {
  const H = hour(time), D = H.dim, z = Math.min(w / 172, h / 130), X = q => x + w * q, Y = q => y + h * q, tall = h / w > 1.4, night = time === 'night', g = c.createLinearGradient(0, y, 0, Y(tall ? 0.8 : 1)); H.w.forEach((k, i) => g.addColorStop([0, 0.42, 1][i], k)); c.fillStyle = g; c.fillRect(x, y, w, h);
  // the underside of the waves
  for (let i = 0; i < 7; i++) ell(c, X((i + 0.5) / 7 + (rnd(i) - 0.5) * 0.08), y, w * 0.1, (4 + rnd(i * 5) * 5) * z, `rgba(255,255,255,${night ? 0.16 : 0.34})`); rays(c, x, y, w, h * 0.92, H.ray * 1.5, 2);
  const F = tall ? 0.79 : 0.82, hill = (k, L) => { c.beginPath(); c.moveTo(x, y + h); L.forEach(([a, b], i) => { const [p, q] = L[i - 1] || [a, b]; i ? c.bezierCurveTo(X((a + p) / 2), Y(q), X((a + p) / 2), Y(b), X(a), Y(b)) : c.lineTo(X(a), Y(b)); }); c.lineTo(x + w, y + h); c.closePath(); c.fillStyle = k; c.fill(); }, up = q => F - q * (tall ? 0.32 : 1);
  hill(H.far, [[0, up(0.26)], [0.2, up(0.12)], [0.42, up(0.3)], [0.62, up(0.1)], [0.84, up(0.38)], [1, up(0.24)]]); for (const [a, b, q] of [[0.4, 0.3, 0.7], [0.86, 0.38, 0.8], [0.78, 0.34, 0.5]]) on(c, X(a), Y(up(b)) + 5 * z, z * q, () => branch(c, H.far)); hill(H.mid, [[0, up(0.02)], [0.12, up(0.16)], [0.34, up(0.03)], [0.55, up(0.13)], [0.8, up(0.03)], [1, up(0.18)]]);
  if (Math.abs(w - 172) > 1) life(c, x, y, w, h, time, t, H);
  // a stone arch, overgrown, with light coming through
  const aw = X(0.29), ag = Y(F) + 6 * z, rock = D('#8d8bb8'); on(c, aw, ag, z * (tall ? 1.25 : 0.94), () => { c.beginPath(); c.moveTo(-42, 4); c.bezierCurveTo(-50, -44, -26, -62, 0, -58); c.bezierCurveTo(28, -62, 46, -36, 38, 4); c.lineTo(20, 4); c.bezierCurveTo(28, -28, 14, -42, -2, -40); c.bezierCurveTo(-22, -42, -28, -22, -22, 4); c.closePath(); c.fillStyle = rock; c.fill(); c.save(); c.clip(); c.lineWidth = 7; ell(c, 34, -18, 13, 34, dark(rock, 0.12), 0.2); ell(c, -26, -50, 18, 9, light(rock, 0.2), -0.5); for (const [a, b, r] of [[-36, -14, 5], [-34, -32, 3.4], [30, -44, 4], [31, -8, 4.4], [8, -52, 3]]) ell(c, a, b, r, r * 0.8, dark(rock, 0.16)); c.restore();
    on(c, -28, -51, 0.56, () => branch(c, D('#ff9c86')), -0.35); on(c, -6, -56, 0.5, () => fan(c, D('#c99be6'))); on(c, 13, -55, 0.6, () => brain(c, D('#ffcf7a')), 0.16); on(c, 30, -44, 0.55, () => branch(c, D('#f59ac4')), 0.55); on(c, -43, -26, 0.4, () => tubes(c, D('#8fdcc4')), -0.9); });
  on(c, X(0.72), Y(F) + 2 * z, z * (tall ? 1.1 : 0.98), () => { if (night) ell(c, 2, -10, 48, 30, 'rgba(255,220,140,.1)'); ship(c, H, night); }, 0.09);
  // the sea floor, with ripples
  const s = c.createLinearGradient(0, Y(F), 0, y + h); s.addColorStop(0, H.sand[0]); s.addColorStop(1, H.sand[1]); hill(s, [[0, F + 0.05], [0.3, F + 0.015], [0.62, F + 0.045], [1, F + 0.01]]); for (let i = 0; i < 9; i++) { const u = X(rnd(i * 4)), v = Y(lerp(F + 0.07, tall ? 0.92 : 0.98, rnd(i * 7 + 2))); curve(c, u - 9 * z, v, u, v - 3 * z, u + 9 * z, v, dark(H.sand[1], 0.1), 1.2 * z); }
  const at = (a, b, q, f, r = 0) => on(c, X(a), Y(F) + b * z, z * q, f, r), n = tall ? 1.35 : 1; at(0.5, 11, n * 0.9, () => chest(c, D, 2)); at(0.6, 15, n * 0.6, () => star(c, 0, 0, 9, D('#ff9a6a'), 5, 0.52), 0.3); at(0.36, 14, n * 0.5, () => { blob(c, [-9, 4, -14, -9, 14, -9, 9, 4, 4, 6, -4, 6, -9, 4], D('#ffd3dc')); for (const q of [-5, 0, 5]) line(c, [[q * 0.5, 4], [q, -5]], D('#eaa3b4'), 1.3); });
  at(0.13, 13, n * 0.95, () => branch(c, D('#ff8a70'), 1.15)); at(0.235, 17, n * 0.86, () => anem(c, D('#e77fb4'), 1)); at(0.03, 18, n * 0.95, () => brain(c, D('#f7c866'))); at(0.9, 14, n * 0.86, () => fan(c, D('#b98fe0'))); at(0.985, 18, n * 0.9, () => tubes(c, D('#ffa368'))); at(0.79, 18, n * 0.72, () => branch(c, D('#f58bb8'), 1.1)); at(0.71, 20, n * 0.5, () => brain(c, D('#8fdcc4')));
  if (Math.abs(w - 172) > 1) { weeds(c, x, y, w, h, t, H); for (let i = 0; i < 12; i++) bub(c, X(0.06 + rnd(i * 3) * 0.9), Y(0.06 + rnd(i * 5) * 0.66), (1.2 + rnd(i * 7) * 2.6) * z); }
  if (night) for (let i = 0; i < 26; i++) ell(c, X(rnd(i * 11)), Y(0.3 + rnd(i * 13) * 0.66), (0.7 + rnd(i) * 0.9) * z, (0.7 + rnd(i) * 0.9) * z, ['#8ff2e4', '#ffd6f2', '#fff0b0'][i % 3]);
}
function live(c, x, y, w, h, time, t) {
  const H = hour(time), z = Math.min(w / 172, h / 130), X = q => x + w * q, Y = q => y + h * q; rays(c, x, y, w, h * 0.8, H.ray * 0.7, t); life(c, x, y, w, h, time, t, H); weeds(c, x, y, w, h, t, H);
  for (let i = 0; i < 8; i++) { const q = (t * (0.07 + rnd(i) * 0.05) + rnd(i * 3)) % 1, u = i < 4 ? 0.5 : rnd(i * 5); bub(c, X(u) + Math.sin(t * 1.4 + i) * 3 * z, Y((i < 4 ? 0.78 : 1) - q * 0.95), (1.2 + rnd(i * 7) * 2) * z); }
}
// in the kitchen: light that wanders over the wall, and the odd bubble that lost its way
function room(c, W, top, base, t) {
  const h = base - top; rays(c, 0, top, W, h, 0.13, t); for (let i = 0; i < 6; i++) { const q = (t * (0.045 + rnd(i) * 0.03) + rnd(i * 9)) % 1; bub(c, 14 + rnd(i * 4 + Math.floor(t * (0.045 + rnd(i) * 0.03) + rnd(i * 9)) * 7) * 362 + Math.sin(t + i) * 5, base - q * h, 2.4 + rnd(i * 6) * 3, 0.6 * Math.sin(q * Math.PI)); }
}
// over the shopfront: bubbles, and now and then somebody who was only passing. In the kitchen just a few bubbles
function drift(c, W, H, t) {
  const home = H > 560, n = home ? 16 : 6; if (home) { for (let i = 0; i < 5; i++) { const lap = 620, u = (t * 26 + i * 17) % lap - 60, v = 178 + Math.sin(t * 0.7 + i * 0.9) * 8 + (i % 2) * 15; on(c, u, v, 0.8, () => fish(c, '#ffc861', t + i * 0.4, 2)); } const u = W + 50 - (t * 17 + 200) % 760; on(c, u, 214 + Math.sin(t * 0.9) * 7, -1.15, () => fish(c, '#ff8f6b', t, 1)); on(c, 30 + Math.sin(t * 0.2) * 8, 300 + Math.sin(t * 0.33) * 60, 0.95, () => jelly(c, GLOW[0], t)); on(c, 364 + Math.sin(t * 0.17 + 2) * 7, 430 + Math.sin(t * 0.27) * 70, 0.8, () => jelly(c, GLOW[2], t + 2)); }
  for (let i = 0; i < n; i++) { const v = 16 + rnd(i * 7) * 22, L = H + 40, q = t * v + rnd(i * 3) * L, y = H + 20 - q % L; bub(c, ((rnd(i * 5 + Math.floor(q / L) * 3) * W + Math.sin(t * 0.9 + i) * 9) + W) % W, y, 2.6 + rnd(i * 9) * 5, home ? 0.85 : 0.6); }
}
// wallpaper like the scales of a very large, very friendly fish, with a pearl here and there
function wall(c, w, h) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d9f3f0'); g.addColorStop(1, '#bfe3ea'); c.fillStyle = g; c.fillRect(0, 0, w, h); const R = 26;
  for (let y = Math.ceil(h / R) + 1, r = 0; y >= -1; y--, r++) for (let x = r % 2 ? -R : 0; x < w + R; x += R * 2) { const u = x, v = h - r * R * 0.84 + R; c.beginPath(); c.arc(u, v, R, Math.PI, 0); c.closePath(); c.fillStyle = ['#cdeceb', '#d6f1ee', '#c6e7ea'][Math.floor(rnd(x + r * 7) * 3)]; c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(u, v, R * 0.6, Math.PI * 1.08, Math.PI * 1.92); c.strokeStyle = 'rgba(120,190,205,.22)'; c.lineWidth = 1.6; c.stroke(); if (rnd(x * 3 + r) > 0.86) { ell(c, u, v - R * 0.34, 4, 4, '#b9dbe4'); ell(c, u, v - R * 0.34 - 0.8, 4, 4, '#fff8fa'); ell(c, u - 1.2, v - R * 0.34 - 2, 1.3, 1, '#fff'); } }
}

// ---- toppings of our own, drawn around 0, 0, about 20 wide
const shapes = {
  // sugar bubbles, blown thin
  reefbub(c, k, seed) { const q = seed % 3; for (const [x, y, r] of [[[-4, 2, 7.4], [5.4, 4, 5], [4, -5.6, 4.6]], [[3.4, 2, 7.4], [-6, 3.6, 4.8], [-3, -6, 4.4]], [[0, 2.6, 7.6], [-6, -4.6, 4.4], [6.4, -4, 5]]][q]) { ell(c, x, y + 0.7, r, r, dark(k, 0.34)); ell(c, x, y, r - 0.4, r - 0.5, k); ell(c, x + r * 0.16, y + r * 0.2, r * 0.68, r * 0.64, light(k, 0.5)); ell(c, x + r * 0.34, y + r * 0.44, r * 0.34, r * 0.2, '#ffd9ec', -0.6); ell(c, x - r * 0.38, y - r * 0.42, r * 0.28, r * 0.2, '#fff', -0.6); } },
  // sea glass: worn round by the waves
  reefglass(c, k, seed) { const L = [k, '#8fc4ee', '#f3c1d8'], P = [[[-9, 2], [-4, -7], [4, -5], [2, 5], [-5, 7]], [[1, 0], [6, -7], [11, -1], [8, 6], [2, 7]], [[-4, 8], [2, 4], [7, 8], [3, 11.5], [-2, 11]]]; P.forEach((p, i) => { const q = L[(i + seed) % 3], y = i === 2 ? -1.6 : 0, S = (o, f, s) => { c.beginPath(); p.forEach((a, j) => { const b = p[(j + 1) % p.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + y + o]; j ? c.quadraticCurveTo(a[0], a[1] + y + o, ...m) : c.moveTo(...m); }); c.quadraticCurveTo(p[0][0], p[0][1] + y + o, (p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2 + y + o); c.closePath(); c.fillStyle = f; c.fill(); }; S(1.1, dark(q, 0.32)); S(0, q); const mx = p.reduce((a, b) => a + b[0], 0) / 5, my = p.reduce((a, b) => a + b[1], 0) / 5 + y; ell(c, mx - 1, my - 1.4, 2.8, 1.7, light(q, 0.6), -0.5); }); },
  // a candy clam with a sugar pearl in it
  reefclam(c, k) { const d = dark(k, 0.24), S = (y, f, m) => { c.beginPath(); c.moveTo(-10.5 * m, y); c.bezierCurveTo(-12 * m, y - 13 * m, 12 * m, y - 13 * m, 10.5 * m, y); c.closePath(); c.fillStyle = f; c.fill(); }; S(1.6, d, 1.04); S(1, k, 0.98); for (const q of [-6, -2.2, 2.2, 6]) line(c, [[q * 0.6, 0], [q, -6.6 + Math.abs(q) * 0.36]], light(k, 0.45), 1.3); ell(c, 0, 2.6, 10.2, 3.4, dark(k, 0.42)); c.beginPath(); c.moveTo(-10.8, 2.6); c.bezierCurveTo(-9, 12.4, 9, 12.4, 10.8, 2.6); c.quadraticCurveTo(0, 7.6, -10.8, 2.6); c.closePath(); c.fillStyle = d; c.fill(); c.beginPath(); c.moveTo(-10.4, 2.4); c.bezierCurveTo(-8.6, 11, 8.6, 11, 10.4, 2.4); c.quadraticCurveTo(0, 7.2, -10.4, 2.4); c.closePath(); c.fillStyle = k; c.fill(); ell(c, 0, 2.6, 4.2, 4.2, '#d9c3d6'); ell(c, 0, 2, 4, 4, '#fffafc'); ell(c, -1.3, 0.7, 1.3, 1, '#fff'); ell(c, 1.2, 3.4, 1.9, 1.2, '#ffe3ee'); },
  // a twig of candy coral
  reeftwig(c, k, seed) { const m = seed % 2 ? -1 : 1, d = dark(k, 0.26), W = [[0, 9, 0, 2, -1, -4, 5], [-0.4, 3, -5, 1, -7, -5, 3.8], [0, 1, 6, 0, 7.4, -7, 3.8], [-1, -3, -2, -7, -4, -10, 3.2], [6, -2, 9, -1, 10.4, -2.6, 2.8]]; c.scale(m, 1); for (const [o, f] of [[1.2, d], [0, k]]) for (const [a, b, e, g, x, y, q] of W) curve(c, a, b + o, e, g + o, x, y + o, f, o ? q + 1 : q); for (const [x, y] of [[-1, -4], [-7, -5], [7.4, -7], [-4, -10], [10.4, -2.6], [0, 4]]) ell(c, x - 0.4, y - 0.4, 1.15, 1.15, light(k, 0.6)); },
};

// ---- the ones who live here. 100 wide and 150 high, feet at 150, the face around 50, 54
const NIGHT = '#33202f', rosy = (c, x, y, s = 6) => { for (const m of [-1, 1]) ell(c, 50 + m * x, y, s, s * 0.62, 'rgba(255,96,130,.34)'); };
// two big shiny eyes. shut = the lids are down; when somebody is upset the brows say so
function eyes(c, mood, shut, x, y, r, o = {}) {
  const k = o.k || NIGHT; for (const m of [-1, 1]) { const u = 50 + m * x + (o.dx || 0); if (mood >= 2) { curve(c, u - r * 0.85, y + r * 0.3, u, y - r * 1.25, u + r * 0.85, y + r * 0.3, k, 3.2); continue; } if (shut) { curve(c, u - r * 0.85, y, u, y + r * 0.7, u + r * 0.85, y, k, 3); continue; }
    if (o.white) ell(c, u, y, r * 1.32, r * 1.4, '#fff'); ell(c, u, y + 0.4, r, r * 1.14, k); ell(c, u + r * 0.3, y - r * 0.4, r * 0.38, r * 0.42, '#fff'); ell(c, u - r * 0.32, y + r * 0.46, r * 0.18, r * 0.18, 'rgba(255,255,255,.85)'); if (o.lash) for (const q of [0, 1]) line(c, [[u + m * r * (0.9 - q * 0.2), y - r * (0.35 + q * 0.5)], [u + m * r * (1.6 - q * 0.25), y - r * (0.7 + q * 0.75)]], k, 1.8);
    if (mood < 0) line(c, [[u - m * r * 0.9, y - r * 1.75], [u + m * r * 0.9, y - r * 1.35]], k, 2.4); }
}
const BODY = {
  // eight arms and a very round head full of ideas
  octo(c, g) {
    const k = g.fur, d = dark(k, 0.16), l = light(k, 0.3), cup = (x, y, q, r = 0) => { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.arc(8.4, 0, 3.6, -1.3, 1.5); c.strokeStyle = q; c.lineWidth = 2.2; c.stroke(); soft(c, [-8, -6, -8, 4, -5, 8, 0, 8, 5, 8, 8, 4, 8, -6, -8, -6], q); ell(c, 0, -6, 8, 2.4, light(q, 0.5)); ell(c, 0, -5.8, 6.2, 1.6, '#8a5a3c'); heart(c, 0, 1, 2.4, '#fff'); c.restore(); };
    for (const m of [-1, 1]) { for (const [x1, y1, x2, y2, x3, y3, w] of [[24, 100, 46, 116, 40, 84, 11], [18, 112, 58, 132, 41, 118, 12]]) { curve(c, 50 + m * x1, y1, 50 + m * x2, y2, 50 + m * x3, y3, d, w); curve(c, 50 + m * (x1 + 1), y1 + 2, 50 + m * (x2 - 2), y2 + 2, 50 + m * (x3 - 1), y3 + 1, k, w * 0.6); } }
    cup(9, 78, '#ff8fa8', -0.12); cup(89, 77, '#8fdbe0', 0.12); cup(8, 112, '#ffd23e', 0.1); cup(90, 111, '#b9a2f0', -0.1);
    c.beginPath(); c.moveTo(16, 152); c.bezierCurveTo(14, 112, 26, 96, 50, 96); c.bezierCurveTo(74, 96, 86, 112, 84, 152); c.closePath(); c.fillStyle = d; c.fill(); for (const [a, b, q] of [[24, 10, k], [76, 90, k], [40, 34, l], [60, 66, l]]) { curve(c, 50 + (a - 50) * 0.55, 98, a, 122, b, 152, d, 15); curve(c, 50 + (a - 50) * 0.55, 98, a, 122, b, 152, q === l ? light(k, 0.1) : k, 12); } for (const m of [-1, 1]) for (let i = 0; i < 4; i++) ell(c, 50 + m * (4.4 + i * 1.8), 114 + i * 10, 2.6, 2.9, l);
    blob(c, [50, -2, 86, -2, 96, 26, 84, 54, 90, 72, 80, 94, 50, 94, 20, 94, 10, 72, 16, 54, 4, 26, 14, -2, 50, -2], k); c.save(); c.clip(); ell(c, 92, 34, 22, 60, d); ell(c, 50, 26, 38, 40, k); ell(c, 50, 84, 28, 12, light(k, 0.12)); c.restore(); curve(c, 24, 22, 28, 7, 44, 4, light(k, 0.55), 4.4); ell(c, 20, 31, 2.2, 3, light(k, 0.55)); for (const [x, y, r] of [[72, 14, 5], [80, 26, 3.4], [62, 6, 3]]) ell(c, x, y, r, r * 0.9, d);
    poly(c, [[50, 98], [35, 90], [35, 107]], g.cloth); poly(c, [[50, 98], [65, 90], [65, 107]], g.cloth); ell(c, 50, 98.5, 5, 5, dark(g.cloth, 0.2));
  },
  // stands up straight and is very proud of it
  seahorse(c, g) {
    const k = g.fur, d = dark(k, 0.16), l = light(k, 0.5), w = g.cloth; c.lineCap = 'round';
    c.beginPath(); c.moveTo(60, 78); c.bezierCurveTo(88, 98, 82, 132, 54, 138); c.bezierCurveTo(34, 142, 26, 158, 40, 160); c.strokeStyle = d; c.lineWidth = 40; c.stroke(); c.strokeStyle = k; c.lineWidth = 36; c.stroke(); c.save(); c.beginPath(); c.moveTo(48, 84); c.bezierCurveTo(66, 100, 62, 124, 42, 130); c.lineTo(20, 152); c.lineTo(34, 158); c.bezierCurveTo(74, 146, 74, 104, 56, 80); c.closePath(); c.fillStyle = l; c.fill(); c.clip(); for (let i = 0; i < 7; i++) curve(c, 34, 90 + i * 9, 56, 88 + i * 9.5, 78, 82 + i * 11, mix(k, l, 0.4), 2.2); c.restore();
    for (const [x, y, r] of [[82, 100, 0.2], [84, 114, 0.5], [79, 128, 0.9]]) ell(c, x, y, 5.5, 3.6, d, r);
    // the crest
    for (const [x, y, a, s] of [[36, 17, -0.5, 0.8], [48, 9, -0.16, 1], [61, 9, 0.22, 1.05], [73, 17, 0.6, 1], [81, 30, 0.98, 0.9], [84, 45, 1.3, 0.75]]) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); soft(c, [-7, 12, -7, -2, -3, -12, 0, -16, 3, -12, 7, -2, 7, 12, 0, 16, -7, 12], d); soft(c, [-3, 10, -3, 0, -1, -7, 0, -10, 1, -7, 3, 0, 3, 10, 0, 12, -3, 10], light(k, 0.3)); c.restore(); }
    c.beginPath(); c.moveTo(30, 66); c.quadraticCurveTo(18, 78, 9, 75); c.strokeStyle = d; c.lineWidth = 19; c.stroke(); c.strokeStyle = k; c.lineWidth = 16; c.stroke(); ell(c, 8, 74.5, 7, 9.6, d, 0.24); ell(c, 7, 74.5, 5, 7.4, l, 0.24);
    ell(c, 54, 49, 33, 32, d); ell(c, 53.4, 48, 32, 31, k); ell(c, 42, 30, 11, 5, light(k, 0.42), -0.5); ell(c, 40, 67, 15, 9, mix(k, l, 0.35), -0.2); for (const [x, y] of [[74, 62], [79, 56], [70, 69]]) ell(c, x, y, 1.9, 1.9, d);
    if (g.look?.includes('m')) { rr(c, 24, 82, 52, 12, 6, dark(w, 0.14)); rr(c, 24, 81, 52, 10, 5, w); ell(c, 34, 92, 5, 6, '#ffd04a'); star(c, 34, 92, 3.4, '#fff'); }
  },
  // only small and prickly while all is well. For the other case see FACE.puffer
  puffer(c, g, K) { K.body(c, g.cloth, g.extra, g.kid); poly(c, [[37, 93], [63, 93], [50, 108]], light(g.cloth, 0.55)); ball(c, g.fur, 50, 54, 37, 35, 4.4); },
  // two hundred years of patience, with a shawl
  turtle(c, g) {
    const k = g.fur, d = dark(k, 0.18), l = light(k, 0.3), s = '#a8794f', w = g.cloth; ell(c, 50, 112, 49, 50, dark(s, 0.24)); ell(c, 50, 110, 46, 47, s); for (const m of [-1, 1]) for (const [x, y, r] of [[33, 88, 8.6], [40, 108, 8], [22, 72, 7]]) { ell(c, 50 + m * x, y, r, r * 1.05, dark(s, 0.16)); ell(c, 50 + m * x - 1, y - 1, r * 0.68, r * 0.7, light(s, 0.22)); }
    for (const m of [-1, 1]) { c.save(); c.translate(50 + m * 38, 126); c.rotate(m * -0.45); ell(c, 0, 8, 11, 24, d); ell(c, -m * 1.5, 6, 9, 21, k); for (const [x, y] of [[-3, 0], [3, 8], [-2, 15]]) ell(c, x, y, 2.4, 2, d); c.restore(); }
    c.beginPath(); c.moveTo(20, 152); c.bezierCurveTo(16, 112, 28, 90, 50, 90); c.bezierCurveTo(72, 90, 84, 112, 80, 152); c.closePath(); c.fillStyle = '#f6e6bb'; c.fill(); for (const y of [126, 140]) line(c, [[28, y], [72, y]], '#e2cb94', 2); line(c, [[50, 112], [50, 152]], '#e2cb94', 2);
    c.beginPath(); c.moveTo(12, 122); c.bezierCurveTo(14, 96, 30, 88, 50, 88); c.bezierCurveTo(70, 88, 86, 96, 88, 122); c.quadraticCurveTo(66, 114, 50, 130); c.quadraticCurveTo(34, 114, 12, 122); c.closePath(); c.fillStyle = w; c.fill(); for (let i = 0; i < 9; i++) { const u = i / 8, x = 13 + u * 74, y = 121 + Math.sin(u * Math.PI * 2 - 1.57) * -3 + (1 - Math.abs(u - 0.5) * 2) * 4; ell(c, x, y, 2.8, 2.8, light(w, 0.4)); } for (const m of [-1, 1]) for (const x of [12, 24]) curve(c, 50 + m * x, 96, 50 + m * (x + 5), 106, 50 + m * (x + 6), 114, light(w, 0.25), 1.8); ell(c, 50, 113, 6, 6, '#e8b64a'); ell(c, 50, 112.4, 4, 4, '#fff6f8');
    ell(c, 50, 55, 35, 33, d); ell(c, 50, 54, 34, 32, k); ell(c, 50, 70, 23, 14, l); ell(c, 36, 34, 11, 5, light(k, 0.45), -0.4); for (const [x, y, r] of [[78, 48, 3.6], [75, 38, 2.6], [22, 47, 3], [80, 58, 2.4]]) ell(c, x, y, r, r * 0.86, d); for (const x of [46.5, 53.5]) ell(c, x, 62, 1.2, 1.6, dark(k, 0.4));
    // seaweed, put up in a bun
    ell(c, 50, 11, 13, 11, '#3f8a68'); for (const r of [9, 5]) { c.beginPath(); c.arc(50, 11, r, 0.4, 5.4); c.strokeStyle = '#7cc79a'; c.lineWidth = 1.8; c.stroke(); } blob(c, [20, 40, 22, 14, 78, 14, 80, 40, 70, 28, 60, 25, 50, 27, 40, 25, 30, 28, 20, 40], '#3f8a68'); curve(c, 30, 28, 40, 19, 50, 20, '#7cc79a', 2.2); curve(c, 70, 28, 62, 20, 54, 19, '#7cc79a', 1.8); star(c, 67, 17, 6.4, '#ff9a6a', 5, 0.55);
  },
  // a wide shell to hide behind. The claws and the eyes move, see FACE.crab
  crab(c, g) {
    const k = g.fur, d = dark(k, 0.2); for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { line(c, [[50 + m * 28, 118 + i * 7], [50 + m * (45 - i * 2), 116 + i * 9], [50 + m * (50 - i * 4), 134 + i * 8]], d, 6); }
    ell(c, 50, 100, 45, 37, d); ell(c, 50, 97, 44, 36, k); c.save(); c.beginPath(); c.ellipse(50, 97, 44, 36, 0, 0, TAU); c.clip(); ell(c, 50, 130, 40, 24, light(k, 0.55)); for (const y of [118, 127]) curve(c, 20, y, 50, y + 8, 80, y, light(k, 0.3), 2); c.restore(); ell(c, 32, 74, 13, 5, light(k, 0.45), -0.36); for (const [x, y, r] of [[70, 71, 3.6], [79, 80, 2.8], [62, 67, 2.2]]) ell(c, x, y, r, r * 0.8, d);
    if (g.look?.includes('s')) { rr(c, 22, 122, 56, 11, 5, dark(g.cloth, 0.14)); rr(c, 22, 120, 56, 10, 5, g.cloth); for (let i = 0; i < 4; i++) rr(c, 28 + i * 13, 120, 5, 10, 1, light(g.cloth, 0.5)); c.save(); c.translate(66, 128); c.rotate(-0.12); rr(c, -6, 0, 12, 20, 3, g.cloth); for (const y of [4, 12]) rr(c, -6, y, 12, 4, 1, light(g.cloth, 0.5)); c.restore(); }
  },
  // from much further down. Brings her own lamp
  angler(c, g, K) {
    const k = g.fur, d = dark(k, 0.24), l = light(k, 0.22); for (const m of [-1, 1]) { blob(c, [50 + m * 30, 50, 50 + m * 46, 34, 50 + m * 57, 40, 50 + m * 56, 48, 50 + m * 54, 54, 50 + m * 58, 60, 50 + m * 53, 66, 50 + m * 44, 72, 50 + m * 34, 72, 50 + m * 30, 50], d); for (const y of [44, 53, 63]) line(c, [[50 + m * 34, 56], [50 + m * 49, y]], l, 1.8); }
    K.body(c, g.cloth, g.extra, g.kid); blob(c, [30, 97, 34, 86, 66, 86, 70, 97, 62, 107, 38, 107, 30, 97], light(g.cloth, 0.3)); for (let i = 0; i < 7; i++) { const a = Math.PI * (0.94 - i * 0.147); ell(c, 50 + Math.cos(a) * 21, 93 + Math.sin(a) * 13, 3.5, 3.5, '#d9c6d8'); ell(c, 50 + Math.cos(a) * 21, 92.4 + Math.sin(a) * 13, 3.2, 3.2, '#fffafc'); }
    blob(c, [36, 26, 40, 14, 60, 14, 64, 26, 60, 30, 40, 30, 36, 26], d); ell(c, 50, 57, 38, 35, d); ell(c, 50, 55.6, 37, 34, k); ell(c, 50, 78, 25, 12, l); ell(c, 34, 33, 12, 5, light(k, 0.36), -0.42); for (const [x, y, r] of [[79, 44, 2.4], [82, 53, 1.8], [74, 36, 1.8], [18, 54, 2], [21, 45, 1.5]]) ell(c, x, y, r, r, '#8ff2e4');
  },
  // the smile is standard equipment
  axolotl(c, g, K) {
    const k = g.fur, d = dark(k, 0.12); K.body(c, g.cloth, g.extra, g.kid); poly(c, [[37, 93], [63, 93], [50, 108]], light(g.cloth, 0.55)); for (const m of [-1, 1]) { ell(c, 50 + m * 33, 121, 8, 13, k, m * 0.5); for (const q of [-4, 0, 4]) ell(c, 50 + m * 25 + q, 130 - Math.abs(q) * 0.2, 2.7, 4.4, k); }
    blob(c, [50, 25, 74, 25, 90, 40, 89, 60, 88, 80, 70, 90, 50, 90, 30, 90, 12, 80, 11, 60, 10, 40, 26, 25, 50, 25], d); blob(c, [50, 25, 73, 25, 88, 40, 87, 59, 86, 78, 69, 87, 50, 87, 31, 87, 14, 78, 13, 59, 12, 40, 27, 25, 50, 25], k); ell(c, 50, 78, 27, 9, light(k, 0.5)); ell(c, 35, 34, 12, 4.6, light(k, 0.6), -0.3); for (const [x, y] of [[43, 37], [50, 33], [57, 38]]) ell(c, x, y, 2, 1.7, d); poly(c, [[50, 26], [44, 15], [50, 18], [56, 13], [57, 26]], d);
  },
  // half and half. look: a to c = skin, then l long hair, b two buns, p a tiara
  merfolk(c, g) {
    const L = g.look || '', S = L.includes('d') ? '#8d5a3e' : L.includes('v') ? '#c9b4ec' : '#f4c9ab', k = g.fur, d = dark(k, 0.14), w = g.cloth, tail = '#4fb8b0'; c.beginPath(); c.moveTo(62, 146); c.bezierCurveTo(104, 150, 104, 118, 92, 100); c.strokeStyle = dark(tail, 0.16); c.lineWidth = 17; c.lineCap = 'round'; c.stroke(); c.strokeStyle = tail; c.lineWidth = 13; c.stroke(); blob(c, [92, 104, 82, 92, 74, 92, 70, 80, 82, 78, 89, 84, 92, 92, 94, 82, 100, 74, 108, 78, 108, 90, 100, 98, 92, 104], light(tail, 0.25));
    if (L.includes('l')) { blob(c, [50, 14, 100, 12, 88, 66, 95, 92, 98, 112, 84, 126, 76, 118, 66, 124, 34, 124, 24, 118, 16, 126, 2, 112, 5, 92, 12, 66, 0, 12, 50, 14], d); curve(c, 14, 70, 6, 92, 16, 112, light(k, 0.2), 3); curve(c, 88, 72, 92, 92, 84, 110, light(k, 0.12), 3); } else { for (const m of [-1, 1]) { ell(c, 50 + m * 27, 17, 13, 12, d); ell(c, 50 + m * 28, 15, 10, 9, k); curve(c, 50 + m * 22, 13, 50 + m * 28, 7, 50 + m * 33, 12, light(k, 0.35), 2.2); } ell(c, 50, 46, 35, 34, d); }
    c.beginPath(); c.moveTo(16, 152); c.bezierCurveTo(14, 112, 26, 95, 50, 95); c.bezierCurveTo(74, 95, 86, 112, 84, 152); c.closePath(); c.fillStyle = S; c.fill(); c.save(); c.clip(); blob(c, [8, 124, 24, 112, 36, 112, 50, 122, 64, 112, 76, 112, 92, 124, 96, 160, 60, 160, 50, 160, 40, 160, 4, 160, 8, 124], w); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(14 + i * 9 + (r % 2) * 4.5, 126 + r * 8, 4.5, 0, Math.PI); c.strokeStyle = light(w, 0.32); c.lineWidth = 1.5; c.stroke(); } for (const m of [-1, 1]) for (const [x, y] of [[27, 105], [31, 111], [24, 112]]) ell(c, 50 + m * x, y, 2, 1.7, light(tail, 0.3)); c.restore();
    rr(c, 41, 78, 18, 22, 8, dark(S, 0.14)); for (const m of [-1, 1]) { blob(c, [50 + m * 26, 50, 50 + m * 38, 38, 50 + m * 47, 36, 50 + m * 49, 40, 50 + m * 44, 46, 50 + m * 47, 50, 50 + m * 49, 55, 50 + m * 44, 57, 50 + m * 45, 62, 50 + m * 43, 66, 50 + m * 36, 68, 50 + m * 30, 68, 50 + m * 26, 50], tail); for (const y of [43, 53, 62]) line(c, [[50 + m * 30, 56], [50 + m * 41, y]], light(tail, 0.45), 1.5); }
    ell(c, 50, 53, 31, 34, S); for (const m of [-1, 1]) for (const [x, y] of [[20, 62], [24, 58], [25, 64]]) ell(c, 50 + m * x, y, 1.6, 1.3, light(tail, 0.35)); curve(c, 48, 60, 50, 63.6, 53, 61, dark(S, 0.3), 2.1);
    if (L.includes('l')) { blob(c, [18, 58, 8, 6, 60, 2, 76, 14, 90, 22, 88, 46, 82, 60, 82, 42, 70, 36, 58, 28, 46, 42, 24, 36, 18, 58], k); curve(c, 30, 34, 42, 24, 56, 24, light(k, 0.35), 3.2); } else { blob(c, [18, 56, 8, 10, 40, 8, 50, 10, 60, 8, 92, 10, 82, 56, 78, 38, 66, 32, 50, 28, 34, 32, 22, 38, 18, 56], k); curve(c, 30, 28, 40, 19, 50, 19, light(k, 0.35), 3.2); }
    if (L.includes('p')) { for (const [x, y, r] of [[33, 20, 3.2], [41, 15.6, 3.8], [50, 13.6, 4.8], [59, 15.6, 3.8], [67, 20, 3.2]]) { ell(c, x, y + 0.7, r, r, '#d6bfd6'); ell(c, x, y, r - 0.2, r - 0.3, '#fffafc'); ell(c, x - r * 0.3, y - r * 0.36, r * 0.3, r * 0.24, '#fff'); } } else star(c, 71, 27, 8, '#ffd75e', 5, 0.55);
  },
};
// a round fish with small thoughts and short spikes, or the other way round
function ball(c, k, x, y, a, b, s, t = 0) {
  const d = dark(k, 0.18), n = s > 8 ? 22 : 18; for (const m of [-1, 1]) { const f = Math.sin(t * 6) * 0.12; c.save(); c.translate(x + m * (a - 1), y + 3); c.rotate(m * (0.1 + f)); soft(c, [0, -8, m * 8, -15, m * 15, -10, m * 14, -2, m * 17, 4, m * 13, 12, m * 4, 10, 0, 8, 0, 4, 0, -4, 0, -8], d); c.restore(); }
  for (let i = 0; i < n; i++) { const q = i / n * TAU + 0.1, C = Math.cos(q), Z = Math.sin(q); poly(c, [[x + C * (a - 2) - Z * 3.4, y + Z * (b - 2) + C * 3.4], [x + C * (a + s), y + Z * (b + s)], [x + C * (a - 2) + Z * 3.4, y + Z * (b - 2) - C * 3.4]], d); }
  ell(c, x, y + 0.8, a, b, d); ell(c, x, y - 0.4, a - 1, b - 1, k); c.save(); c.beginPath(); c.ellipse(x, y, a - 1, b - 1, 0, 0, TAU); c.clip(); ell(c, x, y + b * 0.72, a * 0.9, b * 0.56, '#fff6e2'); c.restore(); for (const [u, v, r] of [[-0.42, -0.62, 3.2], [-0.1, -0.74, 2.6], [0.34, -0.66, 3.6], [0.6, -0.44, 2.6]]) ell(c, x + u * a, y + v * b, r, r * 0.8, d); ell(c, x - a * 0.36, y - b * 0.52, a * 0.24, b * 0.1, light(k, 0.6), -0.5);
}
const FACE = {
  octo(c, g, mood, shut, K) { rosy(c, 27, 71, 7); eyes(c, mood, shut, 17, 54, 8.4, { white: 1 }); K.mouth(c, mood, 4); },
  seahorse(c, g, mood, shut, K, t) {
    // the little fin on the back never stops
    const f = Math.sin(t * 9) * 3; blob(c, [78, 92, 88, 84 + f, 98, 86 + f, 98, 94 + f, 100, 104, 96, 114 - f, 86, 114, 80, 110, 78, 100, 78, 92], light(g.fur, 0.3)); for (const y of [92, 100, 108]) line(c, [[81, 101], [93, y + f * 0.4]], dark(g.fur, 0.12), 1.4);
    for (const [x, y] of [[33, 64], [76, 63]]) ell(c, x, y, 5.4, 3.6, 'rgba(255,96,130,.36)'); eyes(c, mood, shut, 16, 48, 7, { dx: 4 }); if (mood >= 2) ell(c, 6.4, 75, 3.6, 5, '#7c2233', 0.24); else if (mood < 0) { ell(c, 6.4, 75, 1.6, 2.2, '#7c2233'); } else ell(c, 6.4, 75, 2.3, 3.4, '#7c2233', 0.24); if (mood === 1) curve(c, 15, 83, 22, 86, 29, 80, '#7c2233', 2.2); if (mood < 0) curve(c, 16, 86, 22, 82, 28, 84, '#7c2233', 2.2);
  },
  // upset: suddenly there is a great deal more of him
  puffer(c, g, mood, shut, K, t) { const up = mood < 0; if (up) ball(c, g.fur, 50, 54, 47 + Math.sin(t * 5) * 0.8, 45 + Math.sin(t * 5) * 0.8, 9, t * 2); rosy(c, up ? 33 : 25, up ? 68 : 66, up ? 8 : 6); eyes(c, mood, shut, up ? 21 : 16, 52, up ? 9 : 7, { white: up ? 1 : 0 }); if (up) { ell(c, 50, 70, 4.6, 5.4, '#7c2233'); ell(c, 50, 73, 2.8, 2, '#ff8a9a'); } else { if (mood === 1) { blob(c, [41, 67, 45, 69, 55, 69, 59, 67, 58, 79, 42, 79, 41, 67], '#7c2233'); rr(c, 46, 68, 8, 4.6, 1.4, '#fff'); line(c, [[50, 68.4], [50, 72]], '#d9c6c6', 0.8); } else K.mouth(c, mood, 1); } },
  turtle(c, g, mood, shut, K) {
    rosy(c, 25, 67); eyes(c, mood, shut, 14, 54, 5.6); if (mood < 2 && !shut) for (const m of [-1, 1]) { c.beginPath(); c.arc(50 + m * 14, 53.6, 7.4, Math.PI * 1.06, Math.PI * 1.94); c.closePath(); c.fillStyle = dark(g.fur, 0.1); c.fill(); }
    for (const m of [-1, 1]) { c.beginPath(); c.arc(50 + m * 14, 55, 10.6, 0, TAU); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(); c.strokeStyle = '#e8b64a'; c.lineWidth = 2.3; c.stroke(); curve(c, 50 + m * 25, 53, 50 + m * 31, 50, 50 + m * 34, 53, '#e8b64a', 1.8); } curve(c, 46.4, 53, 50, 50.4, 53.6, 53, '#e8b64a', 2.2); K.mouth(c, mood, 5);
  },
  crab(c, g, mood, shut, K, t) {
    // the less sure he is, the lower the eyes and the higher the claws
    const k = g.fur, d = dark(k, 0.2), shy = mood < 0 ? 1 : mood === 0 ? 0.45 : mood >= 2 ? -0.35 : 0.1 + 0.16 * Math.max(0, Math.sin(t * 0.9)), ey = 40 + shy * 15; for (const m of [-1, 1]) { line(c, [[50 + m * 13, 72], [50 + m * 15, ey + 4]], d, 7); line(c, [[50 + m * 13, 72], [50 + m * 15, ey + 4]], k, 4.6); ell(c, 50 + m * 15, ey, 12, 12, d); ell(c, 50 + m * 15, ey - 0.8, 11.4, 11.4, k); if (mood < 2 && !shut) ell(c, 50 + m * 15, ey, 9.4, 9.6, '#fff'); }
    const sx = Math.sin(t * 0.6) * 1.6; for (const m of [-1, 1]) { const u = 50 + m * 15; if (mood >= 2) curve(c, u - 6, ey + 2, u, ey - 7, u + 6, ey + 2, NIGHT, 3.2); else if (shut) curve(c, u - 6, ey, u, ey + 5, u + 6, ey, NIGHT, 3); else { ell(c, u + sx, ey + 1, 5.8, 6.6, NIGHT); ell(c, u + sx + 1.8, ey - 1.6, 2.2, 2.5, '#fff'); ell(c, u + sx - 1.8, ey + 3.4, 1, 1, '#fff'); if (mood < 0) line(c, [[u - m * 8, ey - 13], [u + m * 6, ey - 10]], NIGHT, 2.4); } }
    for (const m of [-1, 1]) ell(c, 50 + m * 25, 92, 7, 4.4, 'rgba(255,240,235,.5)'); c.save(); c.translate(0, 21); K.mouth(c, mood, 0); c.restore();
    for (const m of [-1, 1]) { const x = 50 + m * (43 - Math.max(0, shy) * 13), y = 84 - shy * 7 + Math.sin(t * 1.5 + m) * 1.4 - (mood >= 2 ? 14 : 0), a = m * (0.5 - shy * 0.5), snip = mood >= 2 ? 0.25 + 0.2 * Math.sin(t * 9) : 0.16; line(c, [[50 + m * 36, 108], [50 + m * 47, 100], [x, y + 8]], d, 7); c.save(); c.translate(x, y); c.rotate(a); for (const [r, q] of [[0, d], [1, k]]) { c.save(); c.rotate(-snip * m); blob(c, [m * -3, 10, m * -17, 6, m * -16, -13, m * -5, -20, m * -7, -11, m * -3, -6, 0, -3, m * 2, 2, m * 1, 10, m * -3, 10], q); c.restore(); c.save(); c.rotate(snip * m * 0.8); blob(c, [m * 2, 10, m * 13, 6, m * 14, -10, m * 5, -18, m * 6, -9, m * 3, -5, 0, -2, m * -2, 2, m * -1, 10, m * 2, 10], q); c.restore(); c.scale(0.9, 0.9); } ell(c, m * -7, -4, 2.4, 4.4, light(k, 0.5), m * -0.2); c.restore(); }
  },
  angler(c, g, mood, shut, K, t) {
    // the lamp. It is brighter when she is happy
    const x = 50 + 25 + Math.sin(t * 1.3) * 3, y = 3 + Math.sin(t * 1.7) * 2, b = (mood >= 2 ? 1 : mood < 0 ? 0.45 : 0.75) + Math.sin(t * 3.1) * 0.08, G = c.createRadialGradient(x, y, 2, x, y, 27); G.addColorStop(0, `rgba(255,240,160,${0.95 * b})`); G.addColorStop(0.4, `rgba(255,226,130,${0.42 * b})`); G.addColorStop(1, 'rgba(255,226,130,0)'); curve(c, 50, 23, 46, -12, x - 2, y - 2, dark(g.fur, 0.24), 4); c.fillStyle = G; c.fillRect(x - 28, y - 27, 56, 54); ell(c, x, y, 7.4, 7.4, '#ffd75e'); ell(c, x - 0.6, y - 0.8, 5.6, 5.6, '#fff3b4'); ell(c, x - 2.2, y - 2.6, 1.8, 1.4, '#fff');
    rosy(c, 28, 67, 6.6); eyes(c, mood, shut, 16, 52, 7.4, { white: 1, lash: 1 }); const k = '#7c2233';
    if (mood >= 2) { blob(c, [32, 67, 40, 70, 60, 70, 68, 67, 66, 86, 34, 86, 32, 67], k); ell(c, 50, 80, 8, 3.6, '#ff8a9a'); } else if (mood === 1) curve(c, 33, 70, 50, 82, 67, 70, k, 2.8); else if (mood === 0) line(c, [[36, 74], [64, 74]], k, 2.8); else curve(c, 34, 78, 50, 69, 66, 78, k, 2.8);
    // her teeth are nothing to worry about
    for (const q of [-11, -4, 4, 11]) { const v = mood >= 2 ? 82 - Math.abs(q) * 0.24 : mood === 1 ? 75.6 - q * q * 0.028 : mood === 0 ? 74 : 73.6 + q * q * 0.02; poly(c, [[50 + q - 2.6, v + 0.6], [50 + q, v - 6.4], [50 + q + 2.6, v + 0.6]], '#fff'); }
  },
  axolotl(c, g, mood, shut, K, t) {
    const r = '#e8607c', f = '#f58ea2'; for (const m of [-1, 1]) for (const [i, a, l] of [[0, -0.86, 25], [1, -0.24, 27], [2, 0.36, 22]]) { const w = Math.sin(t * (mood >= 2 ? 5 : 1.6) + i * 1.1 + m) * 0.09, C = Math.cos(a + w), Z = Math.sin(a + w), x = 50 + m * (35 - (i === 1 ? 0 : 3)), y = 47 + i * 11, X = q => x + m * C * q, Y = q => y + Z * q; line(c, [[X(0), Y(0)], [X(l), Y(l)]], r, 5); for (let q = 6; q < l; q += 4.6) for (const s of [-1, 1]) line(c, [[X(q), Y(q)], [X(q + 3) - m * Z * s * 6.4, Y(q + 3) + C * s * 6.4]], f, 3); ell(c, X(l), Y(l), 2.8, 2.8, f); }
    rosy(c, 28, 66, 7); eyes(c, mood, shut, 24, 56, 4.8); const k = '#7c2233'; if (mood >= 2) { blob(c, [36, 64, 42, 68, 58, 68, 64, 64, 62, 81, 38, 81, 36, 64], k); ell(c, 50, 75.6, 6, 3, '#ff8a9a'); } else if (mood >= 0) { curve(c, 36, 65, 43, mood ? 74 : 70, 50, 68, k, 2.6); curve(c, 50, 68, 57, mood ? 74 : 70, 64, 65, k, 2.6); } else curve(c, 40, 72, 50, 66, 60, 72, k, 2.6);
  },
  merfolk(c, g, mood, shut, K) { rosy(c, 21, 66); eyes(c, mood, shut, 13, 54, 5.4, { lash: 1 }); K.mouth(c, mood); },
};
const creature = {
  kinds: ['octo', 'seahorse', 'puffer', 'seaturtle', 'shycrab', 'angler', 'axolotl', 'merfolk'], call: 'Blub!', voice: [[1, 0.7, 1.35], 0.2, 330, 14, 0.14, 420, 1300, 2], tall: true,
  body(c, g, K) { BODY[KIN[g.animal] || g.animal](c, g, K); },
  face(c, g, mood, shut, K, t = 0) { FACE[KIN[g.animal] || g.animal](c, g, mood, shut, K, t); },
};
const KIN = { seaturtle: 'turtle', shycrab: 'crab' };
// everybody from up there wears a bubble, and so do the two who only work down here. Captain Hendrik says nobody ever told him to
function aura(c, g, stranger, t = 0) {
  if (!stranger && !['reef-0', 'reef-2'].includes(g.id)) return; const w = Math.sin(t * 1.3) * 0.7, a = 47 + w, b = 48 - w; ell(c, 50, 47, a, b, 'rgba(200,244,252,.1)'); c.strokeStyle = 'rgba(255,255,255,.86)'; c.lineWidth = 2.4; c.stroke(); curve(c, 13, 40, 17, 18, 35, 9, 'rgba(255,255,255,.9)', 4.6); ell(c, 11.4, 50, 2, 3.4, 'rgba(255,255,255,.85)'); curve(c, 72, 87, 86, 79, 90, 63, 'rgba(255,190,226,.5)', 3.4);
  if (!stranger) { rr(c, 21, 88, 58, 11, 5.5, '#b9853a'); rr(c, 21, 87, 58, 8, 4, '#f0bf57'); for (const x of [29, 43, 57, 71]) ell(c, x, 91, 1.9, 1.9, '#a87431'); }
  for (let i = 0; i < 2; i++) { const q = (t * 0.4 + i / 2) % 1; if (q > 0.02) { c.globalAlpha = 1 - q; bub(c, 84 + i * 6 + Math.sin(q * 9 + i) * 2, 14 - q * 34, 2 + q * 2.4 - i * 0.5); c.globalAlpha = 1; } }
}

// ---- what goes wrong here
// a finger that says: here. Small, and never over an order
const tapHere = (c, x, y, t, s = 'Tap!') => { const b = Math.sin(t * 8) * 1.6; rr(c, x - 19, y - 8 + b, 38, 16, 8, '#e0405b'); text(c, s, x, y + 0.6 + b, 11, '#fff', { weight: 900 }); };
const gangAt = (p, h, q) => { const out = q.out, u = 195 + Math.sin(h.t * q.v + q.a) * 140, y = p.L.counter - 34 - q.lane * 25 + Math.sin(h.t * 1.9 + q.a) * 5; return [u + (out ? q.d * out * 620 : 0) + (h.t < 0.8 && !out ? (1 - h.t / 0.8) * (u < 195 ? -220 : 220) : 0), y - (out ? out * 40 : 0)]; };
const THINGS = {
  mitt(c) { soft(c, [-8, 12, -10, 0, -11, -14, 0, -15, 6, -15, 8, -8, 7, -2, 10, -6, 15, -6, 15, -1, 14, 5, 9, 8, 7, 12, -8, 12], '#ff8a70'); rr(c, -9, 9, 17, 6, 2.5, '#fff4ea'); heart(c, -1, -3, 3.6, '#fff4ea'); },
  whisk(c) { line(c, [[0, 14], [0, 1]], '#b5764a', 4.6); for (const a of [6.5, 3, -3, -6.5]) curve(c, 0, 2, a * 1.5, -12, 0, -17, '#dfe7ee', 1.8); line(c, [[0, 2], [0, -17]], '#c3ccd6', 1.8); },
  spoon(c) { line(c, [[0, 14], [0, -5]], '#c98f4e', 4); ell(c, 0, -10, 6.4, 8, '#b97a43'); ell(c, 0, -10.6, 4.4, 6, '#d9a86c'); },
  pin(c) { c.rotate(0.9); line(c, [[-17, 0], [17, 0]], '#ff8a70', 4.4); rr(c, -12, -5, 24, 10, 4, '#d9a86c'); rr(c, -10, -4, 20, 3, 1.5, '#ecc896'); },
};
const armAt = (p, h, i) => [[64, 158, 252][h.arms.length === 1 ? 1 : i], p.L.counter - 24 + Math.sin(h.t * 1.7 + i * 2) * 3];
const hazards = {
  reef_school: {
    say: 'Crumbs? CRUMBS!', sound: 'plop', cheer: 'swish', done: 'Class dismissed!', gone: 'All the crumbs are gone', secs: 17,
    tip: ['School is out', 'Here come the little fish, and they nibble every crumb off everybody. It tickles, and nobody can wait quietly. Tap each little group to shoo it off.'],
    can: s => s.guests.some(g => g.state === 'wait'),
    start: s => ({ gang: Array.from({ length: s.taps(s.cozy ? 3 : 4) }, (_, i) => ({ a: i * 1.9 + Math.random(), v: 0.55 + i * 0.09, lane: i % 3, k: i % FISH.length, out: 0, d: 1 })) }),
    update(s, h, dt) { for (const q of h.gang) if (q.out) q.out += dt; return h.t > 15; },
    mods: (s, h) => ({ patience: 1.15 + h.gang.filter(q => !q.out).length * 0.12 }),
    spot: p => [20, p.L.counter - 104, 350, 96],
    tap(p, h, x, y) {
      let best = null, far = 42; for (const q of h.gang) { if (q.out) continue; const [a, b] = gangAt(p, h, q), r = Math.hypot(x - a, y - b); if (r < far) { far = r; best = q; } } if (!best) return false;
      const [a, b] = gangAt(p, h, best); best.out = 0.001; best.d = x > a ? -1 : 1; p.burst(a, b, ['#fff', '#c9f1f7', FISH[best.k]], 11, 150); p.word(['Shoo!', 'Swim along!', 'Class is over!', 'Off you go!'][best.k % 4], a, b - 24, '#1f7686', 19); p.kit.sfx('swish'); if (h.gang.every(q => q.out)) p.shift.tame(); return true;
    },
    won(s) { s.cheer(0.12); s.gift(12); },
    draw(c, p, h, layer) {
      if (layer !== 'front') return; for (const q of h.gang) { if (q.out > 0.7) continue; const [x, y] = gangAt(p, h, q), way = q.out ? q.d : Math.cos(h.t * q.v + q.a) > 0 ? 1 : -1; for (let i = 0; i < 4; i++) { const nib = q.out ? 0 : Math.max(0, Math.sin(h.t * 5 + i * 1.7)) * 3; on(c, x + way * ([14, -5, -9, -24][i] + nib), y + [1, -9, 9, 0][i] + Math.sin(h.t * 3 + i) * 2, way * [0.98, 0.84, 0.8, 0.74][i], () => fish(c, FISH[(q.k + (i === 3 ? 1 : 0)) % FISH.length], h.t * (q.out ? 3 : 1.4) + i, 2)); } if (!q.out) for (let i = 0; i < 2; i++) { const v = (h.t * 1.1 + i / 2) % 1; bub(c, x + way * 26 + i * 3, y - 6 - v * 18, 1.6 + v * 1.4, 1 - v); } }
      const q = h.gang.find(v => !v.out); if (q && h.t > 0.9) { const [x, y] = gangAt(p, h, q); tapHere(c, x, y + 25, p.t); }
    },
    bot(p, h, tap) { const q = h.gang.find(v => !v.out); if (!q || h.t < 0.9) return false; tap(...gangAt(p, h, q)); return true; },
  },
  reef_octo: {
    say: 'Can I borrow that?', sound: 'plop', cheer: 'cheer', done: 'Pleased to meet you!', gone: 'It got bored and left', secs: 19,
    tip: ['A very curious octopus', 'Eight arms, and every one of them wants to borrow something. Without your oven mitts the ovens get slow. Tap each hand to shake it, and you get your things back.'],
    can: s => s.guests.some(g => g.state === 'wait'),
    start: (s, o = Math.floor(Math.random() * 4)) => ({ arms: Array.from({ length: Math.min(3, s.taps(s.cozy ? 2 : 3)) }, (_, i) => ({ what: ['mitt', 'whisk', 'spoon', 'pin'][(i + o) % 4], out: 0 })) }),
    update(s, h, dt) { for (const q of h.arms) if (q.out) q.out += dt; return h.t > 17; },
    mods: (s, h) => { const n = h.arms.filter(q => !q.out).length; return { bake: 1 - n * 0.2, patience: 1 + n * 0.08 }; },
    spot: p => [20, p.L.counter - 74, 366, 84],
    tap(p, h, x, y) {
      const i = h.arms.findIndex((q, j) => { const [a, b] = armAt(p, h, j); return !q.out && Math.hypot(x - a, y - b) < 38; }); if (i < 0) return false; const [a, b] = armAt(p, h, i); h.arms[i].out = 0.001; h.glad = h.t; p.burst(a, b - 8, ['#ff8fa8', '#fff', '#ffd23e'], 12, 150); p.word(['How do you do!', 'Shake shake!', 'Thank you!'][i], a, b - 40, '#8a5cb5', 19); p.kit.sfx('good'); if (h.arms.every(q => q.out)) p.shift.tame(); return true;
    },
    won(s) { s.gift(15); s.cheer(0.08); },
    draw(c, p, h, layer) {
      if (layer !== 'front') return; const k = '#b08be0', d = dark(k, 0.18), up = clamp(h.t / 0.7), y0 = p.L.counter, Y = y0 - 30 + (1 - up) * 90, X = 356, glad = h.glad && h.t - h.glad < 1.1;
      c.save(); c.beginPath(); c.rect(0, p.L.top, 390, y0 + 13 - p.L.top); c.clip(); on(c, X, Y, 0.62, () => { blob(c, [0, -56, 36, -56, 46, -28, 34, 0, 40, 18, 32, 60, 0, 60, -32, 60, -40, 18, -34, 0, -46, -28, -36, -56, 0, -56], k); curve(c, -28, -34, -22, -48, -6, -50, light(k, 0.55), 5); ell(c, 24, -40, 5, 4, d); ell(c, 32, -27, 3.4, 3, d); c.translate(-50, -54); rosy(c, 27, 71, 7); const hot = h.arms.findIndex(q => !q.out), lx = hot < 0 ? 0 : -3.4; for (const m of [-1, 1]) { const u = 50 + m * 17; if (glad) curve(c, u - 8, 57, u, 44, u + 8, 57, NIGHT, 3.4); else { ell(c, u, 54, 11.4, 12, '#fff'); ell(c, u + lx, 55, 7.6, 8.6, NIGHT); ell(c, u + lx + 2.4, 51.4, 2.8, 3.2, '#fff'); } } curve(c, 42, 73, 50, glad ? 84 : 79, 58, 73, '#7c2233', 3); }, -0.12); c.restore();
      h.arms.forEach((q, i) => {
        if (q.out > 0.6) return; const [a, b0] = armAt(p, h, i), v = ease(up) * (q.out ? 1 - q.out / 0.6 : 1), x = lerp(X, a, v), b = b0 + (q.out ? Math.sin(q.out * 24) * 7 : 0), low = y0 + 5 - i * 1.5; for (const [w, f] of [[15, d], [11, k]]) { c.beginPath(); c.moveTo(X + 10, low + 4); c.bezierCurveTo(lerp(X, x, 0.6), low + 8, x - 26 * v, low + 12, x - 17 * v, b + 14); c.quadraticCurveTo(x - 13 * v, b - 2, x, b); c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }
        for (let j = 0; j < 4; j++) ell(c, lerp(x + 22, X - 30, (j + 0.5) / 4), low + 7.4, 2.5, 1.8, light(k, 0.5)); if (!q.out) on(c, x + 4, b - 14, 1.25, () => THINGS[q.what](c), Math.sin(h.t * 3 + i) * 0.14); ell(c, x + 1, b + 1, 7.4, 7, k); curve(c, x - 4, b - 2, x + 3, b - 6, x + 7, b, light(k, 0.35), 3);
      }); const i = h.arms.findIndex(q => !q.out); if (i >= 0 && h.t > 0.8) { const [a, b] = armAt(p, h, i); tapHere(c, a + 3, b + 21, p.t, 'Shake!'); }
    },
    bot(p, h, tap) { const i = h.arms.findIndex(q => !q.out); if (i < 0 || h.t < 0.8) return false; tap(...armAt(p, h, i)); return true; },
  },
};

// ---- ten contests, easiest first. H = the helpers of challenges.js. Each has a trick of its own, played on the workbench (twist, see contest.js)
const contests = H => {
  const { ten, near } = H, SEA = ['rebub', 'resea', 'reclam', 'retwig'], own = ['recoral', 'rekelp', 'repearl', 'redeep'], hold = (P, k) => { const B = P.bench; if (B.tab === 't' && !B.key && B.list.includes(k)) B.key = k; }, topAt = P => P.G.top, lowAt = P => P.L.shelf - 44;
  const sign = (P, c, s, k = '#1f7686') => { const w = Math.min(230, s.length * 7.6 + 28), y = topAt(P) + 14; rr(c, 194 - w / 2, y - 11, w, 24, 12, k); text(c, s, 194, y + 1.5, 14, '#fff', { weight: 900, max: w - 16 }); }, off = (P, q) => { const L = P.dish.p.put, i = L.indexOf(q); if (i >= 0) L.splice(i, 1); }, up = (P, k, n = 1) => { P.dish.p[k] = (P.dish.p[k] || 0) + n; }, quick = m => ten((m.left / Math.max(1, m.secs)) * 17), hurry = secs => h => secs * (0.12 + 0.5 * h.sk);
  const ring = (n, r, a = 0) => Array.from({ length: n }, (_, i) => [Math.cos(a + i / n * TAU) * r, Math.sin(a + i / n * TAU) * r]), DOME = [[0, -46], [-11, -34], [11, -34], [-20, -21], [0, -22], [20, -21], [-28, -8], [-10, -8], [10, -8], [28, -8], [-19, 4], [19, 4]];
  const jarPic = (P, c, k, tab, x, y, s) => { if (tab === 't') P.kit.topping(c, k, x, y, s, 3); else { ell(c, x, y + 1, 10 * s, 9 * s, dark(H.hexOf(k), 0.2)); ell(c, x, y, 9.6 * s, 8.6 * s, H.hexOf(k)); ell(c, x - 3 * s, y - 3 * s, 3 * s, 2 * s, 'rgba(255,255,255,.6)'); } };
  const clam = (c, open, k) => { const d = dark(k, 0.2); ell(c, 0, 3.6, 9.4, 4.6, 'rgba(60,20,50,.18)'); if (open > 0.04) { blob(c, [-8.6, 2, -10, -3 - 9 * open, 10, -3 - 9 * open, 8.6, 2, 5, 4, -5, 4, -8.6, 2], d); blob(c, [-7, 1, -7.4, -2 - 7 * open, 7.4, -2 - 7 * open, 7, 1, 4, 3, -4, 3, -7, 1], '#ffe3ee'); } blob(c, [-9, 1, -8, 9, 8, 9, 9, 1, 4, 3 + open * 2, -4, 3 + open * 2, -9, 1], d); if (open < 0.96) { c.save(); c.globalAlpha *= 1 - open; blob(c, [-9, 2, -11, -10, 11, -10, 9, 2, 4, 5, -4, 5, -9, 2], k); for (const q of [-4.4, 0, 4.4]) line(c, [[q * 0.4, 3], [q, -5.4 + Math.abs(q) * 0.3]], d, 1); c.restore(); } };

  // --- 1: the jars come in bubbles
  const jarsOf = P => ['a', 'b', 't'].flatMap(q => P.T.jars[q].map(k => [q === 'a' ? 'shell' : q, k])), next = P => { const s = P.s, up1 = s.b.map(b => b.id), L = s.all.filter(([q, k]) => !s.free[q + k] && !up1.includes(q + k)); return L.length ? L[0] : null; };
  const pantry = {
    id: 're_pantry', name: 'Pop Goes the Pantry', rule: 'Stack 5 shells and use 8 different jars', how: 'Every jar floats by in a bubble. Pop it, and the jar is yours', cat: 'macaron', secs: 95, shelf: { a: ['recoral', 'rekelp', 'repearl', 'redeep', 'lemon'], b: ['repearl', 'recoral', 'choc'], t: ['rebub', 'reclam', 'retwig'] }, meter: m => `Jars: ${m.all} of 8`,
    marks: [['Jars', m => ten(m.all * 1.25), 'I heard more pops than I can taste.', 'Everything that floats, on one plate!'], ['Shells', m => near(m.n, 5, 2.6), 'Five shells, dear. Count your fingers.', 'Five in a row, light as air.'], ['Cream', m => (m.n > 1 ? m.fill * 10 : 0), 'The gaps between them are full of water.', 'Cream in every single gap.'], ['Hat', m => (m.n > 1 ? ten(m.kinds.length * 2 + Math.min(4, m.count)) : 0), 'It is wearing nothing on its head.', 'What a splendid little hat!']],
    ideal: h => H.cake(h, H.cycle(h.ok(0.3) ? own : own.slice(0, 2), h.ok(0.3) ? 5 : 3), { cat: 'macaron', f: h.ok(0.4) ? ['repearl', 'choc'] : 'choc', put: [['rebub', -14], ['reclam', 0], ['retwig', 14], ['rebub', -5], ['reclam', 8]].map(([k, x], i) => (h.ok(0.3) ? { k, x: x + h.jit(9), y: H.topY('macaron', 5) + 1 + (i > 2 ? 6 : 0) } : null)) }),
    twist: {
      start(P) { P.s = { free: {}, b: [], all: [], pops: 0 }; const L = jarsOf(P); for (let i = 0; L.length; i++) { const w = ['shell', 'b', 'shell', 't'][i % 4], j = Math.max(0, L.findIndex(q => q[0] === w)); P.s.all.push(...L.splice(j, 1)); } for (let i = 0; i < 6; i++) { const q = next(P); if (q) P.s.b.push({ q, id: q[0] + q[1], u: i % 2, y: 0.95 - (i >> 1) * 0.34 - (i % 2) * 0.16 }); } },
      frame(P, dt) { for (const b of P.s.b) { b.y -= dt * 0.13; if (b.y < 0) { P.burst(...pantry.twist.spot(P, b), ['#fff', '#c9f1f7'], 5, 70); b.y = Math.max(1.03, ...P.s.b.filter(v => v !== b && v.u === b.u).map(v => v.y + 0.24)); const q = next(P); if (q && Math.random() < 0.6) { b.q = q; b.id = q[0] + q[1]; } } } },
      spot: (P, b) => [(b.u ? 300 : 90) + Math.sin(P.t * 1.3 + b.y * 9) * 5, lerp(topAt(P) + 28, lowAt(P) - 6, b.y)],
      over(P, c, t) { for (const b of P.s.b) { const [x, y] = pantry.twist.spot(P, b), r = 23 + Math.sin(t * 2 + b.y * 6) * 0.8; if (y > lowAt(P) + 14) continue; ell(c, x, y, r, r, 'rgba(214,244,252,.86)'); jarPic(P, c, b.q[1], b.q[0], x, y, 1.12); bub(c, x, y, r); } if (!Object.keys(P.s.free).length) sign(P, c, 'Pop the bubbles!'); },
      tap(P, x, y) { const s = P.s, b = s.b.map(b => [Math.hypot(x - pantry.twist.spot(P, b)[0], y - pantry.twist.spot(P, b)[1]), b]).sort((a, b) => a[0] - b[0])[0]; if (!b || b[0] > 32) return false; const q = b[1], [u, v] = pantry.twist.spot(P, q); s.free[q.id] = 1; P.burst(u, v, ['#fff', '#c9f1f7', H.hexOf(q.q[1])], 14, 160); P.kit.sfx('plop'); P.word(H.nameOf(q.q[1], q.q[0] === 't'), u, v - 22, '#1f7686', 17); const n = next(P); if (n) { q.q = n; q.id = n[0] + n[1]; q.y = Math.max(1.04, ...s.b.filter(v => v !== q && v.u === q.u).map(v => v.y + 0.24)); } else s.b.splice(s.b.indexOf(q), 1); return true; },
      locked(P, k, tab) { if (P.s.free[tab + k]) return false; P.nope('Pop its bubble first'); return true; }, iced: (P, k, tab) => (P.s.free[tab + k] ? 0 : 2),
      help(P, what, tab, k) { if (what !== 'jar' || P.s.free[tab + k]) return; const b = P.s.b.find(b => b.id === tab + k) || P.s.b.find(b => b.y > 0 && b.y < 1); if (b && b.y > 0 && b.y < 1) { P.down(...pantry.twist.spot(P, b)); P.up(); } return false; },
    },
  };
  // --- 2: the current brings candy, and other things
  const JUNK = { boot: c => { soft(c, [-8, -11, -8, -4, -9, 2, -9, 8, -4, 10, 6, 10, 12, 9, 12, 2, 6, 0, 2, -1, 2, -4, 2, -11, -2, -12, -5, -12, -8, -11], '#6f7a56'); rr(c, -10, 8, 22, 4, 1.6, '#4c5440'); rr(c, -9, -13, 12, 4, 2, '#8d9870'); }, tin: c => { rr(c, -8, -9, 16, 19, 3, '#9fb0bf'); rr(c, -8, -4, 16, 9, 1, '#ff8a70'); ell(c, 0, -9, 8, 3, '#d7e1ea'); poly(c, [[-4, -10], [-2, -18], [6, -16], [5, -10]], '#c3cfda'); }, sock: c => { soft(c, [-6, -12, -6, -2, -7, 2, -9, 5, -12, 9, -7, 13, -2, 11, 4, 8, 5, 2, 4, -4, 4, -8, 4, -12, 1, -13, -3, -13, -6, -12], '#8fb5d9'); for (const y of [-10, -5]) rr(c, -6, y, 10, 2.6, 1, '#fff'); } };
  const flow = (P, q) => { const [a, b] = [[topAt(P) + 22, 1], [P.G.cy + 34 * P.G.s, -1], [P.G.cy - 4, 1]][q.lane]; return [195 + b * ((P.t - q.t0) * q.v - 185), a + Math.sin(P.t * 2.2 + q.t0) * 6]; };
  const cast = {
    id: 're_catch', name: 'Catch of the Day', rule: 'Catch 12 candies as the current brings them', how: 'Frost the cupcake first. Then tap candies. Leave the boots alone', cat: 'cupcake', secs: 80, shelf: { a: ['van'], b: ['recoral', 'repearl', 'rekelp', 'redeep', 'cream'], t: SEA }, meter: m => `${m.count} of 12`,
    marks: [['Catch', m => ten(m.count * 0.84), 'It all swam past you.', 'Twelve! The net is full.'], ['Net', m => (m.count ? ten(10 - (m.d.p.junk || 0) * 2.6) - (m.count < 4 ? 5 : 0) : 0), 'Is this a boot? In a bakery?', 'Not one boot. I checked.'], ['Bounty', m => m.kinds.length * 2.5, 'The same thing over and over.', 'One of everything the sea has!'], ['Swell', m => m.frost * 10, 'I would like a wave of frosting, please.', 'It curls just like a real wave.']],
    ideal: h => { const n = Math.min(12, Math.round(4 + 8 * h.sk + Math.random())), d = H.cake(h, ['van'], { cat: 'cupcake', b: H.pick(['recoral', 'rekelp']), put: DOME.slice(0, n).map(([x, y], i) => ({ k: SEA[(i * (h.ok(0.3) ? 1 : 2)) % 4], x, y })) }); d.p.junk = Math.round((1 - h.sk) * 3 * Math.random()); return d; },
    twist: {
      start(P) { P.s = { f: [], n: 0, due: 0.4 }; }, keeps: ['junk'],
      frame(P, dt) { const s = P.s; if (P.dish.p.frost > 0.6) s.go = 1; if (!s.go) return; s.due -= dt; if (s.due <= 0) { const bad = s.n % 4 === 2; s.f.push({ k: bad ? H.pick(Object.keys(JUNK)) : SEA[(s.n * 3 + (s.n >> 2)) % 4], bad, lane: [0, 1, 0, 2, 1][s.n % 5], t0: P.t, v: 62 + Math.random() * 16, n: s.n++ }); s.due = 0.72; } s.f = s.f.filter(q => (P.t - q.t0) * q.v < 370); if (P.bench.tab === 't') P.bench.key = P.s.want || ''; },
      under(P, c, t) { if (!P.s.go) return; for (const [y, d] of [[topAt(P) + 22, 1], [P.G.cy + 34 * P.G.s, -1], [P.G.cy - 4, 1]]) for (let i = 0; i < 4; i++) { const x = (((i * 97 + t * d * 62) % 390) + 390) % 390; curve(c, x - 20, y + 17, x, y + 11, x + 20, y + 17, 'rgba(90,190,210,.38)', 3); } },
      over(P, c, t) { for (const q of P.s.f) { const [x, y] = flow(P, q); if (x < 6 || x > 384) continue; on(c, x, y, 1.62, () => (q.bad ? JUNK[q.k](c) : P.kit.topping(c, q.k, 0, 0, 1, q.n)), Math.sin(t * 2 + q.n) * 0.3); if (!q.bad) bub(c, x + 13, y - 15, 3, 0.9); } if (!P.s.go) sign(P, c, 'Frosting first'); },
      tap(P, x, y) { const s = P.s, q = s.f.map(q => [Math.hypot(x - flow(P, q)[0], y - flow(P, q)[1]), q]).sort((a, b) => a[0] - b[0])[0], p = P.dish.p; if (!q || q[0] > 31) { if (P.bench.tab !== 't') return false; P.kit.sfx('tap'); return true; } const v = q[1], [a, b] = flow(P, v); s.f.splice(s.f.indexOf(v), 1); if (v.bad) { up(P, 'junk'); P.nope(v.k === 'boot' ? 'A boot. Yuck!' : v.k === 'tin' ? 'Somebody ate this already' : 'A sock. Just one'); return true; } if (p.put.length >= 12) { P.nope('The cupcake is full'); return true; } P.save(); const e = DOME[p.put.length]; p.put.push({ k: v.k, x: e[0], y: e[1] }); P.burst(a, b, ['#fff', H.hexOf(v.k)], 10, 130); P.kit.sfx('plop'); return true; },
      locked(P, k, tab) { if (tab !== 't') return false; P.nope('It has to swim to you'); return true; },
      help(P, what, tab, k) { if (what === 'jar' && tab === 't') { P.s.want = k; P.bench.tab = 't'; P.bench.key = k; } },
      bot(P, q) { const f = P.s.f.find(v => v.k === q.k && flow(P, v)[0] > 78 && flow(P, v)[0] < 312); return f ? flow(P, f) : null; },
    },
  };
  // --- 3: shy clams that yawn
  const BED = [...ring(3, 10.5, -1.57), ...ring(7, 28.5, -1.3)], NEAR = (L, u, v) => L.map((q, i) => [Math.hypot(q[0] - u, q[1] - v), i]).sort((a, b) => a[0] - b[0])[0], TONE = ['#d9b6e8', '#f3b8cf', '#b5cdf0'];
  const clams = {
    id: 're_clams', name: 'The Yawning Clams', rule: 'Give all 10 clams the candy they dream of', how: 'When a clam yawns, look what is inside. Then give it just that', cat: 'cookie', base: 'recoral', secs: 85, pace: hurry(85), keep: false, shelf: { a: ['recoral'], b: ['repearl'], t: ['resea', 'cherry', 'star', 'retwig'] }, setup: () => { const L = ['resea', 'cherry', 'star', 'retwig', 'resea', 'cherry', 'star', 'retwig', ...H.some(['resea', 'cherry', 'star', 'retwig'], 2)].sort(() => Math.random() - 0.5); return { k: L }; }, meter: m => `${m.count} of 10`,
    marks: [['Fed', (m, x) => BED.filter(([a, b], i) => m.put.some(q => q.k === x.k[i] && Math.hypot(q.x - a, q.y - b) < 6)).length, 'Some of them went to bed hungry.', 'Ten full clams. They are humming.'], ['Memory', m => (m.count ? ten(10 - (m.d.p.spat || 0) * 1.5) : 0), 'You were guessing. The clams noticed.', 'You never forget a face. Or a clam.'], ['In a row', m => ten((m.d.p.run || 0) * 1.25), 'Right, wrong, right, wrong.', 'One right after another!'], ['Before bed', m => (m.count > 4 ? quick(m) : 0), 'They fell asleep waiting.', 'Done, and it is not even dark.']],
    ideal: (h, x) => { const d = H.plain('recoral'); BED.forEach(([a, b], i) => { if (h.ok(0.18)) d.p.put.push({ k: x.k[i], x: a, y: b }); }); d.p.spat = Math.round((1 - h.sk) * 6); d.p.run = Math.round(2 + 8 * h.sk); return d; },
    twist: {
      start(P) { P.s = { open: BED.map(() => 0), i: 0, due: 0.6, now: [], run: 0 }; }, keeps: ['spat', 'run'],
      frame(P, dt) { const s = P.s, p = P.dish.p, fed = BED.map(([a, b], i) => p.put.some(q => Math.hypot(q.x - a, q.y - b) < 6)); s.due -= dt; if (s.due <= 0) { s.due = 0.85; for (let n = 0; n < 12; n++) { s.i = (s.i + 3) % 10; if (!fed[s.i]) break; } s.now = s.now.filter(q => q[1] > 0); if (!fed[s.i]) s.now.push([s.i, 1.45]); } for (const q of s.now) q[1] -= dt; s.open = s.open.map((v, i) => { const to = fed[i] || s.now.some(q => q[0] === i && q[1] > 0) ? 1 : 0; return v + (to - v) * Math.min(1, dt * 9); }); },
      plate(P, c, t) { BED.forEach(([a, b], i) => { on(c, a, b, 1.08, () => { const o = P.s.open[i]; clam(c, o, TONE[i % 3]); if (o > 0.3 && !P.dish.p.put.some(q => Math.hypot(q.x - a, q.y - b) < 6)) { c.globalAlpha = o; P.kit.topping(c, P.x.k[i], 0, -2.4, 0.56, i); c.globalAlpha = 1; } }); }); },
      aim(P, u, v) { const [d, i] = NEAR(BED, u, v); return d < 10 ? [...BED[i]] : [u, v]; },
      put(P, q) { const [d, i] = NEAR(BED, q.x, q.y), s = P.s, twice = P.dish.p.put.filter(v => v !== q && Math.hypot(v.x - q.x, v.y - q.y) < 6).length; if (d < 6 && !twice && q.k === P.x.k[i]) { s.run++; P.dish.p.run = Math.max(P.dish.p.run || 0, s.run); P.kit.sfx('perfect', s.run); P.word(H.pick(['Yum!', 'Mmm!', 'Just that!']), P.G.cx, P.G.top + 30, '#e0405b', 20); return; } off(P, q); if (d < 6 && twice) return P.nope('That one is full'); if (d >= 6) return P.nope('Tap a clam'); s.run = 0; up(P, 'spat'); s.now.push([i, 0.7]); P.burst(...P.at(...BED[i]), ['#fff', H.hexOf(q.k)], 9, 170); P.nope('Ptoo! Not that one'); },
    },
  };
  // --- 4: the captain dictates the way
  const GRID = 15, at5 = ([a, b]) => [a * GRID, b * GRID], steps = ([a, b], [u, v]) => [u - a ? `${Math.abs(u - a)} ${u > a ? 'right' : 'left'}` : '', v - b ? `${Math.abs(v - b)} ${v > b ? 'down' : 'up'}` : ''].filter(Boolean).join(', ');
  const SQ = [-2, -1, 0, 1, 2].flatMap(a => [-2, -1, 0, 1, 2].map(b => [a, b])).filter(q => Math.abs(q[0] * q[1]) < 4);
  const chartOf = {
    id: 're_steps', name: "The Captain's Directions", rule: 'Follow the directions to 8 sunken coins', how: 'Every coin tells you how many steps it is to the next one', cat: 'cookie', base: 'almond', secs: 75, pace: hurry(75), keep: false, shelf: { a: ['almond'], b: ['van'], t: ['coinc'] }, setup: () => { const L = [[0, 0]]; while (L.length < 9) { const o = L.at(-1), F = SQ.filter(q => !L.some(v => v[0] === q[0] && v[1] === q[1]) && Math.abs(q[0] - o[0]) + Math.abs(q[1] - o[1]) < 5 && (L.length < 3 || (q[0] !== o[0] && q[1] !== o[1]))); if (!F.length) { L.length = 1; continue; } L.push(H.pick(F)); } return { way: L }; }, meter: m => `${m.count} of 8`,
    marks: [['Coins', (m, x) => ten(x.way.slice(1).filter(q => m.put.some(v => Math.hypot(v.x - q[0] * GRID, v.y - q[1] * GRID) < 4)).length * 1.25), 'Most of it is still down there.', 'Every last coin! Aye!'], ['Bearings', m => (m.count ? ten(10 - (m.d.p.sand || 0) * 1.7) : 0), 'Left is the other left, sailor.', 'Straight as a compass needle.'], ['Sea legs', m => ten((m.d.p.run || 0) * 1.25), 'You stopped to think a lot.', 'You never once lost the way.'], ['Sunset', m => (m.count > 3 ? quick(m) : 0), 'It got dark while I waited.', 'Home in time for supper.']],
    ideal: (h, x) => { const d = H.plain('almond'), n = h.ok(0.25) ? 8 : Math.round(3 + 4 * h.sk); d.p.put = x.way.slice(1, n + 1).map(q => ({ k: 'coinc', x: q[0] * GRID, y: q[1] * GRID })); d.p.sand = Math.round((1 - h.sk) * 5); d.p.run = Math.round(1 + 7 * h.sk); return d; },
    twist: {
      start(P) { P.s = { run: 0 }; }, keeps: ['sand', 'run'], undo: 'The captain never turns back',
      frame(P) { hold(P, 'coinc'); },
      plate(P, c, t) { const n = P.dish.p.put.length, now = at5(P.x.way[Math.min(n, 8)]); ell(c, 0, 0, 39, 39, 'rgba(255,240,205,.55)'); for (const a of SQ) { const [u, v] = at5(a); ell(c, u, v, 2.1, 2.1, 'rgba(120,70,40,.55)'); } for (const a of [-2, -1, 0, 1, 2]) { line(c, [at5([a, Math.abs(a) > 1 ? -1 : -2]), at5([a, Math.abs(a) > 1 ? 1 : 2])], 'rgba(120,70,40,.16)', 0.8); line(c, [at5([Math.abs(a) > 1 ? -1 : -2, a]), at5([Math.abs(a) > 1 ? 1 : 2, a])], 'rgba(120,70,40,.16)', 0.8); } for (let i = 1; i <= n; i++) { c.setLineDash([3, 3]); line(c, [at5(P.x.way[i - 1]), at5(P.x.way[i])], 'rgba(217,60,80,.7)', 1.5); c.setLineDash([]); } on(c, 0, 0, 0.42, () => { line(c, [[0, -13], [0, 12]], '#2c6f86', 4); line(c, [[-7, -6], [7, -6]], '#2c6f86', 4); c.beginPath(); c.arc(0, 1, 12, 0.3, Math.PI - 0.3); c.strokeStyle = '#2c6f86'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.arc(0, -16, 4, 0, TAU); c.lineWidth = 3; c.stroke(); }); if (n < 8 && !P.over) { c.beginPath(); c.arc(now[0], now[1], 7.6 + Math.sin(t * 5) * 0.9, 0, TAU); c.strokeStyle = '#e0405b'; c.lineWidth = 1.8; c.stroke(); } },
      over(P, c) { const n = P.dish.p.put.length; sign(P, c, n < 8 ? `${n ? 'From the last coin' : 'From the anchor'}: ${steps(P.x.way[n], P.x.way[n + 1])}` : 'All aboard! Press Done', '#8a5a34'); },
      aim(P, u, v) { return at5(SQ[NEAR(SQ, u / GRID, v / GRID)[1]]); },
      put(P, q) { const n = P.dish.p.put.length, w = P.x.way[n], s = P.s; if (n > 8) return off(P, q); if (Math.hypot(q.x - w[0] * GRID, q.y - w[1] * GRID) < 2) { s.run++; P.dish.p.run = Math.max(P.dish.p.run || 0, s.run); P.kit.sfx('coin'); P.burst(...P.at(q.x, q.y), ['#ffd23e', '#fff2b0'], 12, 160); return; } off(P, q); s.run = 0; up(P, 'sand'); P.burst(...P.at(q.x, q.y), ['#e8d09a', '#d6b878'], 10, 120); P.nope('Only sand here'); },
    },
  };
  // --- 5: on the back of a turtle
  const HEAVY = { reclam: 3, resea: 2, retwig: 1, rebub: -1 }, pull = put => put.reduce((s, q) => s + q.x * (HEAVY[q.k] || 1), 0);
  const back = {
    id: 're_turtle', name: 'Steady, Granny!', rule: 'Load 14 candies and keep the pie level', how: 'Clams are heavy, bubbles pull up. Balance left and right', cat: 'pie', secs: 90, shelf: { a: ['recoral', 'rekelp', 'redeep', 'repearl'], b: ['van'], t: SEA }, meter: m => `${m.count} of 14`,
    marks: [['Level', m => (m.count > 3 ? ten(10.6 - Math.abs(pull(m.put)) * 0.075) : m.count * 0.6), 'My poor shell is all crooked.', 'I hardly knew it was there.'], ['Load', m => ten(m.count * 0.72), 'I could have carried more, you know.', 'A proper load for a proper pie.'], ['Pantry', m => ten(m.kinds.length * 1.5 + (m.d.fill > 0.62 && m.d.fill < 1.03 ? 4 : m.d.fill ? 1.5 : 0)), 'Is there anything in this pie?', 'A bit of everything, filled to the line.'], ['Manners', m => (m.count > 3 ? ten(10 - (m.d.p.slid || 0) * 2.5) : m.count), 'It rained candy the whole way home.', 'Not one crumb fell off.']],
    ideal: h => { const d = H.newDish('pie'), k = H.pick(['recoral', 'redeep']), P = [['reclam', 26, -6], ['reclam', -26, -6], ['resea', 14, 14], ['resea', -14, 14], ['retwig', 27, 11], ['retwig', -27, 11], ['rebub', 12, -21], ['rebub', -12, -21], ['reclam', 9, -4], ['reclam', -9, -4], ['resea', 0, 27], ['retwig', 0, -12], ['rebub', 24, -20], ['rebub', -24, -20]]; d.p.baked = 1; H.addPart(d, k, 0.86); d.fill = 0.86 + h.jit(0.35); d.p.fill = clamp(d.fill); for (const [t, x, y] of P) if (h.ok(0.2)) d.p.put.push({ k: h.ok(0.25) ? t : 'resea', x: x + h.jit(10), y: y + h.jit(6) }); d.p.slid = h.ok(0.4) ? 0 : 1; return d; },
    twist: {
      // her shell is warm: a pie that is full bakes on the way
      fresh(P, d) { d.p.baked = 0; }, start(P) { P.s = { a: 0, long: 0 }; }, keeps: ['slid'],
      frame(P, dt, t) {
        const s = P.s, p = P.dish.p, d = P.dish, T = pull(p.put); if (!p.baked && d.fill > 0.55 && !P.bench.hold) { p.baked = 1; P.kit.sfx('ding'); P.word('Baked on a warm shell!', P.G.cx, P.G.cy - 40, '#4f8f5a', 18); } s.a += (clamp(T / 520, -0.34, 0.34) + Math.sin(t * 1.1) * 0.012 - s.a) * Math.min(1, dt * 4);
        s.long = Math.abs(T) > 118 ? s.long + dt : 0; if (s.long > 1.7) { s.long = 0.6; const L = [...p.put].sort((a, b) => Math.sign(T) * (b.x * HEAVY[b.k] - a.x * HEAVY[a.k])), q = L[0]; if (q) { const [x, y] = P.at(q.x, q.y); off(P, q); up(P, 'slid'); P.burst(x, y, H.hexOf(q.k), 10, 140); P.nope('Whoops! It slid off'); } }
      },
      under(P, c, t) {
        const G = P.G, s = G.s, k = '#8fbf72', d = dark(k, 0.16), y = G.cy + 47 * s, nod = Math.sin(t * 1.1) * 2; for (const m of [-1, 1]) for (const q of [34, 14]) { rr(c, G.cx + m * q * s - 8 * s, y + 2 * s, 16 * s, 15 * s, 6 * s, m < 0 ? k : d); } ell(c, G.cx + 60 * s, y + 6 * s, 9 * s, 4 * s, d, 0.3); on(c, G.cx - 62 * s, y - 5 * s + nod, s, () => { ell(c, 9, 5, 14, 7, d, 0.25); ell(c, 0, 0, 13, 11.6, d); ell(c, 0, -0.6, 12.4, 11, k); ell(c, -3.4, -1.4, 1.7, 2.1, NIGHT); ell(c, -2.9, -2.1, 0.7, 0.8, '#fff'); c.beginPath(); c.arc(-3.4, -1.2, 4, 0, TAU); c.strokeStyle = '#e8b64a'; c.lineWidth = 1.3; c.stroke(); const bad = Math.abs(P.s.a) > 0.2; curve(c, -9, 5, -5, bad ? 3 : 7.6, -1, 5, '#7c2233', 1.4); ell(c, 2, 3, 2.6, 1.6, 'rgba(255,96,130,.4)'); ell(c, 5, -10, 5, 4, '#3f8a68'); });
        c.beginPath(); c.ellipse(G.cx, y + 8 * s, 58 * s, 24 * s, 0, Math.PI, 0); c.closePath(); c.fillStyle = '#a8794f'; c.fill(); for (const [a, b] of [[-32, 0], [-11, -5], [11, -5], [32, 0]]) ell(c, G.cx + a * s, y + (b + 2) * s, 9 * s, 5 * s, '#c49a6c');
      },
      warp(P, c) { const G = P.G, y = G.cy + 46 * G.s; c.translate(G.cx, y); c.rotate(P.s.a); c.translate(-G.cx, -y); },
      to(P, x, y) { const G = P.G, a = -P.s.a, o = G.cy + 46 * G.s, u = x - G.cx, v = y - o; return [G.cx + u * Math.cos(a) - v * Math.sin(a), o + u * Math.sin(a) + v * Math.cos(a)]; },
      over(P, c) { const a = P.s.a, x = 194, y = topAt(P) + 14; rr(c, x - 62, y - 9, 124, 18, 9, '#fffdf8'); rr(c, x - 15, y - 9, 30, 18, 4, '#c9ecc0'); line(c, [[x - 15, y - 9], [x - 15, y + 9]], '#4faa48', 1.6); line(c, [[x + 15, y - 9], [x + 15, y + 9]], '#4faa48', 1.6); const u = x + clamp(a / 0.34, -1, 1) * 50; ell(c, u, y, 7.4, 7.4, Math.abs(a) > 0.2 ? '#e0405b' : '#4faa84'); ell(c, u - 2, y - 2.4, 2.4, 1.8, 'rgba(255,255,255,.8)'); },
      bot(P, q) { const G = P.G, [x, y] = P.at(q.x, q.y), a = P.s.a, o = G.cy + 46 * G.s, u = x - G.cx, v = y - o; return [G.cx + u * Math.cos(a) - v * Math.sin(a), o + u * Math.sin(a) + v * Math.cos(a)]; },
    },
  };
  // --- 6: the whale sings, and the jars are the instrument
  const NOTES = ['redeep', 'rekelp', 'recoral', 'repearl'], VERSE = [3, 6, 10], verse = n => VERSE.findIndex(v => n < v);
  const heard = (P, k) => { const s = P.s, L = P.dish.p.lay, n = L.length; if (k === P.x.song[n - 1]) { P.kit.sfx('star', NOTES.indexOf(k)); s.glow = 1; if (VERSE.includes(n)) { if (n < 10) s.wait = 0.9; else { P.kit.sfx('cheer'); P.word('What a duet!', P.G.cx, P.G.top + 10, '#e0405b', 26); P.bench.later = [0.7, 'b', P.dish]; } } return; } L.pop(); up(P, 'sour'); s.wait = 0.8; P.nope('That note was not in it'); };
  const song = {
    id: 're_song', name: 'Duet with a Whale', rule: 'Sing it back, one scoop for every note', how: 'Listen to the whale. Then tap the jars in the same order', cat: 'sundae', secs: 100, keep: false, shelf: { a: NOTES, b: ['repearl', 'redeep', 'fudge', 'cherry'], t: ['rebub', 'star', 'retwig', 'cherry'] }, setup: () => { const L = []; while (L.length < 10) { const k = H.pick(NOTES); if (k !== L.at(-1) || Math.random() < 0.15) L.push(k); } return { song: L }; }, meter: m => `${m.n} of 10`,
    marks: [['Song', (m, x) => m.cakes.filter((k, i) => k === x.song[i]).length, 'The song just stopped in the middle.', 'All ten notes. I got goosebumps.'], ['Ear', m => (m.n ? ten(10 - (m.d.p.sour || 0) * 1.5) - (m.n < 3 ? 6 : 0) : 0), 'I believe the whale winced.', 'Perfect pitch, and it is delicious.'], ['Sauce', m => m.frost * 10, 'A song needs a warm voice. And sauce.', 'Smooth as a low note.'], ['Applause', m => ten(m.count * 1.7), 'A quiet ending. Too quiet.', 'Now that is a finale!']],
    ideal: (h, x) => { const n = h.ok(0.3) ? 10 : Math.round(3 + 6 * h.sk), d = H.cake(h, x.song.slice(0, n), { cat: 'sundae', b: 'repearl', put: [['star', -12], ['star', 12], ['rebub', 0], ['rebub', -7], ['cherry', 6], ['cherry', 0]].map(([k, q], i) => (h.ok(0.3) ? { k, x: q, y: H.topY('sundae', n) + 8 + (i % 3) * 7 } : null)) }); d.p.lay.forEach(q => { q.x = 0; }); d.p.sour = Math.round((1 - h.sk) * 5); return d; },
    twist: {
      silent: true, keeps: ['sour'], start(P) { P.s = { wait: 0.8, i: -1, sing: 0, glow: 0, again: 0 }; },
      frame(P, dt) { const s = P.s, n = P.dish.p.lay.length, v = verse(n); s.glow = Math.max(0, s.glow - dt * 2); if (n !== s.n) { if (n < (s.n || 0) && n < 10 && !s.wait) s.wait = 0.6; s.n = n; } if (v < 0) return; if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0) { s.wait = 0; s.i = v ? VERSE[v - 1] : 0; s.sing = 0.001; P.kit.sfx('star', NOTES.indexOf(P.x.song[s.i])); } return; } if (s.sing) { s.sing += dt; if (s.sing > 0.72) { s.i++; if (s.i >= VERSE[v]) { s.sing = 0; s.i = -1; } else { s.sing = 0.001; P.kit.sfx('star', NOTES.indexOf(P.x.song[s.i])); } } } if (P.bench.tab === 'a' && P.bench.key && !s.want) P.bench.key = ''; },
      under(P, c, t) { const s = P.s, x = 92, y = lowAt(P) - 26, n = P.dish.p.lay.length, v = verse(n), on1 = s.sing > 0; on(c, x + 10, y, 1.24, () => { const k = '#6f9ad0'; whale(c, k, t); if (on1) { ell(c, -26, 7, 4.6, 5.6, '#7c2233'); ell(c, -25, 9, 2.6, 2, '#ff8a9a'); } }); if (v >= 0) { const a = v ? VERSE[v - 1] : 0; for (let i = a; i < VERSE[v]; i++) { const q = i - a, X = 82 + Math.sin(q * 1.5) * 7, Y = y - 46 - q * 37, seen = on1 && i <= s.i, now = on1 && i === s.i, r = now ? 17 + Math.sin(s.sing / 0.72 * Math.PI) * 4 : 14, done = i < n; ell(c, X, Y, r, r, seen || done ? H.hexOf(P.x.song[i]) : 'rgba(255,255,255,.6)'); bub(c, X, Y, r, 1); if (seen || done) text(c, '♪', X, Y + 1, r * 1.2, '#fff', { stroke: 'rgba(60,20,50,.35)', sw: 2 }); else text(c, String(q + 1), X, Y + 1, 14, '#5b7fae', { weight: 900 }); } } },
      over(P, c) { const s = P.s, n = P.dish.p.lay.length; if (n < 10) sign(P, c, s.sing || s.wait ? 'Listen...' : 'Your turn! Tap the jars', s.sing || s.wait ? '#3f6fb5' : '#e0405b'); if (n < 10 && !s.sing && !s.wait) { rr(c, 62, lowAt(P) - 4, 76, 20, 10, '#3f6fb5'); text(c, 'Sing it again', 100, lowAt(P) + 7, 11, '#fff', { weight: 900, max: 68 }); } },
      tap(P, x, y) { const s = P.s; if (P.dish.p.lay.length < 10 && !s.sing && !s.wait && x < 150 && y > lowAt(P) - 62) { s.wait = 0.2; P.kit.sfx('tap'); return true; } return false; },
      locked(P, k, tab) { if (tab !== 'a') return false; const s = P.s, L = P.dish.p.lay; if (L.length >= 10) { P.nope('The song is over'); return true; } if (s.sing || s.wait) { P.nope('Shh, listen first'); return true; } P.save(); L.push({ k, x: 0 }); P.squish = 1; P.burst(P.bench.sx, P.L.shelf + 20, H.hexOf(k), 6, 110); heard(P, k); return true; },
      laid(P, q) { heard(P, q.k); },
      help(P, what, tab, k) { const s = P.s; if (what !== 'jar' || tab !== 'a') { s.want = 0; return; } if (s.sing || s.wait) return false; s.want = 1; P.bench.tab = 'a'; P.bench.key = k; },
    },
  };
  // --- 7: nothing stays where you let go of it
  const RISE = { rebub: 42, resea: 31, reclam: 26, retwig: 36 }, floorY = i => 38 - (i + 0.5) * H.LAYER, pin = P => { const s = P.s; if (!s.up) return; s.up = null; P.kit.sfx('thud'); P.squish = 0.6; };
  const lift = {
    id: 're_float', name: 'Everything Floats', rule: 'Pin 3 candies on each of 4 floors', how: 'Candy floats up the frosted cake. Tap again and it sticks', cat: 'layer', secs: 110, shelf: { a: [...own, 'van', 'choc'], b: ['repearl', 'recoral', 'rekelp', 'redeep'], t: SEA }, meter: m => `${m.count} of 12`,
    marks: [['Floors', m => (m.n ? ten((m.lay.slice(0, 4).filter((_, i) => m.put.filter(q => Math.abs(q.y - floorY(i)) < 7.5).length >= 3).length * 2.5)) : 0), 'Half of the floors are empty.', 'Every floor is taken!'], ['In line', m => (m.count < 4 ? m.count * 0.7 : ten(11 - m.put.reduce((s, q) => s + Math.min(...[0, 1, 2, 3].map(i => Math.abs(q.y - floorY(i)))), 0) / m.count * 1.9)), 'They bob about like corks.', 'Neat rows, under water! How?'], ['Escapes', m => (m.count > 3 ? ten(10 - (m.d.p.gone || 0) * 2) : m.count), 'I saw your candy pass my window.', 'Nothing got away from you.'], ['Under it all', m => ten(m.frost * 6 + (m.n === 4 ? 4 : m.n)), 'The cake itself needs some love.', 'And such a handsome cake below.']],
    ideal: h => { const n = 4, d = H.cake(h, H.cycle(['recoral', 'repearl'], n), { f: 'repearl', b: H.pick(['repearl', 'rekelp']), wob: 9, put: Array.from({ length: 12 }, (_, i) => (h.ok(0.22) ? { k: SEA[i >> 2 === 0 ? 0 : i >> 2 === 1 ? 2 : 3], x: -28 + (i % 3) * 28 + h.jit(6), y: floorY(Math.floor(i / 3)) + h.jit(9) } : null)) }); d.p.gone = Math.round((1 - h.sk) * 3); return d; },
    twist: {
      start(P) { P.s = { up: null }; }, keeps: ['gone'],
      frame(P, dt) { const s = P.s, p = P.dish.p, q = s.up; if (!q) return; if (!p.put.includes(q)) { s.up = null; return; } q.y -= RISE[q.k] * dt; if (q.y < 38 - p.lay.length * H.LAYER - 5) { off(P, q); s.up = null; up(P, 'gone'); P.kit.sfx('swish'); P.word('There it goes!', ...P.at(q.x, q.y - 8), '#1f7686', 20); } },
      under(P, c, t) { for (let i = 0; i < 9; i++) { const q = (t * 0.14 + rnd(i * 5)) % 1; bub(c, 74 + rnd(i * 3) * 240, lerp(lowAt(P) + 6, topAt(P), q), 2.5 + rnd(i) * 3.4, 0.9 * Math.sin(q * Math.PI)); } },
      over(P, c, t) { const p = P.dish.p, n = Math.min(4, p.lay.length); if (P.bench.tab !== 't' || n < 1) return; c.setLineDash([4, 6]); for (let i = 0; i < n; i++) line(c, [P.at(-47, floorY(i)), P.at(47, floorY(i))], 'rgba(67,18,31,.3)', 1.6); c.setLineDash([]); const q = P.s.up; if (q) { const [x, y] = P.at(q.x, q.y); for (let i = 1; i < 4; i++) bub(c, x + Math.sin(t * 6 + i * 2) * 5, y + 12 + i * 9, 3.4 - i * 0.6); c.beginPath(); c.arc(x, y, 18 + Math.sin(t * 8) * 1.5, 0, TAU); c.strokeStyle = '#e0405b'; c.lineWidth = 2.6; c.stroke(); sign(P, c, 'Tap to stick it!', '#e0405b'); } else if (!p.put.length) sign(P, c, 'Let one go at the bottom'); },
      tap(P) { if (!P.s.up) return false; P.save(); pin(P); return true; }, aim: (P, u) => [clamp(u, -42, 42), 37], put(P, q) { P.s.up = q; },
      bot(P, q) { const s = P.s; if (s.up) { if (s.up.y <= s.goal + 0.7) { P.down(P.G.cx, P.G.cy); P.up(); } return null; } s.goal = q.y; return P.at(q.x, 30); },
      help(P) { const s = P.s; if (!s.up) return; if (s.up.y <= s.goal + 0.7) { P.down(P.G.cx, P.G.cy); P.up(); } return false; },
    },
  };
  // --- 8: hide and seek, with one lamp
  const lampAt = P => P.s.f, SEEK = 9.5;
  const seek = {
    id: 're_lantern', name: 'Hide and Seek', rule: 'Find 9 sleepy shrimps, give each a bubble', how: 'Tap, and the lantern fish swims there. Boots do not want any', cat: 'cookie', base: 'redeep', secs: 80, pace: hurry(80), keep: false, shelf: { a: ['redeep'], b: ['repearl'], t: ['rebub'] }, setup: () => { let L = []; while (L.length < 13) L = H.scatter(13, 16.5, 4, 35); return { who: L.map(({ x, y }, i) => [x, y, i < 9 ? 0 : 1]) }; }, meter: m => `${m.count} of 9`,
    marks: [['Found', (m, x) => ten(x.who.filter(q => !q[2] && m.put.some(v => Math.hypot(v.x - q[0], v.y - q[1]) < 5)).length * 1.12), 'I can still hear somebody giggle.', 'Nobody hides from you!'], ['Boots', m => (m.count ? ten(10 - (m.d.p.boot || 0) * 3.4) : 0), 'You tucked in a boot. Twice?', 'You can tell a shrimp from a shoe.'], ['Quiet', m => (m.count ? ten(10 - (m.d.p.miss || 0) * 1.4) : 0), 'So much poking about in the dark.', 'Not a sound. They slept right through.'], ['Lamp oil', m => (m.count > 4 ? quick(m) : 0), 'The poor fish is all burned out.', 'Plenty of light left over.']],
    ideal: (h, x) => { const d = H.plain('redeep'); x.who.forEach(([a, b, o]) => { if (!o && h.ok(0.22)) d.p.put.push({ k: 'rebub', x: a, y: b }); }); d.p.boot = h.ok(0.4) ? 0 : 1; d.p.miss = Math.round((1 - h.sk) * 4); return d; },
    twist: {
      start(P) { const [x, y] = [P.G.cx - 60, P.G.cy + 20]; P.s = { f: [x, y], to: [x, y], d: 1 }; }, keeps: ['boot', 'miss'],
      frame(P, dt) { hold(P, 'rebub'); const s = P.s, dx = s.to[0] - s.f[0], dy = s.to[1] - s.f[1], r = Math.hypot(dx, dy), v = Math.min(r, dt * (120 + r * 2.4)); if (r > 0.5) { s.f = [s.f[0] + dx / r * v, s.f[1] + dy / r * v]; if (Math.abs(dx) > 6) s.d = Math.sign(dx); } },
      plate(P, c, t) { P.x.who.forEach(([a, b, o], i) => on(c, a, b, o ? 0.5 : 0.62, () => { if (o) return JUNK.boot(c); const br = Math.sin(t * 1.4 + i) * 0.4; c.beginPath(); c.arc(0, 0, 7, 2.5, 6.6); c.strokeStyle = '#e0705c'; c.lineWidth = 8; c.lineCap = 'round'; c.stroke(); c.strokeStyle = '#ff9f86'; c.lineWidth = 6; c.stroke(); for (const q of [3.3, 4, 4.7]) line(c, [[Math.cos(q) * 4.4, Math.sin(q) * 4.4], [Math.cos(q) * 9.8, Math.sin(q) * 9.8]], '#e0705c', 1.1); poly(c, [[-5, 3], [-11, 9], [-4, 9]], '#e0705c'); ell(c, 8, 1, 5, 4.6 + br, '#ff9f86'); curve(c, 6.4, 0.6, 8.2, 2.2, 10, 0.6, NIGHT, 1.2); curve(c, 9, -3, 15, -8, 17, -3, '#e0705c', 1); }, i * 0.7)); },
      over(P, c, t) {
        const [x, y] = lampAt(P), R = 54, y0 = P.L.bench + 58, y1 = P.L.shelf - 32; c.save(); c.beginPath(); c.rect(0, y0, 390, y1 - y0); c.clip(); const g = c.createRadialGradient(x, y, R * 0.55, x, y, R * 1.15); g.addColorStop(0, 'rgba(20,24,66,0)'); g.addColorStop(1, 'rgba(20,24,66,.95)'); c.fillStyle = g; c.fillRect(0, y0, 390, y1 - y0); ell(c, x, y, R * 0.8, R * 0.8, 'rgba(255,236,150,.13)');
        for (let i = 0; i < 16; i++) ell(c, rnd(i * 3) * 390, lerp(y0, y1, rnd(i * 7)), 1.2, 1.2, `rgba(143,242,228,${0.3 + 0.3 * Math.sin(t * 2 + i)})`); on(c, x - P.s.d * 26, y - 32 + Math.sin(t * 2) * 2, P.s.d * 0.95, () => { fish(c, '#8a7fe0', t, 0); curve(c, 4, -7, 14, -20, 21, -8, '#6b60c4', 1.8); ell(c, 21, -6, 8, 8, 'rgba(255,240,160,.35)'); ell(c, 21, -6, 4.2, 4.2, '#fff3b4'); }); c.restore();
      },
      tap(P, x, y) { const s = P.s, r = Math.hypot(x - s.f[0], y - s.f[1]); s.to = [clamp(x, 72, 318), clamp(y, topAt(P) + 6, lowAt(P))]; if (r > 46) { P.kit.sfx('tap'); return true; } return false; },
      aim(P, u, v) { const [d, i] = NEAR(P.x.who, u, v); return d < SEEK ? P.x.who[i].slice(0, 2) : [u, v]; },
      put(P, q) { const [d, i] = NEAR(P.x.who, q.x, q.y), w = P.x.who[i], twice = P.dish.p.put.filter(v => v !== q && Math.hypot(v.x - q.x, v.y - q.y) < 5).length; if (d < 5 && !w[2] && !twice) { P.kit.sfx('perfect', P.dish.p.put.length); P.word(H.pick(['Found you!', 'Peekaboo!', 'Sleep well!']), P.G.cx, P.G.top + 30, '#ffd23e', 20); return; } off(P, q); if (twice) return P.nope('Already asleep'); if (d < 5) { up(P, 'boot'); return P.nope('That is a boot'); } up(P, 'miss'); P.nope('Nobody here'); },
      bot(P, q) { const a = P.at(q.x, q.y), s = P.s; if (Math.hypot(s.f[0] - a[0], s.f[1] - a[1]) < 20) return a; s.to = a; return null; },
    },
  };
  // --- 9: the sea comes and goes
  const LOW = 13, HIGH = 10, sea = P => { const u = P.t % (LOW + HIGH), high = u >= LOW; return { high, left: high ? LOW + HIGH - u : LOW - u }; };
  const tide = {
    id: 're_tide', name: 'In Comes the Tide', rule: 'Stack at low tide, decorate at high tide', how: 'Four layers, filled and frosted, and 12 candies that only stick under water', gist: 'Four layers, filled and frosted. 12 candies under water', cat: 'layer', secs: 120, shelf: { a: [...own, 'van', 'caramel', 'choc'], b: ['repearl', 'cream', 'rekelp', 'recoral'], t: [...SEA, 'star', 'cherry'] }, meter: m => `${m.n} up, ${m.count} on`,
    marks: [['Low tide', m => ten(near(m.n, 4, 2.4) - Math.max(0, m.lean - 6) * 0.2), 'You let the dry hours go by.', 'Four floors before your feet got wet!'], ['High tide', m => (m.n ? ten(m.count * 0.84) : 0), 'The water came, and nothing happened.', 'It bloomed while the water was high.'], ['Watertight', m => (m.n > 1 ? m.fill * 5 : 0) + m.frost * 5, 'It leaks. Filling and frosting keep the water out.', 'Not one drop got in.'], ['Garden', m => (m.count > 3 ? ten(m.kinds.length * 2 + Math.min(4, m.wide * 0.08)) : m.count), 'A rather plain bit of sea floor.', 'I could go for a swim in there.']],
    ideal: h => { const n = h.ok(0.3) ? 4 : 3; return H.cake(h, H.cycle(['redeep', 'recoral'], n), { f: 'repearl', b: 'repearl', wob: 12, put: Array.from({ length: 12 }, (_, i) => (h.ok(0.22) ? { k: SEA[h.ok(0.25) ? i >> 2 === 0 ? 0 : i >> 2 === 1 ? 2 : 3 : 0], x: -33 + (i % 6) * 13 + h.jit(9), y: H.over(n) + (i > 5 ? 24 : 1) + (i % 2) * 3 } : null)) }); },
    twist: {
      start(P) { P.s = { y: 0, was: false }; },
      frame(P, dt) { const s = P.s, q = sea(P); s.y += ((q.high ? 1 : 0) - s.y) * Math.min(1, dt * 2.6); if (q.high !== s.was) { s.was = q.high; P.kit.sfx('spray'); P.word(q.high ? 'High tide!' : 'Low tide!', P.G.cx, P.G.cy, '#1f7686', 32); if (P.bench.hold) P.bench.up(true); } },
      over(P, c, t) {
        const s = P.s, y1 = P.L.shelf - 32, y = lerp(y1 - 4, topAt(P) + 15, s.y), q = sea(P); c.save(); c.beginPath(); c.rect(0, P.L.bench + 58, 390, y1 - P.L.bench - 58); c.clip(); for (const [o, k, v] of [[4, 'rgba(47,155,200,.1)', 1.3], [0, 'rgba(110,210,230,.17)', 2]]) { c.beginPath(); c.moveTo(0, y1); for (let x = 0; x <= 390; x += 10) c.lineTo(x, y - o + Math.sin(x * 0.045 + t * v) * 3.4); c.lineTo(390, y1); c.closePath(); c.fillStyle = k; c.fill(); } c.beginPath(); for (let x = 0; x <= 390; x += 10) c.lineTo(x, y + Math.sin(x * 0.045 + t * 2) * 3.4); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.stroke(); if (s.y > 0.5) { on(c, 390 - (t * 34) % 470 + 40, P.G.cy + 34 * P.G.s, -1.3, () => fish(c, '#ff9a6a', t, 1)); for (let i = 0; i < 7; i++) { const v = (t * 0.2 + rnd(i * 3)) % 1; bub(c, 70 + rnd(i * 5) * 250, lerp(y1, y, v), 2 + rnd(i) * 3, 1 - v); } } c.restore();
        sign(P, c, q.high ? `Decorate! Low tide in ${Math.ceil(q.left)}` : `Build! High tide in ${Math.ceil(q.left)}`, q.high ? '#2f9bc8' : '#c08a4a');
      },
      tap(P) { const q = sea(P), top = P.bench.tab === 't'; if (top === q.high || !P.bench.key) return false; P.nope(top ? 'It will not stick when dry' : 'Too wet to build now'); return true; },
      help(P, what, tab) { if (what !== 'jar') return; const q = sea(P); if ((tab === 't') !== q.high || q.left < (tab === 't' ? 1 : 4.6)) return false; },
    },
  };
  // --- 10: the great finale. Stack in the swell, dress five floors, and catch the crown jewels
  const JX = [-30, -15, 0, 15, 30], gem = (P, b) => [(b.u ? 304 : 86) + Math.sin(P.t * 1.6 + b.t0) * 9, lerp(lowAt(P) - 4, topAt(P) + 20, (P.t - b.t0) / 5.2)];
  const palace = {
    id: 're_palace', name: 'The Coral Palace', rule: 'Five floors, 3 candies each, and 5 crown jewels', how: 'Build in the swell, fill it and frost it. Then pop the jewels out of their bubbles', gist: 'Fill it and frost it, then pop the jewels out of bubbles', cat: 'layer', secs: 150, shelf: { a: [...own, 'van', 'straw', 'lemon', 'blue'], b: ['repearl', 'recoral', 'redeep', 'rekelp', 'cream', 'straw'], t: ['reclam', 'rebub', 'resea', 'retwig', 'star', 'cherry', 'heart'] }, fits: { a: own, t: SEA }, meter: m => `${m.n} of 5`,
    marks: [['Palace', m => ten(near(m.n, 5, 2.2) - Math.max(0, m.lean - 8) * 0.16), 'A palace? This is a garden shed.', 'Five floors, and the sea could not move it!'], ['Court', m => (m.n ? ten(H.floors({ ...m, put: m.put.filter(q => q.k !== 'reclam') }) * 2) : 0), 'There is nobody home upstairs.', 'Somebody waves from every floor!'], ['Crown', m => (m.n > 2 ? Math.min(5, m.put.filter(q => q.k === 'reclam').length) * 2 : 0), 'A palace without a crown. Oh dear.', 'Five jewels, and they all sparkle.'], ['Splendor', m => ten(m.frost * 6 + (m.n > 1 ? m.fill * 4 : 0)), 'The walls are still showing.', 'Smooth as mother of pearl.']],
    ideal: h => { const n = 5, d = H.cake(h, H.cycle(['recoral', 'repearl', 'redeep'], h.ok(0.4) ? n : 4), { f: 'repearl', b: H.pick(['repearl', 'recoral']), wob: 11 }); const m = d.p.lay.length; for (let f = 0; f < m; f++) for (let i = 0; i < 3; i++) if (h.ok(0.16)) d.p.put.push({ k: ['rebub', 'retwig', 'resea'][f % 3], x: -28 + i * 28 + h.jit(7), y: 38 - (f + 0.5) * H.LAYER + h.jit(5) }); for (const x of JX) if (h.ok(0.3)) d.p.put.push({ k: 'reclam', x, y: H.topY('layer', m) - 5 }); return d; },
    twist: {
      start(P) { P.s = { b: [], due: 1, n: 0 }; }, env: { swell: P => 0.26 * Math.sin(P.t * 0.9) + 0.09 * Math.sin(P.t * 2) },
      frame(P, dt) { const s = P.s, p = P.dish.p, have = p.put.filter(q => q.k === 'reclam').length; if (p.lay.length >= 5 && !s.up) { s.up = 1; P.kit.sfx('level'); P.word('The crown jewels!', P.G.cx, P.G.cy, '#e0405b', 30); } if (!s.up || p.lay.length < 5) return; s.due -= dt; if (s.due <= 0 && have + s.b.length < 7 && have < 5) { s.due = 2.1; s.b.push({ t0: P.t, u: s.n++ % 2 }); } s.b = s.b.filter(b => P.t - b.t0 < 5.3 && have < 5); },
      under(P, c, t) { for (let i = 0; i < 4; i++) { const m = i % 2 ? 1 : -1, x = 194 + m * (120 + (i > 1 ? 26 : 0)); on(c, x, lowAt(P) + 16, 1, () => kelp(c, 88 + i * 22, i > 1 ? '#8fcfa0' : '#6bbd84', t, i)); } },
      over(P, c, t) { for (const b of P.s.b) { const [x, y] = gem(P, b); ell(c, x, y, 24, 24, 'rgba(214,244,252,.86)'); P.kit.topping(c, 'reclam', x, y, 1.4, 1); star(c, x + 11, y - 12, 4 + Math.sin(t * 6) * 1.4, '#fff', 4, 0.3); bub(c, x, y, 24); } if (P.dish.p.lay.length < 5) sign(P, c, `Swell ${Math.sin(t * 0.9) > 0 ? 'to the right' : 'to the left'}`, '#2f9bc8'); },
      tap(P, x, y) { const s = P.s, b = s.b.find(b => Math.hypot(x - gem(P, b)[0], y - gem(P, b)[1]) < 33), p = P.dish.p; if (!b) return false; P.save(); const [u, v] = gem(P, b), n = p.put.filter(q => q.k === 'reclam').length; s.b.splice(s.b.indexOf(b), 1); if (n < 5) p.put.push({ k: 'reclam', x: JX[n], y: H.topY('layer', p.lay.length) - 5 }); P.kit.sfx('perfect', n); P.burst(u, v, ['#fff', '#ffd23e', '#ff9ac0'], 18, 190); if (n === 4) { P.word('Crowned!', P.G.cx, P.G.top + 14, '#e0405b', 30); P.kit.sfx('cheer'); } return true; },
      locked(P, k, tab) { if (tab !== 't' || k !== 'reclam') return false; P.nope(P.s.up ? 'Pop them in the bubbles' : 'They come when 5 floors are up'); return true; }, iced: (P, k, tab) => (tab === 't' && k === 'reclam' ? 2 : 0),
      help(P, what, tab, k) { if (what === 'jar' && tab === 't' && k === 'reclam') { P.bench.tab = 't'; P.bench.key = k; } },
      bot(P, q) { if (q.k !== 'reclam') return P.at(q.x, q.y); const b = P.s.b.find(b => P.t - b.t0 > 0.6 && P.t - b.t0 < 4.8); return b ? gem(P, b) : null; },
    },
  };
  return [pantry, cast, clams, chartOf, back, song, lift, seek, tide, palace];
};

export default {
  town: {
    id: 'reef', name: 'Reef', in: 'under the sea', the: 'the Reef', shop: 'Bubble Reef Bakery', days: 20, text: 'Coral gardens, polite fish, and a neighbor who sleeps all day long. He is a whale.',
    hello: 'Deep breath! Down here the soda brings its own bubbles and the neighbors have fins. They have waited a long time for something that is not salty. Count your oven mitts now and then. There is an octopus about.',
    invite: 'This letter came in a bottle, only a little wet. It says: we can smell your bread all the way down here. Please come. We have a counter, two ovens and a very large rock with a view. Bring a helmet.',
  },
  look: { awn: ['#ff8f7a', '#fff4ea'], counter: ['#ecd0a0', '#fff6dc', '#d3ae74'], wall: '#e2f5f4', line: 'rgba(60,150,165,.16)', trim: ['#ff9a86', '#e0705e'], post: '#ffd3c6', frame: '#2f93a6', sign: ['#2f93a6', '#1d6675'], ink: '#dd6350', door: ['#217a8b', '#ffd3c6', '#2f93a6'], street: ['#f6e3b4', '#e0c58a'], flower: ['#ff9ac0', '#ffd23e'] },
  view, live, room, wall, air: ['#62c8d6', '#2f93bb'], drift, aura,
  // rising like bubbles, and sinking back slowly
  tune: { bpm: 90, swing: 0.08, lead: 'vibes', beat: 'rain', bars: 'FM7 BbM A7m Dm7 Gm C9 FM7 F6 BbM C9 A7m Dm7 Gm C9 FM7 F6', chords: { BbM: [46, 57, 62, 65] }, mel: [
    [72, 0, 0, 77, 0, 81, 0, 79], [77, 0, 0, 0, 0, 74, 77, 81], [79, 0, 0, 76, 0, 72, 0, 76], [74, 0, 0, 0, 0, 0, 69, 72], [74, 0, 0, 77, 0, 82, 0, 81], [79, 0, 0, 0, 0, 76, 79, 82], [81, 0, 0, 84, 0, 81, 0, 76], [77, 0, 0, 0, 0, 0, 0, 0],
    [74, 0, 77, 0, 81, 0, 86, 0], [84, 0, 0, 82, 0, 0, 79, 0], [79, 0, 0, 84, 0, 0, 81, 0], [77, 0, 0, 0, 0, 0, 74, 76], [77, 0, 74, 0, 70, 0, 74, 0], [76, 0, 79, 0, 82, 0, 88, 0], [84, 0, 0, 81, 0, 0, 79, 0], [77, 0, 0, 0, 0, 0, 0, 0]] },
  toppings: { rebub: ['Sugar bubbles', '#a9def2', 'reefbub', 2], resea: ['Sea glass candy', '#7fd6b6', 'reefglass', 2], reclam: ['Pearl clams', '#e9a6cf', 'reefclam', 2], retwig: ['Coral twigs', '#ff8168', 'reeftwig', 2] },
  flavors: { recoral: ['Coral peach', '#ffa48c'], rekelp: ['Kelp and lime', '#9bd07a'], repearl: ['Pearl cream', '#f7eef6'], redeep: ['Deep sea currant', '#6a68c4'] },
  shapes, creature, hazards, contests, contestAwning: ['#ff8f7a', '#fff4ea'],
  local: [
    ['drink', 'Bubble Trouble Soda', 'recoral', 0, 'rebub', 'glass'], ['cookie', 'Lost Flip-Flop Cookie', 'rekelp', 0, 'resea'], ['cakepop', 'Jellyfish on a Stick', 'repearl', 'recoral', 'rebub'], ['cupcake', 'Anemone Cupcake', 'redeep', 'recoral', 'retwig'],
    ['donut', 'Porthole Donut', '', 'rekelp', 'resea'], ['pie', 'Sunken Ship Pie', 'redeep', 0, 'reclam'], ['waffle', 'Fishing Net Waffle', 'bmilk', 'recoral', 'reclam'], ['drink', 'Warm Current Cocoa', 'cocoa', 0, 'rebub', 'mug'],
    ['sundae', 'Pirate Chest Sundae', 'repearl', 'salt', 'coinc'], ['macaron', 'Clam Kiss Macaron', 'recoral', 'repearl', 'reclam'], ['pastry', 'Sleepy Whale Eclair', 'repearl', 'redeep', '', 'eclair'], ['layer', 'Coral Castle Cake', 'recoral', 'repearl', 'retwig'],
  ],
  // name|skin|hair|hair color|clothes|extra|favorite|trait|line|voice, and for the creatures name|kind|color|clothes|favorite|trait|line|look
  people: `
Diver Constance|0|bun|y|o||donut|quick|I have eleven minutes of air. Ten of them are for the donut.|f
Captain Hendrik|1|messy|w|n|beard+cap|pie|calm|I went down with my ship. Best thing I ever did.|m
Professor Tidewell|5|afro|k|g|glasses|waffle||I came down to count the fish. The fish had already counted me.|f
Ondine|merfolk|ef7f9e|v|drink|sweet|Sings to the whale every evening. He has never once clapped.|dlp
Coralie|merfolk|5fc3b4|y|cookie|quick|Can hold her breath up there for a whole minute. She will show you.|vs
Octavia Eightcups|octo|b58ae2|c|drink|hungry|Eight arms, eight cups, and still nobody offers her a second table.|1
Duke Curlytail|seahorse|ffbe55|b|pastry|calm|Arrives on horseback. He is also the horse.|m
Pomf|puffer|ffd86b|t|macaron||Perfectly calm. Completely calm. Please do not drop that spoon.|1
Granny Moss|seaturtle|9ccc7c|p|pie|calm|Two hundred and six years old, and she has never once been in a hurry.|1
Nip|shycrab|ff8a72|b|cupcake||Would like a cupcake. Would also like you to look the other way.|s
Miss Glimmer|angler|6d64ae|r|layer|sweet|Is not afraid of the dark. The dark is a little afraid of her.|1
Lolly|axolotl|ffb9ca|g|cakepop|hungry|Is always smiling. She says it is just her face. Today it is also the cake pop.|1
`,
  beasts: [3, 4, 5, 6, 7, 8, 9, 10, 11], kids: ['Coralie'],
  stories: O => [
    { id: 'reef_lamp', name: 'The Lady with the Lamp', cast: ['reef-10', 'reef-9'], thing: 'rebub', end: 'Every night at eight the lamp comes by, and seven very small people walk home behind it.', ch: [
      ['Something under the counter', 1, 'shop', [['', 'It is getting dark outside, and something rattles under the counter.'], [1, 'I am not here. This is only a noise.'], ['you', 'Nip? How long have you been under there?'], [1, 'Since the sun went down. It used to be lighter out there. Now it is just dark. With TEETH in it!'], [0, 'Good evening. Is somebody talking about my teeth?']]],
      ['A polite lady', 2, 'shop', [[0, 'I used to swim with my lamp on. Then I saw how they all hid when I came by. So now I turn it down. It seems polite.'], [1, 'That was YOU? The light on the path home?'], [0, 'Every evening, dear. For years.'], [1, 'I was never hiding from the lamp. I was following it.'], ['you', 'I think somebody would like to say thank you. With frosting.'], [1, 'Make it glow. Please. I will carry it myself.']], O('The Night Light Cupcake', 'cupcake', 'redeep', 'repearl', [['rebub', 4]]), [['', 'Nip carries it through the whole shop, in front of everybody. Sideways, but still.'], [1, 'This is for you. It is not as bright as yours.'], [0, 'Oh. Oh my. I seem to have a little sea in my eye.']]],
      ['The way home', 3, 'night', [['', 'That evening the lamp goes on again, all the way up.'], [0, 'Is that too bright?'], [1, 'No! I can see my house! I can see YOUR house! We are NEIGHBORS!'], ['', 'One by one, small doors open along the path. It turns out that nobody likes the dark.'], [1, 'You really do have a lot of teeth.'], [0, 'All the better to smile at you with, dear.']]] ] },
    { id: 'reef_round', name: 'More of Pomf', cast: ['reef-7', 'reef-4'], thing: 'resea', end: 'Pomf still gets a fright twenty times a day. Now people clap.', ch: [
      ['Boo', 1, 'shop', [[1, 'We play hide and seek every day! Pomf is the best hider in the whole reef!'], [0, 'You found me in four seconds.'], [1, 'Because I said BOO! And then you were a ball! With spikes! Stuck in a flowerpot!'], [0, 'It is not funny. I am trying to be a calm person.']]],
      ['No surprises', 2, 'shop', [[0, 'I have tried breathing. I have tried counting. At seven a door closed, and I broke a lamp with my head.'], [1, 'He needs a cookie with NO surprises in it!'], ['you', 'No crunch, no pop, and nothing that says boo.'], [0, 'And could somebody tell me that it is a cookie? Before I bite?']], O('A Cookie with No Surprises', 'cookie', 'repearl', '', [['resea', 3]]), [[1, 'It is a cookie!'], [0, 'Thank you. It is a cookie. It is a very GOOD cookie!'], ['', 'He puffs up. Only a tiny little bit, and this time on purpose.']]],
      ['The big current', 3, 'park', [['', 'The big current comes at noon. It pulls at the tables, at the chairs, and at one small mermaid.'], [1, 'Pomf! I cannot hold on!'], ['', 'There is a very loud POP. All at once the whole path is full of Pomf.'], [0, 'Nobody. Swims off. Past ME!'], [1, 'You are ENORMOUS! You are the best wall in the world!'], [0, 'I was scared the whole time.'], [1, 'I know. Your spikes were shaking. And you did it anyway.']]] ] },
    { id: 'reef_mail', name: 'Forty Years Late', cast: ['reef-1', 'reef-0'], thing: 'reclam', end: 'On Sundays the captain goes up for dinner. He is always on time now.', ch: [
      ['The Marigold', 1, 'shop', [[1, 'I am looking for a wreck. The Marigold. She went down forty years ago, with all the mail on board.'], [0, 'Never heard of her.'], [1, 'It says Marigold on your cap.'], [0, 'So it does. Tea?']]],
      ['Four hundred and twelve', 2, 'shop', [[0, 'Everybody got off safe and sound. I went back for the mail. Four hundred and twelve letters. I keep them dry in the oven.'], [1, 'And you never brought them up?'], [0, 'First I was too proud, and then I was too late. What do you say to somebody who has waited forty years?'], [1, 'You say sorry. And you bring something sweet.'], [0, 'Then I had better order a pie. A big one.']], O('The Sorry I Am Late Pie', 'pie', 'redeep', '', [['reclam', 4]]), [[0, 'One slice with every letter. Do you think that is enough?'], [1, 'For forty years? No. But it is a very good start.'], ['', 'Constance has eleven minutes of air. She carries the first bag up as if it were a baby.']]],
      ['The answer', 3, 'shop', [[1, 'Thirty-one love letters. Two recipes. One very old apology. They read them all out loud on the pier.'], [0, 'Were they angry?'], [1, 'They cried. And then they all wrote back. This bag is for you.'], ['', 'On top is a small yellow envelope. He knows the handwriting.'], [0, 'It is from my sister. She says...'], [0, 'She says: you always were late for dinner. I kept your plate warm.']]] ] },
    // three in this one, so the baker only listens
    { id: 'reef_song', name: 'The Second Line', cast: ['reef-8', 'reef-3', 'reef-2'], thing: 'retwig', art: c => { ell(c, 0, 0, 40, 40, '#3f86b4'); ell(c, 0, 12, 33, 24, '#5aa6cc'); on(c, -2, 4, 0.92, () => whale(c, '#6f8fd0', 1)); for (const [x, y, r] of [[-14, -20, 10], [4, -26, 12], [20, -18, 8]]) text(c, '♪', x, y, r * 1.5, '#fff'); }, end: 'Every evening at six the whole reef stops to listen. And somebody always saves them both a slice.', ch: [
      ["Six o'clock", 1, 'night', [[2, 'There it is again. Every evening at six. One line of a song, and then nothing.'], [1, 'That is the big whale, far out in the blue. He sings it, and then he waits. I have tried to sing back. He only sighs.'], [2, 'I wrote it down. Eight notes, and it ends like a question.'], [0, 'Hm. How does it go, dear?'], ['', 'The professor hums it. Granny Moss puts down her cup, very, very slowly.']]],
      ['Right back', 2, 'shop', [[0, 'I was six. He was a calf, no bigger than a boat. We made up that song together.'], [0, 'Then I got hungry. So I said: you wait here, I will be right back.'], [2, 'And when was that?'], [0, 'Two hundred years ago. One thing came after another. You know how it is.'], [1, 'He is still waiting for the second line. Granny, you have to go!'], [0, 'Not without the snack. That would not be right. Make it a big one. He has grown.']], O('The Right Back Snack Cake', 'layer', 'redeep', 'repearl', [['retwig', 5]], { n: 4 }), [[1, 'And if you do not remember how it goes?'], [0, 'Child, I have forgotten thirty birthdays and where I put my glasses. I have not forgotten that.'], [2, 'They are on your nose.'], [0, 'There, you see? Now, where is my good shawl?']]],
      ['The second line', 3, 'night', [['', 'The whole reef swims out with little lamps. Nobody says a word. At six the song comes, low and slow. One line. And then it waits.'], [0, 'La, la la. La la, la la la...'], ['', 'It is the second line. Her voice is thin, and a little flat, and it goes a very long way.'], ['', 'For a moment there is nothing at all. Then the dark moves. It has one eye, as big as a cake, and very kind.'], ['', '“You said you would be right back,” says the whale.'], [0, 'I know, dear. There was a line. I brought cake.']]],
      ['Both of them', 4, 'night', [[2, 'I have filled six notebooks. They have been at it all week.'], [1, 'He sings flat, too. They are both terrible!'], [2, 'It is the most beautiful thing I ever heard.'], ['', 'Eight notes in the first line, and eight in the second. It took two hundred years to get from one to the other.'], [0, 'Hush now, children. Here comes the part I like.']]] ] },
  ],
  // two more for the Travel page: every day done, and three stars on all of them
  travel: K => [
    ['reef_days', 'Twenty Thousand Crumbs', 'Finish all 20 days under the sea', 20, K.days('reef'), c => { ell(c, 0, 0, 43, 43, '#4fb2cc'); c.save(); c.beginPath(); c.arc(0, 0, 43, 0, TAU); c.clip(); ell(c, 0, 48, 56, 22, '#f3dcaa'); on(c, 3, 21, 0.72, () => ship(c, { dim: k => k }, true)); on(c, -27, 36, 0.62, () => branch(c, '#ff8a70')); on(c, 29, 36, 0.6, () => anem(c, '#f59ac4', 1)); c.restore(); on(c, 27, -29, -0.72, () => fish(c, '#ffb03a', 1, 1)); for (const [x, y, r] of [[-30, -12, 3.4], [-25, -21, 2.2], [-33, -3, 1.8]]) bub(c, x, y, r, 1); }],
    ['reef_gold', 'Treasure of the Deep', 'Earn three stars on all 20 days under the sea', 20, K.golden('reef'), c => { ell(c, 0, 36, 44, 10, '#f3dcaa'); on(c, 0, 31, 2.3, () => chest(c, k => k, 1)); K.three(c, 0, -36, 0.85); }],
  ],
  // K = the little helpers of stickers.js
  stickers: K => [
    ['reef', 'Deep Breath', 'Open a shop under the sea', 1, K.opened('reef'), K.card('#57bfd2', c => { on(c, -8, -9, 0.62, () => whale(c, '#5f86c0', 1)); K.F('reef0', -15, 12, 0.46)(c); on(c, 18, 27, 0.8, () => branch(c, '#ff8a70')); on(c, 1, 26, 0.6, () => anem(c, '#f59ac4', 1)); for (const [x, y, r] of [[24, -20, 3.4], [18, -12, 2.2], [27, -8, 1.8]]) bub(c, x, y, r, 1); })],
    ['reeflocal', 'Pearl of the Reef', 'Learn every recipe under the sea', K.RANKS, K.learned('reef'), c => { K.G('reef-11', -6, 44, 84, 2)(c); K.F('reef2', 27, 18, 0.62)(c); }],
    ['reef_school', 'Principal of the Reef', 'Send the school of fish home ten times', 10, K.T('hz_reef_school'), c => { for (const [x, y, s, k, d] of [[-14, -20, 1.3, 0, 1], [16, -8, 1.45, 1, 1], [-16, 6, 1.4, 5, 1], [14, 21, 1.3, 4, 1]]) on(c, x, y, s * d, () => fish(c, FISH[k], x, 2)); }],
    ['reef_octo', 'Eight Handshakes', 'Shake hands with the octopus eight times', 8, K.T('hz_reef_octo'), c => { K.G('reef-5', 0, 46, 88, 2)(c); heart(c, 31, -32, 8, '#ff6f91'); }],
  ],
};
