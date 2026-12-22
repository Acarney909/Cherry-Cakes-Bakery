// The play screen: turns a Shift into pictures and fingers into moves.
import { TAU, clamp, lerp, ease, INK, ell, rr, text, line, curve, coin, heart, star, mix, dark, light, DISPLAY } from './draw.js';
import { Shift } from './shift.js';
import { Step } from './steps.js';
import { CATS } from './recipes.js';
import { S } from './store.js';
import { icon, food } from './art-food.js';
import { person } from './art-people.js';
import { shopBack, counterFront, valance, lights, Drift, RAINBOW } from './scene.js';
import { sfx, setTune, grumble } from './audio.js';
import { says } from './synth.js';

const W = 390;
export class Play {
  constructor(view, opts) {
    this.view = view; this.opts = opts; this.fx = []; this.words = []; this.fly = []; this.squish = 0; this.t = 0; this.coinShown = 0; this.bump = 0; this.shakeT = 0; this.banner = null; this.paused = false;
    this.shift = new Shift({ ...opts, emit: (e, a, b) => this.on(e, a, b) }); this.drift = new Drift(opts.look, 14); this.layout(); setTune('shift');
  }
  layout() {
    const { H, st, sb, scale } = this.view, bh = clamp((H - st - sb) * 0.42, 286, 372), L = (this.L = {}); L.bench = H - sb - bh; L.rail = L.bench - 80; L.counter = L.rail - 12; L.top = st + 50; L.bh = bh;
    const shelf = H - sb - 58, itemMid = (L.bench + 46 + shelf - 46) / 2; this.G = { cx: 195, cy: itemMid + 4, s: clamp((shelf - 46 - L.bench - 46) / 104, 1.25, 1.75), shelf, top: L.bench + 40, bottom: H - sb };
    // hands-on steps have no jars below them, so the food can be bigger
    this.G2 = { ...this.G, cy: this.G.cy + 22, s: this.G.s * 1.14 };
    this.back = shopBack(W, L.top, L.counter, scale, this.opts.look); this.ph = clamp((L.counter - L.top) * 0.54, 100, 160);
  }
  slotX(i) { const n = this.shift.slots; return W / n * (i + 0.5); }
  gx(g) { const x = this.slotX(g.slot); if (g.state === 'come') return lerp(g.slot < this.shift.slots / 2 ? -60 : W + 60, x, ease(clamp(g.t / 0.55))); if (g.state === 'leave' && g.t > 0.5) return lerp(x, g.slot < this.shift.slots / 2 ? -80 : W + 80, ((g.t - 0.5) / 0.65) ** 2); return x; }
  bubbles(g) {
    const sw = W / this.shift.slots - 6, n = g.items.length, rows = n === 3 && sw < 118 ? [2, 1] : [n], z = Math.min(rows[0] === 1 ? 56 : 50, (sw - 6) / rows[0]), x = this.slotX(g.slot), y1 = this.L.counter - this.ph * 1.06 - 20, out = [];
    let i = 0; rows.forEach((m, r) => { for (let k = 0; k < m; k++) out.push({ it: g.items[i++], x: x + (k - (m - 1) / 2) * z, y: Math.max(this.L.top + 30 + z / 2, y1 - z / 2 - (rows.length - 1) * z) + r * z, z }); });
    return { list: out, w: rows[0] * z + 8, h: rows.length * z + 8, x, y: out[0].y - z / 2 - 4 };
  }
  ovenX(i) { const n = this.shift.ovens.length, w = Math.min(112, 378 / n); return { x: W / 2 + (i - (n - 1) / 2) * w, w: w - 6 }; }

