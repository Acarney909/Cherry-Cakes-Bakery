// How every pet moves. js/pet.js draws them; this file only says where the head, the ears, the tail and the rest are at a given second.
// Each one has its own rhythm: how it breathes, how long it looks at something, what it does out of boredom, how it walks and what its trick is.
// Nothing runs on one steady wave. A move has a wind-up, a quick part and a slow way back, and whatever hangs loose (ears, tail, eyes on stalks) comes a moment later.
import { lim, soft, hash, seedOf, sway, spring, ring, hold, track, slot, aim, blinks, breath, glide } from './motion.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
// x, y: the whole pet to the side and up. lean: the top goes to the side, the feet stay. rot: tips over. sq: stretched (above 1) or squashed. br: breath, -1 to 1
// hx, hy, hr: the head. lx, ly: where the eyes look, -1 to 1. e1, e2: each ear outwards, er: both the same way. tail, tip: the tail and its end. p1, p2: a front paw off the ground
// open: the mouth, -> 1. shut: eyes closed. nose: a sniff. The rest is for one kind: tuck (into the shell), curl and roll (worm), bunch (worm, 0 to 1), wing (parrot), nib (squirrel's paws), k1, k2 (crab's claws, 0 shut to 1 wide), s1, s2 (crab's eyes), fx, fy (fly in the air), fly (parrot's wings spread, a frog's legs stretched). spin (turns around, 0 to 1), near (the fish: 1 close to the glass, -1 at the back), puff (a frog's throat), w1, w2 (one eye shut), tug, bug (its tongue out, and how far the fly has come). hide (the raccoon's tail in front of him: 1 up to the nose, 2 over the eyes), cook (a cookie in his hands), dip (one hand in the bag), sink (the axolotl under water), face (the little dinosaur turning round, in half turns), egg (his eggshell, 0 on the counter to 1 on his head), gust (a sneeze on its way, 0 to 1), daze (stars around the head), wide (big round eyes). lag, drop: how far behind loose things are, to the side and down
const zero = () => ({ x: 0, y: 0, lean: 0, rot: 0, sq: 1, br: 0, hx: 0, hy: 0, hr: 0, lx: 0, ly: 0, e1: 0, e2: 0, er: 0, tail: 0, tip: 0, p1: 0, p2: 0, open: 0, shut: 0, nose: 0, tuck: 0, curl: 0, roll: 0, bunch: 0, wing: 0, nib: 0, k1: 0, k2: 0, s1: 0, s2: 0, fx: 0, fy: 0, fly: 0, spin: 0, near: 0, puff: 0, w1: 0, w2: 0, tug: 0, bug: 0, hide: 0, cook: 0, dip: 0, sink: 0, face: 0, egg: 0, gust: 0, daze: 0, wide: 0, lag: 0, drop: 0 });
const KEYS = Object.keys(zero()), clear = P => { for (let i = 0; i < KEYS.length; i++) P[KEYS[i]] = 0; P.sq = 1; }, calm = (P, w) => { for (let i = 0; i < KEYS.length; i++) P[KEYS[i]] *= w; P.sq += 1 - w; };

