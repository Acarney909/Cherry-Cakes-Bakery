// The baking contest, and the test kitchen: one free workbench with nobody's order on it. Any cake, any height.
import { clamp, lerp, ease, INK, DISPLAY, ell, rr, text, line, poly, dark, light, sprite, star, rnd } from './draw.js';
import { CATS, CAT_IDS, FLAVORS, TOPPINGS, RECIPES, pool } from './recipes.js';
import { GUESTS } from './people.js';
import { S } from './store.js';
import { Bench } from './bench.js';
import { newDish, isEmpty, bakeDone, addPart } from './kitchen.js';
import { food, topY } from './art-food.js';
import { person } from './art-people.js';
import { shopBack, counterFront, Drift, RAINBOW } from './scene.js';
import { sfx, setTune } from './audio.js';
import { drawWords } from './play.js';
import { CHALLENGES, FINE, grade, measure, rivalDish } from './challenges.js';

export const FIRST = 6, EVERY = 2, LAST = CHALLENGES.length;
// contests open one by one, and no two are alike. When the list ends, that was all of them.
export const tiers = () => Array.from({ length: clamp(Math.floor((S.lvl - FIRST) / EVERY) + 1, 0, LAST) }, (_, i) => i);
export const record = i => S.contest[CHALLENGES[i].id] || {};
export function tier(i) {
  const C = CHALLENGES[i], three = [0, 1, 2].map(j => GUESTS.filter(g => !g.kid)[(i * 17 + j * 29 + 5) % 100]);
  return { ...C, i, lvl: FIRST + i * EVERY, coins: 200 + i * 90, xp: 60 + i * 16, secs: C.secs || 112 - i, x: null, brief: C.rule, tip: typeof C.how === 'string' ? C.how : 'Each judge loves one flavor and wants something else besides', rivals: three.map((g, j) => ({ g, aim: 5.3 + j * 0.75 + i * 0.095 })) };
}
// what is drawn by lot is drawn when the doors open, so another try is a new puzzle
export function open(i) { const T = tier(i); T.x = T.setup ? T.setup() : {}; if (T.say) T.brief = T.say(T.x); if (typeof T.how === 'function') T.tip = T.how(T.x); T.jars = typeof T.shelf === 'function' ? T.shelf(T.x) : T.shelf; T.stars = typeof T.fits === 'function' ? T.fits(T.x) : T.fits || {}; return T; }
// a rival's plate: decided at the start, built while the clock runs. Each rival tries things until one is about as good as they are,
// so a contest is equally hard whatever it asks for: around 7 wins the first, around 9 the last.
export function rival(T, r) {
  const aim = r.aim + Math.random() * 0.6 - 0.3; let best = null; for (let n = 0; n < 36; n++) { const sk = 0.1 + 0.9 * ((n * 0.618) % 1), dish = rivalDish(T, sk), left = T.pace ? T.pace({ sk }) : 0, g = grade(dish, T, left); if (!best || Math.abs(g.total - aim) < Math.abs(best.total - aim)) best = { dish, left, ...g }; }
  return { ...best, slow: T.pace ? 1 - best.left / T.secs : 0.8 + Math.random() * 0.18 };
}
export function rivalNow(q, f) {
  const p = q.dish.p, v = clamp(f / q.slow), a = clamp(v / 0.62), n = p.lay?.length || 0, out = { ...p, frost: (p.frost || 0) * clamp((v - 0.64) / 0.18), put: v > 0.82 ? p.put.slice(0, Math.ceil(clamp((v - 0.82) / 0.16) * p.put.length)) : [] };
  if (p.lay) out.lay = p.lay.slice(0, Math.min(n, Math.floor(1 + a * n))); if (p.fill) out.fill = p.fill * (q.dish.cat === 'cupcake' ? 1 : a); if (q.dish.cat === 'bread') { out.rolled = clamp(a * 2); out.cuts = a > 0.6 ? p.cuts : 0; out.baked = (p.baked || 0) * clamp((v - 0.62) / 0.2); } return out;
}

