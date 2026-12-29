// The workbench: shelves of jars, and every gesture. It does whatever the finger says to the dish in front of it and never asks
// whether that is what somebody ordered. Used by the shop, the baking contest and the test kitchen.
// env: { dish(), shelf() → { a, b, t }, free, tol(), hint(), sfx, burst, squish, word, score(q) }
import { TAU, clamp, lerp, INK, ell, rr, text, line, light, mix, dark, poly, star } from './draw.js';
import { CATS, FLAVORS, TOPPINGS } from './recipes.js';
import { frost } from './art-towns.js';
import { food, toast, jar, SPOTS, POCKETS, TWIST, onTwist, SLAB, SMEAR, onSlab, DONE, LAYER, TIN, onCrown, TART, INSIDE, CRIMPS, CAKE, POURS, topY, zoomOf, cookieSize } from './art-food.js';
import { tally, most } from './store.js';
import { shelves, addPart, ice, iceColor, pourScore } from './kitchen.js';

const HELP = {
  pour: 'Hold to pour, let go near the line', scoop: 'Tap to add a scoop of it', swirl: 'Swirl round and round', place: 'Tap or drag anywhere to decorate', stamp: 'Hold and slide to line it up, let go to cut', dunk: 'Hold to dunk, let go near the line',
  jam: 'Hold and rub to spread it', lid: 'Tap to put the top on', crimp: 'Run your finger along the edge', flick: 'Flick it up into the air', syrup: 'Hold and move across. Let it run down!', swipe: 'Swipe across it', mixin: 'Drop them into the batter', drop: 'Tap to drop it. Keep it straight!', drizzle: 'Drag side to side', spread: 'Rub side to side', knead: 'Knead it, any direction', roll: 'Roll up and down', fill: 'Tap to put it in', crust: 'Tap the dish to press it in', poke: 'Hold it over the middle, then slide straight down', paint: 'Slide all over to fill the little pockets', rope: 'Roll it side to side', twist: 'Follow the dots from the big one', slice: 'Swipe all the way down, and all the way across', smear: 'Slide all over it to spread the icing',
};
const CIRCLES = ['swirl'], RUBS = ['spread', 'knead', 'roll', 'drizzle', 'rope'], DOUGH = { roll: 'a', knead: 'shape', rope: 'twist' }, RUB_LEN = { rope: 480, roll: 460, knead: 700, spread: 520, drizzle: 430 };
// a cake pop is held by its stick and goes into the coating head first. POP = how big it is drawn while that happens, BALL = where the middle of the ball is
const POP = 0.78, BALL = -17, bits = n => { let k = 0; for (; n; n &= n - 1) k++; return k; };
// a baguette and an eclair lie at an angle, and there is a lot of air around them
const offLoaf = (s, u, v) => { const a = { baguette: 0.5, eclair: 0.28 }[s]; if (!a) return false; const x = u * Math.cos(a) - v * Math.sin(a), y = u * Math.sin(a) + v * Math.cos(a); return s === 'baguette' ? Math.abs(x) > 57 || y < -18 || y > 17 : Math.abs(x) > 49 || y < -24 || y > 20; };
const CELLS = { waffle: POCKETS, brownie: SMEAR, tart: INSIDE }, slide = t => 1 - Math.exp(-8 * t) * Math.cos(12 * t); // the pieces of a brownie jump apart and settle
const cap = s => s[0].toUpperCase() + s.slice(1);