// ---- little things to do while nothing happens: [seconds, what]. r is a lucky number, so left and right take turns
// 1 between two moments, with soft edges: for things that go in little rushes
const rush = (a, from, to) => hold(a - from, 0.05, to - from - 0.1, 0.05);
const DO = {
  flick: [0.6, (P, a, r) => { const e = hold(a, 0.05, 0.02, 0.13) + 0.65 * hold(a - 0.24, 0.05, 0, 0.16); if (r < 0.5) P.e1 += e * 0.45; else P.e2 += e * 0.45; }],
  tilt: [2, (P, a, r) => { const e = spring(a, 1.4, 6) - soft((a - 1.3) / 0.6), s = r < 0.5 ? -1 : 1; P.hr += s * 0.19 * e; P.hx += s * 3 * e; P.e1 += 0.12 * e; }],
  shift: [2.3, (P, a, r) => { const e = spring(a, 1.1, 5) - soft((a - 1.5) / 0.75), s = r < 0.5 ? -1 : 1; P.lean += s * 0.075 * e; P.sq -= 0.03 * hold(a, 0.16, 0, 0.3) + 0.02 * hold(a - 1.5, 0.3, 0, 0.4); P.hr -= s * 0.04 * e; P.tail += s * 5 * e; }],
  yawn: [2.4, (P, a) => { const e = track(a, [0, 0, 0.75, 1, 1.25, 1, 1.45, 0]); P.open += Math.max(0, e * 1.1 - 0.1); P.shut += a > 0.3 && a < 1.65 ? 1 : 0; P.hr -= 0.12 * e; P.hy -= 4 * e; P.sq += 0.04 * e; P.e1 += 0.3 * e; P.e2 += 0.3 * e; P.hr += ring(a - 1.55, 5, 6) * 0.12; }],
  sniff: [1.9, (P, a, r) => { const e = hold(a, 0.2, 1.1, 0.5), b = a > 0.25 && a < 0.7 ? 1 : a > 0.95 && a < 1.25 ? 1 : 0; P.hr -= 0.09 * e * (r < 0.5 ? 1 : -1); P.hy -= 3 * e; P.hy += b * sin(a * 46) * 1.1; P.nose += b * sin(a * 46); P.ly -= 0.5 * e; }],
  shake: [1.5, (P, a) => { P.hr += ring(a - 0.18, 5.2, 3.4) * 0.3 - hold(a, 0.16, 0, 0.1) * 0.1; P.lean += ring(a - 0.22, 5.2, 4) * 0.035; P.shut += a > 0.14 && a < 0.8 ? 1 : 0; }],
  scratch: [2, (P, a) => { const e = hold(a, 0.28, 1.1, 0.4), b = rush(a, 0.35, 0.8) + rush(a, 0.98, 1.38); P.hr += 0.22 * e; P.p2 += e * 0.75 + b * sin(a * 50) * 0.22; P.hr += b * sin(a * 50) * 0.025; P.shut += b > 0.5 ? 1 : 0; P.lean -= 0.05 * e; }],
  lick: [2.9, (P, a) => { const e = hold(a, 0.3, 1.9, 0.45), b = a - 0.4; P.p1 += e; P.hr -= 0.14 * e; P.hy += 7 * e; P.hx -= 3 * e; if (b > 0 && b < 1.8) { const k = b < 0.62 ? b / 0.62 : b < 1.05 ? (b - 0.62) / 0.43 : (b - 1.05) / 0.75; P.hy += track(k, [0, 0, 0.35, 4, 1, 0]); P.hr += track(k, [0, 0, 0.5, -0.05, 1, 0]); P.shut = 1; } }],
  swish: [1.8, (P, a, r) => { const s = r < 0.5 ? -1 : 1; P.tail += s * (spring(a, 1.2, 4) * 17 - soft((a - 0.7) / 0.9) * 17) - s * hold(a - 0.75, 0.12, 0, 0.35) * 14; }],
  wag: [2.2, (P, a) => { P.tail += sin(a * 21 + sin(a * 3) * 1.2) * 15 * hold(a, 0.25, 1.1, 0.8) * (0.7 + 0.3 * sin(a * 5)); P.lean += sin(a * 21 - 0.6) * 0.012 * hold(a, 0.3, 0.9, 0.7); }],
  hop: [1, (P, a) => { leap(P, a - 0.05, 0.13, 0.3, 11); }],
  bow: [2.6, (P, a) => { const e = track(a, [0, 0, 0.55, 1, 1.35, 1, 1.75, 0]); P.sq -= 0.11 * e; P.hy += 10 * e; P.hx -= 6 * e; P.lean -= 0.09 * e; P.sq += ring(a - 1.6, 2, 5) * 0.06; P.tail += 6 * e; P.shut += a > 0.5 && a < 1.3 ? 1 : 0; }],
  nodoff: [3.2, (P, a) => { const e = track(a, [0, 0, 1.1, 0.55, 1.35, 0.5, 2.05, 1, 2.17, -0.25, 2.6, 0]); P.hy += 11 * e; P.hr += 0.13 * e; P.shut += (a > 0.6 && a < 1.15) || (a > 1.45 && a < 2.08) ? 1 : 0; P.e1 += 0.2 * lim(e); P.e2 += 0.2 * lim(e); }],
  ruffle: [1.7, (P, a) => { const e = hold(a, 0.3, 0.1, 0.9); P.br += 1.6 * e; P.hy += 3 * hold(a, 0.25, 0.1, 0.3); P.lean += ring(a - 0.3, 6.5, 3.6) * 0.07; P.hr -= ring(a - 0.36, 6.5, 3.6) * 0.11; P.tail += ring(a - 0.5, 7, 3) * 12; P.wing += ring(a - 0.3, 6.5, 3) * 0.35; P.shut += a > 0.3 && a < 0.75 ? 1 : 0; }],
  far: [2.4, (P, a, r) => { const s = r < 0.5 ? -1 : 1, e = track(a, [0, 0, 0.1, -0.06, 0.34, 1, 1.5, 1.04, 2.1, 0]); P.hr += s * 0.62 * e; P.hx += s * 5 * e; P.hy += 3 * Math.abs(e); P.lx += s * 0.5 * e; }],
  peer: [2, (P, a, r) => { const e = spring(a, 1.5, 6) - soft((a - 1.2) / 0.6), s = r < 0.5 ? -1 : 1; P.hy -= 6 * e; P.hx += s * 7 * e; P.lx += s * 0.7 * e; P.sq += 0.03 * e; P.e1 -= 0.12 * e; P.e2 -= 0.12 * e; }],
  rock: [2.6, (P, a, r) => { const s = r < 0.5 ? -1 : 1; P.lean += s * (track(a, [0, 0, 0.45, 0.13, 0.7, 0.12, 1.25, -0.1, 1.5, -0.09, 2.2, 0])); P.hr += s * track(a, [0, 0, 0.6, -0.08, 1.4, 0.07, 2.3, 0]); }],
  bob: [1.5, (P, a) => { const e = hold(a, 0.07, 0.04, 0.2) + hold(a - 0.36, 0.07, 0.04, 0.2) + 0.7 * hold(a - 0.9, 0.09, 0.03, 0.3); P.hy += 6 * e; P.hx -= 3 * e; }],
  rub: [2.2, (P, a) => { const b = rush(a, 0.1, 0.75) + rush(a, 0.95, 1.3) + rush(a, 1.6, 2), e = hold(a, 0.2, 1.6, 0.35); P.nib += b * sin(a * 40) * 1.4 * e; P.p1 += b * (0.35 + 0.3 * sin(a * 33)) * e; P.p2 += b * (0.35 - 0.3 * sin(a * 33)) * e; P.hy += 3 * e; P.ly += 0.7 * e; }],
  nibble: [2.3, (P, a) => { const b = rush(a, 0, 0.6) + rush(a, 0.85, 1.2) + rush(a, 1.6, 2.05), e = hold(a, 0.12, 1.8, 0.35); P.nib += (-3 + b * sin(a * 52) * 1.7) * e; P.hy += (3 + b * sin(a * 52 + 1) * 0.9) * e; P.ly += 0.4 * e; }],
  whisk: [1.4, (P, a) => { P.tail += 34 * hold(a, 0.07, 0.03, 0.24) + 28 * hold(a - 0.3, 0.07, 0.03, 0.22) + 40 * hold(a - 0.75, 0.08, 0.08, 0.45); }],
  still: [1.6, (P, a) => { const e = hold(a, 0.08, 1, 0.4); P.sq += 0.045 * e; P.hy -= 4 * e; P.e1 -= 0.15 * e; P.e2 -= 0.15 * e; P.br *= 1 - e; }],
  crane: [3.4, (P, a, r) => { const s = r < 0.5 ? -1 : 1, e = track(a, [0, 0, 1.1, 1, 2, 1, 3.2, 0]); P.hx -= 8 * e; P.hy -= 6 * e; P.hr += s * 0.12 * track(a, [0.6, 0, 1.4, 1, 1.9, 0.9, 2.8, 0]); }],
  duckin: [2.4, (P, a) => { P.tuck += track(a, [0, 0, 0.16, 0.42, 0.9, 0.42, 1.3, 0.26, 1.55, 0.28, 2.3, 0]); }],
  snap: [1.6, (P, a, r) => { const u = snip(a - 0.1), v = snip(a - (r < 0.6 ? 0.42 : 0.3)); P.k1 += r < 0.5 ? u : v; P.k2 += r < 0.5 ? v : u; }],
  snap1: [1.1, (P, a, r) => { const u = snip(a - 0.1); if (r < 0.5) P.k1 += u; else P.k2 += u; }],
  tap: [1.2, (P, a) => { P.p1 += hold(a, 0.07, 0.02, 0.08) + hold(a - 0.24, 0.07, 0.02, 0.08) + hold(a - 0.62, 0.07, 0.02, 0.1); }],
  // the mushroom: hums a little song, bows to say hello, listens to its clover. It has no arms and no hands, and its cap never leaves its head
  hum: [3.2, (P, a, r) => { const s = r < 0.5 ? -1 : 1, e = track(a, [0, 0, 0.3, 1, 0.62, 0.9, 1, -0.9, 1.3, -0.8, 1.72, 0.75, 2, 0.6, 2.35, -0.4, 3.1, 0]) * s; P.hr += e * 0.13; P.sq -= 0.025 * (hold(a - 0.12, 0.12, 0, 0.26) + hold(a - 0.8, 0.12, 0, 0.26) + hold(a - 1.5, 0.12, 0, 0.26)); P.shut += a > 0.35 && a < 2.1 ? 1 : 0; }],
  hello: [2.2, (P, a, r) => { const s = r < 0.5 ? -1 : 1, e = hold(a, 0.24, 0.14, 0.26) + 0.7 * hold(a - 0.76, 0.18, 0.12, 0.34); P.hr += s * 0.13 * e; P.sq -= 0.045 * e; P.lx += s * 0.4 * e; P.shut += e > 0.6 ? 1 : 0; P.sq += 0.03 * hold(a - 1.45, 0.08, 0, 0.3); }],
  // the axolotl waves with one tiny hand
  wave: [2.1, (P, a, r) => { const e = hold(a, 0.2, 1.2, 0.35), b = e * (0.85 + 0.22 * sin(a * 17 + sin(a * 5))); if (r < 0.5) P.p1 += b; else P.p2 += b; P.hr += (r < 0.5 ? 0.07 : -0.07) * e; }],
  low: [2, (P, a, r) => { const e = spring(a, 1.2, 5) - soft((a - 1.3) / 0.6); P.hr += 0.15 * e; P.lx += 0.8 * e; P.ly += 0.7 * e; }],
  // the frog: one eye after the other, a croak to itself, and a fly that comes by at the wrong moment
  winks: [1.3, (P, a, r) => { const u = hold(a - 0.1, 0.05, 0.1, 0.07), v = hold(a - 0.42, 0.05, 0.13, 0.08); P.w1 += r < 0.5 ? u : v; P.w2 += r < 0.5 ? v : u; }],
  croak: [1.9, (P, a) => { const e = hold(a, 0.25, 0.08, 0.2) + 1.15 * hold(a - 0.72, 0.2, 0.16, 0.35); P.puff += e * 0.75; P.hy -= 2.5 * e; P.sq += 0.02 * e; }],
  snack: [2.9, (P, a) => { P.bug += lim(a / 2.9); const w = soft((a - 0.25) / 0.3) * (1 - soft((a - 1.5) / 0.25)); P.lx += (-0.9 + 0.3 * sin(a * 7)) * w; P.ly += (-0.7 + 0.3 * sin(a * 5)) * w; P.hr += -0.07 * w; P.sq -= 0.06 * hold(a - 1, 0.3, 0.08, 0.06); P.tug += track(a, [1.4, 0, 1.47, 1, 1.52, 1, 1.68, 0]); P.hx -= 4 * hold(a - 1.38, 0.08, 0.05, 0.2); P.hy += 5 * hold(a - 1.72, 0.08, 0.05, 0.25); P.puff += 0.5 * hold(a - 1.8, 0.1, 0.05, 0.3); P.shut += a > 1.72 && a < 2.2 ? 1 : 0; }],
  // the raccoon from the shop: washes a cookie and has a proud look at it, washes his hands, peeks over his own tail, has a look in the bag
  wash: [3.3, (P, a) => { const e = hold(a, 0.22, 2.7, 0.3), b = rush(a, 0.35, 1.05) + rush(a, 1.2, 1.55) + rush(a, 1.7, 2.15); P.cook += e; P.nib += b * sin(a * 31 + sin(a * 5)) * 3; P.hy += (4 + b * sin(a * 31 + 1) * 0.8) * e * (1 - soft((a - 2.2) / 0.2)); P.ly += 0.9 * e; P.hr += 0.13 * hold(a - 2.25, 0.18, 0.45, 0.3); P.hy -= 3 * hold(a - 2.25, 0.18, 0.45, 0.3); }],
  soap: [2, (P, a) => { const b = rush(a, 0.12, 0.7) + rush(a, 0.9, 1.6), e = hold(a, 0.2, 1.4, 0.35); P.nib += b * sin(a * 37 + sin(a * 6)) * 3.4; P.hy += 3 * e; P.ly += 0.8 * e; P.lean += b * sin(a * 18) * 0.008; }],
  sneak: [2.8, (P, a, r) => { const s = r < 0.5 ? -1 : 1; P.hide += track(a, [0, 0, 0.18, -0.12, 0.5, 1.1, 0.6, 1, 2.05, 1, 2.45, 0]); const e = hold(a - 0.75, 0.14, 1, 0.2); P.lx += s * track(a, [0.75, 0, 0.88, 1, 1.3, 1, 1.4, -1, 1.85, -1, 2.05, 0]); P.hy -= 3 * e; P.hr += s * 0.05 * e; P.tail += ring(a - 0.55, 3, 2.6) * 6; }],
  rummage: [2.3, (P, a) => { const e = track(a, [0, 0, 0.35, 1, 1.5, 1, 1.9, 0]), b = rush(a, 0.45, 0.85) + rush(a, 1, 1.4); P.dip += e; P.hx -= 7 * e; P.hr -= 0.12 * e; P.hy += (4 + b * sin(a * 40) * 0.8) * e; P.lx -= e; P.ly += 0.6 * e; P.nib += b * sin(a * 40) * 2; }],
  // the axolotl: sinks until only the eyes are left and blubbers, comes up for a gulp of air, stretches a hand out of the cup
  lurk: [3.2, (P, a) => { const e = track(a, [0, 0, 0.7, 0.4, 0.9, 0.36, 2.3, 0.38, 2.62, -0.1, 2.85, 0.03, 3.2, 0]); P.sink += e; P.puff += hold(a - 0.8, 0.2, 1.1, 0.3); P.lx += track(a, [0.9, 0, 1.05, -0.8, 1.5, -0.8, 1.62, 0.8, 2.1, 0.8, 2.3, 0]); }],
  gulp: [1.7, (P, a) => { P.sink -= 0.14 * hold(a, 0.3, 0.12, 0.35); P.ly -= 0.8 * hold(a, 0.25, 0.35, 0.3); P.open += hold(a - 0.35, 0.09, 0.12, 0.1); P.shut += a > 0.62 && a < 0.95 ? 1 : 0; P.hr += 0.06 * hold(a, 0.3, 0.2, 0.3); }],
  // the little dinosaur. He is worth his money: after his own tail, with stars around the head to show for it
  chase: [4.1, (P, a) => { const q = track(a, [0.62, 0, 0.7, -0.05, 1.15, 1, 1.5, 2, 1.8, 3, 2.1, 4, 2.42, 5, 2.92, 6]); P.face += a < 2.96 ? q : 0; const on = a > 0.68 && a < 2.92 ? 1 : 0, e = hold(a, 0.2, 0.3, 0.15); P.lx += e; P.hx += 7 * e; P.hr += 0.1 * e; P.tail += sin(a * 24) * 8 * (e + on); P.y += on * 6 * sin(q * Math.PI) ** 2; P.x += on * 11 * sin(q * Math.PI); P.p1 += on * 0.7 * Math.max(0, sin(a * 23)); P.p2 += on * 0.7 * Math.max(0, sin(a * 23 + 3)); P.hy += 4 * on; const d = hold(a - 2.85, 0.12, 0.6, 0.4); P.daze += d; P.hx += 5 * d * cos(a * 10); P.hr += 0.13 * d * sin(a * 10); P.lean += 0.07 * d * sin(a * 7.5); P.hy += 2 * d; }],
  // ah, ah, CHOO: and he is somewhere else
  choo: [3.1, (P, a) => { const up = track(a, [0, 0, 0.28, 0.4, 0.44, 0.2, 0.72, 0.75, 0.86, 0.55, 1.18, 1.15, 1.26, -1, 1.45, -0.7, 1.75, 0]); P.hy -= 8 * up; P.hr += 0.13 * up; P.lean += 0.05 * up; P.shut += (a > 0.6 && a < 1.42) ? 1 : 0; P.nose += a < 1.15 ? sin(a * 44) * hold(a, 0.2, 0.7, 0.2) : 0; P.open += 0.55 * hold(a - 0.7, 0.3, 0.14, 0.06) + hold(a - 1.2, 0.05, 0.1, 0.12); P.x += track(a, [1.2, 0, 1.42, 25, 2.05, 24, 2.25, 15, 2.42, 14, 2.62, 5, 2.76, 4, 2.96, 0]); P.y += 9 * hold(a - 1.2, 0.09, 0, 0.12); P.sq -= 0.09 * hold(a - 1.4, 0.07, 0, 0.25); P.gust += a > 1.2 && a < 1.9 ? (a - 1.2) / 0.7 : 0; P.wide += hold(a - 1.46, 0.08, 0.42, 0.15); const w = hold(a - 2.02, 0.1, 0.8, 0.12); P.rot += 0.06 * sin((a - 2.02) * 17) * w; P.p1 += 0.6 * w * Math.max(0, sin((a - 2.02) * 17)); P.p2 += 0.6 * w * Math.max(0, -sin((a - 2.02) * 17)); P.tail += ring(a - 1.42, 3.4, 3) * 11; }],
  stamp: [2.8, (P, a, r) => { const e = hold(a, 0.2, 2, 0.4), q = a * 10.5 + 0.5 * sin(a * 4) + r * 3, s = sin(q); P.rot += 0.075 * s * e; P.y += 5 * Math.abs(s) ** 1.5 * e; P.hr -= 0.1 * sin(q - 0.6) * e; P.hx -= 3 * s * e; P.p1 += Math.max(0, s) * 0.9 * e; P.p2 += Math.max(0, -s) * 0.9 * e; P.tail += 10 * sin(q - 1.1) * e; P.shut += a > 0.9 && a < 1.7 ? 1 : 0; }],
  // flicks his eggshell up with his tail and wears it for a while
  egghat: [4.3, (P, a) => { P.tail += track(a, [0, 0, 0.35, 13, 0.52, -24, 0.8, 5, 1.1, 0]) + 16 * hold(a - 3.05, 0.12, 0, 0.3); P.lean += 0.05 * hold(a, 0.3, 0.1, 0.25); P.egg += track(a, [0.45, 0, 1.02, 1, 2.98, 1, 3.5, 0]); P.lx += 0.7 * hold(a - 0.5, 0.1, 0.1, 0.25); P.ly -= hold(a - 0.55, 0.12, 0.25, 0.1) + 0.9 * hold(a - 1.35, 0.15, 0.6, 0.2); P.sq -= 0.07 * hold(a - 1, 0.06, 0, 0.3) + 0.06 * hold(a - 2.75, 0.2, 0, 0.1); P.hy += 5 * hold(a - 1, 0.06, 0, 0.35); P.hr += ring(a - 1.05, 2.1, 1.9) * 0.15 + 0.13 * hold(a - 2.95, 0.1, 0.05, 0.3); P.wide += hold(a - 1.05, 0.06, 0.3, 0.15); }],
  // asleep
  snore: [2.9, (P, a) => { P.gust -= track(a, [0, 0, 0.5, 0.45, 0.8, 0.36, 1.7, 1, 1.95, 0.82, 2.25, 1.02, 2.3, 0]); P.hy -= 2.4 * hold(a, 0.6, 1.3, 0.3); P.shut += 1; }],
  paddle: [2, (P, a) => { const b = rush(a, 0.15, 0.75) + rush(a, 1, 1.6); P.p1 += b * Math.max(0, sin(a * 21)) * 0.6; P.p2 += b * Math.max(0, sin(a * 21 + 2.6)) * 0.6; P.tail += b * sin(a * 21) * 3; P.hr += b * sin(a * 21) * 0.012; }],
  drowse: [3, (P, a, r) => { const e = track(a, [0, 0, 1.2, 1, 1.32, 1.1, 1.5, -0.3, 1.9, 0.12, 2.6, 0]) * (r < 0.5 ? -1 : 1); P.hr += 0.1 * e; }],
  twitch: [1.8, (P, a) => { const b = rush(a, 0.1, 0.5) + rush(a, 0.7, 1.3); P.p1 += b * Math.max(0, sin(a * 24)) * 0.35; P.p2 += b * Math.max(0, sin(a * 24 + 2)) * 0.3; P.hx += b * sin(a * 31) * 0.5; P.tail += ring(a - 0.1, 4, 3) * 5; P.nib += b * sin(a * 24); }],
  sigh: [2.6, (P, a) => { P.br += track(a, [0, 0, 0.8, 1.7, 1, 1.7, 1.45, -0.7, 2.4, 0]); P.hy += track(a, [0, 0, 0.8, -2.5, 1.4, 1.8, 2.4, 0]); }],
  snuggle: [2.2, (P, a, r) => { const s = r < 0.5 ? -1 : 1, e = spring(a, 1.2, 5) - soft((a - 1.3) / 0.8); P.hr += s * 0.07 * e; P.hx += s * 2.5 * e; P.lean += s * 0.03 * e; }],
  tailtip: [1, (P, a) => { P.tail += hold(a, 0.1, 0.05, 0.6) * 12; }],
  scoot: [2.4, (P, a) => { P.bunch += track(a, [0, 0, 0.75, 0.72, 0.95, 0.7, 1.3, -0.08, 1.6, 0.05, 2.3, 0]); P.hy -= 7 * hold(a - 0.95, 0.22, 0.1, 0.6); }],
  dream: [2, (P, a) => { P.bunch += track(a, [0, 0, 0.4, 0.35, 0.8, 0.3, 1.7, 0]); P.hr += ring(a, 1.6, 2.4) * 0.12; }],
};
// a claw: shut in a blink, stays shut for a moment, then opens slowly, a little too far
const snip = a => track(a, [0, 0, 0.05, 0.22, 0.09, -0.5, 0.17, -0.5, 0.55, 0.2, 0.95, 0]);
// off the ground: bend the knees, up, down, land softly and settle
function leap(P, a, bend, air, high) {
  if (a <= 0) return; if (a < bend) { P.sq -= 0.13 * soft(a / bend); return; }
  const u = (a - bend) / air; if (u < 1) { P.y += high * 4 * u * (1 - u); P.sq += -0.13 * (1 - lim(u * 5)) + 0.09 * sin(lim(u * 1.6) * Math.PI) * (high > 14 ? 1 : 0.6); } else { const b = a - bend - air; P.sq -= Math.exp(-9 * b) * cos(TAU * 2.6 * b) * 0.12 * lim(b * 40); P.hy += hold(b, 0.07, 0, 0.25) * 3; }
}

