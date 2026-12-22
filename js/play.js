// The play screen: customers and ovens on top, the workbench below. Draws the shift and turns fingers into actions.
import { TAU, clamp, lerp, ease, INK, DISPLAY, ell, rr, text, line, poly, light, dark, mix, heart, coin, star, sprite } from './draw.js';
import { CATS, RECIPES } from './recipes.js';
import { S } from './store.js';
import { Shift } from './shift.js';
import { Bench } from './bench.js';
import { describe, isEmpty } from './kitchen.js';
import { food, icon, finished } from './art-food.js';
import { person } from './art-people.js';
import { shopBack, counterFront, valance, lights, Drift, RAINBOW } from './scene.js';
import { sfx, setTune, grumble } from './audio.js';
import { says } from './synth.js';

const W = 390, SHELF = 98;
export class Play {
  constructor(view, opts) {
    this.view = view; this.opts = opts; this.fx = []; this.words = []; this.fly = []; this.says = []; this.squish = 0; this.t = 0; this.coinShown = 0; this.bump = 0; this.shakeT = 0; this.banner = null; this.paused = false; this.mode = opts.mode;
    this.shift = new Shift({ ...opts, emit: (e, a, b, x) => this.on(e, a, b, x), onOffer: opts.onOffer && ((o, cb) => { this.freeze(); opts.onOffer(o, ok => { this.thaw(); cb(ok); }); }) }); const s = this.shift, cats = [...new Set(s.menu.map(r => r.cat))];
    this.bench = new Bench({ dish: () => s.bench, shelf: c => s.pantry[c] || { a: [], b: [], t: [] }, free: false, tol: () => s.tol, hint: () => s.hint(), bases: cats.flatMap(c => (c === 'drink' ? ['drink:glass', 'drink:mug'] : [c])), look: (c, sh) => s.menu.find(r => r.cat === c && (!sh || r.shape === sh)) || RECIPES.find(r => r.cat === c && (!sh || r.shape === sh)), start: k => { const [c, sh] = k.split(':'); sfx('pick'); s.start(c, sh || ''); }, sfx, burst: (...q) => this.burst(...q), squish: (v = 1) => { this.squish = v; }, word: (...q) => this.word(...q), score: q => s.score(q, 'bench') });
    this.bench.env.bases = cats.flatMap(c => (c === 'drink' ? ['drink:glass', 'drink:mug'] : [c])); this.drift = new Drift(opts.look, 14); this.layout(); setTune('shift');
  }
  layout() {
    const { H, st, sb, scale } = this.view, bh = clamp((H - st - sb) * 0.5, 332, 440), L = (this.L = {}); L.bench = H - sb - bh; L.rail = L.bench - 80; L.counter = L.rail - 12; L.top = st + 50; L.shelf = H - sb - SHELF;
    const top = L.bench + 56, low = L.shelf - 44, room = low - top; this.G = { cx: 190, cy: top + room * 0.52, s: clamp(room / 112, 0.95, 1.75), top }; this.bench.layout(this.G, { y: L.shelf, h: SHELF });
    this.back = shopBack(W, L.top, L.counter, scale, this.opts.look); this.ph = clamp((L.counter - L.top) * 0.52, 84, 160); const gap = Math.min(54, room / 3 + 4), y0 = top + 24; this.btn = { serve: [355, y0], bake: [355, y0 + gap], bin: [355, y0 + gap * 2] }; this.plates = [0, 1, 2].map(i => [33, y0 + i * gap]); this.R = Math.min(24, gap / 2 - 2); this.fuseAt = [346, L.top + 66];
  }
  slotX(i) { const n = this.shift.slots; return W / n * (i + 0.5); }
  gx(g) { const x = this.slotX(g.slot); if (g.state === 'come') return lerp(g.slot < this.shift.slots / 2 ? -60 : W + 60, x, ease(clamp(g.t / 0.55))); if (g.state === 'leave' && g.t > 0.5) return lerp(x, g.slot < this.shift.slots / 2 ? -80 : W + 80, ((g.t - 0.5) / 0.65) ** 2); return x; }
  bubbles(g) {
    const sw = W / this.shift.slots - 6, n = g.items.length, per = n > 3 ? 3 : n === 3 && sw < 118 ? 2 : n, rows = []; for (let k = n; k > 0; k -= per) rows.push(Math.min(per, k)); const z = Math.min(rows[0] === 1 ? 56 : 50, (sw - 6) / rows[0], 92 / rows.length), x = this.slotX(g.slot), y1 = this.L.counter - this.ph * 1.06 - 20, out = [];
    let i = 0; rows.forEach((m, r) => { for (let k = 0; k < m; k++) out.push({ it: g.items[i++], x: x + (k - (m - 1) / 2) * z, y: Math.max(this.L.top + 28 + z / 2, y1 - z / 2 - (rows.length - 1) * z) + r * z, z }); });
    return { list: out, w: rows[0] * z + 8, h: rows.length * z + 8, x, y: out[0].y - z / 2 - 4 };
  }
  ovenX(i) { const n = this.shift.ovens.length, w = Math.min(112, 378 / n); return { x: W / 2 + (i - (n - 1) / 2) * w, w: w - 6 }; }
  get busy() { return this.bench.busy && !!this.shift.bench; }