const W = 390, SHELF = 98;
export class Contest {
  constructor(view, { mode = 'contest', tier: i = 0, look = '', onPause, onDone, onTip } = {}) {
    Object.assign(this, { view, mode, look, onPause, onDone, onTip, t: 0, fx: [], words: [], squish: 0, paused: false, frozen: 0, past: [], best: 0, over: false, combo: 0 }); this.show = mode === 'contest';
    const order = (L, F) => [...L].sort((x, y) => F[x][0].localeCompare(F[y][0])), all = k => [...new Set(['layer', 'cupcake', 'macaron'].flatMap(c => pool(c, k)))], cats = CAT_IDS.filter(c => CATS[c].lvl <= S.lvl), tops = order(FINE, TOPPINGS); let full = { a: order(all('a'), FLAVORS), b: order(all('b'), FLAVORS), t: tops };
    if (this.show) { const T = (this.T = open(i)), fit = (L, S = []) => L.sort((x, y) => S.includes(y) - S.includes(x)); this.dur = T.secs; this.cakes = T.rivals.map(r => rival(T, r)); this.dish = this.plate(); full = { a: fit(order(T.jars.a, FLAVORS), T.stars.a), b: fit(order(T.jars.b, FLAVORS), T.stars.a), t: fit(order(T.jars.t, TOPPINGS), T.stars.t) }; if (T.special === 'peek') { this.peek = 8; this.model = { r: { cat: 'layer', a: T.x.lay[0], b: '' }, p: { baked: 1, lay: T.x.lay.map((k, i) => ({ k, x: 0, f: i < T.x.lay.length - 1 ? T.x.f : '' })), put: T.x.put } }; } if (T.special === 'swatch') { this.model = { r: { cat: 'drink', shape: 'glass', a: T.x.hex }, p: { fill: 0.86 } }; } if (T.special === 'oven') this.model = { r: { cat: 'bread', a: 'plain', shape: 'loaf' }, p: { baked: 1, cuts: 3, rolled: 1 } }; }
    this.bench = new Bench({ dish: () => this.dish, shelf: c => (this.show || c === 'layer' ? full : { a: order(pool(c, 'a'), FLAVORS), b: order(pool(c, 'b'), FLAVORS), t: full.t }), free: true, fits: (k, tab) => this.show && !!this.T.stars[tab === 't' ? 't' : 'a']?.includes(k), first: d => (!this.show || this.T.special === 'oven' ? '' : this.T.special === 'crust' ? (d.r.crust ? 'a' : 'crust') : { layer: 'lay', macaron: 'shell', sundae: 'a', drink: 'a', cookie: 't', cupcake: 'b' }[d.cat]), tabs: this.show && this.T.special === 'crust' ? (d, L) => [{ id: 'crust', name: 'Crust', kind: 'crust', list: full.b }, { id: 'a', name: 'Filling', kind: 'pour', list: full.a }, L.at(-1)] : null, tol: () => (this.show && this.T.id === 'lean' ? 0 : 1.3), bases: cats.flatMap(c => (c === 'drink' ? ['drink:glass', 'drink:mug'] : [c])), look: (c, sh) => RECIPES.find(r => r.cat === c && (!sh || r.shape === sh)), start: k => { const [c, sh] = k.split(':'); sfx('pick'); this.dish = c === 'layer' ? this.plate() : newDish(c, sh || ''); }, sfx, burst: (...q) => this.burst(...q), squish: (v = 1) => { this.squish = v; }, word: (...q) => this.word(...q), score: q => { if (q >= 0.95) { sfx('perfect', Math.min(9, this.combo++)); this.word('Perfect!', this.G.cx, this.G.top + 14, '#e0405b', 26); } else if (q < 0.5) this.combo = 0; }, grew: n => { this.best = Math.max(this.best, n); if (n % 5 === 0) { this.word(n + ' high!', this.G.cx, this.G.cy, '#f39a2b', 38); this.burst(this.G.cx, this.G.cy, RAINBOW, 34, 240); sfx('star', 1); } } });
    this.drift = new Drift(this.show ? 'confetti' : look, 12); this.layout(); setTune(this.show ? 'contest' : 'home');
  }
  // sponges, shells and cookies come ready baked: the fun is in the building
  plate() {
    const cat = this.show ? this.T.cat : 'layer', d = newDish(cat, cat === 'drink' ? 'glass' : ''); if (cat !== 'bread' && cat !== 'drink' && cat !== 'sundae') d.p.baked = 1; if (cat === 'layer' || cat === 'macaron') d.p.lay = []; if (cat === 'macaron') d.p.scoops = 3;
    if (cat === 'cupcake') { addPart(d, 'van', 1); d.fill = d.p.fill = 0.86; } if (cat === 'cookie') { addPart(d, 'sugar', 1); d.p.scoops = 6; } return d;
  }
  save() { if (this.dish) { this.past.push(structuredClone(this.dish)); if (this.past.length > 40) this.past.shift(); } }
  get hands() { return this.show && this.T.special === 'oven'; }
  get seen() { return this.show ? measure(this.dish, this.left, this.dur) : null; }
  get busy() { return this.bench.busy; }
  get left() { return Math.max(0, this.dur - this.t); }
  layout() {
    const { H, st, sb, scale } = this.view, bh = clamp((H - st - sb) * (this.show ? 0.57 : 0.64), 370, 540), L = (this.L = {}); L.bench = H - sb - bh; L.rail = L.bench; L.top = st + 50; L.shelf = H - sb - SHELF; L.floor = L.bench - 6;
    const top = L.bench + (this.show ? 58 : 20), low = L.shelf - 46, room = low - top; this.G = { cx: 178, cy: top + room * 0.52, s: clamp(room / 112, 0.95, 2.1), top }; this.bench.layout(this.G, { y: L.shelf, h: SHELF });
    const gap = Math.min(58, room / 4 + 3), y0 = top + 26; this.R = Math.min(25, gap / 2 - 2); this.btn = { done: [355, y0], undo: [355, y0 + gap], bin: [355, y0 + gap * 2] }; if (!this.show || this.hands) this.btn.bake = [355, y0 + gap * 3]; this.back = this.show ? this.tent(scale) : shopBack(W, L.top, L.floor, scale, this.look);
  }
  // an open-air marquee: three stands, striped roof, a cheering crowd
  tent(scale) {
    const L = this.L; return sprite(W, L.bench + 4, scale, c => {
      const g = c.createLinearGradient(0, 0, 0, L.bench); g.addColorStop(0, '#7cc9f2'); g.addColorStop(1, '#e6f7fd'); c.fillStyle = g; c.fillRect(0, 0, W, L.bench + 4); for (const [x, y, q] of [[60, L.top + 34, 1], [300, L.top + 22, 1.2]]) for (const d of [-16, 0, 16]) ell(c, x + d * q, y + Math.abs(d) * 0.2, 14 * q, 10 * q, '#fff');
      const hor = L.floor - (L.floor - L.top) * 0.42; ell(c, 70, hor + 40, 190, 70, '#a5d88f'); ell(c, 330, hor + 46, 200, 74, '#8fce82'); c.fillStyle = '#7cc274'; c.fillRect(0, hor + 34, W, L.bench); for (let i = 0; i < 30; i++) ell(c, rnd(i) * W, hor + 48 + rnd(i * 3) * 60, 2.4, 2.4, ['#fff', '#ffd64f', '#ff9db0'][i % 3]);
      for (let i = 0; i < 17; i++) { const x = i * 25 - 6, y = hor + 34 + (i % 2) * 7; ell(c, x, y, 9, 10, ['#f2c19c', '#96603d', '#fbd9c2', '#6b422b'][i % 4]); ell(c, x, y - 5, 10, 7, ['#6e4329', '#2a1f24', '#e9bf62', '#b8562a'][(i * 3) % 4]); rr(c, x - 11, y + 8, 22, 26, 9, RAINBOW[i % 6]); }
      for (let i = 0; i < 13; i++) { const q = W / 13; c.beginPath(); c.moveTo(i * q, 0); c.lineTo(i * q + q + 0.6, 0); c.lineTo(i * q + q + 0.6, L.top + 4); c.quadraticCurveTo(i * q + q / 2, L.top + 22, i * q, L.top + 4); c.fillStyle = i % 2 ? '#fff4f2' : '#d8314f'; c.fill(); }
      for (let i = 0; i < 12; i++) { const x = 16 + i * 33, y = L.top + 24 + Math.sin((i / 11) * Math.PI) * 10; poly(c, [[x - 9, y], [x + 9, y], [x, y + 16]], RAINBOW[i % 6]); }
    });
  }
  // no lights: a slow flash of lightning now and then, and a faint outline in between
  night(c, t) { const L = this.L, u = t % 2.6, v = u < 0.12 ? u / 0.12 : u < 0.75 ? 1 - (u - 0.12) / 0.63 : 0; c.fillStyle = `rgba(24,14,48,${0.955 - 0.7 * v})`; c.fillRect(0, L.bench + 58, W, L.shelf - 32 - L.bench - 58); if (v > 0.4) poly(c, [[52, L.bench + 66], [34, L.bench + 96], [46, L.bench + 96], [38, L.bench + 124], [64, L.bench + 88], [51, L.bench + 88], [62, L.bench + 66]], `rgba(255,236,150,${v})`); }
  boothX(j) { return 65 + j * 130; }

