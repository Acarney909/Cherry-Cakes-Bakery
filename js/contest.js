// The baking contest, and the test kitchen: one free workbench with nobody's order on it. Any cake, any height.
import { clamp, lerp, ease, INK, DISPLAY, ell, rr, text, line, poly, dark, light, sprite, star, rnd } from './draw.js';
import { CATS, CAT_IDS, FLAVORS, TOPPINGS, RECIPES, pool } from './recipes.js';
import { GUESTS } from './people.js';
import { S } from './store.js';
import { Bench } from './bench.js';
import { newDish, isEmpty, bakeDone } from './kitchen.js';
import { food, topY } from './art-food.js';
import { person } from './art-people.js';
import { shopBack, counterFront, Drift, RAINBOW } from './scene.js';
import { sfx, setTune } from './audio.js';
import { drawWords } from './play.js';

export const FIRST = 6, EVERY = 4;
// [name, what the judges say, flavours that fit, toppings that fit]
const THEMES = [
  ['Cherry Festival', 'Bright, red and full of fruit', ['cherry', 'rasp', 'straw', 'velvet', 'van'], ['cherry', 'straw', 'rasp', 'heart']],
  ['Chocolate Dreams', 'As dark and rich as you dare', ['choc', 'fudge', 'hazel', 'coffee', 'white', 'caramel'], ['chip', 'csprink', 'cookie', 'nut', 'wchip']],
  ['Garden Party', 'Flowers, please. Lots of them', ['rose', 'lav', 'lemon', 'match', 'pist'], ['flower', 'daisy', 'mint', 'lemon']],
  ['Birthday Bash', 'Loud, colorful and very tall', ['van', 'cotton', 'straw', 'blue', 'bubble'], ['rain', 'star', 'mallow', 'bstar']],
  ['Beach Holiday', 'Sunshine on a plate', ['coco', 'mango', 'lime', 'banana', 'orange', 'passion'], ['coco', 'orange', 'lime', 'kiwi']],
  ['Harvest Fair', 'Warm spice and golden colors', ['pump', 'carrot', 'maple', 'pecan', 'apple', 'caramel', 'cheese'], ['pump', 'pecan', 'cara', 'carrot', 'cinn']],
  ['Winter Ball', 'White, sparkling and elegant', ['white', 'mint', 'ginger', 'van', 'cream', 'cran'], ['cane', 'dust', 'cran', 'wchip', 'gold']],
  ['Midnight Gala', 'Dark berries, stars and gold', ['blue', 'black', 'ube', 'grape', 'choc', 'lav'], ['gold', 'star', 'black', 'blue', 'bstar']],
];
export const tiers = () => Array.from({ length: Math.max(0, Math.floor((S.lvl - FIRST) / EVERY) + 1) }, (_, i) => i);
export function tier(i) {
  const [name, brief, likes, tops] = THEMES[i % THEMES.length], lap = Math.floor(i / THEMES.length), three = [0, 1, 2].map(j => GUESTS.filter(g => !g.kid)[(i * 17 + j * 29 + 5) % 100]);
  return { i, name: name + (lap ? ' ' + 'II III IV V VI VII VIII IX X'.split(' ')[Math.min(8, lap - 1)] : ''), brief, likes, tops, lvl: FIRST + i * EVERY, coins: 200 + i * 175, xp: 60 + i * 30, tall: Math.min(12, 4 + i), rivals: three.map((g, j) => ({ g, skill: clamp(0.57 + i * 0.045 + j * 0.06, 0.5, 0.93) })), secs: 120 };
}

