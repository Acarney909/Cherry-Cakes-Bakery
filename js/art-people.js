// Customers and the baker. Drawn into a 100 x 150 box: feet at y = 150, head around y = 52.
import { TAU, dark, light, ell, rr, poly, line, curve, star, heart, sprite } from './draw.js';

const HX = 50, HY = 52;
function body(c, k, extra, kid) {
  c.beginPath(); c.moveTo(12, 152); c.bezierCurveTo(10, 104, 22, 92, 50, 92); c.bezierCurveTo(78, 92, 90, 104, 88, 152); c.closePath(); c.fillStyle = k; c.fill();
  c.save(); c.clip(); c.fillStyle = dark(k, 0.14); c.fillRect(70, 90, 30, 70); c.fillStyle = k; ell(c, 62, 126, 18, 40, k);
  if (kid) for (let y = 108; y < 150; y += 14) { c.fillStyle = light(k, 0.4); c.fillRect(0, y, 100, 5); }
  c.restore();
}
function backHair(c, g) {
  const k = dark(g.hairC, 0.12);
  switch (g.hair) {
    case 'long': rr(c, 17, 30, 66, 82, 28, k); break;
    case 'wavy': for (const [x, y, r] of [[22, 54, 13], [78, 54, 13], [20, 72, 13], [80, 72, 13], [24, 90, 12], [76, 90, 12]]) ell(c, x, y, r, r, k); rr(c, 20, 24, 60, 70, 26, k); break;
    case 'bob': rr(c, 17, 24, 66, 56, 24, k); break;
    case 'curly': for (let i = 0; i < 12; i++) { const a = Math.PI * 0.86 + i / 11 * Math.PI * 1.28; ell(c, HX + Math.cos(a) * 31, HY - 3 + Math.sin(a) * 31, 11.5, 11.5, k); } break;
    case 'afro': ell(c, HX, 40, 42, 39, k); break;
    case 'bun': ell(c, HX, 14, 14, 13, k); break;
    case 'pony': c.beginPath(); c.moveTo(70, 26); c.bezierCurveTo(104, 24, 98, 66, 86, 86); c.bezierCurveTo(86, 64, 78, 52, 68, 44); c.fillStyle = k; c.fill(); break;
    case 'braid': for (let i = 0; i < 5; i++) ell(c, 80 + Math.sin(i) * 1.5, 62 + i * 11, 8.5 - i * 0.8, 8, i % 2 ? k : g.hairC); ell(c, 81, 116, 4, 4, '#e0405b'); break;
    case 'pigtail': for (const x of [15, 85]) { ell(c, x, 58, 11, 18, k, x < 50 ? 0.25 : -0.25); ell(c, x < 50 ? 21 : 79, 42, 4, 4, '#e0405b'); } break;
    case 'scarf': rr(c, 17, 20, 66, 82, 32, g.hairC); break;
  }
}
function frontHair(c, g) {
  const k = g.hairC; c.fillStyle = k;
  const cap = (dip, side = 50) => { c.beginPath(); c.moveTo(18, side + 4); c.bezierCurveTo(9, 4, 91, 4, 82, side + 4); c.bezierCurveTo(76, 36, 72, 34, 62, dip); c.bezierCurveTo(50, dip + 4, 34, dip, 28, 40); c.quadraticCurveTo(24, 44, 18, side + 4); c.fillStyle = k; c.fill(); curve(c, 33, 31, 43, 24, 56, 24, light(k, 0.28), 3.4); };
  switch (g.hair) {
    case 'bald': curve(c, 38, 26, 46, 21, 56, 22, 'rgba(255,255,255,.55)', 4); if (g.hairC) { ell(c, 20, 54, 5, 9, k); ell(c, 80, 54, 5, 9, k); } break;
    case 'buzz': c.beginPath(); c.moveTo(18.5, 48); c.bezierCurveTo(12, 6, 88, 6, 81.5, 48); c.bezierCurveTo(70, 30, 30, 30, 18.5, 48); c.fill(); break;
    case 'short': cap(31, 46); break;
    case 'messy': cap(33, 46); if (!g.extra?.includes('cap')) for (const [x, y, r] of [[30, 20, -0.7], [44, 14, -0.2], [58, 14, 0.3], [70, 21, 0.8]]) ell(c, x, y, 5, 11, k, r); break;
    case 'spiky': poly(c, [[19, 46], [20, 20], [30, 25], [34, 7], [45, 18], [54, 3], [61, 18], [74, 9], [73, 26], [83, 25], [81, 46], [70, 33], [58, 37], [46, 31], [32, 37]], k); break;
    case 'curly': for (const [x, y, r] of [[27, 33, 10], [38, 25, 11], [51, 22, 11], [64, 25, 11], [74, 34, 10]]) ell(c, x, y, r, r, k); break;
    case 'afro': c.beginPath(); c.moveTo(17, 48); c.bezierCurveTo(12, 3, 88, 3, 83, 48); c.bezierCurveTo(70, 30, 30, 30, 17, 48); c.fill(); break;
    case 'pixie': cap(38, 48); ell(c, 38, 32, 18, 9, k, -0.35); break;
    case 'scarf': c.beginPath(); c.ellipse(HX, HY, 35, 36, 0, 0, TAU); c.ellipse(HX, HY + 4, 25.5, 27, 0, 0, TAU, true); c.fill(); curve(c, 24, 84, 50, 100, 76, 84, dark(k, 0.2), 4); curve(c, 25, 36, 36, 20, 56, 19, light(k, 0.3), 4); break;
    case 'bob': cap(36, 58); break;
    default: cap(32, 54);
  }
}
function extras(c, g, headTop) {
  const hc = g.hatC || g.cloth;
  for (const e of g.extra || []) switch (e) {
    case 'earrings': ell(c, 20, 68, 3.4, 4.4, '#ffd04a'); ell(c, 80, 68, 3.4, 4.4, '#ffd04a'); break;
    case 'nosering': c.beginPath(); c.arc(52, 63.5, 2.4, 0, TAU); c.strokeStyle = '#ffd04a'; c.lineWidth = 1.4; c.stroke(); break;
    case 'glasses': for (const x of [37, 63]) { c.beginPath(); c.arc(x, 54, 10, 0, TAU); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(); c.strokeStyle = '#4a2030'; c.lineWidth = 2.6; c.stroke(); } line(c, [[47, 53], [53, 53]], '#4a2030', 2.6); break;
    case 'mustache': { const k = g.hairC || '#6e4329'; ell(c, 43, 66.5, 8.5, 4, k, -0.22); ell(c, 57, 66.5, 8.5, 4, k, 0.22); break; }
    case 'cap': c.beginPath(); c.moveTo(19, 36); c.bezierCurveTo(18, 6, 82, 6, 81, 36); c.closePath(); c.fillStyle = dark(hc, 0.12); c.fill(); rr(c, 40, 31, 50, 9, 4.5, dark(hc, 0.3)); ell(c, 50, 14, 3, 2.4, light(hc, 0.4)); break;
    case 'hat': ell(c, 50, 31, 45, 9, dark(hc, 0.28)); c.beginPath(); c.moveTo(25, 30); c.bezierCurveTo(27, 0, 73, 0, 75, 30); c.closePath(); c.fillStyle = dark(hc, 0.12); c.fill(); rr(c, 25, 21, 50, 8, 2, '#ffd9df'); break;
    case 'beret': ell(c, 46, 20, 35, 14, '#b3303a', -0.12); line(c, [[44, 7], [46, 1]], '#b3303a', 4); break;
    case 'headphones': c.beginPath(); c.arc(50, 48, 36, Math.PI * 1.05, Math.PI * 1.95); c.strokeStyle = '#3b3340'; c.lineWidth = 5; c.stroke(); rr(c, 9, 44, 12, 22, 6, '#ff5d86'); rr(c, 79, 44, 12, 22, 6, '#ff5d86'); break;
    case 'bow': { const y = headTop ?? 20; c.save(); c.translate(70, y + 4); c.rotate(0.4); poly(c, [[0, 0], [-14, -9], [-14, 9]], '#e0405b'); poly(c, [[0, 0], [14, -9], [14, 9]], '#e0405b'); ell(c, 0, 0, 4, 4, '#b72541'); c.restore(); break; }
    case 'flower': for (let i = 0; i < 5; i++) ell(c, 74 + Math.cos(i * TAU / 5) * 6, 30 + Math.sin(i * TAU / 5) * 6, 5, 5, '#fff'); ell(c, 74, 30, 4, 4, '#ffc62e'); break;
    case 'crown': poly(c, [[30, 22], [27, 2], [39, 11], [50, -2], [61, 11], [73, 2], [70, 22]], '#ffc62e'); ell(c, 50, 14, 3, 3, '#e0405b'); break;
    case 'gold':
    case 'chef': { const W = e === 'gold' ? '#ffd23e' : '#fff'; c.strokeStyle = '#1c1013'; c.lineWidth = 5; c.lineJoin = 'round'; for (const [x, y, a, b] of [[34, 8, 15, 13], [66, 8, 15, 13], [50, 2, 18, 14]]) { ell(c, x, y, a, b); c.stroke(); } rr(c, 27, 9, 46, 19, 4); c.stroke(); ell(c, 34, 8, 15, 13, W); ell(c, 66, 8, 15, 13, W); ell(c, 50, 2, 18, 14, W); rr(c, 27, 9, 46, 19, 4, W); rr(c, 27, 21, 46, 7, 3, '#e0405b'); if (e === 'gold') { curve(c, 38, -2, 45, -9, 55, -8, '#fff2b0', 4); ell(c, 29, 5, 3, 4, '#fff2b0'); curve(c, 41, 12, 40, 16, 41, 19, '#d9932a', 2.4); curve(c, 59, 12, 60, 16, 59, 19, '#d9932a', 2.4); star(c, 50, 24.5, 5.5, '#fff'); star(c, 76, -5, 6, '#fff', 4, 0.3); } break; }
  }
}
// mood: 2 delighted, 1 happy, 0 waiting, -1 upset
export function face(c, mood, blink, y = 0, wide = 0) {
  const l = 37 - wide, r = 63 + wide, k = '#3a1822';
  if (mood >= 2) { for (const x of [l, r]) curve(c, x - 5, 55 + y, x, 48 + y, x + 5, 55 + y, k, 3); }
  else if (blink) { for (const x of [l, r]) line(c, [[x - 4.5, 54 + y], [x + 4.5, 54 + y]], k, 2.8); }
  else for (const x of [l, r]) { ell(c, x, 54 + y, 4, 5.2, k); ell(c, x + 1.4, 52 + y, 1.5, 1.7, '#fff'); }
  if (mood < 0) { line(c, [[l - 5, 45 + y], [l + 4, 42 + y]], k, 2.2); line(c, [[r + 5, 45 + y], [r - 4, 42 + y]], k, 2.2); }
}
function mouth(c, mood, y = 0) {
  const k = '#7c2233';
  if (mood >= 2) { c.beginPath(); c.moveTo(41, 67 + y); c.quadraticCurveTo(50, 84 + y, 59, 67 + y); c.closePath(); c.fillStyle = k; c.fill(); ell(c, 50, 74 + y, 4, 2.6, '#ff8a9a'); }
  else if (mood === 1) curve(c, 43, 69 + y, 50, 76 + y, 57, 69 + y, k, 2.8);
  else if (mood === 0) line(c, [[45, 72 + y], [55, 72 + y]], k, 2.8);
  else curve(c, 43, 75 + y, 50, 68 + y, 57, 75 + y, k, 2.8);
}
function human(c, g) {
  backHair(c, g); const man = g.sex === 'm';
  if (man) { c.save(); c.translate(-4, 0); c.scale(1.08, 1); } body(c, g.cloth, g.extra, g.kid); if (man) c.restore();
  if (g.apron) { c.beginPath(); c.moveTo(32, 100); c.lineTo(68, 100); c.lineTo(78, 152); c.lineTo(22, 152); c.closePath(); c.fillStyle = g.apron; c.fill(); line(c, [[33, 101], [38, 90]], g.apron, 5); line(c, [[67, 101], [62, 90]], g.apron, 5); heart(c, 50, 122, 9, light(g.apron, 0.75)); }
  rr(c, man ? 38 : 41, 78, man ? 24 : 18, 20, 8, dark(g.skin, 0.14));
  if (g.hair !== 'scarf') { ell(c, 20, 57, 6, 8, dark(g.skin, 0.06)); ell(c, 80, 57, 6, 8, dark(g.skin, 0.06)); }
  c.beginPath(); c.ellipse(HX, HY + 1, 31, 34, 0, 0, TAU); c.fillStyle = g.skin; c.fill();
  if (g.extra?.includes('stubble')) { c.save(); c.beginPath(); c.ellipse(HX, HY + 1, 31, 34, 0, 0, TAU); c.clip(); c.globalAlpha = 0.24; c.beginPath(); c.moveTo(18, 58); c.bezierCurveTo(28, 68, 36, 63, 50, 63); c.bezierCurveTo(64, 63, 72, 68, 82, 58); c.lineTo(82, 96); c.lineTo(18, 96); c.closePath(); c.fillStyle = g.hairC; c.fill(); c.restore(); }
  if (g.extra?.includes('beard')) { const k = g.hair === 'bald' ? (g.hairC || '#6e4329') : g.hairC; c.beginPath(); c.moveTo(19.5, 56); c.bezierCurveTo(20, 104, 80, 104, 80.5, 56); c.bezierCurveTo(74, 66, 66, 62, 50, 62); c.bezierCurveTo(34, 62, 26, 66, 19.5, 56); c.fillStyle = k; c.fill(); ell(c, 50, 72, 13, 8, g.skin); }
  ell(c, 29, 66, 6, 4, 'rgba(240,80,100,.32)'); ell(c, 71, 66, 6, 4, 'rgba(240,80,100,.32)');
  curve(c, 48, 60, 50, 64, 53, 61, dark(g.skin, 0.3), 2.2);
  frontHair(c, g); extras(c, g);
}
// a pointed ear, s = -1 left or 1 right. Both feet sit well inside the head, which is drawn on top
function ear(c, s, a, tip, b, k) { const X = x => 50 + s * x; c.beginPath(); c.moveTo(X(a[0]), a[1]); c.quadraticCurveTo(X((a[0] + tip[0]) / 2 - 1), (a[1] + tip[1]) / 2 - 3, X(tip[0]), tip[1]); c.quadraticCurveTo(X((b[0] + tip[0]) / 2 + 3), (b[1] + tip[1]) / 2 - 3, X(b[0]), b[1]); c.closePath(); c.fillStyle = k; c.fill(); }
function animal(c, g) {
  const k = g.fur, d = dark(k, 0.18), pale = light(k, 0.6), a = g.animal, pink = '#f6a3ac';
  if (!g.bust) body(c, g.cloth);
  if (a === 'bunny') for (const [x, r] of [[34, -0.16], [66, 0.16]]) { ell(c, x, 8, 10, 28, k, r); ell(c, x, 10, 5, 20, pink, r); }
  if (a === 'cat' || a === 'fox' || a === 'raccoon') for (const s of [-1, 1]) { ear(c, s, [5, 34], [31, 1], [34, 54], a === 'raccoon' ? d : k); ear(c, s, [14, 32], [29, 12], [31, 40], a === 'fox' ? '#3a1822' : pink); }
  if (a === 'panda') for (const x of [24, 76]) ell(c, x, 26, 13, 13, '#3a3038');
  if (a === 'koala') for (const x of [15, 85]) { ell(c, x, 38, 19, 19, k); ell(c, x, 39, 12, 12, '#f4d9de'); }
  if (a === 'bear' || a === 'hamster') for (const x of [24, 76]) { ell(c, x, 26, 12, 12, k); ell(c, x, 27, 6.5, 6.5, a === 'bear' ? pale : pink); }
  if (a === 'pig') for (const s of [-1, 1]) ear(c, s, [5, 32], [37, 10], [34, 54], d);
  if (a === 'owl') for (const s of [-1, 1]) ear(c, s, [4, 32], [35, 5], [34, 54], d);
  if (a === 'frog') for (const x of [32, 68]) { ell(c, x, 27, 14, 14, k); }
  ell(c, HX, 56, a === 'hamster' ? 38 : 35, 32, k);
  let fy = 0, wide = 0;
  if (a === 'dog') { for (const [x, r] of [[17, 0.25], [83, -0.25]]) ell(c, x, 52, 11, 25, d, r); ell(c, 50, 70, 17, 13, pale); ell(c, 50, 62, 6.5, 4.8, '#3a1822'); }
  if (a === 'cat') { ell(c, 50, 69, 12, 9, pale); poly(c, [[46, 61], [54, 61], [50, 66]], pink); for (const s of [-1, 1]) for (const y of [64, 69]) line(c, [[50 + s * 20, y], [50 + s * 36, y - 2 + (y - 64)]], d, 1.6); for (const x of [42, 50, 58]) line(c, [[x, 27], [x, 36]], d, 3.4); }
  if (a === 'bunny') { ell(c, 50, 69, 13, 9, pale); ell(c, 50, 62, 4.4, 3.2, pink); }
  if (a === 'bear') { ell(c, 50, 69, 16, 12, pale); ell(c, 50, 62, 6.4, 4.6, '#3a1822'); }
  if (a === 'fox') { c.beginPath(); c.moveTo(17, 62); c.quadraticCurveTo(36, 62, 50, 74); c.quadraticCurveTo(64, 62, 83, 62); c.quadraticCurveTo(76, 90, 50, 90); c.quadraticCurveTo(24, 90, 17, 62); c.fillStyle = '#fff4ea'; c.fill(); ell(c, 50, 64, 5.4, 4.2, '#3a1822'); }
  if (a === 'raccoon') { ell(c, 34, 54, 13, 10, '#453f49', 0.3); ell(c, 66, 54, 13, 10, '#453f49', -0.3); ell(c, 37, 54, 7, 7.6, '#fff'); ell(c, 63, 54, 7, 7.6, '#fff'); ell(c, 50, 70, 14, 10, '#f3eff3'); ell(c, 50, 63, 5, 3.8, '#3a1822'); }
  if (a === 'hamster') { ell(c, 25, 68, 12, 11, pale); ell(c, 75, 68, 12, 11, pale); ell(c, 50, 70, 12, 9, pale); ell(c, 50, 62.5, 3.6, 2.8, pink); }
  if (a === 'pig') { ell(c, 50, 65, 13, 9.6, d); ell(c, 45, 65, 2.4, 3.6, dark(k, 0.55)); ell(c, 55, 65, 2.4, 3.6, dark(k, 0.55)); }
  if (a === 'owl') { for (const x of [36, 64]) { ell(c, x, 54, 15, 15, pale); } poly(c, [[44, 59], [56, 59], [50, 70]], '#f2a02c'); }
  if (a === 'panda') { ell(c, 35, 54, 11, 13, '#3a3038', 0.5); ell(c, 65, 54, 11, 13, '#3a3038', -0.5); ell(c, 37, 54, 6.4, 7.2, '#fff'); ell(c, 63, 54, 6.4, 7.2, '#fff'); ell(c, 50, 65, 6, 4.2, '#3a1822'); }
  if (a === 'koala') { rr(c, 43, 54, 14, 19, 7, '#4a4048'); ell(c, 47, 59, 2.4, 3.6, '#8a7f88'); }
  if (a === 'penguin') { ell(c, 36, 60, 18, 20, '#fff'); ell(c, 64, 60, 18, 20, '#fff'); ell(c, 50, 74, 22, 13, '#fff'); poly(c, [[41, 63], [59, 63], [50, 74]], '#f39a2b'); }
  if (a === 'duck') { ell(c, 50, 68, 19, 9, '#f39a2b'); line(c, [[34, 69], [66, 69]], '#c06f14', 2); curve(c, 50, 26, 46, 14, 56, 12, k, 6); }
  if (a === 'frog') { for (const x of [32, 68]) { ell(c, x, 27, 9.5, 9.5, '#fff'); } ell(c, 50, 74, 26, 13, light(k, 0.35)); }
  ell(c, 24, 66, 6, 4, 'rgba(240,80,100,.3)'); ell(c, 76, 66, 6, 4, 'rgba(240,80,100,.3)');
  if (!g.bust) { poly(c, [[37, 92], [63, 92], [50, 110]], light(g.cloth, 0.55)); ell(c, 50, 93, 15, 4.6, light(g.cloth, 0.35)); }
  dress(c, g); if (a === 'frog') bulge(c, g, k);
}
// the locals in space. look: how many eyes, then a antennae, b round ears, c crown, d freckles, f fins, h horns, r robot, s spots, t tentacles
function alien(c, g) {
  const k = g.fur, d = dark(k, 0.2), L = g.look || '2a', has = q => L.includes(q); body(c, g.cloth);
  if (has('a')) for (const s of [-1, 1]) { curve(c, 50 + s * 12, 28, 50 + s * 15, 12, 50 + s * 25, 5, d, 4); ell(c, 50 + s * 26, 4, 6.5, 6.5, '#ffd23e'); ell(c, 50 + s * 26 - 2, 2, 2, 1.7, '#fff6c9'); }
  if (has('h')) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(50 + s * 13, 30); c.quadraticCurveTo(50 + s * 16, 6, 50 + s * 34, 4); c.quadraticCurveTo(50 + s * 27, 20, 50 + s * 31, 38); c.closePath(); c.fillStyle = '#fff0c9'; c.fill(); }
  if (has('b')) for (const s of [-1, 1]) { ell(c, 50 + s * 35, 40, 15, 15, k); ell(c, 50 + s * 35, 41, 8.5, 8.5, light(k, 0.5)); }
  if (has('f')) for (const s of [-1, 1]) { poly(c, [[50 + s * 28, 38], [50 + s * 52, 28], [50 + s * 47, 48], [50 + s * 54, 62], [50 + s * 28, 66]], d); for (const y of [38, 56]) line(c, [[50 + s * 32, 51], [50 + s * 46, y]], light(k, 0.3), 2); }
  if (has('r')) { line(c, [[50, 24], [50, 8]], '#7d8796', 4); ell(c, 50, 6, 6, 6, '#e0405b'); for (const s of [-1, 1]) rr(c, 50 + s * 36 - 6, 44, 12, 22, 5, '#7d8796'); rr(c, 15, 23, 70, 66, 17, d); rr(c, 15, 21, 70, 64, 17, k); rr(c, 23, 36, 54, 36, 12, '#3a3a55'); }
  else { if (has('t')) for (let i = 0; i < 5; i++) { const x = 28 + i * 11, u = (i - 2) * 5; curve(c, x, 34, x + u, 12, x + u * 1.7 + (i % 2 ? 4 : -4), 13 + Math.abs(i - 2) * 5, i % 2 ? k : d, 9); } c.beginPath(); c.moveTo(50, 89); c.bezierCurveTo(24, 89, 13, 70, 14, 52); c.bezierCurveTo(15, 32, 32, 22, 50, 22); c.bezierCurveTo(68, 22, 85, 32, 86, 52); c.bezierCurveTo(87, 70, 76, 89, 50, 89); c.fillStyle = k; c.fill(); curve(c, 28, 36, 36, 28, 48, 27, light(k, 0.45), 4); }
  if (has('s')) for (const [x, y, r] of [[23, 46, 4], [76, 41, 5], [70, 32, 3], [27, 75, 3], [78, 72, 3.6]]) ell(c, x, y, r, r, d);
  if (has('d')) for (const s of [-1, 1]) for (const [x, y] of [[24, 66], [29, 70], [20, 71]]) ell(c, 50 + s * x, y, 1.6, 1.6, d);
  if (!has('r')) for (const s of [-1, 1]) ell(c, 50 + s * 27, 69, 6, 4, 'rgba(255,90,140,.32)');
  poly(c, [[37, 92], [63, 92], [50, 110]], light(g.cloth, 0.55)); ell(c, 50, 93, 15, 4.6, light(g.cloth, 0.35)); if (has('c')) { c.save(); c.translate(0, 5); extras(c, { extra: ['crown'] }); c.restore(); }
}
const EYES = { 1: [[50, 50, 15]], 2: [[34, 53, 10.5], [66, 53, 10.5]], 3: [[29, 56, 8], [50, 45, 10], [71, 56, 8]] };
function alienFace(c, g, mood, blink) {
  if (g.look?.includes('r')) { const k = mood < 0 ? '#ff8a7a' : '#8ff2e4'; for (const x of [38, 62]) mood >= 2 ? curve(c, x - 6, 54, x, 45, x + 6, 54, k, 4) : rr(c, x - 5, blink ? 50 : 45, 10, blink ? 3 : 12, 3, k); curve(c, 43, mood < 0 ? 66 : 62, 50, mood < 0 ? 61 : mood ? 68 : 62, 57, mood < 0 ? 66 : 62, k, 3); return; }
  const E = EYES[g.look?.[0]] || EYES[2], k = '#2c1830';
  for (const [x, y, r] of E) { if (mood >= 2) curve(c, x - r * 0.7, y + 3, x, y - r * 0.8, x + r * 0.7, y + 3, k, 3.4); else if (blink) line(c, [[x - r * 0.7, y], [x + r * 0.7, y]], k, 3); else { ell(c, x, y, r, r * 1.08, '#fff'); ell(c, x, y + 1, r * 0.64, r * 0.72, k); ell(c, x + r * 0.22, y - r * 0.24, r * 0.24, r * 0.26, '#fff'); ell(c, x - r * 0.2, y + r * 0.36, r * 0.11, r * 0.11, '#fff'); if (mood < 0) { c.beginPath(); c.arc(x, y, r + 0.8, Math.PI * 1.08, Math.PI * 1.92); c.closePath(); c.fillStyle = dark(g.fur, 0.2); c.fill(); } } }
  mouth(c, mood, g.look?.[0] === '1' ? 5 : 3);
}
const FACE_Y = { frog: [-27, 5], hamster: [0, 2], fly: [-3, 6], worm: [-2, -2], turtle: [-4, 1], mouse: [2, 0] };

