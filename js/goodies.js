// The goodies: small helpers bought in the shop and used up during an ordinary day or in Endless Rush. Never in the weekly challenge or a contest.
// part = what one costs, as a share of what a day brings in at her level, so they stay a real decision all game long. secs = how long it works
import { S, price } from './store.js';
import { TAU, ell, rr, poly, line, curve, star, coin, dark, sprite } from './draw.js';

export const GOODS = {
  cookies: { name: 'Free samples', part: 0.1, text: 'Everyone waiting cheers up a lot', nope: 'Nobody is waiting' },
  flash: { name: 'Flash bake', part: 0.12, text: 'Everything in the ovens is ready at once', nope: 'Nothing is baking' },
  tips: { name: 'Tip fever', part: 0.16, secs: 45, text: 'Tips are doubled for 45 seconds', nope: 'Already working' },
  song: { name: 'Music box', part: 0.14, secs: 40, text: 'For 40 seconds, everybody\'s patience lasts twice as long', nope: 'Already working' },
  auto: { name: 'Smart ovens', part: 0.18, secs: 30, text: 'For 30 seconds, ovens switch off by themselves the moment a bake is just right', nope: 'Already working' },
  freeze: { name: 'Time freeze', part: 0.24, secs: 15, text: 'For 15 seconds the clock, the customers and any trouble stand still. You and your ovens do not', nope: 'Already working' },
  whistle: { name: 'Lucky whistle', part: 0.2, text: 'Whatever is going wrong in the shop is over at once: fires, thieves, power cuts and all the rest', nope: 'Nothing is wrong' },
  boxes: { name: 'Express boxes', part: 0.3, text: 'The three most impatient customers get their order right away. They tip and teach at most 75%, less the longer they waited, and do not count for goals or stars', nope: 'Nobody to box for' },
};
export const MOST = 9;
// a day brings in more as she grows, and stops growing around level 40
export const goodyPrice = k => price(Math.round(GOODS[k].part * (240 + 45 * Math.min(S.lvl, 40)) / 5) * 5);
export const have = k => Math.max(0, Math.min(MOST, S.bag[k] | 0));
export const inBag = () => Object.keys(GOODS).filter(k => have(k));
export const goodiesOpen = () => S.learn >= 3;