  freeze() { this.frozen++; this.bench.up(); } thaw() { this.frozen = Math.max(0, this.frozen - 1); }
  tip(id, x, y, w, h) { if (!this.onTip || S.seen['t_' + id]) return false; this.freeze(); const k = this.view.k; this.onTip(id, { x: x * k, y: y * k, w: w * k, h: h * k }, () => this.thaw()); return true; }
  word(s, x, y, k, size = 26) { this.words.push({ s, x, y, k, size, t: 0 }); if (this.words.length > 14) this.words.shift(); }
  burst(x, y, k, n = 8, v = 110) { if (S.set.calm) n = Math.ceil(n / 3); if (this.fx.length < 260) for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = v * (0.4 + Math.random() * 0.8); this.fx.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 50, k: Array.isArray(k) ? k[i % k.length] : k, r: 2 + Math.random() * 3.4, t: 0, l: 0.45 + Math.random() * 0.4 }); } }
  nope(s) { sfx('wrong'); this.word(s, this.G.cx, this.G.cy - 44, '#7a6470', 20); }

  down(x, y) {
    if (this.paused || this.frozen || this.over || this.baking) return; if (this.peek > 0 && !(y < this.L.top && x > W - 58)) return; const near = q => q && Math.hypot(x - q[0], y - q[1]) <= this.R + 3; if (y < this.L.top && x > W - 58) return this.onPause(); if (y < this.L.bench) return; if (this.heat) { if (near(this.btn.bake) || y < this.L.shelf - 34) this.heatOff(); return; }
    if (y < this.L.shelf - 34) { if (near(this.btn.done)) return this.finish(true); if (near(this.btn.undo)) return this.undo(); if (near(this.btn.bin)) return this.clear(); if (near(this.btn.bake)) return this.bake(); this.save(); } else if (y >= this.L.shelf && this.bench.cur?.kind === 'shape') this.save();
    this.bench.down(x, y);
  }
  move(x, y) { if (!this.paused && !this.frozen) this.bench.move(x, y); }
  up() { this.bench.up(); }
  undo() { if (this.heat) this.heatOff(); this.bench.up(); const now = JSON.stringify(this.dish); let d; while ((d = this.past.pop()) && JSON.stringify(d) === now); if (!d) return this.nope('Nothing to undo'); const tab = this.bench.tab, key = this.bench.key, stage = !!d.p.baked === !!this.dish?.p.baked; this.dish = d; if (stage && d) { this.bench.seenDish = d; this.bench.tab = tab; this.bench.key = key; this.bench.later = null; this.bench.begin(); } sfx('swish'); }
  clear() { if (!this.dish ||  (this.show ? JSON.stringify(this.dish) === JSON.stringify(this.plate()) : isEmpty(this.dish) || (this.dish.p.lay && this.dish.p.baked && !this.dish.p.lay.length))) { if (!this.show && this.dish) this.dish = null; return; } this.past.push(structuredClone(this.dish)); sfx('splat'); this.burst(this.G.cx, this.G.cy, '#e8cdb0', 24, 190); this.dish = this.show ? this.plate() : null; }
  // the bread contest: you decide when it comes out
  heatOff() { this.heat = false; sfx('pick'); this.bench.seenDish = null; }
  bake() {
    const d = this.dish; if (this.hands) { if (!d.main) return this.nope('Pick a dough first'); this.save(); this.bench.up(); this.heat = true; d.p.baked = Math.max(0.02, d.p.baked || 0); return sfx('oven'); }
    if (!d || !CATS[d.cat].bake || d.p.baked) return this.nope(d ? 'No oven needed' : 'Pick something first'); if (isEmpty(d) || (d.cat !== 'donut' && !d.main)) return this.nope('Nothing to bake yet'); if (d.cat === 'donut' && !d.p.stamped) return this.nope('Cut it out first'); if (d.cat === 'pastry' && !(d.p.cuts >= 2)) return this.nope('Fold it first');
    this.bench.up(); this.save(); this.baking = 1.1; sfx(CATS[d.cat].fry ? 'sizzle' : 'oven');
  }
  ready() { const d = this.dish; if (this.show) return !this.heat && !(this.peek > 0) && !measure(d).empty && (!this.hands || d.p.baked > 0); return d && (d.p.lay ? d.p.lay.length > 0 : !isEmpty(d)) && (!CATS[d.cat].bake || d.p.baked) && (d.cat === 'donut' || d.main || d.p.lay?.length); }
  finish(early) { if (this.over) return; if (early && !this.ready()) return this.nope(this.dish && CATS[this.dish.cat].bake && !this.dish.p.baked ? 'Bake it first' : 'Make something first'); this.bench.up(); if (!this.show) return this.onDone(this); this.heat = false; this.saved = this.left; this.over = true; if (early) this.t = Math.max(this.t, this.dur * 0.99); sfx('cheer'); this.banner = { s: early ? 'Finished!' : 'Hands up!', t: 0 }; this.burst(195, this.L.floor - 60, RAINBOW, 60, 300); setTimeout(() => this.onDone(this), 1700); }
  // everyone's marks, best first
  results() { const me = { you: true, name: S.personal?.her || 'You', ...grade(this.dish, this.T, this.saved || 0), dish: this.dish }; return [me, ...this.cakes.map((q, j) => ({ g: this.T.rivals[j].g, name: this.T.rivals[j].g.name, ...q }))].sort((a, b) => b.total - a.total || (b.you ? 1 : 0)); }

  frame(c, dt) {
    if (this.paused || this.frozen) dt = 0; const L = this.L, { H, sb } = this.view, was = this.left; if (this.peek > 0) { if (dt && !this.over && !this.tip('ch_' + this.T.id, 6, L.bench + 5, 378, 52)) { this.peek -= dt; if (this.peek <= 0) { this.word('Your turn!', this.G.cx, this.G.cy, '#e0405b', 32); sfx('bell'); } } } else this.t += dt; const t = this.t; this.squish = Math.max(0, this.squish - dt * 6);
    if (dt && this.show && !this.over) { if (this.tip('ch_' + this.T.id, 6, L.bench + 5, 378, 52)) dt = 0; else if (this.T.cat === 'layer' && !(this.peek > 0) && this.tip('stack', 4, L.shelf - 30, 382, SHELF + 24)) dt = 0; else if (this.t >= this.dur) this.finish(false); else if (was > 10 && this.left <= 10) { this.banner = { s: 'Ten seconds!', t: 0 }; sfx('warn'); } }
    if (this.heat && dt) { const p = this.dish.p; p.baked = Math.min(1.7, p.baked + dt * 0.2); if (p.baked > 1.08 && Math.random() < dt * 12) this.burst(this.G.cx + Math.random() * 60 - 30, this.G.cy - 30, '#6b5a60', 1, 60); if (p.baked >= 1.7) this.heatOff(); }
    if (this.baking) { this.baking -= dt; this.dish.p.baked = Math.min(0.98, 1 - this.baking / 1.1); if (this.baking <= 0) { this.baking = 0; this.dish.p.baked = 1; bakeDone(this.dish); this.dish.spare = 9; sfx('ding'); this.bench.seenDish = null; } }
    this.bench.update(dt); c.drawImage(this.back, 0, 0, this.back.w, this.back.h); this.show ? this.stands(c, t) : this.kitchen(c, t); if (this.show || this.look) { c.save(); c.beginPath(); c.rect(0, L.top, W, L.bench - L.top); c.clip(); if (this.over || !this.show) this.drift.draw(c, dt, L.bench, t); c.restore(); }
    this.hud(c); this.table(c, t, H, sb); for (let i = this.fx.length - 1; i >= 0; i--) { const p = this.fx[i]; p.t += dt; if (p.t > p.l) { this.fx.splice(i, 1); continue; } p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const q = 1 - p.t / p.l; ell(c, p.x, p.y, p.r * q, p.r * q, p.k); } drawWords(this, c, dt);
    if (this.banner) { const b = this.banner; b.t += dt; if (b.t > 1.7) this.banner = null; else { const v = b.t < 0.3 ? ease(b.t / 0.3) : 1, y = L.floor - 40; c.save(); c.translate(195, y); c.rotate(-0.03); c.globalAlpha = v; rr(c, -210, -26, 420, 52, 0, '#e0405b'); c.fillStyle = '#ffd23e'; c.fillRect(-210, -26, 420, 4); c.fillRect(-210, 22, 420, 4); text(c, b.s, lerp(-90, 0, v), 1, 32, '#fff', { font: DISPLAY }); c.restore(); } }
  }
  stands(c, t) {
    const L = this.L, room = L.floor - L.top, ph = clamp(room * 0.5, 78, 132), cols = ['#5a78c9', '#4faa84', '#a987d8'], f = this.t / this.dur;
    this.cakes.forEach((q, j) => {
      const x = this.boothX(j), g = this.T.rivals[j].g, y = L.floor, k = cols[j], bh = 40, ay = y - bh - ph * 1.16; for (const d of [-54, 54]) rr(c, x + d - 3, ay, 6, y - ay, 2, '#fff4ea'); person(c, g, x - 22, y - bh + 12, ph * 0.86, this.over ? 2 : 1, t + j, 1);
      rr(c, x - 60, y - bh, 120, bh + 6, 8, dark(k, 0.18)); rr(c, x - 60, y - bh, 120, bh + 1, 8, k); rr(c, x - 63, y - bh - 5, 126, 11, 5, '#fff4ea'); text(c, g.name, x, y - bh / 2 + 6, 16, '#fff', { font: DISPLAY, max: 104 });
      for (let i = 0; i < 6; i++) { const w = 21; c.fillStyle = i % 2 ? '#fff' : k; c.fillRect(x - 63 + i * w, ay - 13, w + 0.4, 17); ell(c, x - 63 + i * w + w / 2, ay + 4, w / 2 + 0.2, 6, i % 2 ? '#fff' : k); }
      const p = rivalNow(q, f), up = Math.min(1.35, 0.62 + (p.lay?.length || 2) * 0.04); if (this.T.special !== 'peek' || this.over) food(c, q.dish.r, { ...p, cam: false }, x + 30, y - bh - 4 - 44 * 0.6 * up, 0.6 * up); else { ell(c, x + 30, y - bh - 7, 25, 5, '#fff'); c.beginPath(); c.arc(x + 30, y - bh - 9, 20, Math.PI, 0); c.closePath(); c.fillStyle = '#cfd6df'; c.fill(); ell(c, x + 30, y - bh - 31, 4, 4, '#aab3c0'); } if (!this.over && Math.sin(t * 5 + j * 2) > 0.6) ell(c, x + 30 + Math.sin(t * 9) * 12, y - bh - 34, 2.6, 2.6, '#fff');
    });
  }
  kitchen(c, t) { const L = this.L; person(c, { id: 'me2', ...this.meLook }, 195, L.floor - 10, clamp((L.floor - L.top) * 0.86, 70, 150), this.dish && this.ready() ? 2 : 1, t, 1); counterFront(c, L.floor - 18, W, 24); }
  hud(c) {
    const y = this.L.top - 26, s = Math.ceil(this.left || 0); rr(c, 10, y - 17, 262, 34, 17, '#fff'); if (this.show) { text(c, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 46, y + 1, 19, s <= 10 ? '#c22240' : INK, { font: DISPLAY }); rr(c, 80, y - 4, 180, 9, 4.5, '#f6dfe4'); rr(c, 80, y - 4, Math.max(9, 180 * this.left / this.dur), 9, 4.5, s <= 10 ? '#e0405b' : '#f39a2b'); } else text(c, 'Test kitchen', 141, y + 1, 19, INK, { font: DISPLAY });
    const n = this.dish?.p.lay?.length || 0; if (n) { rr(c, 280, y - 17, 54, 34, 17, '#ffd23e'); text(c, '×' + n, 307, y + 1, 19, '#6b3a00', { font: DISPLAY, max: 46 }); } rr(c, W - 48, y - 18, 38, 36, 14, '#fff'); rr(c, W - 36, y - 8, 5, 16, 2, INK); rr(c, W - 27, y - 8, 5, 16, 2, INK);
  }
  table(c, t, H, sb) {
    const L = this.L, G = this.G, d = this.dish, R = this.R, T0 = this.T?.special, S1 = this.show ? ['#fff0c4', '#ffe7a3'] : ['#ffc9d3', '#ffd9e0']; c.fillStyle = S1[0]; c.fillRect(0, L.bench - 1, W, H); c.fillStyle = S1[1]; for (let x = 0; x < W; x += 60) c.fillRect(x, L.bench, 30, H); c.fillStyle = '#fff'; c.fillRect(0, L.bench - 1, W, 5);
    if (this.show) {
      const T = this.T, y = L.bench + 7, pic = this.model && T.special !== 'peek', m = T.meter && !this.heat ? T.meter(this.seen, T.x) : this.heat ? 'Baking' : ''; rr(c, 6, y, 378, 48, 12, '#fffdf8'); if (pic) { rr(c, 336, y + 2, 46, 44, 10, '#ffe9ed'); food(c, T.special === 'oven' && d?.main ? { ...this.model.r, a: d.r.a || d.main, shape: d.r.shape || 'loaf' } : this.model.r, { ...this.model.p }, 359, y + 25, 0.4); }
      c.font = `900 13px Nunito, sans-serif`; const right = pic ? 330 : 376, w = m ? c.measureText(m).width + 16 : 0; if (m) { rr(c, right - w, y + 4, w, 21, 10.5, '#ffd23e'); text(c, m, right - w / 2, y + 15, 13, '#6b3a00', { weight: 900 }); } if (Array.isArray(T.tip)) T.tip.forEach((q, i) => text(c, q, 16, y + 11 + i * 14, 13, INK, { align: 'left', max: 358 })); else text(c, T.brief, 16, y + 15, 17, INK, { font: DISPLAY, align: 'left', max: right - w - 22 }); if (!Array.isArray(T.tip)) text(c, T.tip, 16, y + 35.5, 13, '#5b2a38', { align: 'left', max: right - 18 });
    }
    if (d) { if (this.peek > 0) { ell(c, G.cx, G.cy + 46 * G.s, 58 * G.s, 9 * G.s, '#fff'); food(c, this.model.r, { ...this.model.p, cam: true }, G.cx, G.cy, G.s); ell(c, 62, L.bench + 88, 21, 21, '#e0405b'); text(c, String(Math.ceil(this.peek)), 62, L.bench + 89, 24, '#fff', { font: DISPLAY }); } else if (d.p.lay && !d.p.lay.length && d.p.baked && d.cat !== 'sundae') { ell(c, G.cx, G.cy + 44 * G.s, 58 * G.s, 9 * G.s, dark('#fff4ea', 0.12)); ell(c, G.cx, G.cy + 42 * G.s, 58 * G.s, 8 * G.s, '#fff'); } else ell(c, G.cx, G.cy + 46 * G.s, 50 * G.s, 8, 'rgba(255,255,255,.55)'); if (!(this.peek > 0)) this.bench.draw(c, this.squish); if (this.show && !this.over && T0 === 'mirror') { c.setLineDash([4, 6]); line(c, [[G.cx, G.top + 4], [G.cx, G.cy + 44 * G.s]], 'rgba(67,18,31,.45)', 2); c.setLineDash([]); } if (T0 === 'dark' && !this.over) this.night(c, t); } else { rr(c, G.cx - 96, G.cy - 42, 192, 84, 26, '#ffe9ed'); text(c, 'Invent something', G.cx, G.cy - 10, 21, INK, { font: DISPLAY, max: 176 }); text(c, 'Pick what to start with', G.cx, G.cy + 16, 14, '#8a4a5a', { weight: 700, max: 172 }); }
    const B = (id, k, on, label) => { const [x, y] = this.btn[id]; c.globalAlpha = on ? 1 : 0.38; ell(c, x, y + 3, R, R, dark(k, 0.3)); ell(c, x, y, R, R, k); c.globalAlpha = 1; text(c, label, x, y + R * 0.52, 11, '#fff', { weight: 900 }); return [x, y - R * 0.2]; };
    let [x, y] = B('done', '#4faa48', this.ready(), 'Done'); line(c, [[x - 8, y], [x - 2, y + 6], [x + 9, y - 7]], '#fff', 4.4); [x, y] = B('undo', '#4b83c4', this.past.length, 'Undo'); c.beginPath(); c.arc(x + 1, y + 1, 7, -2.6, 1.6); c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.stroke(); poly(c, [[x - 11, y - 6], [x - 1, y - 6], [x - 7, y + 3]], '#fff');
    [x, y] = B('bin', '#8d7680', !!d, 'Clear'); rr(c, x - 7, y - 5, 14, 12, 3, '#fff'); rr(c, x - 9, y - 9, 18, 3, 1.5, '#fff'); if (this.btn.bake) { [x, y] = B('bake', '#ee8a2c', d && CATS[d.cat].bake && !d.p.baked && !isEmpty(d) || (this.hands && d.main), this.heat ? 'Stop' : 'Bake'); rr(c, x - 10, y - 10, 20, 17, 4, '#fff'); rr(c, x - 7, y - 4, 14, 8, 2, '#ee8a2c'); }
    this.bench.drawShelf(c, H); if (sb) { c.fillStyle = '#c97250'; c.fillRect(0, H - sb, W, sb); }
  }
}
