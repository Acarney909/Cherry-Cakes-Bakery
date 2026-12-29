// The rules of one working day. No drawing here, so it can be tested on its own.
import { CATS, CAT_IDS } from './recipes.js';
import { S, up, fx, price, recipesNow, secretsNow, guestsNow, stars, hearts, charm, today, occasion, tally, most, save, dayNow, menuOf } from './store.js';
import { thisWeek, weekNo, weekMenu } from './week.js';
import { GOODS, have, goodiesOpen } from './goodies.js';
import { HAZARDS, TOWNS, dayOf } from './towns.js';
import { hazardOf, strange } from './shops.js';
import { GUESTS } from './people.js';
import { orderNow, castNow, delivered } from './stories.js';
import { clamp, lerp, rnd } from './draw.js';
import { specOf, fussy, stock, newDish, isEmpty, bakeDone, judge, verdict, plan, snap } from './kitchen.js';

// speed = how fast people come in, wait = how long they wait, bake = how long a bake takes, pay = what they pay. Prices for each pace are in store.js
export const PACE = { cozy: { name: 'Cozy', text: 'Nobody walks out, the shop never closes early, and fires start slowly', speed: 0.75, wait: 2.59, bake: 1.54, pay: 0.8 }, lively: { name: 'Lively', text: 'Lose all your hearts and the day is lost', speed: 1, wait: 1.61, bake: 1.43, pay: 1 }, frenzy: { name: 'Frenzy', text: 'Fewer hearts, fussier orders, 40% more coins', speed: 1.35, wait: 1.16, bake: 1.32, pay: 1.4 } };
for (const k in PACE) PACE[k].id = k;
// did = what the closing page says about it. n = how often it happened
export const EVENTS = [
  { id: 'normal' },
  { id: 'craze', name: 'craze', text: 'Almost everyone wants the same thing, and pays 40% extra for it.', did: (n, e) => `${n} ${CATS[e.cat][n === 1 ? 'one' : 'name'].toLowerCase()} sold` },
  { id: 'critters', name: 'Critter parade', text: 'Most customers today have paws, wings, fins or whiskers. A happy one leaves a shiny present.', did: n => `${n} ${n === 1 ? 'animal' : 'animals'} left a present` },
  { id: 'cater', name: 'Catering day', text: 'The phone rings at least twice. Big boxes to fill, and big money for filling them right.', did: n => (n ? `${n} ${n === 1 ? 'box' : 'boxes'} filled just right` : 'No box was quite right') },
  { id: 'party', name: 'Party orders', text: 'Most people want two or three things today, and tips are 50% bigger.', did: n => `${n} big ${n === 1 ? 'order' : 'orders'}, and better tips` },
  { id: 'fussy', name: 'Fussy day', text: 'Almost everyone wants it their own way, and pays 20% extra for that. Read the tickets!', did: n => `${n} special ${n === 1 ? 'wish' : 'wishes'} granted` },
  { id: 'double', name: 'Double rush', text: 'Two rush hours today, and everyone tips 50% more while they last.', did: n => `${n} ${n === 1 ? 'person' : 'people'} served in the rush` },
  { id: 'hot', name: 'Heatwave', text: 'Bakes are done a quarter sooner, and burn sooner too. Drinks and sundaes are popular, and pay 25% extra.', did: n => `${n} cold ${n === 1 ? 'treat' : 'treats'} sold` },
  { id: 'sweet', name: 'Sweet tooth day', text: 'Every tip is doubled.', did: n => `${n} double ${n === 1 ? 'tip' : 'tips'}` },
];
const DRIVER = { id: 'driver', name: 'Catering', skin: '#e0a074', hair: 'short', hairC: '#5b3a22', cloth: '#4b83c4', extra: ['cap'], fav: 'cupcake', trait: '', voice: 'm' };
const DRIVERS = [DRIVER, { ...DRIVER, id: 'driver2', skin: '#96603d', hair: 'curly', hairC: '#2a1f24', cloth: '#5d9a63' }]; // on a catering day two of them may meet
const CRITIC = { id: 'critic', name: 'The critic', skin: '#f3c9a5', hair: 'bun', hairC: '#8f8a90', cloth: '#3a3038', extra: ['glasses', 'earrings'], fav: 'layer', trait: '', voice: 'f' };

// how many people wait at the counter at once. Everybody behind them sits down, see tempo()
export const FRONT = 3;
const COLD = ['drink', 'sundae'];

