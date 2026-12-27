// Small tools that make things move as if they were alive. Nothing here remembers anything: every value is worked out from the time and a seed,
// so a picture taken at the same second always looks the same. Nothing is allocated either (slot and foot fill in one shared object: read it at once).
const TAU = Math.PI * 2;
export const lim = x => (x > 0 ? (x < 1 ? x : 1) : 0);
export const soft = x => { x = lim(x); return x * x * (3 - 2 * x); };
// 0 to 1 out of a whole number and a seed, and a seed out of a name
export const hash = (n, s = 0) => { let h = Math.imul(n | 0, 374761393) + Math.imul(s | 0, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const seedOf = s => { let h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i) | 0; return h & 0xffff; };
// drifts between -1 and 1 and never comes round to the same path again. About one bend for every whole t
export const sway = (t, s = 0) => { const i = Math.floor(t), a = hash(i, s), b = hash(i + 1, s); return (a + (b - a) * soft(t - i)) * 2 - 1; };
// from 0 to 1 a seconds after it is let go: shoots past, comes back and settles. f = swings a second, d = how fast it calms down
export const spring = (a, f = 1.5, d = 6) => (a <= 0 ? 0 : 1 - Math.exp(-d * a) * (Math.cos(TAU * f * a) + d / (TAU * f) * Math.sin(TAU * f * a)));
// a shiver that dies away
export const ring = (a, f = 4, d = 5) => (a <= 0 ? 0 : Math.exp(-d * a) * Math.sin(TAU * f * a));
// up quickly, stay a while, down at its own speed
export const hold = (a, up, stay, down) => (a <= 0 ? 0 : a < up ? soft(a / up) : 1 - soft((a - up - stay) / down));
// eases from one key to the next: [second, value, second, value, ...]
export const track = (a, K) => { if (a == null || !(a > K[0])) return K[1]; for (let i = 2; i < K.length; i += 2) if (a < K[i]) return K[i - 1] + (K[i + 1] - K[i - 1]) * soft((a - K[i - 2]) / (K[i] - K[i - 2])); return K[K.length - 1]; };
// time cut into pieces of uneven length, about `every` seconds each: which piece it is (i), how long ago it began (a), how long it is (n) and a lucky number (r)
const SLOT = { i: 0, a: 0, n: 1, r: 0 }, from = (k, every, s) => (k + hash(k, s) * 0.6) * every;
export const slot = (t, every, s = 0) => { let k = Math.floor(t / every); if (t < from(k, every, s)) k--; const b = from(k, every, s); SLOT.i = k; SLOT.a = t - b; SLOT.n = from(k + 1, every, s) - b; SLOT.r = hash(k, s + 57); return SLOT; };
// looks at one thing after the other, -1 to 1: a quick turn, then it stays there for a while. Often it is the middle
const spot = (i, s) => { const h = hash(i, s + 91); return h < 0.36 ? 0 : h < 0.68 ? -0.4 - (h - 0.36) * 1.875 : 0.4 + (h - 0.68) * 1.875; };
export const aim = (t, every, s = 0, f = 1.5, d = 7) => { const q = slot(t, every, s), a = spot(q.i - 1, s); return a + (spot(q.i, s) - a) * spring(q.a, f, d); };
// are the eyes shut just now? Now and then twice in a row. long = how long they stay shut
export const blinks = (t, every = 3.4, s = 0, long = 0.12) => { const q = slot(t, every, s + 13); return q.a < long || (q.r > 0.74 && q.a > long + 0.12 && q.a < long * 2 + 0.12); };
// -1 to 1: in, a short stop, slowly out, and a rest. No two breaths are quite as long
export const breath = (t, long = 3, s = 0) => { const p = t / long + sway(t * 0.21, s) * 0.35, f = p - Math.floor(p), deep = 0.82 + hash(Math.floor(p), s) * 0.18; return (f < 0.34 ? soft(f / 0.34) : f < 0.44 ? 1 : 1 - soft((f - 0.44) / 0.42)) * 2 * deep - 1; };
// one foot in one step (p counts steps). While it is on the ground it goes back exactly as fast as the body goes forward, so it does not slide.
// Then it swings to the front. x: 1 in front, -1 behind. y: how high, 0 to 1. down = the part of the step it stands
const FOOT = { x: 0, y: 0 };
export const foot = (p, down = 0.6) => { p -= Math.floor(p); if (p < down) { FOOT.x = 1 - 2 * p / down; FOOT.y = 0; } else { const u = (p - down) / (1 - down); FOOT.x = -1 + 2 * soft(u); FOOT.y = Math.sin(Math.pow(u, 0.8) * Math.PI); } return FOOT; };
// from 0 to 1 with a start and a stop: a and b are the parts of the way it needs to get going and to slow down
export const glide = (x, a = 0.25, b = 0.35) => { x = lim(x); const v = 1 / (1 - (a + b) / 2); return x < a ? v * x * x / (2 * a) : x > 1 - b ? 1 - v * (1 - x) * (1 - x) / (2 * b) : v * (x - a / 2); };
