// End-to-end check: every recipe can be made, a career can be played, and saves survive.
// Run: python3 -m http.server 8123 &  then  node tests/play.test.js
const { chromium } = require('playwright'), assert = require('assert');
const URL = process.env.URL || 'http://localhost:8123/';
(async () => {
  const b = await chromium.launch(), errs = [], open = async (vp = { width: 390, height: 780 }) => { const x = await b.newContext({ viewport: vp, hasTouch: true }), p = await x.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message)); await p.goto(URL); await p.waitForFunction(() => window.CCB && document.querySelector('.card, .dock')); return p; };
  const every = async () => {
    const p = await open(), r = await p.evaluate(async () => {
      const { Bot } = await import('/tests/bot.js'), { RECIPES } = await import('/js/recipes.js'), { Play } = await import('/js/play.js'), S = CCB.S, bad = []; S.lvl = 50; S.day = 5;
      for (const r of RECIPES) { const p = new Play(CCB.view, { mode: 'day', look: '', onOver() {}, onPause() {} }), bot = new Bot(p, { skill: 1 }), s = p.shift; s.arrive(); s.nextIn = 1e9; s.t = 1; const g = s.guests[0]; g.items.splice(0, 9, s.item(r, g)); s.dur = 1; let n = 0; while (!s.stat.served && n++ < 1800) bot.tick(1 / 30); if (!s.stat.served || s.stat.quality < 0.9) bad.push([r.name, s.stat.served, s.stat.quality, n]); }
      return { n: RECIPES.length, bad };
    }); console.log('recipes made:', r.n - r.bad.length, 'of', r.n); assert.deepStrictEqual(r.bad, []);
  };
  const career = async (skill, react, pace) => {
    const p = await open(), log = await p.evaluate(async ([skill, react, pace]) => {
      const { Bot } = await import('/tests/bot.js'), { Play } = await import('/js/play.js'), st = await import('/js/store.js'), S = CCB.S, out = []; S.set.pace = pace; S.set.sfx = false;
      for (let d = 1; d <= 40; d++) {
        let done = null; const p = new Play(CCB.view, { mode: 'day', look: '', onOver() {}, onPause() {} }), bot = new Bot(p, { skill, react }), s = p.shift; let n = 0, idle = 0, full = 0; while (!s.over && n++ < 30 * 400) { bot.tick(1 / 30); if (!s.bench && !s.ovens.some(Boolean)) idle++; full += s.guests.length; }
        if (!s.over) throw new Error('day never ended ' + d); const goal = s.plan.goal, hit = s.stat[goal.id] >= goal.n; S.coins += s.stat.coins + (hit ? goal.pay : 0); st.addXp({ ...s.stat.by, goal: 15 }); S.day++;
        for (;;) { const u = st.UPGRADES.filter(u => st.up(u.id) < u.cost.length).sort((a, b) => a.cost[st.up(a.id)] - b.cost[st.up(b.id)])[0]; if (!u || u.cost[st.up(u.id)] > S.coins) break; S.coins -= u.cost[st.up(u.id)]; S.up[u.id] = st.up(u.id) + 1; }
        if (d < 4 || d % 10 === 0) out.push(`day ${d} lvl ${S.lvl} served ${s.stat.served} lost ${s.stat.lost} items ${s.stat.items} combo ${s.stat.bestCombo} coins ${s.stat.coins} goal ${hit} ${Math.round(s.t)}s idle ${Math.round(idle / n * 100)}% avg ${(full / n).toFixed(1)}`);
      } out.push('upgrades ' + Object.values(S.up).reduce((a, b) => a + b, 0) + ', met ' + Object.keys(S.met).length + ', baked ' + Object.keys(S.rec).length); return out;
    }, [skill, react, pace]); console.log(`\n-- skill ${skill} react ${react} ${pace}\n` + log.join('\n'));
  };
  const saves = async () => {
    const p = await open(), r = await p.evaluate(async () => { const st = await import('/js/store.js'); st.S.coins = 777; const code = st.encode(st.S); st.wipe(); const a = st.S.coins; st.restore(code); return [a, st.S.coins, st.cleanPersonal({ her: 'Zoë 🍒', people: [{ name: 'Rex', animal: 'dog' }], dates: [{ md: '02-30x', label: 'x' }] })]; });
    assert.strictEqual(r[0], 40); assert.strictEqual(r[1], 777); assert.strictEqual(r[2].people.length, 1); assert.strictEqual(r[2].dates.length, 0); console.log('saves ok');
  };
  const rush = async () => {
    const p = await open(), r = await p.evaluate(async () => { const { Bot } = await import('/tests/bot.js'), { Play } = await import('/js/play.js'), out = []; CCB.S.set.sfx = false;
      for (const lvl of [4, 12, 30]) { CCB.S.lvl = lvl; const p = new Play(CCB.view, { mode: 'rush', look: '', onOver() {}, onPause() {} }), bot = new Bot(p, { skill: 0.8, react: 0.35 }); let n = 0; while (!p.shift.over && n++ < 30 * 1500) bot.tick(1 / 30); out.push([lvl, p.shift.over, p.shift.stat.served, Math.round(p.shift.t) + 's']); } return out; });
    console.log('endless rush (level, ended, served, time):', JSON.stringify(r)); assert(r.every(x => x[1]));
  };
  const fixes = async () => {
    const p = await open(), reload = async () => { await p.reload(); await p.waitForFunction(() => window.CCB && document.querySelector('.card, .dock')); };
    // interrupted shift is paid out once
    await p.evaluate(() => { CCB.S.coins = 40; CCB.S.seen.hello = 1; CCB.S.dates = Object.fromEntries(['xmas', 'ny', 'val', 'july4', 'hall', 'thanks', 'mom'].map(k => [k, new Date().getFullYear()])); CCB.go('day'); CCB.play.shift.stat.coins = 500; });
    await reload(); assert.strictEqual(await p.evaluate(() => CCB.S.coins), 540); await reload(); assert.strictEqual(await p.evaluate(() => CCB.S.coins), 540);
    // the level screen adds up: every source together equals all XP ever earned
    const x = await p.evaluate(async () => { const st = await import('/js/store.js'); st.wipe(); st.addXp({ bake: 210.4, skill: 99.6, fancy: 33, goal: 15, stars: 24 }); CCB.go('home'); document.querySelector('.lvl').click(); return [st.xpTotal(), Object.values(st.S.xpBy).reduce((a, b) => a + b), document.querySelector('.body').textContent.includes('Before this')]; }); assert.deepStrictEqual(x, [382, 382, false]); await p.evaluate(() => { CCB.S.seen.hello = 1; });
    // love notes: whole, one per day, and a new batch still arrives one at a time
    const n = await p.evaluate(async () => { const st = await import('/js/store.js'); const S = st.S; S.personal = st.cleanPersonal({ notes: ['a'.repeat(1500), 'two'] }); S.read.push(st.mark(S.personal.notes[0])); S.personal = st.cleanPersonal({ notes: ['new', 'a'.repeat(1500)] }); return [S.personal.notes[1].length, st.found().length, st.nextNote()]; }); assert.deepStrictEqual(n, [1500, 1, 'new']);
    // hearts stay with the right person; leap day; two dates at once
    const f = await p.evaluate(async () => { const st = await import('/js/store.js'); let q = st.cleanPersonal({ people: [{ name: 'A' }, { name: 'B' }], dates: [{ md: '02-29', label: 'Leap' }, { md: '06-01', label: 'X' }, { md: '06-01', label: 'Y' }] }); const b = q.people[1].id; q.people.shift(); q = st.cleanPersonal(q); st.S.personal = q; return [q.people[0].id === b, st.occasion('2027-02-28').name, st.occasion('2028-02-28'), st.occasion('2027-06-01').name]; }); assert.deepStrictEqual(f, [true, 'Leap', null, 'X & Y']);
    // the setup form survives being closed half way
    await p.evaluate(async () => { const st = await import('/js/store.js'); st.S.personal = null; (await import('/js/ui.js')).setup(CCB.go); }); await p.fill('#s-her', 'Sample'); await p.fill('#s-notes', 'first\n\nsecond'); await p.locator('[data-a]').first().click(); await p.fill('#f0-name', '<b>Rex'); await reload(); await p.evaluate(async () => (await import('/js/ui.js')).setup(CCB.go));
    assert.deepStrictEqual(await p.evaluate(() => [document.querySelector('#s-her').value, document.querySelector('#f0-name').value]), ['Sample', '<b>Rex']); await p.click('[data-s]'); assert.strictEqual(await p.evaluate(() => CCB.S.personal.people[0].name + CCB.S.personal.notes.length), '<b>Rex2');
    // a second finger on an oven leaves the pour alone
    const g = await p.evaluate(async () => { const { RECIPES } = await import('/js/recipes.js'); CCB.go('day'); const P = CCB.play, s = P.shift; s.arrive(); const it = s.item(RECIPES[0], s.guests[0]); it.step = 1; s.guests[0].items[0] = it; s.choose(it); const cv = document.getElementById('game'), r = cv.getBoundingClientRect(), ev = (t, id, x, y) => cv.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: r.left + x * CCB.view.k, clientY: r.top + y * CCB.view.k, bubbles: true, cancelable: true })); ev('pointerdown', 1, 195, P.G.cy); it.cur.update(0.4); ev('pointerdown', 2, 100, P.L.rail + 30); const held = it.cur.hold && !it.cur.done; ev('pointerup', 1, 195, P.G.cy); return [held, it.cur.done]; }); assert.deepStrictEqual(g, [true, true]);
    // opens with no connection once installed
    await p.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; }); await reload(); await p.context().setOffline(true); await reload(); assert(await p.evaluate(() => document.fonts.check('20px "Lilita One"'))); console.log('fixes and offline ok');
  };
  const sound = async () => {
    const p = await open(), until = (f, ms = 15000) => p.waitForFunction(f, null, { timeout: ms }); p.setDefaultTimeout(20000);
    await p.evaluate(async () => { window.A = await import('/js/audio.js'); }); await p.locator('.card [data-n]').first().click(); await until(() => A.musicState().playing === 'home');
    await p.evaluate(() => { CCB.S.seen.hello = 1; CCB.go('day'); }); await until(() => A.musicState().playing === 'shift'); await p.evaluate(() => A.setTune('rush')); await until(() => A.musicState().playing === 'rush');
    // the phone takes the sound away: it comes back without a touch, and keeps the right tune
    await p.evaluate(() => A.musicState().ctx.suspend()); await until(() => A.musicState().state === 'running' && A.musicState().playing === 'rush', 5000);
    // the player dies while claiming to run: a new one replaces it
    await p.evaluate(() => { const c = A.musicState().ctx; window.dead = c; const now = c.currentTime; Object.defineProperty(c, 'currentTime', { get: () => now }); }); await until(() => A.musicState().ctx !== dead && A.musicState().state === 'running' && A.musicState().playing, 9000);
    await p.evaluate(() => { A.musicState().ctx.close(); }); await p.evaluate(() => A.wake()); await until(() => A.musicState().state === 'running' && A.musicState().playing, 5000);
    await p.evaluate(() => A.setMusic(false)); assert.strictEqual(await p.evaluate(() => A.musicState().playing), null); await p.evaluate(() => A.setMusic(true)); await until(() => A.musicState().playing === 'rush');
    // impatient customers: two warnings each, the second crosser, none in Cozy, and no repeats back to back
    const g = await p.evaluate(async () => { const { Shift } = await import('/js/shift.js'), { GUESTS } = await import('/js/people.js'), out = []; const run = pace => { CCB.S.set.pace = pace; const log = []; CCB.S.day = 9; const s = new Shift({ mode: 'day', emit: (e, a, b) => { if (e === 'grumble') log.push(b); } }); s.arrive(); s.guests[0].pat = 0.6; for (let i = 0; i < 1500 && s.guests.length; i++) { s.guests.length = 1; s.update(1 / 30); } return log.slice(0, 2); };
      const names = GUESTS.map(x => [A.grumble(x), A.grumble(x)]).every(([a, b]) => a !== b); return [run('lively'), run('cozy'), names]; }); assert.deepStrictEqual(g, [[0, 1], [], true]);
    // reset asks first, then wipes progress and keeps the personal touches
    const r = await p.evaluate(async () => { const st = await import('/js/store.js'); st.S.personal = st.cleanPersonal({ her: 'Sample', notes: ['hi'] }); st.S.lvl = 12; st.S.coins = 900; CCB.go('home'); document.querySelector('[data-set]').click(); document.querySelector('[data-reset]').click(); document.querySelector('.veil:last-child [data-n]').click(); const kept = st.S.lvl; document.querySelector('[data-reset]').click(); document.querySelector('.veil:last-child [data-y]').click(); return [kept, st.S.lvl, st.S.coins, st.S.personal.her]; }); assert.deepStrictEqual(r, [12, 1, 40, 'Sample']);
    console.log('sound, grumbles and reset ok');
    // hosts that forbid background workers still get music
    const q = await open(); await q.addInitScript(() => { window.Worker = class { constructor() { throw new Error('no'); } }; }); await q.reload(); await q.evaluate(async () => { window.A = await import('/js/audio.js'); A.wake(); }); await q.waitForFunction(() => A.musicState().playing === 'home', null, { timeout: 15000 }); console.log('no-worker fallback ok');
  };
  const want = process.argv[2]; const jobs = { every, saves, fixes, sound, rush, sharp: () => career(0.9, 0.28, 'lively'), casual: () => career(0.7, 0.5, 'lively'), frenzy: () => career(0.9, 0.28, 'frenzy') };
  try { await Promise.all((want ? [want] : Object.keys(jobs)).map(k => jobs[k]())); assert.deepStrictEqual(errs, []); console.log('\nall good'); } catch (e) { console.error('FAILED', e.message, errs); process.exitCode = 1; } finally { await b.close(); }
})();
