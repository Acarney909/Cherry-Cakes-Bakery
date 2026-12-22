// The hands-on part: each step is one little gesture. A step draws itself, listens to the finger, and ends with a score from 0 to 1.
// G is the workbench geometry: { cx, cy, s, shelf, top, bottom }.
import { TAU, clamp, lerp, ease, INK, ell, rr, text, line, curve, light, mix, rnd } from './draw.js';
import { pool, FLAVORS, TOPPINGS } from './recipes.js';
import { food, jar, topping, SPOTS } from './art-food.js';

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const WORDS = {
  pick: 'Pick', pour: 'Hold to pour, let go in the pink', scoop: 'Tap to scoop', pipe: 'Tap to pipe', swirl: 'Swirl round and round', stir: 'Stir in circles',
  place: 'Tap to decorate', sprinkle: 'Tap fast to sprinkle', lattice: 'Swipe the strips', score: 'Slash the crust', fold: 'Swipe to fold', stamp: 'Tap when it lines up',
  dunk: 'Hold to dunk, let go in the pink', stack: 'Tap to drop it on', drizzle: 'Drag side to side', spread: 'Rub to spread', knead: 'Knead it, any direction', roll: 'Roll up and down',
};
const CIRCLES = ['swirl', 'stir'], RUBS = ['spread', 'knead', 'roll', 'drizzle'], HOLDS = ['pour', 'dunk'], TAPS = ['scoop', 'pipe', 'place'], SWIPES = ['lattice', 'score', 'fold'];

export class Step {
  constructor([kind, opt], item, env) {
    Object.assign(this, { kind, opt, item, env, r: item.r, p: item.p, t: 0, active: 0, prog: 0, miss: 0, lifts: 0, down1: false, shake: 0, done: false, trail: [] });
    if (kind === 'pick') {
      const key = this.r[opt], all = pool(this.r.cat, opt).filter(k => k !== key);
      this.opts = shuffle([key, ...shuffle(all).slice(0, 3)]); this.key = key; this.isTop = opt === 't'; this.label = (this.isTop ? TOPPINGS : FLAVORS)[key][0];
    }
    if (TAPS.includes(kind)) { this.spots = kind === 'place' ? SPOTS[this.r.cat] : SPOTS[kind]; this.n = 0; }
    if (kind === 'sprinkle') { this.n = 0; this.max = SPOTS[this.r.cat].length; }
    if (SWIPES.includes(kind)) { this.max = { lattice: 4, score: 3, fold: 2 }[kind]; this.n = this.p.cuts || 0; }
    if (kind === 'stack') { this.n = 0; this.max = opt; this.phase = Math.random() * 3; }
    if (kind === 'stamp') this.phase = Math.random() * 3;
  }
  get words() { return this.kind === 'pick' ? `Pick ${this.label.toLowerCase()}` : this.kind === 'lattice' ? (this.n < 2 ? 'Swipe down' : 'Now swipe across') : WORDS[this.kind]; }
  get tol() { return this.env.tol; }
  end(score) {
    if (this.done) return; this.done = true;
    if (HOLDS.includes(this.kind)) this.p[this.kind === 'pour' ? 'fill' : 'frost'] = 1;
    // hold the finished look for a moment before moving on
    this.result = clamp(score); this.rest = this.kind === 'pick' ? 0 : 0.13;
  }
  spot(i) { const [x, y] = this.spots[i], g = this.env.G; return [g.cx + x * g.s, g.cy + y * g.s]; }
  sway() { const sp = this.kind === 'stack' ? 2.5 : 3.1; return Math.sin(this.t * sp + this.phase); }
  jars() { const w = Math.min(92, 372 / this.opts.length); return this.opts.map((k, i) => ({ k, x: 195 + (i - (this.opts.length - 1) / 2) * w, y: this.env.G.shelf, w: w * 0.86 })); }