// four scores out of ten, with something to say about each
export function grade(d, T) {
  const p = d.p, L = p.lay || [], n = L.length; if (!n) return { taste: 0, looks: 0, height: 0, theme: 0, total: 0, says: ['There is no cake on this plate!'] };
  const used = [...new Set([...L.map(q => q.k), ...L.map(q => q.f).filter(Boolean), ...d.bs])], fill = n > 1 ? L.slice(0, -1).filter(q => q.f).length / (n - 1) : 0, frost = p.frost || 0, kinds = [...new Set(p.put.map(q => q.k))], put = p.put.length, says = [], ten = v => Math.round(clamp(v, 0, 10) * 10) / 10;
  const taste = ten(2.5 + fill * 3 + Math.min(3, used.length) * 0.9 + (frost > 0.8 ? 1.2 : 0) + (kinds.length ? 0.9 : 0) - Math.max(0, used.length - 7) * 0.7 - Math.max(0, d.bs.length - 1) * 0.6);
  const xs = p.put.map(q => q.x), mid = put ? xs.reduce((a, b) => a + b, 0) / put : 0, wide = put ? Math.max(...xs) - Math.min(...xs) : 0, lean = Math.max(...L.map(q => q.x)) - Math.min(...L.map(q => q.x));
  const looks = ten(1 + frost * 3 + Math.min(3, put * 0.3) + Math.min(3, kinds.length) * 0.6 + (put > 3 && wide > 34 && Math.abs(mid) < 9 ? 1.2 : 0) - Math.max(0, put - 45) * 0.1 - Math.max(0, lean - 12) * 0.06);
  const height = ten(10 * (1 - Math.exp(-n / (2.6 + T.tall * 0.36))));
  const hit = used.filter(k => T.likes.includes(k)).length, off = used.length - hit, ht = kinds.filter(k => T.tops.includes(k)).length, theme = ten(Math.min(3, hit) * 2 + Math.min(2, ht) * 2 - Math.max(0, off - 1) * 0.7 - Math.max(0, kinds.length - ht - 1) * 0.5);
  if (fill < 0.5 && n > 1) says.push('A little dry. Where is the filling?'); else if (taste >= 8.5) says.push('One bite and I forgot my own name.'); if (frost < 0.8) says.push('It came out half dressed. More frosting!'); else if (put < 5) says.push('Lovely, but the top looks empty.'); else if (looks >= 8.5) says.push('Too pretty to cut!');
  if (lean > 26) says.push('Is it supposed to lean like that?'); if (height >= 8) says.push('I need a ladder to see the top!'); else if (height < 5) says.push('I hoped for something taller.'); if (theme < 5) says.push(`Where is the ${T.name.replace(/ [IVX]+$/, '')} in this?`); else if (theme >= 8.5) says.push('Exactly what we asked for.');
  return { taste, looks, height, theme, total: ten((taste + looks + height + theme) / 4), says: says.slice(0, 3) };
}
// a rival's cake: planned at the start, built while the clock runs
function rivalCake(T, r, j) {
  const pick = (L, m) => L[Math.floor(Math.random() * L.length)] || m, n = Math.max(3, Math.round(T.tall * (0.65 + r.skill * 0.75) + Math.random() * 2 - 1)), a = pick(T.likes), a2 = pick(T.likes), f = pick(T.likes), b = pick(T.likes), sc = () => clamp(r.skill * 10 + (Math.random() * 1.9 - 1.1), 2, 9.7), one = v => Math.round(v * 10) / 10;
  const s = { taste: one(sc()), looks: one(sc()), height: one(clamp(10 * (1 - Math.exp(-n / (2.6 + T.tall * 0.36))), 0, 10)), theme: one(sc()) }; s.total = one((s.taste + s.looks + s.height + s.theme) / 4);
  const put = Array.from({ length: 7 + j * 2 }, (_, i) => ({ k: T.tops[i % 2], x: -34 + (i * 68) / (6 + j * 2), y: topY('layer', n) + (i % 2 ? 1 : -4) }));
  return { r: { cat: 'layer', a, b }, n, lay: Array.from({ length: n }, (_, i) => ({ k: i % 2 ? a2 : a, x: (rnd(i * 7 + j) - 0.5) * 12 * (1 - r.skill), f })), put, s, slow: 0.8 + Math.random() * 0.18 };
}
export function rivalNow(q, f) { const v = clamp(f / q.slow), k = Math.min(q.n, Math.floor(1 + (v / 0.62) * q.n)); return { baked: 1, lay: q.lay.slice(0, k), frost: clamp((v - 0.64) / 0.18), put: v > 0.82 ? q.put.slice(0, Math.ceil(clamp((v - 0.82) / 0.16) * q.put.length)) : [] }; }

