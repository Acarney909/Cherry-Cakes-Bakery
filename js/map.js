// The map: one long winding road through every shop, with a stop for every day and the stars that day earned.
// Everything comes from TOWNS, so a new shop appears here by itself. The picture is painted in tiles, and only the tiles near the screen exist.
import * as st from './store.js';
import { S } from './store.js';
import { el, esc, on, card, page, coins, toast, starSvg, me, scores } from './ui.js';
import { TOWNS, inText, opened, canOpen, progress, complete, before } from './towns.js';
import { view, lookAt } from './scene.js';
import { food, topping, DONE } from './art-food.js';
import { person, airOf } from './art-people.js';
import { RECIPES, LOCALS } from './recipes.js';
import { GUESTS, TOWNIES } from './people.js';
import { contestsOf, opensOn, record, tier } from './contest.js';
import { storyById } from './stories.js';
import { travel } from './pages.js';
import { PACE } from './shift.js';
import { pet, petArt } from './pet.js';
import { sfx } from './audio.js';
import { ell, rr, line, curve, star, heart, text, rnd, mix, light, dark, lum, sprite, DISPLAY } from './draw.js';

// all sizes are in game units, 390 across. HEAD = picture and name of a shop, STEP = from one day to the next, TAIL = room after the last day
const W = 390, HEAD = 268, PIC = 196, STEP = 76, TAIL = 118, TILE = 380, TURN = 0.78, SWAY = 116, MOST = 90;
// the ground of each place: base, bands, small things growing on it. A shop file may bring its own as look.soil, and places without either get theirs from the bottom of their own view
const SOIL = { home: ['#cbe6b4', '#bcdca3', '#ff9db0'], sea: ['#f8e8c2', '#f2dcab', '#7cc9cf'], china: ['#f4dcbb', '#eccda3', '#d9534a'], snow: ['#e9f3fb', '#d8e8f5', '#9cc9e6'], space: ['#544a8c', '#483e7d', '#ffe28c'] };
const soils = {}, MODE = { cozy: '#3f8f6b', lively: '#c93c5a', frenzy: '#7a4fc0' };
function soil(id) {
  const own = soils[id] || SOIL[id] || lookAt(id).soil; if (own) return own; let k = '#e9dcef';
  try { const v = sprite(48, 40, 1, c => view(c, id, 0, 0, 48, 40, 'day')), d = v.getContext('2d').getImageData(0, 37, 48, 2).data, n = d.length / 4, q = [0, 0, 0]; for (let i = 0; i < d.length; i++) if (i % 4 < 3) q[i % 4] += d[i] / n; k = '#' + q.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); } catch { /* the soft default is fine */ }
  const L = lookAt(id), a = lum(k) < 0.4 ? light(k, 0.14) : light(mix(k, '#fff3ea', 0.2), 0.42); return (soils[id] = [a, dark(a, 0.07), L.flower?.[0] || L.trim[0]]);
}
const wander = s => 195 + Math.sin(s * TURN) * SWAY;
const high = (id, i) => { const q = st.topOn(id, i); return q ? `, high score ${q[1].toLocaleString('en-US')}, ${PACE[q[0]].name}` : ''; };
const niceDay = n => new Date(Math.floor(n / 1e4), Math.floor(n / 100) % 100 - 1, n % 100).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const plural = (n, a) => `${n.toLocaleString('en-US')} ${a}${n === 1 ? '' : 's'}`;

// what is known about every shop, worked out once when the map opens
function survey() {
  let y = 0;
  return TOWNS.map((t, n) => {
    const has = opened(t.id), g = progress(t.id), days = has ? (t.id === 'home' ? st.trip('home').days : S.trips[t.id].days) : 0, here = has && S.town === t.id, more = Math.max(0, days - t.days), beyond = more > 0 || (here && days >= t.days);
    const r = { t, n, y, has, g, days, here, more, beyond, stars: has ? S.trips[t.id]?.stars || 0 : 0, first: st.starsBefore(t.id), h: HEAD + t.days * STEP + TAIL, L: lookAt(t.id), soil: soil(t.id), cups: {} };
    // contests of the far shops open after a set number of days. At home they come with her level, so no day can be named
    if (t.id !== 'home') for (const i of contestsOf(t.id)) if (opensOn(i) <= t.days) r.cups[opensOn(i) - 1] = i;
    r.stop = i => ({ x: wander(i), y: r.y + HEAD + 34 + i * STEP }); r.end = { x: wander(t.days + 0.1), y: r.y + HEAD + 34 + (t.days + 0.1) * STEP };
    const eat = t.id === 'home' ? RECIPES.filter(q => q.lvl <= Math.max(3, S.lvl)).filter((_, i, a) => i % Math.max(1, Math.floor(a.length / 9)) === 0) : (has ? st.localsNow(t.id) : LOCALS.filter(q => q.town === t.id && !q.rank)); r.eat = eat.length ? eat : RECIPES.slice(0, 5);
    r.folk = (t.id === 'home' ? GUESTS : TOWNIES.filter(q => q.town === t.id)).filter(q => S.met[q.id]); r.bits = [...new Set(LOCALS.filter(q => q.town === t.id).map(q => q.t).filter(Boolean))];
    y += r.h; return r;
  });
}

