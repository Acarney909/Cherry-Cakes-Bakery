// The rules of one working day. No drawing here, so it can be tested on its own.
import { CATS } from './recipes.js';
import { S, up, fx, PRICES, recipesNow, secretsNow, guestsNow, stars, hearts, charm, today, occasion, tally, most, save } from './store.js';
import { thisWeek, weekNo, weekMenu } from './week.js';
import { GOODS, have, goodiesOpen } from './goodies.js';
import { HAZARDS } from './towns.js';
import { GUESTS } from './people.js';
import { orderNow, castNow, delivered } from './stories.js';
import { clamp, lerp, rnd } from './draw.js';
import { specOf, fussy, stock, newDish, isEmpty, bakeDone, judge, verdict, plan, snap } from './kitchen.js';

// speed = how fast people come in, wait = how long they wait, bake = how long a bake takes, pay = what they pay. Prices for each pace are in store.js
export const PACE = { cozy: { name: 'Cozy', text: 'Nobody walks out, the shop never closes early, and fires start slowly', speed: 0.75, wait: 2.25, bake: 1.4, pay: 0.8 }, lively: { name: 'Lively', text: 'Lose all your hearts and the day is lost', speed: 1, wait: 1.4, bake: 1.3, pay: 1 }, frenzy: { name: 'Frenzy', text: 'Fewer hearts, fussier orders, 40% more coins', speed: 1.35, wait: 1.01, bake: 1.2, pay: 1.4 } };
for (const k in PACE) PACE[k].id = k;
export const EVENTS = [
  { id: 'normal', name: 'A lovely day', text: 'Fresh ovens, open doors.' },
  { id: 'craze', name: 'craze', text: 'Everyone wants the same thing, and pays 40% extra for it.' },
  { id: 'critters', name: 'Critter parade', text: 'The four-legged regulars are in town.' },
  { id: 'cater', name: 'Catering day', text: 'Big boxes to fill, and big money for filling them right.' },
  { id: 'party', name: 'Party orders', text: 'Bigger orders, much bigger tips.' },
  { id: 'fussy', name: 'Fussy day', text: 'Everyone wants it their own way. Read the tickets!' },
  { id: 'double', name: 'Double rush', text: 'Two rush hours today. Hold on to your apron!' },
  { id: 'hot', name: 'Heatwave', text: 'Ovens run hot. Bakes finish faster, and burn faster.' },
  { id: 'sweet', name: 'Sweet tooth day', text: 'Every tip is 50% bigger.' },
];
const DRIVER = { id: 'driver', name: 'Catering', skin: '#e0a074', hair: 'short', hairC: '#5b3a22', cloth: '#4b83c4', extra: ['cap'], fav: 'cupcake', trait: '', voice: 'm' };
const CRITIC = { id: 'critic', name: 'The critic', skin: '#f3c9a5', hair: 'bun', hairC: '#8f8a90', cloth: '#3a3038', extra: ['glasses', 'earrings'], fav: 'layer', trait: '', voice: 'f' };

