// What a treat is, what an order is, and how one is judged against the other. No drawing here.
//
// An order ("spec"): { cat, a, b, shape, n, lay, ts: [[topping, count]], lat, no: [keys refused], chips: [notes on the ticket] }
//   n = layers, scoops, shells or cookie dough balls. lay = flavour of each layer when they differ. lat = pastry strips on a pie.
// A dish: { cat, r: { cat, a, b, shape }, p: progress for art-food.js, parts: { flavour: amount poured }, bs: [every frosting used], skill: [scores] }
//   Nothing stops the cook: any jar, any amount, any order. The judge finds out later.
import { CATS, FLAVORS, TOPPINGS, SHAPES, pool } from './recipes.js';
import { SPOTS, crooked } from './art-food.js';
import { clamp, mix } from './draw.js';

export const TOWER = ['layer', 'sundae', 'macaron', 'pancake'], STD = { layer: 3, sundae: 3, macaron: 2, cookie: 4, pancake: 3 };
export const BAKES = c => CATS[c].bake > 0;
const low = k => (FLAVORS[k] || TOPPINGS[k])[0].toLowerCase(), flav = k => FLAVORS[k][0].toLowerCase(), topn = k => TOPPINGS[k][0].toLowerCase();
export const MIXED = 5; // how many pieces go into a muffin
const WORD = { layer: ['layer', 'layers'], sundae: ['scoop', 'scoops'], macaron: ['shell', 'shells'], cookie: ['dough ball', 'dough balls'], pancake: ['pancake', 'pancakes'] };
export const icing = c => ({ donut: 'glaze', sundae: 'sauce', pastry: 'drizzle', macaron: 'filling', drink: 'cream', cakepop: 'coating', waffle: 'sauce', pretzel: 'dip', brownie: 'icing', muffin: 'glaze', pancake: 'syrup', tart: 'icing' }[c] || 'frosting');

export function specOf(r) {
  if (r.spec) return { ...structuredClone(r.spec), name: r.name, id: r.id, price: r.price, no: [], chips: [] };
  const n = r.t ? SPOTS[r.cat].length : 0;
  return { cat: r.cat, a: r.a || '', b: r.cat === 'drink' ? 'cream' : r.b || '', shape: r.shape || '', n: STD[r.cat] || 0, lay: null, ts: r.t ? [[r.t, n]] : [], lat: r.cat === 'pie' ? 4 : 0, ...(r.m ? { m: r.m, mn: MIXED } : {}), name: r.name, id: r.id, price: r.price, no: [], chips: [] };
}
// Picky customers change the recipe. shelf = the jars in the kitchen today, so every request can be met.
export function fussy(o, shelf, lvl, rand = Math.random) {
  const pick = L => L[Math.floor(rand() * L.length)], t = o.ts[0]?.[0], others = shelf.t.filter(k => !o.ts.some(q => q[0] === k)), ways = [];
  if (t) { ways.push(() => { o.ts = []; o.no = [t]; o.chips.push('NO ' + topn(t)); }); ways.push(() => { o.ts[0][1] *= 2; o.chips.push('DOUBLE ' + topn(t)); }); }
  if (t && others.length) { ways.push(() => { const k = pick(others); o.ts = [[k, o.ts[0][1]]]; o.no = [t]; o.chips.push(`${topn(k)}, NOT ${topn(t)}`); }); ways.push(() => { const k = pick(others); o.ts.push([k, 3]); o.chips.push('PLUS ' + topn(k)); }); }
  if (o.b && ['cupcake', 'donut', 'sundae', 'drink', 'layer', 'pastry', 'cakepop', 'waffle', 'pretzel', 'brownie', 'muffin', 'pancake', 'tart'].includes(o.cat)) ways.push(() => { o.no = [...o.no, 'b']; o.b = ''; o.chips.push('NO ' + icing(o.cat)); });
  if (o.cat === 'layer' && !o.lay) ways.push(() => { o.n = pick(lvl > 22 ? [2, 4, 5, 6] : [2, 4]); o.chips.push(o.n + ' LAYERS'); }, () => { o.n = pick([4, 5]); o.chips.push(o.n + ' LAYERS'); });
  if (o.cat === 'sundae' && !o.lay) ways.push(() => { o.n = pick(lvl > 14 ? [1, 2, 4, 5] : [2, 4]); o.chips.push(o.n + (o.n > 1 ? ' SCOOPS' : ' SCOOP')); });
  if (o.cat === 'macaron' && !o.lay) ways.push(() => { o.n = pick([3, 4]); o.chips.push(o.n + ' SHELLS HIGH'); });
  if (o.cat === 'pancake' && !o.lay) ways.push(() => { o.n = pick(lvl > 20 ? [2, 4, 5, 6] : [2, 4]); o.chips.push(o.n + ' PANCAKES'); });
  if (o.cat === 'cookie') ways.push(() => { o.n = 6; o.chips.push('GIANT, 6 dough balls'); }, () => { o.n = 2; o.chips.push('MINI, 2 dough balls'); });
  if (o.m) { const rest = (shelf.m || []).filter(k => k !== o.m); ways.push(() => { o.mn = 9; o.chips.push('EXTRA ' + topn(o.m) + ' inside'); }, () => { o.chips.push('NO ' + topn(o.m) + ' inside'); o.noM = o.m; o.m = ''; o.mn = 0; }); if (rest.length) ways.push(() => { const k = pick(rest); o.chips.push(`${topn(k)} inside, NOT ${topn(o.m)}`); o.noM = o.m; o.m = k; }); }
  if (o.cat === 'pie') ways.push(() => { o.lat = 0; o.chips.push('OPEN TOP, no strips'); });
  if (ways.length) pick(ways)(); return o;
}