  down(x, y) {
    this.active = this.active || this.t || 0.001; this.hold = true; this.lx = x; this.ly = y; this.sx = x; this.sy = y; this.swiped = false;
    const { env, p, kind } = this, g = env.G;
    if (kind === 'pick') {
      const j = this.jars().find(q => Math.abs(q.x - x) < q.w * 0.58 && y > q.y - 56);
      if (!j || this.won) return;
      if (j.k === this.key) { this.won = 0.001; this.from = j; env.sfx('pick'); env.burst(j.x, j.y - 10, (this.isTop ? TOPPINGS : FLAVORS)[j.k][1], 8); }
      else { this.miss++; this.bad = j.k; this.shake = 0.35; env.sfx('wrong'); }
    } else if (TAPS.includes(kind)) {
      const [tx, ty] = this.spot(this.n), d = Math.hypot(tx - x, ty - y);
      if (d > 40 * this.tol) this.miss++;
      this.n++; p[kind === 'place' ? 'tops' : 'scoops'] = this.n; env.sfx('plop'); env.squish(); env.burst(tx, ty, this.color(), 5);
      if (this.n >= this.spots.length) this.end(1 - this.miss * 0.2);
    } else if (kind === 'sprinkle') this.sprinkle(x, y);
    else if (kind === 'stamp') {
      const o = Math.abs(this.sway()); p.stamped = 1; env.sfx('thud'); env.squish(); env.burst(g.cx, g.cy, '#f9e6c1', 10);
      this.end(o < 0.26 * this.tol ? 1 : o < 0.5 ? 0.8 : o < 0.78 ? 0.55 : 0.3);
    } else if (kind === 'stack') {
      const o = this.sway(), a = Math.abs(o); (p.offs ||= []).push(a < 0.22 * this.tol ? 0 : o * 0.8); p.stack = ++this.n; this.phase += 1.7; env.sfx('thud'); env.squish();
      this.sum = (this.sum || 0) + (a < 0.22 * this.tol ? 1 : a < 0.45 ? 0.8 : a < 0.75 ? 0.55 : 0.3); env.burst(g.cx, g.cy - 10, '#fff', 6);
      if (this.n >= this.max) this.end(this.sum / this.max);
    }
  }
  sprinkle(x, y) {
    const { env } = this; if (this.n >= this.max) return; this.start ??= this.t;
    this.n++; this.p.tops = this.n; env.sfx('plop'); env.burst(x, y - 14, this.color(), 7, 60); env.squish(0.5); this.sx = x; this.sy = y;
    if (this.n >= this.max) this.end(this.t - this.start < 2.2 * this.tol ? 1 : this.t - this.start < 3.8 ? 0.8 : 0.6);
  }
  color() { return this.kind === 'place' || this.kind === 'sprinkle' ? TOPPINGS[this.r.t][1] : FLAVORS[this.r.a || 'plain'][1]; }
  move(x, y) {
    if (!this.hold || this.done) return;
    const { env, p, kind } = this, g = env.G, dx = x - this.lx, dy = y - this.ly, d = Math.hypot(dx, dy);
    if (CIRCLES.includes(kind)) {
      const a = Math.atan2(y - g.cy, x - g.cx), b = Math.atan2(this.ly - g.cy, this.lx - g.cx); let da = a - b; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU;
      if (Math.hypot(x - g.cx, y - g.cy) > 12) this.go(Math.min(0.12, Math.abs(da) / TAU / (kind === 'swirl' ? 2 : 1.6)), x, y);
    } else if (RUBS.includes(kind)) {
      const m = kind === 'roll' ? Math.abs(dy) : kind === 'spread' || kind === 'drizzle' ? Math.abs(dx) : d;
      this.go(Math.min(0.12, m / { roll: 460, knead: 700, spread: 520, drizzle: 430 }[kind]), x, y);
    } else if (SWIPES.includes(kind) && !this.swiped) {
      const tx = x - this.sx, ty = y - this.sy, L = Math.hypot(tx, ty);
      if (L > 58) {
        this.swiped = true; const vert = Math.abs(ty) > Math.abs(tx), want = kind === 'lattice' ? (this.n < 2 ? 'v' : 'h') : kind === 'fold' ? 'h' : '';
        if (want && (want === 'v') !== vert) { this.miss++; this.shake = 0.3; env.sfx('wrong'); }
        else { this.n++; p.cuts = this.n; if (kind === 'lattice' && this.n === 2) this.active = 0; env.sfx('swish'); env.squish(0.6); env.burst(x, y, '#f9e6c1', 6); if (this.n >= this.max) this.end(1 - this.miss * 0.25); }
      }
    } else if (kind === 'sprinkle' && Math.hypot(x - this.sx, y - this.sy) > 48) this.sprinkle(x, y);
    this.lx = x; this.ly = y;
  }
  go(v, x, y) {
    const { p, kind, env } = this; this.start ??= this.t; this.prog = clamp(this.prog + v); this.trail.push([x, y]); if (this.trail.length > 9) this.trail.shift();
    if (this.t - (this.ls || 0) > 0.09) { this.ls = this.t; env.sfx('rub', this.prog); }
    if (kind === 'swirl' || kind === 'spread' || kind === 'drizzle') p.frost = this.prog;
    if (kind === 'stir') p.frost = clamp((this.prog - 0.6) / 0.4);
    if (kind === 'knead' || kind === 'roll') p.rolled = Math.min(0.999, this.prog);
    if (this.prog >= 1) {
      if (kind === 'knead' || kind === 'roll') p.rolled = 1;
      const quick = this.t - this.start, timed = kind === 'stir' || kind === 'knead' || kind === 'roll'; env.squish();
      this.end(timed ? (quick < 2.1 * this.tol ? 1 : quick < 3.6 ? 0.8 : 0.6) : 1 - Math.max(0, this.lifts - (this.tol > 1.2 ? 1 : 0)) * 0.2);
    }
  }
  up() {
    if (!this.hold) return; this.hold = false; this.trail = [];
    if (this.done) return;
    if (HOLDS.includes(this.kind) && this.prog > 0.3) {
      const d = Math.abs(this.prog - 0.86);
      this.end(d <= 0.085 * this.tol ? 1 : d < 0.17 * this.tol ? 0.8 : d < 0.3 ? 0.55 : 0.35);
    } else if (this.prog > 0 && this.prog < 1) this.lifts++;
  }
  update(dt) {
    this.t += dt; this.shake = Math.max(0, this.shake - dt);
    if (this.done) { if (!this.sent && (this.rest -= dt) <= 0) { this.sent = true; this.env.finish(this, this.result); } return; }
    if (HOLDS.includes(this.kind) && this.hold) {
      this.prog += dt * (this.kind === 'pour' ? 0.82 : 1.05); this.p[this.kind === 'pour' ? 'fill' : 'frost'] = clamp(this.prog);
      if (this.t - (this.ls || 0) > 0.08) { this.ls = this.t; this.env.sfx('pour', this.prog); }
      if (this.prog >= 1.12) { this.env.burst(this.env.G.cx, this.env.G.cy, this.r.a ? FLAVORS[this.r.a][1] : '#fff', 16); this.end(0.3); }
    }
    if (this.won) { this.won += dt; if (this.won > 0.17) { if (this.r.cat === 'macaron' && this.opt === 'b') this.p.filled = 1; if (this.r.cat === 'pastry' && this.opt === 'a') this.p.filled = 1; this.end(this.miss ? (this.miss > 1 ? 0.3 : 0.55) : 1); } }
  }
  draw(c, squish) {
    const { env, kind, r, p, t } = this, g = env.G, sh = this.shake ? Math.sin(this.t * 60) * 5 * this.shake / 0.3 : 0;
    let dy = 0; if (kind === 'dunk') dy = clamp(this.prog) * 16;
    if (kind === 'dunk') { const k = FLAVORS[r.b][1]; ell(c, g.cx, g.cy + 34, 104, 62, '#c3dfeb'); ell(c, g.cx, g.cy + 28, 98, 56, mix(k, '#3a0d1c', 0.12)); ell(c, g.cx, g.cy + 24, 92, 51, k); }
    c.save(); c.translate(g.cx + (kind === 'pick' ? 0 : sh), g.cy + dy); c.scale(1 + squish * 0.09, 1 - squish * 0.09); food(c, r, p, 0, 0, g.s * (kind === 'dunk' ? 0.74 : 1)); c.restore();
    if (kind === 'dunk') { c.beginPath(); c.ellipse(g.cx, g.cy + 24, 92, 51, 0, 0, Math.PI); c.ellipse(g.cx, g.cy + 24, 92, 51 * (0.8 - 0.62 * clamp(this.prog)), 0, Math.PI, 0, true); c.closePath(); c.fillStyle = FLAVORS[r.b][1]; c.fill(); }
    if (kind === 'pick') {
      for (const j of this.jars()) {
        const right = j.k === this.key, glow = right && (env.teach || t > 3.2 || this.miss), sx = j.k === this.bad ? sh : 0, hop = glow && !this.won ? Math.abs(Math.sin(t * 5)) * 5 : 0;
        if (glow && !this.won) { ell(c, j.x, j.y, j.w * 0.62, 46, 'rgba(255,214,79,.55)'); }
        c.globalAlpha = this.won && !right ? 0.35 : 1;
        const s = right && this.won ? 1 + ease(this.won / 0.17) * 0.18 : 1; jar(c, j.k, this.isTop, j.x + sx, j.y - hop - 8, j.w * s, 62 * s);
        const nm = (this.isTop ? TOPPINGS : FLAVORS)[j.k][0].split(' '), two = nm.length > 1 && nm.join(' ').length > 11, m = Math.ceil(nm.length / 2);
        if (two) { text(c, nm.slice(0, m).join(' '), j.x, j.y + 32, 12.5, INK, { max: j.w }); text(c, nm.slice(m).join(' '), j.x, j.y + 45, 12.5, INK, { max: j.w }); }
        else text(c, nm.join(' '), j.x, j.y + 33, 12.5, INK, { max: j.w + 4 });
        c.globalAlpha = 1;
      }
      return;
    }
    if (HOLDS.includes(kind)) {
      const x = g.cx + 116, y0 = g.cy + 74, H = 150, lv = q => y0 - clamp(q, 0, 1.12) / 1.12 * H, tol = 0.085 * this.tol, k = FLAVORS[kind === 'pour' ? r.a : r.b][1];
      rr(c, x - 16, y0 - H - 6, 32, H + 12, 16, '#fff'); rr(c, x - 11, y0 - H - 1, 22, H + 2, 11, '#f6dfe4');
      rr(c, x - 11, lv(0.86 + tol), 22, lv(0.86 - tol) - lv(0.86 + tol), 5, '#ff6f91');
      if (this.prog > 0.02) { c.globalAlpha = 0.9; rr(c, x - 7, lv(this.prog), 14, y0 - lv(this.prog), 7, k); c.globalAlpha = 1; }
      line(c, [[x - 20, lv(this.prog)], [x + 20, lv(this.prog)]], INK, 3.5);
      if (kind === 'pour' && this.hold && !this.done) { const b = g.cy + 20 * g.s; line(c, [[g.cx, g.top + 12], [g.cx + Math.sin(t * 20) * 1.5, b]], k, 11); line(c, [[g.cx - 2, g.top + 12], [g.cx - 2, b - 6]], light(k, 0.4), 3); }
    }
    if (TAPS.includes(kind) && this.n < this.spots.length) { const [x, y] = this.spot(this.n), q = 0.5 + 0.5 * Math.sin(t * 7); c.beginPath(); c.arc(x, y, 17 + q * 6, 0, TAU); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); c.strokeStyle = '#e0405b'; c.lineWidth = 3; c.stroke(); if (kind === 'place') { c.globalAlpha = 0.6; topping(c, r.t, x, y, g.s * 0.8, 3); c.globalAlpha = 1; } }
    if (kind === 'stamp') { const x = g.cx + this.sway() * 92; for (const [rad, k, w] of [[78, '#fff', 11], [78, '#aab3c0', 6]]) { c.beginPath(); c.ellipse(x, g.cy, rad, rad * 0.88, 0, 0, TAU); c.strokeStyle = k; c.lineWidth = w; c.stroke(); } c.beginPath(); c.arc(x, g.cy, 21, 0, TAU); c.stroke(); }
    if (kind === 'stack' && !this.done) {
      const x = g.cx + this.sway() * 84, k = FLAVORS[r.a][1];
      c.save(); c.translate(x, g.top + 26); c.scale(g.s, g.s);
      if (r.cat === 'sundae') { ell(c, 0, 0, 19, 18, k); ell(c, -6, -7, 6, 3.6, light(k, 0.5), -0.5); } else if (r.cat === 'macaron') { ell(c, 0, 5, 37, 5, light(k, 0.2)); c.beginPath(); c.moveTo(-37, 4); c.bezierCurveTo(-40, -22, 40, -22, 37, 4); c.fillStyle = k; c.fill(); } else { rr(c, -38, -9, 76, 20, 5, mix(k, '#3a0d1c', 0.14)); rr(c, -38, -9, 76, 15, 5, k); }
      c.restore(); c.setLineDash([3, 7]); line(c, [[x, g.top + 60], [x, g.cy - 6]], 'rgba(67,18,31,.35)', 2.5); c.setLineDash([]);
    }
    if (CIRCLES.includes(kind) || RUBS.includes(kind)) {
      rr(c, g.cx - 90, g.shelf + 22, 180, 16, 8, '#fff'); rr(c, g.cx - 87, g.shelf + 25, Math.max(10, 174 * this.prog), 10, 5, '#ff6f91');
      if (this.trail.length > 1) { c.globalAlpha = 0.45; line(c, this.trail, '#fff', 14); c.globalAlpha = 1; }
      if (kind === 'stir' && this.hold) line(c, [[this.lx, this.ly - 66], [this.lx, this.ly]], '#c3cbd6', 7);
      if (kind === 'roll') { const y = this.hold ? clamp(this.ly, g.cy - 70, g.cy + 70) : g.cy; rr(c, g.cx - 112, y - 6, 224, 12, 6, '#8d4f2c'); rr(c, g.cx - 80, y - 15, 160, 30, 13, '#c98a55'); rr(c, g.cx - 74, y - 11, 148, 7, 3.5, '#e4b184'); }
    }
    if (kind === 'sprinkle' && !this.hold) { const y = g.cy - 86 + Math.sin(t * 9) * 5; c.save(); c.translate(g.cx + 74, y); c.rotate(-0.6); rr(c, -13, -20, 26, 38, 8, '#fff'); rr(c, -13, 6, 26, 13, 5, '#e0405b'); topping(c, r.t, 0, -5, 0.75, 2); c.restore(); }
    if (!this.active) this.ghost(c);
  }
  // a little fingertip that shows the gesture until she starts
  ghost(c) {
    const g = this.env.G, t = this.t % 1.5 / 1.5, k = this.kind; let x = g.cx, y = g.cy, press = true;
    if (CIRCLES.includes(k)) { x += Math.cos(t * TAU) * 52; y += Math.sin(t * TAU) * 46; }
    else if (k === 'roll') y += Math.sin(t * TAU) * 58; else if (RUBS.includes(k)) x += Math.sin(t * TAU) * 70;
    else if (k === 'lattice') { if (this.n < 2) y += lerp(-60, 60, t); else x += lerp(-60, 60, t); } else if (k === 'fold') x += lerp(-70, 70, t); else if (k === 'score') { x += lerp(-40, 40, t); y += lerp(40, -40, t); }
    else if (HOLDS.includes(k)) y += 20; else return;
    c.globalAlpha = 0.95; ell(c, x + 6, y + 21, 15.5, 27.5, INK, -0.3); ell(c, x, y, 11.5, 11.5, INK); ell(c, x + 6, y + 20, 13, 25, '#fff', -0.3); ell(c, x, y, press ? 17 : 13, press ? 17 : 13, 'rgba(255,111,145,.45)'); ell(c, x, y, 9, 9, '#fff'); c.globalAlpha = 1;
  }
}
