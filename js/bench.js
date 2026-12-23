// The workbench: shelves of jars, and every gesture. It does whatever the finger says to the dish in front of it and never asks
// whether that is what somebody ordered. Used by the shop, the baking contest and the test kitchen.
// env: { dish(), shelf() → { a, b, t }, free, tol(), hint(), sfx, burst, squish, word, score(q) }
import { TAU, clamp, lerp, INK, DISPLAY, ell, rr, text, line, light, mix, dark, poly, star } from './draw.js';
import { CATS, FLAVORS, TOPPINGS } from './recipes.js';
import { frost } from './art-towns.js';
import { food, jar, topping, SPOTS, DONE, LAYER, topY, zoomOf, cookieSize } from './art-food.js';
import { tally, most } from './store.js';
import { shelves, addPart, ice, iceColor, pourScore } from './kitchen.js';

const HELP = {
  pour: 'Hold to pour, let go near the line', scoop: 'Tap to add a scoop of it', swirl: 'Swirl round and round', place: 'Tap or drag anywhere to decorate', stamp: 'Hold and slide to line it up, let go to cut', dunk: 'Hold to dunk, let go near the line',
  swipe: 'Swipe across it', drop: 'Tap to drop it. Keep it straight!', drizzle: 'Drag side to side', spread: 'Rub side to side', knead: 'Knead it, any direction', roll: 'Roll up and down', fill: 'Tap to put it in', crust: 'Tap the dish to press it in',
};
const CIRCLES = ['swirl'], RUBS = ['spread', 'knead', 'roll', 'drizzle'], RUB_LEN = { roll: 460, knead: 700, spread: 520, drizzle: 430 };
const cap = s => s[0].toUpperCase() + s.slice(1), sponge = { cat: 'layer' };

export class Bench {
  constructor(env) { Object.assign(this, { env, t: 0, tab: '', key: '', scroll: 0, glide: 0, hold: false, idle: 0, prog: 0, trail: [], sway0: Math.random() * 3, lost: [], seenDish: null }); }
  // G: { cx, cy, s } the dish. shelf: { y, h } the jars, with a row of tabs above them.
  layout(G, shelf) { this.G = G; this.shelf = shelf; }
  get dish() { return this.env.dish(); }
  tabs() { const d = this.dish; if (!d) return []; const T = shelves(d, this.env.shelf(d.cat), this.env.free); return this.env.tabs ? this.env.tabs(d, T) : T; }
  get cur() { return this.tabs().find(q => q.id === this.tab); }
  get busy() { return this.hold && !!this.key && this.where === 'dish'; }
  sync() {
    const d = this.dish, T = this.tabs(); if (d !== this.seenDish || (d && !T.some(q => q.id === this.tab))) { if (d !== this.seenDish) this.keys = {}; this.seenDish = d; this.up(true); this.open(d ? this.next(T) : ''); }
  }
  // which shelf to open first when a dish arrives
  next(T) { const d = this.dish, p = d.p, f = this.env.first?.(d); if (f && T.some(q => q.id === f)) return f; if (d.cat === 'layer' && p.baked) return 'lay'; if (d.cat === 'macaron' && p.baked) return 'b'; if (d.cat === 'bread' && d.main && !p.baked) return p.rolled >= 1 ? 'shape' : 'knead'; if (d.cat === 'pie' && !p.baked && d.fill > 0.5) return 'lat'; if (d.cat === 'pastry' && p.rolled >= 1 && !p.baked) return p.filled ? 'shape' : 'a'; if (T.some(q => q.id === 'b') && p.frost >= 0.9) return 't'; if ((d.cat === 'drink' && d.fill > 0.5)) return 'b'; if (p.baked && T.some(q => q.id === 'b')) return 'b'; return T[0]?.id || ''; }
  open(id) { this.tab = id; const T = this.cur; this.key = T?.kind === 'stamp' && this.dish?.p.stamped ? '' : T?.solo ? T.list[0] : (this.env.free && this.keys?.[id]) || ''; if (T && !T.list.includes(this.key)) this.key = ''; this.scroll = this.glide = 0; this.begin(); }
  begin() { this.prog = 0; this.hold = false; this.trail = []; this.idle = 0; this.lifts = 0; const d = this.dish; if (d && this.key && this.cur?.id === 'b') { if (d.bs.includes(this.key) && d.top === this.key) this.prog = d.iced || 0; } if (this.key === 'roll' || this.key === 'knead') this.prog = d.p.rolled || 0; }
  get list() { const d = this.dish; return d ? this.cur?.list || [] : this.env.bases || []; }
  cell() { return 74; }
  maxScroll() { return Math.max(0, this.list.length * this.cell() + 16 - 390); }
  itemX(i) { const n = this.list.length, w = this.cell(), pad = Math.max(8, (390 - n * w) / 2); return pad + i * w + w / 2 - this.scroll; }
  phase() { const n = this.dish?.p.lay?.length || 0; return this.t * (this.cur?.kind === 'stamp' ? 3.1 : 2.3 + Math.min(1.2, n * 0.05)) + this.sway0; }
  sway() { return Math.sin(this.phase()) + (this.env.swell?.() || 0); }
  // where a layer let go now comes to rest. On ice it slides on the way it was going
  lands() { return this.sway() + (this.env.slide?.() || 0) * Math.cos(this.phase()); }