// ---- dishes
export function newDish(cat, shape = '') {
  const p = { put: [] }; if (cat === 'sundae') p.lay = []; if (TOWER.includes(cat)) p.cam = true; if (cat === 'muffin') p.mix = [];
  return { cat, r: { cat, a: '', b: '', shape }, p, parts: {}, bs: [], skill: [], done1: {} };
}
export function isEmpty(d) { const p = d.p; return !(p.fill || p.scoops || p.stamped || p.rolled || p.filled || p.put.length || p.frost || p.lay?.length || d.r.a || d.r.crust || p.baked); }
// colours blend when more than one thing is poured in
export function addPart(d, k, amt) { d.parts[k] = (d.parts[k] || 0) + amt; const L = Object.entries(d.parts).sort((a, b) => b[1] - a[1]); d.main = L[0][0]; let sum = 0, hex = null; for (const [q, v] of L) { sum += v; hex = hex ? mix(hex, FLAVORS[q][1], v / sum) : FLAVORS[q][1]; } d.r.a = L.length > 1 ? hex : d.main; }
export const pure = d => { const v = Object.values(d.parts), s = v.reduce((a, b) => a + b, 0); return s ? Math.max(...v) / s : 1; };
export function ice(d, k) { if (!d.bs.includes(k)) { d.was = d.bs.length ? d.r.b : ''; d.bs.push(k); d.iced = 0; } d.top = k; }
export const iceColor = (d, f) => { d.r.b = d.was ? mix(d.was[0] === '#' ? d.was : FLAVORS[d.was][1], FLAVORS[d.top][1], clamp(f)) : d.top; };
export function bakeDone(d) { const p = d.p; if (d.cat === 'layer' && !p.lay) p.lay = [{ k: d.r.a, x: 0 }]; if (d.cat === 'macaron' && !p.lay) { p.lay = [{ k: d.r.a, x: 0 }]; d.spare = 0; } if (d.cat === 'pancake' && p.flip && p.baked >= 0.8 && !p.lay) p.lay = [{ k: d.r.a, x: 0 }]; }
const CRIMPED = 2 ** 26 - 1, pressed = n => { let v = n | 0, k = 0; while (v) { v &= v - 1; k++; } return k; }; // how much of the edge a fork has been over
export const inside = (d, k) => (d.p.mix || []).filter(q => q.k === k).length;
export const count = (d, k) => d.p.put.filter(q => q.k === k).length;