// ---- one line for everybody: br seconds a breath, look seconds at one thing (turn = how far), blink seconds (long = how slowly), every seconds something from `does`; tail [bends a second, how far]; what it does in its sleep; walk: its gait
const T = (br, look, turn, blink, long, every, tail, does, sleep, walk) => ({ br, look, turn, blink, long, every, tail, does: does.split(' ').map(q => DO[q]), sleep: sleep.split(' ').map(q => DO[q]), walk });
const KIND = {
  cat: T(3.3, 3.1, 1, 4.8, 0.24, 3.2, [0.45, 9], 'swish flick lick tilt swish yawn shift flick', 'flick tailtip sigh flick snuggle', 'prowl'),
  dog: T(1.5, 1.7, 1.2, 2.9, 0.12, 2.5, [0.7, 6], 'wag tilt sniff wag scratch shake wag bow', 'twitch sigh flick twitch tailtip', 'trot'),
  bunny: T(1.1, 2.3, 0.8, 5.2, 0.11, 2.1, [0, 0], 'sniff flick still sniff hop flick rub', 'flick twitch flick sigh', 'hop'),
  bear: T(4.2, 4, 0.8, 4.1, 0.17, 4.2, [0, 0], 'rock yawn scratch shift sniff nodoff', 'sigh snuggle sigh twitch', 'lumber'),
  fox: T(2.2, 1.9, 1.3, 3.4, 0.12, 2.6, [0.55, 10], 'flick peer swish tilt sniff flick bow', 'flick tailtip snuggle flick', 'trot'),
  hamster: T(0.8, 1.3, 0.8, 3, 0.1, 1.9, [0, 0], 'rub sniff still rub hop sniff', 'twitch snuggle twitch', 'scurry'),
  duck: T(1.9, 1.8, 1.1, 3.6, 0.1, 2.5, [0, 0], 'bob ruffle tilt shift bob', 'snuggle ruffle sigh', 'waddle'),
  owl: T(3.6, 4.4, 0.7, 5.4, 0.3, 3.6, [0, 0], 'far ruffle far tilt still bob', 'snuggle ruffle sigh', 'waddle'),
  frog: T(1, 3.6, 0.5, 4.6, 0.16, 3.4, [0, 0], 'still hop shift still tilt', 'sigh twitch snuggle', 'leap'),
  pig: T(1.8, 2.1, 1, 3.2, 0.12, 2.6, [1.1, 5], 'sniff flick shake sniff shift wag', 'snuggle twitch flick sigh', 'scurry'),
  raccoon: T(2, 1.5, 1.4, 3.1, 0.11, 2.3, [0.5, 8], 'rub peer flick rub sniff tilt swish', 'twitch tailtip snuggle', 'prowl'),
  panda: T(3.9, 3.7, 0.9, 4.4, 0.19, 3.9, [0, 0], 'rock tilt scratch shift yawn rock', 'sigh snuggle twitch', 'lumber'),
  penguin: T(2.1, 2.2, 1, 3.7, 0.12, 2.7, [0, 0], 'ruffle shift tilt hop bob rock', 'snuggle ruffle sigh', 'waddle'),
  koala: T(4.6, 5, 0.6, 3.6, 0.34, 4.6, [0, 0], 'nodoff yawn tilt nodoff scratch', 'sigh snuggle sigh', 'lumber'),
  turtle: T(5.2, 5.4, 0.7, 4.7, 0.36, 5, [0.3, 5], 'crane duckin crane tilt', 'sigh snuggle', 'plod'),
  mouse: T(0.7, 0.9, 1, 2.6, 0.08, 1.7, [0.9, 7], 'sniff still sniff peer rub sniff', 'twitch snuggle twitch', 'scurry'),
  squirrel: T(1, 1.1, 1.2, 2.9, 0.09, 2, [0.6, 5], 'nibble whisk still nibble peer whisk', 'sigh twitch', 'hop'),
  parrot: T(2.4, 1.4, 1.2, 3.8, 0.1, 2.4, [0.5, 3], 'bob tilt ruffle far bob shift', 'ruffle snuggle sigh', 'air'),
  worm: T(2.7, 3.3, 1.3, 9, 0.1, 3.1, [0, 0], 'scoot crane scoot tilt peer', 'dream snuggle dream', 'inch'),
  fly: T(1.3, 1, 1, 9, 0.1, 1.9, [0.8, 3], 'rub tilt rub shake peer', 'twitch snuggle', 'air'),
  fish: T(2.6, 2.4, 1, 6, 0.13, 3, [0.8, 6], 'tilt peer bob tilt far', 'sigh snuggle sigh', 'air'),
  crab: T(2.5, 2.4, 1, 3.9, 0.12, 2, [0, 0], 'snap tap snap1 still snap shift', 'snap1 sigh', 'scuttle'),
  mushroom: T(3.1, 2.9, 0.9, 4.1, 0.15, 2.7, [0, 0], 'hum hello low hop hum tilt hello peer', 'drowse sigh drowse snuggle', 'hop'),
  bandit: T(2.3, 1.7, 1.3, 3.3, 0.12, 2.9, [0.5, 8], 'wash flick sneak soap swish rummage tilt yawn winks', 'twitch tailtip snuggle sigh', 'prowl'), // the raccoon from the pet shop, for the same reason as the frog below
  axolotl: T(3.4, 3.2, 0.9, 5.6, 0.2, 3.1, [0.6, 6], 'lurk gulp wave tilt swish lurk peer', 'sigh snuggle gulp', 'air'),
  dino: T(2.7, 2.3, 1.1, 3.8, 0.15, 3.4, [0.6, 7], 'chase tilt choo stamp egghat wag sniff choo egghat', 'snore paddle snuggle snore sigh', 'waddle'),
  pond: T(2, 2.7, 0.8, 4.7, 0.14, 2.6, [0, 0], 'snack winks croak hop winks tilt snack still', 'sigh twitch croak', 'leap'), // the frog from the pet shop. 'frog' is one from the family, and moves as it always did
};
const some = k => KIND[k] || KIND.cat, seeds = {}, seed = k => (seeds[k] ??= seedOf(k));