// ---- painting
function scenery(c, r, a, b) {
  const [k, band, bit] = r.soil, top = r.y + PIC, end = r.y + r.h, night = lum(k) < 0.5; c.fillStyle = k; c.fillRect(0, Math.max(a, r.y), W, Math.min(b, end) - Math.max(a, r.y));
  // soft rolling bands
  for (let y = top + 62, i = 0; y < end; y += 118, i++) { if (y > b + 40 || y < a - 130) continue; const q = i * 2.1 + r.n; c.beginPath(); c.moveTo(0, y + Math.sin(q) * 16); c.bezierCurveTo(130, y - 26 + Math.sin(q + 1) * 20, 260, y + 34, W, y + Math.sin(q + 2) * 18); c.lineTo(W, y + 62 + Math.sin(q + 3) * 12); c.bezierCurveTo(260, y + 92, 130, y + 34, 0, y + 66); c.closePath(); c.fillStyle = band; c.fill(); }
  // little things on the ground, never on the road
  for (let i = 0; i < r.t.days * 3 + 8; i++) {
    const y = r.y + HEAD - 20 + rnd(i * 3 + r.n * 50) * (r.h - HEAD), x = rnd(i * 7 + r.n * 31) * W; if (y < a - 30 || y > b + 30 || Math.abs(x - wander((y - r.y - HEAD - 34) / STEP)) < 62) continue; const q = rnd(i * 11), u = ((y - r.y - HEAD - 34) / STEP * TURN - Math.PI / 2) / Math.PI, j = Math.round(u); if (j >= 0 && Math.abs(u - j) * Math.PI / TURN * STEP < 74 && Math.abs(x - (j % 2 ? 302 : 88)) < 74) continue;
    if (r.bits.length && i % 4 === 0) { c.globalAlpha = night ? 0.75 : 0.85; topping(c, r.bits[i / 4 % r.bits.length | 0], x, y, 0.9 + q * 0.4); c.globalAlpha = 1; }
    else if (night) star(c, x, y, 2 + q * 3, bit); else if (i % 4 === 1) { for (const d of [-4, 0, 4]) curve(c, x + d * 0.4, y + 5, x + d * 0.6, y, x + d, y - 6 + Math.abs(d) * 0.6, dark(band, 0.16), 2); }
    else { for (let j = 0; j < 5; j++) ell(c, x + Math.cos(j * 1.257) * 3.6, y + Math.sin(j * 1.257) * 3.6, 2.5, 2.5, i % 4 === 2 ? bit : '#fff'); ell(c, x, y, 2, 2, '#ffd23e'); }
  }
}
// the big things stand in the bends, where the road leaves room
function sights(c, r, a, b) {
  for (let j = 0; ; j++) {
    const s = (Math.PI / 2 + j * Math.PI) / TURN; if (s > r.t.days - 0.6) break; const y = r.y + HEAD + 34 + s * STEP, x = j % 2 ? 302 : 88; if (y < a - 110 || y > b + 110) continue; if (r.here && Math.abs(r.days - s) < 1.2 && r.days < r.t.days) continue;
    const who = j % 2 && r.folk.length ? r.folk[(j >> 1) % r.folk.length] : null, hill = mix(r.soil[1], r.soil[0], 0.2);
    // somebody she knows looks over a little hill
    if (who) { person(c, who, x, y + 42, 112, 2, 0.5 + j, 0); ell(c, x, y + 53, 70, 30, dark(hill, 0.07)); ell(c, x, y + 56, 72, 30, hill); for (const d of [-34, 30]) { ell(c, x + d, y + 40, 3, 3, r.soil[2]); ell(c, x + d + 9, y + 45, 3, 3, '#fff'); } } else { ell(c, x, y + 38, 52, 13, dark(r.soil[1], 0.1)); food(c, r.eat[(j >> (r.folk.length ? 1 : 0)) % r.eat.length], DONE, x, y, 0.8); }
  }
}
function roadPart(c, r, from, to, col, w, dash) {
  if (to <= from) return; const p = [], y0 = r.y + HEAD + 34; for (let s = from; s < to; s += 0.125) p.push([wander(s), y0 + s * STEP]); p.push([wander(to), y0 + to * STEP]);
  c.setLineDash(dash || []); line(c, p, col, w); c.setLineDash([]);
}
function road(c, r, a, b) {
  const y0 = r.y + HEAD + 34, lo = Math.max(-0.75, (a - y0) / STEP - 1), hi = Math.min(r.t.days + TAIL / STEP + 0.4, (b - y0) / STEP + 1), night = lum(r.soil[0]) < 0.5; if (hi < lo) return;
  const lo8 = Math.floor(lo * 8) / 8, at = r.has ? Math.min(r.days, r.t.days + 9) : -2; roadPart(c, r, lo8, hi, night ? 'rgba(20,12,60,.35)' : dark(r.soil[1], 0.14), 33); roadPart(c, r, lo8, hi, night ? '#8f86c4' : '#fffaf0', 27);
  // the part she has walked is as red as the awning. The dashes keep their place from one tile to the next
  roadPart(c, r, lo8, Math.min(hi, at), light(r.L.trim[0], 0.62), 27); const y1 = Math.max(lo8, -0.6); for (let s = Math.ceil(y1 * 6) / 6; s < hi; s += 1 / 3) { const u = wander(s), v = wander(s + 0.12); line(c, [[u, y0 + s * STEP], [v, y0 + (s + 0.12) * STEP]], s < at ? '#fff' : night ? '#b9b1e2' : '#f0dcc6', 4); }
}
const badge = (c, x, y, draw) => { ell(c, x, y + 1.5, 14, 14, 'rgba(67,18,31,.2)'); ell(c, x, y, 14, 14, '#fff'); draw(x, y); };
function cup(c, x, y, k) { for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * 5.5, y - 3, 2.8, 0, 7); c.strokeStyle = k; c.lineWidth = 1.8; c.stroke(); } c.beginPath(); c.moveTo(x - 6, y - 7.5); c.lineTo(x + 6, y - 7.5); c.quadraticCurveTo(x + 6, y + 2, x, y + 2.5); c.quadraticCurveTo(x - 6, y + 2, x - 6, y - 7.5); c.fillStyle = k; c.fill(); c.fillRect(x - 1.3, y + 2, 2.6, 4); rr(c, x - 5, y + 5, 10, 3, 1, k); }
function book(c, x, y) { rr(c, x - 9, y - 6, 18, 12.5, 2, '#2f8da3'); rr(c, x - 7.6, y - 6.4, 7.2, 11, 1.4, '#fffaf0'); rr(c, x + 0.4, y - 6.4, 7.2, 11, 1.4, '#fff2dc'); heart(c, x + 4, y - 1.2, 2.7, '#e0405b'); }
function trio(c, x, y, n) { [-1, 0, 1].forEach((d, i) => { const X = x + d * 17, Y = y + (d ? 0 : 4), R = d ? 9.5 : 11; star(c, X, Y, R + 3.4, '#fff', 5, 0.62); star(c, X, Y, R, i < n ? '#ffb81f' : '#ddc9cf', 5, 0.54); }); }
function days(c, r, a, b) {
  const T = r.L.trim;
  for (let i = 0; i < r.t.days; i++) {
    const { x, y } = r.stop(i); if (y < a - 60 || y > b + 60) continue; const done = i < r.days, next = r.has && i === r.days, now = next && r.here, n = done ? st.starsOn(r.t.id, i) : null, gold = n === 3, R = now ? 31 : 26;
    ell(c, x, y + 5, R, R, 'rgba(67,18,31,.22)');
    if (now) { ell(c, x, y, R, R, '#fff'); ell(c, x, y, R - 4, R - 4, '#ffd23e'); }
    else if (done) { ell(c, x, y, R, R, gold ? '#fff3c4' : '#fff'); ell(c, x, y, R - 3.5, R - 3.5, gold ? '#ffc62e' : T[0]); ell(c, x - 7, y - 11, 8, 4.5, 'rgba(255,255,255,.35)', -0.5); }
    else if (next) { ell(c, x, y, R, R, T[0]); ell(c, x, y, R - 4, R - 4, '#fff'); }
    else { ell(c, x, y, R, R, 'rgba(255,255,255,.95)'); ell(c, x, y, R - 3.5, R - 3.5, '#f3e6e4'); }
    text(c, String(i + 1), x, y + (done ? -2 : 1), now ? 26 : 21, now ? '#6b3a00' : done ? (gold ? '#6b3a00' : '#fff') : next ? T[1] : '#ae929a', { font: DISPLAY });
    // a day from before the map only gets a check mark: nobody wrote down its stars
    if (done && n === null) { rr(c, x - 12, y + 15, 24, 18, 9, '#fff'); line(c, [[x - 5, y + 24], [x - 1.5, y + 27.5], [x + 5.5, y + 20.5]], T[1], 3); } else if (done) trio(c, x, y + 23, n);
    if (done && (S.trips[r.t.id].facts?.[i] || []).length > 2) badge(c, x - 25, y - 19, (u, v) => book(c, u, v)); if (r.cups[i] !== undefined) badge(c, x + 25, y - 19, (u, v) => cup(c, u, v, record(r.cups[i]).won ? '#f0ac1c' : '#d3bcc2'));
  }
  // the high score hangs under the stars, in the color of the pace it was made at. It moves aside when the next stop has a badge in that place
  for (let i = 0; i < Math.min(r.days, r.t.days); i++) {
    const { x, y } = r.stop(i); if (y < a - 60 || y > b + 60) continue; const hi = st.topOn(r.t.id, i); if (!hi) continue;
    const s = hi[1].toLocaleString('en-US'), w = 26 + s.length * 6.4, j = i + 1, n = j < r.t.days ? r.stop(j).x : -99, full = [];
    if (j < r.days && (S.trips[r.t.id].facts?.[j] || []).length > 2) full.push([n - 25, 16]); if (j < r.t.days && r.cups[j] !== undefined) full.push([n + 25, 16]);
    const ok = X => X - w / 2 > 5 && X + w / 2 < W - 5 && full.every(([q, z]) => Math.abs(X - q) > w / 2 + z); let X = x; for (let d = 0; d <= 66; d += 3) { if (ok(x + d)) { X = x + d; break; } if (ok(x - d)) { X = x - d; break; } }
    rr(c, X - w / 2 - 1.5, y + 36.5, w + 3, 18, 9, '#fff'); rr(c, X - w / 2, y + 38, w, 15, 7.5, MODE[hi[0]]); text(c, s, X + 4, y + 46, 11.5, '#fff', { weight: 900 }); star(c, X - w / 2 + 9, y + 45.5, 4.6, '#fff');
  }
  const { x, y } = r.end; if (y < a - 80 || y > b + 80) return;
  if (r.beyond) { ell(c, x, y + 6, 36, 34, 'rgba(67,18,31,.22)'); rr(c, x - 35, y - 31, 70, 64, 22, '#fff'); rr(c, x - 31, y - 27, 62, 56, 18, r.here ? '#ffd23e' : T[0]); star(c, x, y - 9, 13, r.here ? '#fff' : '#ffd23e'); text(c, `+${r.more}`, x, y + 14, 20, r.here ? '#6b3a00' : '#fff', { font: DISPLAY, max: 52 }); }
  else { // a little finish flag waits after the last day
    ell(c, x, y + 28, 24, 7, 'rgba(67,18,31,.18)'); rr(c, x - 20, y - 26, 5, 56, 2.5, '#8d4f2c'); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { c.fillStyle = (i + j) % 2 ? '#fff' : T[0]; c.fillRect(x - 15 + i * 10, y - 25 + j * 10, 10.4, 10.4); } }
}
function picture(c, r) {
  const { y } = r; c.save(); c.beginPath(); c.rect(0, y, W, PIC + 14); c.clip(); view(c, r.t.id, 0, y, W, PIC + 14, 'day'); c.restore();
  const y0 = y + PIC - 8; c.beginPath(); c.moveTo(0, y0 + 38); for (let x = 0; x <= W; x += 6) c.lineTo(x, y0 + 8 + Math.sin(x / 47 + r.n * 2) * 8); c.lineTo(W, y0 + 38); c.closePath(); c.fillStyle = r.soil[0]; c.fill();
}
// the place before ends in a wave that reaches into this one, road and all
function edge(c, r, prev, a, b) {
  const { y } = r; if (!prev || a > y + 30) return; c.save(); c.beginPath(); c.moveTo(0, y - 4); for (let x = 0; x <= W; x += 6) c.lineTo(x, y + 15 + Math.sin(x / 31 + r.n) * 7 + Math.sin(x / 13) * 2); c.lineTo(W, y - 4); c.closePath(); c.clip();
  c.fillStyle = prev.soil[0]; c.fillRect(0, y - 4, W, 40); road(c, prev, y - 20, y + 40); if (!prev.has) { c.fillStyle = 'rgba(255,250,252,.56)'; c.fillRect(0, y - 4, W, 40); } c.restore();
}
function mist(c, r, a, b) {
  const lo = Math.max(a, r.y + (r.n ? 0 : -20)), hi = Math.min(b, r.y + r.h); c.fillStyle = 'rgba(255,250,252,.56)'; c.fillRect(0, lo, W, hi - lo);
  for (let i = 0; i < r.h / 62; i++) { const y = r.y + 30 + i * 62, x = rnd(i * 5 + r.n * 9) * W, z = 0.8 + rnd(i * 3) * 0.8; if (y < a - 50 || y > b + 50 || y > r.y + r.h - 34) continue; for (const [d, e, q] of [[-44, 5, 24], [-14, -4, 34], [22, 0, 30], [52, 7, 20]]) ell(c, x + d * z, y + e, q * z, q * 0.52 * z, 'rgba(255,255,255,.42)'); }
}
function paint(c, R, a, b) { R.forEach((r, i) => { if (r.y >= b || r.y + r.h <= a) return; c.save(); c.beginPath(); c.rect(0, r.y, W, r.h); c.clip(); scenery(c, r, a, b); road(c, r, a, b); if (r.y + PIC + 20 > a) picture(c, r); sights(c, r, a, b); days(c, r, a, b); if (!r.has) mist(c, r, a, b); edge(c, r, R[i - 1], a, b); c.restore(); }); }