// just the hats and glasses, for the heads that pet.js draws itself
// skull = the middle of the head and half its width and height; every hat is moved and scaled until it sits on the top of it
const DROP = { crown: 7, bow: 7, chef: 5, gold: 5, beret: 3, flower: 2, hat: 1, party: 4 }, SKULL = { hamster: [50, 56, 38, 32], frog: [50, 49, 35, 32] };
export function seat(c, g, hat, draw) { const [x, y, a, b] = g.skull || SKULL[g.animal] || [50, 56, 35, 32], q = a / 35; c.save(); c.translate(x, y - b + (DROP[hat] || 0) * q); c.scale(q, q); c.translate(-50, -24); draw(); c.restore(); }
// a frog's eyes sit on top of its head, so a hat goes behind them
export function bulge(c, g, k) { if (g.extra?.some(e => !['bow', 'glasses', 'flower'].includes(e))) for (const x of [32, 68]) { ell(c, x, 27, 14, 14, k); ell(c, x, 27, 9.5, 9.5, '#fff'); } }
export function dress(c, g) {
  for (const e of g.extra || []) {
    if (e === 'glasses') { const [x, y, z] = g.specs || [13 + (FACE_Y[g.animal]?.[1] || 0), 54 + (FACE_Y[g.animal]?.[0] || 0), 10]; for (const s of [-1, 1]) { c.beginPath(); c.arc(50 + s * x, y, z, 0, TAU); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(); c.strokeStyle = '#4a2030'; c.lineWidth = 2.6; c.stroke(); } line(c, [[50 - x + z, y - 1], [50 + x - z, y - 1]], '#4a2030', 2.6); }
    else if (e === 'headphones') { const [x, y, a, b] = g.skull || SKULL[g.animal] || [50, 56, 35, 32]; c.beginPath(); c.ellipse(x, y, a + 1, b + 1.5, 0, Math.PI * 1.02, Math.PI * 1.98); c.strokeStyle = '#3b3340'; c.lineWidth = 5; c.stroke(); for (const s of [-1, 1]) rr(c, x + s * (a + 1) - 6, y - 10, 12, 22, 6, '#ff5d86'); }
    else seat(c, g, e, () => extras(c, { ...g, extra: [e] }, 18));
  }
}
// just the head of an animal, for the shop pet
export const critterHead = (c, g) => animal(c, { ...g, bust: true });
export function faceOf(c, g, mood, blink) { const [dy, w] = FACE_Y[g.animal] || [0, 0]; face(c, mood, blink, dy, w); }
export function eyesShut(c, g) { const [dy, w] = FACE_Y[g.animal] || [0, 0]; for (const x of [37 - w, 63 + w]) curve(c, x - 6, 53 + dy, x, 60 + dy, x + 6, 53 + dy, '#3a1822', 3); }
export function mouthOf(c, g, mood) { if (!['duck', 'owl', 'penguin', 'parrot'].includes(g.animal)) mouth(c, mood, g.animal === 'pig' || g.animal === 'koala' ? 8 : 3); }