// ---- tricks: what it does when it is petted, and for how many seconds. The sounds in audio.js are timed to these
// how many laps the fish has swum in his bowl, a seconds after he was tapped: off he goes, two and a bit faster, and he glides out
export const LAPS = a => { const u = Math.max(0, Math.min(1, (a - 0.08) / 2.9)); return 3 * (u * 0.35 + 0.65 * u * u * (3 - 2 * u)); };
export const ACTS = { cat: 2.6, dog: 2.2, bunny: 2, bear: 2.6, fox: 2.1, hamster: 1.9, duck: 1.8, owl: 2.5, frog: 1.9, pig: 1.9, raccoon: 2.2, panda: 2.7, penguin: 2, koala: 2.8, turtle: 3.1, mouse: 1.9, squirrel: 2.8, parrot: 2.8, worm: 3, fly: 3.7, crab: 3.8, fish: 3.1, mushroom: 2.8, pond: 2.6, bandit: 3.2, axolotl: 3.8, dino: 4.2 };
const WOOF = [0.05, 0.45, 1.05];
const bark = a => { let v = 0; for (let i = 0; i < 3; i++) v = Math.max(v, hold(a - WOOF[i], 0.06, 0.05, i === 2 ? 0.22 : 0.15) * (i === 1 ? 0.8 : 1)); return v; };
// one beat of a wing: down fast, up slower. b counts beats
const flap = b => sin(b * TAU + 0.55 * sin(b * TAU));
const TRICK = {
  // pushes its head into your hand, first one cheek, then the other for longer, while the paws knead
  cat: (P, a) => {
    P.hr += track(a, [0, 0, 0.12, 0.05, 0.5, -0.19, 0.95, -0.15, 1.35, 0.2, 2.05, 0.16, 2.6, 0]); P.hx += track(a, [0, 0, 0.5, -6, 0.95, -4, 1.35, 7, 2.05, 5, 2.6, 0]); P.hy -= track(a, [0, -3, 0.45, 6, 0.8, 4, 1.35, 7, 2.1, 5, 2.6, 0]); P.lean += track(a, [0, 0, 0.6, -0.07, 1, -0.05, 1.5, 0.08, 2.1, 0.06, 2.6, 0]);
    P.x += sin(a * 157) * 0.6 * hold(a, 0.3, 1.3, 0.8) * (0.6 + 0.4 * sin(a * 7)); P.tail += track(a, [0, 0, 0.35, 12, 1, -8, 1.7, 14, 2.6, 0]); P.p1 += hold(a - 0.35, 0.14, 0, 0.26) * 0.5 + hold(a - 1.2, 0.14, 0, 0.3) * 0.5; P.p2 += hold(a - 0.78, 0.14, 0, 0.28) * 0.5 + hold(a - 1.72, 0.16, 0, 0.36) * 0.4; P.e1 += 0.22 * hold(a, 0.3, 1.6, 0.6); P.e2 += 0.22 * hold(a, 0.3, 1.6, 0.6);
  },
  // three woofs that throw it back, a bow to play, and a tail that cannot stop at once
  dog: (P, a) => {
    const b = bark(a), bow = track(a, [1.3, 0, 1.48, 1, 1.72, 0.9, 1.9, 0]); P.open += b; P.y += 7 * b; P.hy -= 7 * b; P.hr += 0.15 * b; P.hx += 4 * b; P.lean += 0.05 * b; P.sq += 0.05 * b - 0.05 * hold(a - 0.33, 0.08, 0.02, 0.05) - 0.07 * hold(a - 0.86, 0.12, 0.04, 0.06);
    P.sq -= 0.1 * bow; P.hy += 9 * bow; P.hx -= 6 * bow; P.lean -= 0.07 * bow; P.sq += ring(a - 1.78, 2.4, 6) * 0.08; P.p1 += hold(a - 1.84, 0.08, 0, 0.14) * 0.6; P.tail += sin(a * 25 + 2 * sin(a * 2.4)) * track(a, [0, 5, 0.2, 18, 1.1, 14, 1.6, 20, 2.2, 0]);
  },
  // a hop, a really big one with a twist, and a small one because it was fun
  bunny: (P, a) => { leap(P, a, 0.05, 0.4, 24); leap(P, a - 0.52, 0.08, 0.46, 46); leap(P, a - 1.13, 0.07, 0.32, 15); const k = lim((a - 0.6) / 0.46); P.rot += 0.3 * sin(k * TAU) * (1 - k * 0.4); P.hr += 0.16 * sin(k * Math.PI); P.p1 += 0.5 * sin(k * Math.PI); P.hr += ring(a - 1.56, 4, 7) * 0.12; },
  // sways, scratches its back on nothing in particular, and drops back down with a thud
  bear: (P, a) => { const e = track(a, [0, 0, 0.12, -0.25, 0.55, 1, 1.75, 1, 1.95, 0]); P.sq += 0.12 * e; P.hy -= 7 * e; P.lean += a > 0.5 && a < 1.8 ? sin((a - 0.5) * 9.6) * 0.06 * hold(a - 0.5, 0.2, 0.7, 0.4) : 0; P.hr += a > 0.5 && a < 1.8 ? sin((a - 0.6) * 9.6) * 0.09 * hold(a - 0.5, 0.2, 0.7, 0.4) : 0; P.p1 += lim(e) * 0.9; P.p2 += lim(e) * 0.7; P.sq -= Math.exp(-7 * Math.max(0, a - 1.93)) * cos(TAU * 2.2 * (a - 1.93)) * 0.15 * lim((a - 1.88) * 20); P.e1 += ring(a - 1.95, 4, 5) * 0.4; P.e2 += ring(a - 1.95, 4, 5) * 0.4; },
  // low, lower, a wiggle behind, and pounce
  fox: (P, a) => { const e = track(a, [0, 0, 0.3, 1, 0.82, 1.15, 0.9, 0]); P.sq -= 0.15 * e; P.hy += 7 * e; P.hx -= 5 * e; P.lean += a > 0.35 && a < 0.85 ? sin((a - 0.35) * 32) * 0.028 : 0; P.tail += a > 0.35 && a < 0.85 ? sin((a - 0.35) * 32) * 12 : 0; if (a > 0.85) { leap(P, a - 0.85, 0.02, 0.44, 40); const k = lim((a - 0.87) / 0.44); P.rot -= 0.2 * sin(k * TAU) * (1 - k * 0.3); P.p1 += sin(k * Math.PI); P.p2 += 0.7 * sin(k * Math.PI); P.x -= 10 * hold(a - 0.9, 0.4, 0.15, 0.55); } P.hr += track(a, [1.35, 0, 1.5, -0.16, 1.75, -0.14, 2.1, 0]); },
  // stuffs its cheeks: a rush, a stop to listen, another rush, and a very happy hop
  hamster: (P, a) => { const b = rush(a, 0, 0.45) + rush(a, 0.72, 1.15), e = hold(a, 0.08, 1.05, 0.15); P.hy += (4 + b * sin(a * 58) * 1.6) * e; P.p1 += (0.5 + b * 0.3 * sin(a * 58)) * e; P.p2 += (0.5 - b * 0.3 * sin(a * 58)) * e; P.hr += b * sin(a * 41) * 0.03 + track(a, [0.45, 0, 0.52, -0.12, 0.68, -0.12, 0.76, 0]); P.sq -= 0.05 * e; P.e1 -= 0.2 * hold(a - 0.45, 0.05, 0.17, 0.06); leap(P, a - 1.22, 0.1, 0.27, 16); },
  // a shake that starts at the beak and ends at the tail
  duck: (P, a) => { P.hy += track(a, [0, 0, 0.09, 7, 0.17, -2, 0.27, 6, 0.42, -3, 0.6, 0]); P.hr += ring(a - 0.45, 5.4, 2.8) * 0.26; P.lean += ring(a - 0.55, 5.4, 2.8) * 0.1; P.rot += ring(a - 0.66, 5.4, 2.8) * 0.06; P.br += 1.3 * hold(a - 0.4, 0.2, 0.4, 0.6); P.y += 7 * hold(a, 0.07, 0, 0.1) * 0.6; P.sq += ring(a - 1.3, 2.4, 6) * 0.06; P.shut += a > 0.45 && a < 1.05 ? 1 : 0; },
  // turns its head much further than it should, stays there, then all the way to the other side
  owl: (P, a) => { const e = track(a, [0, 0, 0.1, 0.08, 0.32, -0.8, 0.42, -0.72, 0.95, -0.74, 1.07, -0.8, 1.36, 0.86, 1.48, 0.76, 1.95, 0.78, 2.4, 0]); P.hr += e; P.hx += e * 8; P.hy += Math.abs(e) * 5 - 3 * hold(a, 0.2, 1.7, 0.5); P.br += hold(a, 0.3, 1.4, 0.7); P.sq += 0.04 * hold(a, 0.1, 0.1, 0.3) - 0.03 * hold(a - 2.1, 0.15, 0, 0.25); },
  // sinks down, waits, and is gone. Then it lands, and that is that
  frog: (P, a) => { P.sq -= 0.13 * track(a, [0, 0, 0.2, 0.75, 0.42, 1.2, 0.5, 0]); leap(P, a - 0.5, 0.01, 0.56, 64); P.hy -= 4 * hold(a - 0.5, 0.08, 0.1, 0.3); P.rot -= 0.13 * sin(lim((a - 0.51) / 0.56) * TAU); P.br += 1.5 * hold(a - 1.25, 0.12, 0.08, 0.3); },
  // a wiggle that gets faster, and a snort
  pig: (P, a) => { const p = a * a * 13, e = hold(a, 0.3, 0.6, 0.35); P.lean += sin(p) * 0.055 * e; P.hr -= sin(p - 0.7) * 0.09 * e; P.tail += sin(p * 1.5) * 15 * hold(a, 0.2, 1.1, 0.5); P.hy -= track(a, [1.1, 0, 1.22, -4, 1.32, 9, 1.44, 8, 1.8, 0]); P.hr += 0.12 * hold(a - 1.24, 0.08, 0.12, 0.3); P.sq += 0.05 * hold(a - 1.24, 0.08, 0.06, 0.2); P.nose += ring(a - 1.24, 8, 4); },
  // looks left, looks right, rubs its paws together, and hops for joy
  raccoon: (P, a) => { P.hx += track(a, [0, 0, 0.14, -8, 0.4, -8, 0.54, 8, 0.8, 7, 0.95, 0]); P.lx += track(a, [0, 0, 0.08, -1, 0.42, -1, 0.5, 1, 0.8, 1, 0.9, 0]); P.hr += track(a, [0, 0, 0.16, -0.12, 0.42, -0.1, 0.58, 0.12, 0.8, 0.1, 0.95, 0]); const b = hold(a - 0.92, 0.1, 0.4, 0.12); P.p1 += b * (0.5 + 0.35 * sin(a * 36)); P.p2 += b * (0.5 - 0.35 * sin(a * 36)); P.hy += 5 * b; P.sq -= 0.06 * b; leap(P, a - 1.55, 0.09, 0.27, 17); },
  // leans back further and further, hangs there, and rolls forward again. Oof
  panda: (P, a) => { const e = track(a, [0, 0, 0.18, -0.18, 0.75, 1, 1.15, 1.08, 1.62, -0.42, 1.95, 0.16, 2.3, -0.05, 2.6, 0]); P.rot += 0.27 * e; P.p1 += lim(e); P.p2 += lim(e * 0.8); P.hr += 0.13 * track(a, [0.1, 0, 0.9, 1, 1.25, 1, 1.75, -0.9, 2.2, 0]); P.p1 += a > 0.75 && a < 1.2 ? sin(a * 22) * 0.25 : 0; P.sq -= 0.09 * hold(a - 1.5, 0.12, 0, 0.35); P.y += 6 * lim(e); },
  // hops on the spot, from one foot to the other, and nearly falls over
  penguin: (P, a) => { leap(P, a, 0.04, 0.2, 9); leap(P, a - 0.3, 0.05, 0.22, 13); P.rot += track(a, [0, 0, 0.16, -0.13, 0.32, -0.1, 0.5, 0.15, 0.7, 0.14, 1.02, -0.25, 1.2, -0.24, 1.4, 0.1, 1.6, -0.03, 1.9, 0]); P.hr -= track(a, [0, 0, 0.24, -0.1, 0.58, 0.12, 1.08, -0.2, 1.24, -0.18, 1.5, 0.07, 1.9, 0]); P.shut += a > 0.98 && a < 1.24 ? 1 : 0; P.y += 4 * hold(a - 0.8, 0.2, 0.2, 0.2); },
  // slowly, slowly leans over for a cuddle, and is nearly asleep when it is over
  koala: (P, a) => { const e = track(a, [0, 0, 0.9, 1, 1.9, 1.08, 2.7, 0]); P.lean += -0.11 * e; P.hr -= 0.2 * e; P.hx -= 7 * e; P.hy += 4 * e + track(a, [1, 0, 1.5, 4, 1.62, -1, 1.9, 0]); P.e1 += 0.25 * hold(a - 0.4, 0.08, 0, 0.3); P.e2 += 0.25 * hold(a - 1.6, 0.08, 0, 0.3); P.br += 0.8 * hold(a - 0.6, 0.6, 0.2, 0.7); },
  // in at once, out only when it is quite sure. First half of the face, then a proud stretch
  turtle: (P, a) => { P.tuck += track(a, [0, 0, 0.16, 1.02, 1.42, 1, 1.58, 0.42, 1.98, 0.46, 2.36, -0.17, 2.7, -0.13, 3.05, 0]); P.rot += ring(a - 0.14, 2.7, 5) * 0.045; P.sq -= 0.05 * hold(a - 0.12, 0.06, 0, 0.3); P.lx += track(a, [1.58, 0, 1.66, -1, 1.8, -1, 1.88, 1, 2, 1, 2.1, 0]); P.hr += track(a, [1.9, 0, 2.4, -0.08, 2.7, -0.06, 3.05, 0]); P.tail += ring(a - 2.3, 3, 2.4) * 8; },
  // up on its toes, sniffs in little rushes here and there
  mouse: (P, a) => { const e = track(a, [0, 0, 0.1, 1, 1.45, 0.9, 1.75, 0]), b = rush(a, 0, 0.42) + rush(a, 0.62, 0.98) + rush(a, 1.12, 1.4); P.sq += 0.07 * e; P.hy -= 5 * e; P.nose += b * sin(a * 62); P.hy += b * sin(a * 62) * 0.9; P.hx += track(a, [0, 0, 0.42, 0, 0.5, -8, 0.98, -7, 1.07, 8, 1.4, 7, 1.7, 0]); P.hr += track(a, [0.42, 0, 0.5, -0.13, 0.98, -0.1, 1.07, 0.13, 1.4, 0.1, 1.7, 0]); P.tail += ring(a, 3.2, 1.6) * 13; P.p1 += 0.7 * e; leap(P, a - 0.02, 0.03, 0.17, 9); P.e1 += b * 0.06 * sin(a * 31); },
  // a look one way, a look the other way, tail up, and a very quick bite
  squirrel: (P, a) => { const n = track(a, [0, 0, 0.06, 0.06, 0.17, -0.45, 0.24, -0.4, 0.9, -0.41, 0.95, -0.46, 1.09, 0.47, 1.17, 0.41, 1.75, 0.42, 1.95, 0]); P.hr += n; P.hx += n * 12; P.hy += Math.abs(n) * 5; for (const b of [0.08, 0.42, 1.12, 1.4]) P.tail += (b === 1.12 ? 42 : 30) * hold(a - b, 0.06, 0.03, 0.26); const b = rush(a, 1.98, 2.6); P.nib += -3 * hold(a - 1.9, 0.08, 0.5, 0.25) + b * sin(a * 56) * 1.8; P.hy += b * (3 + sin(a * 56 + 1)); P.sq += 0.05 * hold(a - 0.1, 0.06, 0.7, 0.15) + 0.05 * hold(a - 1.02, 0.06, 0.6, 0.2); },
  // knees, push, three caws on the way up, a glide down in a curve, and two quick beats to land
  parrot: (P, a) => {
    P.sq -= 0.14 * hold(a, 0.05, 0.02, 0.09); P.y += track(a, [0.07, 0, 0.5, 40, 0.78, 47, 1.1, 58, 1.45, 55, 2.12, 11, 2.26, 13, 2.46, 0]); P.x += track(a, [0.1, 0, 0.7, -11, 1.35, 10, 2.1, -4, 2.46, 0]); P.rot += track(a, [0.1, 0, 0.35, -0.1, 0.8, 0.05, 1.3, 0.13, 1.8, -0.12, 2.2, 0.08, 2.5, 0]);
    P.sq -= Math.exp(-8 * Math.max(0, a - 2.44)) * cos(TAU * 2.4 * (a - 2.44)) * 0.13 * lim((a - 2.4) * 18); P.fly += track(a, [0.03, 0, 0.13, 1, 2.42, 1, 2.62, 0]); P.wing += flap(5.2 * Math.min(a, 0.6) + 4 * Math.min(Math.max(0, a - 0.6), 0.85) + 0.8 * Math.min(Math.max(0, a - 1.45), 0.67) + 6.5 * Math.max(0, a - 2.12)) * track(a, [0.05, 0, 0.12, 1.1, 0.6, 0.85, 1.4, 0.8, 1.6, 0.14, 2.06, 0.14, 2.2, 1.05, 2.45, 0.7, 2.6, 0]); P.open += Math.max(hold(a - 0.1, 0.06, 0.08, 0.13), hold(a - 0.45, 0.06, 0.08, 0.13), hold(a - 0.8, 0.06, 0.12, 0.2)); P.hy -= 3 * P.open; P.tail += track(a, [0, 0, 0.3, -6, 1.2, 3, 1.9, -5, 2.4, 6, 2.8, 0]);
  },
  // rolls up in a hurry, rolls about a bit, lets go
  worm: (P, a) => { P.curl += track(a, [0, 0, 0.12, -0.08, 0.5, 1, 1.92, 1, 2.42, -0.1, 2.75, 0]); P.roll += track(a, [0.45, 0, 0.85, 0.95, 1.05, 0.85, 1.5, -0.62, 1.75, -0.2, 1.95, 0]); P.bunch += 0.45 * hold(a - 2.4, 0.12, 0, 0.35); },
  // three laps around his bowl: past the glass, around the back, and once more
  fish: (P, a) => { const e = track(a, [0, 0, 0.6, 1, 2.35, 1, 3, 0]), y = (LAPS(a) + P.spin) * TAU; P.fx = P.fx * (1 - e) + (2 - Math.cos(y) * 31) * e; P.fy = P.fy * (1 - e) + Math.sin(y) * 9 * e; P.near += Math.sin(y) * e; P.spin += a < 3.05 ? LAPS(a) : 0; P.hr = Math.sin(a * 9) * 0.05 * e; },
  // shut in a blink. Then one eye, then the other, a long look round, up it pops, and the claws have the last word
  crab: (P, a) => {
    P.tuck += track(a, [0, 0, 0.17, 1.03, 1.9, 1, 2.06, -0.17, 2.24, 0.05, 2.42, 0]); P.s1 += track(a, [0, 0, 0.17, 1, 0.78, 1, 0.92, 0.42, 1.06, 0.45, 1.3, -0.04, 1.92, 0, 2.05, 0]); P.s2 += track(a, [0, 0, 0.2, 1, 1.1, 1, 1.26, -0.12, 1.4, 0, 2.05, 0]);
    P.lx += track(a, [1.3, 0, 1.4, -1, 1.6, -1, 1.68, 1, 1.86, 0.9, 1.95, 0]); P.rot += ring(a - 0.15, 3.1, 4.5) * 0.05; P.hr += ring(a - 0.6, 9, 5) * 0.03; P.y += 9 * hold(a - 1.96, 0.1, 0, 0.14); P.sq += 0.08 * hold(a - 1.94, 0.09, 0, 0.12) - 0.09 * hold(a - 2.16, 0.07, 0, 0.22);
    P.k1 += 0.35 * hold(a - 2.05, 0.2, 1, 0.5) + 1.3 * (snip(a - 2.42) + snip(a - 3.12)); P.k2 += 0.35 * hold(a - 2.05, 0.2, 1, 0.5) + 1.3 * (snip(a - 2.74) + snip(a - 3.22)); P.lean += 0.045 * hold(a - 2.4, 0.08, 0.1, 0.2) - 0.045 * hold(a - 2.72, 0.08, 0.12, 0.25);
  },
  // one, two, one two three to the music, down, up with the pot and all the way around, and ta-da!
  mushroom: (P, a) => {
    P.hr += track(a, [0, 0, 0.09, 0.05, 0.26, -0.25, 0.36, -0.22, 0.62, 0.25, 0.72, 0.22, 0.88, -0.17, 1.03, 0.17, 1.18, 0, 2.05, 0, 2.2, 0.06, 2.6, 0]); P.lean += track(a, [0, 0, 0.26, 0.05, 0.36, 0.05, 0.62, -0.05, 0.72, -0.05, 0.88, 0.035, 1.03, -0.035, 1.18, 0]);
    for (const b of [0.02, 0.38, 0.74, 0.92]) P.sq -= 0.085 * hold(a - b, 0.08, 0, 0.17) - 0.045 * hold(a - b - 0.12, 0.09, 0, 0.13);
    leap(P, a - 1.12, 0.2, 0.5, 36); P.spin += track(a, [1.3, 0, 1.42, 0.12, 1.74, 0.93, 1.84, 1]) * (a < 1.9 ? 1 : 0); P.sq += 0.075 * hold(a - 2, 0.14, 0.14, 0.4); P.hr += ring(a - 1.86, 3.4, 5) * 0.05;
  },
  // rib, bit! Then down, a wiggle behind, a really long jump for somebody so small, and a soft splat
  pond: (P, a) => {
    P.puff += hold(a, 0.12, 0.04, 0.1) * 0.8 + hold(a - 0.3, 0.12, 0.12, 0.2) * 1.25 + 0.7 * hold(a - 2.05, 0.12, 0.05, 0.3); P.hy -= 4 * (hold(a, 0.12, 0.04, 0.1) + 1.3 * hold(a - 0.3, 0.12, 0.12, 0.2)); P.sq += 0.04 * hold(a - 0.3, 0.12, 0.1, 0.16);
    const c = track(a, [0.66, 0, 0.92, 1, 1.05, 1.12, 1.12, 0]); P.sq -= 0.22 * c; P.hy += 5 * c; P.lean += a > 0.82 && a < 1.08 ? sin((a - 0.82) * 48) * 0.02 : 0; P.ly -= 0.8 * hold(a - 0.75, 0.15, 0.25, 0.15); const u = (a - 1.1) / 0.68; if (u > 0 && u < 1) { P.y += 84 * 4 * u * (1 - u); P.sq += 0.17 * sin(lim(u * 1.5) * Math.PI) * (1 - u * 0.4); P.rot += 0.09 * sin(u * TAU); }
    P.fly += track(a, [1.09, 0, 1.2, 1, 1.42, 0.85, 1.64, 0.35, 1.78, 0]); const b = a - 1.78; if (b > 0) P.sq -= Math.exp(-6.5 * b) * cos(TAU * 2.1 * b) * 0.2 * lim(b * 30); P.p1 += 0.9 * hold(a - 2.02, 0.12, 0.12, 0.3); P.hr += track(a, [1.95, 0, 2.12, -0.09, 2.3, -0.07, 2.6, 0]);
  },
  // now you see him, now you do not. One look over the edge, and... boo!
  bandit: (P, a) => {
    P.hide += track(a, [0, 0, 0.17, -0.2, 0.5, 2.12, 0.6, 2, 1, 2, 1.14, 0.96, 1.48, 1, 1.58, 2.05, 1.98, 2, 2.22, 0]); P.lx += track(a, [0, 0, 0.07, -1, 0.2, -1, 0.32, 0, 1.08, 0, 1.18, -1, 1.28, -1, 1.36, 1, 1.5, 1, 1.6, 0]); P.hr += track(a, [0, 0, 0.18, 0.07, 0.5, 0, 1.12, 0, 1.22, -0.08, 1.46, 0.05, 1.6, 0]);
    P.hy += track(a, [0.4, 0, 0.6, 6, 1, 6, 1.16, -5, 1.46, -4, 1.58, 7, 1.95, 8, 2.08, 0]); P.sq -= 0.05 * hold(a - 0.42, 0.14, 0.45, 0.12) + 0.05 * hold(a - 1.52, 0.12, 0.3, 0.1); P.tail += (sin(a * 23) * 4 * hold(a - 1.6, 0.08, 0.2, 0.1)) + ring(a - 0.56, 3.6, 4) * 7; leap(P, a - 1.94, 0.1, 0.32, 20);
    const e = track(a, [2, 0, 2.18, 1.12, 2.3, 1, 2.72, 1, 3.05, 0]), w = hold(a - 2.25, 0.1, 0.35, 0.2) * sin(a * 27) * 0.09; P.p1 += e + w; P.p2 += e - w; P.open += track(a, [2, 0, 2.1, 1, 2.34, 0.6, 2.8, 0.5, 3.05, 0]); P.tail += ring(a - 2.2, 2.6, 3.6) * 14;
  },
  // under, out and all the way over with a splash, and then the ring. It is always a perfect ring
  axolotl: (P, a) => {
    P.sink += track(a, [0, 0, 0.12, -0.12, 0.42, 1.15, 0.72, 1.2, 0.74, 1.2, 1.6, 1.2, 1.84, 1.1, 2.12, -0.12, 2.32, 0.04, 2.5, 0]); const u = (a - 0.74) / 0.86; if (u > 0 && u < 1) { P.fy -= 104 * 4 * u * (1 - u); P.roll += soft(u / 0.88); P.fx += 15 * sin(u * TAU); } P.tail += ring(a - 1.62, 3, 3) * 8;
    const e = hold(a - 2.44, 0.22, 0.02, 0.1); P.puff += e; P.sink -= 0.1 * e; P.hr += 0.05 * e; P.tug += hold(a - 2.68, 0.06, 0.22, 0.14); P.sink += 0.12 * hold(a - 2.7, 0.07, 0.05, 0.3); P.ly -= hold(a - 2.85, 0.15, 0.35, 0.2); P.p2 += (0.8 + 0.2 * sin(a * 19)) * hold(a - 3.1, 0.14, 0.24, 0.24);
  },
  // the deepest breath there is, the bravest roar there is, and... who was that? Him? Then it is time to stomp
  dino: (P, a) => {
    const i = track(a, [0, 0, 0.42, 1, 0.54, 1.1, 0.62, 0]), r = hold(a - 0.55, 0.07, 0.5, 0.12), w = hold(a - 1.24, 0.07, 0.55, 0.16); P.br += 1.5 * i; P.hy -= 9 * i; P.lean += 0.08 * i; P.sq += 0.05 * i; P.hr += 0.1 * i; P.shut += a > 0.2 && a < 0.55 ? 1 : 0; P.open += r; P.hx -= 9 * r; P.lean -= 0.085 * r; P.hy += 3 * r; P.x += r * sin(a * 70) * 0.9; P.tail += 13 * r + r * sin(a * 40) * 4;
    P.wide += w; P.hx += 7 * w; P.lean += 0.05 * w; P.sq += 0.05 * w; P.y += 8 * hold(a - 1.22, 0.08, 0, 0.11); P.lx += track(a, [1.4, 0, 1.46, -1, 1.62, -1, 1.7, 1, 1.86, 1, 1.94, 0]); P.tail -= 8 * w;
    const L = hold(a - 1.98, 0.14, 0, 0.07), R = hold(a - 2.32, 0.14, 0, 0.07); P.p1 += 1.25 * L; P.p2 += 1.25 * R; P.rot += 0.07 * L - 0.07 * R; P.y += 5 * (L + R); P.sq -= 0.07 * (hold(a - 2.18, 0.04, 0, 0.12) + hold(a - 2.52, 0.04, 0, 0.12)); P.hy += 4 * (hold(a - 2.19, 0.05, 0, 0.14) + hold(a - 2.53, 0.05, 0, 0.14)); leap(P, a - 2.66, 0.09, 0.25, 22); P.sq -= 0.07 * hold(a - 3, 0.05, 0, 0.22);
    const p = track(a, [3.14, 0, 3.36, 1.12, 3.5, 1, 3.86, 1, 4.16, 0]); P.hy -= 8 * p; P.hx -= 2 * p; P.hr += 0.09 * p; P.sq += 0.045 * p; P.lean += 0.03 * p; P.br += 0.8 * p; P.tail += p * sin(a * 21) * 8;
  },
};
// who stays at home and finds the coin right there. a = seconds since it began to look. Has it from 1.7 on
export const STAYS = ['fish', 'mushroom', 'pond', 'bandit', 'axolotl', 'dino'];
const FIND = {
  // something is under that cap. Up it goes, and out it rolls into the little hands
  mushroom: (P, a) => { const e = hold(a - 0.42, 0.12, 0.42, 0.14); P.ly -= hold(a, 0.15, 0.5, 0.2); P.lx += track(a, [0, 0, 0.12, -0.8, 0.28, -0.8, 0.4, 0.8, 0.6, 0]); P.hr += sin(a * 34) * 0.085 * e; P.sq -= 0.1 * hold(a - 0.92, 0.12, 0, 0.08); P.sq += 0.05 * hold(a - 1.08, 0.08, 0, 0.2); },
  // a coin comes rolling by
  pond: (P, a) => { const e = hold(a, 0.2, 1.2, 0.3); P.lx += e; P.ly += 0.7 * e; P.hr += 0.09 * e; P.hx += 3 * e; P.sq -= 0.1 * hold(a - 0.8, 0.3, 0.2, 0.08); P.lean += a > 0.95 && a < 1.25 ? sin((a - 0.95) * 42) * 0.015 : 0; P.tug += track(a, [1.3, 0, 1.38, 1, 1.44, 1, 1.66, 0]); P.hx += 5 * hold(a - 1.3, 0.08, 0.06, 0.2); P.hy += 4 * hold(a - 1.66, 0.07, 0, 0.25); P.puff += 0.6 * hold(a - 1.75, 0.12, 0.1, 0.4); },
  // there has to be something in that bag. Not this. Not this either
  bandit: (P, a) => { const e = track(a, [0.1, 0, 0.36, 1, 1.2, 1, 1.42, 0]), b = rush(a, 0.36, 0.62) + rush(a, 0.72, 0.98) + rush(a, 1.04, 1.24); P.dip += e; P.hx -= 9 * e; P.hr -= 0.15 * e; P.hy += (6 + b * sin(a * 44) * 1.2) * e; P.lx -= hold(a, 0.12, 1.25, 0.15); P.ly += 0.8 * e; P.nib += b * sin(a * 44) * 2.6; P.lean -= 0.05 * e; P.ly -= 0.9 * hold(a - 1.36, 0.08, 0.14, 0.12); P.hy -= 6 * hold(a - 1.4, 0.12, 0.12, 0.3); P.sq += 0.05 * hold(a - 1.38, 0.1, 0.05, 0.25); },
  // it is at the bottom of the cup, and it comes up in a bubble
  axolotl: (P, a) => { P.sink += track(a, [0.05, 0, 0.16, -0.1, 0.45, 1.15, 0.92, 1.1, 1.18, -0.1, 1.34, 0.03, 1.45, 0]); P.ly -= hold(a - 1, 0.12, 0.45, 0.15); P.sink -= 0.17 * hold(a - 1.42, 0.09, 0.02, 0.18); P.open += hold(a - 1.44, 0.07, 0.05, 0.1); },
  // digs like mad, and out comes a fossil. A very, very old one. He bites on it to make sure
  dino: (P, a) => { const e = track(a, [0.05, 0, 0.3, 1, 0.92, 1, 1.12, 0]), b = rush(a, 0.28, 0.6) + rush(a, 0.68, 0.98), h = hold(a - 1.34, 0.06, 0.18, 0.15); P.hx -= 9 * e; P.hy += (17 + b * sin(a * 40) * 1.5) * e; P.hr -= 0.1 * e; P.lean -= 0.1 * e; P.ly += 0.9 * e; P.p1 += b * (0.5 + 0.5 * sin(a * 40)); P.p2 += b * (0.5 - 0.5 * sin(a * 40)); P.tail += b * sin(a * 40) * 6 + 8 * e; P.ly -= hold(a - 1.05, 0.08, 0.18, 0.1); P.lx -= 0.6 * hold(a - 0.98, 0.08, 0.24, 0.1); P.open += hold(a - 1.12, 0.12, 0.08, 0.06); P.hr += h * sin(a * 48) * 0.09; P.hy -= 4 * hold(a - 1.1, 0.12, 0.05, 0.2); P.shut += a > 1.36 && a < 1.58 ? 1 : 0; P.wide += hold(a - 1.66, 0.07, 0.35, 0.2); },
};
export const find = (kind, P, a) => FIND[kind]?.(P, a);
export const actTime = g => ACTS[g?.animal] || 1.6;