// ---- cards for single stops
const three = (n, z = 44) => `<div class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => `<span>${starSvg(i <= n, z)}</span>`).join('')}</div>`;
const told = f => [...new Set((f || []).slice(2))].map(v => { const [id, n] = v.split(':'), s = storyById(id), q = s?.ch[n]; return q ? `<div class="goal"><span><small>Told that evening</small>${esc(s.name)}: ${esc(q[0])}</span></div>` : ''; }).join('');
const lock = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="4" y="10.500" width="16" height="11" rx="3.500" fill="currentColor"/></svg>';
function toGo(t) { const b = before(t.id); if (!b) return ''; const p = progress(b.id), d = p.of - p.days, s = p.all - p.tales; return !opened(b.id) ? `Opens after ${inText(b)}` : canOpen(t) ? 'Ready when you are!' : `Finish ${[d > 0 && plural(d, 'more day'), s > 0 && (s === 1 ? '1 more story' : `${s} more stories`)].filter(Boolean).join(' and ')} ${b.id === 'home' ? 'at Cherry Cakes' : 'in ' + inText(b)} to open it`; }
function dayCard(r, i, go) {
  const t = r.t, done = i < r.days, name = esc(t.name), c = r.cups[i], contest = c === undefined ? '' : `<div class="goal"><span><small>${done ? 'Opened after this day' : 'Opens after this day'}</small>Contest: ${esc(tier(c).name)}${record(c).won ? ' (won!)' : ''}</span></div>`; let v;
  if (!r.has) return toast(toGo(t));
  if (done) {
    const n = st.starsOn(t.id, i), f = S.trips[t.id].facts?.[i], L = st.bestsOn(t.id, i);
    v = card(`<p class="sub">${name}</p><h2>Day ${i + 1}</h2>${n === null ? '<div class="tick"></div><p>All done! This day was before the map was drawn, so nobody wrote down its stars.</p>' : three(n)}${L.length ? '<h3 class="sect">High scores</h3>' + scores(L) : n === null ? '' : '<p>No score yet. Play it again to set one!</p>'}${f ? `<p>First finished on ${niceDay(f[0])}</p>${L.length ? '' : `<div class="goal"><span>${f[1] < 0 ? 'It cost you' : 'You earned'}</span>${coins(Math.abs(f[1]))}</div>`}` : ''}${told(f)}${contest}<button class="btn sun" data-re>Play again</button><button class="btn alt" data-n>Close</button>`); on(v, '[data-re]', () => { v.remove(); go('again', [t.id, i]); });
  }
  else if (i === r.days && r.here) v = card(`<p class="sub">${name}</p><h2>Day ${i + 1}</h2><p>This is where you are today.</p>${contest}<button class="btn sun" data-go>Open the shop</button><button class="btn alt" data-n>Close</button>`);
  else if (i === r.days) v = card(`<p class="sub">${name}</p><h2>Day ${i + 1}</h2><p>Your next day here. Travel back any time to work it.</p>${contest}<button class="btn sun" data-tr>Go to the travel page</button><button class="btn alt" data-n>Close</button>`);
  else { const n = i - r.days; v = card(`<p class="sub">${name}</p><h2>Day ${i + 1}</h2><p>Still ahead: ${plural(n, 'more day')} to work before this one.</p>${contest}<button class="btn alt" data-n>Close</button>`); }
  on(v, '[data-n]', () => v.remove()); on(v, '[data-go]', () => go('intro')); on(v, '[data-tr]', () => travel(go));
}
// after the last day the shop simply stays open. Those days count up in one stop, so the road stays the same length
function moreCard(r, go) {
  const n = r.more, L = Array.from({ length: Math.min(n, MOST) }, (_, j) => r.days - 1 - j), v = card(`<p class="sub">${esc(r.t.name)}</p><h2>${n ? plural(n, 'extra day') : 'Extra days'}</h2><p>${n ? `The ${r.t.days} days are done, but the shop is still open.` : `The ${r.t.days} days are done! You can keep the shop open as long as you like, and every extra day will be counted here.`}</p>${n ? `<div class="extra">${L.map(i => { const q = st.starsOn(r.t.id, i); return `<div><b>${i + 1}</b>${q === null ? '<i class="ok"></i>' : `<span role="img" aria-label="${q} of 3 stars">${[1, 2, 3].map(k => starSvg(k <= q, 13)).join('')}</span>`}</div>`; }).join('')}</div>${n > MOST ? `<p>And ${n - MOST} more before those.</p>` : ''}` : ''}${r.here ? `<button class="btn sun" data-go>Open the shop for day ${r.days + 1}</button>` : ''}<button class="btn alt" data-n>Close</button>`);
  on(v, '[data-n]', () => v.remove()); on(v, '[data-go]', () => go('intro'));
}