  // ---- fingers
  down(x, y) {
    const s = this.shift; if (this.paused || s.over) return;
    if (y < this.L.top && x > W - 58) return this.opts.onPause();
    if (y >= this.L.bench) { s.bench?.cur?.down(x, y); return; }
    const under = i => Math.abs(this.ovenX(i).x - x) <= this.ovenX(i).w / 2 + 3, ready = it => it && it.bakeT >= it.bakeDur;
    if (y >= this.L.rail - 22) { const it = s.ovens.find((q, i) => q && under(i) && (y >= this.L.rail - 6 || ready(q))); if (it) return s.choose(it); if (y >= this.L.rail - 6) return; }
    let best = null, bd = 1e9; for (const g of s.guests) if (g.state === 'wait' || g.state === 'come') for (const b of this.bubbles(g).list) { const d = Math.hypot(b.x - x, b.y - y); if (d < bd && d < b.z * 0.8) { bd = d; best = b.it; } }
    if (!best) { const g = s.guests.find(q => q.state !== 'leave' && Math.abs(this.slotX(q.slot) - x) < W / s.slots / 2); if (g) best = g.items.find(i => i.status === 'oven' && i.bakeT >= i.bakeDur) || g.items.find(i => i.status === 'wait'); }
    if (best) { if (best.status === 'wait') sfx('tap'); s.choose(best); }
  }
  move(x, y) { if (!this.paused) this.shift.bench?.cur?.move(x, y); }
  up() { this.shift.bench?.cur?.up(); }

