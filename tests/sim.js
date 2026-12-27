// Many working days, played by the test player as fast as the computer allows, without drawing anything. Loaded into the page by balance.js.
// The dice are seeded, so a day with something and the same day without it start out the same.
import { Bot } from '/tests/bot.js';
import { Play } from '/js/play.js';
import { EVENTS, Shift } from '/js/shift.js';
import * as st from '/js/store.js';
import { GUESTS, TOWNIES } from '/js/people.js';
import { TOWNS } from '/js/towns.js';
import { NEW } from '/js/shops.js';

export const real = Math.random, dice = n => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// a canvas that draws nothing
const grad = { addColorStop() {} }, none = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'measureText' ? s => ({ width: String(s).length * 7 }) : /create/.test(k) ? () => grad : () => {}), set: (t, k, v) => ((t[k] = v), true) });
const ALL = EVENTS.map(e => ({ ...e })), S = st.S, keep = JSON.stringify(st.S);
// every even day is an event day: put the wanted event on all of them. off = the same day, but nothing special happens
export function force(id, off) { const e = ALL.find(q => q.id === id); for (let i = 1; i < EVENTS.length; i++) EVENTS[i] = off ? { ...ALL[0] } : { ...e }; }
export const SEEN = ['cater', 'dark', 'critic', 'gull', 'parade', 'frost', 'ufo', 'rocks', ...NEW.flatMap(b => Object.keys(b.hazards || {}))];
export function setup({ lvl = 60, pace = 'lively', town = 'home', up = {}, day = 60, veteran = lvl > 20, trouble = true, rep = 4.4, coins = 500 }) {
  const o = JSON.parse(keep); for (const k in S) delete S[k]; Object.assign(S, o, { lvl, xp: 0, learn: 9, day, coins, rep, town, up: { ...up } }); S.set.pace = pace; S.set.sfx = S.set.music = false;
  const seen = Object.fromEntries(['hello', ...SEEN.map(k => 't_' + k)].map(k => [k, 1])); S.seen = new Proxy(seen, { get: (t, k) => (k === 'toJSON' ? undefined : k in t || (typeof k === 'string' && /^(t_|c_)/.test(k)) ? 1 : undefined) }); // nothing left to explain
  S.trips = Object.fromEntries(TOWNS.map(t => [t.id, { stars: 30, days: 20 }])); if (veteran) for (const g of [...GUESTS, ...TOWNIES]) S.met[g.id] = { v: 8 };
}
// one day. watch(s, p) may look at it all the time
export function play({ seed = 1, skill = 0.9, react = 0.32, dream = 0, ev = null, off = false, mode = 'day', trouble = true, watch = null, cater = true, make = null, ...o }) {
  if (ev) { force(ev, off); o.day = 60 + (seed % 20) * 2; } else o.day = 61 + (seed % 20) * 2; setup(o); Math.random = dice(seed * 7919 + 13);
  let r = { calls: 0 }; const p = new Play({ W: 390, H: 780, st: 0, sb: 0, scale: 1, k: 1 }, { mode, look: '', onOver() {}, onPause() {}, onOffer: (o, cb) => cb(cater) }), s = p.shift, bot = new Bot(p, { skill, react }); bot.c = none; if (dream) bot.sees = d => d.oven.t > d.oven.dur + (d.nap ??= -Math.log(1 - Math.random()) * dream); // looks at the ovens only now and then p.back = none;
  p.frame = (c, dt) => { p.t += dt; s.update(dt); p.bench.update(dt); p.fx.length = p.words.length = p.fly.length = p.says.length = 0; p.bird(none, dt, p.t); }; if (!trouble) s.todo = s.todo.filter(q => q[0] === 'cater' && ev === 'cater'); if (make) make(s, p);
  Object.assign(r, { left: 0, leftN: 0, waitS: 0, n: 0, come: 0, critters: 0, cats: {}, items: 0, chips: 0, rush: 0, cater: 0, pays: 0, big: 0, clocks: 0, early: 0, ev: s.stat.ev, events: {} }); const emit = s.emit;
  s.emit = (e, a, b, x) => { r.events[e] = (r.events[e] || 0) + 1; if (e === 'haz') r.events['haz_' + a.id] = 1; if (e === 'arrive') { r.come++; if (s.t > s.dur * 0.1 && s.t < s.dur * 0.3) r.early++; if (a.cater) r.cater++; else { r.items += a.items.length; if (a.items.length > 1) r.big++; r.chips += a.items.filter(i => i.o.chips.length).length; for (const i of a.items) r.cats[i.o.cat] = (r.cats[i.o.cat] || 0) + 1; } if (a.g.animal && a.g.animal !== 'alien') r.critters++; } if (e === 'pay') { r.left += Math.max(0, a.pat); r.leftN++; r.pays += a.pay; } emit(e, a, b, x); };
  while (!s.over && r.n++ < 30 * 420) { bot.tick(1 / 30); r.clocks += s.guests.filter(g => g.state === 'wait' && !g.sits && !(g.look > 0)).length; if (s.rushing) r.rush += 1 / 30; r.waitS += s.guests.some(g => g.state === 'wait') ? 1 / 30 : 0; if (watch) watch(s, p, r); }
  const T = s.stat, all = T.served + T.lost + T.sentBack, q = T.items ? T.quality / T.items : 0, stars = s.failed || !T.served ? 0 : 1 + (T.served / all >= 0.8 && q >= 0.75 ? 1 : 0) + (T.served / all >= 0.95 && q >= 0.88 ? 1 : 0), goals = s.met.filter(Boolean).length; Math.random = real;
  return { ...r, over: s.over, failed: +s.failed, served: T.served, lost: T.lost, back: T.sentBack, coins: s.failed ? T.coins / 2 : T.coins, tips: T.tips, burnt: T.burnt, fires: T.fires, happy: T.happy, waste: T.waste, perfect: T.perfect, quality: q, stars, goals, left: r.leftN ? r.left / r.leftN : 0, clocks: r.clocks / Math.max(1, r.n), secs: s.t, helped: r.events.helped || 0, plan: s.plan, cat: s.plan.ev.cat };
}
// the numbers that get compared, for many days in a row
export const KEYS = ['come', 'served', 'items', 'lost', 'back', 'left', 'clocks', 'coins', 'tips', 'stars', 'failed', 'burnt', 'fires', 'waste', 'goals', 'rush', 'critters', 'chips', 'big', 'cater', 'secs', 'early', 'evN', 'evCoins'];
export function many(o, n, from = 0) { const out = Object.fromEntries(KEYS.map(k => [k, []])); out.cat = []; for (let i = from; i < from + n; i++) { const r = play({ ...o, seed: i }); r.evN = r.ev?.n || 0; r.evCoins = r.ev?.coins || 0; for (const k of KEYS) out[k].push(+r[k] || 0); out.cat.push(r); delete r.plan; } return out; }
export const mean = L => L.reduce((a, b) => a + b, 0) / Math.max(1, L.length);
export const err = L => { const m = mean(L); return Math.sqrt(L.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, L.length - 1) / Math.max(1, L.length)); };