// ---- walking. ph counts steps and comes from the way it has gone, so the feet stay where they are put. v = how fast it is just now, 0 to 1
const step2 = (ph, k) => 0.7 + 0.6 * hash(Math.floor(ph * 2), k); // no two steps are quite as high
const GAIT = {
  trot: (P, ph, v) => { const u = ph * 2 - Math.floor(ph * 2); P.y += 6.5 * sin(Math.pow(u, 0.8) * Math.PI) * step2(ph, 1) * v; P.rot += (0.03 * sin(ph * TAU) - 0.03) * v; P.hr += 0.05 * sin(ph * TAU - 0.9) * v; P.hy -= 3 * v; P.hx -= 4 * v; P.tail += (8 + 7 * sin(ph * TAU * 2 - 1)) * v; },
  prowl: (P, ph, v) => { P.y += 2.6 * (1 - Math.abs(sin(ph * TAU))) * step2(ph, 2) * v; P.sq -= 0.05 * v; P.hx -= 7 * v; P.hy += 5 * v; P.lean += 0.02 * sin(ph * TAU) * v; P.hr += 0.03 * sin(ph * TAU - 1.2) * v; P.tail += (6 + 5 * sin(ph * TAU * 0.5)) * v; },
  lumber: (P, ph, v) => { const s = sin(ph * TAU), r = s * (1.35 - 0.35 * s * s); P.rot += 0.065 * r * v; P.y += 3.4 * Math.pow(Math.abs(cos(ph * TAU)), 1.6) * step2(ph, 3) * v; P.hr -= 0.07 * sin(ph * TAU - 0.8) * v; P.hy += 3 * v; },
  scurry: (P, ph, v) => { P.y += 2.4 * Math.abs(sin(ph * TAU)) * step2(ph, 4) * v; P.sq -= 0.07 * v; P.hx -= 6 * v; P.hy += 4 * v; P.rot -= 0.03 * v; P.e1 += 0.25 * v; P.e2 += 0.25 * v; P.tail += 7 * sin(ph * 2.6) * v; },
  waddle: (P, ph, v) => { const s = sin(ph * TAU), r = s * (1.45 - 0.45 * s * s); P.rot += 0.13 * r * v; P.y += 4.5 * Math.pow(Math.abs(s), 1.4) * step2(ph, 5) * v; P.hr -= 0.12 * sin(ph * TAU - 0.5) * v; P.hy += 2.5 * sin(ph * TAU * 2) * v; P.hx -= 3 * v; },
  hop: (P, ph, v) => bound(P, ph, v, 25, 0.17), leap: (P, ph, v) => bound(P, ph, v, 38, 0.3),
  plod: (P, ph, v) => { P.rot += 0.035 * sin(ph * TAU) * v; P.y += 1.8 * Math.abs(sin(ph * TAU)) * v; P.hx -= (5 + 6 * sin(ph * TAU * 2)) * v; P.hy += 3 * sin(ph * TAU * 2 - 1) * v; P.tail += 4 * sin(ph * TAU) * v; },
  inch: (P, ph) => { const f = ph - Math.floor(ph); P.bunch += f < 0.5 ? soft(f / 0.5) : 1 - soft((f - 0.5) / 0.42); P.hy -= 6 * hold(f - 0.5, 0.2, 0.05, 0.25); P.hr -= 0.16 * hold(f - 0.5, 0.2, 0.05, 0.25); },
  scuttle: (P, ph, v) => { P.y += 2.6 * Math.abs(sin(ph * TAU)) * step2(ph, 6) * v; P.rot += 0.022 * sin(ph * TAU) * v; P.sq -= 0.03 * v; P.k1 += 0.12 * sin(ph * 3.1) * v; P.k2 -= 0.12 * sin(ph * 2.3) * v; },
  air: (P, ph, v) => { P.rot -= 0.14 * v; P.hr += 0.1 * v; },
};
function bound(P, ph, v, high, bend) { const f = ph - Math.floor(ph), h = high * (0.72 + 0.5 * hash(Math.floor(ph), 8)); if (f < bend) P.sq -= 0.13 * sin(f / bend * Math.PI) * v; else { const u = (f - bend) / (1 - bend); P.y += h * 4 * u * (1 - u) * v; P.sq += 0.08 * sin(u * Math.PI) * v; P.rot += -0.15 * cos(u * Math.PI) * v; P.tail += -16 * cos(u * Math.PI) * v; P.p1 += 0.6 * (1 - u) * v; P.p2 += 0.5 * (1 - u) * v; } }
// how far it has come (q, 0 to 1) and how many steps that took (ph) at x, 0 to 1, of the time it has. units = how long the way is for its size
const DASH = { mouse: [0, 0, 0.3, 0.42, 0.44, 0.44, 0.86, 1], hamster: [0, 0, 0.24, 0.3, 0.33, 0.31, 0.58, 0.68, 0.67, 0.69, 0.92, 1], crab: [0, 0, 0.2, 0.27, 0.3, 0.29, 0.55, 0.74, 0.65, 0.75, 0.92, 1], fly: [0, 0, 0.3, 0.38, 0.42, 0.34, 0.8, 1], pig: [0, 0, 0.5, 0.42, 0.85, 1] };
const EASY = { dog: [0.18, 0.22], fox: [0.2, 0.3], cat: [0.4, 0.45], raccoon: [0.3, 0.35], bear: [0.45, 0.4], panda: [0.45, 0.4], koala: [0.5, 0.4], turtle: [0.4, 0.3], parrot: [0.35, 0.45] }, SOME = [0.25, 0.35];
const LONG = { hop: 105, leap: 150, trot: 66, prowl: 54, lumber: 52, scurry: 46, waddle: 44, plod: 40, inch: 75, scuttle: 30, air: 100 }, WAY = { q: 0, ph: 0, v: 0 };
// how far a foot reaches to each side of its hip, and the part of a step it stands: together exactly the way the body goes in that time
const DOWN = { trot: 0.45, prowl: 0.6, lumber: 0.62, scurry: 0.5, waddle: 0.6, plod: 0.62, scuttle: 0.55 }, REACH = {}; for (const w in DOWN) REACH[w] = LONG[w] * DOWN[w] / 2;
export const gait = kind => some(kind).walk, reach = w => REACH[w] || 0, down = w => DOWN[w] || 0.6;
// steps a second for a walk on the spot
const RATE = { trot: 2.5, prowl: 1.7, lumber: 1.3, scurry: 3.8, waddle: 1.9, hop: 1.7, leap: 1.05, plod: 1, inch: 0.9, scuttle: 2.6, air: 1 }; export const steps = (kind, t) => (t + 0.3 * sway(t * 0.8, 3)) * RATE[some(kind).walk];
const way = (kind, x) => (DASH[kind] ? track(x, DASH[kind]) : glide(x, (EASY[kind] || SOME)[0], (EASY[kind] || SOME)[1]));
export function travel(kind, x, units = 400) {
  const w = some(kind).walk, n = Math.max(1, units / LONG[w]); x = lim(x);
  if (w === 'hop' || w === 'leap' || w === 'inch') { const N = Math.max(2, Math.round(n)), p = N * (x + 0.035 * sin(x * TAU)), i = Math.min(N, Math.floor(p + 1e-9)), f = p - i, b = w === 'inch' ? 0.5 : w === 'hop' ? 0.17 : 0.3; WAY.q = x >= 1 ? 1 : (i + (w === 'inch' ? 0.25 * soft(f / 0.5) + 0.75 * soft((f - b) / 0.42) : lim((f - b) / (1 - b)))) / N; WAY.ph = x >= 1 ? N : p; WAY.v = x > 0 && x < 1 ? 1 : 0; }
  else { WAY.q = way(kind, x); WAY.ph = WAY.q * n; WAY.v = lim((way(kind, x + 0.03) - way(kind, x - 0.03)) / 0.06); } return WAY;
}