// The first three shifts are lessons: no events, nothing goes wrong on purpose. S.learn counts them.
// a day that is played again keeps its own number, so it is the same kind of day as it was
const dayNo = () => S.again?.day || S.day;
export const calm = (day = dayNo()) => S.learn < 3 || day < 4;
// ---- how hard a day is. Every stop on the map has its own difficulty, and keeps it when it is played again.
// skill = the level most people have when they get there. heat goes from 0 to 1 over the first ten shops: up a little every day, a small breather at the start of each new shop. The shops after those go on from there, a little hotter each time.
// (The 9 stays 9 when shops are added, or every day that was already played would get easier)
// wait = people's patience, flow = how fast they come. Upgrades have to keep up with both.
export function hard() {
  const s = Math.max(0, TOWNS.findIndex(t => t.id === S.town)), i = Math.min(dayNow() - 1, TOWNS[s].days - 1), n = dayOf(S.town, i), skill = n < 15 ? n : 14 + (n - 14) * 0.75, heat = (s > 9 ? 0.7 + (s - 9) * 0.018 : s / 9 * 0.7) + 0.3 * (s ? i / (TOWNS[s].days - 1) : clamp((i - 9) / 20));
  return { n, s, lvl: Math.min(S.lvl, Math.round(skill)), skill, heat, wait: 1 - 0.62 * heat, flow: 1 + 0.6 * heat, step: 1 + Math.min(4, Math.floor((0.35 * clamp((skill - 1) / 24) + 0.65 * heat) * 5)) };
}
export const STEPS = ['Gentle', 'Easy going', 'Busy', 'Tough', 'Wild'];
// ---- what is baked on a day. A few kinds of treats, not all of them: whatever has waited longest comes first, so everything has its turn within about a week. Some quick ones, some slow ones, what has been away for a week before anything else, and in a shop away from home at least two of its own
const MORE = { layer: 0.7, pancake: 0.8, tart: 0.35, muffin: 0.15, brownie: 0.15 }; // people wait a little longer for what takes more work
const SLOW = ['pie', 'pastry', 'bread', 'macaron', 'layer', 'pancake'];
const LATER = ['brownie', 'muffin', 'pancake', 'tart']; // a day from before menus were written down never had these, and is worked out the way it was back then (old)
export function kinds(from, day, k, must = [], real = () => [], old = false) {
  const has = CAT_IDS.filter(c => from.some(r => r.cat === c)), local = new Set(from.filter(r => r.town).map(r => r.cat)), slow = c => SLOW.includes(c), last = {}; let out = [];
  // the days before are gone through again, which gives the same answer every time. What was really baked back then counts, where it was written down
  for (let d = 0; d <= day; d++) {
    const wait = c => d - (last[c] ?? -rnd(CAT_IDS.indexOf(c) * 7.3) * 6) + rnd(d * 1.9 + CAT_IDS.indexOf(c) * 5.1) * 1.2, m = k > 3 && d % 2 ? (k - 1) >> 1 : k >> 1, L = has.map(c => [wait(c), c]).sort((a, b) => b[0] - a[0]).map(q => q[1]), n = f => out.filter(f).length, add = ok => { for (const c of L) if (out.length < k && !out.includes(c) && ok(c)) out.push(c); };
    const was = d < day ? real(day - d) : []; if (was.length) { for (const c of was) last[c] = d; continue; }
    out = d < day ? [] : [...new Set(must)].filter(c => has.includes(c)); if (!old) add(c => wait(c) > 7 && out.length < k - 2 && !(slow(c) && n(slow) >= m)); add(c => local.has(c) && n(q => local.has(q)) < 2 && !(slow(c) && n(slow))); add(c => (slow(c) ? n(slow) < m : n(q => !slow(q)) < k - m)); add(() => true); for (const c of out) last[c] = d;
  }
  const quick = has.find(c => !slow(c) && !out.includes(c)); if (out.length > 1 && out.every(slow) && quick) out[out.length - 1] = quick; return out;
}
// Surprises arrive one at a time, in this order. Each must be met (and explained) before the next can happen.
const SURPRISES = ['cater', 'dark', 'critic'];
// Everything about a day is settled before the doors open, so the day screen can show it: the event, the menu and three goals.
export function dayPlan(day = dayNo()) {
  const H = hard(), seed = day * 7.3, ev = { ...EVENTS[calm(day) || day % 2 ? 0 : 1 + Math.floor(rnd(day * 7.3) * (EVENTS.length - 1))] };
  // a day that is played again has the kinds it had back then, not all that were learned since. A story's order can always be baked, and something that was only just unlocked goes on the menu right away
  const again = !!S.again, kept = again ? menuOf(S.again.id, S.again.i) : [], from = [...recipesNow(), ...secretsNow(), ...S.custom].filter(r => !again || (kept.length ? kept.includes(r.cat) : CATS[r.cat].lvl <= H.skill && !LATER.includes(r.cat))), tale = !again && S.learn ? orderNow() : null, debut = again || S.lvl < 2 ? null : CAT_IDS.findLast(c => CATS[c].lvl <= S.lvl && !recipesNow().some(r => r.cat === c && S.rec[r.id])); // a kind she has never made comes first
  // one new kind a day is enough to learn. The others wait for their turn, as long as the rest can fill a menu
  const size = H.n < 8 ? 3 : H.s < 5 ? 4 : 5, made = new Set(again ? [] : from.filter(r => S.rec[r.id] || r.cat === debut || r.cat === tale?.r.cat).map(r => r.cat)), known = made.size > size ? from.filter(r => made.has(r.cat)) : from;
  const past = again ? undefined : ago => { let n = H.n - ago; for (const t of TOWNS) { if (n <= t.days) return n > 0 ? menuOf(t.id, n - 1) : []; n -= t.days; } return []; };
  const open = kept.length ? kept : kinds(known, day, size, [tale?.r.cat, ...(ev.id === 'hot' ? COLD : []), debut], past, again);
  if (ev.id === 'craze') { ev.cat = open[Math.floor(rnd(seed + 2) * open.length)]; ev.name = CATS[ev.cat].one + ' craze'; ev.text = `Almost everyone wants ${CATS[ev.cat].name.toLowerCase()} today, and pays 40% extra for them.`; }
  const list = recipesNow().filter(r => open.includes(r.cat)), special = calm(day) ? null : list[Math.floor(rnd(seed + 5) * list.length)], menu = dayMenu(seed, special, from.filter(r => open.includes(r.cat))), pace = PACE[S.set.pace] || PACE.lively, dur = Math.min(150, 88 + H.lvl * 2.2);
  const guests = Math.round(Math.min(crowd(dur, pace, day, H.lvl), dur * pace.speed ** 0.3 / 9.5) * ({ party: 0.8, cater: 0.8 }[ev.id] || 1)); // bigger orders, fewer people
  return { ev, special, menu, kinds: open, hard: H, all: 15 + (S.again ? H.lvl : S.lvl) * 3, dur, guests, goals: goalsFor(day, seed, menu, guests, ev, H.lvl), lives: S.set.pace === 'cozy' ? 0 : (S.set.pace === 'frenzy' ? 3 : 5) + up('spare') };
}
// about how many people come in
const crowd = (dur, pace, day, L = S.lvl) => Math.max(4, Math.round(dur / (lerp(11, 6.2, clamp((L - 1) / 24)) * (day < 3 ? 1 : 0.9) / pace.speed) * (S.learn ? lerp(0.9, 0.72, clamp(L / 28)) : 0.7)));
// The weekly challenge: one shift under one special rule, with one goal. It does not use up a day.
export function weekPlan(rule = thisWeek()) {
  const pace = PACE[S.set.pace] || PACE.lively, dur = 105, guests = crowd(dur, pace, 9), n = Math.max(3, Math.round(guests * rule.share)), menu = dayMenu(weekNo() * 3.7 + S.lvl, null, few(weekMenu(rule, recipesNow()), weekNo() % 99));
  return { ev: { id: rule.animals ? 'critters' : 'week', name: rule.name, text: rule.text }, special: null, menu, dur, guests, goals: [{ id: 'week', n, text: `Hand over ${n} great orders`, pay: 0 }], lives: rule.lives || (S.set.pace === 'cozy' ? 0 : S.set.pace === 'frenzy' ? 3 : 5) };
}
const few = (from, day) => { const K = kinds(from, day, 5); return from.filter(r => K.includes(r.cat)); }, everything = () => [...recipesNow(), ...secretsNow(), ...S.custom];
// A day serves up to five recipes of each kind, so the menu and the shelves stay readable. Tomorrow has different ones.
function dayMenu(seed, special, from) {
  const cats = {}, out = []; for (const r of from) (cats[r.cat] ||= []).push(r); let i = 0;
  for (const L of Object.values(cats)) { const w = r => (r.id === special?.id ? 99 : 0) + (r.town ? 50 : 0) + (r.lvl === S.lvl ? 3 : 0) + (S.rec[r.id] ? 0 : 1.2) + (r.mine ? 1 : 0) + rnd(seed + ++i * 1.7) * 2; out.push(...L.map(r => [w(r), r]).sort((a, b) => b[0] - a[0]).map(q => q[1]).slice(0, S.town === 'home' ? Math.min(5, 3 + Math.floor(S.lvl / 3)) : Math.min(6, 3 + L.filter(r => r.town).length))); }
  return out;
}
// Three goals a day: one about a treat on the menu, one about skill, one about running the shop.
function goalsFor(day, seed, menu, guests, ev, L) {
  const k = (n, m) => Math.floor(rnd(seed + n) * m), pay = 12 + (S.again ? L : S.lvl) * 4, cats = [...new Set(menu.map(r => r.cat))], cat = ev.cat || cats[k(11, cats.length)], share = ev.cat ? Math.max(2, Math.round(guests * 0.35)) : Math.max(1, Math.min(5, Math.round(guests / cats.length * 0.6))), few = n => Math.max(2, Math.round(guests * n));
  const treat = { id: 'great', cat, n: share, text: share > 1 ? `Serve ${share} great ${CATS[cat].name.toLowerCase()}` : `Serve a great ${CATS[cat].one.toLowerCase()}`, pay };
  const pf = Math.round(Math.min(16, 3 + L * 0.5)), cb = Math.min(12, 3 + Math.floor(L / 4)), rw = Math.min(8, 2 + Math.floor(L / 5));
  const skill = [{ id: 'bestCombo', n: cb, text: `Reach a ×${cb} combo` }, { id: 'perfect', n: pf, text: `Land ${pf} Perfects` }, { id: 'bestRow', n: rw, text: `Get ${rw} orders right in a row` }][day === 1 ? 0 : k(13, 3)];
  const shop = [{ id: 'served', n: few(0.65), text: `Serve ${few(0.65)} customers` }, { id: 'happy', n: few(0.45), text: `Make ${few(0.45)} customers beam` }, { id: 'tips', n: Math.round(guests * (1.2 + L * 0.13)), text: `Earn ${Math.round(guests * (1.2 + L * 0.13))} coins in tips` }, { id: 'clean', n: 1, text: 'No burnt bakes and no fires', end: true }, { id: 'noback', n: 1, text: 'Nothing sent back, nobody walks out', end: true }][day === 1 ? 0 : k(17, 5)];
  return [treat, { ...skill, pay: pay + 4 }, { ...shop, pay: pay + 8 }];
}
export function goalMet(g, stat, closed) { if (g.id === 'great') return (stat.great[g.cat] || 0) >= g.n; if (g.id === 'clean') return closed && !stat.burnt && !stat.fires && stat.served > 0; if (g.id === 'noback') return closed && !stat.sentBack && !stat.lost && stat.served > 0; return stat[g.id] >= g.n; }