  // ---- fingers
  down(x, y) {
    this.idle = 0; this.sx = this.lx = x; this.sy = this.ly = y; const S = this.shelf;
    if (y >= S.y - 32) { this.where = y < S.y ? 'tabs' : 'shelf'; this.hold = true; this.s0 = this.scroll; this.moved = false; if (this.where === 'tabs') { const T = this.tabs(), i = this.tabAt(x); if (T[i]) { this.env.sfx('tap'); this.later = null; this.open(T[i].id); } this.hold = false; } return true; }
    const d = this.dish, T = this.cur; if (!d) return false; this.where = 'dish';
    if (!T || !this.key) { this.env.word(T ? 'Pick one first' : 'All done here', 195, S.y - 46, '#7a6470', 18); return true; }
    this.hold = true; this.swiped = false; const p = d.p, k = T.kind;
    if (k === 'crust') { d.r.crust = this.key; this.plop(this.G.cx, this.G.cy); this.later = [0.35, 'a', d]; return true; }
    if (k === 'scoop') { if ((p.scoops || 0) >= (d.cat === 'macaron' ? 3 : 6)) { this.env.word('The tray is full', 195, S.y - 46, '#7a6470', 18); return true; } p.scoops = (p.scoops || 0) + 1; addPart(d, this.key, 1); this.plop(...this.at(SPOTS[d.cat === 'macaron' ? 'pipe' : 'scoop'][p.scoops - 1])); }
    else if (k === 'fill') this.fillIn(d);
    else if (k === 'drop') this.drop(d);
    else if (k === 'place') this.put(x, y);
    return true;
  }
  tabAt(x) { const T = this.tabs(), w = Math.min(112, 374 / Math.max(1, T.length)), x0 = 195 - T.length * w / 2; return Math.floor((x - x0) / w); }
  at([x, y]) { return [this.G.cx + x * this.G.s, this.G.cy + y * this.G.s]; }
  color() { return (FLAVORS[this.key] || TOPPINGS[this.key] || FLAVORS[this.dish.main] || [0, '#f9e6c1'])[1]; }
  plop(x, y) { this.env.sfx('plop'); this.env.squish(); this.env.burst(x, y, this.color(), 6); }
  fillIn(d) {
    const p = d.p, g = this.G;
    if (d.cat === 'pastry') { if (!(p.rolled >= 1)) return this.env.word('Roll it flat first', g.cx, g.cy - 50, '#7a6470', 19); p.cuts = 0; addPart(d, this.key, p.filled ? 0.7 : 1); p.filled = 1; }
    else if (d.cat === 'bread') { addPart(d, this.key, 1); }
    else if (d.cat === 'macaron' || d.cat === 'layer') { const gap = this.env.gaps?.() && p.lay?.length > 1, top = (gap && p.lay.slice(0, -1).find(q => q.f !== this.key)) || p.lay?.at(-1); if (gap) this.gap = 1; if (!top) return this.env.word('Add a layer first', g.cx, g.cy - 30, '#7a6470', 19); top.f = this.key; if (d.cat === 'macaron') d.bs = [...new Set(p.lay.map(q => q.f).filter(Boolean))]; }
    this.plop(g.cx, g.cy); const nx = { pastry: 'shape', bread: 'knead', macaron: 'shell', layer: 'lay' }[d.cat], stay = this.gap; this.gap = 0; if (nx && !stay) this.later = [0.3, nx, d];
  }
  // the donut cutter hangs under the finger, and it is never quite still. Where it comes down is where the donut is cut
  ring() { const g = this.G, a = this.sway(), b = Math.cos(this.phase() * 1.37); return this.hold && this.where === 'dish' ? [this.lx + a * 8 * g.s, this.ly + b * 4 * g.s] : [g.cx + a * 30 * g.s, g.cy + b * 8 * g.s]; }
  cut(d) {
    const g = this.G, p = d.p, [x, y] = this.ring(), u = (x - g.cx) / g.s, v = (y - g.cy) / g.s, o = Math.hypot(u, v); if (p.stamped) return; if (o > 38) { this.env.sfx('wrong'); return this.env.word('Missed the dough!', g.cx, g.cy - 44, '#7a6470', 20); }
    const q = o < 5.5 * this.env.tol() ? 1 : o < 12 ? 0.8 : o < 21 ? 0.55 : 0.3; if (q < 1) p.hole = [Math.round(u * 10) / 10, Math.round(v * 10) / 10]; p.stamped = 1; d.main = 'dough'; d.skill.push(q); this.env.sfx('thud'); this.env.squish(); this.env.burst(x, y, '#f9e6c1', 10); this.env.score(q); this.key = '';
  }
  // layers, scoops and shells. As high as she dares: an unsteady tower falls.
  drop(d) {
    const p = d.p, g = this.G, L = (p.lay ||= []), from = this.sway(), o = this.lands(), a = Math.abs(o), tol = this.env.tol(), k = this.key === 'shell' ? d.r.a : this.key, under = L.at(-1); if (this.cool > 0) return; this.cool = 0.28;
    if (d.cat === 'layer') {
      const x = o * 46, dx = under ? x - under.x : x, snap = 4.8 * tol, [step, tip] = this.env.loose?.() ? [36, 30] : [29, 24]; if (under && Math.abs(dx) > step) { this.fall(d, [{ k, x }], L.length); return; }
      L.push({ k, x: Math.abs(dx) < snap ? under?.x || 0 : x }); if (o !== from) { L.at(-1).o = from * 46 - L.at(-1).x; this.cool = 0.5; } const q = Math.abs(dx) < snap ? 1 : Math.abs(dx) < 11 ? 0.8 : Math.abs(dx) < 19 ? 0.55 : 0.3; if (under) { d.skill.push(q); this.env.score(q); }
      // does everything above each layer still balance on it?
      for (let i = 0; i < L.length - 1; i++) { const up = L.slice(i + 1), m = up.reduce((s, v) => s + v.x, 0) / up.length; if (Math.abs(m - L[i].x) > tip) { this.fall(d, L.splice(i + 1), i + 1); return; } }
    } else { if (L.length > 4 && a > 0.82) { this.fall(d, [{ k, x: o * 40 }], L.length); return; } const q = a < 0.24 * tol ? 1 : a < 0.5 ? 0.8 : a < 0.78 ? 0.55 : 0.3; L.push({ k, x: q === 1 ? 0 : o * 8 }); d.skill.push(q); this.env.score(q); }
    if (p.frost && d.cat === 'layer') { p.frost = Math.min(p.frost, (L.length - 1) / L.length); d.iced = Math.min(d.iced || 0, 0.4); } this.sway0 += 1.7; if (this.env.free && d.cat === 'macaron' && this.keys?.b) this.later = [0.3, 'b', d]; this.env.sfx('thud'); this.env.squish(); this.env.burst(g.cx, g.cy - 10, '#fff', 6); most('high', L.length); this.env.grew?.(L.length);
  }
  fall(d, bits, i) { for (const [j, b] of bits.slice(0, 14).entries()) this.lost.push({ k: b.k, x: b.x, y: 38 - (i + j + 1) * LAYER, v: 0, r: 0, d: b.x > 0 || (b.x === 0 && j % 2) ? 1 : -1, t: 0, cat: d.cat }); const top = topY(d.cat, d.p.lay.length); d.p.put = d.p.put.filter(q => q.y > top - 8); this.sway0 += 1.3; this.env.sfx('splat'); if (bits.length > 1) tally('timber'); this.env.word(bits.length > 1 ? 'Timber!' : 'Splat!', this.G.cx, this.G.cy - 40, '#a32442', 28); this.env.score(0.2); this.env.fell?.(bits.length); }
  // screen to cake: undo the shrink that keeps a tall tower in view
  local(d, x, y) { const g = this.G, { z, dy } = zoomOf(d.cat, d.p), ck = d.cat === 'cookie' && d.p.baked ? cookieSize(d.p.scoops || 4) : 1, u = (x - g.cx) / g.s, v = (y - g.cy) / g.s; if (ck !== 1) { const a = -(this.env.spin?.() || 0), C = Math.cos(a), Z = Math.sin(a); return [(u * C - v * Z) / ck, (u * Z + v * C) / ck]; } return z < 1 ? [u / z, (v - 44 - dy) / z + 44] : [u, v]; }
  put(x, y) {
    const d = this.dish, at = this.local(d, x, y), [u, v] = this.env.aim ? this.env.aim(...at) : at, top = topY(d.cat, d.p.lay?.length || 0) - 12; this.sx = x; this.sy = y; if (d.p.put.length >= 60) return;
    const xs = d.cat === 'layer' && d.p.lay?.length ? d.p.lay.map(q => q.x) : [0]; const [ox, oy] = d.p.hole || [0, 0]; if ((d.p.hole && ((u + ox * 0.9) / 49) ** 2 + ((v - 2 + oy * 0.9) / 47) ** 2 > 1) || u < Math.min(...xs) - 56 || u > Math.max(...xs) + 56 || v < top - 6 || v > 48) { this.env.sfx('tap'); this.env.burst(x, y, this.color(), 4, 60); return; }
    d.p.put.push({ k: this.key, x: u, y: clamp(v, top, 40) }); this.env.sfx('plop'); this.env.squish(0.5); this.env.burst(x, y, this.color(), 4, 70);
  }
  move(x, y) {
    if (!this.hold) return; const dx = x - this.lx, dy = y - this.ly, d = this.dish, T = this.cur, g = this.G;
    if (this.where === 'shelf') { if (Math.abs(x - this.sx) > 8) this.moved = true; if (this.moved) { this.scroll = clamp(this.s0 - (x - this.sx), 0, this.maxScroll()); this.glide = -dx * 14; } this.lx = x; this.ly = y; return; }
    if (this.where !== 'dish' || !d || !T || !this.key) return; const k = T.kind;
    if (CIRCLES.includes(k)) { const a = Math.atan2(y - g.cy, x - g.cx), b = Math.atan2(this.ly - g.cy, this.lx - g.cx); let da = a - b; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU; if (Math.hypot(x - g.cx, y - g.cy) > 10) this.go(Math.min(0.12, Math.abs(da) / TAU / 1.8), x, y); }
    else if (RUBS.includes(k)) this.go(Math.min(0.12, (k === 'roll' ? Math.abs(dy) : k === 'knead' ? Math.hypot(dx, dy) : Math.abs(dx)) / RUB_LEN[k]), x, y);
    else if (k === 'swipe' && !this.swiped && Math.hypot(x - this.sx, y - this.sy) > 52) { this.swiped = true; const max = this.key === 'lat' ? 4 : 3; if ((d.p.cuts || 0) < max) { d.p.cuts = (d.p.cuts || 0) + 1; this.env.sfx('swish'); this.env.squish(0.6); this.env.burst(x, y, '#f9e6c1', 6); } }
    else if (k === 'place' && Math.hypot(x - this.sx, y - this.sy) > 30) this.put(x, y);
    this.lx = x; this.ly = y;
  }
  go(v, x, y) {
    const d = this.dish, p = d.p, k = this.cur.kind; this.trail.push([x, y]); if (this.trail.length > 9) this.trail.shift(); if (this.prog >= 1 || v <= 0) return;
    if (d.cat === 'bread' && !d.main) return this.nag('Add some dough first'); if (d.cat === 'sundae' && !p.lay.length) return this.nag('Scoop some ice cream first'); if (d.cat === 'layer' && !p.lay?.length) return this.nag('Stack a layer first');
    if (this.t - (this.ls || 0) > 0.09) { this.ls = this.t; this.env.sfx('rub', this.prog); } this.prog = clamp(this.prog + v);
    if (k === 'roll' || k === 'knead') { p.rolled = this.prog >= 1 ? 1 : Math.min(0.999, this.prog); }
    else { ice(d, this.key); d.iced = this.prog; iceColor(d, this.prog); p.frost = Math.max(d.bs.length > 1 ? p.frost || 0 : 0, this.prog); }
    if (this.prog >= 1) { this.env.squish(); const q = this.lifts > 1 ? 0.8 : 1; if (k !== 'spread' || !d.done1.b) { d.skill.push(q); this.env.score(q); } if (this.cur.id === 'b') d.done1.b = 1; const nx = { roll: 'a', knead: 'shape' }[k] || 't'; this.hold = false; this.trail = []; this.later = [0.25, nx, d]; }
  }
  nag(s) { if (this.t - (this.nagT || -9) > 1.2) { this.nagT = this.t; this.env.word(s, this.G.cx, this.G.cy - 40, '#7a6470', 19); } }
  // off = the finger was taken away by something else, such as a phone call or a pause, so nothing gets cut
  up(off) {
    if (!this.hold) return; if (this.where === 'dish' && this.cur?.kind === 'stamp' && this.dish && this.key && !off) this.cut(this.dish); this.hold = false; this.trail = [];
    if (this.where === 'shelf') { if (!this.moved) { const m = this.maxScroll(), dir = this.sx > 364 && this.scroll < m - 4 ? 1 : this.sx < 26 && this.scroll > 4 ? -1 : 0; if (dir) { this.glide = dir * 900; this.env.sfx('tap'); return; } const i = this.list.findIndex((_, j) => Math.abs(this.itemX(j) - this.sx) < this.cell() / 2); if (i >= 0) this.choose(this.list[i]); } return; }
    const d = this.dish, k = this.cur?.kind; if (!d) return;
    if ((k === 'pour' || k === 'dunk') && this.poured > 0.05) { const f = k === 'pour' ? d.fill : d.dunk, key = k; if (!d.done1[key] && f > 0.3) { d.done1[key] = 1; const q = this.env.brim?.() && k === 'pour' ? pourScore(f, 0.5, this.env.brim()) : pourScore(f, this.env.tol()); if (k === 'dunk') d.skill.push(q); this.env.score(q); if (k === 'dunk' && f > 0.6) this.later = [0.25, 't', d]; } if (k === 'pour' && f > 0.7 && ['pie', 'drink'].includes(d.cat)) this.later = [0.3, d.cat === 'drink' ? 'b' : this.env.tabs ? 't' : 'lat', d]; }
    this.poured = 0; if (RUBS.includes(k) || CIRCLES.includes(k)) this.lifts++;
  }
  choose(k) {
    if (this.dish && this.cur && this.env.locked?.(k)) return;
    const d = this.dish; if (!d) return this.env.start(k); const T = this.cur; if (!T || (T.kind === 'stamp' && d.p.stamped)) return; this.env.sfx('pick');
    if (T.kind === 'shape') {
      if (!(d.p.rolled >= 1)) return this.env.word(d.cat === 'bread' ? 'Knead it first' : 'Roll it flat first', this.G.cx, this.G.cy - 50, '#7a6470', 19);
      d.r.shape = k; if (d.cat === 'pastry') d.p.cuts = 2; else this.later = [0.2, 'score', d]; this.key = k; this.env.sfx('swish'); this.env.squish(); return;
    }
    if (T.kind === 'fill') this.later = null; this.key = k; (this.keys ||= {})[this.tab] = k; this.begin();
  }
  update(dt) {
    this.t += dt; this.idle += dt; this.cool = Math.max(0, (this.cool || 0) - dt); for (const q of this.dish?.p.lay || []) if (q.o) { q.o *= Math.max(0, 1 - dt * 7); if (Math.abs(q.o) < 0.4) delete q.o; } this.sync(); const d = this.dish, T = this.cur;
    if (this.later && (this.later[0] -= dt) <= 0) { const [, id, who] = this.later; this.later = null; if (d === who && !this.hold && this.tabs().some(q => q.id === id)) this.open(id); }
    if (!this.hold && Math.abs(this.glide) > 4) { this.scroll = clamp(this.scroll + this.glide * dt, 0, this.maxScroll()); this.glide *= 0.92; }
    if (this.hold && this.where === 'dish' && d && this.key && (T?.kind === 'pour' || T?.kind === 'dunk')) {
      if (T.kind === 'pour') { const was = d.fill || 0; if (was < 1.14) { d.fill = was + dt * 0.82; d.p.fill = clamp(d.fill); addPart(d, this.key, dt * 0.82); this.poured = (this.poured || 0) + dt; if (d.fill > 1.04 && was <= 1.04) { this.env.burst(this.G.cx, this.G.cy, this.color(), 16); this.env.word('Overflowing!', this.G.cx, this.G.cy - 46, '#a32442', 22); } } }
      else if ((d.dunk || 0) < 1.14 || d.top !== this.key) { if (d.top !== this.key) { ice(d, this.key); d.dunk = 0; } d.dunk = (d.dunk || 0) + dt * 1.05; d.iced = clamp(d.dunk); iceColor(d, d.iced); d.p.frost = Math.max(d.bs.length > 1 ? d.p.frost || 0 : 0, clamp(d.dunk)); this.poured = (this.poured || 0) + dt; }
      if (this.t - (this.ls || 0) > 0.08) { this.ls = this.t; this.env.sfx('pour', d.fill || d.dunk); }
    }
    for (let i = this.lost.length - 1; i >= 0; i--) { const b = this.lost[i]; b.t += dt; b.v += 520 * dt; b.y += b.v * dt; b.x += b.d * 70 * dt; b.r += b.d * 3 * dt; if (b.t > 1) this.lost.splice(i, 1); }
  }

