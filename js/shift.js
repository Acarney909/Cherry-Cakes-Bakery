// The rules of one working day. No drawing here, so it can be tested on its own.
import { CATS } from './recipes.js';
import { S, up, recipesNow, guestsNow, stars, hearts, charm, today } from './store.js';
import { clamp, lerp, rnd } from './draw.js';

export const PACE = { cozy: { name: 'Cozy', text: 'Nobody ever walks out', speed: 0.75, wait: 1.5, pay: 0.9 }, lively: { name: 'Lively', text: 'Brisk and fun', speed: 1, wait: 1, pay: 1 }, frenzy: { name: 'Frenzy', text: 'Fast! 40% more coins', speed: 1.4, wait: 0.78, pay: 1.4 } };
export const EVENTS = [
  { id: 'normal', name: 'A lovely day', text: 'Fresh ovens, open doors.' },
  { id: 'craze', name: 'craze', text: 'Everyone wants the same thing, and pays 40% extra for it.' },
  { id: 'critters', name: 'Critter parade', text: 'The four-legged regulars are in town.' },
  { id: 'party', name: 'Party orders', text: 'Bigger orders, much bigger tips.' },
  { id: 'double', name: 'Double rush', text: 'Two rush hours today. Hold on to your apron!' },
  { id: 'sweet', name: 'Sweet tooth day', text: 'Every tip is 50% bigger.' },
];
export function dayPlan(day = S.day) {
  if (day < 4) return { ev: EVENTS[0], special: null, goal: goalFor(day) };
  const seed = day * 7.3, ev = { ...EVENTS[day % 2 ? 0 : 1 + Math.floor(rnd(seed) * (EVENTS.length - 1))] };
  const open = Object.keys(CATS).filter(c => CATS[c].lvl <= S.lvl);
  if (ev.id === 'craze') { ev.cat = open[Math.floor(rnd(seed + 2) * open.length)]; ev.name = CATS[ev.cat].one + ' craze'; }
  const list = recipesNow(), special = list[Math.floor(rnd(seed + 5) * list.length)];
  return { ev, special, goal: goalFor(day) };
}
function goalFor(day) {
  const n = Math.min(18, 5 + Math.floor(S.lvl * 0.55)), k = day % 4, m = Math.round(Math.min(14, 5 + S.lvl * 0.45) * (S.set.pace === 'cozy' ? 0.85 : 1));
  if (k === 1) return { id: 'served', n: m, text: `Serve ${m} customers`, pay: 30 + S.lvl * 6 };
  if (k === 2) return { id: 'perfect', n: n * 2, text: `Land ${n * 2} Perfects`, pay: 30 + S.lvl * 6 };
  if (k === 3) { const c = Math.min(25, 6 + Math.floor(S.lvl / 2)); return { id: 'bestCombo', n: c, text: `Reach a ${c} combo`, pay: 35 + S.lvl * 6 }; }
  return { id: 'happy', n: Math.max(4, m - 3), text: `Make ${Math.max(4, m - 3)} customers beam`, pay: 30 + S.lvl * 6 };
}

