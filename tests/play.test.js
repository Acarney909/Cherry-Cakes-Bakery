// End-to-end check: every recipe can be made, a career can be played, and saves survive.
// Run: python3 -m http.server 8123 &  then  node tests/play.test.js
const { chromium } = require('playwright'), assert = require('assert');
const URL = process.env.URL || 'http://localhost:8123/';
(async () => {
  const b = await chromium.launch(), errs = [], open = async (vp = { width: 390, height: 780 }) => { const x = await b.newContext({ viewport: vp, hasTouch: true }), p = await x.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(URL); await p.waitForFunction(() => window.CCB && document.querySelector('.card, .dock')); return p; };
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
        if (!s.over) throw new Error('day never ended ' + d); const goal = s.plan.goal, hit = s.stat[goal.id] >= goal.n; S.coins += s.stat.coins + (hit ? goal.pay : 0); st.addXp(s.stat.xp + 15); S.day++;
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
  const want = process.argv[2]; const jobs = { every, saves, rush, sharp: () => career(0.9, 0.28, 'lively'), casual: () => career(0.7, 0.5, 'lively'), frenzy: () => career(0.9, 0.28, 'frenzy') };
  try { await Promise.all((want ? [want] : Object.keys(jobs)).map(k => jobs[k]())); assert.deepStrictEqual(errs, []); console.log('\nall good'); } catch (e) { console.error('FAILED', e.message, errs); process.exitCode = 1; } finally { await b.close(); }
})();
