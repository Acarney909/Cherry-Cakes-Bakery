// Customers and the baker. Drawn into a 100 x 150 box: feet at y = 150, head around y = 52.
import { TAU, dark, light, ell, rr, poly, line, curve, star, heart, sprite } from './draw.js';
import { shopOf, creatureOf } from './shops.js';
import { hash, seedOf, breath, aim, blinks } from './motion.js';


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
    case 'beret': ell(c, 46, 20, 35, 14, g.trim || '#b3303a', -0.12); line(c, [[44, 7], [46, 1]], g.trim || '#b3303a', 4); break;
    case 'headphones': c.beginPath(); c.arc(50, 48, 36, Math.PI * 1.05, Math.PI * 1.95); c.strokeStyle = '#3b3340'; c.lineWidth = 5; c.stroke(); rr(c, 9, 44, 12, 22, 6, '#ff5d86'); rr(c, 79, 44, 12, 22, 6, '#ff5d86'); break;
    case 'bow': { const y = headTop ?? 20; c.save(); c.translate(70, y + 4); c.rotate(0.4); const k = g.trim || '#e0405b'; poly(c, [[0, 0], [-14, -9], [-14, 9]], k); poly(c, [[0, 0], [14, -9], [14, 9]], k); ell(c, 0, 0, 4, 4, g.trim ? dark(k, 0.25) : '#b72541'); c.restore(); break; }
    case 'flower': for (let i = 0; i < 5; i++) ell(c, 74 + Math.cos(i * TAU / 5) * 6, 30 + Math.sin(i * TAU / 5) * 6, 5, 5, '#fff'); ell(c, 74, 30, 4, 4, '#ffc62e'); break;
    case 'crown': poly(c, [[30, 22], [27, 2], [39, 11], [50, -2], [61, 11], [73, 2], [70, 22]], '#ffc62e'); ell(c, 50, 14, 3, 3, '#e0405b'); break;
    // the presents of the shops after space, one for each that is finished
    case 'party': c.save(); c.translate(54, 21); c.rotate(0.1); poly(c, [[-18, 4], [18, 4], [0, -33]], '#ff8fa8'); c.save(); c.beginPath(); c.moveTo(-18, 4); c.lineTo(18, 4); c.lineTo(0, -33); c.clip(); for (const y of [-2, -14, -25]) line(c, [[-20, y + 4], [20, y - 4]], '#ffe28c', 4); c.restore(); ell(c, 0, 4, 18, 3.6, '#e0607e'); for (const [x, y, k] of [[-5, -34, '#fff'], [5, -34, '#8fdbe0'], [0, -39, '#ffd23e']]) ell(c, x, y, 5, 5, k); c.restore(); break;
    case 'pearls': for (let i = 0; i < 9; i++) { const a = Math.PI * (1.14 + i * 0.09), n = 4 - Math.abs(i - 4), x = 50 + Math.cos(a) * 33, y = 51 + Math.sin(a) * 33; ell(c, x, y, 4.4, 4.4, '#e8d9ea'); ell(c, x - 0.5, y - 0.6, 3.7, 3.7, '#fffafc'); if (n > 0 && i !== 4) ell(c, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 2.2, 2.2, '#8fdbe0'); } c.beginPath(); c.moveTo(50, 19); for (let i = 0; i <= 4; i++) { const a = Math.PI * (1.12 + i * 0.19); c.quadraticCurveTo(50 + Math.cos(a - 0.3) * 17, 18 + Math.sin(a - 0.3) * 19, 50 + Math.cos(a) * 13, 18 + Math.sin(a) * 15); } c.closePath(); c.fillStyle = '#ffb3a0'; c.fill(); for (const x of [-6, 0, 6]) line(c, [[50 + x * 0.3, 17], [50 + x, 6 + Math.abs(x) * 0.5]], '#ee8b78', 1.8); ell(c, 50, 17, 3.4, 3.4, '#fffafc'); break;
    case 'wreath': for (let i = 0; i < 9; i++) { const a = Math.PI * (1.1 + i * 0.1), x = 50 + Math.cos(a) * 34, y = 51 + Math.sin(a) * 34; ell(c, x, y, 7.5, 3.6, '#7fb86f', a + 1.2); } for (let i = 0; i < 5; i++) { const a = Math.PI * (1.16 + i * 0.17), x = 50 + Math.cos(a) * 34, y = 51 + Math.sin(a) * 34, k = ['#c9b2f2', '#ff9ac0', '#fff', '#ffb98a', '#a9d8f5'][i]; for (let j = 0; j < 5; j++) ell(c, x + Math.cos(j * TAU / 5 - 1.57) * 4.4, y + Math.sin(j * TAU / 5 - 1.57) * 4.4, 3.8, 3.8, k); ell(c, x, y, 2.8, 2.8, '#ffc62e'); } break;
    case 'toadstool': c.beginPath(); c.moveTo(10, 30); c.bezierCurveTo(6, -14, 94, -14, 90, 30); c.quadraticCurveTo(50, 40, 10, 30); c.closePath(); c.fillStyle = '#e0453f'; c.fill(); c.beginPath(); c.moveTo(12, 30); c.quadraticCurveTo(50, 41, 88, 30); c.quadraticCurveTo(50, 33, 12, 30); c.fillStyle = '#fff0dc'; c.fill(); for (const [x, y, a, b] of [[32, 13, 7, 6], [56, 5, 6, 4.6], [70, 18, 7.5, 6.6], [50, 22, 5, 4], [20, 25, 4, 3.6]]) ell(c, x, y, a, b, '#fffaf0'); curve(c, 22, 10, 28, 3, 38, 0, '#f5827a', 3); break;
    case 'froggy': { const k = '#8fcf7a', d = '#6fae5e'; for (const x of [31, 69]) { ell(c, x, 5, 11, 11, d); ell(c, x, 4, 10, 10, k); } c.beginPath(); c.moveTo(15, 37); c.bezierCurveTo(10, -7, 90, -7, 85, 37); c.quadraticCurveTo(50, 25, 15, 37); c.closePath(); c.fillStyle = k; c.fill(); curve(c, 16, 36, 50, 25, 84, 36, d, 4); for (const x of [31, 69]) { ell(c, x, 4, 6.4, 6.6, '#fff'); ell(c, x + (x < 50 ? 1.2 : -1.2), 4.6, 3.6, 4.2, '#2b1a20'); ell(c, x + 0.4, 2.6, 1.4, 1.5, '#fff'); } curve(c, 42, 17, 50, 23, 58, 17, '#3f6b3a', 2.4); for (const x of [30, 70]) ell(c, x, 18, 4.4, 2.8, 'rgba(255,130,150,.6)'); break; }
    case 'cloud': for (const [x, y, a, k] of [[28, 14, 14, '#dfe3f6'], [72, 14, 14, '#dfe3f6'], [50, 10, 20, '#dfe3f6'], [28, 11, 13, '#fbfbff'], [72, 11, 13, '#fbfbff'], [40, 3, 14, '#fff'], [60, 3, 14, '#fff'], [50, 12, 17, '#fff']]) ell(c, x, y, a, a * 0.86, k); ['#ffc2d1', '#ffe3a6', '#bfe8d0', '#c6d4f7'].forEach((k, i) => { c.beginPath(); c.arc(74, 4, 15 - i * 2.6, Math.PI * 1.05, Math.PI * 2.1); c.strokeStyle = k; c.lineWidth = 2.8; c.lineCap = 'butt'; c.stroke(); }); c.lineCap = 'round'; ell(c, 62, 9, 8, 6, '#fff'); ell(c, 88, 10, 7, 5.4, '#fff'); break;
    case 'lolly': { c.beginPath(); c.moveTo(17, 33); c.bezierCurveTo(14, -2, 86, -2, 83, 33); c.quadraticCurveTo(50, 24, 17, 33); c.closePath(); c.fillStyle = '#ffd3e0'; c.fill(); c.save(); c.clip(); for (let i = -1; i < 7; i++) poly(c, [[i * 18 - 4, 40], [i * 18 + 5, 40], [i * 18 + 21, -6], [i * 18 + 12, -6]], '#ff94b4'); c.restore(); curve(c, 16, 33, 50, 23, 84, 33, '#fff4f7', 6.5); line(c, [[50, 12], [50, 2]], '#fff', 3.6); ell(c, 50, -5, 10.5, 10.5, '#ff7f9d'); c.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * 11.6, q = 8.8 * i / 30; c.lineTo(50 + Math.cos(a) * q, -5 + Math.sin(a) * q); } c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke(); break; }
    case 'ringer': { c.save(); c.translate(53, 22); c.rotate(0.1); ell(c, 0, 0, 28, 6, '#3f8f8c'); c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(-15, -16, -20, -31); c.lineTo(20, -31); c.quadraticCurveTo(15, -16, 17, 0); c.quadraticCurveTo(0, 5, -17, 0); c.closePath(); c.fillStyle = '#5fb5b0'; c.fill(); c.save(); c.clip(); for (const x of [-13, 0, 13]) poly(c, [[x - 3, 6], [x + 3, 6], [x + 3.8, -34], [x - 3.8, -34]], '#fff1e4'); rr(c, -22, -9, 44, 8, 0, '#d95468'); c.restore(); ell(c, 0, -31, 20, 4.4, '#8fd0ca'); star(c, 0, -5, 6.5, '#ffd45e'); c.restore(); break; }
    case 'ranch': c.beginPath(); c.moveTo(27, 27); c.bezierCurveTo(27, -2, 34, -9, 43, -4); c.quadraticCurveTo(50, 1, 57, -4); c.bezierCurveTo(66, -9, 73, -2, 73, 27); c.closePath(); c.fillStyle = '#c08a57'; c.fill(); curve(c, 50, 2, 48, 8, 50, 14, '#a5713f', 3); c.beginPath(); c.moveTo(27, 17); c.quadraticCurveTo(50, 24, 73, 17); c.lineTo(73.4, 27); c.quadraticCurveTo(50, 33, 26.6, 27); c.closePath(); c.fillStyle = '#c8475a'; c.fill(); c.beginPath(); c.moveTo(1, 17); c.bezierCurveTo(10, 27, 28, 26, 50, 27); c.bezierCurveTo(72, 26, 90, 27, 99, 17); c.bezierCurveTo(96, 37, 72, 37, 50, 35); c.bezierCurveTo(28, 37, 4, 37, 1, 17); c.closePath(); c.fillStyle = '#ab7644'; c.fill(); star(c, 50, 24, 5, '#ffd45e'); break;
    case 'dino': { const k = '#8cc7b0', d = '#6aa892'; for (const [x, y, a] of [[24, 9, -0.75], [37, -1, -0.38], [50, -5, 0], [63, -1, 0.38], [76, 9, 0.75]]) { c.save(); c.translate(x, y); c.rotate(a); poly(c, [[-9, 7], [0, -11], [9, 7]], '#f3a978'); c.restore(); } c.beginPath(); c.moveTo(15, 36); c.bezierCurveTo(10, -9, 90, -9, 85, 36); c.quadraticCurveTo(50, 23, 15, 36); c.closePath(); c.fillStyle = k; c.fill(); for (const s of [-1, 1]) { ell(c, 50 + s * 20, 14, 4.4, 5, '#2b1a20'); ell(c, 50 + s * 20 + 1.2, 12.2, 1.5, 1.6, '#fff'); ell(c, 50 + s * 5, 12, 1.4, 1.8, d); } for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6, x = 15 + 70 * t, y = 36 - 26 * 2 * t * (1 - t); poly(c, [[x - 4.6, y - 1.5], [x + 4.6, y - 1.5], [x, y + 5.5]], '#fffaf0'); } curve(c, 16, 35, 50, 22, 84, 35, d, 4); break; }
    case 'hearts': c.beginPath(); c.arc(50, 51.5, 34, Math.PI * 1.12, Math.PI * 1.88); c.strokeStyle = '#e0607e'; c.lineWidth = 4.4; c.lineCap = 'round'; c.stroke(); for (const s of [-1, 1]) { curve(c, 50 + s * 13, 17, 50 + s * 13, 6, 50 + s * 21, 0, '#c9a45a', 2.2); heart(c, 50 + s * 22, -5, 10.5, '#d8486a'); heart(c, 50 + s * 22, -6, 9.4, '#ff7f9d'); ell(c, 50 + s * 22 - 3.4, -8.6, 2, 1.4, 'rgba(255,255,255,.85)', -0.5); } break;
    // the prize of the grand finale: every puff another color, with a star that sparkles
    case 'rainbow': { const P = [[34, 8, 15, 13, '#ff9ac0'], [66, 8, 15, 13, '#8fd3f4'], [50, 2, 18, 14, '#ffe07a']]; c.strokeStyle = '#1c1013'; c.lineWidth = 5; c.lineJoin = 'round'; for (const [x, y, a, b] of P) { ell(c, x, y, a, b); c.stroke(); } rr(c, 27, 9, 46, 19, 4); c.stroke(); for (const [x, y, a, b, k] of P) { ell(c, x, y, a, b, k); curve(c, x - a * 0.5, y - b * 0.5, x - a * 0.1, y - b * 0.86, x + a * 0.4, y - b * 0.6, light(k, 0.6), 3.4); } ['#ff9ac0', '#ffbd80', '#ffe07a', '#a9e0a0', '#8fd3f4', '#c9b2f2'].forEach((k, i) => rr(c, 27 + i * 7.67, 10, 8, 14, 1, k)); rr(c, 27, 21, 46, 7, 3, '#ffc62e'); star(c, 50, 23.5, 8, '#fff'); star(c, 50, 23.5, 5.4, '#f0536e'); star(c, 77, -5, 6.5, '#fff', 4, 0.3); star(c, 22, -4, 4.5, '#fff', 4, 0.3); break; }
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
function mouth(c, mood, y = 0, k = '#7c2233') {
  if (mood >= 2) { c.beginPath(); c.moveTo(41, 67 + y); c.quadraticCurveTo(50, 84 + y, 59, 67 + y); c.closePath(); c.fillStyle = k; c.fill(); ell(c, 50, 74 + y, 4, 2.6, '#ff8a9a'); }
  else if (mood === 1) curve(c, 43, 69 + y, 50, 76 + y, 57, 69 + y, k, 2.8);
  else if (mood === 0) line(c, [[45, 72 + y], [55, 72 + y]], k, 2.8);
  else curve(c, 43, 75 + y, 50, 68 + y, 57, 75 + y, k, 2.8);
}
// a man's head: the same size, with a straight jaw and a broad chin
const jaw = c => { c.beginPath(); c.moveTo(19, 50); c.bezierCurveTo(17, 11, 83, 11, 81, 50); c.lineTo(80, 68); c.bezierCurveTo(79, 80, 70, 90, 60, 91); c.lineTo(40, 91); c.bezierCurveTo(30, 90, 21, 80, 20, 68); c.closePath(); };
// short back and sides for him, with sideburns: the round cap of hair looks like a bob on a square head
function manHair(c, g) {
  const k = g.hairC, d = dark(k, 0.18); if (!['short', 'messy', 'pixie', 'long', 'bob', 'wavy', 'bun', 'pony', 'braid', 'pigtail', 'spiky', 'buzz'].includes(g.hair)) return frontHair(c, g);
  c.fillStyle = d; for (const q of [-1, 1]) { const X = x => 50 + q * x; c.beginPath(); c.moveTo(X(32.5), 30); c.lineTo(X(33), 55); c.lineTo(X(30.5), 61); c.lineTo(X(27), 60); c.lineTo(X(26.5), 42); c.lineTo(X(20), 30); c.closePath(); c.fill(); } // sides
  if (g.hair === 'buzz') { c.beginPath(); c.moveTo(17.5, 44); c.bezierCurveTo(14, 8, 86, 8, 82.5, 44); c.lineTo(73.5, 42); c.lineTo(70, 34); c.lineTo(30, 34); c.lineTo(26.5, 42); c.closePath(); c.fillStyle = k; c.fill(); return; }
  if (g.hair === 'spiky') return poly(c, [[17.5, 42], [19, 20], [28, 23], [33, 8], [42, 17], [51, 4], [58, 16], [70, 8], [71, 21], [82, 20], [82.5, 42], [74, 40], [69, 32], [58, 35], [46, 31], [33, 35], [26, 41]], k);
  // a crew cut: flat on top, straight across the forehead
  if (g.hair === 'pixie') { c.beginPath(); c.moveTo(17.5, 42); c.bezierCurveTo(16, 26, 18, 14, 26, 11); c.quadraticCurveTo(50, 4, 74, 11); c.bezierCurveTo(82, 14, 84, 26, 82.5, 42); c.lineTo(75, 40); c.lineTo(71, 31); c.quadraticCurveTo(50, 27, 29, 31); c.lineTo(25, 40); c.closePath(); c.fillStyle = k; c.fill(); return curve(c, 33, 16, 50, 12, 67, 16, light(k, 0.24), 3); }
  c.beginPath(); c.moveTo(17.5, 42); c.bezierCurveTo(14, 26, 20, 13, 36, 11); c.bezierCurveTo(50, 3, 78, 5, 82, 22); c.lineTo(82.5, 42); c.lineTo(75, 40); c.quadraticCurveTo(74, 32, 68, 29); c.bezierCurveTo(54, 35, 40, 34, 31, 31); c.quadraticCurveTo(27, 34, 26, 41); c.closePath(); c.fillStyle = k; c.fill();
  curve(c, 32, 24, 46, 26, 66, 16, light(k, 0.24), 3); curve(c, 38, 17, 50, 18, 62, 11, light(k, 0.24), 2.4);
  if (g.hair === 'messy' && !g.extra?.includes('cap')) for (const [x, y, a] of [[31, 15, -0.7], [43, 10, -0.25], [56, 8, 0.25], [69, 12, 0.8]]) ell(c, x, y, 4.4, 9, k, a);
}
function man(c, g) {
  backHair(c, g); c.save(); c.translate(-7, 0); c.scale(1.14, 1); body(c, g.cloth, g.extra, g.kid); c.restore();
  if (g.apron) { // a straight work apron with a pocket
    c.beginPath(); c.moveTo(30, 106); c.lineTo(70, 106); c.quadraticCurveTo(72, 118, 82, 124); c.lineTo(82, 152); c.lineTo(18, 152); c.lineTo(18, 124); c.quadraticCurveTo(28, 118, 30, 106); c.closePath(); c.fillStyle = g.apron; c.fill();
    line(c, [[32, 108], [35, 92]], g.apron, 5); line(c, [[68, 108], [65, 92]], g.apron, 5); const h = light(g.apron, 0.72); for (const x of [40, 60]) line(c, [[50, 116], [x > 50 ? 56 : 45, 125]], h, 1.8); ell(c, 44.5, 127, 4.6, 4.6, h); ell(c, 56, 127, 4.6, 4.6, h); }
  rr(c, 34, 80, 32, 19, 8, dark(g.skin, 0.16)); const wrap = g.hair === 'scarf', chin = () => { if (!wrap) return jaw(c); c.beginPath(); c.ellipse(50, 56, 31, 34, 0, 0, TAU); }; if (!wrap) for (const x of [18.5, 81.5]) ell(c, x, 57, 6, 8.5, dark(g.skin, 0.06));
  chin(); c.fillStyle = g.skin; c.fill(); const has = q => g.extra?.includes(q), k = g.hairC || '#6e4329';
  // a shaven chin still has a shadow
  c.save(); chin(); c.clip(); if (!has('beard')) { c.globalAlpha = has('stubble') ? 0.3 : 0.07; c.beginPath(); c.moveTo(16, 60); c.lineTo(23, 62); c.bezierCurveTo(28, 71, 36, 65, 50, 65); c.bezierCurveTo(64, 65, 72, 71, 77, 62); c.lineTo(84, 60); c.lineTo(84, 96); c.lineTo(16, 96); c.closePath(); c.fillStyle = has('stubble') ? k : '#3a2a30'; c.fill(); }
  else { c.beginPath(); c.moveTo(16, 54); c.lineTo(23, 56); c.bezierCurveTo(27, 70, 36, 64, 50, 64); c.bezierCurveTo(64, 64, 73, 70, 77, 56); c.lineTo(84, 54); c.lineTo(84, 96); c.lineTo(16, 96); c.closePath(); c.fillStyle = k; c.fill(); } c.restore();
  if (has('beard')) { c.beginPath(); c.moveTo(21, 72); c.bezierCurveTo(22, 90, 34, 98, 50, 98); c.bezierCurveTo(66, 98, 78, 90, 79, 72); c.closePath(); c.fillStyle = k; c.fill(); ell(c, 50, 73, 11.5, 6, g.skin); }
  curve(c, 45.5, 61.5, 50, 65.5, 54.5, 61.5, dark(g.skin, 0.32), 2.8);
  // a cap or a hat sits right on the head, so the hair on top stays under it
  if (['cap', 'hat', 'beret', 'toadstool', 'froggy', 'lolly', 'ranch', 'dino'].some(has) && g.hair !== 'bald') { c.save(); c.beginPath(); c.ellipse(50, 54, 33.5, 35, 0, 0, TAU); c.clip(); manHair(c, g); c.restore(); } else manHair(c, g); extras(c, g);
}
function human(c, g) {
  if (g.sex === 'm') return man(c, g);
  backHair(c, g); body(c, g.cloth, g.extra, g.kid);
  if (g.apron) { c.beginPath(); c.moveTo(32, 100); c.lineTo(68, 100); c.lineTo(78, 152); c.lineTo(22, 152); c.closePath(); c.fillStyle = g.apron; c.fill(); line(c, [[33, 101], [38, 90]], g.apron, 5); line(c, [[67, 101], [62, 90]], g.apron, 5); heart(c, 50, 122, 9, light(g.apron, 0.75)); }
  rr(c, 41, 78, 18, 20, 8, dark(g.skin, 0.14));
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
// both ears, each turned a little (l, r), for a pet that moves them
const ROOT = { bunny: [15, 32], cat: [20, 40], fox: [20, 40], raccoon: [20, 40], dog: [28, 34], panda: [22, 32], koala: [28, 44], bear: [20, 34], hamster: [20, 34], pig: [20, 44], owl: [20, 44] };
export const hasEars = a => a in ROOT;
export function ears(c, g, l = 0, r = 0) {
  const k = g.fur, d = dark(k, 0.18), a = g.animal, pink = '#f6a3ac'; if (!ROOT[a]) return; const [px, py] = ROOT[a];
  for (const s of [-1, 1]) {
    c.save(); c.translate(50 + s * px, py); c.rotate(s < 0 ? l : r); c.translate(-50 - s * px, -py); const x = q => 50 + s * q;
    if (a === 'bunny') { ell(c, x(16), 8, 10, 28, k, s * 0.16); ell(c, x(16), 10, 5, 20, pink, s * 0.16); }
    if (a === 'cat' || a === 'fox' || a === 'raccoon') { ear(c, s, [5, 34], [31, 1], [34, 54], a === 'raccoon' ? d : k); ear(c, s, [14, 32], [29, 12], [31, 40], a === 'fox' ? '#3a1822' : pink); }
    if (a === 'panda') ell(c, x(26), 26, 13, 13, '#3a3038');
    if (a === 'koala') { ell(c, x(35), 38, 19, 19, k); ell(c, x(35), 39, 12, 12, '#f4d9de'); }
    if (a === 'bear' || a === 'hamster') { ell(c, x(26), 26, 12, 12, k); ell(c, x(26), 27, 6.5, 6.5, a === 'bear' ? light(k, 0.6) : pink); }
    if (a === 'pig') ear(c, s, [5, 32], [37, 10], [34, 54], d); if (a === 'owl') ear(c, s, [4, 32], [35, 5], [34, 54], d);
    if (a === 'dog') ell(c, x(33), 52, 11, 25, d, s * -0.25);
    c.restore();
  }
}
export const blush = c => { for (const x of [24, 76]) ell(c, x, 66, 6, 4, 'rgba(240,80,100,.3)'); };
function animal(c, g) {
  const k = g.fur, d = dark(k, 0.18), pale = light(k, 0.6), a = g.animal, pink = '#f6a3ac';
  if (!g.bust) body(c, g.cloth);
  if (a !== 'dog' && !g.noears) ears(c, g);
  if (a === 'frog') for (const x of [32, 68]) { ell(c, x, 27, 14, 14, k); }
  ell(c, HX, 56, a === 'hamster' ? 38 : 35, 32, k);

  if (a === 'dog') { if (!g.noears) ears(c, g); ell(c, 50, 70, 17, 13, pale); ell(c, 50, 62, 6.5, 4.8, '#3a1822'); }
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
  if (a !== 'dog' || !g.noears) blush(c);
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
const DROP = { crown: 7, bow: 7, chef: 5, gold: 5, beret: 3, rainbow: 5, flower: 2, hat: 1, party: 4 }, SKULL = { hamster: [50, 56, 38, 32], frog: [50, 49, 35, 32] };
const MID = { bow: -20, flower: -21 };
export const skullOf = g => g.skull || SKULL[g.animal] || creatureOf(g.animal)?.skulls?.[g.animal] || [50, 56, 35, 32];
// lift = how much higher a hat has to sit on somebody with eyes near the top of the head
export function seat(c, g, hat, draw) { const [x, y, a, b] = skullOf(g), q = a / 35; c.save(); c.translate(x + (g.lift?.side?.[hat] || (g.animal === 'frog' && MID[hat]) || 0), y - b - (g.lift?.[hat] || (g.animal === 'frog' && MID[hat] ? 10 : 0)) + (DROP[hat] || 0) * q); c.scale(q, q); c.translate(-50, -24); draw(); c.restore(); }
// a frog's eyes sit on top of its head, so a hat goes behind them, and a bow or a flower between them
export function bulge(c, g, k) { if (g.extra?.some(e => e !== 'glasses')) for (const x of [32, 68]) { ell(c, x, 27, 14, 14, k); ell(c, x, 27, 9.5, 9.5, '#fff'); } }
export function dress(c, g) {
  for (const e of g.extra || []) {
    if (e === 'glasses') { const [x, y, z] = g.specs || [13 + (FACE_Y[g.animal]?.[1] || 0), 54 + (FACE_Y[g.animal]?.[0] || 0), 10]; for (const s of [-1, 1]) { c.beginPath(); c.arc(50 + s * x, y, z, 0, TAU); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(); c.strokeStyle = '#4a2030'; c.lineWidth = 2.6; c.stroke(); } line(c, [[50 - x + z, y - 1], [50 + x - z, y - 1]], '#4a2030', 2.6); }
    else if (e === 'headphones') { const [x, y, a, b] = g.phones || skullOf(g); c.beginPath(); c.ellipse(x, y, a + 1, b + 1.5, 0, Math.PI * 1.02, Math.PI * 1.98); c.strokeStyle = '#3b3340'; c.lineWidth = 5; c.stroke(); for (const s of [-1, 1]) rr(c, x + s * (a + 1) - 6, y - 10, 12, 22, 6, '#ff5d86'); }
    else seat(c, g, e, () => extras(c, { ...g, extra: [e] }, 18));
  }
}
// just the head of an animal, for the shop pet
export const critterHead = (c, g) => animal(c, { ...g, bust: true });
export function faceOf(c, g, mood, blink) { const [dy, w] = FACE_Y[g.animal] || [0, 0]; face(c, mood, blink, dy, w); }
export function eyesShut(c, g) { const [dy, w] = FACE_Y[g.animal] || [0, 0]; for (const x of [37 - w, 63 + w]) curve(c, x - 6, 53 + dy, x, 60 + dy, x + 6, 53 + dy, '#3a1822', 3); }
export function mouthOf(c, g, mood) { if (!['duck', 'owl', 'penguin', 'parrot'].includes(g.animal)) mouth(c, mood, g.animal === 'pig' || g.animal === 'koala' ? 8 : 3); }

// what the creatures of js/shops/ may borrow for their drawings
const KIT = { body, ear, extras, mouth, face };
// what a visitor needs to breathe or wear in a strange place: true = the bubble for space, or a drawing of the shop itself
export const airOf = (town, g) => { if (town === 'space') return g.animal !== 'alien'; const b = shopOf(town), q = g.extra?.some(e => ['pearls', 'wreath', 'toadstool', 'froggy', 'cloud', 'lolly', 'ringer', 'ranch', 'dino', 'hearts'].includes(e)) ? { ...g, extra: [...g.extra, 'hat'] } : g; return !!b?.aura && !(b.creature && creatureOf(g.animal) === b.creature) && ((c, t) => b.aura(c, q, g.town !== town, t)); };

// is there room for one more hat? Some shops put something on the heads of their guests, and some creatures bring their own. Only the drawings know, so look at them
const bares = new Map(), CROWN = [[34, -14, 32, 38, 40], [42, -8, 22, 20, 90]];
export function bare(town, g) {
  const key = town + g.id; if (bares.has(key)) return bares.get(key); const air = airOf(town, g), B = creatureOf(g.animal); let ok = air !== true && !B?.hatted?.includes(g.animal);
  for (const [f, [x, y, w, h, most]] of [[typeof air === 'function' && (c => air(c, 0)), CROWN[0]], [B && (c => B.body(c, g, KIT)), CROWN[1]]]) if (f && ok) { const v = document.createElement('canvas'), c = v.getContext('2d', { willReadFrequently: true }); v.width = w; v.height = h; c.translate(-x, -y); f(c); const D = c.getImageData(0, 0, w, h).data; let n = 0; for (let i = 3; i < D.length; i += 4) n += D[i] > 90; ok = n < most; }
  bares.set(key, ok); return ok;
}

const cache = new Map();
// over = one more thing on top of the head, drawn along with every move: the paper hat of a party
export function person(c, g, x, footY, h, mood = 1, t = 0, bob = 1, air = false, over = null) {
  const s = h / 150, key = g.id + '|' + (g.rev || '') + '|' + Math.round(h);
  let sp = cache.get(key);
  if (!sp) { if (cache.size > 160) cache.clear(); sp = sprite(116 * s, 176 * s, Math.min(3, window.devicePixelRatio || 2), q => { q.scale(s, s); q.translate(8, 24); const B = creatureOf(g.animal); B ? B.body(q, g, KIT) : (g.animal === 'alien' ? alien : g.animal ? animal : human)(q, g); }); sp.seed = seedOf(String(g.id)); cache.set(key, sp); }
  // everybody breathes, shifts their weight, blinks and jumps for joy in their own time
  const S = sp.seed, own = hash(S, 1), wob = bob ? breath(t + own * 9, (g.kid ? 1.7 : 2.4) + own * 1.1, S) * 1.3 * bob : 0, lean = bob ? aim(t, 2.8 + own * 2.4, S, 1, 5) * 0.016 * bob : 0; let jump = mood >= 2 && !bob ? Math.abs(Math.sin(t * 7)) * 7 * s : 0, land = 0;
  if (mood >= 2 && bob) { const q = t / ((g.kid ? 0.36 : 0.42) + own * 0.12) + own, n = Math.floor(q), u = (q - n - 0.2) / 0.8; if (u > 0) jump = (hash(n, S) < 0.2 ? 1.5 : 5 + 4 * hash(n, S + 1)) * 4 * u * (1 - u) * s; else land = Math.sin((q - n) / 0.2 * Math.PI); }
  c.save(); c.translate(x, footY - jump); if (lean) c.transform(1, 0, lean, 1, 0, 0); c.scale(1 - wob * 0.006 + land * 0.025, 1 + wob * 0.012 - land * 0.04);
  c.drawImage(sp, -58 * s, -174 * s, sp.w, sp.h);
  c.scale(s, s); c.translate(-50, -150);
  const [dy, w] = FACE_Y[g.animal] || [0, 0], blink = !!bob && blinks(t, 3 + own * 1.8, S);
  // visitors from Earth need a bubble to breathe in, and that goes over everything else
  const end = () => {
    over?.(c, g); if (typeof air === 'function') air(c, t); else if (air) { c.beginPath(); c.ellipse(50, 47, 45, 46, 0, 0, TAU); c.fillStyle = 'rgba(190,235,255,.2)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.stroke(); curve(c, 16, 38, 20, 18, 36, 11, 'rgba(255,255,255,.9)', 5); rr(c, 27, 88, 46, 9, 4.5, '#cfd6e4'); }
    c.restore();
  };
  if (g.animal === 'alien') { alienFace(c, g, mood, blink); return end(); }
  const B = creatureOf(g.animal); if (B) { B.face(c, g, mood, blink, KIT, t); return end(); }
  face(c, mood, blink, dy, w);
  if (g.sex === 'f') for (const s of [-1, 1]) { const x = 50 + s * 13, y = mood >= 2 ? 54 : 51; line(c, [[x + s * 3.4, y - 1], [x + s * 8, y - 4]], '#3a1822', 2); line(c, [[x + s * 4, y + 1.6], [x + s * 9, y + 0.4]], '#3a1822', 2); }
  if (g.sex === 'm' && mood >= 0) for (const s of [-1, 1]) line(c, [[50 + s * 7, 44], [50 + s * 15, 42.4], [50 + s * 20, 44.4]], dark(g.hairC || '#3a1822', 0.3), 4.6);
  if (!['duck', 'owl', 'penguin'].includes(g.animal)) mouth(c, mood, g.animal ? (g.animal === 'pig' || g.animal === 'koala' ? 8 : 3) : g.sex === 'm' ? 2 : 0, g.sex === 'm' ? '#5a2a26' : undefined);
  end();
}
export function portrait(g, size = 72, mood = 1) {
  return sprite(size, size, Math.min(3, window.devicePixelRatio || 2), c => { const tall = g.animal === 'bunny' || creatureOf(g.animal)?.tall || /[ahtrc]/.test(g.look || '') || g.extra?.some(e => e === 'chef' || e === 'gold' || e === 'rainbow' || e === 'crown' || e === 'party'); person(c, g, size / 2, size * (tall ? 1.46 : 1.52), size * (tall ? 1.24 : 1.42), mood, 1, 0); });
}
export const flushPeople = () => cache.clear();
export { star };