export class Shift {
  constructor({ mode = 'day', emit = () => {}, tips = 1 } = {}) {
    this.mode = mode; this.emit = emit; this.plan = mode === 'day' ? dayPlan() : { ev: EVENTS[0], special: null, goal: null };
    this.pace = PACE[mode === 'rush' ? 'lively' : S.set.pace] || PACE.lively; this.cozy = mode === 'day' && S.set.pace === 'cozy'; this.tipBonus = tips;
    this.t = 0; this.dur = mode === 'rush' ? Infinity : Math.min(105, 62 + S.lvl * 1.8 + (S.day > 1 ? 8 : 0));
    this.slots = 3 + up('counter'); this.ovens = Array(2 + up('oven')).fill(null); this.guests = []; this.bench = null; this.nextIn = 0.4;
    this.combo = 0; this.lives = 3; this.recent = []; this.recentR = []; this.over = false; this.rushing = false; this.familyDue = guestsNow().filter(g => g.family).sort(() => Math.random() - 0.5);
    this.stat = { served: 0, lost: 0, coins: 0, tips: 0, by: { bake: 0, skill: 0, fancy: 0 }, perfect: 0, bestCombo: 0, happy: 0, items: 0, newGuests: [], starUps: [], quality: 0 };
    this.tol = (1 + up('hands') * 0.09) * (S.lvl < 3 ? 1.25 : 1) * (this.cozy ? 1.2 : 1); this.teach = mode === 'day' && S.day === 1;
  }
  get left() { return Math.max(0, this.dur - this.t); }
  isRush() {
    if (this.mode === 'rush') return this.t % 40 > 26; if (S.day < 3) return false;
    const f = this.t / this.dur; return (f > 0.42 && f < 0.66) || (this.plan.ev.id === 'double' && f > 0.1 && f < 0.3) || false;
  }
  gap() {
    const base = this.mode === 'rush' ? Math.max(1.2, 5.2 - this.t * 0.016) : lerp(7.4, 3.9, clamp((S.lvl - 1) / 22)) * (1 - up('sign') * 0.05);
    return base * (this.isRush() ? 0.55 : 1) / this.pace.speed * (0.8 + Math.random() * 0.4);
  }
  update(dt) {
    if (this.over) return;
    this.t += dt; const r = this.isRush(); if (r !== this.rushing) { this.rushing = r; this.emit('rush', r); }
    const waiting = this.guests.filter(g => g.state !== 'leave');
    if (this.t < this.dur) {
      this.nextIn -= dt; if (!waiting.length) this.nextIn = Math.min(this.nextIn, 0.35);
      if (this.nextIn <= 0 && waiting.length < this.slots) { this.arrive(); this.nextIn = this.gap(); }
    } else if (!this.closing) { this.closing = true; this.emit('closing'); }
    for (const g of [...this.guests]) {
      g.t += dt;
      if (g.state === 'come' && g.t > 0.55) { g.state = 'wait'; g.t = 0; this.emit('order', g); }
      else if (g.state === 'wait') {
        // being worked on calms people down a little
        const busy = g.items.some(i => i.status !== 'wait'); g.pat -= dt * (busy ? 0.72 : 1) / g.max;
        if (this.cozy || this.teach) g.pat = Math.max(0.12, g.pat);
        if (g.pat <= 0) this.walkout(g);
        // two warnings: a grumble when the bar turns low, a crosser one when it is nearly gone. Never two people at once.
        else if (!this.cozy && !this.teach && this.t - (this.grumbled ?? -9) > 1.3) { const n = g.pat < 0.22 ? 2 : g.pat < 0.48 ? 1 : 0; if (n > (g.warned || 0)) { g.warned = n; this.grumbled = this.t; this.emit('grumble', g, n - 1); } }
      } else if (g.state === 'leave' && g.t > 1.15) this.guests.splice(this.guests.indexOf(g), 1);
    }
    for (let i = 0; i < this.ovens.length; i++) {
      if (!this.ovens[i]) { const q = this.queued(); if (q) this.load(q, i); else continue; }
      const it = this.ovens[i], was = it.bakeT; it.bakeT += dt; const f = it.bakeT / it.bakeDur;
      it.p.baked = f < 1 ? Math.max(0.02, f * 0.98) : it.bakeT < it.bakeDur + it.win ? 1 : 1 + clamp((it.bakeT - it.bakeDur - it.win) / 6);
      if (was < it.bakeDur && it.bakeT >= it.bakeDur) this.emit('ready', it);
      if (it.helper && it.bakeT > it.bakeDur + it.win * 0.8) { it.helper = false; this.emit('helped', it); this.lift(it); }
      else if (!it.warned && it.bakeT > it.bakeDur + it.win) { it.warned = true; this.emit('burning', it); }
    }
    this.bench?.cur?.update(dt);
    if (this.t >= this.dur && !this.guests.length) this.finish();
  }
  arrive() {
    const here = new Set(this.guests.map(g => g.g.id)), free = [...Array(this.slots).keys()].filter(i => !this.guests.some(g => g.slot === i && g.state !== 'leave'));
    let pick; if (this.familyDue.length && this.t > 6 && Math.random() < 0.45) pick = this.familyDue.pop();
    if (!pick || here.has(pick.id)) {
      const list = guestsNow().filter(g => !here.has(g.id) && !this.recent.includes(g.id));
      pick = weighted(list, g => (S.met[g.id] ? 1 : 3) * (this.plan.ev.id === 'critters' && g.animal ? 7 : 1) * (g.family ? 0.6 : 1));
    }
    this.recent.push(pick.id); if (this.recent.length > 9) this.recent.shift();
    const L = S.lvl, party = this.plan.ev.id === 'party'; let n = 1;
    if (S.day > 1 || this.mode === 'rush') { if (Math.random() < clamp(0.1 + L * 0.008 + (pick.trait === 'hungry' ? 0.35 : 0) + (party ? 0.35 : 0), 0, 0.85)) n = 2; if (n === 2 && L > 7 && Math.random() < (party ? 0.4 : 0.05 + L * 0.002)) n = 3; }
    const items = [], g = { g: pick, items, slot: free[Math.floor(Math.random() * free.length)], state: 'come', t: 0, pat: 1, isNew: !S.met[pick.id] };
    for (let i = 0; i < n; i++) items.push(this.item(this.recipe(pick), g));
    const work = items.reduce((s, i) => s + (CATS[i.r.cat].steps.length > 6 ? 1.45 : 1), 0);
    g.max = (lerp(46, 29, clamp((L - 1) / 28)) * (this.mode === 'rush' ? Math.max(0.3, 1 - this.t / 430) : 1) + 12 * (work - 1)) * this.pace.wait * (1 + up('chairs') * 0.08) * ({ calm: 1.3, quick: 0.82 }[pick.trait] || 1);
    if (g.isNew) this.stat.newGuests.push(pick);
    (S.met[pick.id] ||= { v: 0 }); this.guests.push(g); this.emit('arrive', g);
  }
  recipe(pick) {
    const list = recipesNow(), cats = [...new Set(list.map(r => r.cat))], ev = this.plan.ev;
    if (S.custom.length && Math.random() < 0.14) return S.custom[Math.floor(Math.random() * S.custom.length)];
    if (this.plan.special && Math.random() < 0.13) return this.plan.special;
    const cat = weighted(cats, c => (pick.fav === c ? 2.6 : 1) * (ev.cat === c ? 6 : 1) * (c === 'layer' ? 0.7 : 1));
    const r = weighted(list.filter(x => x.cat === cat), x => (this.recentR.includes(x.id) ? 0.15 : 1) * (x.lvl === S.lvl ? 2.5 : 1) * (S.rec[x.id] ? 1 : 2));
    this.recentR.push(r.id); if (this.recentR.length > 12) this.recentR.shift(); return r;
  }
  item(r, guest) { return { r, guest, step: 0, scores: [], p: {}, status: 'wait', cur: null, bakeT: 0 }; }