  // ---- drawing
  draw(c, squish) {
    const { dish: d, G: g, t } = this, T = this.cur; if (!d) return; const p = d.p, k = T?.kind, dunk = k === 'dunk' && this.hold ? clamp(d.dunk || 0) : 0, dip = k === 'dunk' && this.key;
    if (dip) { const q = FLAVORS[this.key][1]; ell(c, g.cx, g.cy + 34 * g.s * 0.7, 72 * g.s, 40 * g.s, '#c3dfeb'); ell(c, g.cx, g.cy + 28 * g.s * 0.7, 68 * g.s, 36 * g.s, dark(q, 0.12)); ell(c, g.cx, g.cy + 24 * g.s * 0.7, 64 * g.s, 33 * g.s, q); }
    p.pour = k === 'pour' && this.hold && this.where === 'dish' && this.key && (d.fill || 0) < 1.14 ? { top: (g.top - g.cy) / g.s, t } : null;
    c.save(); c.translate(g.cx, g.cy + dunk * 14); c.scale(1 + squish * 0.08, 1 - squish * 0.08); food(c, d.r, p, 0, 0, g.s * (dip ? 0.78 : 1)); c.restore(); const strm = p.pour; delete p.pour; if (strm && this.key !== d.main) { /* the blend shows in the cup */ }
    if (dip) { const q = FLAVORS[this.key][1], y = g.cy + 24 * g.s * 0.7, rx = 64 * g.s, ry = 33 * g.s; c.beginPath(); c.ellipse(g.cx, y, rx, ry, 0, 0, Math.PI); c.ellipse(g.cx, y, rx, ry * (0.8 - 0.62 * dunk), 0, Math.PI, 0, true); c.closePath(); c.fillStyle = q; c.fill(); }
    const { z, dy } = zoomOf(d.cat, p), toY = v => (z < 1 ? (v - 44) * z + 44 + dy : v) * g.s + g.cy, toX = u => u * z * g.s + g.cx;
    for (const b of this.lost) { c.save(); c.globalAlpha = clamp(2 - b.t * 2); c.translate(toX(b.x), toY(b.y)); c.rotate(b.r); c.scale(z * g.s, z * g.s); this.piece(c, b.cat, b.k, d); c.restore(); }
    if (k === 'stamp' && !p.stamped) { const [x, y] = this.ring(), R = 43 * g.s; for (const [kk, w] of [['#fff', 11], ['#aab3c0', 6]]) { c.beginPath(); c.ellipse(x, y, R, R * 0.92, 0, 0, TAU); c.strokeStyle = kk; c.lineWidth = w; c.stroke(); } c.beginPath(); c.arc(x, y, 13 * g.s, 0, TAU); c.stroke(); }
    if (k === 'drop' && this.key) { const n = p.lay?.length || 0, x = d.cat === 'layer' ? toX(this.sway() * 46) : g.cx + this.sway() * 60, yT = toY(topY(d.cat, n)), y = Math.max(g.top + 12, yT - 34 * z * g.s); c.save(); c.translate(x, y); c.scale(z * g.s, z * g.s); this.piece(c, d.cat, this.key === 'shell' ? d.r.a : this.key, d); c.restore(); if (yT - y > 24) { c.setLineDash([3, 7]); line(c, [[x, y + 14], [x, d.cat === 'layer' ? y + 14 + (yT - y - 18) * 0.8 : yT - 4]], `rgba(67,18,31,${d.cat === 'layer' ? 0.28 : 0.35})`, 2.5); c.setLineDash([]); } }
    if ((k === 'pour' || k === 'dunk') && this.key) {
      const x = 296, H = Math.min(128, this.shelf.y - g.top - 58), y0 = g.top + H + 6, f = k === 'pour' ? d.fill || 0 : d.dunk || 0, lv = q => y0 - clamp(q, 0, 1.14) / 1.14 * H, tol = 0.085 * this.env.tol(), kk = FLAVORS[this.key][1];
      rr(c, x - 14, y0 - H - 5, 28, H + 10, 14, '#fff'); rr(c, x - 9, y0 - H, 18, H, 9, '#f6dfe4'); const top = this.env.brim?.() || 0, hi = top ? Math.min(1, top + 0.045) : 0.86 + tol, lo = top ? top - 0.045 : 0.86 - tol; rr(c, x - 9, lv(hi), 18, lv(lo) - lv(hi), 4, '#ff6f91'); if (f > 0.03) { c.globalAlpha = 0.9; rr(c, x - 6, lv(f), 12, y0 - lv(f), 6, kk); c.globalAlpha = 1; } line(c, [[x - 17, lv(f)], [x + 17, lv(f)]], INK, 3.5);
    }
    if ((CIRCLES.includes(k) || RUBS.includes(k)) && this.key) {
      const y = this.shelf.y - 46; rr(c, g.cx - 74, y, 148, 13, 6.5, '#fff'); rr(c, g.cx - 71, y + 3, Math.max(7, 142 * this.prog), 7, 3.5, '#ff6f91'); if (this.trail.length > 1) { c.globalAlpha = 0.45; line(c, this.trail, '#fff', 13); c.globalAlpha = 1; }
      if (k === 'roll' && this.prog < 1) { const y = this.hold ? clamp(this.ly, g.cy - 60, g.cy + 60) : g.cy; rr(c, g.cx - 92, y - 5, 184, 10, 5, '#8d4f2c'); rr(c, g.cx - 66, y - 13, 132, 26, 11, '#c98a55'); rr(c, g.cx - 60, y - 9, 120, 6, 3, '#e4b184'); }
    }
    if (this.key && !this.hold && this.idle > 0.9 && this.prog < 1 && k !== 'place') this.ghost(c, k);
  }
  piece(c, cat, k, d) { const kk = FLAVORS[k]?.[1] || (k?.[0] === '#' ? k : '#f0cf94'); if (cat === 'sundae') { ell(c, 0, 0, 19, 18, kk); ell(c, -6, -7, 6, 3.6, light(kk, 0.5), -0.5); } else if (cat === 'macaron') { ell(c, 0, 5, 37, 5, light(kk, 0.2)); c.beginPath(); c.moveTo(-37, 4); c.bezierCurveTo(-40, -22, 40, -22, 37, 4); c.fillStyle = kk; c.fill(); } else { rr(c, -38, -9, 76, 20, 5, mix(kk, '#3a0d1c', 0.14)); rr(c, -38, -9, 76, 15, 5, kk); } }
  // a little fingertip that shows the gesture if she is not sure
  ghost(c, k) {
    const g = this.G, t = this.t % 1.5 / 1.5; let x = g.cx, y = g.cy; if (k === 'swirl') { x += Math.cos(t * TAU) * 46; y += Math.sin(t * TAU) * 40; } else if (k === 'roll') y += Math.sin(t * TAU) * 48; else if (RUBS.includes(k)) x += Math.sin(t * TAU) * 60; else if (k === 'swipe') { x += lerp(-46, 46, t); y += lerp(30, -30, t); } else if (k === 'stamp') { const q = 1 - clamp(t / 0.6); x += 34 * q; y += 20 * q; } else if (['pour', 'dunk', 'scoop', 'fill', 'drop', 'crust'].includes(k)) y += 22 + Math.sin(t * TAU) * 4; else return;
    c.globalAlpha = 0.92; ell(c, x + 6, y + 21, 15.5, 27.5, INK, -0.3); ell(c, x, y, 11.5, 11.5, INK); ell(c, x + 6, y + 20, 13, 25, '#fff', -0.3); ell(c, x, y, 16, 16, 'rgba(255,111,145,.45)'); ell(c, x, y, 9, 9, '#fff'); c.globalAlpha = 1;
  }
  drawShelf(c, bottom) {
    const S = this.shelf, d = this.dish, T = this.tabs(), h = this.env.hint?.(), glow = k => h && (d ? h.tab === this.tab && h.key === k : h.base && k.split(':')[0] === h.base && (!h.shape || k.split(':')[1] === h.shape)), pulse = 0.5 + 0.5 * Math.sin(this.t * 6);
    c.fillStyle = '#c97250'; c.fillRect(0, S.y, 390, bottom - S.y); c.fillStyle = '#e39a76'; c.fillRect(0, S.y, 390, 5); c.fillStyle = 'rgba(67,18,31,.12)'; c.fillRect(0, S.y + 5, 390, 4);
    if (d) { const w = Math.min(112, 374 / Math.max(1, T.length)), x0 = 195 - T.length * w / 2; T.forEach((q, i) => { const on = q.id === this.tab, x = x0 + i * w, gl = h && h.tab === q.id && !on; rr(c, x + 2, S.y - 29, w - 4, 40, 12, on ? '#c97250' : gl ? mix('#fff', '#ffd23e', pulse) : '#fff'); text(c, q.name, x + w / 2, S.y - 14, 14, on ? '#fff' : INK, { max: w - 12, weight: 900 }); }); c.fillStyle = '#c97250'; c.fillRect(0, S.y + 4, 390, 9); }
    const list = this.list, w = this.cell(), H = Math.min(60, S.h - 34), y = S.y + 14 + H / 2;
    list.forEach((k, i) => {
      const x = this.itemX(i); if (x < -w || x > 390 + w) return; const on = d && k === this.key; if (glow(k)) { rr(c, x - w / 2 + 2, S.y + 9, w - 4, S.h - 14, 14, mix('#ffe28c', '#ffd23e', pulse)); } else if (on) rr(c, x - w / 2 + 2, S.y + 9, w - 4, S.h - 14, 14, '#fff3ee');
      let name = '';
      if (!d) { const [cat, sh] = k.split(':'); name = sh ? cap(sh) : CATS[cat].one; rr(c, x - 31, y - H / 2, 62, H, 16, '#fff3ee'); food(c, this.env.look(cat, sh), DONE, x, y + 1, H / 118); }
      else if (this.cur.kind === 'shape') { name = cap(k); rr(c, x - 31, y - H / 2, 62, H, 16, '#fff3ee'); food(c, { cat: d.cat, a: d.main || 'plain', b: '', shape: k }, DONE, x, y + 1, H / 118); }
      else if (this.tab === 'lay' || (this.tab === 'shell' && !this.cur.solo)) { name = FLAVORS[k][0]; c.save(); c.translate(x, y); c.scale(0.78, 0.78); this.piece(c, d.cat, k, d); if (d.cat === 'layer') { c.translate(0, 19); this.piece(c, 'layer', k, d); } c.restore(); }
      else if (this.cur.solo && k !== 'cream') { name = { cut: 'Cutter', lat: 'Pastry strips', roll: 'Rolling pin', knead: 'Hands', score: 'Knife', shell: 'Shell' }[k]; rr(c, x - 31, y - H / 2, 62, H, 16, '#fff3ee'); this.tool(c, k, x, y, d); }
      else { const isTop = this.tab === 't'; name = (isTop ? TOPPINGS : FLAVORS)[k][0]; jar(c, k, isTop, x, y, w * 0.84, H); }
      const ice = d && this.env.iced?.(k); if (ice) frost(c, x - w / 2 + 4, S.y + 11, w - 8, H + 6, ice + 1, this.t); if (d && this.env.fits?.(k, this.tab)) star(c, x + 26, S.y + 19, 9, '#ffd23e');
      const col = on || glow(k) ? INK : '#fff', nm = name.split(' '), two = nm.length > 1 && name.length > 10, m = Math.ceil(nm.length / 2), ly = S.y + 16 + H; if (two) { text(c, nm.slice(0, m).join(' '), x, ly + 5, 11.5, col, { max: w - 4 }); text(c, nm.slice(m).join(' '), x, ly + 16, 11.5, col, { max: w - 4 }); } else text(c, name, x, ly + 9, 12.5, col, { max: w - 4 });
    });
    if (this.maxScroll()) for (const [x, dir, on] of [[9, -1, this.scroll > 4], [381, 1, this.scroll < this.maxScroll() - 4]]) if (on) { ell(c, x, y, 13, 13, 'rgba(67,18,31,.72)'); poly(c, [[x - dir * 3, y - 6], [x + dir * 5, y], [x - dir * 3, y + 6]], '#fff'); }
  }
  tool(c, k, x, y, d) {
    if (k === 'cut') { for (const [r, w] of [[19, 5], [7, 4]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = '#aab3c0'; c.lineWidth = w; c.stroke(); } }
    if (k === 'lat') for (const q of [-9, 9]) { line(c, [[x + q, y - 19], [x + q, y + 19]], '#eebf7a', 7); line(c, [[x - 19, y + q], [x + 19, y + q]], '#f3cf92', 7); }
    if (k === 'roll') { line(c, [[x - 25, y + 14], [x + 25, y - 14]], '#8d4f2c', 6); line(c, [[x - 15, y + 8.5], [x + 15, y - 8.5]], '#c98a55', 16); }
    if (k === 'knead') { ell(c, x - 9, y + 2, 11, 13, '#f3c9a5', 0.3); ell(c, x + 9, y + 2, 11, 13, '#f3c9a5', -0.3); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) ell(c, x + q * (5 + i * 5), y - 12 + i * 2, 3.4, 7, '#f3c9a5', q * i * 0.12); }
    if (k === 'score') { line(c, [[x - 18, y + 16], [x - 8, y + 6]], '#8d4f2c', 8); poly(c, [[x - 9, y + 1], [x + 20, y - 21], [x + 16, y - 5], [x - 4, y + 8]], '#cfd6df'); }
    if (k === 'shell') { c.save(); c.translate(x, y + 5); c.scale(0.62, 0.62); this.piece(c, 'macaron', d.r.a, d); c.restore(); }
  }
  get help() { const T = this.cur; if (!this.dish) return ''; if (!T) return ''; if (!this.key) return T.kind === 'shape' ? 'Pick a shape' : T.kind === 'stamp' ? 'Ready for the fryer' : `Pick from ${T.name.toLowerCase()}`; return HELP[T.kind] || ''; }
}
