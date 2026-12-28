// Is every kitchen upgrade really a help, and does every event of the day do what it says? Hundreds of days, played by the test player.
// Run: node tests/balance.js [upgrades|events|trouble|road] [days] [players or towns...]     It needs no server: the files are read from this folder, or from ROOT.
// A day with an upgrade is compared with the same day without it. TABLE=1 prints every number.
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), HOME = path.join(__dirname, '..');
const TYPE = { js: 'text/javascript', html: 'text/html', css: 'text/css', woff2: 'font/woff2', png: 'image/png' };
const open = async (root = process.env.ROOT || HOME) => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 780 } })).newPage(), errs = []; p.setDefaultTimeout(0); p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => { const f = new URL(r.request().url()).pathname, file = path.join(f.startsWith('/tests/') ? HOME : root, f === '/' ? 'index.html' : f); fs.existsSync(file) ? r.fulfill({ body: fs.readFileSync(file), contentType: TYPE[file.split('.').pop()] || 'text/plain' }) : r.fulfill({ status: 404, body: '' }); });
  await p.goto('http://bakery.test/'); await p.waitForFunction(() => window.CCB); return { b, p, errs, many: (o, n, from = 0) => p.evaluate(async ([o, n, from]) => { const L = (await import('/tests/sim.js')).many(o, n, from); L.cat = L.cat.map(r => ({ cats: r.cats, cat: r.cat, calls: r.calls, events: r.events })); return L; }, [o, n, from]) };
};
const mean = L => L.reduce((a, b) => a + b, 0) / L.length, sum = (L, f) => L.reduce((n, q) => n + f(q), 0);
// the difference between two lists of the same days, and how sure that is
const diff = (A, B) => { const D = A.map((v, i) => v - B[i]), m = mean(D); return [m, Math.sqrt(sum(D, v => (v - m) ** 2) / Math.max(1, D.length - 1) / D.length)]; };
const PLAYERS = {
  sharp: { skill: 0.9, react: 0.32, lvl: 60, pace: 'lively' }, slow: { skill: 0.55, react: 0.85, lvl: 25, pace: 'lively' }, newbie: { skill: 0.6, react: 0.7, lvl: 8, pace: 'lively' },
  frenzy: { skill: 0.85, react: 0.4, lvl: 60, pace: 'frenzy' }, cozy: { skill: 0.6, react: 0.7, lvl: 30, pace: 'cozy' }, dreamer: { skill: 0.75, react: 0.5, dream: 7, lvl: 60, pace: 'cozy', town: 'snow' } /* no hearts to lose: a day that ends early has less time to burn anything, and could not be compared */,
};
const upgrades = async (n = 60, who = ['slow', 'frenzy', 'dreamer', 'cozy']) => {
  const X = await open(), bad = [], ups = await X.p.evaluate(async () => (await import('/js/store.js')).UPGRADES.map(u => [u.id, u.cost.length])), all = Object.fromEntries(ups), ids = process.env.IDS ? process.env.IDS.split(',') : ups.map(u => u[0]);
  for (const w of who) for (const kit of ['alone', 'full']) {
    const base = await X.many({ ...PLAYERS[w], up: kit === 'full' ? all : {} }, n), f = (v, d) => (v < 0 ? '' : '+') + v.toFixed(d); console.log(`\n${w}, ${kit === 'full' ? 'with everything' : 'with nothing else'}: ` + ['served', 'lost', 'left', 'clocks', 'stars', 'coins', 'burnt', 'fires', 'failed'].map(k => `${k} ${mean(base[k]).toFixed(k === 'coins' ? 0 : 2)}`).join('  '));
    if (process.env.BASE) continue;
    for (const id of ids) {
      const other = await X.many({ ...PLAYERS[w], up: kit === 'full' ? { ...all, [id]: 0 } : { [id]: all[id] } }, n), [A, B] = kit === 'full' ? [base, other] : [other, base], d = k => diff(A[k], B[k]);
      if (process.env.TABLE) console.log('  ' + id.padEnd(8) + ['served', 'lost', 'left', 'clocks', 'stars', 'coins', 'burnt', 'fires', 'failed'].map(k => { const [m, e] = d(k); return `${k} ${f(m, k === 'coins' ? 0 : 2)}±${e.toFixed(k === 'coins' ? 0 : 2)}`; }).join('  '));
      // never worse, apart from what is only luck
      for (const [k, sign, slack] of [['lost', -1, 0.05], ['left', 1, 0.01], ['stars', 1, 0.05], ['coins', 1, 0.01 * Math.abs(mean(B.coins))], ['burnt', -1, 0.05], ['fires', -1, 0.03], ['failed', -1, 0.02], ['back', -1, 0.05]]) { const [m, e] = d(k); if (m * sign < -(slack + 2.8 * e)) bad.push(`${w} ${kit} ${id}: ${k} ${m.toFixed(2)} ± ${e.toFixed(2)}`); }
    }
  }
  assert.deepStrictEqual(X.errs, []); await X.b.close(); assert.deepStrictEqual(bad, []); console.log('\nevery upgrade helps');
};
const FIRST = ['home', 'sea', 'china', 'snow', 'space'], KIT = { oven: 3, counter: 2, heat: 5, bell: 5, hands: 5, chairs: 5, jar: 5, sign: 5, radio: 3, case: 4 };
const DAYS = ['craze', 'critters', 'cater', 'party', 'fussy', 'double', 'hot', 'sweet'];
// all the shops of the game that is being tested, in the order they open
const townsOf = X => X.p.evaluate(async () => (await import('/js/towns.js')).TOWNS.map(t => t.id));
const events = async (n = 30, towns) => {
  const X = await open(), bad = [], towns0 = await townsOf(X), all = await X.p.evaluate(async () => Object.fromEntries((await import('/js/store.js')).UPGRADES.map(u => [u.id, u.cost.length]))); towns ||= towns0;
  for (const [lvl, pace, up] of [[45, 'lively', KIT], [9, 'cozy', { oven: 1, heat: 1 }], [30, 'frenzy', KIT]].slice(...(process.env.ONE ? [0, 1] : []))) for (const town of towns) for (const ev of process.env.EV ? process.env.EV.split(',') : DAYS) {
    const far = towns0.indexOf(town) > 3, o = { ev, lvl: far ? 75 : lvl, pace, town, skill: 0.85, react: 0.42, trouble: false, up: far ? all : up } /* as good a kitchen as people have by then */, A = await X.many(o, n), B = await X.many({ ...o, off: true }, n), t = k => sum(A[k], v => v), u = k => sum(B[k], v => v), r = v => +v.toFixed(2);
    const share = () => [sum(A.cat, q => q.cats[q.cat] || 0) / t('items'), sum(B.cat, (q) => q.cats[A.cat[B.cat.indexOf(q)].cat] || 0) / u('items')], cold = (L, i) => sum(L.cat, q => (q.cats.drink || 0) + (q.cats.sundae || 0)) / i;
    // [what is counted on such a day, on the same days without it, the least it has to be, the least it has to be more]
    const [name, a, b, least, more] = { craze: () => ['share of the craze', ...share(), 0.6, 0.35], critters: () => ['animals', t('critters') / t('come'), u('critters') / u('come'), 0.6, 0.25], cater: () => ['boxes a day', t('cater') / n, u('cater') / n, 1.5, 1.2], party: () => ['treats per order', t('items') / t('come'), u('items') / u('come'), 1.3, 0.25],
      fussy: () => ['picky treats', t('chips') / t('items'), u('chips') / u('items'), 0.85, 0.2], double: () => ['seconds of rush', t('rush') / n, u('rush') / n, 45, 20], hot: () => ['cold treats', cold(A, t('items')), cold(B, u('items')), 0.2, 0.1], sweet: () => ['tips, times', t('tips') / u('tips'), 1, 1.7, 0.7] }[ev]();
    const more$ = t('coins') / u('coins') - 1; console.log(`${pace} ${town} ${ev}`.padEnd(22), `${name}: ${r(a)}, otherwise ${r(b)}.`.padEnd(48), `coins ${more$ < 0 ? '' : '+'}${Math.round(more$ * 100)}%, brought ${Math.round(t('evCoins') / n)} (${r(t('evN') / n)})`, `served ${r(t('served') / n)}/${r(u('served') / n)}  lost ${r(t('lost') / n)}/${r(u('lost') / n)}  goals ${r(t('goals') / n)}/${r(u('goals') / n)}  stars ${r(t('stars') / n)}/${r(u('stars') / n)}  failed ${t('failed')}/${u('failed')}`);
    const no = m => bad.push(`${pace} ${town} ${ev}: ${m}`); if (a < least) no(`${name} ${r(a)}`); if (a - b < more) no(`${name} only ${r(a - b)} more`); if (more$ < -0.03) no('it costs coins'); if (ev === 'double' && t('early') < u('early') - 0.3 * n) no('fewer people in the first rush'); if (t('stars') / n < u('stars') / n - 0.3) no('stars'); if (t('goals') / n < u('goals') / n - 0.4) no('goals'); if (t('failed') > u('failed') + 2) no('days fail'); if (ev !== 'normal' && !t('evN')) no('nothing to tell at closing time');
  }
  assert.deepStrictEqual(X.errs, []); await X.b.close(); assert.deepStrictEqual(bad, []); console.log('\nevery event does what it says');
};
// what goes wrong: it comes often enough, it does what the guide says, and the right taps end it
const trouble = async (n = 40) => {
  const X = await open(), bad = [], HAZ = await X.p.evaluate(async () => (await import('/js/towns.js')).HAZARDS), towns = await townsOf(X);
  for (const town of towns) {
    const got = (await X.many({ town, lvl: 40, up: KIT, skill: 0.85, react: 0.4 }, n)).cat, count = k => got.filter(q => q.events[FIRST.includes(town) || ['dark', 'review'].includes(k) ? k : 'haz_' + k]).length / n; for (const k of HAZ[town] || []) { console.log(`${town}: ${k} on ${Math.round(count(k) * 100)}% of the days`); if (count(k) < 0.4) bad.push(town + ' ' + k + ' hardly ever happens'); } for (const k of ['dark', 'review']) { console.log(`${town}: ${k === 'review' ? 'critic' : k} on ${Math.round(count(k) * 100)}%`); if (!count(k)) bad.push(town + ' never has ' + k); }
  }
  const r = await X.p.evaluate(async () => {
    const M = await import('/tests/sim.js'), { Shift } = await import('/js/shift.js'), { RECIPES } = await import('/js/recipes.js'), { GUESTS } = await import('/js/people.js'), K = await import('/js/kitchen.js'), out = {}, R = RECIPES.find(q => q.cat === 'cookie');
    const mk = (up = {}, pace = 'lively') => { M.setup({ lvl: 40, day: 61, up, pace }); const s = new Shift({ mode: 'day' }); s.todo = []; s.nextIn = 1e9; s.t = 1; s.tale = null; const g = s.arrive(GUESTS[1], [R]); g.state = 'wait'; g.max = 100; return [s, g]; }, dough = () => { const d = K.newDish('cookie'); d.main = R.a; d.p.scoops = 3; d.fill = 1; return d; }, run = (s, secs) => { for (let i = 0; i < secs * 20 && !s.over; i++) s.update(0.05); }, go = (s, k) => { s.todo = [[k, 0]]; s.happen(0); };
    const loss = f => { const [s, g] = mk(); f(s); run(s, 5); return +(1 - g.pat).toFixed(3); }; out.parade = +(loss(s => go(s, 'parade')) / loss(() => {})).toFixed(2);
    const bakes = f => { const [s] = mk(); s.bench = dough(); s.bake(); f(s); run(s, 3); return s.ovens[0] ? s.ovens[0].p.baked > 0.2 : 'gone'; }; out.stops = [bakes(() => {}), bakes(s => go(s, 'frost')), bakes(s => go(s, 'dark'))];
    { const [s] = mk(); s.park[0] = dough(); go(s, 'gull'); s.gull.at = 'plate'; s.gull.i = 0; s.gull.who = undefined; s.gull.t = 0; run(s, 5); out.stolen = !s.park[0]; }
    out.taps = {}; for (const [k, up] of [['bare', {}], ['tools', { tools: 2 }]]) { const [s] = mk({ ...up, oven: 4 }), n = (f, on) => { let i = 0; while (on() && i++ < 60) f(); return i; }; go(s, 'dark'); const a = n(() => s.fuse(), () => s.dark); go(s, 'gull'); const b = n(() => s.shoo(), () => s.gull); go(s, 'parade'); const c = n(() => s.shine(), () => s.parade); go(s, 'frost'); const d = n(() => s.chip(s.ice.findIndex(Boolean)), () => s.ice); out.taps[k] = [a, b, c, d]; }
    { const [s] = mk({ oven: 4 }); s.ovens = s.ovens.map(() => { s.bench = dough(); const f = s.ovens.fill(null); s.bake(); return f.find(Boolean); }).map(d => structuredClone(d)); for (const d of s.ovens) d.oven.helper = false; for (let i = 0; i < 800; i++) s.heat(0.05); out.lit = s.fires.map(Boolean); }
    return out;
  }); console.log(JSON.stringify(r)); assert.deepStrictEqual(r, { parade: 1.8, stops: [true, false, false], stolen: true, taps: { bare: [4, 3, 6, 12], tools: [2, 1, 4, 8] }, lit: [true, true, false, false, false, false] });
  assert.deepStrictEqual(X.errs, []); await X.b.close(); assert.deepStrictEqual(bad, []); console.log('\ntrouble ok');
};
// does the journey get harder, bit by bit, for someone who shops along the way? And is it still fair at the end?
const road = async (n = 36) => {
  const X = await open(), at = [8, 28, 88, 200], out = []; for (const d of at) { const L = await X.many({ road: d, skill: 0.55, react: 0.85, pace: 'lively' }, n), q = k => +mean(L[k]).toFixed(2); out.push({ day: d, left: q('left'), lost: q('lost'), stars: q('stars'), failed: q('failed') }); } console.log(out.map(o => JSON.stringify(o)).join('\n'));
  const [a, b, c, z] = out; assert.deepStrictEqual(X.errs, []); await X.b.close(); assert(a.lost < b.lost + 0.2 && b.lost < z.lost && c.lost < z.lost && z.stars < a.stars, 'later days are not harder'); assert(out.every(o => o.failed < 0.25) && z.stars > 1.1, 'the end of the road is not fair'); console.log('\nroad ok');
};
module.exports = { open, PLAYERS };
if (require.main === module) { const [what = '', n, ...rest] = process.argv.slice(2), jobs = { upgrades, events, trouble, road }; (async () => { for (const k of what ? [what] : Object.keys(jobs)) await jobs[k](+n || undefined, rest.length ? rest : undefined); })().catch(e => { console.error('FAILED', e.message); process.exit(1); }); }