  // ---- Pip steps in. The clock stops while there is something to read.
  freeze() { this.frozen = (this.frozen || 0) + 1; this.bench.up(); }
  thaw() { this.frozen = Math.max(0, this.frozen - 1); }
  tip(id, x, y, w, h) { if (!this.opts.onTip || S.seen['t_' + id]) return false; this.freeze(); const k = this.view.k; this.opts.onTip(id, x == null ? null : { x: x * k, y: y * k, w: w * k, h: h * k }, () => this.thaw()); return true; }
  lessons() {
    const s = this.shift, L = this.L, G = this.G, d = s.bench, h = s.hint(), box = q => [q[0] - this.R, q[1] - this.R, this.R * 2, this.R * 2 + 6]; if (this.frozen || !this.opts.onTip || s.over) return;
    if (s.ticket && this.tip('ticket', 6, L.bench + 5, 378, 50)) return; if (h?.base && this.tip('base', 4, L.shelf + 4, 382, SHELF - 8)) return;
    if (d && s.guided() && d.cat !== 'cupcake' && !S.seen['c_' + d.cat] && this.tip('how_' + d.cat, G.cx - 74, G.top, 148, L.shelf - G.top - 36)) return;
    if (h?.tab === 'a' && this.tip('a', 4, L.shelf - 30, 382, SHELF + 24)) return; if (h?.act === 'oven' && this.tip('oven', ...box(this.btn.bake))) return; if (h?.tab === 'b' && d.cat === 'cupcake' && this.tip('b', 4, L.shelf - 30, 382, SHELF + 24)) return; if (h?.tab === 't' && this.bench.tab === 't' && this.tip('t', 4, L.shelf - 30, 382, SHELF + 24)) return; if (h?.act === 'serve' && this.tip('serve', ...box(this.btn.serve))) return;
    const i = s.ovens.findIndex(q => q && q.oven.t >= q.oven.dur); if (i >= 0 && this.tip('lift', this.ovenX(i).x - this.ovenX(i).w / 2, L.rail, this.ovenX(i).w, 74)) return;
    if (s.stat.items === 1 && this.tip('free')) return; if (s.stat.items >= 2 && s.stat.items && this.tip('bin', ...box(this.btn.bin))) return;
    if (S.learn > 0 && !s.cozy && s.stat.items && this.tip('hearts', 10, L.top + 1, s.maxLives * 17 + 14, 20)) return; if (S.learn > 0 && s.stat.items >= 2 && d && this.tip('park', this.plates[0][0] - this.R, this.plates[0][1] - this.R, this.R * 2, this.plates[2][1] - this.plates[0][1] + this.R * 2)) return;
    if (s.ticket?.o.chips.length && this.tip('chips', 6, L.bench + 5, 378, 50)) return;
  }

  // ---- fingers
  down(x, y) {
    const s = this.shift, L = this.L, near = ([a, b], r = this.R + 3) => Math.hypot(x - a, y - b) <= r; if (this.paused || this.frozen || s.over) return;
    if (y < L.top && x > W - 58) return this.opts.onPause(); if (s.dark && near(this.fuseAt, 46)) return s.fuse();
    if (y >= L.bench) {
      if (y < L.shelf - 34) { if (near(this.btn.serve)) return s.serve(); if (near(this.btn.bake)) return s.bake(); if (near(this.btn.bin)) return s.bin(); const i = this.plates.findIndex(q => near(q)); if (i >= 0) { if (s.swap(i)) sfx('tap'); return; } if (y < L.bench + 54) { if (s.ticket) { const list = s.guests.filter(g => g.state === 'wait').flatMap(g => g.items.filter(q => !q.done)), n = list.indexOf(s.ticket); s.pin(list[(n + 1) % list.length]); } return; } }
      this.bench.down(x, y); return;
    }
    const under = i => Math.abs(this.ovenX(i).x - x) <= this.ovenX(i).w / 2 + 3;
    if (y >= L.rail - 24) { const i = s.ovens.findIndex((q, k) => under(k) && (y >= L.rail - 6 || s.fires[k] || (q && q.oven.t >= q.oven.dur))); if (i >= 0) { if (s.fires[i]) return s.douse(i); if (s.ovens[i]) { if (!s.take(i, this.busy) && this.busy) sfx('wrong'); return; } if (s.bench && !this.busy && !(this.calmOven?.i === i && this.t < this.calmOven.until)) return s.bake(); if (s.bench) return; } if (y >= L.rail - 6) return; }
    let best = null, bd = 1e9; for (const g of s.guests) if (g.state !== 'leave') for (const b of this.bubbles(g).list) { const d = Math.hypot(b.x - x, b.y - y); if (!b.it.done && d < bd && d < b.z * 0.8) { bd = d; best = b.it; } }
    if (!best) { const g = s.guests.find(q => q.state !== 'leave' && Math.abs(this.slotX(q.slot) - x) < W / s.slots / 2); if (g) best = g.items.find(i => !i.done); }
    if (best) { sfx('tap'); s.pin(best); }
  }
  move(x, y) { if (!this.paused && !this.frozen) this.bench.move(x, y); }
  up() { this.bench.up(); }