// The first three shifts are lessons: no events, nothing goes wrong on purpose. S.learn counts them.
export const calm = (day = S.day) => S.learn < 3 || day < 4;
// Surprises arrive one at a time, in this order. Each must be met (and explained) before the next can happen.
const SURPRISES = ['cater', 'dark', 'critic'];
// Everything about a day is settled before the doors open, so the day screen can show it: the event, the menu and three goals.
export function dayPlan(day = S.day) {
  const seed = day * 7.3 + S.lvl * 0.31, ev = { ...EVENTS[calm(day) || day % 2 ? 0 : 1 + Math.floor(rnd(day * 7.3) * (EVENTS.length - 1))] }, open = Object.keys(CATS).filter(c => CATS[c].lvl <= S.lvl);
  if (ev.id === 'craze') { ev.cat = open[Math.floor(rnd(seed + 2) * open.length)]; ev.name = CATS[ev.cat].one + ' craze'; }
  const list = recipesNow(), special = calm(day) ? null : list[Math.floor(rnd(seed + 5) * list.length)], menu = dayMenu(seed, special), pace = PACE[S.set.pace] || PACE.lively, dur = Math.min(150, 88 + S.lvl * 2.2);
  const guests = crowd(dur, pace, day);
  return { ev, special, menu, dur, guests, goals: goalsFor(day, seed, menu, guests, ev), lives: S.set.pace === 'cozy' ? 0 : (S.set.pace === 'frenzy' ? 3 : 5) + up('spare') };
}
// about how many people come in
const crowd = (dur, pace, day) => Math.max(4, Math.round(dur / (lerp(11, 6.2, clamp((S.lvl - 1) / 24)) * (1 - fx('sign')) * (day < 3 ? 1 : 0.9) / pace.speed) * (S.learn ? lerp(0.9, 0.72, clamp(S.lvl / 28)) : 0.7)));
// The weekly challenge: one shift under one special rule, with one goal. It does not use up a day.
export function weekPlan(rule = thisWeek()) {
  const pace = PACE[S.set.pace] || PACE.lively, dur = 105, guests = crowd(dur, pace, 9), n = Math.max(3, Math.round(guests * rule.share)), menu = dayMenu(weekNo() * 3.7 + S.lvl, null, weekMenu(rule, recipesNow()));
  return { ev: { id: rule.animals ? 'critters' : 'week', name: rule.name, text: rule.text }, special: null, menu, dur, guests, goals: [{ id: 'week', n, text: `Hand over ${n} great orders`, pay: 0 }], lives: rule.lives || (S.set.pace === 'cozy' ? 0 : S.set.pace === 'frenzy' ? 3 : 5) };
}
// A day serves up to eight recipes of each kind, so the shelves stay readable. Tomorrow has different ones.
function dayMenu(seed, special, from = [...recipesNow(), ...secretsNow(), ...S.custom]) {
  const cats = {}, out = []; for (const r of from) (cats[r.cat] ||= []).push(r); let i = 0;
  for (const L of Object.values(cats)) { const w = r => (r.id === special?.id ? 99 : 0) + (r.town ? 50 : 0) + (r.lvl === S.lvl ? 3 : 0) + (S.rec[r.id] ? 0 : 1.2) + (r.mine ? 1 : 0) + rnd(seed + ++i * 1.7) * 2; out.push(...L.map(r => [w(r), r]).sort((a, b) => b[0] - a[0]).map(q => q[1]).slice(0, S.town === 'home' ? Math.min(8, 3 + Math.floor(S.lvl / 3)) : Math.min(8, 4 + L.filter(r => r.town).length))); }
  return out;
}
// Three goals a day: one about a treat on the menu, one about skill, one about running the shop.
function goalsFor(day, seed, menu, guests, ev) {
  const L = S.lvl, k = (n, m) => Math.floor(rnd(seed + n) * m), pay = 12 + L * 4, cats = [...new Set(menu.map(r => r.cat))], cat = ev.cat || cats[k(11, cats.length)], share = Math.max(1, Math.min(5, Math.round(guests / cats.length * 0.6))), few = n => Math.max(2, Math.round(guests * n));
  const treat = { id: 'great', cat, n: share, text: share > 1 ? `Serve ${share} great ${CATS[cat].name.toLowerCase()}` : `Serve a great ${CATS[cat].one.toLowerCase()}`, pay };
  const pf = Math.round(Math.min(16, 3 + L * 0.5)), cb = Math.min(12, 3 + Math.floor(L / 4)), rw = Math.min(8, 2 + Math.floor(L / 5));
  const skill = [{ id: 'bestCombo', n: cb, text: `Reach a ×${cb} combo` }, { id: 'perfect', n: pf, text: `Land ${pf} Perfects` }, { id: 'bestRow', n: rw, text: `Get ${rw} orders right in a row` }][day === 1 ? 0 : k(13, 3)];
  const shop = [{ id: 'served', n: few(0.65), text: `Serve ${few(0.65)} customers` }, { id: 'happy', n: few(0.45), text: `Make ${few(0.45)} customers beam` }, { id: 'tips', n: Math.round(guests * (1.2 + L * 0.13)), text: `Earn ${Math.round(guests * (1.2 + L * 0.13))} coins in tips` }, { id: 'clean', n: 1, text: 'No burnt bakes and no fires', end: true }, { id: 'noback', n: 1, text: 'Nothing sent back, nobody walks out', end: true }][day === 1 ? 0 : k(17, 5)];
  return [treat, { ...skill, pay: pay + 4 }, { ...shop, pay: pay + 8 }];
}
export function goalMet(g, stat, closed) { if (g.id === 'great') return (stat.great[g.cat] || 0) >= g.n; if (g.id === 'clean') return closed && !stat.burnt && !stat.fires && stat.served > 0; if (g.id === 'noback') return closed && !stat.sentBack && !stat.lost && stat.served > 0; return stat[g.id] >= g.n; }