// the points of a day: great bakes, happy people, combos, goals and stars, less what went wrong
export const points = (s, won, stars) => Math.max(0, Math.round((s.quality * 100 + s.perfect * 15 + s.happy * 40 + s.bestCombo * 20 + won * 150 + stars * 200 - s.lost * 100 - s.sentBack * 50 - s.burnt * 30 - s.fires * 50) / 10) * 10);
export class Shift {
  constructor({ mode = 'day', emit = () => {}, tips = 1, onOffer = null } = {}) {
    this.week = mode === 'week' ? thisWeek() : null; this.weekNo = weekNo(); const W = this.week; this.mode = mode; this.emit = emit; this.onOffer = onOffer; this.plan = W ? weekPlan(W) : mode === 'day' ? dayPlan() : { ev: EVENTS[0], special: null, goals: [], menu: dayMenu(Math.random() * 99, null, few(everything(), Math.floor(Math.random() * 999))) }; this.hard = mode === 'day' ? this.plan.hard : { lvl: S.lvl, heat: 0, wait: 1, flow: 1 }; const day = mode === 'day', timed = mode !== 'rush', L = S.lvl, ev = this.plan.ev.id;
    this.pace = PACE[timed ? S.set.pace : 'lively'] || PACE.lively; this.cozy = timed && S.set.pace === 'cozy'; this.tipBonus = tips; this.teach = day && !S.learn; this.calm = day && calm();
    this.t = 0; this.dur = timed ? this.plan.dur : Infinity; this.menu = this.plan.menu; this.again = day && S.again ? { ...S.again } : null; this.tale = day && !this.teach && !this.again ? orderNow() : null; this.pantry = stock(this.tale ? [...this.menu, this.tale.r] : this.menu); this.met = this.plan.goals.map(() => false);
    this.slots = FRONT + up('counter'); this.ovens = Array(W?.ovens || 2 + up('oven')).fill(null); this.fires = this.ovens.map(() => null); this.park = [null, null, null]; this.guests = []; this.bench = null; this.ticket = null; this.nextIn = 0.4;
    this.combo = 0; this.row = 0; this.maxLives = W?.lives || (timed ? (S.set.pace === 'frenzy' ? 3 : 5) + (day ? up('spare') : 0) : 3); if (W?.lives) this.cozy = false; this.lives = this.maxLives; this.recent = []; this.recentR = []; this.over = false; this.failed = false; this.rushing = false; this.dark = 0; this.castDue = day && !this.teach ? castNow().filter(g => g.id !== this.tale?.who.id).sort(() => Math.random() - 0.5).slice(0, 3) : []; this.gull = null; this.ice = null; this.parade = null; this.rocks = null; this.haz = null; this.outs = 0; this.slips = 0; { const beast = g => g.animal && !strange(g); this.zoo = W?.animals ? [...new Set([...guestsNow().filter(beast), ...GUESTS.filter(g => beast(g)).sort((a, b) => a.lvl - b.lvl).filter((g, i) => i < 10 || g.lvl <= L)])] : null; } this.familyDue = (this.zoo || guestsNow()).filter(g => g.family).sort(() => Math.random() - 0.5);
    this.stat = { served: 0, lost: 0, sentBack: 0, coins: 0, tips: 0, waste: 0, by: { bake: 0, skill: 0, fancy: 0 }, perfect: 0, bestCombo: 0, bestRow: 0, happy: 0, items: 0, newGuests: [], starUps: [], quality: 0, great: {}, week: 0, burnt: 0, fires: 0, cater: 0, rep0: S.rep };
    this.tol = (1 + fx('hands')) * (this.teach ? 1.35 : L < 3 ? 1.15 : 1) * (this.cozy ? 1.2 : 1);
    this.xp = 1 + fx('cook'); this.uses = 0; this.limit = 3 + up('drawer'); this.helps = { freeze: 0, auto: 0, tips: 0, song: 0 };
    this.hot = W?.hot || (ev === 'hot' ? 0.75 : 1); this.smoke = ev === 'hot' ? 0.75 : 1;
    this.rushes = ev === 'double' ? [[0.1, 0.3], [0.42, 0.66]] : [[0.42, 0.66]]; this.sugar = fx('dust'); this.stat.ev = { id: ev, name: this.plan.ev.name, cat: this.plan.ev.cat, n: 0, coins: 0 }; // what the event of the day brought
    // what goes wrong today, and when
    this.todo = []; if (day && !this.calm) {
      // more can go wrong as the days go by, but only things she has already been shown, plus at most one new one
      const haz = HAZARDS[S.town] || [], all = [...haz, ...SURPRISES], known = all.filter(k => S.seen['t_' + k]), fresh = all.find(k => !S.seen['t_' + k]), heat = clamp((dayNo() - 4) / 40), list = fresh ? [fresh] : []; for (const k of haz) if (fresh !== k && S.seen['t_' + k] && Math.random() < (haz.length > 1 ? 0.6 : 0.75)) list.push(k);
      const n = (Math.random() < 0.45 + heat * 0.5 ? 1 : 0) + (Math.random() < this.hard.heat - 0.4 ? 1 : 0) + (Math.random() < heat * 0.8 ? 1 : 0) + (Math.random() < heat - 0.45 ? 1 : 0); for (let i = 0; i < n && known.length; i++) list.push(known[Math.floor(Math.random() * known.length)]);
      list.sort(() => Math.random() - 0.5).forEach((id, i) => this.todo.push([id, this.dur * (0.14 + (i + Math.random() * 0.6) * 0.66 / list.length)]));
    } else if (!timed) this.todo.push(['cater', 55], ['dark', 95], ['critic', 130], ['cater', 170], ['dark', 220]); { const H = (HAZARDS[S.town] || []).filter(k => S.seen['t_' + k]); if (!timed && H.length) this.todo.push(...[75, 150, 200].map((n, i) => [H[i % H.length], n])); }
    if (this.tale) this.todo.push(['tale', this.dur * 0.24]);
    if (ev === 'cater' && day) { this.todo = this.todo.filter(q => q[0] !== 'cater'); this.todo.push(['cater', this.dur * 0.07], ['cater', this.dur * 0.46]); this.spareCalls = 2; }
  }
  get left() { return Math.max(0, this.dur - this.t); }
  isRush() {
    if (this.mode === 'rush') return this.t % 45 > 30; if (this.calm) return false;
    const f = this.t / this.dur; return this.rushes.some(q => f > q[0] && f < q[1]);
  }
  gap() {
    const base = this.mode === 'rush' ? Math.max(3, 9.5 - this.t * 0.02) : lerp(11, 6.2, clamp((this.hard.lvl - 1) / 24)) / this.hard.flow * lerp(1.12, 0.94, (S.rep - 1) / 4);
    return base * (this.isRush() ? (this.plan.ev.id === 'double' ? 0.45 : 0.58) : 1) * (this.teach ? 1.3 : 1) / this.pace.speed * (0.8 + Math.random() * 0.4);
  }
  // how fast somebody's clock runs. The first three in line are waiting. Whoever came early sits on a chair behind them, and has all the time in the world
  tempo(g, line) {
    const i = line.indexOf(g), sat = g.sits; g.sits = i >= FRONT; if (sat && !g.sits) g.look = Math.max(g.look, 6); if (g.sits || g.look > 0) return 0; // getting up takes a moment too
    return (1 - up('radio') * 0.03) * (i ? 1 : 1 - fx('tray')) * (g.items.length > 1 && g.items.some(q => q.done) ? 1 - fx('wrap') : 1);
  }
  // is there a place for one more? A chair is only offered while nobody in front is getting restless, so a longer counter never brings more than she can handle
  room(W) { return W.length < FRONT || (W.length < this.slots && W.every(g => g.state === 'come' || g.pat > 0.7)); }
  // every kind of trouble is over a little sooner with the right tools
  get lvl() { return S.lvl; }
  taps(n) { return Math.max(1, n - fx('tools')); }
  update(dt) {
    if (this.over) return;
    const H = this.helps, still = H.freeze > 0; for (const k in H) if (H[k] > 0 && (H[k] = Math.max(0, H[k] - dt)) === 0) this.emit('worn', k);
    if (!still) this.t += dt; const r = this.isRush(); if (r !== this.rushing) { this.rushing = r; this.emit('rush', r); }
    const waiting = this.guests.filter(g => g.state !== 'leave');
    if (still) { /* nobody comes in and nothing happens */ } else if (this.t < this.dur) {
      this.nextIn -= dt; if (!waiting.length) this.nextIn = Math.min(this.nextIn, 0.35);
      const j = this.asking ? -1 : this.todo.findIndex(q => this.t >= q[1] && !(q[0] === 'cater' && !this.driver) && !(['dark', 'gull', 'ufo', 'frost', 'parade', 'rocks'].includes(q[0]) && this.trouble) && !(this.haz && ['cater', 'critic'].includes(q[0])) && !(hazardOf(q[0]) && !this.may(q[0]))); if (j >= 0) this.happen(j);
      if (this.nextIn <= 0 && !this.asking && this.room(this.guests.filter(g => g.state !== 'leave'))) { this.arrive(); this.nextIn = this.gap(); }
    } else if (!this.closing) { this.closing = true; this.emit('closing'); }
    const line = this.guests.filter(g => g.state !== 'leave'), panic = (this.fires.some(Boolean) ? 1 + 0.7 * (1 - up('alarm') / 4) : 1) * (this.parade ? 1.8 : 1) * (H.song > 0 ? 0.5 : 1) * (still ? 0 : 1) * this.mod('patience'); if (!still) { this.pests(dt); this.trial(dt); }
    for (const g of [...this.guests]) {
      g.t += dt;
      if (g.state === 'come' && g.t > 0.55) { g.state = 'wait'; g.t = 0; this.emit('order', g); if (!this.ticket) this.pin(g.items[0]); }
      else if (g.state === 'wait') {
        const tempo = this.tempo(g, line); if (g.look > 0 && !still) g.look -= dt;
        g.pat -= dt * tempo * panic * (this.gull?.at === 'guest' && this.gull.who === g ? 2.2 : 1) / g.max;
        if (this.cozy || this.teach) g.pat = Math.max(0.12, g.pat);
        if (g.pat <= 0) this.walkout(g);
        // two warnings: a grumble when the bar turns low, a crosser one when it is nearly gone. Never two people at once.
        else if (!this.cozy && !this.teach && this.t - (this.grumbled ?? -9) > 1.3) { const n = g.pat < 0.22 ? 2 : g.pat < 0.48 ? 1 : 0; if (n > (g.warned || 0)) { g.warned = n; this.grumbled = this.t; this.emit('grumble', g, n - 1); } }
      } else if (g.state === 'leave' && g.t > 1.15) this.guests.splice(this.guests.indexOf(g), 1);
      if (this.over) return;
    }
    this.plan.goals.forEach((g, i) => { if (!this.met[i] && goalMet(g, this.stat, false)) { this.met[i] = true; this.emit('goal', g); } });
    if (!this.dark) this.heat(dt * this.mod('bake'), still || H.auto > 0); if (!still) this.burn(dt); if (this.over) return;
    if (this.t >= this.dur && !this.guests.length) this.finish();
  }
  get trouble() { return !!(this.dark || this.gull || this.ice || this.parade || this.rocks || this.haz || this.fires.some(Boolean)); }
  // ---- what goes wrong only in the shops of js/shops/. One at a time, and never while anything else is wrong or somebody special is waiting.
  // haz = { id, t, ...whatever its start() returned }. What it does is all in the shop's own file: hazards: { id: { can, start, update, mods, won, ... } }
  may(id) { return !this.trouble && !this.guests.some(g => (g.critic || g.cater) && g.state !== 'leave') && (hazardOf(id).can?.(this) ?? true); }
  begin(id) { const H = hazardOf(id); if (!H || this.haz || this.over) return false; this.haz = { id, t: 0, ...H.start?.(this) }; this.emit('haz', this.haz, H); return true; }
  trial(dt) { const h = this.haz; if (!h) return; const H = hazardOf(h.id); h.t += dt; if (H.update?.(this, h, dt) && this.haz === h) this.passed(); else if (this.haz === h && h.t > (H.secs || 24)) this.passed(); }
  // over by itself, or dealt with: then it counts for the sticker book and may leave a little thank-you
  passed() { const h = this.haz; if (!h) return; this.haz = null; this.emit('hazgone', h, hazardOf(h.id)); }
  tame() { const h = this.haz; if (!h) return; const H = hazardOf(h.id); this.haz = null; tally('hz_' + h.id); H.won?.(this, h); this.emit('tamed', h, H); }
  // how much it changes the shop while it lasts: patience (above 1 runs out faster), bake (0 = the ovens wait) and pay. A cozy day feels half of anything bad, and the toolbox takes the edge off
  mod(k) { const h = this.haz; let v = h ? hazardOf(h.id).mods?.(this, h)?.[k] ?? 1 : 1; if (k === 'patience' ? v > 1 : v < 1) v += (1 - v) * fx('tools') * 0.2; if (!this.cozy && !this.teach) return Math.max(0, v); return k === 'patience' ? Math.max(0, v > 1 ? 1 + (v - 1) / 2 : v) : v < 1 ? (1 + Math.max(0, v)) / 2 : v; }
  // small things a shop file may do to the guests: cheer(0.1) makes everybody who waits a little more patient, cheer(-0.1) a little less. Nobody leaves because of it
  cheer(n, who = null) { if (n < 0 && (this.cozy || this.teach)) n /= 2; for (const g of this.guests) if (g.state === 'wait' && (!who || g === who)) g.pat = clamp(g.pat + n, Math.min(g.pat, 0.12), 1); }
  gift(n) { n = Math.round(n); this.stat.coins += n; this.emit('gift', n); return n; }
  sound(name, a) { this.emit('sound', name, a); }
  // ---- what goes wrong only in other towns
  // a seagull goes for a treat on a plate, or else bothers a customer. Three taps send it off, but it hops around
  perch() { const L = this.park.map((d, i) => (d && !isEmpty(d) ? { at: 'plate', i } : null)).filter(Boolean), W = this.guests.filter(g => g.state === 'wait').map(who => ({ at: 'guest', who })), q = this.gull, P = L.length && Math.random() < 0.75 ? L : W.length ? W : L, far = P.filter(p => !(p.at === q.at && p.i === q.i && p.who === q.who)), p = (far.length ? far : P)[Math.floor(Math.random() * (far.length || P.length))] || { at: 'rail' }; Object.assign(q, { i: undefined, who: undefined, ...p, t: 0 }); }
  shoo() { const q = this.gull; if (!q) return; if (--q.hp <= 0) { this.gull = null; tally(q.ufo ? 'ufos' : 'gulls'); this.emit('shooed', q.ufo); } else { this.perch(); this.emit('hop'); } }
  chip(i) { if (!this.ice?.[i]) return; if (--this.ice[i] <= 0) tally('thawed'); this.emit('chip', i, this.ice[i]); if (!this.ice.some(Boolean)) { this.ice = null; this.emit('thawed'); } }
  shine() { if (!this.parade) return; if (--this.parade.hp <= 0) { this.parade = null; tally('parades'); for (const g of this.guests) if (g.state === 'wait') g.pat = Math.min(1, g.pat + 0.12); this.emit('shone'); } else this.emit('blink'); }
  // rocks from space: each one is on its way to a customer or an oven. Tap it before it lands. Gold ones are worth coins, big ones take two taps
  smash(k) { const R = this.rocks; if (!R || !R.list.includes(k)) return; if (--k.hp > 0) return this.emit('crack', k); R.list.splice(R.list.indexOf(k), 1); tally('rocks'); if (k.gold) this.stat.coins += 6; this.emit('smash', k); }
  shower(dt) {
    const R = this.rocks; if (!R) return; if (R.left > 0 && (R.next -= dt) <= 0) {
      R.left--; R.next = (this.cozy ? 2 : 1.25) * (0.75 + Math.random() * 0.5); const W = this.guests.filter(g => g.state === 'wait'), who = W[Math.floor(Math.random() * W.length)], oven = !who || Math.random() < 0.4, big = Math.random() < 0.25;
      R.list.push({ id: R.left, at: oven ? 'oven' : 'guest', who, i: Math.floor(Math.random() * this.ovens.length), sx: Math.random(), t: 0, dur: (this.cozy ? 4 : 2.7) + (big ? 0.7 : 0), hp: big ? this.taps(2) : 1, big, gold: !big && Math.random() < 0.25 });
    }
    for (const k of [...R.list]) if ((k.t += dt) >= k.dur) {
      R.list.splice(R.list.indexOf(k), 1); R.hits++; const d = k.at === 'oven' ? this.ovens[k.i] : null; if (d && !this.cozy) { this.ovens[k.i] = null; this.slips++; this.emit('dent', k, d); } else { if (k.at === 'guest' && k.who.state === 'wait') k.who.pat = Math.max(0.02, k.who.pat - (this.cozy ? 0.08 : 0.2)); this.emit('thump', k); }
    }
    if (!R.left && !R.list.length) { if (!R.hits) for (const g of this.guests) if (g.state === 'wait') g.pat = Math.min(1, g.pat + 0.15); this.rocks = null; this.emit('clear', !R.hits); }
  }
  pests(dt) {
    this.shower(dt);
    const q = this.gull; if (q) { q.t += dt; q.age += dt; const gone = (q.at === 'plate' && !this.park[q.i]) || (q.at === 'guest' && q.who.state !== 'wait') || (q.at === 'rail' && q.t > 1.5); if (q.age > 20) { this.gull = null; this.emit('flew'); } else if (gone) this.perch(); else if (q.at === 'plate' && q.t > (this.cozy ? 7 : 4.2)) { const d = this.park[q.i]; this.park[q.i] = null; this.gull = null; this.slips++; this.emit('stolen', d, q.i); } }
    if (this.ice && (this.iceT += dt) > 24) { this.ice = null; this.emit('thawed'); } if (this.parade && (this.parade.t += dt) > 15) { this.parade = null; this.emit('drove'); }
  }
  // a driver who is not here already
  get driver() { return DRIVERS.slice(0, this.plan.ev.id === 'cater' ? 2 : 1).find(d => !this.guests.some(g => g.g === d)); }
  // (ice is thin on the ovens she bought herself)
  happen(j) {
    const [id] = this.todo[j], busy = this.guests.filter(g => g.state !== 'leave').length;
    if (id === 'gull' || id === 'ufo') { this.todo.splice(j, 1); this.gull = { hp: this.taps(3), t: 0, age: 0, ufo: id === 'ufo' }; this.perch(); this.emit(id); return; } if (id === 'rocks') { this.todo.splice(j, 1); this.rocks = { left: this.cozy ? 5 : Math.min(12, 7 + Math.floor(S.lvl / 10)), next: 0.8, hits: 0, list: [] }; this.emit('rocks'); return; } if (id === 'frost') { this.todo.splice(j, 1); this.ice = this.ovens.map((_, i) => (i < 2 ? this.taps(this.cozy ? 2 : 4) : 1)); this.iceT = 0; this.emit('frost'); return; } if (id === 'parade') { this.todo.splice(j, 1); this.parade = { hp: this.taps(6), t: 0 }; this.emit('parade'); return; }
    if (hazardOf(id)) { this.todo.splice(j, 1); this.begin(id); return; }
    if (id === 'tale') { if (busy >= this.slots || this.guests.some(g => g.g.id === this.tale.who.id)) return; this.todo.splice(j, 1); const g = this.arrive(this.tale.who, [this.tale.r]); g.tale = true; g.max *= 1.7; return; }
    if (id === 'dark') { this.todo.splice(j, 1); this.dark = this.taps(4); this.emit('dark'); return; }
    if (busy >= this.slots || (id === 'critic' && this.guests.some(g => g.critic))) return; this.todo.splice(j, 1);
    if (id === 'critic') return this.arrive(CRITIC);
    // a catering call: a box of the same treat, no fuss, well paid
    const L = this.menu.filter(r => !['layer', 'bread', 'pastry'].includes(r.cat)), r = L.length ? L[Math.floor(Math.random() * L.length)] : this.menu[0], busyDay = this.plan.ev.id === 'cater', n = busyDay ? (S.lvl > 24 ? 4 : 3) : Math.min(6, 3 + Math.floor(S.lvl / 7)), pay = Math.round(r.price * n * (1 + (busyDay ? 3 : 0.9) * (1 + fx('van')))), secs = Math.round((n * 15 * (1 + (MORE[r.cat] || 0) * 0.6) + 22) * this.pace.wait * (1 + up('van') * 0.1));
    const yes = () => { const g = this.arrive(this.driver || DRIVER, Array.from({ length: n }, () => r)); g.max = secs; g.bonus = Math.round(pay - r.price * n); }, offer = { r, n, pay, secs };
    if (this.onOffer) { this.asking = true; this.onOffer(offer, ok => { this.asking = false; if (ok && !this.over) yes(); else if (this.spareCalls > 0) { this.spareCalls--; this.todo.push(['cater', this.t + 14]); } }); } else yes();
  }
  arrive(who = null, fixed = null) {
    const here = new Set(this.guests.map(g => g.g.id)), free = [...Array(this.slots).keys()].filter(i => !this.guests.some(g => g.slot === i && g.state !== 'leave')); let pick = who;
    if (!pick && this.plan.ev.id === 'critters' && !this.zoo && Math.random() < 0.6) {
      // the animals of this town, and the ones from home who came along for the parade
      const L = [...new Set([...guestsNow(), ...GUESTS.filter(g => g.lvl <= S.lvl)])].filter(g => g.animal && g.animal !== 'alien' && !here.has(g.id)), R = L.filter(g => !this.recent.includes(g.id)); if (L.length) pick = weighted(R.length ? R : L, g => (g.town ? 2 : 1) * (g.family ? 1.5 : 1));
    }
    if (!pick && this.familyDue.length && this.t > 6 && Math.random() < 0.45) pick = this.familyDue.pop();
    if (!pick && this.castDue.length && this.t > 12 && Math.random() < 0.3) pick = this.castDue.pop();
    if (!pick || here.has(pick.id)) {
      const all = (this.zoo || guestsNow()).filter(g => !here.has(g.id)), rested = all.filter(g => !this.recent.includes(g.id)), list = rested.length ? rested : all; if (!list.length) return null;
      pick = weighted(list, g => (S.met[g.id] ? 1 : 3) * (this.plan.ev.id === 'critters' && g.animal && g.animal !== 'alien' ? 7 : 1) * (g.family ? 0.6 : 1) * (S.town !== 'home' && !g.town && !g.family ? 0.3 : 1));
    }
    const day = this.mode === 'day', L = this.hard.lvl, heat = this.hard.heat, ev = this.plan.ev.id, party = ev === 'party', critic = pick === CRITIC; let n = 1;
    if (!who) { this.recent.push(pick.id); if (this.recent.length > 9) this.recent.shift(); }
    if (!critic && !this.teach && L > 2) { if (Math.random() < clamp(0.06 + L * 0.007 + heat * 0.15 + (pick.trait === 'hungry' ? 0.3 : 0) + (party ? 0.35 : 0), 0, party ? 0.8 + heat * 0.12 : 0.8)) n = 2; if (n === 2 && L > 9 && Math.random() < (party ? 0.35 + heat * 0.25 : 0.04 + L * 0.002)) n = 3; } if (this.week) n = this.week.twins ? 2 : Math.min(n, 2);
    const g = { g: pick, items: [], slot: free.length ? free[Math.floor(Math.random() * free.length)] : 0, state: 'come', t: 0, pat: 1, critic, cater: DRIVERS.includes(pick), bonus: 0, look: up('sign') ? up('sign') + 1 : 0, isNew: !who && !S.met[pick.id] };
    const twin = this.week?.twins && this.recipe(pick); for (let i = 0; i < (fixed ? fixed.length : n); i++) g.items.push(this.item(fixed ? fixed[i] : twin || this.recipe(pick), g, !fixed && !this.teach && !twin));
    const work = g.items.reduce((s, i) => s + 0.75 + (MORE[i.o.cat] || 0) + (CATS[i.o.cat].bake ? 0.25 : 0) + Math.max(0, i.o.n - 3) * 0.12, 0);
    g.max = (lerp(this.calm || !day ? 48 : 42, 26, clamp((L - 1) / 24)) * (this.mode === 'rush' ? Math.max(0.35, 1 - this.t / 520) : 1) + 13 * (work - 1)) * this.hard.wait * this.pace.wait * (1 + fx('chairs')) * ({ calm: 1.25, quick: 0.84 }[pick.trait] || 1);
    if (!who) { if (g.isNew) this.stat.newGuests.push(pick); S.met[pick.id] ||= { v: 0 }; }
    this.guests.push(g); this.emit('arrive', g); return g;
  }
  recipe(pick) {
    const local = this.menu.filter(r => r.town), list = local.length && Math.random() < 0.65 ? local : this.menu, cats = [...new Set(list.map(r => r.cat))], ev = this.plan.ev;
    // the treat in today's first goal has to be ordered often enough to reach it
    const goal = this.plan.goals[0], owed = goal?.id === 'great' ? goal.n + 1 - (this.asked?.[goal.cat] || 0) : 0, push = owed > 0 && (this.t / this.dur > 0.35 || !Number.isFinite(this.dur)) && Math.random() < 0.6;
    if (ev.cat && !push && Math.random() < 0.75 && this.menu.some(r => r.cat === ev.cat)) return this.variety(this.menu.filter(r => r.cat === ev.cat));
    if (!push && this.plan.special && Math.random() < 0.13) return this.plan.special;
    const cat = push ? goal.cat : weighted(cats, c => (pick.fav === c ? 2.6 : 1) * (list.some(x => x.town && x.cat === c) ? 1.8 : 1) * (ev.id === 'hot' && COLD.includes(c) ? 3.5 : 1) * (c === 'layer' ? 0.8 : 1));
    return this.variety((push ? this.menu : list).filter(x => x.cat === cat));
  }
  // not the same one again and again
  variety(L) {
    const r = weighted(L, x => (this.recentR.includes(x.id) ? (x.town ? 0.45 : 0.15) : 1) * (x.lvl === S.lvl ? 2.5 : 1) * (S.rec[x.id] ? 1 : 2) * (x.mine ? 1.4 : 1) * (x.town ? 2.6 : 1));
    this.recentR.push(r.id); if (this.recentR.length > 8) this.recentR.shift(); return r;
  }
  item(r, guest, picky = false) {
    const o = specOf(r); (this.asked ||= {})[o.cat] = (this.asked[o.cat] || 0) + 1; if (picky) { const p = Math.min(0.62, clamp(0.12 + this.hard.lvl * 0.022, 0, 0.55) + 0.2 * this.hard.heat + (S.set.pace === 'frenzy' && this.mode === 'day' ? 0.12 : 0)) /* some always take it as it comes, or a fussy day would be like any other */ + (this.plan.ev.id === 'fussy' ? 0.85 : 0) + (guest.critic ? 1 : 0); if (S.learn > 1 && !this.week && Math.random() < p) fussy(o, this.pantry[o.cat], this.hard.lvl); }
    if (this.week) this.bend(o); return { r, o, guest, done: false, q: 0 };
  }