  // ---- things that happen
  word(s, x, y, k, size = 26) { this.words.push({ s, x, y, k, size, t: 0 }); }
  burst(x, y, k, n = 8, v = 110) { if (S.set.calm) n = Math.ceil(n / 3); if (this.fx.length < 260) for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (0.4 + Math.random() * 0.8); this.fx.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 50, k: Array.isArray(k) ? k[i % k.length] : k, r: 2 + Math.random() * 3.4, t: 0, l: 0.45 + Math.random() * 0.4 }); } }
  on(e, a, b) {
    const s = this.shift, G = this.G, L = this.L;
    if (e === 'step') {
      const it = a, self = this;
      const env = { get G() { return !it.cur || it.cur.kind === 'pick' ? self.G : self.G2; }, tol: s.tol, teach: (S.rec[it.r.id]?.n || 0) < 2, sfx, burst: (...q) => this.burst(...q), squish: (v = 1) => { this.squish = v; }, finish: (st, sc) => { if (it.cur === st && it.status !== 'void' && !s.over) s.stepDone(it, sc); } };
      return new Step(b, it, env);
    }
    if (e === 'arrive') sfx('bell');
    if (e === 'order' && a.isNew && S.day > 1) this.word('New face!', this.slotX(a.slot), this.L.counter - this.ph - 4, '#8f6cc0', 17);
    if (e === 'score') {
      const x = a.status === 'bench' ? G.cx : a.slot != null ? this.ovenX(a.slot).x : G.cx, y = a.status === 'bench' ? G.top + 50 : this.L.rail - 12;
      if (b >= 0.95) { sfx('perfect', Math.min(9, s.combo - 1)); this.word('Perfect!', x, y, '#e0405b', 30); this.burst(x, y + 26, ['#ffd23e', '#ff6f91', '#fff'], 12, 150); this.comboPop = 1; if (s.combo && s.combo % 10 === 0) { this.word(s.combo + ' in a row!', 195, G.cy, '#f39a2b', 38); this.burst(195, G.cy, RAINBOW, 40, 260); sfx('star', 2); } }
      else if (b >= 0.7) { sfx('good'); this.word('Great', x, y, '#34a39a', 25); } else if (b >= 0.5) { sfx('good'); this.word('Good', x, y, '#4b83c4', 22); } else { sfx('oops'); this.word('Oops', x, y, '#7a6470', 22); }
    }
    if (e === 'baking') sfx(a.fry ? 'sizzle' : 'oven'); if (e === 'ready') sfx('ding');
    if (e === 'early') { this.word('Not yet', this.ovenX(a.slot).x, this.L.rail - 10, '#7a6470', 18); sfx('tap'); }
    if (e === 'helped') this.word('Helper!', this.ovenX(a.slot).x, this.L.rail - 34, '#8f6cc0', 18);
    if (e === 'ovenfull') this.word('Ovens full', 195, this.L.rail - 10, '#7a6470', 19);
    if (e === 'plate') { sfx('serve'); const g = a.guest, q = this.bubbles(g).list.find(z => z.it === a); this.fly.push({ r: a.r, p: a.p, x: G.cx, y: G.cy, tx: q.x, ty: q.y, t: 0 }); }
    if (e === 'pay') { const x = this.slotX(a.slot), y = this.L.counter - this.ph; setTimeout(() => { sfx('coin'); this.word('+' + (a.pay + a.tip), x, y - 6, '#c07d12', 27); for (let i = 0; i < 7; i++) this.fly.push({ coin: 1, x: x + Math.random() * 30 - 15, y: y + 20 + Math.random() * 20, tx: 34, ty: this.L.top - 26, t: -i * 0.05 }); if (a.mood === 2) this.burst(x, y + 20, ['#ff6f91', '#ffb3c8'], 10); if (a.heartUp) this.word('Friendship up!', x, y - 34, '#e0405b', 17); }, 260); }
    if (e === 'grumble') { const v = grumble(a.g, b); a.huff = 0.5; this.word(says(a.g, v), this.slotX(a.slot) + (a.slot < s.slots / 2 ? 26 : -26), L.counter - this.ph * 0.98, b ? '#c22240' : '#a0561c', 19); }
    if (e === 'walkout') { sfx('sad'); this.word(this.shift.mode === 'rush' ? 'Lost one!' : 'Maybe next time', this.slotX(a.slot), this.L.counter - this.ph - 6, '#7a6470', 17); this.shakeT = 0.3; }
    if (e === 'rush') { setTune(a ? 'rush' : 'shift'); if (a) { this.banner = { s: 'Rush hour!', t: 0 }; sfx('star', 1); } }
    if (e === 'closing') this.banner = { s: 'Last orders!', t: 0 };
    if (e === 'over') { setTimeout(() => this.opts.onOver(this.shift), 700); }
  }

  frame(c, dt) {
    if (this.paused) dt = 0;
    const s = this.shift, L = this.L, { H } = this.view; this.t += dt; const t = this.t; s.update(dt);
    this.squish = Math.max(0, this.squish - dt * 6); this.shakeT = Math.max(0, this.shakeT - dt); this.comboPop = Math.max(0, (this.comboPop || 0) - dt * 4);
    c.save(); if (this.shakeT && !S.set.calm) c.translate(Math.sin(t * 70) * 4 * this.shakeT / 0.3, 0);
    c.drawImage(this.back, 0, 0, this.back.w, this.back.h); if (this.opts.look) { c.save(); c.beginPath(); c.rect(0, L.top, W, L.counter - L.top); c.clip(); this.drift.draw(c, dt, L.counter, t); c.restore(); } lights(c, L.top + 14, W, t);
    for (const g of s.guests) { const m = g.state === 'leave' ? g.mood : g.pat > 0.55 ? 1 : g.pat > 0.25 ? 0 : -1, jit = m < 0 && g.state === 'wait' ? Math.sin(t * 30) * 1.2 : 0, hf = (g.huff = Math.max(0, (g.huff || 0) - dt)), puff = hf ? Math.sin((0.5 - hf) * 6.28) : 0; person(c, g.g, this.gx(g) + jit + puff * Math.sin(t * 42) * 2, L.counter + 8 - Math.max(0, puff) * 6, this.ph * (g.g.kid ? 0.88 : 1), m, t, 1); }
    counterFront(c, L.counter, W, 90); valance(c, L.top, W); this.hud(c, t);
    for (const g of s.guests) if (g.state === 'wait' || (g.state === 'come' && g.t > 0.4) || (g.state === 'leave' && g.t < 0.35 && !g.left)) this.bubble(c, g, t);
    this.rail(c, t); this.workbench(c, t); this.effects(c, dt); c.restore();
  }
  hud(c, t) {
    const s = this.shift, y = this.L.top - 26; this.coinShown = lerp(this.coinShown, s.stat.coins, 0.14); this.bump = Math.max(0, this.bump - 0.06);
    rr(c, 10, y - 17, 92, 34, 17, '#fff'); coin(c, 28, y, 12 * (1 + this.bump * 0.3)); text(c, String(Math.round(this.coinShown)), 46, y + 1, 19, INK, { font: DISPLAY, align: 'left' });
    if (s.mode === 'rush') { rr(c, 118, y - 17, 154, 34, 17, '#fff'); for (let i = 0; i < 3; i++) heart(c, 140 + i * 24, y, 9, i < s.lives ? '#e0405b' : '#ecd5da'); text(c, s.stat.served + ' served', 238, y + 1, 14, INK, { max: 60 }); }
    else { const f = clamp(s.t / s.dur); rr(c, 112, y - 17, 162, 34, 17, '#fff'); rr(c, 122, y + 2, 142, 9, 4.5, '#f6dfe4'); if (S.day > 2) rr(c, 122 + 142 * 0.42, y + 2, 142 * 0.24, 9, 0, '#ffd98a'); rr(c, 122, y + 2, Math.max(9, 142 * f), 9, 4.5, s.rushing ? '#f39a2b' : '#ff6f91'); text(c, f >= 1 ? 'Last orders' : s.rushing ? 'Rush hour!' : 'Day ' + S.day, 193, y - 7, 14, INK, { weight: 900 }); }
    if (s.combo > 1) { const q = 1 + this.comboPop * 0.25; c.save(); c.translate(306, y); c.scale(q, q); rr(c, -23, -16, 46, 32, 16, s.combo > 9 ? '#f39a2b' : '#e0405b'); text(c, '×' + s.combo, 0, 1, 18, '#fff', { font: DISPLAY, max: 40 }); c.restore(); }
    rr(c, W - 48, y - 18, 38, 36, 14, '#fff'); rr(c, W - 36, y - 8, 5, 16, 2, INK); rr(c, W - 27, y - 8, 5, 16, 2, INK);
  }
  bubble(c, g, t) {
    const b = this.bubbles(g), pop = g.state === 'wait' && g.t < 0.25 ? ease(g.t / 0.25) : 1; c.save(); c.translate(b.x, b.y + b.h); c.scale(pop, pop); c.translate(-b.x, -b.y - b.h);
    rr(c, b.x - b.w / 2, b.y + 3, b.w, b.h, 16, 'rgba(67,18,31,.18)'); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(b.x - 8, b.y + b.h - 2); c.lineTo(b.x, b.y + b.h + 9); c.lineTo(b.x + 8, b.y + b.h - 2); c.fill(); rr(c, b.x - b.w / 2, b.y, b.w, b.h, 16, '#fff');
    for (const q of b.list) {
      const st = q.it.status, r = q.z / 2 - 2, ready = st === 'oven' && q.it.bakeT >= q.it.bakeDur; if (st === 'bench') { rr(c, q.x - r, q.y - r, r * 2, r * 2, 12, '#ffd3dc'); } else if (st === 'oven' || st === 'queue') rr(c, q.x - r, q.y - r, r * 2, r * 2, 12, ready ? '#d5f0cc' : '#ffedc4');
      c.globalAlpha = st === 'done' ? 0.35 : 1; const ic = icon(q.it.r, 52), hop = st === 'wait' && !this.shift.bench ? Math.abs(Math.sin(t * 4 + q.x)) * 3 : 0; c.drawImage(ic, q.x - q.z * 0.46, q.y - q.z * 0.46 - hop, q.z * 0.92, q.z * 0.92); c.globalAlpha = 1;
      if (st === 'done') { ell(c, q.x, q.y, 12, 12, '#5fb45a'); line(c, [[q.x - 5, q.y], [q.x - 1.5, q.y + 4], [q.x + 5.5, q.y - 4.5]], '#fff', 3.4); }
      else if (q.it.step > 0 && st === 'wait') ell(c, q.x + r - 5, q.y - r + 5, 5, 5, '#ff6f91');
    }
    if (!(this.shift.cozy) && g.state !== 'leave') { const w = b.w - 16, k = g.pat > 0.55 ? '#6cbf62' : g.pat > 0.25 ? '#f5b52e' : '#e0405b', y = b.y - 8; rr(c, b.x - w / 2 - 2, y - 2, w + 4, 9, 4.5, '#fff'); rr(c, b.x - w / 2, y, Math.max(5, w * g.pat), 5, 2.5, k); }
    c.restore();
  }
  rail(c, t) {
    const s = this.shift, y = this.L.rail;
    s.ovens.forEach((it, i) => {
      const { x, w } = this.ovenX(i), ready = it && it.bakeT >= it.bakeDur, late = it && it.bakeT > it.bakeDur + it.win, bob = ready ? Math.abs(Math.sin(t * 8)) * 3 : 0, k = it?.fry ? '#5a78c9' : '#e6667b';
      c.save(); c.translate(0, -bob); rr(c, x - w / 2, y + 5, w, 72, 13, dark(k, 0.3)); rr(c, x - w / 2, y + 2, w, 71, 13, k); rr(c, x - w / 2 + 5, y + 7, w - 10, 9, 4, light(k, 0.35)); for (let d = -1; d < 2; d++) ell(c, x + d * 13, y + 11.5, 3, 3, '#fff');
      rr(c, x - w / 2 + 5, y + 20, w - 10, 48, 9, it ? (it.fry ? '#f7cf6c' : late ? '#5c3a33' : '#ffb45c') : '#6d3140');
      if (it) {
        food(c, it.r, it.p, x, y + 45, 0.42); const f = it.bakeT / it.bakeDur, q = ready ? clamp((it.bakeT - it.bakeDur) / it.win) : f;
        rr(c, x - w / 2 + 8, y + 60, w - 16, 7, 3.5, 'rgba(255,255,255,.85)'); rr(c, x - w / 2 + 8, y + 60, Math.max(7, (w - 16) * (ready ? 1 - q : f)), 7, 3.5, late ? '#3a1a1a' : ready ? '#4faa48' : '#ff6f91');
        if (ready) { const lab = late ? 'Hurry!' : 'Ready!'; rr(c, x - 27, y - 13, 54, 20, 10, late ? '#8e1c33' : '#4faa48'); text(c, lab, x, y - 2.5, 13.5, '#fff', { weight: 900 }); }
        if (late) for (let j = 0; j < 3; j++) { const v = (t * 0.7 + j / 3) % 1; c.globalAlpha = 0.45 * (1 - v); ell(c, x + Math.sin(t * 3 + j * 2) * 9, y - v * 34, 7 + v * 9, 7 + v * 9, '#6b5a5f'); } c.globalAlpha = 1;
      }
      c.restore();
    });
  }
  workbench(c, t) {
    const L = this.L, s = this.shift, { H } = this.view, G = s.bench?.cur && s.bench.cur.kind !== 'pick' ? this.G2 : this.G; c.fillStyle = '#ffc9d3'; c.fillRect(0, L.bench - 1, W, H - L.bench + 1); c.fillStyle = '#ffd9e0'; for (let x = 0; x < W; x += 60) c.fillRect(x, L.bench, 30, H - L.bench); c.fillStyle = '#fff'; c.fillRect(0, L.bench - 1, W, 5);
    const it = s.bench;
    if (!it) { const any = s.guests.some(g => g.state === 'wait' && g.items.some(i => i.status === 'wait')); rr(c, 52, G.cy - 38, 286, 90, 28, '#ffe9ed'); text(c, any ? 'Tap an order' : s.ovens.some(Boolean) ? 'Watch the ovens' : 'Here they come', 195, G.cy - 4, 25, INK, { font: DISPLAY }); text(c, any ? 'Pick any treat from the bubbles' : s.ovens.some(Boolean) ? 'Tap a bake when it says Ready' : 'Apron on!', 195, G.cy + 24, 15, '#8a4a5a', { weight: 700 }); if (any) { const y = L.bench + 26 - Math.abs(Math.sin(t * 5)) * 8; c.beginPath(); c.moveTo(195, y - 12); c.lineTo(209, y + 5); c.lineTo(181, y + 5); c.closePath(); c.fillStyle = '#e0405b'; c.fill(); } return; }
    const steps = CATS[it.r.cat].steps; rr(c, 8, L.bench + 9, 44, 44, 13, '#fff'); c.drawImage(icon(it.r, 52), 10, L.bench + 11, 40, 40);
    text(c, it.r.name, 60, L.bench + 21, 18, INK, { font: DISPLAY, align: 'left', max: W - 72 - steps.length * 13 }); if (it.cur) text(c, it.cur.words, 60, L.bench + 41, 15, '#a32442', { align: 'left', weight: 800, max: 300 });
    steps.forEach((q, i) => { const x = W - 16 - (steps.length - 1 - i) * 13, v = it.scores[i]; ell(c, x, L.bench + 20, 5, 5, i < it.step ? (v >= 0.95 ? '#f39a2b' : v >= 0.5 ? '#6cbf62' : '#b9a0a7') : i === it.step ? '#e0405b' : '#fff'); });
    ell(c, G.cx, G.cy + 46 * G.s, 78 * G.s * 0.62, 10, 'rgba(255,255,255,.55)'); it.cur?.draw(c, this.squish);
  }
  effects(c, dt) {
    for (let i = this.fx.length - 1; i >= 0; i--) { const p = this.fx[i]; p.t += dt; if (p.t > p.l) { this.fx.splice(i, 1); continue; } p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const q = 1 - p.t / p.l; ell(c, p.x, p.y, p.r * q, p.r * q, p.k); }
    for (let i = this.fly.length - 1; i >= 0; i--) { const f = this.fly[i]; f.t += dt; if (f.t < 0) continue; const v = clamp(f.t / (f.coin ? 0.5 : 0.34)), e = v * v * (3 - 2 * v), x = lerp(f.x, f.tx, e), y = lerp(f.y, f.ty, e) - Math.sin(v * Math.PI) * 40; if (f.coin) coin(c, x, y, 8); else food(c, f.r, f.p, x, y, lerp(this.G.s, 0.45, e)); if (v >= 1) { this.fly.splice(i, 1); if (f.coin) this.bump = 1; else this.burst(f.tx, f.ty, ['#ffd23e', '#fff'], 8); } }
    for (let i = this.words.length - 1; i >= 0; i--) { const w = this.words[i]; w.t += dt; if (w.t > 0.95) { this.words.splice(i, 1); continue; } const q = w.t < 0.14 ? ease(w.t / 0.14) * 1.12 : 1; c.globalAlpha = clamp((0.95 - w.t) / 0.3); c.save(); c.font = `400 ${w.size}px ${DISPLAY}`; const hw = Math.min(180, c.measureText(w.s).width / 2 + 6); c.translate(clamp(w.x, hw, W - hw), w.y - w.t * 14); c.scale(q, q); text(c, w.s, 0, 0, w.size, w.k, { font: DISPLAY, stroke: '#fff', sw: 7, max: 370 }); c.restore(); c.globalAlpha = 1; }
    if (this.banner) { const b = this.banner; b.t += dt; if (b.t > 1.7) this.banner = null; else { const v = b.t < 0.3 ? ease(b.t / 0.3) : b.t > 1.4 ? 1 - (b.t - 1.4) / 0.3 : 1, y = this.L.counter - 34; c.save(); c.globalAlpha = v; c.translate(195, y); c.rotate(-0.03); rr(c, -210, -27, 420, 54, 0, '#e0405b'); c.fillStyle = '#ffd23e'; c.fillRect(-210, -27, 420, 4); c.fillRect(-210, 23, 420, 4); text(c, b.s, lerp(-90, 0, v), 1, 33, '#fff', { font: DISPLAY }); c.restore(); } }
  }
}