// ---- the page
// at = [shop, day]: open there instead of at today
export function map(go, from, at) {
  const R = survey(), all = R.reduce((n, r) => n + r.stars, 0), H = R[R.length - 1].y + R[R.length - 1].h, home = R.find(r => r.here) || R[0], spot = home.days < home.t.days ? home.stop(home.days) : home.end;
  const p = page('Your map', { onBack: () => (from === 'travel' ? travel(go) : go('home')), money: false, tabs: `<div class="tabs" role="tablist">${R.map(r => `<button role="tab" data-r="${r.n}" aria-selected="false" class="${r.has ? '' : 'shut'}">${r.has ? '' : lock}${esc(r.t.name)}</button>`).join('')}</div>` });
  p.classList.add('map'); p.querySelector('header').append(el(`<span class="sum" role="img" aria-label="${plural(all, 'star')} in all">${starSvg(true, 20)}${all.toLocaleString('en-US')}</span>`));
  const B = p.b, k = B.clientWidth / W, land = el(`<div class="land" style="height:${H * k}px"></div>`), layer = el('<div></div>'), tabs = p.querySelector('.tabs'), still = S.set.calm || matchMedia('(prefers-reduced-motion: reduce)').matches; land.append(layer); B.append(land);
  for (const r of R) {
    const s = el(`<section style="top:${r.y * k}px;height:${r.h * k}px;background:${r.soil[0]}" class="${r.has ? '' : 'shut'}"></section>`); land.insertBefore(s, layer);
    const can = canOpen(r.t), left = r.g.all - r.g.tales, chip = r.here ? 'You are here' : r.has && complete(r.t.id) ? 'Finished!' : '';
    const n = el(`<div class="name" style="top:${r.y * k}px;height:${(HEAD - 12) * k}px"><div><h3>${r.has ? '' : lock}${esc(r.t.name)}</h3>${chip ? `<span class="chip">${chip}</span>` : ''}${r.has ? `<p class="nums"><b>${starSvg(true, 17)}${r.stars.toLocaleString('en-US')}</b><b>${r.g.days} of ${r.t.days} days</b></p>${r.first ? `<p>${plural(r.first, 'star')} earned before the map was drawn</p>` : r.g.days >= r.g.of && left > 0 ? `<p>${left === 1 ? 'One story' : left + ' stories'} still to tell</p>` : ''}` : `<p>${toGo(r.t)}</p>${can ? '<button class="btn sun small" data-tr>See it on the travel page</button>' : ''}`}</div></div>`); on(n, '[data-tr]', () => travel(go)); land.append(n);
  }
  // tiles come and go as she scrolls. Used canvases are kept for the next one, because phones are slow to give that memory back
  const tiles = new Map(), pool = [], dpr = Math.min(2.5, devicePixelRatio || 1), scale = k * dpr, last = Math.ceil(H / TILE); let due = 0;
  function make(i) {
    const y = i * TILE, cv = pool.pop() || document.createElement('canvas'), d = document.createElement('div'); d.className = 'tile0'; d.style.cssText = `top:${y * k}px;height:${TILE * k}px`; cv.width = Math.ceil(W * scale); cv.height = Math.ceil(TILE * scale) + 1; cv.style.cssText = `width:${cv.width / dpr}px;height:${cv.height / dpr}px`;
    const c = cv.getContext('2d'); c.setTransform(scale, 0, 0, scale, 0, -y * scale); paint(c, R, y, y + TILE + 1); d.append(cv); const q = { d, cv }; tiles.set(i, q);
    const put = (x, Y, z, label, fn) => { const b = document.createElement('button'); b.className = 'stop'; b.style.cssText = `left:${(x - z) * k}px;top:${(Y - y - z) * k}px;width:${z * 2 * k}px;height:${z * 2 * k}px`; b.setAttribute('aria-label', label); b.onclick = () => { sfx('tap'); fn(); }; d.append(b); return b; };
    for (const r of R) {
      if (r.y > y + TILE || r.y + r.h < y) continue; const mine = v => v >= y && v < y + TILE;
      for (let j = Math.max(0, Math.floor((y - r.y - HEAD - 34) / STEP)); j < r.t.days; j++) { const s = r.stop(j); if (s.y >= y + TILE) break; if (!mine(s.y)) continue; const n = j < r.days ? st.starsOn(r.t.id, j) : null; put(s.x, s.y, 34, `${r.t.name}, day ${j + 1}, ${!r.has ? 'locked' : j < r.days ? (n === null ? 'done' : `${n} of 3 stars`) + high(r.t.id, j) : j === r.days && r.here ? 'today' : 'still ahead'}`, () => dayCard(r, j, go)).dataset.day = `${r.t.id}-${j + 1}`; }
      if (r.beyond && mine(r.end.y)) put(r.end.x, r.end.y, 36, `${r.t.name}, ${plural(r.more, 'extra day')}`, () => moreCard(r, go)).dataset.day = `${r.t.id}-more`;
    }
    layer.append(d); return q;
  }
  function drop(i) { const q = tiles.get(i); tiles.delete(i); q.d.remove(); if (pool.length < 3) pool.push(q.cv); else q.cv.width = q.cv.height = 0; }
  // the chef with her cart (and her pet) beside today's stop, and a ring around it. She is the only thing on the map that moves
  function hero() {
    const w = 132, h = 122, d = 2.5, n = Math.min(home.days, home.t.days), near = [-2, -1, 1, 2].map(j => n + j).filter(j => j >= 0 && j < home.t.days).map(home.stop), tag = n > 0 && !home.more && st.topOn(home.t.id, n - 1) ? home.stop(n - 1) : null;
    // of the places around today's stop, take the one that hides the least of the other stops
    const hide = ([dx, dy]) => { const X = spot.x + dx, Y = spot.y + dy; return near.reduce((a, q) => a + Math.max(0, 80 - Math.abs(q.x - X)) * Math.max(0, 86 - Math.abs(q.y + 6 - (Y - 24))), 0) + (tag ? Math.max(0, 78 - Math.abs(tag.x - X)) * Math.max(0, 66 - Math.abs(tag.y + 46 - (Y - 24))) * 3 : 0) + (X < 56 || X > 334 ? 9999 : 0) + Math.abs(dy) * 4; };
    const [dx, dy] = [-1, 1].flatMap(q => [[88, 0], [88, 24], [84, 40], [96, -16], [84, 62], [92, 74]].map(([a, b]) => [q * a, b])).reduce((a, b) => (hide(b) < hide(a) ? b : a)), x = spot.x + dx, foot = spot.y + dy, cv = document.createElement('canvas'); cv.width = w * k * d; cv.height = h * k * d;
    const box = el(`<div class="hero" style="left:${(x - w / 2) * k}px;top:${(foot - 84) * k}px;width:${w * k}px;height:${h * k}px"></div>`), ring = el(`<i class="ring" style="left:${(spot.x - 34) * k}px;top:${(spot.y - 34) * k}px;width:${68 * k}px;height:${68 * k}px"></i>`); box.append(cv); land.append(ring, box);
    const c = cv.getContext('2d'), L = home.L, g = pet(), who = me(), air = airOf(home.t.id, who); let t = 0, was = 0, shown = true;
    const draw = () => {
      c.setTransform(k * d, 0, 0, k * d, 0, 0); c.clearRect(0, 0, w, h); ell(c, 66, 111, 46, 7, 'rgba(67,18,31,.18)'); person(c, who, 58, 92, 82, t % 8 > 6.4 ? 2 : 1, t, 1, air); if (g) petArt(c, g, 101, g.animal === 'worm' ? 75 : 84, 0.33, { mood: t % 11 < 8 ? 0 : 1, t });
      for (const q of [38, 92]) { ell(c, q, 107, 8, 8, '#7a4a2b'); ell(c, q, 107, 3.4, 3.4, '#ffe08a'); } rr(c, 22, 80, 88, 25, 6, L.trim[1]); rr(c, 22, 80, 88, 21, 6, '#fff7f0'); c.save(); rr(c, 18, 74, 96, 15, 6); c.clip(); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff' : L.trim[0]; c.fillRect(18 + i * 12, 74, 12.5, 15); } c.restore(); heart(c, 66, 95, 4.6, L.trim[0]);
    };
    draw(); if (still) return; const see = new IntersectionObserver(e => { shown = e[0].isIntersecting; }); see.observe(box);
    (function tick(now) { if (!box.isConnected) return see.disconnect(); requestAnimationFrame(tick); const dt = Math.min(0.05, (now - was) / 1000 || 0); was = now; if (!shown) return; t += dt; draw(); })(0);
  }
  const back = el('<button class="btn sun small now" hidden>Back to today</button>'); p.append(back);
  let cur = -1; const places = [...tabs.children];
  function look() {
    due = 0; if (!B.isConnected) return; const y = B.scrollTop / k, h = B.clientHeight / k, a = Math.max(0, Math.floor((y - h * 0.8) / TILE)), b = Math.min(last - 1, Math.floor((y + h * 1.8) / TILE)); for (const i of [...tiles.keys()]) if (i < a || i > b) drop(i);
    // what is on the screen right now comes first, the rest one tile per frame
    const wait = []; for (let i = a; i <= b; i++) if (!tiles.has(i)) wait.push(i); const seen = wait.filter(i => (i + 1) * TILE > y && i * TILE < y + h); seen.forEach(make); const rest = wait.filter(i => !seen.includes(i)); if (rest.length && !seen.length) make(rest[0]); if (rest.length) plan();
    const mid = y + h * 0.4, n = Math.max(0, R.findLastIndex ? R.findLastIndex(r => r.y <= mid) : R.filter(r => r.y <= mid).length - 1); if (n !== cur) { places[cur]?.setAttribute('aria-selected', 'false'); cur = n; const q = places[n]; q.setAttribute('aria-selected', 'true'); tabs.scrollLeft = q.offsetLeft - (tabs.clientWidth - q.offsetWidth) / 2; }
    back.hidden = spot.y > y - 20 && spot.y < y + h + 20;
  }
  const plan = () => { due ||= requestAnimationFrame(look); }; B.addEventListener('scroll', plan, { passive: true });
  const center = () => { B.scrollTop = (spot.y - B.clientHeight / k * 0.5) * k; look(); };
  on(tabs, '[data-r]', b => { const r = R[+b.dataset.r]; B.scrollTop = r.here && cur === r.n ? (spot.y - B.clientHeight / k * 0.5) * k : r.y * k; look(); }); on(p, '.now', center);
  hero(); center(); { const r = at && R.find(q => q.t.id === at[0]); if (r && at[1] < r.t.days) { B.scrollTop = (r.stop(at[1]).y - B.clientHeight / k * 0.5) * k; look(); } } setTimeout(() => p.classList.add('still'), 320);
  // turned or resized: draw it again at the new width
  const again = () => { if (!p.isConnected) return removeEventListener('resize', again); if (Math.abs(B.clientWidth / W - k) > 0.004) { removeEventListener('resize', again); if (!document.querySelector('#ui .veil')) map(go, from, at); } }; addEventListener('resize', again);
}