export class Shift {
  constructor({ mode = 'day', emit = () => {}, tips = 1, onOffer = null } = {}) {
    this.week = mode === 'week' ? thisWeek() : null; this.weekNo = weekNo(); const W = this.week; this.mode = mode; this.emit = emit; this.onOffer = onOffer; this.plan = W ? weekPlan(W) : mode === 'day' ? dayPlan() : { ev: EVENTS[0], special: null, goals: [], menu: dayMenu(Math.random() * 99, null) }; const day = mode === 'day', timed = mode !== 'rush', L = S.lvl, ev = this.plan.ev.id;
    this.pace = PACE[timed ? S.set.pace : 'lively'] || PACE.lively; this.cozy = timed && S.set.pace === 'cozy'; this.tipBonus = tips; this.teach = day && !S.learn; this.calm = day && calm();
    this.t = 0; this.dur = timed ? this.plan.dur : Infinity; this.menu = this.plan.menu; this.tale = day && !this.teach ? orderNow() : null; this.pantry = stock(this.tale ? [...this.menu, this.tale.r] : this.menu); this.met = this.plan.goals.map(() => false);
    this.slots = 3 + up('counter'); this.ovens = Array(W?.ovens || 2 + up('oven')).fill(null); this.fires = this.ovens.map(() => null); this.park = [null, null, null]; this.guests = []; this.bench = null; this.ticket = null; this.nextIn = 0.4;
    this.combo = 0; this.row = 0; this.maxLives = W?.lives || (timed ? (S.set.pace === 'frenzy' ? 3 : 5) + (day ? up('spare') : 0) : 3); if (W?.lives) this.cozy = false; this.lives = this.maxLives; this.recent = []; this.recentR = []; this.over = false; this.failed = false; this.rushing = false; this.dark = 0; this.castDue = day && !this.teach ? castNow().filter(g => g.id !== this.tale?.who.id).sort(() => Math.random() - 0.5).slice(0, 3) : []; this.gull = null; this.ice = null; this.parade = null; this.rocks = null; this.outs = 0; this.slips = 0; { const beast = g => g.animal && g.animal !== 'alien'; this.zoo = W?.animals ? [...new Set([...guestsNow().filter(beast), ...GUESTS.filter(g => beast(g)).sort((a, b) => a.lvl - b.lvl).filter((g, i) => i < 10 || g.lvl <= L)])] : null; } this.familyDue = (this.zoo || guestsNow()).filter(g => g.family).sort(() => Math.random() - 0.5);
    this.stat = { served: 0, lost: 0, sentBack: 0, coins: 0, tips: 0, waste: 0, by: { bake: 0, skill: 0, fancy: 0 }, perfect: 0, bestCombo: 0, bestRow: 0, happy: 0, items: 0, newGuests: [], starUps: [], quality: 0, great: {}, week: 0, burnt: 0, fires: 0, cater: 0, rep0: S.rep };
    this.tol = (1 + fx('hands')) * (this.teach ? 1.35 : L < 3 ? 1.15 : 1) * (this.cozy ? 1.2 : 1);
    this.xp = 1 + fx('cook'); this.uses = 0; this.limit = 3 + up('drawer'); this.helps = { freeze: 0, auto: 0, tips: 0 };
    this.hot = W?.hot || (ev === 'hot' ? 0.8 : 1);
    // what goes wrong today, and when
    this.todo = []; if (day && !this.calm) {
      // more can go wrong as the days go by, but only things she has already been shown, plus at most one new one
      const haz = HAZARDS[S.town] || [], all = [...haz, ...SURPRISES], known = all.filter(k => S.seen['t_' + k]), fresh = all.find(k => !S.seen['t_' + k]), heat = clamp((S.day - 4) / 40), list = fresh ? [fresh] : []; if (ev === 'cater' && !list.includes('cater')) list.push('cater'); for (const k of haz) if (fresh !== k && S.seen['t_' + k] && Math.random() < (haz.length > 1 ? 0.6 : 0.75)) list.push(k);
      const n = (Math.random() < 0.45 + heat * 0.5 ? 1 : 0) + (Math.random() < heat * 0.8 ? 1 : 0) + (Math.random() < heat - 0.45 ? 1 : 0); for (let i = 0; i < n && known.length; i++) list.push(known[Math.floor(Math.random() * known.length)]);
      list.sort(() => Math.random() - 0.5).forEach((id, i) => this.todo.push([id, this.dur * (0.14 + (i + Math.random() * 0.6) * 0.66 / list.length)]));
    } else if (!timed) this.todo.push(['cater', 55], ['dark', 95], ['critic', 130], ['cater', 170], ['dark', 220]); { const H = (HAZARDS[S.town] || []).filter(k => S.seen['t_' + k]); if (!timed && H.length) this.todo.push(...[75, 150, 200].map((n, i) => [H[i % H.length], n])); }
    if (this.tale) this.todo.push(['tale', this.dur * 0.24]);
  }
  get left() { return Math.max(0, this.dur - this.t); }
  isRush() {
    if (this.mode === 'rush') return this.t % 45 > 30; if (this.calm) return false;
    const f = this.t / this.dur; return (f > 0.42 && f < 0.66) || (this.plan.ev.id === 'double' && f > 0.1 && f < 0.3) || false;
  }
  gap() {
    const base = this.mode === 'rush' ? Math.max(3, 9.5 - this.t * 0.02) : lerp(11, 6.2, clamp((S.lvl - 1) / 24)) * (1 - fx('sign')) * lerp(1.12, 0.94, (S.rep - 1) / 4);
    return base * (this.isRush() ? 0.58 : 1) * (this.teach ? 1.3 : 1) / this.pace.speed * (0.8 + Math.random() * 0.4);
  }
  update(dt) {
    if (this.over) return;
    const H = this.helps, still = H.freeze > 0; for (const k in H) if (H[k] > 0 && (H[k] = Math.max(0, H[k] - dt)) === 0) this.emit('worn', k);
    if (!still) this.t += dt; const r = this.isRush(); if (r !== this.rushing) { this.rushing = r; this.emit('rush', r); }
    const waiting = this.guests.filter(g => g.state !== 'leave');
    if (still) { /* nobody comes in and nothing happens */ } else if (this.t < this.dur) {
      this.nextIn -= dt; if (!waiting.length) this.nextIn = Math.min(this.nextIn, 0.35);
      const j = this.asking ? -1 : this.todo.findIndex(q => this.t >= q[1] && !(['dark', 'gull', 'ufo', 'frost', 'parade', 'rocks'].includes(q[0]) && this.trouble)); if (j >= 0) this.happen(j);
      if (this.nextIn <= 0 && !this.asking && this.guests.filter(g => g.state !== 'leave').length < this.slots) { this.arrive(); this.nextIn = this.gap(); }
    } else if (!this.closing) { this.closing = true; this.emit('closing'); }
    const panic = (this.fires.some(Boolean) ? 1.7 : 1) * (this.parade ? 1.8 : 1) * (still ? 0 : 1); if (!still) this.pests(dt);
    for (const g of [...this.guests]) {
      g.t += dt;
      if (g.state === 'come' && g.t > 0.55) { g.state = 'wait'; g.t = 0; this.emit('order', g); if (!this.ticket) this.pin(g.items[0]); }
      else if (g.state === 'wait') {
        g.pat -= dt * panic * (this.gull?.at === 'guest' && this.gull.who === g ? 2.2 : 1) / g.max;
        if (this.cozy || this.teach) g.pat = Math.max(0.12, g.pat);
        if (g.pat <= 0) this.walkout(g);
        // two warnings: a grumble when the bar turns low, a crosser one when it is nearly gone. Never two people at once.
        else if (!this.cozy && !this.teach && this.t - (this.grumbled ?? -9) > 1.3) { const n = g.pat < 0.22 ? 2 : g.pat < 0.48 ? 1 : 0; if (n > (g.warned || 0)) { g.warned = n; this.grumbled = this.t; this.emit('grumble', g, n - 1); } }
      } else if (g.state === 'leave' && g.t > 1.15) this.guests.splice(this.guests.indexOf(g), 1);
      if (this.over) return;
    }
    this.plan.goals.forEach((g, i) => { if (!this.met[i] && goalMet(g, this.stat, false)) { this.met[i] = true; this.emit('goal', g); } });
    if (!this.dark) this.heat(dt, still || H.auto > 0); if (!still) this.burn(dt); if (this.over) return;
    if (this.t >= this.dur && !this.guests.length) this.finish();
  }
  get trouble() { return !!(this.dark || this.gull || this.ice || this.parade || this.rocks || this.fires.some(Boolean)); }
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
      R.list.push({ id: R.left, at: oven ? 'oven' : 'guest', who, i: Math.floor(Math.random() * this.ovens.length), sx: Math.random(), t: 0, dur: (this.cozy ? 4 : 2.7) + (big ? 0.7 : 0), hp: big ? 2 : 1, big, gold: !big && Math.random() < 0.25 });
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
  happen(j) {
    const [id] = this.todo[j], busy = this.guests.filter(g => g.state !== 'leave').length;
    if (id === 'gull' || id === 'ufo') { this.todo.splice(j, 1); this.gull = { hp: 3, t: 0, age: 0, ufo: id === 'ufo' }; this.perch(); this.emit(id); return; } if (id === 'rocks') { this.todo.splice(j, 1); this.rocks = { left: this.cozy ? 5 : Math.min(12, 7 + Math.floor(S.lvl / 10)), next: 0.8, hits: 0, list: [] }; this.emit('rocks'); return; } if (id === 'frost') { this.todo.splice(j, 1); this.ice = this.ovens.map(() => (this.cozy ? 2 : 4)); this.iceT = 0; this.emit('frost'); return; } if (id === 'parade') { this.todo.splice(j, 1); this.parade = { hp: 6, t: 0 }; this.emit('parade'); return; }
    if (id === 'tale') { if (busy >= this.slots || this.guests.some(g => g.g.id === this.tale.who.id)) return; this.todo.splice(j, 1); const g = this.arrive(this.tale.who, [this.tale.r]); g.tale = true; g.max *= 1.7; return; }
    if (id === 'dark') { this.todo.splice(j, 1); this.dark = 4; this.emit('dark'); return; }
    if (busy >= this.slots || this.guests.some(g => g.g === (id === 'critic' ? CRITIC : DRIVER))) return; this.todo.splice(j, 1);
    if (id === 'critic') return this.arrive(CRITIC);
    // a catering call: a box of the same treat, no fuss, well paid
    const L = this.menu.filter(r => !['layer', 'bread', 'pastry'].includes(r.cat)), r = L[Math.floor(Math.random() * L.length)], n = Math.min(6, 3 + Math.floor(S.lvl / 7)), pay = Math.round(r.price * n * (1 + 0.9 * (1 + fx('van')))), secs = Math.round((n * 15 + 22) * this.pace.wait);
    const yes = () => { const g = this.arrive(DRIVER, Array.from({ length: n }, () => r)); g.max = secs; g.bonus = Math.round(pay - r.price * n); }, offer = { r, n, pay, secs };
    if (this.onOffer) { this.asking = true; this.onOffer(offer, ok => { this.asking = false; if (ok && !this.over) yes(); }); } else yes();
  }
  arrive(who = null, fixed = null) {
    const here = new Set(this.guests.map(g => g.g.id)), free = [...Array(this.slots).keys()].filter(i => !this.guests.some(g => g.slot === i && g.state !== 'leave')); let pick = who;
    if (!pick && this.familyDue.length && this.t > 6 && Math.random() < 0.45) pick = this.familyDue.pop();
    if (!pick && this.castDue.length && this.t > 12 && Math.random() < 0.3) pick = this.castDue.pop();
    if (!pick || here.has(pick.id)) {
      const all = (this.zoo || guestsNow()).filter(g => !here.has(g.id)), rested = all.filter(g => !this.recent.includes(g.id)), list = rested.length ? rested : all; if (!list.length) return null;
      pick = weighted(list, g => (S.met[g.id] ? 1 : 3) * (this.plan.ev.id === 'critters' && g.animal && g.animal !== 'alien' ? 7 : 1) * (g.family ? 0.6 : 1) * (S.town !== 'home' && !g.town && !g.family ? 0.3 : 1));
    }
    const day = this.mode === 'day', L = S.lvl, ev = this.plan.ev.id, party = ev === 'party', critic = pick === CRITIC; let n = 1;
    if (!who) { this.recent.push(pick.id); if (this.recent.length > 9) this.recent.shift(); }
    if (!critic && !this.teach && L > 2) { if (Math.random() < clamp(0.06 + L * 0.007 + (pick.trait === 'hungry' ? 0.3 : 0) + (party ? 0.35 : 0), 0, 0.8)) n = 2; if (n === 2 && L > 9 && Math.random() < (party ? 0.35 : 0.04 + L * 0.002)) n = 3; } if (this.week) n = this.week.twins ? 2 : Math.min(n, 2);
    const g = { g: pick, items: [], slot: free.length ? free[Math.floor(Math.random() * free.length)] : 0, state: 'come', t: 0, pat: 1, critic, cater: pick === DRIVER, bonus: 0, isNew: !who && !S.met[pick.id] };
    const twin = this.week?.twins && this.recipe(pick); for (let i = 0; i < (fixed ? fixed.length : n); i++) g.items.push(this.item(fixed ? fixed[i] : twin || this.recipe(pick), g, !fixed && !this.teach && !twin));
    const work = g.items.reduce((s, i) => s + 0.75 + (i.o.cat === 'layer' ? 0.7 : 0) + (CATS[i.o.cat].bake ? 0.25 : 0) + Math.max(0, i.o.n - 3) * 0.12, 0);
    g.max = (lerp(this.calm || !day ? 48 : 42, 26, clamp((L - 1) / 24)) * (this.mode === 'rush' ? Math.max(0.35, 1 - this.t / 520) : 1) + 13 * (work - 1)) * this.pace.wait * (1 + fx('chairs')) * ({ calm: 1.25, quick: 0.84 }[pick.trait] || 1);
    if (!who) { if (g.isNew) this.stat.newGuests.push(pick); S.met[pick.id] ||= { v: 0 }; }
    this.guests.push(g); this.emit('arrive', g); return g;
  }
  recipe(pick) {
    const local = this.menu.filter(r => r.town), list = local.length && Math.random() < 0.55 ? local : this.menu, cats = [...new Set(list.map(r => r.cat))], ev = this.plan.ev;
    // the treat in today's first goal has to be ordered often enough to reach it
    const goal = this.plan.goals[0], owed = goal?.id === 'great' ? goal.n + 1 - (this.asked?.[goal.cat] || 0) : 0, push = owed > 0 && (this.t / this.dur > 0.35 || !Number.isFinite(this.dur)) && Math.random() < 0.6;
    if (!push && this.plan.special && Math.random() < 0.13) return this.plan.special;
    const cat = push ? goal.cat : weighted(cats, c => (pick.fav === c ? 2.6 : 1) * (list.some(x => x.town && x.cat === c) ? 1.8 : 1) * (ev.cat === c ? 6 : 1) * (c === 'layer' ? 0.8 : 1));
    const r = weighted((push ? this.menu : list).filter(x => x.cat === cat), x => (this.recentR.includes(x.id) ? (x.town ? 0.45 : 0.15) : 1) * (x.lvl === S.lvl ? 2.5 : 1) * (S.rec[x.id] ? 1 : 2) * (x.mine ? 1.4 : 1) * (x.town ? 2.6 : 1));
    this.recentR.push(r.id); if (this.recentR.length > 8) this.recentR.shift(); return r;
  }
  item(r, guest, picky = false) {
    const o = specOf(r); (this.asked ||= {})[o.cat] = (this.asked[o.cat] || 0) + 1; if (picky) { const p = clamp(0.12 + S.lvl * 0.022, 0, 0.55) + (this.plan.ev.id === 'fussy' ? 0.4 : 0) + (S.set.pace === 'frenzy' && this.mode === 'day' ? 0.12 : 0) + (guest.critic ? 1 : 0); if (S.learn > 1 && !this.week && Math.random() < p) fussy(o, this.pantry[o.cat], S.lvl); }
    if (this.week) this.bend(o); return { r, o, guest, done: false, q: 0 };
  }