// Which shelves are in reach. free = the test kitchen and the contest, where sponges come ready baked.
export function shelves(d, pantry, free) {
  const p = d.p, raw = !p.baked, T = { id: 't', name: 'Toppings', kind: 'place', list: pantry.t }, A = (name, kind) => ({ id: 'a', name, kind, list: pantry.a }), B = (name, kind) => ({ id: 'b', name, kind, list: pantry.b }), one = (id, name, kind) => ({ id, name, kind, list: [id], solo: true });
  switch (d.cat) {
    case 'cupcake': return raw ? [A('Batter', 'pour'), T] : [B('Frosting', 'swirl'), T];
    case 'cookie': return raw ? [A('Dough', 'scoop'), T] : [T];
    case 'drink': return [A('Drinks', 'pour'), { id: 'b', name: 'Cream', kind: 'swirl', list: ['cream'], solo: true }, T];
    case 'donut': return raw ? [one('cut', 'Cutter', 'stamp')] : [B('Glaze', 'dunk'), T];
    case 'pie': return raw ? [A('Filling', 'pour'), one('lat', 'Strips', 'swipe'), T] : [T];
    case 'sundae': return [A('Ice cream', 'drop'), B('Sauce', 'drizzle'), T];
    case 'pastry': return raw ? [one('roll', 'Rolling pin', 'roll'), A('Filling', 'fill'), { id: 'shape', name: 'Fold', kind: 'shape', list: SHAPES.pastry }] : [B('Drizzle', 'drizzle'), T];
    case 'bread': return raw ? [A('Dough', 'fill'), one('knead', 'Knead', 'knead'), { id: 'shape', name: 'Shape', kind: 'shape', list: SHAPES.bread }, one('score', 'Slash', 'swipe'), ...(p.rolled >= 1 ? [T] : [])] : [T];
    case 'cakepop': return raw ? [A('Batter', 'pour')] : [...(p.stick ? [] : [one('poke', 'Stick', 'poke')]), B('Coating', 'dunk'), T];
    case 'waffle': return raw ? [A('Batter', 'pour')] : [B('Sauce', 'paint'), T];
    case 'pretzel': return raw ? [A('Dough', 'fill'), one('rope', 'Roll', 'rope'), one('twist', 'Twist', 'twist')] : [B('Dip', 'dunk'), T];
    case 'brownie': return raw ? [A('Batter', 'pour')] : [...((p.cuts || 0) < 2 ? [one('slice', 'Slice', 'slice')] : []), B('Icing', 'smear'), T];
    case 'muffin': return raw ? [A('Batter', 'pour'), { id: 'm', name: 'Mix in', kind: 'mixin', list: pantry.m || [] }] : [B('Glaze', 'drizzle'), T];
    case 'pancake': return !p.flip && raw ? [A('Batter', 'pour')] : !p.lay ? [one('flip', 'Flip', 'flick')] : [free || pantry.mix ? { id: 'more', name: 'Stack', kind: 'drop', list: pantry.a } : one('more', 'Stack', 'drop'), B('Syrup', 'syrup'), T];
    case 'tart': return !raw ? [B('Icing', 'smear'), T] : p.lid ? [one('crimp', 'Fork', 'crimp')] : [A('Filling', 'jam'), one('lid', 'Lid', 'lid')];
    case 'macaron': return raw ? [A('Shells', 'scoop')] : [B('Filling', 'fill'), free || pantry.mix ? { id: 'shell', name: 'Add a shell', kind: 'drop', list: pantry.a } : one('shell', 'Add a shell', 'drop'), T];
    default: return raw ? [A('Batter', 'pour')] : [{ id: 'lay', name: 'Layers', kind: 'drop', list: pantry.a }, ...(free ? [{ id: 'fill', name: 'Filling', kind: 'fill', list: pantry.b }] : []), B('Frosting', 'spread'), T];
  }
}