export class Bench {
  constructor(env) { Object.assign(this, { env, t: 0, tab: '', key: '', scroll: 0, glide: 0, hold: false, idle: 0, prog: 0, trail: [], sway0: Math.random() * 3, lost: [], seenDish: null }); }
  // G: { cx, cy, s } the dish. shelf: { y, h } the jars, with a row of tabs above them.
  layout(G, shelf) { this.G = G; this.shelf = shelf; }
  get dish() { return this.env.dish(); }
  tabs() { const d = this.dish; if (!d) return []; const T = shelves(d, this.env.shelf(d.cat), this.env.free); return this.env.tabs ? this.env.tabs(d, T) : T; }
  get cur() { return this.tabs().find(q => q.id === this.tab); }
  get busy() { return this.hold && !!this.key && this.where === 'dish'; }
  sync() {
    const d = this.dish, T = this.tabs(); if (d !== this.seenDish) { this.turn = this.low = this.off = 0; this.apart = this.air = null; } if (d !== this.seenDish || (d && !T.some(q => q.id === this.tab))) { if (d !== this.seenDish) this.keys = {}; if (d?.cat === 'tart' && d.p.baked >= 0.8 && !d.hopped) { d.hopped = 1; this.air = 0; } this.seenDish = d; this.up(true); this.open(d ? this.next(T) : ''); }
  }
  // which shelf to open first when a dish arrives
  next(T) { const d = this.dish, p = d.p, f = this.env.first?.(d); if (f && T.some(q => q.id === f)) return f; if (d.cat === 'layer' && p.baked) return 'lay'; if (d.cat === 'macaron' && p.baked) return 'b'; if (d.cat === 'cakepop' && p.baked && !p.stick) return 'poke'; if (d.cat === 'tart' && !p.baked && d.fill > 0.7) return p.lid ? 'crimp' : 'lid'; if (d.cat === 'pancake' && p.lay) return p.frost >= 0.9 ? 't' : 'more'; if (d.cat === 'brownie' && p.baked && (p.cuts || 0) < 2) return 'slice'; if (d.cat === 'bread' && d.main && !p.baked) return p.rolled >= 1 ? 'shape' : 'knead'; if (d.cat === 'pretzel' && d.main && !p.baked) return p.rolled >= 1 ? 'twist' : 'rope'; if (d.cat === 'pie' && !p.baked && d.fill > 0.5) return 'lat'; if (d.cat === 'muffin' && !p.baked && d.fill > 0.5) return 'm'; if (d.cat === 'pastry' && p.rolled >= 1 && !p.baked) return p.filled ? 'shape' : 'a'; if (T.some(q => q.id === 'b') && p.frost >= 0.9) return 't'; if ((d.cat === 'drink' && d.fill > 0.5)) return 'b'; if (p.baked && T.some(q => q.id === 'b')) return 'b'; return T[0]?.id || ''; }
  open(id) { this.tab = id; const T = this.cur; this.key = T?.kind === 'stamp' && this.dish?.p.stamped ? '' : T?.solo ? T.list[0] : (this.env.free && this.keys?.[id]) || ''; if (T && !T.list.includes(this.key)) this.key = ''; this.scroll = this.glide = 0; this.begin(); }
  begin() { this.prog = 0; this.hold = false; this.trail = []; this.idle = 0; this.lifts = 0; this.poke = this.knife = this.flick = null; const d = this.dish; if (d && this.key && this.cur?.id === 'b') { if (d.bs.includes(this.key) && d.top === this.key) this.prog = d.iced || 0; } if (DOUGH[this.key]) this.prog = d.p.rolled || 0; if (this.key === 'twist') { this.prog = d.p.twist || 0; this.stray = 0; } }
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
    const p = d.p, k = T.kind; if (k === 'dunk' && d.cat === 'cakepop' && !p.stick) return this.nag('Put the stick in first'), true; this.hold = true; this.swiped = false;
    if (k === 'flick') { this.flick = [[this.t, x, y]]; return true; } if (k === 'syrup') { if (!p.lay?.length) this.hold = false; return true; }
    if (k === 'jam') { this.jam(x, y); return true; } if (k === 'crimp') { this.crimp(x, y); return true; } if (k === 'lid') { if (!((d.fill || 0) > 0.12)) { this.hold = false; this.nag('Put some filling in first'); return true; } /* nothing could go in afterwards */ p.lid = 1; this.air = 0; this.hold = false; this.env.sfx('swish'); this.later = [0.4, 'crimp', d]; return true; }
    if (k === 'poke') { this.poke = { u: this.under(x), v: 0, y }; this.env.sfx('pick'); return true; } if (k === 'paint' || k === 'smear') { this.paint(x, y); return true; } if (k === 'slice') { this.knife = [this.local(d, x, y)]; return true; } if (k === 'twist') { this.twist(x, y); return true; }
    if (k === 'crust') { d.r.crust = this.key; this.plop(this.G.cx, this.G.cy); this.later = [0.35, 'a', d]; return true; }
    if (k === 'scoop') { if ((p.scoops || 0) >= (d.cat === 'macaron' ? 3 : 6)) { this.env.word('The tray is full', 195, S.y - 46, '#7a6470', 18); return true; } p.scoops = (p.scoops || 0) + 1; addPart(d, this.key, 1); this.plop(...this.at(SPOTS[d.cat === 'macaron' ? 'pipe' : 'scoop'][p.scoops - 1])); }
    else if (k === 'fill') this.fillIn(d);
    else if (k === 'drop') this.drop(d);
    else if (k === 'place') this.put(x, y);
    else if (k === 'mixin') this.mixin(x, y);
    return true;
  }
  tabAt(x) { const T = this.tabs(), w = Math.min(112, 374 / Math.max(1, T.length)), x0 = 195 - T.length * w / 2; return Math.floor((x - x0) / w); }
  at([x, y]) { return [this.G.cx + x * this.G.s, this.G.cy + y * this.G.s]; }
  color() { return (FLAVORS[this.key] || TOPPINGS[this.key] || FLAVORS[this.dish.main] || [0, '#f9e6c1'])[1]; }
  plop(x, y) { this.env.sfx('plop'); this.env.squish(); this.env.burst(x, y, this.color(), 6); }
  fillIn(d) {
    const p = d.p, g = this.G;
    if (d.cat === 'pastry') { if (!(p.rolled >= 1)) return this.env.word('Roll it flat first', g.cx, g.cy - 50, '#7a6470', 19); p.cuts = 0; addPart(d, this.key, p.filled ? 0.7 : 1); p.filled = 1; }
    else if (d.cat === 'bread' || d.cat === 'pretzel') { addPart(d, this.key, 1); }
    else if (d.cat === 'macaron' || d.cat === 'layer') { const gap = this.env.gaps?.() && p.lay?.length > 1, top = (gap && p.lay.slice(0, -1).find(q => q.f !== this.key)) || p.lay?.at(-1); if (gap) this.gap = 1; if (!top) return this.env.word('Add a layer first', g.cx, g.cy - 30, '#7a6470', 19); top.f = this.key; if (d.cat === 'macaron') d.bs = [...new Set(p.lay.map(q => q.f).filter(Boolean))]; }
    this.plop(g.cx, g.cy); const nx = { pastry: 'shape', bread: 'knead', pretzel: p.rolled >= 1 ? 'twist' : 'rope', macaron: 'shell', layer: 'lay' }[d.cat], stay = this.gap; this.gap = 0; if (nx && !stay) this.later = [0.3, nx, d];
  }
  // the donut cutter hangs under the finger, and it is never quite still. Where it comes down is where the donut is cut
  ring() { const g = this.G, a = this.sway(), b = Math.cos(this.phase() * 1.37); return this.hold && this.where === 'dish' ? [this.lx + a * 8 * g.s, this.ly + b * 4 * g.s] : [g.cx + a * 30 * g.s, g.cy + b * 8 * g.s]; }
  cut(d) {
    const g = this.G, p = d.p, [x, y] = this.ring(), u = (x - g.cx) / g.s, v = (y - g.cy) / g.s, o = Math.hypot(u, v); if (p.stamped) return; if (o > 38) { this.env.sfx('wrong'); return this.env.word('Missed the dough!', g.cx, g.cy - 44, '#7a6470', 20); }
    const q = o < 5.5 * this.env.tol() ? 1 : o < 12 ? 0.8 : o < 21 ? 0.55 : 0.3; if (q < 1) p.hole = [Math.round(u * 10) / 10, Math.round(v * 10) / 10]; p.stamped = 1; d.main = 'dough'; d.skill.push(q); this.env.sfx('thud'); this.env.squish(); this.env.burst(x, y, '#f9e6c1', 10); this.env.score(q); this.key = '';
  }
  // the stick follows the finger until it touches the cake. From there on it only goes straight down
  under(x) { return clamp((x - this.G.cx) / (this.G.s * POP), -60, 60); }
  push(x, y) {
    const d = this.dish, q = this.poke, g = this.G; if (!q) return; const was = q.v; q.v = Math.max(q.in ? 12 : -14, (y - q.y) / (g.s * POP)); if (!q.in) q.u = this.under(x);
    if (!q.in && q.v >= 12) { if (Math.abs(q.u) > 25) { this.poke = null; this.hold = false; this.env.sfx('wrong'); return this.env.word('Missed the cake!', g.cx, g.cy - 44, '#7a6470', 20); } q.in = 1; this.env.sfx('plop'); this.env.squish(0.6); this.env.burst(g.cx + q.u * g.s * POP, g.cy - 22 * g.s * POP, this.color(), 7); }
    if (q.in && q.v > was && this.t - (this.ls || 0) > 0.07) { this.ls = this.t; this.env.sfx('rub', clamp((q.v - 12) / 28)); }
    if (q.v < 40) return; const o = Math.abs(q.u), n = o < 8.5 * this.env.tol() ? 1 : o < 14 ? 0.8 : 0.55; d.p.stick = 1; if (n < 1) d.p.tilt = -Math.round(q.u * 10) / 10; d.skill.push(n); this.poke = null; this.hold = false; this.turn = 1; this.env.sfx('thud'); this.env.squish(); this.env.score(n); this.key = '';
  }
  // the rope of dough follows the finger along the line. It waits where it is when the finger wanders off
  twist(x, y) {
    const d = this.dish, p = d.p, g = this.G, n = TWIST.length - 1; if (!d.main) return this.nag('Add some dough first'); if (!(p.rolled >= 1)) return this.nag('Roll it out first'); if (p.twist >= 1) return;
    const a = (this.lx - g.cx) / g.s, b = (this.ly - g.cy) / g.s, u = (x - g.cx) / g.s, v = (y - g.cy) / g.s, far = Math.hypot(u - a, v - b), m = Math.ceil(far / 5) || 1, was = Math.round((p.twist || 0) * n); let i = was;
    for (let j = 1; j <= m; j++) { const q = a + (u - a) * j / m, w = b + (v - b) * j / m; for (let k = Math.min(n, i + 10); k > i; k--) if (Math.hypot(TWIST[k][0] - q, TWIST[k][1] - w) < 13 * Math.min(1.3, this.env.tol())) { i = k; break; } }
    if (i === was) { this.stray += far; return; } this.stray = Math.max(0, this.stray - far); this.off = Math.max(this.off || 0, this.stray); this.prog = p.twist = i / n;
    if (this.t - (this.ls || 0) > 0.08) { this.ls = this.t; this.env.sfx('rub', this.prog); } if (i < n) return;
    p.twist = 1; const q = this.lifts > 3 || this.off > 170 ? 0.8 : 1; this.off = 0; d.skill.push(q); this.env.sfx('thud'); this.env.squish(); this.env.burst(g.cx, g.cy, this.color(), 10); this.env.score(q); this.hold = false; this.key = '';
  }
  // the knife goes where the finger goes. Once it is through to the other side the pieces come apart, and a crooked cut stays crooked
  slice(x, y) {
    const d = this.dish, L = this.knife; if (!L) return; const q = this.local(d, x, y), was = L.at(-1); if (Math.hypot(q[0] - was[0], q[1] - was[1]) < 1.5) return; L.push(q);
    if (Math.abs(q[0]) < SLAB.x && q[1] > SLAB.y0 && q[1] < SLAB.y1 && this.t - (this.ls || 0) > 0.07) { this.ls = this.t; this.env.sfx('rub', 0.3); this.env.burst(x, y, this.crumb(), 1, 60); } if (this.span(L, 1) >= 0.97 || this.span(L, 0) >= 0.97) this.sliced();
  }
  crumb() { const k = FLAVORS[this.dish.main]?.[1] || '#6d3b24'; return dark(k, 0.2); }
  // how much of the way a cut goes: i = 0 across, 1 down
  span(L, i) { const a = i ? SLAB.y0 : -SLAB.x, b = i ? SLAB.y1 : SLAB.x, v = L.map(q => q[i]); return (clamp(Math.max(...v), a, b) - clamp(Math.min(...v), a, b)) / (b - a); }
  sliced() {
    const d = this.dish, p = d.p, L = this.knife, g = this.G; this.knife = null; this.hold = false; const far = [this.span(L, 0), this.span(L, 1)], can = i => far[i] >= 0.6 && !p[i ? 'cv' : 'ch'], one = far[1] > far[0] ? 1 : 0, i = can(one) ? one : can(1 - one) ? 1 - one : -1;
    if (i < 0) { if (Math.max(...far) >= 0.6) this.nag(p.cv ? 'Now across it' : 'Now down through it'); else if (Math.max(...far) > 0.15) this.nag('All the way through!'); return; }
    // five points along the way. Where the finger did not go, the cut runs straight on
    const S = L.slice().sort((a, b) => a[i] - b[i]), A = S[0], B = S.at(-1), tilt = (B[1 - i] - A[1 - i]) / (B[i] - A[i] || 1), a0 = i ? SLAB.y0 : -SLAB.x, b0 = i ? SLAB.y1 : SLAB.x, mid = i ? 0 : (SLAB.y0 + SLAB.y1) / 2, room = i ? 33 : 19;
    const P = [0, 1, 2, 3, 4].map(n => { const u = lerp(a0, b0, n / 4), j = S.findIndex(q => q[i] >= u); let v; if (j < 0) v = B[1 - i] + (u - B[i]) * tilt; else if (!j) v = A[1 - i] + (u - A[i]) * tilt; else { const [q, w] = [S[j - 1], S[j]]; v = lerp(q[1 - i], w[1 - i], (u - q[i]) / (w[i] - q[i] || 1)); } return Math.round(clamp(v, mid - room, mid + room) * 10) / 10; }), off = Math.sqrt(P.reduce((s, v) => s + (v - mid) ** 2, 0) / 5) * (i ? 1 : 1.3), s = off < 5.5 * this.env.tol() ? 1 : off < 10 ? 0.8 : off < 16 ? 0.55 : 0.3;
    p[i ? 'cv' : 'ch'] = P; p.cuts = (p.cv ? 1 : 0) + (p.ch ? 1 : 0); (this.apart ||= [9, 9])[i ? 0 : 1] = 0; d.skill.push(s); this.env.sfx('slice'); this.env.squish(0.7); this.env.burst(...this.at(i ? [P[2], SLAB.y1] : [SLAB.x, P[4]]), this.crumb(), 8, 90); this.env.score(s);
  }
  // sauce runs into every pocket the finger comes past, and icing sticks wherever it was spread
  // which places the finger came past on its way here, added to those it had been to: one bit for each
  sweep(C, was, x, y, r = 13) { const d = this.dish, [u, v] = this.local(d, x, y), [a, b] = this.local(d, this.lx, this.ly), n = Math.ceil(Math.hypot(u - a, v - b) / 6) || 1; for (let j = 1; j <= n; j++) C.forEach(([q, w], i) => { if (Math.hypot(a + (u - a) * j / n - q, b + (v - b) * j / n - w) < r) was |= 1 << i; }); return was; }
  paint(x, y) {
    const d = this.dish, p = d.p, C = CELLS[d.cat], all = 2 ** C.length - 1; const wet0 = d.top === this.key ? d.wet || 0 : 0;
    if (d.cat === 'tart' && wet0 !== all) { const [u, v] = this.local(d, x, y), L = (p.over ||= []), q = L.at(-1); if (Math.abs(u) < TART.x + 5 && v > TART.y0 - 5 && v < TART.y1 + 6 && (Math.abs(u) > 42 || v < -29 || v > 26) && L.length < 14 && !(q && Math.hypot(q[0] - u, q[1] - v) < 9)) L.push([clamp(u, -43, 43), clamp(v, -29, 27)]); } // over the edge
    let wet = this.sweep(C, wet0, x, y); if (wet === wet0) return; if (d.top !== this.key) ice(d, this.key); // a tap beside it changes nothing
    if (this.t - (this.ls || 0) > 0.08) { this.ls = this.t; this.env.sfx('pour', bits(wet) / 25); } if (bits(wet) >= 21) wet = all; d.wet = wet; p.sq = (p.sq || 0) | wet; this.prog = d.iced = bits(wet) / C.length; iceColor(d, d.iced); p.frost = bits(p.sq) / C.length;
    if (wet === all) { const q = this.lifts > 4 ? 0.8 : 1; this.env.squish(); this.env.burst(x, y, this.color(), 10); if (!d.done1.b) { d.done1.b = 1; d.skill.push(q); this.env.score(q); } this.hold = false; this.later = [0.35, 't', d]; }
  }
  // filling for a toaster tart. Another jar means starting again
  jam(x, y) {
    const d = this.dish, p = d.p, all = 2 ** INSIDE.length - 1; const fresh = d.main && d.main !== this.key, was = fresh ? 0 : p.jam | 0; let now = this.sweep(INSIDE, was, x, y, 11.5); if (now === was) return; if (fresh) { d.parts = {}; d.main = ''; } if (bits(now) >= 22) now = all;
    p.jam = now; addPart(d, this.key, (bits(now) - bits(was)) / INSIDE.length); d.fill = p.fill = this.prog = bits(now) / INSIDE.length; if (this.t - (this.ls || 0) > 0.08) { this.ls = this.t; this.env.sfx('pour', d.fill); }
    if (now === all) { this.env.squish(); this.env.burst(x, y, this.color(), 8); this.hold = false; this.later = [0.35, 'lid', d]; }
  }
  // the fork goes along the edge and leaves its marks there
  crimp(x, y) {
    const d = this.dish, p = d.p, all = 2 ** CRIMPS.length - 1, was = p.crimp | 0; if (was === all || this.air != null) return; let now = this.sweep(CRIMPS, was, x, y, 12.5); if (now === was) return; if (bits(now) >= 24) now = all; p.crimp = now; this.prog = bits(now) / CRIMPS.length; this.env.sfx('crimp', bits(now));
    if (now === all) { const q = this.lifts > 5 ? 0.8 : 1; this.env.squish(); if (!d.done1.crimp) { d.done1.crimp = 1; d.skill.push(q); this.env.score(q); } this.hold = false; }
  }
  // one quick flick upwards sends the pancake into the air. How it looks underneath depends on when that was
  toss(x, y) {
    const d = this.dish, p = d.p, L = this.flick; if (!L) return; L.push([this.t, x, y]); while (L.length > 2 && this.t - L[0][0] > 0.2) L.shift(); const [t0, x0, y0] = L[0], up = y0 - y; if (up < 34 || up / Math.max(0.016, this.t - t0) < 210) return;
    this.flick = null; this.hold = false; if (p.flip) return this.nag('Now the other side. Back to the heat!'); if ((p.baked || 0) < 0.35) return this.nag('Still runny. Give it a moment');
    const s = p.side = p.baked, q = s < 0.8 ? 0.3 : s > 1.25 ? 0.2 : s > 1 ? 0.6 : Math.abs(x - x0) < up * 0.8 ? 1 : 0.8; if (s < 0.8) p.mess = 1; p.flip = 1; p.baked = 0; d.oven = null; d.graded = false; d.skill.push(q); this.air = 0; this.env.sfx('flip'); this.env.score(q); if (s < 0.8) this.env.word('Too early!', this.G.cx, this.G.cy - 40, '#a32442', 24); else if (s > 1) this.env.word('A bit late!', this.G.cx, this.G.cy - 40, '#a32442', 24);
  }
  // syrup runs from the finger. The longer it stays in one place the further it runs down the side there
  drizzle(dt) {
    const d = this.dish, p = d.p; if (d.top !== this.key || !d.syr) { ice(d, this.key); d.syr = POURS.map(() => 0); } p.syr ||= POURS.map(() => 0); const u = this.local(d, this.lx, this.ly)[0] - p.lay.at(-1).x;
    POURS.forEach((x, i) => { d.syr[i] = Math.min(1, d.syr[i] + Math.max(0, 1 - Math.abs(u - x) / 15) * dt * 3.3); p.syr[i] = Math.max(p.syr[i], d.syr[i]); }); const all = L => L.reduce((a, b) => a + b, 0) / 9; this.prog = d.iced = all(d.syr); iceColor(d, d.iced); p.frost = all(p.syr);
    if (this.t - (this.ls || 0) > 0.09) { this.ls = this.t; this.env.sfx('pour', 0.1 + d.iced * 0.3); } if (d.iced < 0.88) return;
    d.syr.fill(1); p.syr.fill(1); p.frost = d.iced = this.prog = 1; iceColor(d, 1); const q = this.lifts > 5 ? 0.8 : 1; this.env.squish(); this.env.burst(this.lx, this.ly, this.color(), 8); if (!d.done1.b) { d.done1.b = 1; d.skill.push(q); this.env.score(q); } this.hold = false; this.later = [0.45, 't', d];
  }
  // layers, scoops and shells. As high as she dares: an unsteady tower falls.
  drop(d) {
    const p = d.p, g = this.G, L = (p.lay ||= []), from = this.sway(), o = this.lands(), a = Math.abs(o), tol = this.env.tol(), k = this.key === 'shell' || this.key === 'more' ? d.r.a : this.key, under = L.at(-1); if (this.cool > 0) return; this.cool = 0.28;
    if (d.cat === 'layer' || d.cat === 'pancake') {
      const x = o * 46, dx = under ? x - under.x : x, snap = 4.8 * tol, [step, tip] = this.env.loose?.() ? [36, 30] : [29, 24]; if (under && Math.abs(dx) > step) { this.fall(d, [{ k, x }], L.length); return; }
      L.push({ k, x: Math.abs(dx) < snap ? under?.x || 0 : x }); if (o !== from) { L.at(-1).o = from * 46 - L.at(-1).x; this.cool = 0.5; } const q = Math.abs(dx) < snap ? 1 : Math.abs(dx) < 11 ? 0.8 : Math.abs(dx) < 19 ? 0.55 : 0.3; if (under) { d.skill.push(q); this.env.score(q); }
      // does everything above each layer still balance on it?
      for (let i = 0; i < L.length - 1; i++) { const up = L.slice(i + 1), m = up.reduce((s, v) => s + v.x, 0) / up.length; if (Math.abs(m - L[i].x) > tip) { this.fall(d, L.splice(i + 1), i + 1); return; } }
    } else { if (L.length > 4 && a > 0.82) { this.fall(d, [{ k, x: o * 40 }], L.length); return; } const q = a < 0.24 * tol ? 1 : a < 0.5 ? 0.8 : a < 0.78 ? 0.55 : 0.3; L.push({ k, x: q === 1 ? 0 : o * 8 }); d.skill.push(q); this.env.score(q); }
    if (d.cat === 'pancake') { for (const q of p.put) q.y -= CAKE; if (p.syr) { p.frost = d.iced = 0; p.syr = d.syr = null; } } // what lay on top rides up, but the syrup is under there now
    if (p.frost && d.cat === 'layer') { p.frost = Math.min(p.frost, (L.length - 1) / L.length); d.iced = Math.min(d.iced || 0, 0.4); } this.sway0 += 1.7; if (this.env.free && d.cat === 'macaron' && this.keys?.b) this.later = [0.3, 'b', d]; this.env.sfx('thud'); this.env.squish(); this.env.burst(g.cx, g.cy - 10, '#fff', 6); most('high', L.length); this.env.grew?.(L.length);
  }
  fall(d, bits, i) { for (const [j, b] of bits.slice(0, 14).entries()) this.lost.push({ k: b.k, x: b.x, y: 38 - (i + j + 1) * (d.cat === 'pancake' ? CAKE : LAYER), v: 0, r: 0, d: b.x > 0 || (b.x === 0 && j % 2) ? 1 : -1, t: 0, cat: d.cat }); const top = topY(d.cat, d.p.lay.length); d.p.put = d.p.put.filter(q => q.y > top - 8); this.sway0 += 1.3; this.env.sfx('splat'); if (bits.length > 1) tally('timber'); this.env.word(bits.length > 1 ? 'Timber!' : 'Splat!', this.G.cx, this.G.cy - 40, '#a32442', 28); this.env.score(0.2); this.env.fell?.(bits.length); }
  // screen to cake: undo the shrink that keeps a tall tower in view
  local(d, x, y) { const g = this.G, { z, dy } = zoomOf(d.cat, d.p), ck = d.cat === 'cookie' && d.p.baked ? cookieSize(d.p.scoops || 4) : 1, u = (x - g.cx) / g.s, v = (y - g.cy) / g.s; if (d.cat === 'brownie') return onSlab(d.p, u, v); if (ck !== 1) { const a = -(this.env.spin?.() || 0), C = Math.cos(a), Z = Math.sin(a); return [(u * C - v * Z) / ck, (u * Z + v * C) / ck]; } if (d.cat === 'cakepop' && d.p.baked && !d.p.stick) return [u / POP, v / POP - 15]; return z < 1 ? [u / z, (v - 44 - dy) / z + 44] : [u, v]; }
  // berries, nuts and chocolate go into the batter, before it is baked. They sink in halfway
  mixin(x, y) {
    const d = this.dish, L = (d.p.mix ||= []), u = (x - this.G.cx) / this.G.s, v = (y - this.G.cy) / this.G.s; this.sx = x; this.sy = y; if (!((d.fill || 0) > 0.3)) return this.nag('Pour some batter first'); if (L.length >= 24) return this.nag('No room for more');
    if ((u / (TIN.x + 6)) ** 2 + ((v - TIN.cy) / (TIN.y + 6)) ** 2 > 1) { this.env.sfx('tap'); this.env.burst(x, y, this.color(), 4, 60); return; }
    const a = Math.atan2((v - TIN.cy) / (TIN.y - 5), u / (TIN.x - 6)), o = Math.min(1, Math.hypot(u / (TIN.x - 6), (v - TIN.cy) / (TIN.y - 5))); L.push({ k: this.key, x: Math.cos(a) * o * (TIN.x - 6), y: TIN.cy + Math.sin(a) * o * (TIN.y - 5) }); this.env.sfx('blub'); this.env.squish(0.6); this.env.burst(x, y, FLAVORS[d.main]?.[1] || '#f6dfa6', 5, 80);
  }
  put(x, y) {
    const d = this.dish, at = this.local(d, x, y), [u, v] = this.env.aim ? this.env.aim(...at) : at, top = topY(d.cat, d.p.lay?.length || 0) - 12; this.sx = x; this.sy = y; if (d.p.put.length >= 60) return; // what goes on pancakes always lands on the top one
    const cake = d.cat === 'pancake', x1 = cake ? d.p.lay?.at(-1).x || 0 : 0, xs = (d.cat === 'layer' || cake) && d.p.lay?.length ? d.p.lay.map(q => q.x) : [0]; const [ox, oy] = d.p.hole || [0, 0]; if ((d.p.hole && ((u + ox * 0.9) / 49) ** 2 + ((v - 2 + oy * 0.9) / 47) ** 2 > 1) || u < Math.min(...xs) - 56 || u > Math.max(...xs) + 56 || v < top - (cake ? 34 : 6) || v > 48) { this.env.sfx('tap'); this.env.burst(x, y, this.color(), 4, 60); return; }
    if ((d.cat === 'cakepop' && Math.hypot(u, v - BALL) > 36) || (d.cat === 'tart' && (Math.abs(u) > TART.x + 2 || v < TART.y0 - 3 || v > TART.y1 + 7)) || (d.r.shape && offLoaf(d.r.shape, u, v)) || (d.cat === 'waffle' && Math.hypot(u, v / 0.93) > 49) || (d.cat === 'pretzel' && !onTwist(u, v)) || (d.cat === 'muffin' && !onCrown(u, v)) || (d.cat === 'brownie' && (Math.abs(u) > SLAB.x + 2 || v < SLAB.y0 - 3 || v > SLAB.y1 + 7))) { this.env.sfx('tap'); this.env.burst(x, y, this.color(), 4, 60); return; }
    d.p.put.push({ k: this.key, x: cake ? clamp(u, x1 - 33, x1 + 33) : u, y: cake ? clamp(v, top + 4, top + 21) : clamp(v, top, { brownie: SLAB.y1 - 1, muffin: 3, tart: TART.y1 - 4 }[d.cat] ?? 40) }); this.env.sfx('plop'); this.env.squish(0.5); this.env.burst(x, y, this.color(), 4, 70);
  }
  move(x, y) {
    if (!this.hold) return; const dx = x - this.lx, dy = y - this.ly, d = this.dish, T = this.cur, g = this.G;
    if (this.where === 'shelf') { if (Math.abs(x - this.sx) > 8) this.moved = true; if (this.moved) { this.scroll = clamp(this.s0 - (x - this.sx), 0, this.maxScroll()); this.glide = -dx * 14; } this.lx = x; this.ly = y; return; }
    if (this.where !== 'dish' || !d || !T || !this.key) return; const k = T.kind;
    if (CIRCLES.includes(k)) { const a = Math.atan2(y - g.cy, x - g.cx), b = Math.atan2(this.ly - g.cy, this.lx - g.cx); let da = a - b; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU; if (Math.hypot(x - g.cx, y - g.cy) > 10) this.go(Math.min(0.12, Math.abs(da) / TAU / 1.8), x, y); }
    else if (RUBS.includes(k)) this.go(Math.min(0.12, (k === 'roll' ? Math.abs(dy) : k === 'knead' ? Math.hypot(dx, dy) : Math.abs(dx)) / RUB_LEN[k]), x, y);
    else if (k === 'poke') this.push(x, y); else if (k === 'flick') this.toss(x, y); else if (k === 'jam') this.jam(x, y); else if (k === 'crimp') this.crimp(x, y); else if (k === 'paint' || k === 'smear') this.paint(x, y); else if (k === 'slice') this.slice(x, y); else if (k === 'twist') this.twist(x, y);
    else if (k === 'swipe' && !this.swiped && Math.hypot(x - this.sx, y - this.sy) > 52) { this.swiped = true; const max = this.key === 'lat' ? 4 : 3; if ((d.p.cuts || 0) < max) { d.p.cuts = (d.p.cuts || 0) + 1; this.env.sfx('swish'); this.env.squish(0.6); this.env.burst(x, y, '#f9e6c1', 6); } }
    else if ((k === 'place' || k === 'mixin') && Math.hypot(x - this.sx, y - this.sy) > 30) this[k === 'place' ? 'put' : 'mixin'](x, y);
    this.lx = x; this.ly = y;
  }
  go(v, x, y) {
    const d = this.dish, p = d.p, k = this.cur.kind; this.trail.push([x, y]); if (this.trail.length > 9) this.trail.shift(); if (this.prog >= 1 || v <= 0) return;
    if ((d.cat === 'bread' || d.cat === 'pretzel') && !d.main) return this.nag('Add some dough first'); if (d.cat === 'sundae' && !p.lay.length) return this.nag('Scoop some ice cream first'); if (d.cat === 'layer' && !p.lay?.length) return this.nag('Stack a layer first');
    if (this.t - (this.ls || 0) > 0.09) { this.ls = this.t; this.env.sfx('rub', this.prog); } this.prog = clamp(this.prog + v);
    if (DOUGH[k]) { p.rolled = this.prog >= 1 ? 1 : Math.min(0.999, this.prog); }
    else { ice(d, this.key); d.iced = this.prog; iceColor(d, this.prog); p.frost = Math.max(d.bs.length > 1 ? p.frost || 0 : 0, this.prog); }
    if (this.prog >= 1) { this.env.squish(); const q = this.lifts > 1 ? 0.8 : 1; if (k !== 'spread' || !d.done1.b) { d.skill.push(q); this.env.score(q); } if (this.cur.id === 'b') d.done1.b = 1; const nx = DOUGH[k] || 't'; this.hold = false; this.trail = []; this.later = [0.25, nx, d]; }
  }
  nag(s) { if (this.t - (this.nagT || -9) > 1.2) { this.nagT = this.t; this.env.word(s, this.G.cx, this.G.cy - 40, '#7a6470', 19); } }
  // off = the finger was taken away by something else, such as a phone call or a pause, so nothing gets cut
  up(off) {
    if (!this.hold) return; if (this.where === 'dish' && this.cur?.kind === 'stamp' && this.dish && this.key && !off) this.cut(this.dish); this.hold = false; this.trail = [];
    if (this.where === 'shelf') { if (!this.moved) { const m = this.maxScroll(), dir = this.sx > 364 && this.scroll < m - 4 ? 1 : this.sx < 26 && this.scroll > 4 ? -1 : 0; if (dir) { this.glide = dir * 900; this.env.sfx('tap'); return; } const i = this.list.findIndex((_, j) => Math.abs(this.itemX(j) - this.sx) < this.cell() / 2); if (i >= 0) this.choose(this.list[i]); } return; }
    const d = this.dish, k = this.cur?.kind; if (!d) return;
    if ((k === 'pour' || k === 'dunk') && this.poured > 0.05) { const f = k === 'pour' ? d.fill : d.dunk, key = k; if (!d.done1[key] && f > 0.3) { d.done1[key] = 1; const q = this.env.brim?.() && k === 'pour' ? pourScore(f, 0.5, this.env.brim()) : pourScore(f, this.env.tol()); if (k === 'dunk') d.skill.push(q); this.env.score(q); if (k === 'dunk' && f > 0.6) this.later = [0.25, 't', d]; } if (k === 'pour' && f > 0.7 && ['pie', 'drink', 'muffin'].includes(d.cat)) this.later = [0.3, d.cat === 'drink' ? 'b' : d.cat === 'muffin' ? 'm' : this.env.tabs ? 't' : 'lat', d]; }
    if (k === 'slice' && this.knife) { if (off) this.knife = null; else this.sliced(); }
    if (k === 'flick' && this.flick) { const [, , y0] = this.flick[0]; if (!off && (y0 - this.ly > 8 || Math.hypot(this.lx - this.sx, this.ly - this.sy) < 8)) this.nag('Quicker! Flick it up'); this.flick = null; }
    if (k === 'poke') this.poke = null; this.poured = 0; if (k === 'paint' || k === 'smear' || k === 'syrup' || k === 'crimp' || k === 'twist' || RUBS.includes(k) || CIRCLES.includes(k)) this.lifts++;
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
    this.t += dt; this.idle += dt; this.cool = Math.max(0, (this.cool || 0) - dt); for (const q of this.dish?.p.lay || []) if (q.o) { q.o *= Math.max(0, 1 - dt * 7); if (Math.abs(q.o) < 0.4) delete q.o; } this.sync(); const d = this.dish, T = this.cur; if (d?.cat === 'cakepop') { const go = (v, to, k) => { v = v || 0; return Math.abs(to - v) < 0.004 ? to : v + (to - v) * Math.min(1, dt * k); }, dip = T?.kind === 'dunk' && this.key && d.p.stick; this.turn = go(this.turn, dip ? 1 : 0, 9); this.low = go(this.low, dip && this.hold && this.where === 'dish' ? 1 : 0, 16); }
    if (this.air != null && (this.air += dt / (d?.cat === 'tart' ? 0.4 : 0.72)) >= 1) { this.air = null; if (d?.cat === 'tart') { this.env.sfx('plop'); this.env.squish(); if (d.p.baked) this.env.burst(this.G.cx, this.G.cy + 20, '#f0cf94', 8, 80); } if (d?.cat === 'pancake' && d.p.flip && !d.p.baked) { this.env.sfx('slap'); this.env.squish(); this.env.burst(this.G.cx, this.G.cy, this.color(), 9, 90); this.env.flipped?.(d); } }
    if (this.hold && this.where === 'dish' && d && this.key && T?.kind === 'syrup' && this.prog < 1) this.drizzle(dt);
    if (this.apart) { this.apart = this.apart.map(v => v + dt); if (Math.min(...this.apart) > 1.2) this.apart = null; }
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
    const { dish: d, G: g, t } = this, T = this.cur; if (!d) return; if (d.cat === 'cakepop' && d.p.baked) this.pop(c, squish); const p = d.p, k = T?.kind, dunk = k === 'dunk' && this.hold ? clamp(d.dunk || 0) : 0, dip = k === 'dunk' && this.key;
    if (dip && d.cat !== 'cakepop') { const q = FLAVORS[this.key][1]; ell(c, g.cx, g.cy + 34 * g.s * 0.7, 72 * g.s, 40 * g.s, '#c3dfeb'); ell(c, g.cx, g.cy + 28 * g.s * 0.7, 68 * g.s, 36 * g.s, dark(q, 0.12)); ell(c, g.cx, g.cy + 24 * g.s * 0.7, 64 * g.s, 33 * g.s, q); }
    p.pour = k === 'pour' && this.hold && this.where === 'dish' && this.key && (d.fill || 0) < 1.14 ? { top: (g.top - g.cy) / g.s, t } : null;
    if (this.air != null && (d.cat === 'pancake' || d.cat === 'tart')) p.toss = this.air;
    if (this.apart) p.slit = this.apart.map(slide); if (this.knife) p.groove = this.knife;
    if (d.cat !== 'cakepop' || !p.baked) { c.save(); c.translate(g.cx, g.cy + dunk * 14); c.scale(1 + squish * 0.08, 1 - squish * 0.08); food(c, d.r, p, 0, 0, g.s * (dip ? 0.78 : 1)); c.restore(); } delete p.pour; delete p.toss; delete p.slit; delete p.groove;
    if (dip && d.cat !== 'cakepop') { const q = FLAVORS[this.key][1], y = g.cy + 24 * g.s * 0.7, rx = 64 * g.s, ry = 33 * g.s; c.beginPath(); c.ellipse(g.cx, y, rx, ry, 0, 0, Math.PI); c.ellipse(g.cx, y, rx, ry * (0.8 - 0.62 * dunk), 0, Math.PI, 0, true); c.closePath(); c.fillStyle = q; c.fill(); }
    const { z, dy } = zoomOf(d.cat, p), toY = v => (z < 1 ? (v - 44) * z + 44 + dy : v) * g.s + g.cy, toX = u => u * z * g.s + g.cx;
    for (const b of this.lost) { c.save(); c.globalAlpha = clamp(2 - b.t * 2); c.translate(toX(b.x), toY(b.y)); c.rotate(b.r); c.scale(z * g.s, z * g.s); this.piece(c, b.cat, b.k, d); c.restore(); }
    if (k === 'stamp' && !p.stamped) { const [x, y] = this.ring(), R = 43 * g.s; for (const [kk, w] of [['#fff', 11], ['#aab3c0', 6]]) { c.beginPath(); c.ellipse(x, y, R, R * 0.92, 0, 0, TAU); c.strokeStyle = kk; c.lineWidth = w; c.stroke(); } c.beginPath(); c.arc(x, y, 13 * g.s, 0, TAU); c.stroke(); }
    if (k === 'drop' && this.key) { const n = p.lay?.length || 0, wide = d.cat === 'layer' || d.cat === 'pancake', x = wide ? toX(this.sway() * 46) : g.cx + this.sway() * 60, yT = toY(topY(d.cat, n)), y = Math.max(g.top + 12, yT - 34 * z * g.s); c.save(); c.translate(x, y); c.scale(z * g.s, z * g.s); this.piece(c, d.cat, this.key === 'shell' || this.key === 'more' ? d.r.a : this.key, d); c.restore(); if (yT - y > 24) { c.setLineDash([3, 7]); line(c, [[x, y + 14], [x, wide ? y + 14 + (yT - y - 18) * 0.8 : yT - 4]], `rgba(67,18,31,${wide ? 0.28 : 0.35})`, 2.5); c.setLineDash([]); } }
    if ((k === 'pour' || k === 'dunk') && this.key) {
      const x = 296, H = Math.min(128, this.shelf.y - g.top - 58), y0 = g.top + H + 6, f = k === 'pour' ? d.fill || 0 : d.dunk || 0, lv = q => y0 - clamp(q, 0, 1.14) / 1.14 * H, tol = 0.085 * this.env.tol(), kk = FLAVORS[this.key][1];
      rr(c, x - 14, y0 - H - 5, 28, H + 10, 14, '#fff'); rr(c, x - 9, y0 - H, 18, H, 9, '#f6dfe4'); const top = this.env.brim?.() || 0, hi = top ? Math.min(1, top + 0.045) : 0.86 + tol, lo = top ? top - 0.045 : 0.86 - tol; rr(c, x - 9, lv(hi), 18, lv(lo) - lv(hi), 4, '#ff6f91'); if (f > 0.03) { c.globalAlpha = 0.9; rr(c, x - 6, lv(f), 12, y0 - lv(f), 6, kk); c.globalAlpha = 1; } line(c, [[x - 17, lv(f)], [x + 17, lv(f)]], INK, 3.5);
    }
    if ((k === 'paint' || k === 'syrup') && this.busy) { // a little jug above the finger
      const q = this.color(), x = this.lx, z = g.s * 0.7, y = k === 'syrup' ? toY(topY('pancake', p.lay.length) + 2) : this.ly; line(c, [[x, y - 40 * z], [x, y]], dark(q, 0.12), 6 * z); line(c, [[x, y - 40 * z], [x, y]], q, 4.4 * z); ell(c, x, y, 7 * z, 4 * z, light(q, 0.25)); c.save(); c.translate(x + 17 * z, y - 52 * z); c.rotate(-0.5); c.scale(z, z); c.beginPath(); c.ellipse(20, 2, 9, 11, 0, 0, TAU); c.strokeStyle = '#c3dfeb'; c.lineWidth = 5; c.stroke(); rr(c, -17, -15, 36, 34, 9, '#c3dfeb'); poly(c, [[-15, -15], [-25, -13], [-15, -2]], '#c3dfeb'); rr(c, -13, -8, 28, 23, 6, q); ell(c, 1, -14, 17, 4, '#eef8fc'); rr(c, -11, -5, 4, 15, 2, light(q, 0.5)); c.restore();
    }
    if (k === 'smear' && this.busy) { // the icing goes on with a spatula
      const q = this.color(), z = g.s * 0.72, a = clamp((this.lx - g.cx) / (g.s * 90), -0.5, 0.5); c.save(); c.translate(this.lx, this.ly); c.rotate(0.5 + a); c.scale(z, z); rr(c, -4.6, -76, 9.2, 40, 4.6, '#a8563c'); rr(c, -4.6, -76, 6, 40, 3, '#d07a55'); rr(c, -3, -40, 6, 14, 2, '#aab3c0'); rr(c, -8, -31, 16, 36, 7, '#cfd9e2'); rr(c, -6, -29, 4, 30, 2, '#f2f8fb'); ell(c, 0, 1, 11, 7.4, dark(q, 0.16)); ell(c, 0, -1, 10.6, 7, q); ell(c, -3, -3.4, 4, 1.8, light(q, 0.5), -0.2); c.restore();
    }
    if (k === 'slice') {
      if (!this.busy) { if (p.pan) return; const dn = !p.cv, m = (SLAB.y0 + SLAB.y1) / 2, P = dn ? [[0, SLAB.y0 - 7], [0, SLAB.y1 + SLAB.h + 5]] : [[-SLAB.x - 9, m], [SLAB.x + 9, m]]; c.setLineDash([1, 7.5]); line(c, P.map(q => this.at(q)), 'rgba(67,18,31,.5)', 5); line(c, P.map(q => this.at(q)), '#fff', 3.2); c.setLineDash([]); }
      else if (this.knife) { const z = g.s * 0.8, dn = this.knife.length < 2 || this.span(this.knife, 1) >= this.span(this.knife, 0); c.save(); c.translate(this.lx, this.ly); c.rotate(dn ? 0.5 : 0.95); c.scale(z, z); rr(c, -5.6, -80, 11.2, 34, 5.4, '#7c2f3c'); rr(c, -5.6, -80, 7, 34, 3.6, '#a8475a'); for (const v of [-71, -57]) ell(c, 0, v, 1.7, 1.7, '#f3d9c6'); c.beginPath(); c.moveTo(-6, -48); c.lineTo(6, -48); c.lineTo(6, -8); c.quadraticCurveTo(5, 0, 0, 1); c.quadraticCurveTo(-6, -6, -6, -14); c.closePath(); c.fillStyle = '#d5dfe8'; c.fill(); rr(c, 2.4, -46, 3.6, 38, 1.8, '#a9b7c6'); rr(c, -4, -44, 2.4, 30, 1.2, '#fff'); c.restore(); }
    }
    if (k === 'crimp' && this.air == null) { CRIMPS.forEach(([x, y], i) => { if (!((p.crimp | 0) >> i & 1)) { ell(c, toX(x), toY(y), 3, 3, 'rgba(67,18,31,.5)'); ell(c, toX(x), toY(y), 1.9, 1.9, '#fff'); } }); if (this.busy) this.fork(c, this.lx, this.ly, g.s * 0.9); }
    if (k === 'twist' && p.rolled >= 1 && !(p.twist >= 1)) this.guide(c);
    if ((k === 'paint' || k === 'smear' || k === 'jam' || k === 'crimp' || k === 'syrup' || k === 'twist' || CIRCLES.includes(k) || RUBS.includes(k)) && this.key) {
      const y = this.shelf.y - 46; rr(c, g.cx - 74, y, 148, 13, 6.5, '#fff'); rr(c, g.cx - 71, y + 3, Math.max(7, 142 * this.prog), 7, 3.5, '#ff6f91'); if (this.trail.length > 1) { c.globalAlpha = 0.45; line(c, this.trail, '#fff', 13); c.globalAlpha = 1; }
      if (k === 'roll' && this.prog < 1) { const y = this.hold ? clamp(this.ly, g.cy - 60, g.cy + 60) : g.cy; rr(c, g.cx - 92, y - 5, 184, 10, 5, '#8d4f2c'); rr(c, g.cx - 66, y - 13, 132, 26, 11, '#c98a55'); rr(c, g.cx - 60, y - 9, 120, 6, 3, '#e4b184'); }
    }
    if (this.key && !this.hold && this.idle > 0.9 && this.prog < 1 && k !== 'place' && k !== 'mixin') this.ghost(c, k);
  }
  fork(c, x, y, z) { c.save(); c.translate(x, y); c.rotate(0.55); c.scale(z, z); rr(c, -3, -66, 6, 42, 3, '#7c2f3c'); rr(c, -3, -66, 3.6, 42, 1.8, '#a8475a'); rr(c, -7, -26, 14, 15, 5, '#aab3c0'); rr(c, -7, -27, 13, 14, 5, '#d5dfe8'); for (const q of [-5.6, -1.7, 2.2]) { rr(c, q, -16, 3, 16, 1.5, '#aab3c0'); rr(c, q, -17, 2.2, 16, 1.1, '#e6edf3'); } c.restore(); }
  // the way still to go when a pretzel is twisted: dots, a big one where the dough is now, and one arrow ahead of it
  guide(c) {
    const { G: g, t } = this, i = Math.round((this.dish.p.twist || 0) * (TWIST.length - 1)), at = j => [g.cx + TWIST[j][0] * g.s, g.cy + TWIST[j][1] * g.s]; for (let j = i + 6; j < TWIST.length; j += 6) ell(c, ...at(j), 2.9, 2.9, INK), ell(c, ...at(j), 1.7, 1.7, '#fff');
    const [x, y] = at(i), r = (10 + Math.sin(t * 5) * 1.5) * g.s * 0.8; ell(c, x, y, r + 3, r + 3, '#fff'); ell(c, x, y, r, r, '#ff6f91'); const [a, b] = at(Math.min(TWIST.length - 1, i + 6)), k = Math.atan2(b - y, a - x), C = Math.cos(k), Z = Math.sin(k), P = (u, v) => [x + u * C - v * Z, y + u * Z + v * C]; poly(c, [P(-3, -4.5), P(5, 0), P(-3, 4.5)], '#fff');
  }
  // a baked cake pop on the bench: in its mold with the stick coming, or held by the stick over a bowl of coating
  pop(c, squish) {
    const { dish: d, G: g, t } = this, T = this.cur, p = d.p, dip = T?.kind === 'dunk' && this.key && p.stick, e = this.turn || 0, sc = g.s * lerp(p.stick ? 1 : POP, POP, e), z = g.s * POP, deep = (60 * 0.8 * clamp(d.dunk || 0) + 3) * z, Y = g.cy + 25 * g.s;
    const free = g.cy + (p.stick ? BALL * g.s : (BALL + 15) * z), held = lerp(Y - (30 + 9) * z + Math.sin(t * 2.6) * 1.5, Y + deep - 30 * z, this.low || 0), y = dip ? lerp(free, held, e) : lerp(free, g.cy - 6 * g.s, e), q = dip && this.color(), soak = dip ? y + 30 * z - Y : 0;
    if (dip) { ell(c, g.cx, Y + 12 * g.s, 56 * g.s, 27 * g.s, '#a9cbd9'); ell(c, g.cx, Y + 7 * g.s, 56 * g.s, 27 * g.s, '#c3dfeb'); ell(c, g.cx, Y + 1.5 * g.s, 54 * g.s, 23 * g.s, '#eef8fc'); ell(c, g.cx, Y + 2 * g.s, 49 * g.s, 19 * g.s, dark(q, 0.16)); ell(c, g.cx, Y + 3 * g.s, 48 * g.s, 18 * g.s, q); ell(c, g.cx - 25 * g.s, Y - 5 * g.s, 9 * g.s, 2.4 * g.s, light(q, 0.45), -0.35); }
    const w = soak > 0 ? Math.sqrt(Math.max(0, (30 * z) ** 2 - (30 * z - soak) ** 2)) + 2 : 0; if (w) { const u = (t * 1.5) % 1; c.globalAlpha = 1 - u; c.beginPath(); c.ellipse(g.cx, Y, w + 5 + u * 12, (w + 5 + u * 12) * 0.34, 0, 0, TAU); c.strokeStyle = light(q, 0.5); c.lineWidth = 2.4; c.stroke(); c.globalAlpha = 1; }
    c.save(); if (soak > 0) { c.beginPath(); c.rect(0, 0, 390, Y); c.ellipse(g.cx, Y, w, w * 0.34, 0, 0, Math.PI); c.clip(); }
    c.translate(g.cx, y); c.scale(1 + squish * 0.08, 1 - squish * 0.08); c.rotate(Math.PI * e); p.hang = e > 0.3; food(c, d.r, p, 0, -BALL * sc, sc); delete p.hang; c.restore();
    if (w) { c.beginPath(); c.ellipse(g.cx, Y, w, w * 0.34, 0, 0.05, Math.PI - 0.05); c.strokeStyle = light(q, 0.35); c.lineWidth = 3.4; c.stroke(); }
    // the stick, on its way in. The part already inside the cake is out of sight
    if (T?.kind === 'poke' && !p.stick) {
      const o = this.poke, tip = free - 30 * z - 10 * z, u = o ? o.u : 0, x = g.cx + u * z, top = free - Math.sqrt(Math.max(0, 1 - (u / 31) ** 2)) * 30 * z + 2, a = tip + (o ? o.v * z : Math.sin(t * 3) * 3), H = 42 * z, end = o?.in ? Math.min(a, top + 3 * z) : a, y0 = Math.max(a - H, g.top + 2); rr(c, x - 3 * z, y0, 6 * z, end - y0, 3 * z, '#cfc0c6'); rr(c, x - 3 * z, y0, 4.3 * z, end - y0, 2.1 * z, '#fffdfb');
      if (o?.in) ell(c, x, end, 5.4 * z, 1.9 * z, 'rgba(67,18,31,.3)'); else { c.setLineDash([3, 6]); line(c, [[x, a + 4], [x, top - 2]], 'rgba(67,18,31,.35)', 2.4); c.setLineDash([]); ell(c, g.cx, free - 29 * z, 5 * z, 2 * z, 'rgba(224,64,91,.75)'); }
    }
  }
  piece(c, cat, k, d) { const kk = FLAVORS[k]?.[1] || (k?.[0] === '#' ? k : '#f0cf94'); if (cat === 'sundae') { ell(c, 0, 0, 19, 18, kk); ell(c, -6, -7, 6, 3.6, light(kk, 0.5), -0.5); } else if (cat === 'macaron') { ell(c, 0, 5, 37, 5, light(kk, 0.2)); c.beginPath(); c.moveTo(-37, 4); c.bezierCurveTo(-40, -22, 40, -22, 37, 4); c.fillStyle = kk; c.fill(); } else if (cat === 'pancake') { const g = toast(mix(kk, '#d99a4e', 0.45), 1); ell(c, 0, 9, 41, 12.5, dark(g, 0.14)); ell(c, 0, 6.6, 41, 12.5, light(kk, 0.26)); ell(c, 0, 0, 41, 12.5, light(mix(g, kk, 0.5), 0.14)); ell(c, 0, 0, 34, 9.8, g); } else { rr(c, -38, -9, 76, 20, 5, mix(kk, '#3a0d1c', 0.14)); rr(c, -38, -9, 76, 15, 5, kk); } }
  // a little fingertip that shows the gesture if she is not sure
  ghost(c, k) {
    const g = this.G, t = this.t % 1.5 / 1.5; let x = g.cx, y = g.cy; if (k === 'swirl') { x += Math.cos(t * TAU) * 46; y += Math.sin(t * TAU) * 40; } else if (k === 'roll') y += Math.sin(t * TAU) * 48; else if (k === 'twist') { const n = TWIST.length - 1, i = Math.round((this.dish.p.twist || 0) * n), q = TWIST[Math.min(n, i + Math.round(t * 44))]; x += q[0] * g.s; y += q[1] * g.s; } else if (k === 'flick') { const u = clamp((t - 0.25) / 0.3); y += lerp(26, -52, u * u); } else if (k === 'syrup') { x += Math.sin(t * TAU) * 42; y = g.cy - 12 * g.s; } else if (k === 'poke') y += lerp(-44, 14, Math.min(1, t * 1.25)); else if (k === 'slice') { const u = clamp(t / 0.75), e = u * u * (3 - 2 * u), m = (SLAB.y0 + SLAB.y1) / 2, dn = !this.dish.p.cv; [x, y] = this.at(dn ? [0, lerp(SLAB.y0 - 7, SLAB.y1 + 10, e)] : [lerp(-SLAB.x - 9, SLAB.x + 9, e), m]); } else if (k === 'crimp') { const L = CRIMPS.filter((_, i) => !((this.dish.p.crimp | 0) >> i & 1)), q = L[Math.min(L.length - 1, Math.floor(t * Math.min(L.length, 14)))]; if (!q) return; x += q[0] * g.s; y += q[1] * g.s; } else if (this.dish.cat === 'tart' && (k === 'jam' || k === 'smear')) { x += Math.sin(t * TAU * 2) * 30 * g.s; y += lerp(-20, 17, t) * g.s; } else if (k === 'paint' || k === 'smear') { x += Math.sin(t * TAU * 2) * 40; y += lerp(-34, 34, t); } else if (RUBS.includes(k)) x += Math.sin(t * TAU) * 60; else if (k === 'swipe') { x += lerp(-46, 46, t); y += lerp(30, -30, t); } else if (k === 'stamp') { const q = 1 - clamp(t / 0.6); x += 34 * q; y += 20 * q; } else if (['pour', 'dunk', 'scoop', 'fill', 'drop', 'crust', 'lid'].includes(k)) y += 22 + Math.sin(t * TAU) * 4; else return;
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
      else if (this.tab === 'lay' || ((this.tab === 'shell' || this.tab === 'more') && !this.cur.solo)) { name = FLAVORS[k][0]; c.save(); c.translate(x, y); c.scale(0.78, 0.78); this.piece(c, d.cat, k, d); if (d.cat === 'layer') { c.translate(0, 19); this.piece(c, 'layer', k, d); } c.restore(); }
      else if (this.cur.solo && k !== 'cream') { name = { cut: 'Cutter', lat: 'Pastry strips', roll: 'Rolling pin', knead: 'Hands', score: 'Knife', slice: 'Knife', shell: 'Shell', poke: 'Stick', rope: 'Hands', twist: 'Twist', flip: 'Spatula', more: 'Pancake', lid: 'Pastry lid', crimp: 'Fork' }[k]; rr(c, x - 31, y - H / 2, 62, H, 16, '#fff3ee'); this.tool(c, k, x, y, d); }
      else { const isTop = this.tab === 't' || this.tab === 'm'; name = (isTop ? TOPPINGS : FLAVORS)[k][0]; jar(c, k, isTop, x, y, w * 0.84, H); }
      const ice = d && this.env.iced?.(k); if (ice) frost(c, x - w / 2 + 4, S.y + 11, w - 8, H + 6, ice + 1, this.t); if (d && this.env.fits?.(k, this.tab)) star(c, x + 26, S.y + 19, 9, '#ffd23e');
      const col = on || glow(k) ? INK : '#fff', nm = name.split(' '), two = nm.length > 1 && name.length > 10, m = Math.ceil(nm.length / 2), ly = S.y + 16 + H; if (two) { text(c, nm.slice(0, m).join(' '), x, ly + 5, 11.5, col, { max: w - 4 }); text(c, nm.slice(m).join(' '), x, ly + 16, 11.5, col, { max: w - 4 }); } else text(c, name, x, ly + 9, 12.5, col, { max: w - 4 });
    });
    if (this.maxScroll()) for (const [x, dir, on] of [[9, -1, this.scroll > 4], [381, 1, this.scroll < this.maxScroll() - 4]]) if (on) { ell(c, x, y, 13, 13, 'rgba(67,18,31,.72)'); poly(c, [[x - dir * 3, y - 6], [x + dir * 5, y], [x - dir * 3, y + 6]], '#fff'); }
  }
  tool(c, k, x, y, d) {
    if (k === 'cut') { for (const [r, w] of [[19, 5], [7, 4]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = '#aab3c0'; c.lineWidth = w; c.stroke(); } }
    if (k === 'lat') for (const q of [-9, 9]) { line(c, [[x + q, y - 19], [x + q, y + 19]], '#eebf7a', 7); line(c, [[x - 19, y + q], [x + 19, y + q]], '#f3cf92', 7); }
    if (k === 'roll') { line(c, [[x - 25, y + 14], [x + 25, y - 14]], '#8d4f2c', 6); line(c, [[x - 15, y + 8.5], [x + 15, y - 8.5]], '#c98a55', 16); }
    if (k === 'twist') food(c, { cat: 'pretzel', a: d.main || 'plain', b: '', t: '' }, { baked: 0.01, rolled: 1, twist: 1 }, x, y + 1, 0.5);
    if (k === 'knead' || k === 'rope') { ell(c, x - 9, y + 2, 11, 13, '#f3c9a5', 0.3); ell(c, x + 9, y + 2, 11, 13, '#f3c9a5', -0.3); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) ell(c, x + q * (5 + i * 5), y - 12 + i * 2, 3.4, 7, '#f3c9a5', q * i * 0.12); }
    if (k === 'score' || k === 'slice') { line(c, [[x - 18, y + 16], [x - 8, y + 6]], '#8d4f2c', 8); poly(c, [[x - 9, y + 1], [x + 20, y - 21], [x + 16, y - 5], [x - 4, y + 8]], '#cfd6df'); }
    if (k === 'poke') for (const [q, a] of [[-9, -0.3], [9, 0.3], [0, 0]]) { c.save(); c.translate(x + q, y); c.rotate(a); rr(c, -3.4, -21, 6.8, 42, 3.4, '#cfc0c6'); rr(c, -3.4, -21, 4.8, 42, 2.4, '#fffdfb'); c.restore(); }
    if (k === 'crimp') this.fork(c, x - 14, y + 23, 0.78);
    if (k === 'lid') { rr(c, x - 21, y - 13, 42, 30, 6, '#dcae6a'); rr(c, x - 21, y - 15, 42, 30, 6, '#f6dcae'); for (const q of [-10, 0, 10]) for (const w of [-6, 5]) ell(c, x + q, y + w, 1.5, 1.4, '#cf9f5c'); }
    if (k === 'more') { c.save(); c.translate(x, y + 1); c.scale(0.6, 0.6); this.piece(c, 'pancake', d.r.a, d); c.restore(); }
    if (k === 'flip') { c.save(); c.translate(x, y); c.rotate(0.62); rr(c, -3, -1, 6, 24, 3, '#7c2f3c'); rr(c, -3, -1, 3.4, 24, 1.7, '#a8475a'); rr(c, -11, -23, 22, 23, 5, '#aab3c0'); rr(c, -11, -24, 22, 22, 5, '#d5dfe8'); for (const q of [-5, 0, 5]) rr(c, q - 1.3, -19, 2.6, 13, 1.3, '#8f98a6'); c.restore(); }
    if (k === 'shell') { c.save(); c.translate(x, y + 5); c.scale(0.62, 0.62); this.piece(c, 'macaron', d.r.a, d); c.restore(); }
  }
  get help() { const T = this.cur; if (!this.dish) return ''; if (!T) return ''; if (!this.key) return T.kind === 'shape' ? 'Pick a shape' : T.kind === 'stamp' ? 'Ready for the fryer' : `Pick from ${T.name.toLowerCase()}`; return HELP[T.kind] || ''; }
}