  // this week's rule, applied to one order
  bend(o) {
    const w = this.week, t = o.ts[0]?.[0]; if (w.double && t) { o.ts = o.ts.map(([k, n]) => [k, Math.min(12, n * 2)]); o.chips.push('DOUBLE'); }
    if (w.plain && t) { o.no = o.ts.map(q => q[0]); o.ts = []; o.chips.push('NO TOPPINGS'); }
    if (w.tall && o.n) { o.n += w.tall; if (o.lay) o.lay = Array.from({ length: o.n }, (_, i) => o.lay[i % o.lay.length]); o.chips.push(o.n + ({ layer: ' LAYERS', sundae: ' SCOOPS' }[o.cat] || ' SHELLS HIGH')); }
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
  spend(n) { n = Math.min(Math.max(1, Math.round(n * PRICES[this.pace.id] * (1 - fx('pantry')))), S.coins + this.stat.coins); this.stat.coins -= n; this.stat.waste += n; return n; }
  bin() { const d = this.bench; if (!d) return; this.bench = null; const n = isEmpty(d) ? 0 : this.spend(this.cost(d)); if (n) { this.combo = 0; tally('bins'); } this.emit('bin', d, n); }
  bake() {
    const d = this.bench; if (!d || !CATS[d.cat].bake) return; if (isEmpty(d)) return this.emit('nope', 'Nothing to bake yet');
    if (d.cat === 'donut' && !d.p.stamped) return this.emit('nope', 'Cut it out first'); if (d.cat === 'pastry' && !((d.p.cuts || 0) >= 2)) return this.emit('nope', 'Fold it first');
    const i = this.ovens.findIndex((q, k) => !q && !this.fires[k] && !this.ice?.[k]); if (i < 0) return this.emit('nope', this.ice && this.ovens.includes(null) ? 'Frozen! Tap the ice' : 'Ovens are full'); this.bench = null; this.ovens[i] = d; this.picked = null;
    const fry = !!CATS[d.cat].fry, dur = CATS[d.cat].bake * this.pace.bake * (1 - fx('heat')) * this.hot; d.oven = { dur, t: (d.oven?.t || 0) * (d.oven ? dur / d.oven.dur : 1), win: (3.6 + fx('bell') + (S.lvl < 3 ? 2 : 0) + (this.cozy ? 3 : 0)) * this.hot, fry, helper: Math.random() < fx('helper') }; d.p.baked = Math.max(0.02, d.p.baked || 0); this.juggle(); this.emit('baking', d, i);
  }
  // hold = a goodie keeps every bake exactly where it should be
  heat(dt, hold = false) {
    this.ovens.forEach((d, i) => {
      if (!d || this.ice?.[i]) return; const v = d.oven, was = v.t; v.t = hold ? Math.max(was, Math.min(v.dur, was + dt)) : was + dt; const over = v.t - v.dur - v.win; d.p.baked = v.t < v.dur ? Math.max(0.02, v.t / v.dur * 0.98) : over <= 0 ? 1 : 1 + clamp(over / 5);
      if (was < v.dur && v.t >= v.dur) this.emit('ready', d, i);
      if (v.helper && v.t > v.dur + v.win * 0.8) { v.helper = false; if (this.take(i, true)) this.emit('helped', d, i); return; }
      if (!v.smoky && over > 0) { v.smoky = true; this.stat.burnt++; this.emit('burning', d, i); }
      if (over > (this.cozy ? 14 : 6.5) + fx('alarm') && !this.calm) this.ignite(i);
    });
  }
  // lift something out, whether or not it is ready
  take(i, quiet) {
    const d = this.ovens[i]; if (!d) return false; if (this.bench && isEmpty(this.bench)) this.bench = null; const spot = this.park.indexOf(null); if (this.bench && spot < 0) { if (!quiet) this.emit('nope', 'No room. Finish something first'); return false; }
    this.ovens[i] = null; if (d.p.baked < 0.2) { d.p.baked = 0; d.oven = { ...d.oven, t: 0 }; } else bakeDone(d); if (quiet && this.bench) this.park[spot] = d; else { if (this.bench) this.park[spot] = this.bench; this.bench = d; }
    const f = d.p.baked; this.emit('lift', d, i); this.emit('bench'); if (!d.graded && f >= 0.98) { d.graded = true; this.score(f <= 1 ? 1 : f < 1.25 ? 0.6 : 0.2, 'oven', i); } return true;
  }
  ignite(i) { if (this.fires[i]) return; const d = this.ovens[i]; this.ovens[i] = null; this.fires[i] = { hp: 7 - up('alarm'), t: 0, lost: !!d, spread: false }; this.stat.fires++; this.combo = 0; this.emit('fire', i); }
  douse(i) { const f = this.fires[i]; if (!f) return; if (--f.hp <= 0) { this.fires[i] = null; tally('fires'); most('firesDay', ++this.outs); const n = this.spend(8 + S.lvl * 3); this.emit('doused', i, n); } else this.emit('spray', i); }
  burn(dt) {
    this.fires.forEach((f, i) => {
      if (!f) return; f.t += dt; const slow = this.cozy || S.day < 8 ? 1.7 : 1;
      if (!f.spread && f.t > 5 * slow) { f.spread = true; const n = [i - 1, i + 1].find(k => k >= 0 && k < this.ovens.length && !this.fires[k]); if (n != null) this.ignite(n); }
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
    g.pat = clamp(g.pat + (v.q >= 0.8 ? 0.18 : v.q >= 0.55 ? 0 : -0.2), 0.05, 1); this.emit('plate', it, d, v); if (kind === 'perfect') this.score(1, 'serve');
    if (g.items.every(i => i.done)) this.pay(g); this.repin(g); this.emit('bench');
  }
  // everything the sticker book wants to know about a plate that is handed over, good or terrible
  note(d, it, v, g) {
    const b = d.p.baked || 0, n = d.p.lay?.length || 0; if (CATS[d.cat].bake) { if (b > 1.12) tally('burnt'); if (b < 0.8) tally('raw'); } if (d.cat !== it.o.cat) tally('wrong'); if (d.cat === 'layer') most('tall', n); most('sprinkled', d.p.put.length); most('kinds', new Set(d.p.put.map(q => q.k)).size);
    if (!v.refuse && v.q >= 0.55 && g.pat < 0.07 && !this.cozy && !this.teach && g.items.filter(i => !i.done).length === 1) tally('close');
  }
  learn(k, q, r) { const b = this.stat.by, m = k * this.xp; b.bake += 7 * m; b.skill += 6 * q * m; b.fancy += r.price / 5 * m; }
  tipFor(g, base, pat, q) { const ev = this.plan.ev; return base * (0.08 + 0.42 * pat) * q * ({ sweet: 1.6, quick: pat > 0.5 ? 1.35 : 1 }[g.g.trait] || 1) * (1 + fx('jar')) * (1 + charm() * 0.015) * (0.7 + S.rep * 0.075) * (ev.id === 'sweet' ? 1.5 : 1) * (ev.id === 'party' ? 1.3 : 1); }
  // ---- goodies, bought in the shop. Only on ordinary days, and only a few a day
  get goodies() { return this.mode === 'day' && !this.teach && goodiesOpen(); }
  // the ones that get a box: the critic, a caterer and a story guest want theirs made by hand
  boxable() { return this.guests.filter(g => g.state === 'wait' && !g.critic && !g.cater && !g.tale).sort((a, b) => a.pat - b.pat).slice(0, 3); }
  // why it cannot be used right now, or nothing when it can
  cannot(k) { const baking = this.ovens.some((d, i) => d && d.oven.t < d.oven.dur && !this.ice?.[i]); return this.uses >= this.limit ? 'That was the last one for today' : !{ cookies: this.guests.some(g => g.state === 'wait' && g.pat < 0.98), flash: baking && !this.dark, tips: !this.helps.tips, auto: !this.helps.auto, freeze: !this.helps.freeze, boxes: this.boxable().length }[k] ? GOODS[k].nope : ''; }
  use(k) {
    if (this.over || !this.goodies || !Object.hasOwn(GOODS, k) || !have(k) || this.cannot(k)) return false; S.bag[k]--; this.uses++; save();
    if (k in this.helps) this.helps[k] = GOODS[k].secs;
    if (k === 'cookies') for (const g of this.guests) if (g.state === 'wait') { g.pat = Math.min(1, g.pat + 0.4); g.warned = 0; }
    if (k === 'flash') for (const [i, d] of this.ovens.entries()) if (d && d.oven.t < d.oven.dur && !this.ice?.[i]) d.oven.t = d.oven.dur - 0.001;
    const L = k === 'boxes' ? this.boxable() : []; this.emit('goody', k, L); for (const g of L) this.box(g); if (L.includes(this.ticket?.guest)) { this.repin(); this.suit(); }
    return true;
  }
  // the treats are paid in full. Tips and XP are three quarters of the best there is, and less the longer this one had to wait.
  // Nothing here touches the score of the day: not served, no goals, no stars, no combo, no rating
  box(g) {
    const left = g.items.filter(i => !i.done), base = g.items.reduce((s, i) => s + i.r.price, 0) * (1 + fx('case')), share = 0.75 * g.pat;
    for (const i of left) { i.done = true; i.q = 1; this.learn(share, 1, i.r); if (this.asked?.[i.o.cat]) this.asked[i.o.cat]--; }
    g.pay = Math.round(base * this.pace.pay); g.tip = Math.round(this.tipFor(g, base, 1, 1) * share * this.pace.pay * this.tipBonus); g.mood = 1; g.boxed = true; g.state = 'leave'; g.t = 0; this.stat.coins += g.pay + g.tip; this.emit('pay', g);
  }
  pay(g) {
    const n = g.items.length, q = g.items.reduce((s, i) => s + i.q, 0) / n, ev = this.plan.ev, sp = this.plan.special, share = i => (i.q >= 0.8 ? 0.7 + 0.35 * i.q : i.q >= 0.55 ? 0.6 : 0.25);
    const base = g.items.reduce((s, i) => s + i.r.price * share(i) * (1 + i.o.chips.length * 0.12) * (ev.cat === i.r.cat ? 1.4 : 1) * (sp && sp.id === i.r.id ? 1.5 : 1) * (1 + stars(i.r.id) * 0.04), 0) * (1 + fx('case')) * (g.critic && q >= 0.85 ? 3 : 1);
    const good = g.items.every(i => i.q >= 0.8), mult = 1 + Math.min(0.6, this.combo * 0.02), friend = g.critic || g.cater ? 0 : hearts(g.g.id);
    const tip = !good ? 0 : this.tipFor(g, base, g.pat, q) * mult * (1 + friend * 0.06) * (this.helps.tips > 0 ? 2 : 1);
    g.pay = Math.round((base + (g.cater && good ? g.bonus : 0)) * this.pace.pay); g.tip = Math.round(tip * this.pace.pay * this.tipBonus); g.mood = q > 0.85 && g.pat > 0.25 ? 2 : q >= 0.55 ? 1 : -1; if (g.mood === 2) this.stat.happy++; if (g.cater && good) this.stat.cater++;
    if (!g.critic && !g.cater && S.met[g.g.id]) { if (q >= 0.55) S.met[g.g.id].v += good && g.items.some(i => i.r.cat === g.g.fav) ? 2 : 1; g.heartUp = hearts(g.g.id) > friend && friend > 0 ? hearts(g.g.id) : 0; }
    if (g.cater && good) tally('cater'); if (g.critic && q >= 0.85) tally('critic'); if (g.tale) { g.told = good; if (good) delivered(this.tale.story.id); this.emit('tale', g, good); }
    if (g.critic) this.emit('review', g, q >= 0.85); this.stat.served++; this.stat.coins += g.pay + g.tip; this.stat.tips += g.tip; most('tips', this.stat.tips); g.state = 'leave'; g.t = 0; this.emit('pay', g); if (g.critic && q < 0.55) this.loseHeart();
  }
  walkout(g) {
    g.state = 'leave'; g.t = 0; g.mood = -1; g.left = true; this.stat.lost++; this.combo = 0; this.row = 0; S.rep = clamp(S.rep - 0.12, 1, 5); this.emit('walkout', g); if (this.ticket?.guest === g) this.repin(); this.loseHeart();
  }
  loseHeart() { if (this.cozy || this.teach || this.over) return; this.lives--; this.emit('heart'); if (this.lives <= 0) { this.failed = this.mode !== 'rush' && !(this.week && this.stat.week >= this.plan.goals[0].n); this.finish(); } }
  // the guide points the way all through the first shift, and again the first time each kind of treat is made
  guided() { const c = this.ticket?.o.cat; return !!c && this.teaches(c); }
  // what is already in an oven or on a plate counts: nobody is told to make the same thing twice
  hint() {
    if (!this.guided()) return null; const it = this.ticket, d = this.bench && !isEmpty(this.bench) ? this.bench : null, others = this.guests.filter(g => g.state === 'wait').flatMap(g => g.items).filter(q => !q.done && q !== it), next = () => plan(it.o, this.bench, this.pantry[it.o.cat]?.mix), hot = i => this.ovens[i] && this.ovens[i].oven.t >= this.ovens[i].oven.dur, burnt = x => (x.p.baked || 0) > 1.25;
    // nobody is sent to a full oven, and nobody is told to serve what would come straight back
    const go = () => { const n = next(); if (n?.act === 'oven' && !this.ovens.some((q, i) => !q && !this.fires[i])) { const i = this.ovens.findIndex((q, k) => hot(k)); return i >= 0 && this.park.includes(null) ? { act: 'lift', i } : { act: 'wait' }; } return n?.act === 'serve' && judge(it.o, this.bench, this.tol).refuse ? { act: 'bin' } : n; }; if (d && burnt(d)) return { act: 'bin' };
    // base = the right kind, flavor and shape. fits = and nothing on it that this customer did not ask for
    const base = (o, x) => x.cat === o.cat && (!x.main || !o.a || !!o.lay || x.main === o.a) && (!x.r.shape || !o.shape || x.r.shape === o.shape), fits = (o, x) => base(o, x) && !burnt(x) && x.bs.every(b => b === o.b) && x.p.put.every(q => o.ts.some(t => t[0] === q.k)) && (x.p.lay || []).every(q => (o.lay || [o.a]).includes(q.k));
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
  finish() { if (this.over) return; this.over = true; this.met = this.plan.goals.map(g => !this.failed && goalMet(g, this.stat, true)); if (this.mode === 'day' && !this.failed) this.closed(); if (this.mode === 'day' && !this.failed && (this.taught || !this.teach)) S.learn = Math.min(9, S.learn + 1); this.date = today(); this.emit('over', this.stat); }
}
function weighted(list, w) { const ws = list.map(w); let x = Math.random() * ws.reduce((a, b) => a + b, 0); for (let i = 0; i < list.length; i++) if ((x -= ws[i]) <= 0) return list[i]; return list[list.length - 1]; }