  // ---- what the player does
  choose(it) {
    if (it.guest.state === 'leave' || it.status === 'done') return;
    if (it.status === 'oven') return this.lift(it);
    if (it.status !== 'wait') return;
    if (this.bench) { this.bench.status = 'wait'; this.bench.cur?.up(); }
    this.bench = it; it.status = 'bench'; it.cur ||= this.emit('step', it, CATS[it.r.cat].steps[it.step]); this.emit('bench', it);
  }
  score(it, s) {
    it.scores.push(s); if (s >= 0.95) { this.combo++; this.stat.perfect++; this.stat.bestCombo = Math.max(this.stat.bestCombo, this.combo); } else if (s < 0.7) this.combo = 0;
    this.emit('score', it, s);
  }
  stepDone(it, s) {
    this.score(it, s); it.cur = null; it.step++;
    this.after(it);
  }
  after(it) {
    const steps = CATS[it.r.cat].steps;
    if (it.step >= steps.length) { if (this.bench === it) this.bench = null; return this.plate(it); }
    if (steps[it.step][0] === 'bake') { if (this.bench === it) this.bench = null; it.status = 'queue'; it.q = this.t; const i = this.ovens.indexOf(null); if (i >= 0) this.load(it, i); else this.emit('ovenfull', it); return; }
    if (this.bench === it) { it.cur = this.emit('step', it, steps[it.step]); }
    else { it.status = 'wait'; if (!this.bench) this.choose(it); }
  }
  queued() { return this.guests.flatMap(g => g.items).filter(i => i.status === 'queue').sort((a, b) => a.q - b.q)[0]; }
  load(it, i) {
    const s = CATS[it.r.cat].steps[it.step]; this.ovens[i] = it; it.status = 'oven'; it.slot = i; it.bakeT = 0; it.fry = s[2] === 'fry'; it.warned = false;
    it.bakeDur = s[1] * (1 - up('heat') * 0.1); it.win = 4.2 + up('bell') * 1.1 + (S.lvl < 3 ? 3 : 0) + (this.cozy ? 3 : 0); it.helper = Math.random() < up('helper') * 0.2; this.emit('baking', it);
  }
  lift(it) {
    const f = it.bakeT / it.bakeDur; if (f < 0.8) { this.emit('early', it); return; }
    this.ovens[it.slot] = null; const over = it.bakeT - it.bakeDur - it.win, s = f < 1 ? 0.6 : over <= 0 ? 1 : over < 3.5 ? 0.55 : 0.2;
    it.p.baked = f < 1 ? 1 : it.p.baked; if (it.p.baked > 1) it.p.baked = 1 + (it.p.baked - 1) * 0.7; it.status = 'wait'; this.emit('lift', it, s); this.score(it, s); it.step++; this.after(it);
  }
  plate(it) {
    it.status = 'done'; it.q01 = it.scores.reduce((a, b) => a + b, 0) / it.scores.length; const g = it.guest; this.stat.items++; this.stat.quality += it.q01;
    const rec = (S.rec[it.r.id] ||= { n: 0, p: 0 }), before = stars(it.r.id); rec.n++; if (it.q01 >= 0.9) rec.p++; const now = stars(it.r.id); if (now > before) this.stat.starUps.push([it.r, now]);
    this.stat.by.bake += 7; this.stat.by.skill += 6 * it.q01; this.stat.by.fancy += it.r.price / 5; g.pat = Math.min(1, g.pat + 0.18); this.emit('plate', it);
    if (g.items.every(i => i.status === 'done')) this.pay(g);
  }
  pay(g) {
    const q = g.items.reduce((s, i) => s + i.q01, 0) / g.items.length, ev = this.plan.ev, sp = this.plan.special;
    const base = g.items.reduce((s, i) => s + i.r.price * (0.65 + 0.45 * i.q01) * (ev.cat === i.r.cat ? 1.4 : 1) * (sp && sp.id === i.r.id ? 1.5 : 1) * (1 + stars(i.r.id) * 0.04), 0);
    const mult = 1 + Math.min(0.6, this.combo * 0.02);
    const tip = base * (0.08 + 0.42 * g.pat) * q * mult * ({ sweet: 1.6, quick: g.pat > 0.5 ? 1.35 : 1 }[g.g.trait] || 1) * (1 + up('jar') * 0.1) * (1 + charm() * 0.015) * (1 + hearts(g.g.id) * 0.06) * (ev.id === 'sweet' ? 1.5 : 1) * (ev.id === 'party' ? 1.3 : 1);
    g.pay = Math.round(base * this.pace.pay); g.tip = Math.round(tip * this.pace.pay * this.tipBonus); g.mood = q > 0.82 && g.pat > 0.3 ? 2 : 1; if (g.mood === 2) this.stat.happy++;
    const h = hearts(g.g.id); S.met[g.g.id].v += g.items.some(i => i.r.cat === g.g.fav) ? 2 : 1; g.heartUp = hearts(g.g.id) > h && h > 0 ? hearts(g.g.id) : 0;
    this.stat.served++; this.stat.coins += g.pay + g.tip; this.stat.tips += g.tip; g.state = 'leave'; g.t = 0; this.emit('pay', g);
  }
  walkout(g) {
    g.state = 'leave'; g.t = 0; g.mood = -1; g.left = true; this.stat.lost++; this.combo = 0;
    for (const it of g.items) { if (it.status === 'oven') this.ovens[it.slot] = null; if (this.bench === it) this.bench = null; if (it.status !== 'done') it.status = 'void'; }
    if (this.mode === 'rush') this.lives--; this.emit('walkout', g); if (this.mode === 'rush' && this.lives <= 0) this.finish();
  }
  finish() { if (this.over) return; this.over = true; this.date = today(); this.emit('over', this.stat); }
}
function weighted(list, w) { const ws = list.map(w); let x = Math.random() * ws.reduce((a, b) => a + b, 0); for (let i = 0; i < list.length; i++) if ((x -= ws[i]) <= 0) return list[i]; return list[list.length - 1]; }
