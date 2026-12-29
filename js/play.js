// The play screen: customers and ovens on top, the workbench below. Draws the shift and turns fingers into actions.
import { TAU, clamp, lerp, ease, INK, DISPLAY, ell, rr, text, line, poly, light, dark, mix, heart, coin, star } from './draw.js';
import { CATS, RECIPES } from './recipes.js';
import { S, dayNow, tally, up } from './store.js';
import { Shift } from './shift.js';
import { Bench } from './bench.js';
import { describe, isEmpty } from './kitchen.js';
import { food, icon } from './art-food.js';
import { person, airOf, bare } from './art-people.js';
import { hazardOf } from './shops.js';
import { topping } from './art-food.js';
import { lim, hash, sway, ring, hold } from './motion.js';
import { alive, shopBack, counterFront, valance, lights, Drift, RAINBOW } from './scene.js';
import { sfx, setTune, grumble, kitchen, hurried } from './audio.js';
import { gull, frost, dragon, gong, saucer, rock } from './art-towns.js';
import { check, stickerPic } from './stickers.js';
import { says } from './synth.js';
import { Nap, voice } from './pet.js';
import { GOODS, inBag, have, bag } from './goodies.js';
import { tag, dress, hat, nibbles, calm } from './dayart.js';

const hop = u => Math.min(1, u / 0.07) + (u < 0.9 ? Math.sin(Math.PI * u / 0.9) * 1.1 : u < 1.3 ? Math.sin(Math.PI * (u - 0.9) / 0.4) * 0.16 : 0); // how a tart jumps out of the toaster, and lands
const W = 390, SHELF = 98, LATE = ['cakepop', 'waffle', 'pretzel', 'brownie', 'muffin', 'pancake', 'tart'];
export class Play {
  constructor(view, opts) {
    this.view = view; this.opts = opts; this.fx = []; this.words = []; this.fly = []; this.says = []; this.squish = 0; this.t = 0; this.coinShown = 0; this.bump = 0; this.shakeT = 0; this.banner = null; this.paused = false; this.mode = opts.mode;
    this.shift = new Shift({ ...opts, emit: (e, a, b, x) => this.on(e, a, b, x), onOffer: opts.onOffer && ((o, cb) => { this.freeze(); opts.onOffer(o, ok => { this.thaw(); cb(ok); }); }) }); const s = this.shift, cats = [...new Set([...s.menu, ...(s.tale ? [s.tale.r] : [])].map(r => r.cat))];
    this.bench = new Bench({ dish: () => s.bench, shelf: c => s.pantry[c] || { a: [], b: [], t: [] }, free: false, tol: () => s.tol, hint: () => s.hint(), bases: cats.flatMap(c => (c === 'drink' ? ['drink:glass', 'drink:mug'] : [c])), look: (c, sh) => s.menu.find(r => r.cat === c && (!sh || r.shape === sh)) || RECIPES.find(r => r.cat === c && (!sh || r.shape === sh)), start: k => { const [c, sh] = k.split(':'); sfx('pick'); s.start(c, sh || ''); s.suit(); }, sfx, burst: (...q) => this.burst(...q), squish: (v = 1) => { this.squish = v; }, word: (...q) => this.word(...q), score: q => s.score(q, 'bench'), flipped: d => { if (s.bench === d && !s.over && s.ovens.some((q, i) => !q && !s.fires[i] && !s.ice?.[i])) s.bake(); } });
    this.drift = new Drift(opts.look, 14); this.layout(); this.song = kitchen(); setTune(this.song); this.won = []; this.gullAt = null; this.nap = new Nap(s); this.kit = { sfx, topping, food, person }; if (this.mode === 'day' && s.plan.ev.id !== 'normal') this.banner = { s: s.plan.ev.name + '!', t: -0.5 };
  }
  layout() {
    const { H, st, sb, scale } = this.view, bh = clamp((H - st - sb) * 0.5, 352, 440), L = (this.L = {}); L.bench = H - sb - bh; L.rail = L.bench - 80; L.counter = L.rail - 12; L.top = st + 50; L.shelf = H - sb - SHELF;
    const top = L.bench + 56, low = L.shelf - 44, room = low - top; this.G = { cx: 190, cy: top + room * 0.52, s: clamp(room / 112, 0.95, 1.75), top }; this.bench.layout(this.G, { y: L.shelf, h: SHELF });
    this.back = shopBack(W, L.top, L.counter, scale, this.opts.look); this.ph = clamp((L.counter - L.top) * 0.52, 84, 160); // Serve, Oven and Bin share the whole right side, from under the ticket to the shelf, as far apart as they can be. The Bin is the smallest and the furthest away.
    // The plates are on the left, and under them the bag with goodies, when she brought one
    this.fuseAt = [346, L.top + 66]; const y0 = top + 24, end = L.shelf - 58, big = clamp((end - y0) / 6, 20, 25); this.btn = { serve: [354, y0, big], bake: [354, (y0 + end) / 2 - 1, big], bin: [357, end + 2, big - 5] };
    this.bagged ??= this.shift.goodies && inBag().length > 0; const tall = end - y0 > 140, n = this.bagged && tall ? 3 : 2, gap = Math.min(54, (end - y0) / n); this.plates = [0, 1, 2].map(i => [33, y0 + i * gap]); this.R = Math.min(24, gap / 2 - 2); this.btn.bag = !this.bagged ? null : tall ? [33, y0 + 3 * gap + 1, Math.min(21, this.R)] : [84, end + 2, 18]; // on a short screen it goes beside the last plate instead
  }
  slotX(i) { const n = this.shift.slots; return W / n * (i + 0.5); }
  // how somebody comes and goes: the steps bob up and down, a little sway to a stop, and a small step back before leaving. Only for the eye, taps go by the place in line
  stroll(g) { const x = this.gx(g), left = g.slot < this.shift.slots / 2 ? 1 : -1, a = g.t, come = g.state === 'come', go = g.state === 'leave'; const v = come ? 1 - lim(a / 0.5) ** 2 : go ? lim((a - 0.5) / 0.15) : 0, own = hash(String(g.g.id).length * 31 + g.slot, 2); return [x + left * (come || g.state === 'wait' ? ring((come ? a : a + 0.55) - 0.42, 1.7, 6) * 5 : go ? hold(a - 0.34, 0.14, 0.04, 0.12) * 4 : 0), Math.abs(Math.sin(x / (15 + own * 6))) * (3.5 + own * 2) * v]; }
  gx(g) { const x = this.slotX(g.slot); if (g.state === 'come') return lerp(g.slot < this.shift.slots / 2 ? -60 : W + 60, x, ease(clamp(g.t / 0.55))); if (g.state === 'leave' && g.t > 0.5) return lerp(x, g.slot < this.shift.slots / 2 ? -80 : W + 80, ((g.t - 0.5) / 0.65) ** 2); return x; }
  bubbles(g) {
    const sw = W / this.shift.slots - 6, n = g.items.length, per = n > 3 ? 3 : n === 3 && sw < 118 ? 2 : n, rows = []; for (let k = n; k > 0; k -= per) rows.push(Math.min(per, k)); const z = Math.min(rows[0] === 1 ? 56 : 50, (sw - 6) / rows[0], 92 / rows.length), x = this.slotX(g.slot), y1 = this.L.counter - this.ph * 1.06 - 20, out = [];
    let i = 0; rows.forEach((m, r) => { for (let k = 0; k < m; k++) out.push({ it: g.items[i++], x: x + (k - (m - 1) / 2) * z, y: Math.max(this.L.top + 28 + z / 2, y1 - z / 2 - (rows.length - 1) * z) + r * z, z }); });
    return { list: out, w: rows[0] * z + 8, h: rows.length * z + 8, x, y: out[0].y - z / 2 - 4 };
  }
  ovenX(i) { const n = this.shift.ovens.length, w = Math.min(112, 378 / n); return { x: W / 2 + (i - (n - 1) / 2) * w, w: w - 6 }; }
  get busy() { return this.bench.busy && !!this.shift.bench; }