const cache = new Map();
export function person(c, g, x, footY, h, mood = 1, t = 0, bob = 1, air = false) {
  const s = h / 150, key = g.id + '|' + (g.rev || '') + '|' + Math.round(h);
  let sp = cache.get(key);
  if (!sp) { if (cache.size > 160) cache.clear(); sp = sprite(116 * s, 176 * s, Math.min(3, window.devicePixelRatio || 2), q => { q.scale(s, s); q.translate(8, 24); (g.animal === 'alien' ? alien : g.animal ? animal : human)(q, g); }); cache.set(key, sp); }
  const wob = Math.sin(t * 2.2 + x) * 1.2 * bob, jump = mood >= 2 ? Math.abs(Math.sin(t * 7)) * 7 * s : 0;
  c.save(); c.translate(x, footY - jump); c.scale(1 - wob * 0.006, 1 + wob * 0.012);
  c.drawImage(sp, -58 * s, -174 * s, sp.w, sp.h);
  c.scale(s, s); c.translate(-50, -150);
  const [dy, w] = FACE_Y[g.animal] || [0, 0], blink = (t + x * 0.13) % 4.2 < 0.13;
  if (g.animal === 'alien') { alienFace(c, g, mood, blink); c.restore(); return; }
  face(c, mood, blink, dy, w);
  if (g.sex === 'f') for (const s of [-1, 1]) { const x = 50 + s * 13, y = mood >= 2 ? 54 : 51; line(c, [[x + s * 3.4, y - 1], [x + s * 8, y - 4]], '#3a1822', 2); line(c, [[x + s * 4, y + 1.6], [x + s * 9, y + 0.4]], '#3a1822', 2); }
  if (g.sex === 'm' && mood >= 0) for (const s of [-1, 1]) curve(c, 50 + s * 7.5, 44, 50 + s * 13, 40.5, 50 + s * 19, 43.5, dark(g.hairC || '#3a1822', 0.25), 3.6);
  if (!['duck', 'owl', 'penguin'].includes(g.animal)) mouth(c, mood, g.animal ? (g.animal === 'pig' || g.animal === 'koala' ? 8 : 3) : 0);
  // visitors from Earth need a bubble to breathe in
  if (air) { c.beginPath(); c.ellipse(50, 47, 45, 46, 0, 0, TAU); c.fillStyle = 'rgba(190,235,255,.2)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.stroke(); curve(c, 16, 38, 20, 18, 36, 11, 'rgba(255,255,255,.9)', 5); rr(c, 27, 88, 46, 9, 4.5, '#cfd6e4'); }
  c.restore();
}
export function portrait(g, size = 72, mood = 1) {
  return sprite(size, size, Math.min(3, window.devicePixelRatio || 2), c => { const tall = g.animal === 'bunny' || /[ahtrc]/.test(g.look || '') || g.extra?.some(e => e === 'chef' || e === 'gold' || e === 'crown'); person(c, g, size / 2, size * (tall ? 1.46 : 1.52), size * (tall ? 1.24 : 1.42), mood, 1, 0); });
}
export const flushPeople = () => cache.clear();
export { star };