// ---- waking up and dozing off, 0 asleep to 1 awake. from = where it was, a = seconds since then
export const rise = (awake, from, a) => (awake ? from + (1 - from) * spring(a, 1.7, 8.5) : from * track(a, [0, 1, 0.45, 0.66, 0.62, 0.72, 1.15, 0]));
// for places without a shift: naps and wakes in turns of uneven length. part = how much of the time it is awake
const AWAKE = { up: 0, on: false, a: 0, n: 1, i: 0 };
export function rhythm(t, every, part, s = 0) {
  const q = slot(t - every * 0.25, every, s + 5), nap = q.n * (1 - part), a = q.a - nap; AWAKE.i = q.i; AWAKE.n = q.n - nap; AWAKE.a = Math.max(0, a); AWAKE.on = a > 0 && t > 1; AWAKE.up = AWAKE.on ? rise(true, 0, a) : t > 1.2 ? rise(false, 1, q.a) : 0; return AWAKE;
}
// where the crab is while it is awake: a few sideways runs of uneven length, with stops, and home again before it naps. a = seconds since it woke up, n = how long it is up
export function roam(a, n, i) {
  if (a <= 0.7 || a >= n) return 0; const N = 3 + Math.floor(hash(i, 3) * 2), L = (n - 1) / N, k = Math.min(N - 1, Math.floor((a - 0.7) / L)), spotAt = j => (j <= 0 || j >= N ? 0 : (j % 2 === (hash(i, 9) < 0.5 ? 1 : 0) ? 1 : -1) * (16 + 32 * hash(i * 7 + j, 4)));
  const b = (a - 0.7 - k * L) - L * 0.3 * hash(i * 5 + k, 6), A = spotAt(k), B = spotAt(k + 1), d = Math.min(L * 0.68, 0.35 + Math.abs(B - A) * 0.0075); return A + (B - A) * (0.58 * soft(b / (d * 0.45)) + 0.42 * soft((b - d * 0.62) / (d * 0.38)));
}