  // ---- things that happen
  word(s, x, y, k, size = 26) { this.words.push({ s, x, y, k, size, t: 0 }); if (this.words.length > 14) this.words.shift(); }
  speak(g, s, k = INK) { this.says = this.says.filter(q => q.g !== g); this.says.push({ g, s, k, t: 0 }); }
  burst(x, y, k, n = 8, v = 110) { if (S.set.calm) n = Math.ceil(n / 3); if (this.fx.length < 260) for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (0.4 + Math.random() * 0.8); this.fx.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 50, k: Array.isArray(k) ? k[i % k.length] : k, r: 2 + Math.random() * 3.4, t: 0, l: 0.45 + Math.random() * 0.4 }); } }
  on(e, a, b, z) {
    const s = this.shift, G = this.G, L = this.L; if (!s) return; const ox = i => this.ovenX(i).x, oven = i => [ox(i) - this.ovenX(i).w / 2, L.rail, this.ovenX(i).w, 74], top = g => L.counter - this.ph - 4;
    if (e === 'arrive') { sfx(a.cater ? 'ring' : 'bell'); if (a.critic) this.banner = { s: 'The critic!', t: 0 }; }
    if (e === 'order') { if (a.cater) this.tip('cater', this.slotX(a.slot) - 58, L.top + 16, 116, L.counter - L.top - 10); else if (a.critic) this.tip('critic', this.slotX(a.slot) - 58, L.top + 16, 116, L.counter - L.top - 10); else if (a.isNew && S.day > 1) this.word('New face!', this.slotX(a.slot), top(a), '#8f6cc0', 17); }
    if (e === 'score') {
      const [x, y] = b === 'oven' ? [ox(z), L.rail - 12] : [G.cx, G.top + 12];
      if (a >= 0.95) { sfx('perfect', Math.min(9, s.combo - 1)); this.word('Perfect!', x, y, '#e0405b', 28); this.burst(x, y + 22, ['#ffd23e', '#ff6f91', '#fff'], 10, 150); this.comboPop = 1; if (s.combo && s.combo % 10 === 0) { this.word(s.combo + ' in a row!', 195, G.cy, '#f39a2b', 38); this.burst(195, G.cy, RAINBOW, 40, 260); sfx('star', 2); } }
      else if (a >= 0.7) { sfx('good'); this.word('Great', x, y, '#34a39a', 24); } else if (a >= 0.5) { sfx('good'); this.word('Okay', x, y, '#4b83c4', 21); } else sfx('oops');
    }
    if (e === 'baking') sfx(a.oven.fry ? 'sizzle' : 'oven'); if (e === 'ready') sfx('ding'); if (e === 'lift') { sfx('pick'); if (a.p.baked < 0.8 && CATS[a.cat].bake) this.word('Still raw!', ox(b), L.rail - 10, '#7a6470', 19); }
    if (e === 'burning') { sfx('warn'); this.tip('smoke', ...oven(b)); } if (e === 'helped') this.word('Helper!', ox(b), L.rail - 34, '#8f6cc0', 18); if (e === 'nope') { sfx('wrong'); this.word(a, G.cx, G.cy - 44, '#7a6470', 20); }
    if (e === 'fire') { sfx('alarm'); this.shakeT = 0.4; this.banner = { s: 'FIRE!', t: 0 }; this.burst(ox(a), L.rail + 30, ['#ff9d35', '#ffd23e', '#e0405b'], 24, 200); this.tip('fire', ...oven(a)); } if (e === 'spray') { sfx('spray'); this.burst(ox(a), L.rail + 40, ['#fff', '#d6f0fb', '#a9dcf2'], 12, 150); this.shakeT = 0.08; }
    if (e === 'doused' || e === 'lift') this.calmOven = { i: e === 'lift' ? b : a, until: this.t + 0.6 };
    if (e === 'doused') { sfx('good'); this.burst(ox(a), L.rail + 30, '#fff', 26, 200); this.word('Phew! −' + b, ox(a), L.rail - 12, '#4b83c4', 22); } if (e === 'sprinklers') { sfx('spray'); this.banner = { s: 'Sprinklers! −' + b, t: 0 }; this.wet = 1.6; }
    if (e === 'dark') { sfx('off'); this.tip('dark', this.fuseAt[0] - 30, this.fuseAt[1] - 34, 60, 70); } if (e === 'fuse') { sfx('thud'); this.burst(...this.fuseAt, ['#ffd23e', '#fff'], 8, 120); } if (e === 'light') { sfx('level'); this.banner = { s: 'Lights on!', t: 0 }; }
    if (e === 'bin') { sfx('splat'); this.burst(...this.btn.bin, '#b9a0a7', 12); if (b) this.word('−' + b, this.btn.bin[0], this.btn.bin[1] - 26, '#a32442', 20); }
    if (e === 'plate') { const g = a.guest, q = this.bubbles(g).list.find(v => v.it === a); this.fly.push({ r: { ...b.r }, p: b.p, x: G.cx, y: G.cy, tx: q.x, ty: q.y, t: 0 }); sfx(z.q >= 0.8 ? 'serve' : 'oops'); if (z.q < 0.8) this.speak(g, z.notes[0] || 'Hmm...', z.q < 0.55 ? '#a32442' : '#8a5a16'); }
    if (e === 'refuse') { sfx('refuse'); this.shakeT = 0.3; this.speak(a, z || 'No thank you!', '#a32442'); const x = this.slotX(a.slot); this.fly.push({ r: { ...b.r }, p: b.p, x: G.cx, y: G.cy, tx: x, ty: L.counter - 30, t: 0, back: 1 }); this.word('Sent back!', x, top(a) - 14, '#a32442', 20); }
    if (e === 'heart') { this.lostHeart = 0.8; if (s.lives === 1 && s.maxLives > 1) this.banner = { s: 'Last heart!', t: 0 }; } if (e === 'goal') { this.word('Goal! +' + a.pay, 195, L.top + 44, '#4faa48', 24); sfx('star', 1); }
    if (e === 'review') this.banner = { s: b ? 'Rave review!' : 'Bad review', t: 0 };
    if (e === 'pay') { const x = this.slotX(a.slot), y = L.counter - this.ph; setTimeout(() => { sfx('coin'); this.word('+' + (a.pay + a.tip), x, y - 6, '#c07d12', 27); for (let i = 0; i < 7; i++) this.fly.push({ coin: 1, x: x + Math.random() * 30 - 15, y: y + 20 + Math.random() * 20, tx: 34, ty: L.top - 26, t: -i * 0.05 }); if (a.mood === 2) this.burst(x, y + 20, ['#ff6f91', '#ffb3c8'], 10); if (a.heartUp) this.word('Friendship up!', x, y - 34, '#e0405b', 17); }, 260); }
    if (e === 'grumble') { const v = grumble(a.g, b); a.huff = 0.5; this.word(says(a.g, v), this.slotX(a.slot) + (a.slot < s.slots / 2 ? 26 : -26), L.counter - this.ph * 0.98, b ? '#c22240' : '#a0561c', 19); }
    if (e === 'walkout') { sfx('sad'); this.speak(a, a.cater ? 'Out of time!' : a.critic ? 'Dreadful!' : "I'm leaving!", '#a32442'); this.shakeT = 0.3; }
    if (e === 'rush') { setTune(a ? 'rush' : 'shift'); if (a) { this.banner = { s: 'Rush hour!', t: 0 }; sfx('star', 1); this.tip('rush', 110, L.top - 46, 166, 38); } }
    if (e === 'closing') this.banner = { s: 'Last orders!', t: 0 };
    if (e === 'over') { this.bench.up(); if (s.failed) { this.banner = { s: 'Closed early!', t: 0 }; sfx('sad'); } setTimeout(() => this.opts.onOver(s), s.failed ? 1500 : 700); }
  }

  frame(c, dt) {
    if (this.paused || this.frozen) dt = 0;
    const s = this.shift, L = this.L, { H, sb } = this.view; this.t += dt; const t = this.t; s.update(dt); this.bench.update(dt); if (dt) this.lessons();
    this.squish = Math.max(0, this.squish - dt * 6); this.shakeT = Math.max(0, this.shakeT - dt); this.comboPop = Math.max(0, (this.comboPop || 0) - dt * 4); this.lostHeart = Math.max(0, (this.lostHeart || 0) - dt);
    c.save(); if (this.shakeT && !S.set.calm) c.translate(Math.sin(t * 70) * 4 * this.shakeT / 0.3, 0);
    c.drawImage(this.back, 0, 0, this.back.w, this.back.h); if (this.opts.look) { c.save(); c.beginPath(); c.rect(0, L.top, W, L.counter - L.top); c.clip(); this.drift.draw(c, dt, L.counter, t); c.restore(); } lights(c, L.top + 14, W, t);
    for (const g of s.guests) { const m = g.state === 'leave' ? g.mood : g.pat > 0.55 ? 1 : g.pat > 0.25 ? 0 : -1, jit = m < 0 && g.state === 'wait' ? Math.sin(t * 30) * 1.2 : 0, hf = (g.huff = Math.max(0, (g.huff || 0) - dt)), puff = hf ? Math.sin((0.5 - hf) * 6.28) : 0; person(c, g.g, this.gx(g) + jit + puff * Math.sin(t * 42) * 2, L.counter + 8 - Math.max(0, puff) * 6, this.ph * (g.g.kid ? 0.88 : 1), m, t, 1); }
    counterFront(c, L.counter, W, 90); valance(c, L.top, W);
    for (const g of s.guests) if (g.state === 'wait' || (g.state === 'come' && g.t > 0.4) || (g.state === 'leave' && g.t < 0.35 && !g.left)) this.bubble(c, g, t);
    this.speech(c, dt); this.rail(c, t); if (s.dark) this.gloom(c, t); if (this.wet > 0) { this.wet -= dt; for (let i = 0; i < 40; i++) { const x = (i * 53 + t * 90) % W, y = L.top + ((i * 97 + t * 620) % (L.bench - L.top)); line(c, [[x, y], [x - 2, y + 12]], 'rgba(150,210,240,.75)', 2.4); } } this.hud(c, t);
    this.workbench(c, t, H, sb); this.effects(c, dt); c.restore();
  }
  hud(c, t) {
    const s = this.shift, y = this.L.top - 26; this.coinShown = lerp(this.coinShown, s.stat.coins, 0.14); this.bump = Math.max(0, this.bump - 0.06); const n = Math.round(this.coinShown);
    rr(c, 10, y - 17, 92, 34, 17, '#fff'); coin(c, 28, y, 12 * (1 + this.bump * 0.3)); text(c, n < 0 ? '−' + -n : String(n), 46, y + 1, 19, n < 0 ? '#a32442' : INK, { font: DISPLAY, align: 'left' });
    rr(c, 112, y - 17, 162, 34, 17, '#fff'); if (s.mode === 'rush') text(c, s.stat.served + ' served', 193, y + 1, 18, INK, { font: DISPLAY });
    else { const f = clamp(s.t / s.dur); rr(c, 122, y + 2, 142, 9, 4.5, '#f6dfe4'); if (!s.calm) rr(c, 122 + 142 * 0.42, y + 2, 142 * 0.24, 9, 0, '#ffd98a'); rr(c, 122, y + 2, Math.max(9, 142 * f), 9, 4.5, s.rushing ? '#f39a2b' : '#ff6f91'); text(c, f >= 1 ? 'Last orders' : s.rushing ? 'Rush hour!' : 'Day ' + S.day, 193, y - 7, 14, INK, { weight: 900 }); }
    if (s.combo > 1) { const q = 1 + this.comboPop * 0.25; c.save(); c.translate(306, y); c.scale(q, q); rr(c, -23, -16, 46, 32, 16, s.combo > 9 ? '#f39a2b' : '#e0405b'); text(c, '×' + s.combo, 0, 1, 18, '#fff', { font: DISPLAY, max: 40 }); c.restore(); }
    rr(c, W - 48, y - 18, 38, 36, 14, '#fff'); rr(c, W - 36, y - 8, 5, 16, 2, INK); rr(c, W - 27, y - 8, 5, 16, 2, INK);
    if (!s.cozy && !s.teach) { const w = s.maxLives * 17 + 12, y2 = this.L.top + 12; rr(c, 10, y2 - 11, w, 22, 11, '#fff'); for (let i = 0; i < s.maxLives; i++) { const gone = i >= s.lives, q = gone && i === s.lives && this.lostHeart ? 1 + this.lostHeart : 1; heart(c, 24 + i * 17, y2, 6.8 * q, gone ? (q > 1.05 ? '#e0405b' : '#ecd5da') : '#e0405b'); } }
    const G = s.plan.goals; if (G.length && !s.teach) { const y2 = this.L.top + 12; rr(c, W - 78, y2 - 11, 68, 22, 11, '#fff'); G.forEach((_, i) => { const x = W - 64 + i * 20; s.met[i] ? (ell(c, x, y2, 7.5, 7.5, '#5fb45a'), line(c, [[x - 3.4, y2], [x - 1, y2 + 2.8], [x + 3.6, y2 - 3]], '#fff', 2.2)) : (ell(c, x, y2, 7, 7), (c.strokeStyle = '#e7bfc8'), (c.lineWidth = 2.2), c.stroke()); }); }
  }
  pic(it, z = 52) { return (it.pic ||= icon({ id: it.o.id, name: '', cat: it.o.cat, spec: it.o }, z)); }
  bubble(c, g, t) {
    const b = this.bubbles(g), s = this.shift, pop = g.state === 'wait' && g.t < 0.25 ? ease(g.t / 0.25) : 1; c.save(); c.translate(b.x, b.y + b.h); c.scale(pop, pop); c.translate(-b.x, -b.y - b.h); const bg = g.critic ? '#fff3c9' : g.cater ? '#e4f1fb' : '#fff';
    rr(c, b.x - b.w / 2, b.y + 3, b.w, b.h, 16, 'rgba(67,18,31,.18)'); c.fillStyle = bg; c.beginPath(); c.moveTo(b.x - 8, b.y + b.h - 2); c.lineTo(b.x, b.y + b.h + 9); c.lineTo(b.x + 8, b.y + b.h - 2); c.fill(); rr(c, b.x - b.w / 2, b.y, b.w, b.h, 16, bg);
    for (const q of b.list) {
      const it = q.it, r = q.z / 2 - 2, on = s.ticket === it; if (on) { rr(c, q.x - r, q.y - r, r * 2, r * 2, 12, '#ffd3dc'); c.strokeStyle = '#e0405b'; c.lineWidth = 2.6; c.stroke(); }
      c.globalAlpha = it.done ? 0.35 : 1; const ic = this.pic(it); c.drawImage(ic, q.x - q.z * 0.46, q.y - q.z * 0.46, q.z * 0.92, q.z * 0.92); c.globalAlpha = 1;
      if (it.done) { const ok = it.q >= 0.8, k = ok ? '#5fb45a' : it.q >= 0.55 ? '#f0a52c' : '#c94058', z = Math.min(12, r * 0.6); ell(c, q.x, q.y, z, z, k); if (ok) line(c, [[q.x - z * 0.42, q.y], [q.x - z * 0.12, q.y + z * 0.34], [q.x + z * 0.45, q.y - z * 0.38]], '#fff', 3); else text(c, it.q >= 0.55 ? '~' : '!', q.x, q.y + 1, z * 1.5, '#fff', { weight: 900 }); }
      else if (it.o.chips.length) { ell(c, q.x + r - 4, q.y - r + 5, 7.5, 7.5, '#c22240'); text(c, '!', q.x + r - 4, q.y - r + 5.5, 11.5, '#fff', { weight: 900 }); }
    }
    if (!s.cozy && g.state !== 'leave') { const w = b.w - 16, k = g.pat > 0.55 ? '#6cbf62' : g.pat > 0.25 ? '#f5b52e' : '#e0405b', y = b.y + b.h - 3; rr(c, b.x - w / 2 - 2, y - 2, w + 4, 9, 4.5, '#fff'); rr(c, b.x - w / 2, y, Math.max(5, w * g.pat), 5, 2.5, k); }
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
  rail(c, t) {
    const s = this.shift, y = this.L.rail, hint = s.guided() && !s.bench;
    s.ovens.forEach((d, i) => {
      const { x, w } = this.ovenX(i), v = d?.oven, ready = d && v.t >= v.dur, late = d && v.t > v.dur + v.win, fire = s.fires[i], bob = ready ? Math.abs(Math.sin(t * 8)) * 3 : 0, k = fire ? '#7a3a3a' : v?.fry ? '#5a78c9' : '#e6667b';
      c.save(); c.translate(fire ? Math.sin(t * 50) * 1.6 : 0, -bob); rr(c, x - w / 2, y + 5, w, 72, 13, dark(k, 0.3)); rr(c, x - w / 2, y + 2, w, 71, 13, k); rr(c, x - w / 2 + 5, y + 7, w - 10, 9, 4, light(k, 0.35)); for (let q = -1; q < 2; q++) ell(c, x + q * 13, y + 11.5, 3, 3, '#fff');
      rr(c, x - w / 2 + 5, y + 20, w - 10, 48, 9, fire ? '#ff7a2f' : s.dark ? '#3a2633' : d ? (v.fry ? '#f7cf6c' : late ? '#5c3a33' : '#ffb45c') : '#6d3140');
      if (d) {
        food(c, d.r, { ...d.p, cam: false }, x, y + 45, 0.42); const f = v.t / v.dur, q = ready ? clamp((v.t - v.dur) / v.win) : f;
        rr(c, x - w / 2 + 8, y + 60, w - 16, 7, 3.5, 'rgba(255,255,255,.85)'); rr(c, x - w / 2 + 8, y + 60, Math.max(7, (w - 16) * (ready ? 1 - q : f)), 7, 3.5, late ? '#3a1a1a' : ready ? '#4faa48' : '#ff6f91');
        if (ready) { const lab = late ? 'Burning!' : 'Ready!'; rr(c, x - 29, y - 13, 58, 20, 10, late ? '#8e1c33' : '#4faa48'); text(c, lab, x, y - 2.5, 13.5, '#fff', { weight: 900 }); }
        if (late) for (let j = 0; j < 4; j++) { const u = (t * 0.7 + j / 4) % 1; c.globalAlpha = 0.5 * (1 - u); ell(c, x + Math.sin(t * 3 + j * 2) * 10, y - u * 40, 7 + u * 11, 7 + u * 11, '#5b4a4f'); } c.globalAlpha = 1;
        if (ready && hint) this.arrow(c, x, y - 34, t);
      }
      if (fire) { for (let j = 0; j < 7; j++) { const u = (t * 1.5 + j * 0.31) % 1, a = x - w / 2 + 12 + (j / 6) * (w - 24) + Math.sin(t * 9 + j) * 3, h = (30 + (j % 3) * 14) * (0.6 + fire.hp / 14); for (const [q, kk] of [[1, '#e0405b'], [0.72, '#ff9d35'], [0.42, '#ffe15a']]) { c.beginPath(); c.moveTo(a - 11 * q, y + 62); c.quadraticCurveTo(a - 13 * q, y + 62 - h * q * 0.6, a + Math.sin(t * 13 + j) * 4, y + 62 - h * q * (0.9 + 0.35 * Math.sin(t * 11 + j * 2)) - 14 * q); c.quadraticCurveTo(a + 13 * q, y + 62 - h * q * 0.6, a + 11 * q, y + 62); c.closePath(); c.fillStyle = kk; c.fill(); } c.globalAlpha = 0.35 * (1 - u); ell(c, a, y - 10 - u * 50, 8 + u * 12, 8 + u * 12, '#4a3a40'); c.globalAlpha = 1; } rr(c, x - 37, y + 50, 74, 21, 10, '#8e1c33'); text(c, 'Tap tap tap!', x, y + 61, 12.5, '#fff', { weight: 900, max: 66 }); }
      c.restore();
    });
  }
  arrow(c, x, y, t) { const b = Math.abs(Math.sin(t * 5)) * 8; poly(c, [[x - 14, y - 12 - b], [x + 14, y - 12 - b], [x, y + 7 - b]], '#fff'); poly(c, [[x - 10, y - 10 - b], [x + 10, y - 10 - b], [x, y + 3 - b]], '#e0405b'); }
  workbench(c, t, H, sb) {
    const L = this.L, s = this.shift, G = this.G, d = s.bench, h = s.hint(), R = this.R; c.fillStyle = '#ffc9d3'; c.fillRect(0, L.bench - 1, W, H - L.bench + 1); c.fillStyle = '#ffd9e0'; for (let x = 0; x < W; x += 60) c.fillRect(x, L.bench, 30, H - L.bench); c.fillStyle = '#fff'; c.fillRect(0, L.bench - 1, W, 5);
    this.ticket(c, t);
    // plates to set things aside
    this.plates.forEach(([x, y], i) => { ell(c, x, y + 3, R, R, 'rgba(67,18,31,.14)'); ell(c, x, y, R, R, '#fff'); ell(c, x, y, R * 0.74, R * 0.74, '#ffeaf0'); const q = s.park[i]; if (q) food(c, q.r, { ...q.p, cam: false }, x, y - 1, R / 62); });
    if (d) { ell(c, G.cx, G.cy + 46 * G.s, 50 * G.s, 8, 'rgba(255,255,255,.55)'); this.bench.draw(c, this.squish); } else { rr(c, G.cx - 92, G.cy - 42, 184, 84, 26, '#ffe9ed'); text(c, 'What will it be?', G.cx, G.cy - 10, 21, INK, { font: DISPLAY, max: 170 }); text(c, s.ovens.some(q => q && q.oven.t >= q.oven.dur) ? 'Something is ready!' : 'Pick from the shelf below', G.cx, G.cy + 16, 14, '#8a4a5a', { weight: 700, max: 168 }); }
    const bake = d && CATS[d.cat].bake && !(d.p.baked >= 0.8), empty = !d || isEmpty(d), B = (id, k, on, label) => { const [x, y] = this.btn[id]; c.globalAlpha = on ? 1 : 0.38; ell(c, x, y + 3, R, R, dark(k, 0.3)); ell(c, x, y, R, R, k); c.globalAlpha = 1; if (label) text(c, label, x, y + R * 0.52, 11, '#fff', { weight: 900 }); return [x, y - R * 0.18]; };
    let [x, y] = B('serve', '#4faa48', !empty, 'Serve'); poly(c, [[x, y - 11], [x + 10, y], [x + 4, y], [x + 4, y + 7], [x - 4, y + 7], [x - 4, y], [x - 10, y]], '#fff'); [x, y] = B('bake', '#ee8a2c', bake && !empty, d?.cat === 'donut' ? 'Fry' : 'Oven'); rr(c, x - 10, y - 10, 20, 17, 4, '#fff'); rr(c, x - 7, y - 4, 14, 8, 2, '#ee8a2c'); [x, y] = B('bin', '#8d7680', !!d, 'Bin'); rr(c, x - 7, y - 5, 14, 12, 3, '#fff'); rr(c, x - 9, y - 9, 18, 3, 1.5, '#fff');
    c.save(); c.translate(0, 0); this.bench.drawShelf(c, H); c.restore(); if (sb) { c.fillStyle = '#c97250'; c.fillRect(0, H - sb, W, sb); }
    // the guide
    if (h && !this.bench.hold) { const p = h.act === 'oven' ? this.btn.bake : h.act === 'serve' ? this.btn.serve : h.act === 'bin' ? this.btn.bin : null; if (p) this.arrow(c, p[0], p[1] - R - 4, t); else { const on = h.base ? this.bench.list.findIndex(k => k.split(':')[0] === h.base && (!h.shape || k.split(':')[1] === h.shape)) : h.tab === this.bench.tab && this.bench.key !== h.key ? this.bench.list.indexOf(h.key) : -1; if (on >= 0) { const ax = this.bench.itemX(on); if (ax > 40 && ax < W - 40) this.arrow(c, ax, L.shelf + (d ? 14 : -2), t); else this.bench.scroll = clamp(this.bench.scroll + (ax < W / 2 ? -6 : 6), 0, this.bench.maxScroll()); } } }
  }
  ticket(c, t) {
    const L = this.L, s = this.shift, it = s.ticket, y = L.bench + 7; rr(c, 6, y + 2, 378, 47, 13, 'rgba(67,18,31,.16)'); rr(c, 6, y, 378, 46, 13, '#fffdf8'); if (!it) { text(c, 'Tap a customer to see their order', 195, y + 24, 15.5, '#8a4a5a'); return; }
    c.drawImage(this.pic(it), 10, y + 1, 44, 44); const o = it.o, chips = o.chips.join(', '); c.font = '900 13px Nunito, sans-serif'; const cw = chips ? Math.min(210, c.measureText(chips).width + 14) : 0; text(c, o.name, 58, y + (it.two ? 11 : 14), it.two ? 14.5 : 15.5, INK, { font: DISPLAY, align: 'left', max: 308 - (cw ? cw + 6 : 0) }); if (cw) { const h = it.two ? 16 : 20; rr(c, 380 - cw - 2, y + (it.two ? 3 : 4), cw, h, h / 2, '#c22240'); text(c, chips, 380 - cw / 2 - 2, y + (it.two ? 11.5 : 14.5), it.two ? 12 : 13, '#fff', { weight: 900, max: cw - 10 }); }
    // everything it needs, with its colour. A long order takes two lines, so it never gets too small to read
    const list = (it.words ||= describe(o)); c.font = '800 13px Nunito, sans-serif'; const wide = q => c.measureText(q[0]).width + 21, sum = L => L.reduce((n, q) => n + wide(q), 0), full = sum(list); let rows = [list];
    if (full * 0.88 > 318 && list.length > 1) { let best = 1, bw = 1e9; for (let i = 1; i < list.length; i++) { const w = Math.max(sum(list.slice(0, i)), sum(list.slice(i))); if (w < bw) { bw = w; best = i; } } rows = [list.slice(0, best), list.slice(best)]; }
    const k = Math.min(rows.length > 1 ? 0.92 : 1, 318 / Math.max(...rows.map(sum))); rows.forEach((row, i) => { c.font = '800 13px Nunito, sans-serif'; const y0 = rows.length > 1 ? y + 26.5 + i * 12.5 : y + 33, ws = row.map(wide); let x = 58; row.forEach(([q, col], n) => { ell(c, x + 5 * k, y0, 4.6 * k, 4.6 * k, col); c.strokeStyle = 'rgba(67,18,31,.35)'; c.lineWidth = 1; c.stroke(); text(c, q, x + 13 * k, y0 + 0.5, 13 * k, '#5b2a38', { align: 'left' }); x += ws[n] * k; }); }); if (rows.length > 1) it.two = true;
  }
  effects(c, dt) {
    for (let i = this.fx.length - 1; i >= 0; i--) { const p = this.fx[i]; p.t += dt; if (p.t > p.l) { this.fx.splice(i, 1); continue; } p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const q = 1 - p.t / p.l; ell(c, p.x, p.y, p.r * q, p.r * q, p.k); }
    for (let i = this.fly.length - 1; i >= 0; i--) { const f = this.fly[i]; f.t += dt; if (f.t < 0) continue; const v = clamp(f.t / (f.coin ? 0.5 : 0.34)), e = v * v * (3 - 2 * v), x = lerp(f.x, f.tx, e), y = lerp(f.y, f.ty, e) - Math.sin(v * Math.PI) * 40; if (f.coin) coin(c, x, y, 8); else food(c, f.r, { ...f.p, cam: false }, x, y, lerp(this.G.s, 0.45, e)); if (v >= 1) { this.fly.splice(i, 1); if (f.coin) this.bump = 1; else if (f.back) this.fly.push({ ...f, x: f.tx, y: f.ty, tx: this.btn.bin[0], ty: this.btn.bin[1], t: -0.15, back: 0 }); else this.burst(f.tx, f.ty, ['#ffd23e', '#fff'], 8); } }
    drawWords(this, c, dt); if (this.banner) { const b = this.banner; b.t += dt; if (b.t > 1.7) this.banner = null; else { const v = b.t < 0.3 ? ease(b.t / 0.3) : b.t > 1.4 ? 1 - (b.t - 1.4) / 0.3 : 1, y = this.L.counter - 34; c.save(); c.globalAlpha = v; c.translate(195, y); c.rotate(-0.03); rr(c, -210, -27, 420, 54, 0, '#e0405b'); c.fillStyle = '#ffd23e'; c.fillRect(-210, -27, 420, 4); c.fillRect(-210, 23, 420, 4); text(c, b.s, lerp(-90, 0, v), 1, 33, '#fff', { font: DISPLAY, max: 370 }); c.restore(); } }
  }
}
export function drawWords(o, c, dt) { for (let i = o.words.length - 1; i >= 0; i--) { const w = o.words[i]; w.t += dt; if (w.t > 0.95) { o.words.splice(i, 1); continue; } const q = w.t < 0.14 ? ease(w.t / 0.14) * 1.12 : 1; c.globalAlpha = clamp((0.95 - w.t) / 0.3); c.save(); c.font = `400 ${w.size}px ${DISPLAY}`; const hw = Math.min(180, c.measureText(w.s).width / 2 + 6); c.translate(clamp(w.x, hw, W - hw), w.y - w.t * 14); c.scale(q, q); text(c, w.s, 0, 0, w.size, w.k, { font: DISPLAY, stroke: '#fff', sw: 7, max: 370 }); c.restore(); c.globalAlpha = 1; } }