  // ---- Pip steps in. The clock stops while there is something to read.
  freeze() { this.frozen = (this.frozen || 0) + 1; this.bench.up(true); }
  thaw() { this.frozen = Math.max(0, this.frozen - 1); }
  tip(id, x, y, w, h) { if (!this.opts.onTip || S.seen['t_' + id]) return false; this.freeze(); const k = this.view.k; this.opts.onTip(id, x == null ? null : { x: x * k, y: y * k, w: w * k, h: h * k }, () => this.thaw()); return true; }
  lessons() {
    const s = this.shift, L = this.L, G = this.G, d = s.bench, h = s.hint(), box = q => [q[0] - q[2], q[1] - q[2], q[2] * 2, q[2] * 2 + 6]; if (this.frozen || !this.opts.onTip || s.over) return;
    if (s.ticket && this.tip('ticket', 6, L.bench + 5, 378, 50)) return; if (h?.base && this.tip('base', 4, L.shelf + 4, 382, SHELF - 8)) return;
    if (d && (s.guided() || LATE.includes(d.cat)) && d.cat !== 'cupcake' && !S.seen['c_' + d.cat] && this.tip('how_' + d.cat, G.cx - 74, G.top, 148, L.shelf - G.top - 36)) return;
    if (h?.tab === 'a' && this.tip('a', 4, L.shelf - 30, 382, SHELF + 24)) return; if (h?.act === 'oven' && this.tip('oven', ...box(this.btn.bake))) return; if (h?.tab === 'b' && d.cat === 'cupcake' && this.tip('b', 4, L.shelf - 30, 382, SHELF + 24)) return; if (h?.tab === 't' && this.bench.tab === 't' && this.tip('t', 4, L.shelf - 30, 382, SHELF + 24)) return; if (h?.act === 'serve' && this.tip('serve', ...box(this.btn.serve))) return;
    const i = s.ovens.findIndex(q => q && q.oven.t >= q.oven.dur); if (i >= 0 && this.tip('lift', this.ovenX(i).x - this.ovenX(i).w / 2, L.rail, this.ovenX(i).w, 74)) return;
    if (s.stat.items === 1 && this.tip('free')) return; if (s.stat.items >= 2 && this.tip('bin', ...box(this.btn.bin))) return;
    if (S.learn > 0 && !s.cozy && s.stat.items && this.tip('hearts', 10, L.top + 1, s.maxLives * 17 + 14, 20)) return; if (S.learn > 0 && s.stat.items >= 2 && d && this.tip('park', this.plates[0][0] - this.R, this.plates[0][1] - this.R, this.R * 2, this.plates[2][1] - this.plates[0][1] + this.R * 2)) return;
    if (this.btn.bag && s.stat.served && this.tip('goodies', ...box(this.btn.bag))) return;
    if (s.ticket?.o.chips.length && this.tip('chips', 6, L.bench + 5, 378, 50)) return;
  }

  // the pet lies on the counter between the last two places, small enough to look over
  get petAt() { return [this.slotX(this.shift.slots - 1) - W / this.shift.slots / 2, this.L.counter + 5]; }
  friend(c, dt) { const N = this.nap, [x, y] = this.petAt, e = N.update(this.shift.over ? 0 : dt); if (e === 'home') sfx(voice(N.g)); if (e === 'found') { sfx('bell'); this.tip('petcoin', x - 36, y - 74 - N.lift * 0.4, 72, 80 + N.lift * 0.4); } N.draw(c, x, y, 0.4, W - x + 44); }
  petted(x, y) { const at = this.petAt, by = this.nap.where(W - at[0] + 44), a = at[0] + by[0], b = at[1] + by[1], gold = this.nap.has || this.nap.paid, up = this.nap.lift * 0.2; if (Math.hypot(x - a, y - (b - (gold ? 30 : 16) - up)) > (gold ? 36 : 24) + up) return false; const r = this.nap.tap(); if (!r) return false; if (r.coins) { sfx('coin'); this.shift.stat.coins += r.coins; tally('petcoins', r.coins); tally('petfinds'); this.look4 = true; this.word('+' + r.coins, a, b - 52 - up * 2, '#b06a00', 26); this.burst(a, b - 40 - up, ['#ffd23e', '#fff2b0', '#ff9db0'], 14, 150); } if (r.trick) sfx(voice(this.nap.g)); if (!r.coins && !this.nap.dead && !this.nap.paid) { for (let i = 0; i < 3; i++) this.word('♥', a - 14 + i * 14, b - 34 - i * 6, '#e0405b', 17); } return true; }

  // ---- fingers
  down(x, y) {
    const s = this.shift, L = this.L, near = ([a, b, z = this.R], r = z + 4) => Math.hypot(x - a, y - b) <= r; if (this.paused || this.frozen || s.over) return;
    if (y < L.top && x > W - 58) return this.opts.onPause(); const hit = () => { this.ate = { x, y, until: this.t + 0.4 }; }; if (s.dark && near(this.fuseAt, 46)) { hit(); return s.fuse(); }
    if (s.parade && near(this.gongAt, 50)) { hit(); return s.shine(); } if (s.gull && this.gullAt && (near([this.gullAt.x, this.gullAt.y], 42) || near([Math.min(W - 36, this.gullAt.x + 26), this.gullAt.y - 42], 26))) { hit(); return s.shoo(); }
    if (s.rocks) { let b = null, bd = 46; for (const k of s.rocks.list) { const [a, q] = this.rockAt(k), v = Math.hypot(a - x, q - y); if (v < bd) { bd = v; b = k; } } if (b) { hit(); return s.smash(b); } }
    if (s.haz && hazardOf(s.haz.id).tap?.(this, s.haz, x, y)) { hit(); this.look4 = true; return; }
    // the tap after the last one was meant for the same thing, not for what stands behind it
    if (this.ate && this.t < this.ate.until && Math.hypot(x - this.ate.x, y - this.ate.y) < 46) return;
    if (s.ice && y >= L.rail - 14 && y < L.bench) { const i = s.ice.findIndex((n, k) => n && Math.abs(this.ovenX(k).x - x) <= this.ovenX(k).w / 2 + 3); if (i >= 0) return s.chip(i); }
    if (y >= L.bench) {
      if (y < L.shelf - 34) { if (near(this.btn.serve)) return s.serve(); if (near(this.btn.bake)) return s.bake(); if (near(this.btn.bin)) return s.bin(); if (this.btn.bag && near(this.btn.bag)) return this.open(); const i = this.plates.findIndex(q => near(q)); if (i >= 0) { if (s.swap(i)) { sfx('tap'); s.suit(); } return; } if (y < L.bench + 54) { if (s.ticket) { const list = s.guests.filter(g => g.state === 'wait').flatMap(g => g.items.filter(q => !q.done)), n = list.indexOf(s.ticket); s.pin((s.picked = list[(n + 1) % list.length])); } return; } }
      this.bench.down(x, y); return;
    }
    const under = i => Math.abs(this.ovenX(i).x - x) <= this.ovenX(i).w / 2 + 3;
    if (y >= L.rail - 24) { const i = s.ovens.findIndex((q, k) => under(k) && (y >= L.rail - 6 || s.fires[k] || (q && q.oven.t >= q.oven.dur))); if (i >= 0) { if (s.fires[i]) return s.douse(i); if (this.chipped?.i === i && this.t < this.chipped.until) return; if (s.ovens[i]) { const quiet = this.busy; if (s.take(i, quiet)) { if (!quiet) s.suit(); } else if (quiet) sfx('wrong'); return; } if (s.bench && !this.busy && !(this.calmOven?.i === i && this.t < this.calmOven.until)) return s.bake(); if (s.bench) return; } if (y >= L.rail - 6) return; }
    if ((this.nap.has || this.nap.paid) && this.petted(x, y)) return; let best = null, bd = 1e9; for (const g of s.guests) if (g.state !== 'leave') for (const b of this.bubbles(g).list) { const d = Math.hypot(b.x - x, b.y - y); if (!b.it.done && d < bd && d < b.z * 0.8) { bd = d; best = b.it; } }
    if (!best && this.petted(x, y)) return;
    if (!best) { const g = s.guests.find(q => q.state !== 'leave' && Math.abs(this.slotX(q.slot) - x) < W / s.slots / 2); if (g) best = g.items.find(i => !i.done); }
    if (best) { sfx('tap'); s.pin((s.picked = best)); }
  }
  // the clock stands still while she picks something from the bag
  open() { if (!this.opts.onBag) return; sfx('tap'); this.freeze(); this.opts.onBag(this.shift, k => { this.thaw(); if (k) this.shift.use(k); }); }
  move(x, y) { if (!this.paused && !this.frozen) this.bench.move(x, y); }
  up(off) { this.bench.up(off); }