// ---- all of it together
const NOW = zero(), WAS = zero();
function fill(P, kind, t, act, up, joy, ph, v, still, idle) {
  clear(P); const K = some(kind), s = seed(kind), on = up > 0.5, lazy = still * (act == null ? 1 : Math.max(0, 1 - act / 0.14, soft((act - actLen(kind) + 0.3) / 0.3)));
  if (lazy > 0) {
    if (on) {
      P.br = breath(t, K.br * (joy ? 0.6 : 1), s); const g = aim(t, K.look, s, 1.6, 8), h = aim(t - 0.07, K.look, s, 1.3, 7), f = aim(t, K.look * 1.7, s + 31, 1.4, 7); P.lx = g * lim(K.turn); P.ly = f * 0.6; P.hx = h * 4.5 * K.turn; P.hr = h * 0.055 * K.turn + sway(t * 0.4, s + 2) * 0.018; P.hy = f * 2 - P.br * 0.8;
      P.lean = sway(t * 0.27, s + 4) * 0.014 + h * 0.008; P.tail = sway(t * K.tail[0], s + 6) * K.tail[1]; const q = slot(t, K.every, s + 8), a = q.a, n = q.n, i = q.i, r = q.r; if (ph == null && idle > 0) { const was = idle < 1 && { ...P }; bored(P, K.does, a, n, i, r, s); if (was) for (const k in was) P[k] = was[k] + (P[k] - was[k]) * idle; }
      if (kind === 'crab') { P.k1 += sway(t * 0.8, s + 1) * 0.12; P.k2 += sway(t * 0.7, s + 3) * 0.12; } if (kind === 'worm') P.bunch += 0.12 + 0.12 * sway(t * 0.33, s); if (joy) { const q = slot(t, 1.15, s + 21), b = q.a, h = 7 + q.r * 6, two = q.r > 0.5; if (K.walk !== 'air') { leap(P, b, 0.1, 0.24, h); if (two) leap(P, b - 0.36, 0.07, 0.17, h * 0.5); } P.tail += sin(b * 20) * 9 * hold(b, 0.1, 0.5, 0.5); }
    } else { P.br = breath(t, K.br * 1.7 + 0.9, s); P.hy = -P.br * 0.9; P.hr = sway(t * 0.17, s) * 0.02; const q = slot(t, K.every * 1.5 + 0.8, s + 12), a = q.a, n = q.n, i = q.i, r = q.r; bored(P, K.sleep, a, n, i, r, s); }
    const w = lazy * soft(Math.abs(up * 2 - 1)); if (w < 1) calm(P, w);
  }
  if (kind === 'parrot' && ph != null) { const b = t * 4.4 + 0.5 * sway(t * 1.1, s), w = 0.3 + 0.7 * soft(0.75 + sway(t * 1.7, s + 9)); const f = soft(v * 4); P.fly = f; P.wing = flap(b) * 0.95 * w * f; P.y += (4 - flap(b - 0.2) * 5 * w) * f; P.tail += flap(b - 0.3) * 4 * f; }
  if (kind === 'fly') air(P, t, s, Math.min(1, up) * still);
  if (kind === 'fish') { const w = Math.min(1, up) * still; P.lean = P.rot = P.y = P.x = 0; P.sq = 1; P.spin = -0.13 + sway(t * 0.45, s + 9) * 0.05 * w; P.fx = (aim(t, 3.4, s + 60, 0.5, 5) * 9 + sway(t * 0.4, s) * 3) * w; P.fy = (aim(t, 4.3, s + 70, 0.45, 5) * 5 + sway(t * 0.6, s + 5) * 3) * w; } // he swims about, the bowl stays where it is
  if (kind === 'pond') P.puff += (0.12 + 0.12 * sway(t * 5.2, s + 7)) * lim(up) * still + 0.1 * P.br * still; // its throat never rests
  if (kind === 'mushroom') P.lean *= 0.4; // a pot stands still, only what grows in it moves
  if (kind === 'axolotl') { P.lean = P.rot = P.y = P.x = 0; P.sq = 1; P.fy = (sway(t * 0.55, s + 5) * 2 - P.br * 0.8) * still; P.fx = sway(t * 0.4, s + 9) * 2.4 * still * lim(up); } // it floats, the cup stays where it is
  if (act != null) TRICK[kind]?.(P, act); if (ph != null && v > 0) GAIT[K.walk](P, ph, v);
}
const actLen = k => ACTS[k] || 1.6;
// one thing from the list, never the same twice in a row. It needs its time: in a short pause there is only a small one
function bored(P, L, a, n, i, r, s) { let k = Math.floor(hash(i, s + 40) * L.length); if (k === Math.floor(hash(i - 1, s + 40) * L.length)) k = (k + 1) % L.length; let d = L[k]; if (d[0] > n) { d = L.find(q => q[0] <= n); if (!d) return; } const b = a - (n - d[0]) * 0.7 * hash(i, s + 44); if (b > 0 && b < d[0]) d[1](P, b, r); }
// a fly in the air: hangs there, trembling, and is somewhere else the next moment
function air(P, t, s, w) { P.fx = (aim(t, 0.95, s + 60, 1.9, 11) * 13 + sway(t * 2.1, s) * 1.6) * w; P.fy = (aim(t, 1.27, s + 70, 1.6, 9) * 8 + sway(t * 2.7, s + 5) * 1.8) * w; P.rot += (aim(t, 0.95, s + 60, 1.9, 11) - aim(t - 0.09, 0.95, s + 60, 1.9, 11)) * 0.22 * w; }