// The next sensible move towards an order. Used by the first-day lesson and the test player.
// mix = the shells come in more than one flavour today
export function plan(o, d, mix) {
  if (!d) return { base: o.cat, shape: o.cat === 'drink' ? o.shape : '' }; if (d.cat !== o.cat) return { act: 'bin' };
  const p = d.p, need = (tab, key) => ({ tab, key: key ?? tab }), len = p.lay?.length || 0, layK = i => o.lay?.[i] || o.a;
  if (BAKES(o.cat) && p.baked && p.baked < 0.8) return { act: 'oven' };
  if (o.cat === 'pancake' && p.flip && !p.baked) return { act: 'oven' };
  if (BAKES(o.cat) && !p.baked) {
    if (['cupcake', 'pie', 'layer', 'cakepop', 'waffle', 'brownie', 'muffin', 'pancake', 'tart'].includes(o.cat) && !((d.fill || 0) > 0.7)) return need('a', o.a); if (o.cat === 'tart') { if (!p.lid) return need('lid'); if ((p.crimp | 0) !== CRIMPED) return need('crimp'); } if (o.m && inside(d, o.m) < o.mn) return need('m', o.m);
    if (o.cat === 'pie' && (p.cuts || 0) < o.lat) return need('lat'); if (o.cat === 'cookie' && (p.scoops || 0) < o.n) return need('a', o.a); if (o.cat === 'macaron' && (p.scoops || 0) < 3) return need('a', o.a);
    if (o.cat === 'donut' && !p.stamped) return need('cut');
    if (o.cat === 'pastry') { if (!(p.rolled >= 1)) return need('roll'); if (!p.filled) return need('a', o.a); if (!((p.cuts || 0) >= 2)) return need('shape', o.shape); }
    if (o.cat === 'bread') { if (!d.main) return need('a', o.a); if (!(p.rolled >= 1)) return need('knead'); if (d.r.shape !== o.shape) return need('shape', o.shape); if ((p.cuts || 0) < 3) return need('score'); }
    if (o.cat === 'pretzel') { if (!d.main) return need('a', o.a); if (!(p.rolled >= 1)) return need('rope'); if (!(p.twist >= 1)) return need('twist'); }
    return { act: 'oven' };
  }
  if (o.cat === 'pancake' && !p.flip) return need('flip'); if (o.cat === 'pancake' && len < o.n) return need('more', mix ? layK(len) : 'more'); if (o.cat === 'cakepop' && !p.stick) return need('poke'); if (o.cat === 'brownie' && (p.cuts || 0) < 2) return need('slice'); if (o.cat === 'drink' && !((d.fill || 0) > 0.7)) return need('a', o.a); if (o.cat === 'sundae' && len < o.n) return need('a', layK(len)); if (o.cat === 'layer' && len < o.n) return need('lay', layK(len));
  if (o.cat === 'macaron') { if (len < o.n) return o.b && !p.lay[len - 1].f ? need('b', o.b) : need('shell', mix ? layK(len) : 'shell'); } else if (o.b && !((p.frost || 0) >= 1 || (['donut', 'cakepop', 'pretzel'].includes(o.cat) && p.frost > 0.6))) return need('b', o.b);
  for (const [k, n] of o.ts) if (count(d, k) < n) return need('t', k); return { act: 'serve' };
}