  // this week's rule, applied to one order
  bend(o) {
    const w = this.week, t = o.ts[0]?.[0]; if (w.double && t) { o.ts = o.ts.map(([k, n]) => [k, Math.min(12, n * 2)]); o.chips.push('DOUBLE'); }
    if (w.plain && t) { o.no = o.ts.map(q => q[0]); o.ts = []; o.chips.push('NO TOPPINGS'); }
    if (w.tall && o.n) { o.n += w.tall; if (o.lay) o.lay = Array.from({ length: o.n }, (_, i) => o.lay[i % o.lay.length]); o.chips.push(o.n + ({ layer: ' LAYERS', sundae: ' SCOOPS', pancake: ' PANCAKES' }[o.cat] || ' SHELLS HIGH')); }
  }

  // ---- what the player does. Nothing here asks whether it is a good idea.
  pin(it) { if (it && !it.done && it.guest.state !== 'leave') { this.ticket = it; this.emit('ticket', it); } }
  repin(from) { this.ticket = null; const g = from && from.state !== 'leave' && from.items.find(i => !i.done), rest = this.guests.filter(q => q.state === 'wait').sort((a, b) => a.pat * a.max - b.pat * b.max)[0]; this.pin(g || rest?.items.find(i => !i.done)); }
  // the ticket follows the bench. When what she picked up is for somebody else's order, show that order: whoever came first. A ticket that fits already stays
  suit() {
    const d = this.bench; if (!d) return; const kind = (o, x) => x.cat === o.cat && (!x.r.shape || !o.shape || x.r.shape === o.shape), base = (o, x) => kind(o, x) && (!x.main || !o.a || !!o.lay || x.main === o.a), open = this.guests.filter(g => g.state === 'wait').flatMap(g => g.items).filter(i => !i.done), now = this.ticket;
    let all = open.filter(i => base(i.o, d)); if (!all.length) all = open.filter(i => kind(i.o, d)); if (!all.length || (all.includes(now) && (!isEmpty(d) || this.picked === now))) return;
    // starting something new: somebody whose treat is already in the oven or on a plate does not need another one
    const made = new Set(); if (isEmpty(d)) for (const x of [...this.ovens, ...this.park]) if (x && !isEmpty(x) && !((x.p.baked || 0) > 1.25)) { const o = [now, ...all].find(i => all.includes(i) && !made.has(i) && base(i.o, x)); if (o) made.add(o); }
    const free = all.filter(i => !made.has(i)), L = free.length ? free : all; if (L.includes(now)) return; const it = (!isEmpty(d) && L.find(i => i.guest === now?.guest)) || L[0]; this.pin(it); this.emit('turn', it);
  }
  start(cat, shape) { if (this.bench) return; this.bench = newDish(cat, shape); this.emit('bench'); }
  swap(i) { const b = this.bench && !isEmpty(this.bench) ? this.bench : null; if (!b && !this.park[i]) return false; this.bench = this.park[i]; this.park[i] = b; this.juggle(); this.emit('bench'); return true; }
  juggle() { if (this.ovens.every(Boolean) && this.park.every(Boolean)) tally('juggle'); }
  cost(d) { return Math.max(1, Math.round(CATS[d.cat].price * 0.2)); }
  spend(n) { n = Math.min(Math.max(1, Math.round(price(n) * (1 - fx('pantry')))), S.coins + this.stat.coins); this.stat.coins -= n; this.stat.waste += n; return n; }
  bin() { const d = this.bench; if (!d) return; this.bench = null; const n = isEmpty(d) ? 0 : this.spend(this.cost(d)); if (n) { this.combo = 0; tally('bins'); } this.emit('bin', d, n); }
  bake() {
    const d = this.bench; if (!d || !CATS[d.cat].bake) return; if (isEmpty(d)) return this.emit('nope', 'Nothing to bake yet');
    if (d.cat === 'donut' && !d.p.stamped) return this.emit('nope', 'Cut it out first'); if (d.cat === 'pastry' && !((d.p.cuts || 0) >= 2)) return this.emit('nope', 'Fold it first'); if (d.cat === 'pretzel' && !(d.p.twist >= 1)) return this.emit('nope', 'Twist it first'); if (d.cat === 'pancake' && !d.p.flip && d.p.baked >= 0.8) return this.emit('nope', 'Flip it first'); if (d.cat === 'tart' && !d.p.lid) return this.emit('nope', 'Put the lid on first');
    const i = this.ovens.findIndex((q, k) => !q && !this.fires[k] && !this.ice?.[k]); if (i < 0) return this.emit('nope', this.ice && this.ovens.includes(null) ? 'Frozen! Tap the ice' : 'Ovens are full'); this.bench = null; this.ovens[i] = d; this.picked = null;
    const fry = !!CATS[d.cat].fry, slow = CATS[d.cat].bake * this.pace.bake * this.hot, dur = slow * (1 - fx('heat')); // what a faster oven saves is added to the golden time, so nothing burns sooner than it used to
    d.oven = { dur, t: (d.oven?.t || 0) * (d.oven ? dur / d.oven.dur : 1), win: (3.6 + fx('bell') + (S.lvl < 3 ? 2 : 0) + (this.cozy ? 3 : 0)) * this.hot + slow - dur, fry, iron: !!CATS[d.cat].iron, griddle: !!CATS[d.cat].griddle, toast: !!CATS[d.cat].toast, helper: Math.random() < fx('helper') }; d.p.baked = Math.max(0.02, d.p.baked || 0); this.juggle(); this.emit('baking', d, i);
  }
  // hold = a goodie keeps every bake exactly where it should be
  heat(dt, hold = false) {
    this.ovens.forEach((d, i) => {
      if (!d || this.ice?.[i]) return; const v = d.oven, was = v.t; v.t = hold ? Math.max(was, Math.min(v.dur, was + dt)) : was + dt; const over = v.t - v.dur - v.win; d.p.baked = v.t < v.dur ? Math.max(0.02, v.t / v.dur * 0.98) : over <= 0 ? 1 : 1 + clamp(over / 5 / this.smoke);
      if (was < v.dur && v.t >= v.dur) this.emit('ready', d, i);
      if (v.helper && v.t > v.dur + v.win * 0.8) { if (this.take(i, true)) { v.helper = false; this.emit('helped', d, i); } else v.t = v.dur + v.win * 0.8; return; } // no room yet: he keeps it warm
      if (!v.smoky && over > 0) { v.smoky = true; this.stat.burnt++; this.emit('burning', d, i); }
      if (over > ((this.cozy ? 14 : 6.5) + fx('alarm')) * this.smoke && !this.calm && i < 2) this.ignite(i); // the ovens she bought switch themselves off
    });
  }
  // lift something out, whether or not it is ready
  take(i, quiet) {
    const d = this.ovens[i]; if (!d) return false; if (this.bench && isEmpty(this.bench)) this.bench = null; const spot = this.park.indexOf(null); if (this.bench && spot < 0) { if (!quiet) this.emit('nope', 'No room. Finish something first'); return false; }
    this.ovens[i] = null; if (d.p.baked < 0.2) { d.p.baked = 0; d.oven = { ...d.oven, t: 0 }; } else bakeDone(d);
    if (d.p.baked > 1 && this.sugar > 0) { this.sugar--; d.p.baked = 1; if (d.oven.smoky) this.stat.burnt--; this.emit('dusted', d, i); }
    if (quiet && this.bench) this.park[spot] = d; else { if (this.bench) this.park[spot] = this.bench; this.bench = d; }
    const f = d.p.baked, hop = d.oven?.toast ? d.oven.t - d.oven.dur : -1; this.emit('lift', d, i); if (hop >= 0 && hop < 0.9 && !quiet && !d.graded) { d.skill.push(1); this.emit('caught', d, i); } this.emit('bench'); if (!d.graded && f >= 0.98) { d.graded = true; this.score(f <= 1 ? 1 : f < 1.25 ? 0.6 : 0.2, 'oven', i); } return true;
  }
  ignite(i) { if (this.fires[i]) return; const d = this.ovens[i]; this.ovens[i] = null; this.fires[i] = { hp: 7 - up('alarm'), t: 0, lost: !!d, spread: false }; this.stat.fires++; this.combo = 0; this.emit('fire', i); }
  douse(i, free) { const f = this.fires[i]; if (!f) return; if (--f.hp <= 0) { this.fires[i] = null; tally('fires'); most('firesDay', ++this.outs); const n = free ? 0 : this.spend(8 + S.lvl * 3); this.emit('doused', i, n); } else this.emit('spray', i); }
  burn(dt) {
    this.fires.forEach((f, i) => {
      if (!f) return; f.t += dt; const slow = this.cozy || S.day < 8 ? 1.7 : 1;
      if (!f.spread && f.t > 5 * slow) { f.spread = true; const n = [i - 1, i + 1].find(k => k >= 0 && k < Math.min(2, this.ovens.length) && !this.fires[k]); if (n != null) this.ignite(n); }
      if (f.t > 11 * slow) { this.fires = this.fires.map(() => null); tally('sprinklers'); this.emit('sprinklers', i, this.spend(25 + S.lvl * 6)); for (const g of this.guests) if (g.state === 'wait') g.pat = Math.max(0.05, g.pat - 0.25); this.loseHeart(); }
    });
  }
  fuse() { if (!this.dark) return; this.dark--; this.emit(this.dark ? 'fuse' : 'light'); }
  score(s, where, i) { if (s >= 0.95) { this.combo++; this.stat.perfect++; this.stat.bestCombo = Math.max(this.stat.bestCombo, this.combo); most('combo', this.combo); } else if (s < 0.7) this.combo = 0; this.emit('score', s, where, i); }
  // hand whatever is on the bench to whoever is on the ticket
  serve() {
    const d = this.bench; let it = this.ticket; if (!d) return; if (isEmpty(d)) return this.emit('nope', 'It is empty'); if (!it || it.done || it.guest.state !== 'wait') { this.repin(); it = this.ticket; } if (!it || it.guest.state !== 'wait') return this.emit('nope', 'Nobody to give it to');
    const g = it.guest, best = g.items.filter(i => !i.done).map(i => [judge(i.o, d, this.tol), i]).sort((a, b) => b[0].q - a[0].q)[0], [v] = best; it = best[1]; this.bench = null; this.note(d, it, v, g); if (this.teach && !v.refuse) this.taught = true;
    const kind = verdict(v.q); it.q = v.q; S.rep = clamp(S.rep + (1 + 4 * v.q - S.rep) * (g.critic ? 0.16 : 0.03), 1, 5);
    if (v.refuse) { this.row = 0; this.combo = 0; this.stat.sentBack++; most('backs', this.stat.sentBack); this.spend(this.cost(d)); if (!this.teach) g.pat -= g.critic ? 1 : 0.3; if (this.cozy) g.pat = Math.max(0.12, g.pat); this.emit('refuse', g, d, v.notes[0]); if (g.pat <= 0) this.walkout(g); else if (!this.teach) this.loseHeart(); this.emit('bench'); return; }
    it.done = true; it.mark = kind; if (v.q >= 0.7) S.seen['c_' + it.o.cat] = 1; this.stat.items++; this.stat.quality += v.q; if (v.q >= 0.9 && !this.teach && d.cat === it.o.cat) { const s = it.r.price * v.q + Math.min(20, d.p.put.length); if (s > (this.star?.s || 0)) this.star = { s, name: it.r.name, ...snap(d) }; } if (v.q >= 0.8) { this.stat.week++; this.stat.great[it.o.cat] = (this.stat.great[it.o.cat] || 0) + 1; this.row++; this.stat.bestRow = Math.max(this.stat.bestRow, this.row); most('row', this.row); } else { this.row = 0; this.slips++; if (v.q < 0.55) this.combo = 0; }
    if (v.q >= 0.55) { const id = it.r.id, rec = g.tale ? { n: 0, p: 0 } : (S.rec[id] ||= { n: 0, p: 0 }), before = stars(id); rec.n++; if (v.q >= 0.9) rec.p++; const now = stars(id); if (now > before) this.stat.starUps.push([it.r, now]); this.learn(1, v.q, it.r); }
    if (v.q >= 0.8 && up('radio')) for (const o of this.guests) if (o !== g && o.state === 'wait') o.pat = Math.min(1, o.pat + fx('radio'));
    if (v.q >= 0.8 && up('cheer') && this.row % 5 === 0) { for (const o of this.guests) if (o !== g && o.state === 'wait') { o.pat = Math.min(1, o.pat + fx('cheer')); o.warned = 0; } this.emit('cheer'); }
    g.pat = clamp(g.pat + (v.q >= 0.8 ? 0.18 : v.q >= 0.55 ? 0 : -0.2), 0.05, 1); this.emit('plate', it, d, v); if (kind === 'perfect') this.score(1, 'serve');
    if (g.items.every(i => i.done)) this.pay(g); this.repin(g); this.emit('bench');
  }
  // everything the sticker book wants to know about a plate that is handed over, good or terrible
  note(d, it, v, g) {
    const b = d.p.baked || 0, n = d.p.lay?.length || 0; if (CATS[d.cat].bake) { if (b > 1.12) tally('burnt'); if (b < 0.8) tally('raw'); } if (d.cat !== it.o.cat) tally('wrong'); if (d.cat === 'layer') most('tall', n); most('sprinkled', d.p.put.length); most('kinds', new Set(d.p.put.map(q => q.k)).size);
    if (!v.refuse && v.q >= 0.55 && g.pat < 0.07 && !this.cozy && !this.teach && g.items.filter(i => !i.done).length === 1) tally('close');
  }
  learn(k, q, r) { const b = this.stat.by, m = k * this.xp; b.bake += 7 * m; b.skill += 6 * q * m; b.fancy += r.price / 5 * m; }
  tipFor(g, base, pat, q) { return base * (0.08 + 0.42 * Math.max(pat, up('jar') ? 0.2 + up('jar') * 0.04 : 0)) * q * ({ sweet: 1.6, quick: pat > 0.5 ? 1.35 : 1 }[g.g.trait] || 1) * (1 + fx('jar')) * (1 + charm() * 0.015) * (0.7 + S.rep * 0.075) * (g.items.length === 1 ? 1 + fx('lane') : 1) * this.tipDay(); }
  tipDay() { const ev = this.plan.ev.id; return ev === 'sweet' ? 2 : ev === 'party' || (ev === 'double' && this.rushing) ? 1.5 : 1; }
  // what an order is worth more because of today's event
  extra(i) { const ev = this.plan.ev; return ev.cat === i.r.cat ? 1.4 : ev.id === 'hot' && COLD.includes(i.r.cat) ? 1.25 : 1; }
  // ---- goodies, bought in the shop. On ordinary days and in Endless Rush, and only a few each time
  get goodies() { return (this.mode === 'day' || this.mode === 'rush') && !this.teach && goodiesOpen(); }
  // the ones that get a box: the critic, a caterer and a story guest want theirs made by hand
  boxable() { return this.guests.filter(g => g.state === 'wait' && !g.critic && !g.cater && !g.tale).sort((a, b) => a.pat - b.pat).slice(0, 3); }
  // everything that is wrong ends the way it would if she had dealt with it herself
  calmDown() {
    while (this.gull) this.shoo(); while (this.parade) this.shine(); while (this.dark) this.fuse(); for (let i = 0; i < this.ovens.length; i++) { while (this.ice?.[i] > 0) this.chip(i); while (this.fires[i]) this.douse(i, true); }
    if (this.rocks) { this.rocks = null; this.emit('clear', true); } this.tame();
  }
  // why it cannot be used right now, or nothing when it can
  cannot(k) { const baking = this.ovens.some((d, i) => d && d.oven.t < d.oven.dur && !this.ice?.[i]); return this.uses >= this.limit ? 'That was the last one for ' + (this.mode === 'rush' ? 'tonight' : 'today') : !{ cookies: this.guests.some(g => g.state === 'wait' && g.pat < 0.98), flash: baking && !this.dark, tips: !this.helps.tips, song: !this.helps.song, whistle: this.trouble, auto: !this.helps.auto, freeze: !this.helps.freeze, boxes: this.boxable().length }[k] ? GOODS[k].nope : ''; }
  use(k) {
    if (this.over || !this.goodies || !Object.hasOwn(GOODS, k) || !have(k) || this.cannot(k)) return false; S.bag[k]--; this.uses++; save();
    if (k in this.helps) this.helps[k] = GOODS[k].secs; if (k === 'whistle') this.calmDown();
    if (k === 'cookies') for (const g of this.guests) if (g.state === 'wait') { g.pat = Math.min(1, g.pat + 0.4); g.warned = 0; }
    if (k === 'flash') for (const [i, d] of this.ovens.entries()) if (d && d.oven.t < d.oven.dur && !this.ice?.[i]) d.oven.t = d.oven.dur - 0.001;
    const L = k === 'boxes' ? this.boxable() : []; this.emit('goody', k, L); for (const g of L) this.box(g); if (L.includes(this.ticket?.guest)) { this.repin(); this.suit(); }
    return true;
  }
  // the treats are paid in full. Tips and XP are three quarters of the best there is, and less the longer this one had to wait.
  // Nothing here touches the score of the day: not served, no goals, no stars, no combo, no rating
  box(g) {
    const left = g.items.filter(i => !i.done), base = g.items.reduce((s, i) => s + i.r.price, 0) * (1 + fx('case') + fx('sign')), share = 0.75 * g.pat;
    for (const i of left) { i.done = true; i.q = 1; this.learn(share, 1, i.r); if (this.asked?.[i.o.cat]) this.asked[i.o.cat]--; }
    g.pay = Math.round(base * this.pace.pay); g.tip = Math.round(this.tipFor(g, base, 1, 1) * share * this.pace.pay * this.tipBonus); g.mood = 1; g.boxed = true; g.state = 'leave'; g.t = 0; this.stat.coins += g.pay + g.tip; this.emit('pay', g);
  }
  pay(g) {
    const n = g.items.length, q = g.items.reduce((s, i) => s + i.q, 0) / n, ev = this.plan.ev.id, fussyDay = ev === 'fussy', sp = this.plan.special, share = i => (i.q >= 0.8 ? 0.7 + 0.35 * i.q : i.q >= 0.55 ? 0.6 : 0.25);
    const sum = (day = 1) => g.items.reduce((s, i) => s + i.r.price * share(i) * (1 + i.o.chips.length * (fussyDay && day ? 0.2 : fussyDay ? 0 : 0.12)) * (day ? this.extra(i) : 1) * (sp && sp.id === i.r.id ? 1.5 : 1) * (1 + stars(i.r.id) * 0.04), 0) * (1 + fx('case') + fx('sign')) * (g.critic && q >= 0.85 ? 3 : 1), base = sum();
    const good = g.items.every(i => i.q >= 0.8), mult = 1 + Math.min(0.6, this.combo * 0.02), friend = g.critic || g.cater ? 0 : hearts(g.g.id);
    const tip = !good ? 0 : this.tipFor(g, base, g.pat, q) * mult * (1 + friend * 0.06) * (this.helps.tips > 0 ? 2 : 1);
    const extra = this.mod('pay'); g.pay = Math.round((base + (g.cater && good ? g.bonus : 0)) * this.pace.pay * extra); g.tip = Math.round(tip * this.pace.pay * this.tipBonus);
    if (good && !g.cater && !g.critic && Math.random() < fx('luck')) { g.lucky = true; g.pay *= 2; g.tip *= 2; }
    this.bring(g, good, base - sum(0)); g.mood = q > 0.85 && g.pat > 0.25 ? 2 : q >= 0.55 ? 1 : -1; if (g.mood === 2) this.stat.happy++; if (g.cater && good) this.stat.cater++;
    if (!g.critic && !g.cater && S.met[g.g.id]) { if (q >= 0.55) S.met[g.g.id].v += (good && g.items.some(i => i.r.cat === g.g.fav) ? 2 : 1) + (good ? fx('book') : 0); g.heartUp = hearts(g.g.id) > friend && friend > 0 ? hearts(g.g.id) : 0; }
    if (g.cater && good) tally('cater'); if (g.critic && q >= 0.85) tally('critic'); if (g.tale) { g.told = good; if (good) delivered(this.tale.story.id); this.emit('tale', g, good); }
    if (g.critic) this.emit('review', g, q >= 0.85); this.stat.served++; this.stat.coins += g.pay + g.tip; this.stat.tips += g.tip; most('tips', this.stat.tips); g.state = 'leave'; g.t = 0; this.emit('pay', g); if (g.critic && q < 0.55) this.loseHeart();
  }
  // the event of the day: how often it happened, and how many coins it was worth
  bring(g, good, more) {
    const e = this.stat.ev, L = g.items, k = this.pace.pay, tips = Math.round(g.tip * (1 - 1 / this.tipDay())), add = (n, c) => { e.n += n; e.coins += Math.round(c); };
    if (e.id === 'critters' && g.g.animal && g.g.animal !== 'alien' && good && !this.week) { const c = Math.round((4 + S.lvl * 0.4) * k); g.gift = c; g.pay += c; add(1, c); }
    if (e.id === 'cater' && g.cater && good) add(1, g.bonus * k); if (e.id === 'craze') add(L.filter(i => i.r.cat === e.cat).length, more * k); if (e.id === 'hot') add(L.filter(i => COLD.includes(i.r.cat)).length, more * k); if (e.id === 'fussy') add(L.filter(i => i.o.chips.length && i.q >= 0.8).length, more * k);
    if (e.id === 'party') add(L.length > 1 ? 1 : 0, tips); if (e.id === 'double') add(this.rushing ? 1 : 0, tips); if (e.id === 'sweet') add(1, tips);
  }
  walkout(g) {
    g.state = 'leave'; g.t = 0; g.mood = -1; g.left = true; this.stat.lost++; this.combo = 0; this.row = 0; S.rep = clamp(S.rep - 0.12, 1, 5); this.emit('walkout', g); if (this.ticket?.guest === g) this.repin(); this.loseHeart();
  }
  loseHeart() { if (this.cozy || this.teach || this.over) return; this.lives--; this.emit('heart'); if (this.lives <= 0) { this.failed = this.mode !== 'rush' && !(this.week && this.stat.week >= this.plan.goals[0].n); this.finish(); } }
  // the guide points the way all through the first shift, and again the first time each kind of treat is made
  guided() { const c = this.ticket?.o.cat; return !!c && this.teaches(c); }
  // what is already in an oven or on a plate counts: nobody is told to make the same thing twice
  hint() {
    if (!this.guided()) return null; const it = this.ticket, d = this.bench && !isEmpty(this.bench) ? this.bench : null, others = this.guests.filter(g => g.state === 'wait').flatMap(g => g.items).filter(q => !q.done && q !== it), next = () => plan(it.o, this.bench, this.pantry[it.o.cat]?.mix), hot = i => this.ovens[i] && this.ovens[i].oven.t >= this.ovens[i].oven.dur, burnt = x => Math.max(x.p.baked || 0, x.p.side || 0) > 1.25;
    // nobody is sent to a full oven, and nobody is told to serve what would come straight back
    const go = () => { const n = next(); if (n?.act === 'oven' && !this.ovens.some((q, i) => !q && !this.fires[i])) { const i = this.ovens.findIndex((q, k) => hot(k)); return i >= 0 && this.park.includes(null) ? { act: 'lift', i } : { act: 'wait' }; } return n?.act === 'serve' && judge(it.o, this.bench, this.tol).refuse ? { act: 'bin' } : n; }; if (d && burnt(d)) return { act: 'bin' };
    // base = the right kind, flavor and shape. fits = and nothing on it that this customer did not ask for
    const base = (o, x) => x.cat === o.cat && (!x.main || !o.a || !!o.lay || x.main === o.a) && (!x.r.shape || !o.shape || x.r.shape === o.shape), fits = (o, x) => base(o, x) && !burnt(x) && x.bs.every(b => b === o.b) && x.p.put.every(q => o.ts.some(t => t[0] === q.k)) && (x.p.lay || []).every(q => (o.lay || [o.a]).includes(q.k)) && (x.p.mix || []).every(q => q.k === o.m);
    const made = [...this.ovens.map((x, i) => ({ x, i, at: 'oven' })), ...this.park.map((x, i) => ({ x, i, at: 'plate' }))].filter(q => q.x && !isEmpty(q.x)), of = new Map(), done = q => q.x.p.put.length + q.x.bs.length + (q.at === 'plate' ? 0.5 : 0);
    // in the order they stand, whoever is picked: otherwise two people who want the same thing would both claim the one in the oven
    const all = this.guests.filter(g => g.state === 'wait').flatMap(g => g.items).filter(q => !q.done); if (!all.includes(it)) all.push(it); for (const v of all) { const q = made.filter(m => ![...of.values()].includes(m) && fits(v.o, m.x)).sort((a, b) => done(b) - done(a))[0]; if (q) of.set(v, q); } const mine = of.get(it), free = others.filter(v => !of.has(v));
    if (d) { if (!mine && fits(it.o, d)) return go(); const w = free.find(v => fits(v.o, d)); if (w) return { act: 'pin', it: w }; return base(it.o, d) ? go() : { act: 'bin' }; }
    { const i = this.ovens.findIndex((x, k) => hot(k) && !isEmpty(x)); if (i >= 0 && !(mine?.at === 'oven' && mine.i === i)) { const o = [...of].find(([, q]) => q.at === 'oven' && q.i === i); if (fits(it.o, this.ovens[i])) return { act: 'lift', i }; if (o && mine?.at !== 'plate') return { act: 'pin', it: o[0] }; } }
    if (!mine) { if (this.bench && this.bench.cat !== it.o.cat) { const w = free.find(v => v.o.cat === this.bench.cat); return w ? { act: 'pin', it: w } : { act: 'bin' }; } return go(); }
    if (mine.at === 'plate') return { act: 'plate', i: mine.i }; if (mine.x.oven.t >= mine.x.oven.dur) return { act: 'lift', i: mine.i }; return free[0] ? { act: 'pin', it: free[0] } : { act: 'wait', i: mine.i };
  }
  teaches(c) { return this.teach || !S.seen['c_' + c]; }
  closed() {
    const s = this.stat; if (this.teach || s.served < 4) return; if (!s.sentBack && !s.lost && !s.fires && !s.burnt && !s.waste && !this.slips) tally('clean'); if (this.met.length && this.met.every(Boolean)) tally('hat'); if (this.lives === 1 && !this.cozy && this.maxLives > 1) tally('crumb'); if (occasion()) tally('holiday');
    const h = new Date().getHours(); if (h >= 22 || h < 4) tally('night'); else if (h < 8) tally('early');
  }
  finish() { if (this.over) return; this.over = true; this.haz = null; this.met = this.plan.goals.map(g => !this.failed && goalMet(g, this.stat, true)); if (this.mode === 'day' && !this.failed) this.closed(); if (this.mode === 'day' && !this.failed && !this.again && (this.taught || !this.teach)) S.learn = Math.min(9, S.learn + 1); this.date = today(); this.emit('over', this.stat); }
}
function weighted(list, w) { const ws = list.map(w); let x = Math.random() * ws.reduce((a, b) => a + b, 0); for (let i = 0; i < list.length; i++) if ((x -= ws[i]) <= 0) return list[i]; return list[list.length - 1]; }