// the pose at this second. Ask for it, use it, forget it: the next pet gets the same object
// ready: 0 to 1 while it bends its knees before a run. home: seconds since it came to a stop
export function pose(kind, { t = 0, act = null, up = 1, joy = 0, ph = null, v = 0, ready = 0, home = null, still = soft((t - 1) / 0.6), idle = 1 } = {}) {
  const P = NOW, Q = WAS, late = 0.085; fill(Q, kind, t - late, act == null || act < late ? null : act - late, up, joy, ph == null ? null : Math.max(0, ph - late * 4.5), v, still, idle); fill(P, kind, t, act, up, joy, ph, v, still, idle);
  if (ready) { P.sq -= 0.12 * ready; P.lean += 0.08 * ready; P.hy += 5 * ready; P.e1 += 0.2 * ready; P.e2 += 0.2 * ready; } if (home != null) { P.lean -= ring(home, 2.1, 5.5) * 0.12; P.sq -= hold(home, 0.07, 0, 0.3) * 0.06; P.hr -= ring(home - 0.05, 2.1, 5) * 0.12; Q.tail += ring(home, 2.4, 3.5) * 18; }
  // what hangs loose comes a moment later
  const turn = Q.hr + Q.rot * 0.6 + Q.lean - P.hr - P.rot * 0.6 - P.lean, fall = Q.y - P.y; P.er += turn * 1.1 + (Q.hx - P.hx) * 0.018; P.e1 += fall * 0.022; P.e2 += fall * 0.022; P.hy += -fall * 0.22; P.tip = Q.tail + fall * 0.8; P.lag = Q.x + Q.hx - P.x - P.hx + turn * 40; P.drop = fall + (P.sq - Q.sq) * 60;
  P.er = Math.max(-0.5, Math.min(0.5, P.er)); P.e1 = Math.max(-0.5, Math.min(0.75, P.e1)); P.e2 = Math.max(-0.5, Math.min(0.75, P.e2)); return P;
}
export const eyesOff = (kind, t) => { const K = some(kind); return t > 1.4 && blinks(t, K.blink, seed(kind), K.long); };