// ---- the judge. Returns { q: 0..1, notes: worst first, refuse }
export const pourScore = (f, tol = 1, at = 0.86) => { const e = Math.abs(f - at); return e <= 0.085 * tol ? 1 : e < 0.17 * tol ? 0.8 : e < 0.3 ? 0.55 : 0.3; };
export function judge(o, d, tol = 1) {
  if (d.cat !== o.cat) return { q: 0, refuse: true, notes: [`I ordered a ${CATS[o.cat].one.toLowerCase()}!`] };
  const p = d.p, bad = [], hit = (v, s) => bad.push([v, s]), many = n => WORD[o.cat][n === 1 ? 0 : 1];
  if (o.shape && d.r.shape !== o.shape) hit(o.cat === 'drink' ? 0.22 : 0.3, `I wanted ${/^[aeiou]/.test(o.shape) ? 'an' : 'a'} ${o.shape}`);
  // the main flavour
  if (o.cat === 'pancake' && !p.lay) { if (!d.main) hit(0.7, 'There is nothing on the plate!'); else if (!p.flip) hit(0.4, 'You forgot to flip it!'); }
  else if (TOWER.includes(o.cat)) {
    const want = Array.from({ length: o.n }, (_, i) => o.lay?.[i] || o.a), got = (p.lay || []).map(q => q.k), left = [...want]; let wrong = 0, other = '', extra = 0; for (const k of got) { const i = left.indexOf(k); if (i >= 0) left.splice(i, 1); else if (!want.includes(k)) { wrong++; other = k; } else extra++; }
    if (!got.length) hit(0.7, 'There is nothing in it!'); else if (wrong) hit(0.15 + 0.4 * wrong / got.length, `Not ${other[0] === '#' ? 'a mix' : flav(other)}!`);
    const swap = Math.min(extra, left.length - wrong); if (swap > 0) hit(0.15 + 0.4 * swap / got.length, `More ${flav(left[0])}, please`);
    const dn = Math.abs(got.length - o.n); if (dn && got.length) hit(Math.min(0.5, 0.17 + 0.09 * dn), `I asked for ${o.n} ${many(o.n)}`);
    if (o.cat === 'macaron' && o.b && got.length > 1 && !(p.lay || []).slice(0, -1).every(q => q.f)) hit(0.25, 'Where is the filling?');
  } else if (o.a) { if (!d.main) hit(0.7, 'There is nothing in it!'); else if (d.main !== o.a) hit(0.5, `I said ${flav(o.a)}!`); else if (pure(d) < 0.87) hit(0.3, 'It tastes all mixed up'); }
  if (o.cat === 'cookie') { const n = p.scoops || 0, dn = Math.abs(n - o.n); if (dn) hit(Math.min(0.4, 0.13 + 0.07 * dn), n > o.n ? 'That is a big cookie' : 'That is a small cookie'); } if (o.cat === 'macaron' && (d.spare || 0) < 0) hit(0.1, 'A bit thin');
  // baking and handling
  if (BAKES(o.cat)) { const b = p.baked || 0; if (!b) hit(0.8, 'This is raw dough!'); else if (b < 0.8) hit(0.45, 'Still raw inside'); else if (b > 1.25) hit(0.5, 'It is burnt!'); else if (b > 1) hit(0.14, 'A little too dark'); }
  if (['cupcake', 'drink', 'pie', 'cakepop', 'waffle', 'brownie', 'muffin', 'pancake'].includes(o.cat) && d.main) { const s = pourScore(d.fill || 0, tol); if ((d.fill || 0) < 0.5) hit(0.3, 'It is half empty'); else if (s < 1) hit((1 - s) * 0.2, d.fill > 0.86 ? 'It is spilling over' : 'Could be fuller'); }
  if (['pastry', 'bread'].includes(o.cat) && !(p.rolled >= 1)) hit(0.3, 'The dough is lumpy'); if (o.cat === 'pastry' && !p.filled) hit(0.4, 'There is nothing inside'); if (o.cat === 'bread' && (p.cuts || 0) < 3) hit(0.1, 'No slashes on top');
  if (o.cat === 'pie') { const n = p.cuts || 0; if (n < Math.min(3, o.lat || 0)) hit(0.25, 'Where are the strips?'); if (!o.lat && n) hit(0.3, 'I said open top!'); }
  if (o.cat === 'donut' && p.hole) { const h = Math.hypot(...p.hole); if (h >= 21) hit(0.3, 'Half of my donut is missing!'); else if (h >= 12) hit(0.16, 'The hole is not in the middle'); }
  if (o.cat === 'cakepop') { if (!p.stick) hit(0.3, 'How do I hold it? No stick!'); else if (Math.abs(p.tilt || 0) >= 14) hit(0.12, 'The stick is crooked'); }
  if (o.cat === 'brownie') { const n = p.cuts || 0; if (!n) hit(0.25, 'Nobody sliced it!'); else if (n < 2) hit(0.14, 'I wanted four squares'); if (crooked(p) >= 12) hit(0.12, 'Those squares are not square'); }
  if (o.cat === 'pancake' && p.flip) { const s = p.side || 0; if (p.mess) hit(0.22, 'It fell apart when you flipped it'); if (s > 1.25) hit(0.4, 'One side is burnt!'); else if (s > 1) hit(0.14, 'One side is too dark'); }
  if (o.cat === 'tart' && d.main) { const n = pressed(p.crimp), m = (p.over || []).length; if ((d.fill || 0) < 0.5) hit(0.3, 'There is hardly any filling'); else if (d.fill < 0.8) hit(0.1, 'A bit more filling, please'); if (!p.lid) hit(0.35, 'Where is the top?'); else if (n < 9) hit(0.25, 'The filling ran out of the sides'); else if (n < 21) hit(0.13, 'The edge came open'); if (p.frost > 0.15 && m > 2) hit(m > 7 ? 0.16 : 0.1, 'The icing ran over the edge'); }
  if (o.cat === 'muffin') { // what was folded in
    const n = o.m ? inside(d, o.m) : 0; if (o.m && !n) hit(0.32, `Where are the ${topn(o.m)} inside?`); else if (o.m && n < o.mn * 0.6) hit(0.14, `More ${topn(o.m)} inside, please`); else if (n > o.mn * 1.8 + 2) hit(0.1, `That is a lot of ${topn(o.m)}`);
    for (const k of new Set((p.mix || []).map(q => q.k))) if (k !== o.m) hit(o.noM === k ? 0.5 : 0.3, o.noM === k ? `I said NO ${topn(k)} inside!` : `Why are there ${topn(k)} in it?`);
  }
  // frosting, glaze, sauce
  const word = icing(o.cat), f = o.cat === 'macaron' ? (d.bs.length ? 1 : 0) : p.frost || 0;
  if (o.b) { if (f < 0.15) { if (o.cat !== 'macaron') hit(0.35, `Where is the ${word}?`); } else if (!d.bs.includes(o.b)) hit(0.4, `I said ${flav(o.b)} ${o.b === 'cream' ? '' : word}`.trim() + '!'); else { if (d.bs.length > 1) hit(0.25, `Too many kinds of ${word}`); if (f < 0.8) hit(0.12, `Not enough ${word}`); } } else if (f > 0.05) hit(o.no.includes('b') ? 0.45 : 0.3, `I did not want ${word}`);
  // toppings: what was asked for, how many, and nothing else
  for (const [k, n] of o.ts) { const c = count(d, k); if (!c) hit(0.32, `You forgot the ${topn(k)}!`); else if (c < n * 0.6) hit(0.14, `More ${topn(k)}, please`); else if (c > n * 1.8 + 2) hit(0.12, `That is a lot of ${topn(k)}`); }
  for (const k of new Set(p.put.map(q => q.k))) if (!o.ts.some(q => q[0] === k)) hit(o.no.includes(k) ? 0.5 : 0.3, o.no.includes(k) ? `I said NO ${topn(k)}!` : `I did not ask for ${topn(k)}`);
  const skill = d.skill.length ? d.skill.reduce((a, b) => a + b, 0) / d.skill.length : 1; if (skill < 0.97) hit((1 - skill) * 0.16, 'A bit wobbly');
  bad.sort((a, b) => b[0] - a[0]); const q = clamp(1 - bad.reduce((s, b) => s + b[0], 0)); return { q, refuse: q < 0.3, notes: bad.map(b => b[1]) };
}
// the ticket in words, with a colour for each: [text, colour]
export function describe(o) {
  const L = [], add = (s, k) => L.push([s, k]); if (o.shape) add(cap(o.shape), '#b98a92');
  if (o.lay) { for (const k of [...new Set(o.lay)]) add(`${FLAVORS[k][0]} ×${o.lay.filter(q => q === k).length}`, FLAVORS[k][1]); } else if (o.a) add(FLAVORS[o.a][0] + (o.cat === 'layer' ? ` ×${o.n} layers` : ['sundae', 'pancake'].includes(o.cat) ? ` ×${o.n}` : o.cat === 'cookie' ? ` ×${o.n}` : o.cat === 'macaron' && o.n > 2 ? ` ×${o.n} shells` : ''), FLAVORS[o.a][1]);
  if (o.lat) add('Strips', '#eebf7a'); if (o.m) add(`${TOPPINGS[o.m][0]} ×${o.mn} inside`, TOPPINGS[o.m][1]); if (o.b) add(o.b === 'cream' && ['drink', 'waffle', 'brownie', 'pancake'].includes(o.cat) ? 'Whipped cream' : `${FLAVORS[o.b][0]} ${icing(o.cat)}`, FLAVORS[o.b][1]); for (const [k, n] of o.ts) add(`${TOPPINGS[k][0]} ×${n}`, TOPPINGS[k][1]); return L;
}
const cap = s => s[0].toUpperCase() + s.slice(1);
export const verdict = q => (q >= 0.93 ? 'perfect' : q >= 0.8 ? 'good' : q >= 0.55 ? 'meh' : q >= 0.3 ? 'poor' : 'refuse');