const W = 390, SHELF = 98;
export class Contest {
  constructor(view, { mode = 'contest', tier: i = 0, look = '', onPause, onDone, onTip } = {}) {
    Object.assign(this, { view, mode, look, onPause, onDone, onTip, t: 0, fx: [], words: [], squish: 0, paused: false, frozen: 0, past: [], best: 0, over: false, combo: 0 }); this.show = mode === 'contest';
    if (this.show) { this.T = tier(i); this.dur = this.T.secs; this.cakes = this.T.rivals.map((r, j) => rivalCake(this.T, r, j)); this.dish = this.plate(); }
    const all = k => [...new Set(['layer', 'cupcake', 'macaron'].flatMap(c => pool(c, k)))], tops = Object.keys(TOPPINGS), order = (L, F) => L.sort((x, y) => F[x][0].localeCompare(F[y][0])), cats = CAT_IDS.filter(c => CATS[c].lvl <= S.lvl), full = { a: order(all('a'), FLAVORS), b: order(all('b'), FLAVORS), t: order(tops, TOPPINGS) };
    if (this.show) { const T = this.T, first = (L, fit) => L.sort((x, y) => fit.includes(y) - fit.includes(x)); first(full.a, T.likes); first(full.b, T.likes); first(full.t, T.tops); }
    this.bench = new Bench({ dish: () => this.dish, shelf: c => (c === 'layer' ? full : { a: order(pool(c, 'a'), FLAVORS), b: order(pool(c, 'b'), FLAVORS), t: full.t }), free: true, fits: (k, tab) => this.show && (tab === 't' ? this.T.tops : this.T.likes).includes(k), tol: () => 1.3, bases: cats.flatMap(c => (c === 'drink' ? ['drink:glass', 'drink:mug'] : [c])), look: (c, sh) => RECIPES.find(r => r.cat === c && (!sh || r.shape === sh)), start: k => { const [c, sh] = k.split(':'); sfx('pick'); this.dish = c === 'layer' ? this.plate() : newDish(c, sh || ''); }, sfx, burst: (...q) => this.burst(...q), squish: (v = 1) => { this.squish = v; }, word: (...q) => this.word(...q), score: q => { if (q >= 0.95) { sfx('perfect', Math.min(9, this.combo++)); this.word('Perfect!', this.G.cx, this.G.top + 14, '#e0405b', 26); } else if (q < 0.5) this.combo = 0; }, grew: n => { this.best = Math.max(this.best, n); if (n % 5 === 0) { this.word(n + ' high!', this.G.cx, this.G.cy, '#f39a2b', 38); this.burst(this.G.cx, this.G.cy, RAINBOW, 34, 240); sfx('star', 1); } } });
    this.drift = new Drift(this.show ? 'confetti' : look, 12); this.layout(); setTune(this.show ? 'contest' : 'home');
  }
  // sponges come ready baked: the fun is in the building
  plate() { const d = newDish('layer'); d.p.baked = 1; d.p.lay = []; return d; }
  get busy() { return this.bench.busy; }
  get left() { return Math.max(0, this.dur - this.t); }
  layout() {
    const { H, st, sb, scale } = this.view, bh = clamp((H - st - sb) * (this.show ? 0.57 : 0.64), 370, 540), L = (this.L = {}); L.bench = H - sb - bh; L.rail = L.bench; L.top = st + 50; L.shelf = H - sb - SHELF; L.floor = L.bench - 6;
    const top = L.bench + (this.show ? 58 : 20), low = L.shelf - 46, room = low - top; this.G = { cx: 178, cy: top + room * 0.52, s: clamp(room / 112, 0.95, 2.1), top }; this.bench.layout(this.G, { y: L.shelf, h: SHELF });
    const gap = Math.min(58, room / 4 + 3), y0 = top + 26; this.R = Math.min(25, gap / 2 - 2); this.btn = { done: [355, y0], undo: [355, y0 + gap], bin: [355, y0 + gap * 2] }; if (!this.show) this.btn.bake = [355, y0 + gap * 3]; this.back = this.show ? this.tent(scale) : shopBack(W, L.top, L.floor, scale, this.look);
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
  boothX(j) { return 65 + j * 130; }

  freeze() { this.frozen++; this.bench.up(); } thaw() { this.frozen = Math.max(0, this.frozen - 1); }
  tip(id, x, y, w, h) { if (!this.onTip || S.seen['t_' + id]) return false; this.freeze(); const k = this.view.k; this.onTip(id, { x: x * k, y: y * k, w: w * k, h: h * k }, () => this.thaw()); return true; }
  word(s, x, y, k, size = 26) { this.words.push({ s, x, y, k, size, t: 0 }); if (this.words.length > 14) this.words.shift(); }
  burst(x, y, k, n = 8, v = 110) { if (S.set.calm) n = Math.ceil(n / 3); if (this.fx.length < 260) for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = v * (0.4 + Math.random() * 0.8); this.fx.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 50, k: Array.isArray(k) ? k[i % k.length] : k, r: 2 + Math.random() * 3.4, t: 0, l: 0.45 + Math.random() * 0.4 }); } }
  nope(s) { sfx('wrong'); this.word(s, this.G.cx, this.G.cy - 44, '#7a6470', 20); }

  down(x, y) {
    if (this.paused || this.frozen || this.over || this.baking) return; const near = q => q && Math.hypot(x - q[0], y - q[1]) <= this.R + 3; if (y < this.L.top && x > W - 58) return this.onPause(); if (y < this.L.bench) return;
    if (y < this.L.shelf - 34) { if (near(this.btn.done)) return this.finish(true); if (near(this.btn.undo)) return this.undo(); if (near(this.btn.bin)) return this.clear(); if (near(this.btn.bake)) return this.bake(); if (this.dish) { this.past.push(structuredClone(this.dish)); if (this.past.length > 40) this.past.shift(); } }
    this.bench.down(x, y);
  }
  move(x, y) { if (!this.paused && !this.frozen) this.bench.move(x, y); }
  up() { this.bench.up(); }
  undo() { this.bench.up(); const now = JSON.stringify(this.dish); let d; while ((d = this.past.pop()) && JSON.stringify(d) === now); if (!d) return this.nope('Nothing to undo'); const tab = this.bench.tab, key = this.bench.key, stage = !!d.p.baked === !!this.dish?.p.baked; this.dish = d; if (stage && d) { this.bench.seenDish = d; this.bench.tab = tab; this.bench.key = key; this.bench.later = null; this.bench.begin(); } sfx('swish'); }
  clear() { if (!this.dish || (isEmpty(this.dish) && !this.show) || (this.dish.p.lay && this.dish.p.baked && !this.dish.p.lay.length)) { if (!this.show && this.dish) this.dish = null; return; } this.past.push(structuredClone(this.dish)); sfx('splat'); this.burst(this.G.cx, this.G.cy, '#e8cdb0', 24, 190); this.dish = this.show ? this.plate() : null; }
  bake() {
    const d = this.dish; if (!d || !CATS[d.cat].bake || d.p.baked) return this.nope(d ? 'No oven needed' : 'Pick something first'); if (isEmpty(d) || (d.cat !== 'donut' && !d.main)) return this.nope('Nothing to bake yet'); if (d.cat === 'donut' && !d.p.stamped) return this.nope('Cut it out first'); if (d.cat === 'pastry' && !(d.p.cuts >= 2)) return this.nope('Fold it first');
    this.bench.up(); this.baking = 1.1; sfx(CATS[d.cat].fry ? 'sizzle' : 'oven');
  }
  ready() { const d = this.dish; return d && (d.p.lay ? d.p.lay.length > 0 : !isEmpty(d)) && (!CATS[d.cat].bake || d.p.baked) && (d.cat === 'donut' || d.main || d.p.lay?.length); }
  finish(early) { if (this.over) return; if (early && !this.ready()) return this.nope(this.dish && CATS[this.dish.cat].bake && !this.dish.p.baked ? 'Bake it first' : 'Make something first'); this.bench.up(); if (!this.show) return this.onDone(this); this.over = true; if (early) this.t = Math.max(this.t, this.dur * 0.99); sfx('cheer'); this.banner = { s: early ? 'Finished!' : 'Hands up!', t: 0 }; this.burst(195, this.L.floor - 60, RAINBOW, 60, 300); setTimeout(() => this.onDone(this), 1700); }
  // everyone's marks, best first
  results() { const me = { you: true, name: S.personal?.her || 'You', ...grade(this.dish, this.T), dish: this.dish }; return [me, ...this.cakes.map((q, j) => ({ g: this.T.rivals[j].g, name: this.T.rivals[j].g.name, ...q.s, dish: { r: q.r, p: { baked: 1, lay: q.lay, frost: 1, put: q.put } } }))].sort((a, b) => b.total - a.total || (b.you ? 1 : 0)); }

  frame(c, dt) {
    if (this.paused || this.frozen) dt = 0; const L = this.L, { H, sb } = this.view, was = this.left; this.t += dt; const t = this.t; this.squish = Math.max(0, this.squish - dt * 6);
    if (dt && this.show && !this.over) { if (this.tip('brief', 6, L.bench + 5, 378, 52)) dt = 0; else if (this.tip('stack', 4, L.shelf - 30, 382, SHELF + 24)) dt = 0; else if (this.t >= this.dur) this.finish(false); else if (was > 10 && this.left <= 10) { this.banner = { s: 'Ten seconds!', t: 0 }; sfx('warn'); } }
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
      const p = rivalNow(q, f), up = Math.min(1.35, 0.5 + p.lay.length * 0.05); food(c, q.r, p, x + 30, y - bh - 4 - 44 * 0.6 * up, 0.6 * up); if (!this.over && Math.sin(t * 5 + j * 2) > 0.6) ell(c, x + 30 + Math.sin(t * 9) * 12, y - bh - 34, 2.6, 2.6, '#fff');
    });
  }
  kitchen(c, t) { const L = this.L; person(c, { id: 'me2', ...this.meLook }, 195, L.floor - 10, clamp((L.floor - L.top) * 0.86, 70, 150), this.dish && this.ready() ? 2 : 1, t, 1); counterFront(c, L.floor - 18, W, 24); }
  hud(c) {
    const y = this.L.top - 26, s = Math.ceil(this.left || 0); rr(c, 10, y - 17, 262, 34, 17, '#fff'); if (this.show) { text(c, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 46, y + 1, 19, s <= 10 ? '#c22240' : INK, { font: DISPLAY }); rr(c, 80, y - 4, 180, 9, 4.5, '#f6dfe4'); rr(c, 80, y - 4, Math.max(9, 180 * this.left / this.dur), 9, 4.5, s <= 10 ? '#e0405b' : '#f39a2b'); } else text(c, 'Test kitchen', 141, y + 1, 19, INK, { font: DISPLAY });
    const n = this.dish?.p.lay?.length || 0; if (n) { rr(c, 280, y - 17, 54, 34, 17, '#ffd23e'); text(c, '×' + n, 307, y + 1, 19, '#6b3a00', { font: DISPLAY, max: 46 }); } rr(c, W - 48, y - 18, 38, 36, 14, '#fff'); rr(c, W - 36, y - 8, 5, 16, 2, INK); rr(c, W - 27, y - 8, 5, 16, 2, INK);
  }
  table(c, t, H, sb) {
    const L = this.L, G = this.G, d = this.dish, R = this.R, S1 = this.show ? ['#fff0c4', '#ffe7a3'] : ['#ffc9d3', '#ffd9e0']; c.fillStyle = S1[0]; c.fillRect(0, L.bench - 1, W, H); c.fillStyle = S1[1]; for (let x = 0; x < W; x += 60) c.fillRect(x, L.bench, 30, H); c.fillStyle = '#fff'; c.fillRect(0, L.bench - 1, W, 5);
    if (this.show) { rr(c, 6, L.bench + 7, 378, 48, 12, '#fffdf8'); text(c, this.T.brief, 16, L.bench + 20, 16.5, INK, { font: DISPLAY, align: 'left', max: 270 }); star(c, 303, L.bench + 19, 8, '#ffd23e'); text(c, 'fits the theme', 314, L.bench + 20, 11.5, '#8a4a5a', { align: 'left', max: 66 }); const fit = [...this.T.likes.slice(0, 3).map(k => FLAVORS[k]), ...this.T.tops.slice(0, 2).map(k => TOPPINGS[k])]; c.font = '800 13px Nunito, sans-serif'; const w = fit.reduce((n, q) => n + c.measureText(q[0]).width + 21, 0), k = Math.min(1, 360 / w); let x = 16; for (const q of fit) { ell(c, x + 5 * k, L.bench + 41, 5 * k, 5 * k, q[1]); c.strokeStyle = 'rgba(67,18,31,.35)'; c.lineWidth = 1; c.stroke(); text(c, q[0], x + 13 * k, L.bench + 41.5, 13 * k, '#5b2a38', { align: 'left' }); c.font = `800 ${13 * k}px Nunito, sans-serif`; x += c.measureText(q[0]).width + 21 * k; } }
    if (d) { if (d.p.lay && !d.p.lay.length && d.p.baked) { ell(c, G.cx, G.cy + 44 * G.s, 58 * G.s, 9 * G.s, dark('#fff4ea', 0.12)); ell(c, G.cx, G.cy + 42 * G.s, 58 * G.s, 8 * G.s, '#fff'); } else ell(c, G.cx, G.cy + 46 * G.s, 50 * G.s, 8, 'rgba(255,255,255,.55)'); this.bench.draw(c, this.squish); } else { rr(c, G.cx - 96, G.cy - 42, 192, 84, 26, '#ffe9ed'); text(c, 'Invent something', G.cx, G.cy - 10, 21, INK, { font: DISPLAY, max: 176 }); text(c, 'Pick what to start with', G.cx, G.cy + 16, 14, '#8a4a5a', { weight: 700, max: 172 }); }
    const B = (id, k, on, label) => { const [x, y] = this.btn[id]; c.globalAlpha = on ? 1 : 0.38; ell(c, x, y + 3, R, R, dark(k, 0.3)); ell(c, x, y, R, R, k); c.globalAlpha = 1; text(c, label, x, y + R * 0.52, 11, '#fff', { weight: 900 }); return [x, y - R * 0.2]; };
    let [x, y] = B('done', '#4faa48', this.ready(), 'Done'); line(c, [[x - 8, y], [x - 2, y + 6], [x + 9, y - 7]], '#fff', 4.4); [x, y] = B('undo', '#4b83c4', this.past.length, 'Undo'); c.beginPath(); c.arc(x + 1, y + 1, 7, -2.6, 1.6); c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.stroke(); poly(c, [[x - 11, y - 6], [x - 1, y - 6], [x - 7, y + 3]], '#fff');
    [x, y] = B('bin', '#8d7680', !!d, 'Clear'); rr(c, x - 7, y - 5, 14, 12, 3, '#fff'); rr(c, x - 9, y - 9, 18, 3, 1.5, '#fff'); if (this.btn.bake) { [x, y] = B('bake', '#ee8a2c', d && CATS[d.cat].bake && !d.p.baked && !isEmpty(d), 'Bake'); rr(c, x - 10, y - 10, 20, 17, 4, '#fff'); rr(c, x - 7, y - 4, 14, 8, 2, '#ee8a2c'); }
    this.bench.drawShelf(c, H); if (sb) { c.fillStyle = '#c97250'; c.fillRect(0, H - sb, W, sb); }
  }
}