const ART = {
  cookies: c => { ell(c, 0, 20, 40, 13, '#c98aa0'); ell(c, 0, 16, 40, 13, '#fff'); ell(c, 0, 15, 30, 8, '#ffe3ea'); for (const [x, y] of [[-17, 8], [15, 9], [-1, -4]]) { ell(c, x, y + 3, 16, 14, '#a9682f'); ell(c, x, y, 16, 14, '#e0a052'); for (const [a, b] of [[-6, -4], [5, -5], [0, 3], [8, 3], [-8, 4]]) ell(c, x + a, y + b, 2.6, 2.3, '#5b3018'); } heart(c); },
  flash: c => { poly(c, [[8, -42], [-28, 6], [-4, 6], [-12, 42], [28, -10], [4, -10], [18, -42]], '#b8431f'); poly(c, [[8, -39], [-24, 4], [0, 4], [-8, 36], [24, -8], [0, -8], [14, -39]], '#ffb02e'); line(c, [[6, -30], [-10, -6]], '#fff2b0', 4); },
  tips: c => { rr(c, -24, -16, 48, 54, 11, '#a9cfe4'); rr(c, -21, -13, 42, 48, 9, '#e3f4fb'); for (const [x, y] of [[-9, 26], [9, 27], [0, 15], [-10, 8], [11, 9]]) coin(c, x, y, 9); rr(c, -27, -22, 54, 10, 4, '#7fb0cc'); coin(c, 0, -32, 11); for (const s of [-1, 1]) star(c, s * 33, -22, 8, '#ffc62e', 4, 0.35); },
  song: c => { rr(c, -34, 2, 68, 36, 6, '#a8563c'); rr(c, -34, -1, 68, 35, 6, '#c97250'); rr(c, -26, 7, 52, 19, 4, '#ffe0b0'); for (const x of [-18, -9, 0, 9, 18]) rr(c, x - 1.5, 10, 3, 13, 1, '#c98a55'); poly(c, [[-34, -1], [34, -1], [28, -20], [-28, -20]], '#8d4f2c'); poly(c, [[-28, -4], [28, -4], [24, -17], [-24, -17]], '#ffb3c8'); line(c, [[34, 16], [42, 16], [42, 6]], '#f2c45c', 4); ell(c, 42, 4, 4.5, 4.5, '#e0405b'); for (const [x, y, k] of [[-14, -30, '#7a4fb5'], [14, -36, '#e0405b']]) { ell(c, x, y, 6, 4.6, k, -0.3); line(c, [[x + 5, y - 1], [x + 5, y - 16], [x + 13, y - 12]], k, 3); } },
  auto: c => { rr(c, -34, -32, 68, 68, 12, '#b8405a'); rr(c, -34, -35, 68, 68, 12, '#e6667b'); for (const x of [-18, -6]) ell(c, x, -24, 3.6, 3.6, '#fff'); rr(c, -26, -14, 52, 38, 8, '#ffb45c'); ell(c, 12, 8, 22, 22, '#fff'); ell(c, 12, 8, 18.5, 18.5, '#4faa48'); line(c, [[3, 8], [10, 15], [22, 0]], '#fff', 5.5); },
  freeze: c => { for (const y of [-38, 32]) rr(c, -25, y, 50, 9, 4, '#3f6fb5'); poly(c, [[-19, -29], [19, -29], [4, 1], [19, 32], [-19, 32], [-4, 1]], '#d6f0fb'); poly(c, [[-13, -17], [13, -17], [0, 3]], '#6db7e4'); poly(c, [[-15, 32], [15, 32], [0, 16]], '#6db7e4'); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; line(c, [[24 - Math.cos(a) * 14, 2 - Math.sin(a) * 14], [24 + Math.cos(a) * 14, 2 + Math.sin(a) * 14]], '#3f7fb0', 7); } for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; line(c, [[24 - Math.cos(a) * 14, 2 - Math.sin(a) * 14], [24 + Math.cos(a) * 14, 2 + Math.sin(a) * 14]], '#fff', 3.6); } },
  whistle: c => { ell(c, -8, 12, 25, 24, '#d99a1f'); rr(c, -10, -13, 50, 21, 5, '#d99a1f'); ell(c, -8, 9, 25, 24, '#ffc93e'); rr(c, -10, -16, 50, 21, 5, '#ffc93e'); rr(c, 6, -16, 11, 12, 2, '#8a5a12'); ell(c, -8, 10, 12, 11.5, '#fff0b8'); star(c, -8, 10, 8, '#e0405b'); c.beginPath(); c.arc(-32, -10, 7, 0, TAU); c.strokeStyle = '#d99a1f'; c.lineWidth = 4; c.stroke(); for (const [a, b, d, e] of [[2, -24, -2, -37], [14, -24, 16, -39], [26, -24, 33, -35]]) line(c, [[a, b], [d, e]], '#5fb7e0', 4.5); },
  boxes: c => { for (const [x, y, k] of [[-18, 14, '#ff9db0'], [18, 14, '#9ad7c9'], [0, -16, '#ffd98a']]) { rr(c, x - 17, y - 13, 34, 28, 5, dark(k, 0.18)); rr(c, x - 17, y - 15, 34, 27, 5, k); c.fillStyle = '#e0405b'; c.fillRect(x - 3, y - 15, 6, 27); for (const s of [-1, 1]) ell(c, x + s * 6, y - 17, 6, 4, '#e0405b', s * 0.4); } },
};
function heart(c) { c.beginPath(); c.moveTo(0, -20); c.bezierCurveTo(-20, -32, -10, -44, 0, -35); c.bezierCurveTo(10, -44, 20, -32, 0, -20); c.fillStyle = '#e0405b'; c.fill(); }
export const drawGoody = (c, k, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); ART[k](c); c.restore(); };
export const goodyPic = (k, z) => sprite(z, z, 3, c => drawGoody(c, k, z / 2, z / 2, z / 100));
// the paper bag she carries them in
export function bag(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.arc(0, -11, 6.5, Math.PI, TAU); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); poly(c, [[-11, -10], [11, -10], [13, 11], [-13, 11]], '#fff'); curve(c, -4, 3, 0, 7, 4, 3, '#8f6cc0', 2.2); for (const q of [-5, 5]) ell(c, q, -2, 1.7, 2.1, '#8f6cc0'); c.restore(); }