// turn something made by hand into a recipe customers can order. Orders stay a size one person can carry.
export function toSpec(d) {
  const p = d.p, tally = {}; for (const q of p.put) if (TOPPINGS[q.k]?.[3] !== 1) /* no socks on the menu */ tally[q.k] = (tally[q.k] || 0) + 1;
  const ts = Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => [k, Math.min(8, n)]), lay = p.lay ? p.lay.slice(0, 6).map(q => (FLAVORS[q.k] ? q.k : d.main)) : null, mixed = lay && lay.some(k => k !== lay[0]);
  return { cat: d.cat, a: lay ? lay[0] || '' : FLAVORS[d.main] ? d.main : '', b: d.cat === 'macaron' ? d.bs[0] || '' : p.frost > 0.15 ? d.top : '', shape: d.r.shape || '', n: lay ? lay.length : d.cat === 'cookie' ? p.scoops : 0, lay: mixed ? lay : null, ts, lat: d.cat === 'pie' ? p.cuts || 0 : 0, ...folded(p.mix) };
}
function folded(L) { if (!L?.length) return {}; const n = {}; for (const q of L) n[q.k] = (n[q.k] || 0) + 1; const [k, v] = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; return { m: k, mn: clamp(v, 1, 9) }; }
// a dish as it stands, small enough to keep: what a photo is made of
export function snap(d) {
  const p = structuredClone({ ...d.p, under: undefined }), r2 = v => Math.round(v * 100) / 100; for (const k of ['under', 'cam', 'spin', 'pour', 'toss']) delete p[k]; if (p.syr) p.syr = p.syr.map(r2); if (p.over) p.over = p.over.map(q => q.map(Math.round));
  if (p.mix) p.mix = p.mix.map(q => ({ k: q.k, x: Math.round(q.x * 10) / 10, y: Math.round(q.y * 10) / 10 }));
  p.put = (p.put || []).slice(-140).map(q => ({ ...q, x: Math.round(q.x * 10) / 10, y: Math.round(q.y * 10) / 10 })); if (p.lay) p.lay = p.lay.slice(0, 80).map(q => ({ ...q, x: Math.round((q.x || 0) * 10) / 10 })); for (const k in p) if (typeof p[k] === 'number') p[k] = r2(p[k]); return { r: { cat: d.cat, a: d.r.a || '', b: d.r.b || '', shape: d.r.shape || '', ...(d.r.crust ? { crust: d.r.crust } : {}) }, p };
}
export const priceOf = o => Math.round(CATS[o.cat].price * 1.5 + o.ts.reduce((s, t) => s + t[1] * 0.4, 0) + (o.cat === 'layer' ? Math.max(0, o.n - 3) * 4 : 0));

