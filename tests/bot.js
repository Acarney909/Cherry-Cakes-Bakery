// A pretend player. It uses the same down/move/up calls as a finger, with human-like delays, and time runs as fast as the computer allows.
// skill 0..1 sets how often it is precise and how rarely it grabs the wrong jar. Loaded into the page by play.test.js.
import { plan, judge } from '/js/kitchen.js';
import { hazardOf } from '/js/shops.js';
import { TWIST, SLAB, CRIMPS } from '/js/art-food.js';
export class Bot {
  constructor(play, { skill = 0.8, react = 0.32 } = {}) { this.p = play; this.skill = skill; this.react = react; this.wait = 0.5; this.q = []; this.of = new Map(); this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = 8; this.c = this.cv.getContext('2d'); }
  tap(x, y) { this.p.down(x, y); this.p.up(); }
  // does it notice that something is ready? balance.js has a player whose mind wanders
  sees() { return true; }
  tick(dt) {
    const { p } = this, s = p.shift, B = p.bench, G = p.G, L = p.L; p.frame(this.c, dt); this.wait -= dt; if (this.wait > 0 || s.over) return;
    if (this.q.length) { const [d, f] = this.q.shift(); this.wait = d; f(); return; }
    const r = () => this.react * (0.7 + Math.random() * 0.6), live = it => it && !it.done && it.guest.state === 'wait', o = i => p.ovenX(i).x, good = Math.random() < this.skill;
    const fire = s.fires.findIndex(Boolean); if (fire >= 0) { this.wait = this.react * 0.45; return this.tap(o(fire), L.rail + 40); } if (s.dark) { this.wait = this.react * 0.6; return this.tap(...p.fuseAt); }
    if (s.rocks?.list.length && Math.random() < 0.8) { const k = s.rocks.list.reduce((a, b) => (a.dur - a.t < b.dur - b.t ? a : b)); if (k.t > 0.35) { this.wait = this.react * 0.7; return this.tap(...p.rockAt(k)); } } if (s.parade) { this.wait = this.react * 0.6; return this.tap(...(p.gongAt || p.fuseAt)); } if (s.gull && p.gullAt) { this.wait = this.react; return this.tap(p.gullAt.x, p.gullAt.y); } if (s.ice) { this.wait = this.react * 0.5; return this.tap(o(s.ice.findIndex(Boolean)), L.rail + 40); }
    // trouble from js/shops/ knows itself what a player would do: bot() taps and says true, or says false to leave this turn for the baking
    if (s.haz && hazardOf(s.haz.id).bot?.(p, s.haz, (x, y) => this.tap(x, y))) { this.wait = this.react * 0.6; return; }
    const hot = s.ovens.findIndex(d => d && d.oven.t >= d.oven.dur && this.sees(d)); if (hot >= 0 && (!s.bench || s.park.includes(null))) { this.wait = r(); return this.tap(o(hot), L.rail + 40); }
    const taken = new Set([...s.ovens, ...s.park, s.bench].filter(Boolean).map(d => this.of.get(d)).filter(live)), want = s.guests.filter(g => g.state === 'wait').sort((a, b) => a.pat * a.max - b.pat * b.max).flatMap(g => g.items).filter(it => live(it) && !taken.has(it));
    if (!s.bench) {
      const i = s.park.findIndex(Boolean); if (i >= 0) { this.wait = r(); return this.tap(...p.plates[i]); } const it = want[0]; if (!it) return; B.sync(); const pl = plan(it.o, null), j = B.list.findIndex(k => k === pl.base + (pl.shape ? ':' + pl.shape : '')); this.wait = r() * 1.6; this.jar(j); this.next = it; if (s.bench) this.of.set(s.bench, it); return;
    }
    const d = s.bench; let it = this.of.get(d); if (!live(it)) { it = want.find(q => q.o.cat === d.cat && (!d.main || q.o.a === d.main) && (!d.r.shape || !q.o.shape || q.o.shape === d.r.shape)); if (!it) { this.wait = r(); return this.tap(...p.btn.bin); } this.of.set(d, it); }
    const st = plan(it.o, d, s.pantry[it.o.cat]?.mix), b = p.btn; this.wait = r();
    if (st.act === 'oven') { if (!s.ovens.some((q, i) => !q && !s.fires[i])) { const i = s.park.indexOf(null); if (i >= 0 && want.length) return this.tap(...p.plates[i]); return; } return this.tap(...b.bake); }
    if (st.act === 'bin') return this.tap(...b.bin); if (st.act === 'serve') { if (s.ticket !== it) { const q = p.bubbles(it.guest).list.find(v => v.it === it); return this.tap(q.x, q.y); } return this.tap(...b.serve); }
    if (B.tab !== st.tab) { const T = B.tabs(), i = T.findIndex(q => q.id === st.tab), w = Math.min(112, 374 / T.length); if (i < 0) return this.tap(...b.bin); this.wait = r() * 0.6; return this.tap(195 - T.length * w / 2 + (i + 0.5) * w, L.shelf - 14); }
    if (B.key !== st.key) { if (this.slip === d && B.key) this.slip = null; else { let i = B.list.indexOf(st.key); if (B.list.length > 1 && Math.random() > this.skill + (1 - this.skill) * 0.93) { i = (i + 1) % B.list.length; this.slip = d; } return this.jar(i); } }
    const k = B.cur.kind, path = (pts, time) => { this.q.push([0.02, () => p.down(...pts[0])]); pts.slice(1).forEach(q => this.q.push([time / pts.length, () => p.move(...q)])); this.q.push([0.03, () => p.up()]); };
    if (k === 'pour' || k === 'dunk') { const t = 0.86 + (good ? (Math.random() - 0.5) * 0.1 : Math.random() < 0.5 ? -0.2 : 0.18), have = (k === 'pour' ? d.fill : d.dunk) || 0; this.q.push([Math.max(0.05, (t - have) / (k === 'pour' ? 0.82 : 1.05) - 0.02), () => p.down(G.cx, G.cy)], [0.03, () => p.up()]); }
    else if (k === 'scoop' || k === 'fill') { this.wait = 0.16; this.tap(G.cx, G.cy); }
    else if (k === 'place') { this.wait = 0.17; const n = d.p.put.length, [x, y] = [G.cx + (n % 3 - 1) * 14 * G.s * 0.8, G.cy - 8 + (n % 2) * 8]; this.tap(x, d.p.lay ? G.cy - 20 * G.s : y); }
    else if (k === 'lid') { this.tap(G.cx, G.cy); this.wait = 0.45; }
    else if (k === 'crimp') { const m = good ? 1 : 0.84; path([...CRIMPS, CRIMPS[0]].map(([x, y]) => [G.cx + x * m * G.s, G.cy + y * m * G.s]), 1.8); }
    else if (k === 'jam' || (k === 'smear' && d.cat === 'tart')) { const m = good ? 30 : 38; path([-20, -10, -1, 9, 18].flatMap((v, i) => (i % 2 ? [m, 15, 0, -15, -m] : [-m, -15, 0, 15, m]).map(u => [G.cx + u * G.s, G.cy + v * G.s])), 1.1); }
    else if (k === 'flick') { const x = G.cx + (good ? 4 : 40); path([24, 8, -12, -30, -46].map((v, i) => [G.cx + (x - G.cx) * i / 4, G.cy + v * G.s]), 0.12); }
    else if (k === 'syrup') path(Array.from({ length: 40 }, (_, i) => [G.cx + ((d.p.lay?.at(-1).x || 0) - Math.cos(i / 10 * Math.PI) * 36) * G.s, G.cy - 10 * G.s]), 2.6);
    else if (k === 'mixin') { this.wait = 0.17; const n = d.p.mix.length; this.tap(G.cx + (n % 5 - 2) * 11 * G.s, G.cy + (n % 2 ? -14 : 0) * G.s); }
    else if (k === 'stamp' || k === 'drop') { if (Math.abs(B.sway()) < (good ? 0.12 : 0.6)) { this.tap(k === 'stamp' && !good ? G.cx + 15 * G.s : G.cx, G.cy); this.wait = 0.3; } else this.wait = 0; }
    else if (k === 'swirl') path(Array.from({ length: 65 }, (_, i) => [G.cx + Math.cos(i / 8 * Math.PI) * 50, G.cy + Math.sin(i / 8 * Math.PI) * 50]), 1.5);
    else if (k === 'poke') { const x = G.cx + (good ? (Math.random() - 0.5) * 10 : 15 * G.s); path([0, 6, 14, 24, 36, 48, 60].map(v => [x, G.cy - 40 * G.s + v * G.s]), 0.4); }
    else if (k === 'paint') path([-28, -14, 0, 14, 28].flatMap((v, i) => (i % 2 ? [34, 0, -34] : [-34, 0, 34]).map(u => [G.cx + u * G.s, G.cy + v * G.s])), 1.2);
    else if (k === 'smear') path([-44, -34, -24, -8, 2, 14, 24].flatMap((v, i) => (i % 2 ? [36, 18, 0, -18, -36] : [-36, -18, 0, 18, 36]).map(u => [G.cx + u * G.s, G.cy + v * G.s])), 1.3);
    else if (k === 'slice') { const o = good ? (Math.random() - 0.5) * 7 : 13, down = !d.p.cv, m = (SLAB.y0 + SLAB.y1) / 2; path(Array.from({ length: 9 }, (_, i) => { const u = i / 8; return down ? [G.cx + o * (1 - u) * G.s, G.cy + (SLAB.y0 - 6 + u * (SLAB.y1 - SLAB.y0 + 12)) * G.s] : [G.cx + (u * 2 - 1) * (SLAB.x + 6) * G.s, G.cy + (m + o * u) * G.s]; }), 0.35); }
    else if (k === 'twist') { const n = TWIST.length - 1; path(TWIST.slice(Math.round((d.p.twist || 0) * n)).filter((_, i, L) => i % 8 === 0 || i === L.length - 1).map(([u, v]) => [G.cx + u * G.s, G.cy + v * G.s]), 1.7); }
    else if (k === 'swipe') path([[G.cx - 45, G.cy], [G.cx, G.cy], [G.cx + 45, G.cy]], 0.18);
    else path(Array.from({ length: 13 }, (_, i) => (k === 'roll' ? [G.cx, G.cy + (i % 2 ? 50 : -50)] : [G.cx + (i % 2 ? 60 : -60), G.cy + i])), 1.2);
  }
  jar(i) { const B = this.p.bench; B.scroll = Math.max(0, Math.min(B.maxScroll(), i * B.cell() - 150)); this.tap(B.itemX(i), this.p.L.shelf + 40); }
}
// A pretend player who gets everything wrong on purpose, with the same finger. way:
// 'idle' stands there and lets everybody wait, 'burn' fills the ovens and walks away, 'mess' grabs any jar, pours anywhere and hands over whatever that is
export class BadBot extends Bot {
  constructor(play, { way = 'mess', react = 0.3 } = {}) { super(play, { skill: 0.2, react }); this.way = way; }
  tick(dt) {
    const { p } = this, s = p.shift, B = p.bench, G = p.G, L = p.L, b = p.btn, R = n => Math.floor(Math.random() * n), any = L => L[R(L.length)]; p.frame(this.c, dt); this.wait -= dt; if (this.wait > 0 || s.over || this.way === 'idle') return;
    if (this.q.length) { const [d, f] = this.q.shift(); this.wait = d; f(); return; } this.wait = this.react * (0.5 + Math.random()); B.sync();
    const tab = () => { const T = B.tabs(), w = Math.min(112, 374 / T.length); this.tap(195 - T.length * w / 2 + (R(T.length) + 0.5) * w, L.shelf - 14); }, jar = () => B.list?.length && this.jar(R(B.list.length)), spot = () => [G.cx + (Math.random() - 0.5) * 130, G.cy + (Math.random() - 0.5) * 100], rub = () => { this.q.push([0.03, () => p.down(...spot())]); for (let i = 0; i < 14; i++) this.q.push([0.04, () => p.move(...spot())]); this.q.push([0.05, () => p.up()]); }, pour = () => this.q.push([0.2 + Math.random() * 1.6, () => p.down(G.cx, G.cy)], [0.05, () => p.up()]);
    if (this.way === 'burn') { // only things that go in an oven, and nothing ever comes out on time. Now and then something black is handed over
      const black = s.ovens.findIndex(d => d && d.p.baked > 1.3); if (black >= 0 && Math.random() < 0.05) this.tap(p.ovenX(black).x, L.rail + 40); if (s.bench?.p.baked > 1) return this.tap(...b.serve); if (s.fires.every(Boolean)) return;
      if (!s.bench) return jar(); if (s.ovens.some((q, i) => !q && !s.fires[i]) && Math.random() < 0.3) this.tap(...b.bake); if (s.bench) any([jar, jar, tab, pour, rub, () => this.tap(G.cx, G.cy), () => Math.random() < 0.1 && this.tap(...b.bin)])(); return;
    }
    if (!s.bench) return Math.random() < 0.8 ? jar() : this.tap(p.ovenX(R(s.ovens.length)).x, L.rail + 40);
    any([jar, jar, tab, pour, rub, () => this.tap(...spot()), () => this.tap(...spot()), () => this.tap(...b.bake), () => this.tap(...b.serve), () => this.tap(...b.serve), () => Math.random() < 0.3 && this.tap(...b.bin), () => this.tap(p.ovenX(R(s.ovens.length)).x, L.rail + 40), () => { const g = any(s.guests); const q = g && p.bubbles(g).list[0]; if (q) this.tap(q.x, q.y); }])();
  }
}
