// A pretend player. It uses the same down/move/up calls as a finger, with human-like delays, and time runs as fast as the computer allows.
// skill 0..1 sets how often it is precise. Loaded into the page by play.test.js.
export class Bot {
  constructor(play, { skill = 0.8, react = 0.32 } = {}) { this.p = play; this.skill = skill; this.react = react; this.wait = 0.5; this.q = []; this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = 8; this.c = this.cv.getContext('2d'); }
  tick(dt) {
    const { p } = this, s = p.shift; p.frame(this.c, dt); this.wait -= dt; if (this.wait > 0) return;
    if (this.q.length) { const [d, f] = this.q.shift(); this.wait = d; f(); return; }
    const r = () => this.react * (0.7 + Math.random() * 0.6);
    let G = p.G;
    const hot = s.ovens.find(i => i && i.bakeT >= i.bakeDur); if (hot && (!s.bench?.cur?.hold)) { this.wait = r(); const o = p.ovenX(s.ovens.indexOf(hot)); p.down(o.x, p.L.rail + 40); p.up(); return; }
    if (!s.bench) { const g = s.guests.filter(g => g.state === 'wait' && g.items.some(i => i.status === 'wait')).sort((a, b) => a.pat * a.max - b.pat * b.max)[0]; if (!g) return; const it = g.items.find(i => i.status === 'wait'), b = p.bubbles(g).list.find(z => z.it === it); this.wait = r(); p.down(b.x, b.y); p.up(); return; }
    const c = s.bench.cur; if (c) G = c.env.G; if (!c || c.done || c.won) return; const good = Math.random() < this.skill, k = c.kind; this.wait = r() * 0.6;
    const path = (pts, time) => { this.q.push([0.02, () => p.down(...pts[0])]); pts.slice(1).forEach(q => this.q.push([time / pts.length, () => p.move(...q)])); this.q.push([0.03, () => p.up()]); };
    if (k === 'pick') { const j = c.jars().find(j => (good || c.miss ? j.k === c.key : j.k !== c.key)) || c.jars()[0]; this.wait = r(); p.down(j.x, j.y); p.up(); }
    else if (k === 'pour' || k === 'dunk') { const target = 0.86 + (good ? (Math.random() - 0.5) * 0.1 : (Math.random() < 0.5 ? -0.2 : 0.18)); this.q.push([target / (k === 'pour' ? 0.82 : 1.05) - 0.02, () => p.down(G.cx, G.cy)], [0.03, () => p.up()]); }
    else if (['scoop', 'pipe', 'place'].includes(k)) { const [x, y] = c.spot(c.n), o = good ? 0 : 60; this.wait = 0.2; p.down(x + o, y); p.up(); }
    else if (k === 'sprinkle') { this.wait = 0.17; p.down(G.cx, G.cy); p.up(); }
    else if (k === 'stamp' || k === 'stack') { if (Math.abs(c.sway()) < (good ? 0.2 : 0.6)) { p.down(G.cx, G.cy); p.up(); this.wait = 0.25; } else this.wait = 0; }
    else if (k === 'swirl' || k === 'stir') path(Array.from({ length: 49 }, (_, i) => [G.cx + Math.cos(i / 8 * 2 * Math.PI / 2) * 50, G.cy + Math.sin(i / 8 * 2 * Math.PI / 2) * 50]), 1.5);
    else if (k === 'roll') path(Array.from({ length: 13 }, (_, i) => [G.cx, G.cy + (i % 2 ? 50 : -50)]), 1.2);
    else if (['spread', 'knead', 'drizzle'].includes(k)) path(Array.from({ length: 13 }, (_, i) => [G.cx + (i % 2 ? 60 : -60), G.cy + i]), 1.2);
    else { const v = k === 'lattice' && c.n < 2; path(v ? [[G.cx, G.cy - 45], [G.cx, G.cy], [G.cx, G.cy + 45]] : [[G.cx - 45, G.cy], [G.cx, G.cy], [G.cx + 45, G.cy]], 0.18); }
  }
}