// Today's jars. Every recipe on today's menu can be made from them.
export function stock(recipes, rand = Math.random) {
  const cats = {}; for (const r of recipes) (cats[r.cat] ||= []).push(r); const out = {};
  for (const [cat, L] of Object.entries(cats)) {
    const S = L.map(specOf), u = a => [...new Set(a.filter(Boolean))], fillUp = (have, all, n) => { const rest = all.filter(k => !have.includes(k)); while (have.length < n && rest.length) have.push(rest.splice(Math.floor(rand() * rest.length), 1)[0]); return have; }, base = pool(cat, 't');
    out[cat] = { a: fillUp(u(S.flatMap(o => [o.a, ...(o.lay || [])])), pool(cat, 'a'), 4), b: fillUp(u(S.map(o => o.b)), pool(cat, 'b'), 3), t: fillUp(u(S.flatMap(o => o.ts.map(t => t[0]))), base.length ? base : ['dust', 'nut', 'chip', 'flower', 'seed'], 5) };
    if (cat === 'muffin') out[cat].m = fillUp(u(S.map(o => o.m)), pool(cat, 'm'), 4);
    out[cat].mix = ['macaron', 'pancake'].includes(cat) && S.some(o => o.lay); for (const k of ['a', 'b', 't', 'm']) out[cat][k]?.sort((x, y) => low(x).localeCompare(low(y)));
  }
  return out;
}