  // ---- things that happen
  word(s, x, y, k, size = 26) { this.words.push({ s, x, y, k, size, t: 0 }); if (this.words.length > 14) this.words.shift(); }
  speak(g, s, k = INK) { this.says = this.says.filter(q => q.g !== g); this.says.push({ g, s, k, t: 0 }); }
  burst(x, y, k, n = 8, v = 110) { if (S.set.calm) n = Math.ceil(n / 3); if (this.fx.length < 260) for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (0.4 + Math.random() * 0.8); this.fx.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 50, k: Array.isArray(k) ? k[i % k.length] : k, r: 2 + Math.random() * 3.4, t: 0, l: 0.45 + Math.random() * 0.4 }); } }
  on(e, a, b, z) {
    const s = this.shift, G = this.G, L = this.L; if (!s) return; const ox = i => this.ovenX(i).x, oven = i => [ox(i) - this.ovenX(i).w / 2, L.rail, this.ovenX(i).w, 74], top = g => L.counter - this.ph - 4;
    if (e === 'arrive') { sfx(a.cater ? 'ring' : 'bell'); if (a.critic) this.banner = { s: 'The critic!', t: 0 }; }
    if (e === 'order') { if (a.tale) { this.word('Special order!', this.slotX(a.slot), top(a), '#e0405b', 20); this.tip('tale', this.slotX(a.slot) - 58, L.top + 16, 116, L.counter - L.top - 10); } else if (a.cater) this.tip('cater', this.slotX(a.slot) - 58, L.top + 16, 116, L.counter - L.top - 10); else if (a.critic) this.tip('critic', this.slotX(a.slot) - 58, L.top + 16, 116, L.counter - L.top - 10); else if (a.isNew && S.day > 1) this.word('New face!', this.slotX(a.slot), top(a), '#8f6cc0', 17); }
    if (e === 'score') {
      const [x, y] = b === 'oven' ? [ox(z), L.rail - 12] : [G.cx, G.top + 12];
      if (a >= 0.95) { sfx('perfect', Math.min(9, s.combo - 1)); this.word('Perfect!', x, y, '#e0405b', 28); this.burst(x, y + 22, ['#ffd23e', '#ff6f91', '#fff'], 10, 150); this.comboPop = 1; if (s.combo && s.combo % 10 === 0) { this.word(s.combo + ' in a row!', 195, G.cy, '#f39a2b', 38); this.burst(195, G.cy, RAINBOW, 40, 260); sfx('star', 2); } }
      else if (a >= 0.7) { sfx('good'); this.word('Great', x, y, '#34a39a', 24); } else if (a >= 0.5) { sfx('good'); this.word('Okay', x, y, '#4b83c4', 21); } else sfx('oops');
    }
    if (e === 'turn') this.turned = 1; if (e === 'baking') sfx(a.oven.toast ? 'lever' : a.oven.fry || a.oven.iron || a.oven.griddle ? 'sizzle' : 'oven'); if (e === 'caught') this.word('Nice catch!', ox(b), L.rail - 12, '#d1364f', 20); if (e === 'ready') { sfx(a.oven.toast ? 'popup' : 'ding'); if (a.cat === 'pancake' && !a.p.flip) sfx('bubbles'); } if (e === 'lift') { sfx('pick'); if (a.p.baked < 0.8 && CATS[a.cat].bake) this.word('Still raw!', ox(b), L.rail - 10, '#7a6470', 19); }
    if (e === 'burning') { sfx('warn'); this.tip('smoke', ...oven(b)); } if (e === 'helped') this.word('Helper!', ox(b), L.rail - 34, '#8f6cc0', 18); if (e === 'dusted') { this.word('Saved with sugar!', ox(b), L.rail - 34, '#b0568a', 18); this.burst(ox(b), L.rail + 30, '#fff', 22, 150); } if (e === 'nope') { sfx('wrong'); this.word(a, G.cx, G.cy - 44, '#7a6470', 20); }
    if (e === 'fire') { sfx('alarm'); this.shakeT = 0.4; this.banner = { s: 'FIRE!', t: 0 }; this.burst(ox(a), L.rail + 30, ['#ff9d35', '#ffd23e', '#e0405b'], 24, 200); this.tip('fire', ...oven(a)); } if (e === 'spray') { sfx('spray'); this.burst(ox(a), L.rail + 40, ['#fff', '#d6f0fb', '#a9dcf2'], 12, 150); this.shakeT = 0.08; }
    if (e === 'doused' || e === 'lift') this.calmOven = { i: e === 'lift' ? b : a, until: this.t + 0.6 };
    if (e === 'doused') { sfx('good'); this.burst(ox(a), L.rail + 30, '#fff', 26, 200); this.word(b ? 'Phew! −' + b : 'Phew!', ox(a), L.rail - 12, '#4b83c4', 22); } if (e === 'sprinklers') { sfx('spray'); this.banner = { s: 'Sprinklers! −' + b, t: 0 }; this.wet = 1.6; }
    if (e === 'goody') { this.banner = { s: GOODS[a].name + '!', t: 0 }; sfx(a === 'freeze' ? 'chip' : a === 'flash' ? 'sizzle' : 'level'); if (a === 'cookies') for (const g of s.guests) if (g.state === 'wait') this.word('♥', this.slotX(g.slot), top(g), '#e0405b', 30); if (a === 'flash') s.ovens.forEach((d, i) => d && this.burst(ox(i), L.rail + 30, ['#ffd23e', '#ff9d35', '#fff'], 12, 170)); if (a === 'boxes') for (const g of b) this.burst(this.slotX(g.slot), L.counter - 40, RAINBOW, 14, 170); }
    if (e === 'cheer') { sfx('bell'); this.word('Party bell!', 195, L.counter - 24, '#8f6cc0', 26); for (const g of s.guests) if (g.state === 'wait') this.burst(this.slotX(g.slot), L.counter - this.ph, RAINBOW, 12, 170); }
    if (e === 'worn') { sfx('off'); this.word(GOODS[a].name + ' is over', 195, L.rail - 12, '#7a6470', 19); }
    if (e === 'dark') { sfx('off'); this.tip('dark', this.fuseAt[0] - 30, this.fuseAt[1] - 34, 60, 70); } if (e === 'fuse') { sfx('thud'); this.burst(...this.fuseAt, ['#ffd23e', '#fff'], 8, 120); } if (e === 'light') { sfx('level'); this.banner = { s: 'Lights on!', t: 0 }; }
    // what only happens in other towns
    if (e === 'gull' || e === 'ufo') { this.ship = e === 'ufo'; sfx(this.ship ? 'ufo' : 'squawk'); this.banner = { s: this.ship ? 'Tiny thief!' : 'Seagull!', t: 0 }; this.gullAt = { x: W + 30, y: L.top + 40 }; this.tip(e); } if (e === 'hop') { sfx(this.ship ? 'ufo' : 'squawk'); this.burst(this.gullAt.x, this.gullAt.y, '#fff', 8, 120); } if (e === 'shooed') { sfx('good'); this.word(a ? 'Bye bye!' : 'Shoo!', this.gullAt.x, this.gullAt.y - 20, a ? '#6b4fc0' : '#2f8da3', 28); this.burst(this.gullAt.x, this.gullAt.y, '#fff', 18, 170); this.away = 0.8; } if (e === 'flew') this.away = 0.8;
    if (e === 'stolen') { sfx('sad'); this.away = 0.8; this.loot = a; this.word('Stolen!', this.plates[b][0] + 30, this.plates[b][1] - 20, '#a32442', 26); }
    if (e === 'frost') { sfx('chip'); this.banner = { s: 'Cold snap!', t: 0 }; this.tip('frost', this.ovenX(0).x - this.ovenX(0).w / 2, L.rail, this.ovenX(s.ovens.length - 1).x - this.ovenX(0).x + this.ovenX(0).w, 74); } if (e === 'chip') { sfx(b ? 'chip' : 'good'); this.burst(ox(a), L.rail + 34, ['#fff', '#bfe6fa', '#8fcdee'], b ? 7 : 18, 150); this.chipped = { i: a, until: this.t + 0.7 }; this.calmOven = { ...this.chipped }; } if (e === 'thawed') this.word('Warm again!', 195, L.rail - 12, '#4b83c4', 22);
    if (e === 'parade') { sfx('gong'); { const used = s.guests.filter(g => g.state !== 'leave').map(g => g.slot), free = Array.from({ length: s.slots }, (_, i) => s.slots - 1 - i).find(i => !used.includes(i)); this.gongAt = free === undefined ? this.fuseAt : [clamp(this.slotX(free), 52, W - 44), this.fuseAt[1]]; } this.banner = { s: 'Dragon parade!', t: 0 }; this.struck = 0; this.tip('parade', this.gongAt[0] - 44, this.gongAt[1] - 44, 88, 92); } if (e === 'blink') { sfx('gong'); this.struck = 1; this.burst(...this.gongAt, ['#ffe23e', '#ffb02e'], 7, 140); } if (e === 'shone') { sfx('gong'); sfx('level'); this.banner = { s: 'They came back!', t: 0 }; this.burst(...this.gongAt, ['#ffe23e', '#e0362f', '#fff'], 26, 230); } if (e === 'drove') this.word('What a parade!', 120, L.top + 90, '#c9302c', 20);
    if (e === 'rocks') { sfx('alarm'); this.banner = { s: 'ASTEROIDS!', t: 0 }; this.tip('rocks'); } if (e === 'crack') { sfx('chip'); this.burst(...this.rockAt(a), ['#8a7f98', '#c9c2d6'], 7, 140); } if (e === 'smash') { sfx(a.gold ? 'coin' : 'smash'); const q = this.rockAt(a); this.burst(...q, a.gold ? ['#ffd23e', '#fff2b0'] : ['#8a7f98', '#ff9d35', '#c9c2d6'], 20, 210); if (a.gold) this.word('+6', ...q, '#b06a00', 26); }
    if (e === 'thump' || e === 'dent') { sfx('boom'); this.shakeT = 0.3; const q = this.rockAt(a); this.ate = { x: q[0], y: q[1], until: this.t + 0.35 }; this.burst(...q, ['#8a7f98', '#ff9d35', '#ffd23e'], 18, 200); if (e === 'dent') { this.word('Smashed!', q[0], L.rail - 10, '#a32442', 24); this.calmOven = { i: a.i, until: this.t + 0.6 }; } else if (a.at === 'guest' && a.who.state === 'wait') this.speak(a.who, 'Hey! Watch out!', '#a32442'); } if (e === 'clear' && a) { sfx('cheer'); this.banner = { s: 'Perfect aim!', t: 0 }; }
    // trouble from js/shops/: a = the running one, b = what its shop says about it
    // the first time a card says it all. It waits until there is something to see: in frame()
    if (e === 'haz') { sfx(b.sound || 'alarm'); if (b.say && (!this.opts.onTip || S.seen['t_' + a.id])) this.banner = { s: b.say, t: 0 }; }
    if (e === 'tamed') { sfx(b.cheer || 'cheer'); if (b.done) this.banner = { s: b.done, t: 0 }; this.look4 = true; } if (e === 'hazgone' && b.gone) this.word(b.gone, 195, L.rail - 12, '#7a6470', 20);
    if (e === 'sound') sfx(a, b); if (e === 'gift') { sfx('coin'); this.word('+' + a, 195, L.counter - this.ph * 0.6, '#b06a00', 26); }
    if (e === 'tale') { if (b) { this.banner = { s: 'Just perfect!', t: 0 }; sfx('cheer'); } else this.speak(a, 'Could we try again tomorrow?', '#8a5a16'); }
    if (['plate', 'refuse', 'doused', 'sprinklers', 'bin', 'shooed', 'chip', 'shone', 'smash', 'crack', 'pay', 'score', 'baking', 'bench'].includes(e)) this.look4 = true;
    if (e === 'bin') { sfx('splat'); this.burst(...this.btn.bin, '#b9a0a7', 12); if (b) this.word('−' + b, this.btn.bin[0], this.btn.bin[1] - 26, '#a32442', 20); }
    if (e === 'plate') { const g = a.guest, q = this.bubbles(g).list.find(v => v.it === a); this.fly.push({ r: { ...b.r }, p: b.p, x: G.cx, y: G.cy, tx: q.x, ty: q.y, t: 0 }); sfx(z.q >= 0.8 ? 'serve' : 'oops'); if (z.q < 0.8) this.speak(g, z.notes[0] || 'Hmm...', z.q < 0.55 ? '#a32442' : '#8a5a16'); }
    if (e === 'refuse') { sfx('refuse'); this.shakeT = 0.3; this.speak(a, z || 'No thank you!', '#a32442'); const x = this.slotX(a.slot); this.fly.push({ r: { ...b.r }, p: b.p, x: G.cx, y: G.cy, tx: x, ty: L.counter - 30, t: 0, back: 1 }); this.word('Sent back!', x, top(a) - 14, '#a32442', 20); }
    if (e === 'heart') { this.lostHeart = 0.8; if (s.lives === 1 && s.maxLives > 1) this.banner = { s: 'Last heart!', t: 0 }; } if (e === 'goal') { if (s.week) { this.banner = { s: 'You did it!', t: 0 }; sfx('level'); } else { this.word('Goal! +' + a.pay, 195, L.top + 44, '#4faa48', 24); sfx('star', 1); } }
    if (e === 'review') this.banner = { s: b ? 'Rave review!' : 'Bad review', t: 0 };
    if (e === 'pay') { const x = this.slotX(a.slot), y = L.counter - this.ph; setTimeout(() => { sfx('coin'); this.word('+' + (a.pay + a.tip), x, y - 6, '#c07d12', 27); for (let i = 0; i < 7; i++) this.fly.push({ coin: 1, x: x + Math.random() * 30 - 15, y: y + 20 + Math.random() * 20, tx: 34, ty: L.top - 26, t: -i * 0.05 }); if (a.mood === 2) this.burst(x, y + 20, ['#ff6f91', '#ffb3c8'], 10); if (a.heartUp) this.word('Friendship up!', x, y - 34, '#e0405b', 17); if (a.lucky) { sfx('star', 3); this.word('Lucky cherry! ×2', x, y - 56, '#c22240', 21); this.burst(x, y - 20, ['#e0405b', '#ff9db0', '#74a848'], 20, 190); } if (a.gift) { this.word('A present!', x, y - (a.heartUp ? 54 : 34), '#a9683c', 18); this.burst(x, y, ['#ffd23e', '#ff9db0', '#8fd0c0'], 12, 150); } }, 260); }
    if (e === 'grumble') { const v = grumble(a.g, b); a.huff = 0.5; this.word(says(a.g, v), this.slotX(a.slot) + (a.slot < s.slots / 2 ? 26 : -26), L.counter - this.ph * 0.98, b ? '#c22240' : '#a0561c', 19); }
    if (e === 'walkout') { sfx('sad'); this.speak(a, a.cater ? 'Out of time!' : a.critic ? 'Dreadful!' : "I'm leaving!", '#a32442'); this.shakeT = 0.3; }
    if (e === 'rush') { setTune(a ? hurried(this.song) : this.song); if (a) { this.banner = { s: 'Rush hour!', t: 0 }; sfx('star', 1); this.tip('rush', 110, L.top - 46, 166, 38); } }
    if (e === 'closing') this.banner = { s: 'Last orders!', t: 0 };
    if (e === 'over') { this.bench.up(true); if (s.failed) { this.banner = { s: 'Closed early!', t: 0 }; sfx('sad'); } setTimeout(() => this.opts.onOver(s), s.failed ? 1500 : 700); }
  }

  frame(c, dt) {
    if (this.paused || this.frozen) dt = 0;
    const s = this.shift, L = this.L, { H, sb } = this.view; this.t += dt; const t = this.t; s.update(dt); this.bench.update(dt); if (dt) this.lessons(); if (dt && s.haz?.t > 1.1) this.tip(s.haz.id, ...(hazardOf(s.haz.id).spot?.(this, s.haz) || []));
    this.squish = Math.max(0, this.squish - dt * 6); this.shakeT = Math.max(0, this.shakeT - dt); this.comboPop = Math.max(0, (this.comboPop || 0) - dt * 4); this.lostHeart = Math.max(0, (this.lostHeart || 0) - dt);
    c.save(); if (this.shakeT && !S.set.calm) c.translate(Math.sin(t * 70) * 4 * this.shakeT / 0.3, 0);
    c.drawImage(this.back, 0, 0, this.back.w, this.back.h); alive(c, W, L.top, L.counter, t); if (this.opts.look) { c.save(); c.beginPath(); c.rect(0, L.top, W, L.counter - L.top); c.clip(); this.drift.draw(c, dt, L.counter, t); c.restore(); } lights(c, L.top + 14, W, t);
    dress(c, s, W, L.top + 6, L.counter, t); if (s.parade) this.passing(c, t); this.trouble(c, 'back'); const party = this.mode === 'day' && s.plan.ev.id === 'party' && S.town !== 'space';
    for (const g of s.guests) { const m = g.state === 'leave' ? g.mood : g.pat > 0.55 ? 1 : g.pat > 0.25 ? 0 : -1, fret = hash(String(g.g.id).length * 7 + g.slot, 5), jit = m < 0 && g.state === 'wait' ? Math.sin(t * 30) * 1.7 * Math.max(0, sway(t * 1.6, fret * 99) + 0.35) : 0, hf = (g.huff = Math.max(0, (g.huff || 0) - dt)), puff = hf ? Math.sin((0.5 - hf) * 6.28) : 0; const [gait, hop] = this.stroll(g); person(c, g.g, gait + jit + puff * Math.sin(t * 42) * 2, L.counter + 8 - Math.max(0, puff) * 6 - hop, this.ph * (g.g.kid ? 0.88 : 1), m, t, 1, airOf(S.town, g.g), party && bare(S.town, g.g) ? (c, q) => hat(c, q, g.slot) : null); }
    if (s.helps.freeze > 0) this.still(c, t); if (s.helps.song > 0) this.music(c, t);
    counterFront(c, L.counter, W, 90); { const g = up('tray') && s.guests.find(q => q.state === 'wait'); if (g) nibbles(c, this.slotX(g.slot) - 24, L.counter + 1); } this.friend(c, dt); valance(c, L.top, W);
    for (const g of s.guests) if (g.state === 'wait' || (g.state === 'come' && g.t > 0.4) || (g.state === 'leave' && g.t < 0.35 && !g.left)) this.bubble(c, g, t);
    this.speech(c, dt); this.rail(c, t); if (s.dark) this.gloom(c, t); if (s.parade) this.call(c, dt); if (s.rocks) this.shower(c, t); this.trouble(c, 'front'); if (this.wet > 0) { this.wet -= dt; for (let i = 0; i < 40; i++) { const x = (i * 53 + t * 90) % W, y = L.top + ((i * 97 + t * 620) % (L.bench - L.top)); line(c, [[x, y], [x - 2, y + 12]], 'rgba(150,210,240,.75)', 2.4); } } this.hud(c, t);
    this.workbench(c, t, H, sb); this.trouble(c, 'top'); this.bird(c, dt, t); this.effects(c, dt); this.prize(c, dt); c.restore();
  }
  hud(c, t) {
    const s = this.shift, y = this.L.top - 26; this.coinShown = lerp(this.coinShown, s.stat.coins, 0.14); this.bump = Math.max(0, this.bump - 0.06); const n = Math.round(this.coinShown);
    rr(c, 10, y - 17, 92, 34, 17, s.helps.tips > 0 ? '#ffe28c' : '#fff'); if (s.helps.tips > 0) { rr(c, 60, y + 11, 48, 18, 9, '#e0405b'); text(c, `×2 ${Math.ceil(s.helps.tips)}s`, 84, y + 20.5, 12.5, '#fff', { weight: 900 }); } coin(c, 28, y, 12 * (1 + this.bump * 0.3)); text(c, n < 0 ? '−' + -n : String(n), 46, y + 1, 19, n < 0 ? '#a32442' : INK, { font: DISPLAY, align: 'left' });
    rr(c, 112, y - 17, 162, 34, 17, '#fff'); if (s.mode === 'rush') text(c, s.helps.freeze > 0 ? `Frozen ${Math.ceil(s.helps.freeze)}s` : s.stat.served + ' served', 193, y + 1, 18, INK, { font: DISPLAY });
    else { const f = clamp(s.t / s.dur); rr(c, 122, y + 2, 142, 9, 4.5, '#f6dfe4'); if (!s.calm) for (const [a, b] of s.rushes) rr(c, 122 + 142 * a, y + 2, 142 * (b - a), 9, 0, '#ffd98a'); rr(c, 122, y + 2, Math.max(9, 142 * f), 9, 4.5, s.helps.freeze > 0 ? '#5fb7e0' : s.rushing ? '#f39a2b' : '#ff6f91'); text(c, s.helps.freeze > 0 ? `Frozen ${Math.ceil(s.helps.freeze)}s` : f >= 1 ? 'Last orders' : s.rushing ? 'Rush hour!' : s.week ? s.week.name : 'Day ' + dayNow(), 193, y - 7, 14, INK, { weight: 900 }); }
    if (s.combo > 1) { const q = 1 + this.comboPop * 0.25; c.save(); c.translate(306, y); c.scale(q, q); rr(c, -23, -16, 46, 32, 16, s.combo > 9 ? '#f39a2b' : '#e0405b'); text(c, '×' + s.combo, 0, 1, 18, '#fff', { font: DISPLAY, max: 40 }); c.restore(); }
    rr(c, W - 48, y - 18, 38, 36, 14, '#fff'); rr(c, W - 36, y - 8, 5, 16, 2, INK); rr(c, W - 27, y - 8, 5, 16, 2, INK);
    if (!s.cozy && !s.teach) { const w = s.maxLives * 17 + 12, y2 = this.L.top + 12; rr(c, 10, y2 - 11, w, 22, 11, '#fff'); for (let i = 0; i < s.maxLives; i++) { const gone = i >= s.lives, q = gone && i === s.lives && this.lostHeart ? 1 + this.lostHeart : 1; heart(c, 24 + i * 17, y2, 6.8 * q, gone ? (q > 1.05 ? '#e0405b' : '#ecd5da') : '#e0405b'); } }
    tag(c, s, s.cozy || s.teach ? 10 : s.maxLives * 17 + 28, W - 84, this.L.top + 12, this.t);
    const G = s.plan.goals; if (s.week) { const y2 = this.L.top + 12, n = s.stat.week, m = G[0].n, ok = n >= m; rr(c, W - 78, y2 - 11, 68, 22, 11, ok ? '#5fb45a' : '#fff'); star(c, W - 64, y2, 8, ok ? '#fff' : '#ffb02e'); text(c, `${n}/${m}`, W - 35, y2 + 1, 15, ok ? '#fff' : INK, { font: DISPLAY, max: 42 }); } else if (G.length && !s.teach) { const y2 = this.L.top + 12; rr(c, W - 78, y2 - 11, 68, 22, 11, '#fff'); G.forEach((_, i) => { const x = W - 64 + i * 20; s.met[i] ? (ell(c, x, y2, 7.5, 7.5, '#5fb45a'), line(c, [[x - 3.4, y2], [x - 1, y2 + 2.8], [x + 3.6, y2 - 3]], '#fff', 2.2)) : (ell(c, x, y2, 7, 7), (c.strokeStyle = '#e7bfc8'), (c.lineWidth = 2.2), c.stroke()); }); }
  }
  pic(it, z = 52) { return (it.pic ||= icon({ id: it.o.id, name: '', cat: it.o.cat, spec: it.o }, z)); }
  bubble(c, g, t) {
    const b = this.bubbles(g), s = this.shift, pop = g.state === 'wait' && g.t < 0.25 ? ease(g.t / 0.25) : 1; c.save(); c.translate(b.x, b.y + b.h); c.scale(pop, pop); c.translate(-b.x, -b.y - b.h); const bg = g.tale ? '#ffe0ea' : g.critic ? '#fff3c9' : g.cater ? '#e4f1fb' : '#fff';
    rr(c, b.x - b.w / 2, b.y + 3, b.w, b.h, 16, 'rgba(67,18,31,.18)'); c.fillStyle = bg; c.beginPath(); c.moveTo(b.x - 8, b.y + b.h - 2); c.lineTo(b.x, b.y + b.h + 9); c.lineTo(b.x + 8, b.y + b.h - 2); c.fill(); rr(c, b.x - b.w / 2, b.y, b.w, b.h, 16, bg);
    for (const q of b.list) {
      const it = q.it, r = q.z / 2 - 2, on = s.ticket === it; if (on) { rr(c, q.x - r, q.y - r, r * 2, r * 2, 12, '#ffd3dc'); c.strokeStyle = '#e0405b'; c.lineWidth = 2.6; c.stroke(); }
      c.globalAlpha = it.done ? 0.35 : 1; const ic = this.pic(it); c.drawImage(ic, q.x - q.z * 0.46, q.y - q.z * 0.46, q.z * 0.92, q.z * 0.92); c.globalAlpha = 1;
      if (it.done) { const ok = it.q >= 0.8, k = ok ? '#5fb45a' : it.q >= 0.55 ? '#f0a52c' : '#c94058', z = Math.min(12, r * 0.6); ell(c, q.x, q.y, z, z, k); if (ok) line(c, [[q.x - z * 0.42, q.y], [q.x - z * 0.12, q.y + z * 0.34], [q.x + z * 0.45, q.y - z * 0.38]], '#fff', 3); else text(c, it.q >= 0.55 ? '~' : '!', q.x, q.y + 1, z * 1.5, '#fff', { weight: 900 }); }
      else if (it.o.chips.length) { ell(c, q.x + r - 4, q.y - r + 5, 7.5, 7.5, '#c22240'); text(c, '!', q.x + r - 4, q.y - r + 5.5, 11.5, '#fff', { weight: 900 }); }
    }
    if (!s.cozy && g.state !== 'leave') { const w = b.w - 16, rest = g.sits ? 'chair' : g.look > 0 ? 'sign' : '', k = rest ? '#7fb4dc' : g.pat > 0.55 ? '#6cbf62' : g.pat > 0.25 ? '#f5b52e' : '#e0405b', y = b.y + b.h - 3; rr(c, b.x - w / 2 - 2, y - 2, w + 4, 9, 4.5, '#fff'); rr(c, b.x - w / 2, y, Math.max(5, w * g.pat), 5, 2.5, k); if (rest || (up('wrap') && g.items.length > 1 && g.items.some(i => i.done))) calm(c, rest || 'wrap', b.x + w / 2 - 1, y + 2); }
    c.restore();
  }
  speech(c, dt) {
    for (const q of [...this.says]) {
      q.t += dt; if (q.t > 2.3) { this.says.splice(this.says.indexOf(q), 1); continue; } c.font = '800 14.5px Nunito, system-ui, sans-serif'; const words = q.s.split(' '), lines = ['']; for (const w of words) { const v = (lines.at(-1) + ' ' + w).trim(); if (c.measureText(v).width > 142 && lines.at(-1)) lines.push(w); else lines[lines.length - 1] = v; }
      const w = Math.max(...lines.map(l => c.measureText(l).width)) + 22, h = lines.length * 17 + 14, x = clamp(this.slotX(q.g.slot), w / 2 + 6, W - w / 2 - 6), y = this.L.counter - this.ph * 0.42 - h / 2, v = q.t < 0.15 ? ease(q.t / 0.15) : clamp((2.3 - q.t) / 0.25); c.globalAlpha = v; rr(c, x - w / 2 - 2.5, y - 2.5, w + 5, h + 5, 15, q.k); rr(c, x - w / 2, y, w, h, 13, '#fff'); lines.forEach((l, i) => text(c, l, x, y + 15.5 + i * 17, 14.5, q.k)); c.globalAlpha = 1;
    }
  }
  gloom(c, t) {
    const L = this.L, [x, y] = this.fuseAt, q = 0.6 + 0.4 * Math.sin(t * 7), g = c.createRadialGradient(x, y, 18, x, y, 170); g.addColorStop(0, 'rgba(24,12,44,.05)'); g.addColorStop(1, 'rgba(24,12,44,.78)'); c.fillStyle = g; c.fillRect(0, L.top + 8, W, L.bench - L.top - 8);
    ell(c, x, y, 40 + q * 4, 40 + q * 4, `rgba(255,214,79,${0.28 * q})`); rr(c, x - 23, y - 28, 46, 56, 9, '#6d7684'); rr(c, x - 19, y - 24, 38, 48, 6, '#aab3c0'); poly(c, [[x + 3, y - 18], [x - 10, y + 3], [x - 1, y + 3], [x - 4, y + 18], [x + 10, y - 4], [x + 1, y - 4]], '#ffd23e'); text(c, 'Tap!', x, y + 40, 15, '#fff', { weight: 900 });
  }
  // time stands still: everything behind the counter turns icy blue
  // the music box: notes drift over the people who wait, and it says how long it still plays
  music(c, t) { const L = this.L, n = this.shift.helps.song; c.save(); for (let i = 0; i < 7; i++) { const u = (t * 0.16 + i * 0.37) % 1, x = 24 + ((i * 131) % 342) + Math.sin(t * 1.3 + i * 2) * 9, y = L.counter - 24 - u * (L.counter - L.top - 74), k = ['#ff8fa8', '#8f7fd8', '#3fa79c'][i % 3]; c.globalAlpha = Math.min(1, n) * Math.min(1, u * 5, (1 - u) * 4) * 0.85; ell(c, x, y, 5.4, 4.2, k, -0.3); line(c, [[x + 4.6, y - 1], [x + 4.6, y - 15], [x + 11, y - 11]], k, 2.6); } c.globalAlpha = 1; rr(c, 10, L.counter - 27, 62, 21, 10.5, '#8f7fd8'); ell(c, 24, L.counter - 14, 4.2, 3.2, '#fff', -0.3); line(c, [[27.6, L.counter - 15], [27.6, L.counter - 23], [32, L.counter - 21]], '#fff', 1.8); text(c, Math.ceil(n) + 's', 51, L.counter - 16, 12.5, '#fff', { weight: 900 }); c.restore(); }
  still(c, t) { const L = this.L, v = Math.min(1, this.shift.helps.freeze); c.save(); c.globalAlpha = 0.34 * v; c.fillStyle = '#7cc4ee'; c.fillRect(0, L.top + 8, W, L.counter - L.top); c.globalAlpha = 0.9 * v; for (let i = 0; i < 9; i++) { const x = (i * 97 + 31) % W, y = L.top + 40 + (i * 61) % (L.counter - L.top - 60), z = 6 + (i % 3) * 2; for (let j = 0; j < 3; j++) { const a = j * Math.PI / 3 + t * 0.2; line(c, [[x - Math.cos(a) * z, y - Math.sin(a) * z], [x + Math.cos(a) * z, y + Math.sin(a) * z]], '#fff', 2.2); } } c.restore(); }
  // a seagull, or in space a tiny saucer, hops between plates and customers
  bird(c, dt, t) {
    const s = this.shift, q = s.gull, L = this.L; if (!q) { if (this.away > 0 && this.gullAt) { this.away -= dt; this.gullAt.x += 260 * dt; this.gullAt.y -= 420 * dt; if (this.ship) saucer(c, this.gullAt.x, this.gullAt.y, 0.8, t); else gull(c, this.gullAt.x, this.gullAt.y, 0.9, t, 1, 1); if (this.loot) food(c, this.loot.r, { ...this.loot.p, cam: false }, this.gullAt.x + 34, this.gullAt.y + 8, 0.26); } else this.loot = null; return; }
    const [tx, ty] = q.at === 'plate' ? [this.plates[q.i][0] + 14, this.plates[q.i][1] - 20] : q.at === 'guest' ? [clamp(this.slotX(q.who.slot) + 34, 40, W - 40), L.counter - 16] : [195, L.counter - 18], p = (this.gullAt ||= { x: W + 30, y: L.top }), k = Math.min(1, dt * 9); p.x += (tx - p.x) * k; p.y += (ty - p.y) * k; const far = Math.hypot(tx - p.x, ty - p.y) > 12;
    if (q.at === 'plate' && !far) { const f = clamp(1 - q.t / (s.cozy ? 7 : 4.2)), [x, y] = this.plates[q.i]; c.beginPath(); c.arc(x, y, this.R + 3, -Math.PI / 2, -Math.PI / 2 + TAU * f); c.strokeStyle = f > 0.4 ? '#ffb02e' : '#e0405b'; c.lineWidth = 5; c.stroke(); }
    if (q.ufo) saucer(c, p.x, p.y - 12, 0.76, t, far ? 0 : 1); else gull(c, p.x, p.y, 0.86, t, far ? 1 : 0, tx < 60 ? -1 : 1); if (!far) { const a = Math.min(W - 36, p.x + 26), b = Math.sin(t * 9) * 2; rr(c, a - 25, p.y - 53 + b, 50, 21, 10, q.ufo ? '#6b4fc0' : '#2f8da3'); text(c, 'Shoo!', a, p.y - 42 + b, 13.5, '#fff', { weight: 900 }); }
  }
  // trouble from js/shops/ draws itself: 'back' = behind the guests, 'front' = before them and the ovens, 'top' = over the workbench as well
  trouble(c, layer) { const h = this.shift.haz; if (!h) return; c.save(); hazardOf(h.id).draw?.(c, this, h, layer); c.restore(); }
  // the dragon parade passes behind the customers, and our gong has to be louder
  passing(c, t) { const s = this.shift, L = this.L, x = -40 + s.parade.t * 74; c.save(); c.beginPath(); c.rect(0, L.top + 6, W, L.counter - L.top); c.clip(); for (const q of [0, -330]) dragon(c, x + q, L.counter - 128, 0.84, t); c.restore(); }
  call(c, dt) { const s = this.shift, [x, y] = this.gongAt || this.fuseAt, on = 6 - s.parade.hp, b = Math.sin(this.t * 8) * 2; this.struck = Math.max(0, (this.struck || 0) - dt * 2.4); gong(c, x - 6, y, 0.98, on / 6, this.struck); rr(c, x - 36, y + 34 + b, 60, 20, 10, '#c9302c'); text(c, 'Tap tap!', x - 6, y + 44.5 + b, 12.5, '#fff', { weight: 900, max: 54 }); }
  // where a space rock is right now
  rockAt(k) { const L = this.L, v = clamp(k.t / k.dur), e = v * (0.55 + 0.45 * v), tx = k.at === 'oven' ? this.ovenX(k.i).x : this.slotX(k.who.slot), ty = k.at === 'oven' ? L.rail + 30 : L.counter - 34, sx = 24 + k.sx * (W - 114); return [lerp(sx, tx, e), lerp(L.top - 26, ty, e)]; }
  shower(c, t) { const L = this.L; for (const k of this.shift.rocks.list) { const [x, y] = this.rockAt(k), tx = k.at === 'oven' ? this.ovenX(k.i).x : this.slotX(k.who.slot), ty = k.at === 'oven' ? L.rail + 30 : L.counter - 34, sx = 24 + k.sx * (W - 114), n = Math.hypot(sx - tx, L.top - 26 - ty) || 1, z = 0.5 + 0.5 * Math.sin(t * 12); c.save(); c.globalAlpha = 0.35 + 0.4 * (k.t / k.dur); c.beginPath(); c.ellipse(tx, ty, 24 + z * 4, 24 + z * 4, 0, 0, TAU); c.setLineDash([7, 6]); c.strokeStyle = '#e0405b'; c.lineWidth = 3; c.stroke(); c.restore(); rock(c, x, y, k.big ? 29 : 21, t + k.id, k.gold, (sx - tx) / n, (L.top - 26 - ty) / n, k.big && k.hp < 2); } }
  // a sticker slides in from the top when one is earned
  prize(c, dt) {
    if (this.look4 && this.t > (this.lookAt || 0)) { this.look4 = false; this.lookAt = this.t + 0.6; { const got = check(); (this.earned ||= []).push(...got); this.won.push(...got.map(s => ({ s, t: 0 }))); } } const q = this.won[0]; if (!q) return; if (!q.t && dt) sfx('star', 2); q.t += dt; if (q.t > 2.8) { this.won.shift(); return; }
    const v = q.t < 0.35 ? ease(q.t / 0.35) : q.t > 2.5 ? 1 - (q.t - 2.5) / 0.3 : 1, y = lerp(-70, this.L.top - 14, v); rr(c, 74, y - 29, 242, 64, 20, 'rgba(67,18,31,.25)'); rr(c, 74, y - 32, 242, 64, 20, '#fff'); c.save(); c.translate(110, y); c.rotate(-0.12 + Math.sin(q.t * 6) * 0.05); c.drawImage(stickerPic(q.s, 96), -31, -31, 62, 62); c.restore(); text(c, 'New sticker!', 148, y - 12, 14, '#e0405b', { align: 'left', weight: 900 }); text(c, q.s.name, 148, y + 10, 19, INK, { align: 'left', font: DISPLAY, max: 158 });
  }
  rail(c, t) {
    const s = this.shift, y = this.L.rail, hint = s.guided() && (!s.bench || s.hint()?.act === 'lift');
    s.ovens.forEach((d, i) => {
      const { x, w } = this.ovenX(i), v = d?.oven, ready = d && v.t >= v.dur, late = d && v.t > v.dur + v.win, fire = s.fires[i], bob = ready ? Math.abs(Math.sin(t * 8)) * 3 : 0, k = fire ? '#7a3a3a' : v?.fry ? '#5a78c9' : v?.iron ? '#7b849c' : v?.griddle ? '#d98a4e' : v?.toast ? '#5fa3a8' : '#e6667b';
      c.save(); c.translate(fire ? Math.sin(t * 50) * 1.6 : 0, -bob); rr(c, x - w / 2, y + 5, w, 72, 13, dark(k, 0.3)); rr(c, x - w / 2, y + 2, w, 71, 13, k); rr(c, x - w / 2 + 5, y + 7, w - 10, 9, 4, light(k, 0.35)); if (s.helps.auto > 0) { rr(c, x - w / 2 + 5, y + 7, Math.max(9, (w - 10) * s.helps.auto / GOODS.auto.secs), 9, 4, '#5fd06a'); } else for (let q = -1; q < 2; q++) ell(c, x + q * 13, y + 11.5, 3, 3, '#fff');
      rr(c, x - w / 2 + 5, y + 20, w - 10, 48, 9, fire ? '#ff7a2f' : s.dark ? '#3a2633' : d ? (v.fry ? '#f7cf6c' : late ? '#5c3a33' : '#ffb45c') : '#6d3140');
      if (d) {
        food(c, d.r, { ...d.p, cam: false, pan: true, ...(v.toast && ready ? { pop: hop(v.t - v.dur) } : {}) }, x, y + 45, 0.42); const f = v.t / v.dur, q = ready ? clamp((v.t - v.dur) / v.win) : f;
        rr(c, x - w / 2 + 8, y + 60, w - 16, 7, 3.5, 'rgba(255,255,255,.85)'); rr(c, x - w / 2 + 8, y + 60, Math.max(7, (w - 16) * (ready ? 1 - q : f)), 7, 3.5, late ? '#3a1a1a' : ready ? '#4faa48' : '#ff6f91');
        if (ready) { const lab = late ? 'Burning!' : d.cat === 'pancake' && !d.p.flip ? 'Flip it!' : 'Ready!', z = Math.min(58, w - 2); rr(c, x - z / 2, y - 13, z, 20, 10, late ? '#8e1c33' : '#4faa48'); text(c, lab, x, y - 2.5, 13.5, '#fff', { weight: 900, max: z - 8 }); }
        if (late) for (let j = 0; j < 4; j++) { const u = (t * 0.7 + j / 4) % 1; c.globalAlpha = 0.5 * (1 - u); ell(c, x + Math.sin(t * 3 + j * 2) * 10, y - u * 40, 7 + u * 11, 7 + u * 11, '#5b4a4f'); } c.globalAlpha = 1;
        if (ready && hint) this.arrow(c, x, y - 34, t);
      }
      if (fire) { for (let j = 0; j < 7; j++) { const u = (t * 1.5 + j * 0.31) % 1, a = x - w / 2 + 12 + (j / 6) * (w - 24) + Math.sin(t * 9 + j) * 3, h = (30 + (j % 3) * 14) * (0.6 + fire.hp / 14); for (const [q, kk] of [[1, '#e0405b'], [0.72, '#ff9d35'], [0.42, '#ffe15a']]) { c.beginPath(); c.moveTo(a - 11 * q, y + 62); c.quadraticCurveTo(a - 13 * q, y + 62 - h * q * 0.6, a + Math.sin(t * 13 + j) * 4, y + 62 - h * q * (0.9 + 0.35 * Math.sin(t * 11 + j * 2)) - 14 * q); c.quadraticCurveTo(a + 13 * q, y + 62 - h * q * 0.6, a + 11 * q, y + 62); c.closePath(); c.fillStyle = kk; c.fill(); } c.globalAlpha = 0.35 * (1 - u); ell(c, a, y - 10 - u * 50, 8 + u * 12, 8 + u * 12, '#4a3a40'); c.globalAlpha = 1; } { const z = Math.min(74, w); rr(c, x - z / 2, y + 50, z, 21, 10, '#8e1c33'); text(c, z < 70 ? 'Tap tap!' : 'Tap tap tap!', x, y + 61, 12.5, '#fff', { weight: 900, max: z - 8 }); } }
      if (s.ice?.[i]) { frost(c, x - w / 2, y + 2, w, 71, s.ice[i], t); { const z = Math.min(66, w); rr(c, x - z / 2, y + 50, z, 20, 10, '#3f7fb0'); text(c, 'Tap tap!', x, y + 60.5, 12.5, '#fff', { weight: 900, max: z - 6 }); } }
      c.restore();
    });
  }
  arrow(c, x, y, t) { const b = Math.abs(Math.sin(t * 5)) * 8; poly(c, [[x - 14, y - 12 - b], [x + 14, y - 12 - b], [x, y + 7 - b]], '#fff'); poly(c, [[x - 10, y - 10 - b], [x + 10, y - 10 - b], [x, y + 3 - b]], '#e0405b'); }
  workbench(c, t, H, sb) {
    const L = this.L, s = this.shift, G = this.G, d = s.bench, h = s.hint(), R = this.R; c.fillStyle = '#ffc9d3'; c.fillRect(0, L.bench - 1, W, H - L.bench + 1); c.fillStyle = '#ffd9e0'; for (let x = 0; x < W; x += 60) c.fillRect(x, L.bench, 30, H - L.bench); c.fillStyle = '#fff'; c.fillRect(0, L.bench - 1, W, 5);
    this.ticket(c, t);
    // plates to set things aside
    this.plates.forEach(([x, y], i) => { ell(c, x, y + 3, R, R, 'rgba(67,18,31,.14)'); ell(c, x, y, R, R, '#fff'); ell(c, x, y, R * 0.74, R * 0.74, '#ffeaf0'); const q = s.park[i]; if (q) food(c, q.r, { ...q.p, cam: false }, x, y - 1, R / 62); });
    if (d) { ell(c, G.cx, G.cy + 46 * G.s, 50 * G.s, 8, 'rgba(255,255,255,.55)'); this.bench.draw(c, this.squish); } else { rr(c, G.cx - 92, G.cy - 42, 184, 84, 26, '#ffe9ed'); const [big, small] = { wait: ['In the oven!', 'Wait for the ding'], pin: ['While that bakes...', 'Tap the next order'], plate: ['Set aside', 'Tap the plate to pick it up'] }[h?.act] || ['What will it be?', s.ovens.some(q => q && q.oven.t >= q.oven.dur) ? 'Something is ready!' : 'Pick from the shelf below']; text(c, big, G.cx, G.cy - 10, 21, INK, { font: DISPLAY, max: 170 }); text(c, small, G.cx, G.cy + 16, 14, '#8a4a5a', { weight: 700, max: 168 }); }
    const bake = d && CATS[d.cat].bake && !(d.p.baked >= 0.8), empty = !d || isEmpty(d), B = (id, k, on, label) => { const [x, y, z] = this.btn[id]; c.globalAlpha = on ? 1 : 0.38; ell(c, x, y + 3, z, z, dark(k, 0.3)); ell(c, x, y, z, z, k); c.globalAlpha = 1; if (label) text(c, label, x, y + z * 0.54, 11, '#fff', { weight: 900, max: z * 1.64 }); return [x, y - z * 0.18]; };
    let [x, y] = B('serve', '#4faa48', !empty, 'Serve'); poly(c, [[x, y - 11], [x + 10, y], [x + 4, y], [x + 4, y + 7], [x - 4, y + 7], [x - 4, y], [x - 10, y]], '#fff'); [x, y] = B('bake', '#ee8a2c', bake && !empty, d?.cat === 'donut' ? 'Fry' : d?.cat === 'waffle' ? 'Iron' : d?.cat === 'pancake' ? 'Griddle' : d?.cat === 'tart' ? 'Toaster' : 'Oven'); rr(c, x - 10, y - 10, 20, 17, 4, '#fff'); rr(c, x - 7, y - 4, 14, 8, 2, '#ee8a2c'); [x, y] = B('bin', '#8d7680', !!d, 'Bin'); rr(c, x - 7, y - 5, 14, 12, 3, '#fff'); rr(c, x - 9, y - 9, 18, 3, 1.5, '#fff');
    if (this.btn.bag) { const n = inBag().reduce((q, k) => q + have(k), 0), left = Math.min(n, s.limit - s.uses), [x, y, z] = this.btn.bag; B('bag', '#8f6cc0', left > 0, ''); bag(c, x, y, z / 22); if (left > 0) { ell(c, x + z * 0.8, y - z * 0.72, 9, 9, '#e0405b'); text(c, String(left), x + z * 0.8, y - z * 0.72 + 0.5, 12.5, '#fff', { weight: 900 }); } }
    c.save(); this.bench.drawShelf(c, H); c.restore(); if (sb) { c.fillStyle = '#c97250'; c.fillRect(0, H - sb, W, sb); }
    // the guide
    if (h && !this.bench.hold) { const p = h.act === 'oven' ? this.btn.bake : h.act === 'serve' ? this.btn.serve : h.act === 'bin' ? this.btn.bin : h.act === 'plate' ? this.plates[h.i] : null, lead = h.act === 'pin' && this.bubbles(h.it.guest).list.find(q => q.it === h.it); if (p) this.arrow(c, p[0], p[1] - (p[2] || R) - 4, t); else if (lead) this.arrow(c, lead.x, lead.y - lead.z / 2 + 4, t); else if (!h.act) { const on = h.base ? this.bench.list.findIndex(k => k.split(':')[0] === h.base && (!h.shape || k.split(':')[1] === h.shape)) : h.tab === this.bench.tab && this.bench.key !== h.key ? this.bench.list.indexOf(h.key) : -1; if (on >= 0) { const ax = this.bench.itemX(on); if (ax > 40 && ax < W - 40) this.arrow(c, ax, L.shelf + (d ? 14 : -2), t); else this.bench.scroll = clamp(this.bench.scroll + (ax < W / 2 ? -6 : 6), 0, this.bench.maxScroll()); } } }
  }
  ticket(c, t) {
    const L = this.L, s = this.shift, it = s.ticket, y = L.bench + 7; rr(c, 6, y + 2, 378, 47, 13, 'rgba(67,18,31,.16)'); this.turned = Math.max(0, (this.turned || 0) - 0.03); rr(c, 6, y, 378, 46, 13, this.turned ? mix('#fffdf8', '#ffe28c', this.turned) : '#fffdf8'); if (!it) { text(c, 'Tap a customer to see their order', 195, y + 24, 15.5, '#8a4a5a'); return; }
    c.drawImage(this.pic(it), 10, y + 1, 44, 44); const o = it.o, chips = o.chips.join(', '); c.font = '900 13px Nunito, sans-serif'; const cw = chips ? Math.min(210, c.measureText(chips).width + 14) : 0; text(c, o.name, 58, y + (it.two ? 11 : 14), it.two ? 14.5 : 15.5, INK, { font: DISPLAY, align: 'left', max: 308 - (cw ? cw + 6 : 0) }); if (cw) { const h = it.two ? 16 : 20; rr(c, 380 - cw - 2, y + (it.two ? 3 : 4), cw, h, h / 2, '#c22240'); text(c, chips, 380 - cw / 2 - 2, y + (it.two ? 11.5 : 14.5), it.two ? 12 : 13, '#fff', { weight: 900, max: cw - 10 }); }
    // everything it needs, with its colour. A long order takes two lines, so it never gets too small to read
    const list = (it.words ||= describe(o)); c.font = '800 13px Nunito, sans-serif'; const wide = q => c.measureText(q[0]).width + 21, sum = L => L.reduce((n, q) => n + wide(q), 0), full = sum(list); let rows = [list];
    if (full * 0.88 > 318 && list.length > 1) { let best = 1, bw = 1e9; for (let i = 1; i < list.length; i++) { const w = Math.max(sum(list.slice(0, i)), sum(list.slice(i))); if (w < bw) { bw = w; best = i; } } rows = [list.slice(0, best), list.slice(best)]; }
    const k = Math.min(rows.length > 1 ? 0.92 : 1, 318 / Math.max(...rows.map(sum))); rows.forEach((row, i) => { c.font = '800 13px Nunito, sans-serif'; const y0 = rows.length > 1 ? y + 26.5 + i * 12.5 : y + 33, ws = row.map(wide); let x = 58; row.forEach(([q, col], n) => { ell(c, x + 5 * k, y0, 4.6 * k, 4.6 * k, col); c.strokeStyle = 'rgba(67,18,31,.35)'; c.lineWidth = 1; c.stroke(); text(c, q, x + 13 * k, y0 + 0.5, 13 * k, '#5b2a38', { align: 'left' }); x += ws[n] * k; }); }); if (rows.length > 1) it.two = true;
  }
  effects(c, dt) {
    for (let i = this.fx.length - 1; i >= 0; i--) { const p = this.fx[i]; p.t += dt; if (p.t > p.l) { this.fx.splice(i, 1); continue; } p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const q = 1 - p.t / p.l; ell(c, p.x, p.y, p.r * q, p.r * q, p.k); }
    for (let i = this.fly.length - 1; i >= 0; i--) { const f = this.fly[i]; f.t += dt; if (f.t < 0) continue; const v = clamp(f.t / (f.coin ? 0.5 : 0.34)), e = v * v * (3 - 2 * v), x = lerp(f.x, f.tx, e), y = lerp(f.y, f.ty, e) - Math.sin(v * Math.PI) * 40; if (f.coin) coin(c, x, y, 8); else food(c, f.r, { ...f.p, cam: false }, x, y, lerp(this.G.s, 0.45, e)); if (v >= 1) { this.fly.splice(i, 1); if (f.coin) this.bump = 1; else if (f.back) this.fly.push({ ...f, x: f.tx, y: f.ty, tx: this.btn.bin[0], ty: this.btn.bin[1], t: -0.15, back: 0 }); else this.burst(f.tx, f.ty, ['#ffd23e', '#fff'], 8); } }
    drawWords(this, c, dt); if (this.banner) { const b = this.banner; b.t += dt; if (b.t > 1.7) this.banner = null; else { const v = b.t < 0.3 ? ease(clamp(b.t / 0.3)) : b.t > 1.4 ? 1 - (b.t - 1.4) / 0.3 : 1, y = this.L.counter - 34; c.save(); c.globalAlpha = v; c.translate(195, y); c.rotate(-0.03); rr(c, -210, -27, 420, 54, 0, '#e0405b'); c.fillStyle = '#ffd23e'; c.fillRect(-210, -27, 420, 4); c.fillRect(-210, 23, 420, 4); text(c, b.s, lerp(-90, 0, v), 1, 33, '#fff', { font: DISPLAY, max: 370 }); c.restore(); } }
  }
}
export function drawWords(o, c, dt) { for (let i = o.words.length - 1; i >= 0; i--) { const w = o.words[i]; w.t += dt; if (w.t > 0.95) { o.words.splice(i, 1); continue; } const q = w.t < 0.14 ? ease(w.t / 0.14) * 1.12 : 1; c.globalAlpha = clamp((0.95 - w.t) / 0.3); c.save(); c.font = `400 ${w.size}px ${DISPLAY}`; const hw = Math.min(180, c.measureText(w.s).width / 2 + 6); c.translate(clamp(w.x, hw, W - hw), w.y - w.t * 14); c.scale(q, q); text(c, w.s, 0, 0, w.size, w.k, { font: DISPLAY, stroke: '#fff', sw: 7, max: 370 }); c.restore(); c.globalAlpha = 1; } }
