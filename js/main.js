// Boots the game, runs the frame loop and moves between screens.
import * as st from './store.js';
import { S, save } from './store.js';
import * as ui from './ui.js';
import { Play } from './play.js';
import { Contest } from './contest.js';
import { tip, coaching } from './coach.js';
import { GUESTS } from './people.js';
import { facade, halfDoor, Drift, sky } from './scene.js';
import { person, flushPeople, airOf } from './art-people.js';
import { shopOf } from './shops.js';
import { rnd } from './draw.js';
import { townOf, dayOf } from './towns.js';
import { points } from './shift.js';
import { tonight } from './stories.js';
import { check } from './stickers.js';
import { VERSION, since } from './news.js';
import { pet, petArt, stray, adoptable } from './pet.js';
import { rhythm } from './moves.js';
import { sway } from './motion.js';
import { settle, score } from './week.js';
import { weekCard, tested } from './extras.js';
import { map } from './map.js';
import { wake, rest, setTune, menuTune } from './audio.js';

const stage = document.getElementById('stage'), cv = document.getElementById('game'), c = cv.getContext('2d'), probe = document.getElementById('probe');
const view = { W: 390, H: 844, st: 0, sb: 0, scale: 2, k: 1 };
let play = null, front = null, pals = null, drift = null, t = 0, last = 0, occ = st.occasion();
const look = () => { const q = occ?.look || st.season(); return S.town === 'snow' ? 'snow' : shopOf(S.town)?.drift && !['hearts', 'confetti'].includes(occ?.look) ? shopOf(S.town).drift : S.town !== 'home' && !['hearts', 'confetti'].includes(q) ? '' : q; }, tune = () => setTune(menuTune());

const sideways = matchMedia('(orientation: landscape) and (max-height: 500px) and (pointer: coarse)');
function size() {
  if (sideways.matches) pause();
  const vw = innerWidth, vh = innerHeight, w = Math.min(vw, vh * 0.66), cs = getComputedStyle(probe), dpr = Math.min(3, devicePixelRatio || 1);
  stage.style.width = w + 'px'; stage.style.height = vh + 'px'; view.k = w / 390; stage.style.setProperty('--k', view.k); view.H = vh / view.k; view.st = parseFloat(cs.paddingTop) / view.k; view.sb = parseFloat(cs.paddingBottom) / view.k; view.scale = view.k * dpr;
  cv.width = Math.round(w * dpr); cv.height = Math.round(vh * dpr); flushPeople(); front = null; play?.layout();
}
function drawHome(dt) {
  if (document.querySelector('#ui .page.still')) return; // the map covers all of it, and scrolls better alone
  front ||= facade(view.W, view.H, view.st, view.sb, view.scale, look(), S.town === 'home' && S.personal?.her ? S.personal.her + "'s Bakery" : townOf(S.town).shop); drift ||= new Drift(look(), 26);
  c.drawImage(front, 0, 0, front.w, front.h); const b = front.base; person(c, ui.me(), front.doorX, b + 2, 124, t % 9 < 1.6 ? 2 : 1, t, 1); halfDoor(c, front.doorX, b); { const g = pet(); if (g) { const w = rhythm(t, 16, 0.4); petArt(c, g, 176, b - 32, 0.46, { mood: w.on ? 1 : 0, up: w.up, t }); } else if (adoptable()) stray(c, 186, b - 32, 0.5, t); }
  // townsfolk strolling past
  pals ||= st.guestsNow(); for (let i = 0; i < 3; i++) { const q = t * (15 + i * 4) + i * 190 + sway(t * 0.3, i + 3) * 14, lap = Math.floor(q / 560), x = q % 560 - 80, g = pals[Math.floor(rnd(lap * 7 + i * 13) * pals.length)]; person(c, g, i % 2 ? 390 - x : x, view.H - view.sb - 166 + i * 6 + Math.abs(Math.sin(q / (4 + i * 0.7))) * -3, 78, 1, t, 1, airOf(S.town, g)); }
  drift.draw(c, dt, view.H, t);
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; t += dt;
  c.setTransform(view.scale, 0, 0, view.scale, 0, 0); play ? play.frame(c, dt) : drawHome(dt);
}

// If the phone closes the app mid-shift, what was earned so far is paid out next time.
function hold() { if (play?.shift?.over && !play.banked) over(play.shift); else if (play?.shift && !play.banked) { const { coins, by, served, perfect, bestCombo } = play.shift.stat; S.pending = { mode: play.shift.mode, coins, by, served, perfect, bestCombo, ...(play.shift.week ? { week: score(play.shift) } : {}) }; } save(); }
let missed = []; // levels reached in a shift that the phone cut off
function bank() { const q = S.pending; if (!q) return; S.pending = null; const w = q.week && settle(q.week); missed = w?.ups || []; if (q.coins > 0) { S.coins += q.coins; missed.push(...st.addXp(q.by || { bake: q.xp })); S.total.served += q.served; S.total.perfect += q.perfect; S.total.coins += q.coins; S.total.combo = Math.max(S.total.combo, q.bestCombo); if (q.mode === 'rush') S.best = Math.max(S.best, q.served); ui.toast(`Your last ${q.coins} coins are safe in the till`); } if (w?.first) ui.toast(`You won ${w.rule.name}!`); save(); }

function over(shift, quit) {
  tune(); if (play) play.banked = true; S.pending = null;
  const s = shift.stat, day = shift.mode === 'day', failed = shift.failed, goals = shift.plan.goals, met = quit || failed || shift.week ? goals.map(() => false) : shift.met, q = s.items ? s.quality / s.items : 0, all = s.served + s.lost + s.sentBack;
  const stars3 = !day || quit || failed || !s.served ? 0 : 1 + (s.served / all >= 0.8 && q >= 0.75 ? 1 : 0) + (s.served / all >= 0.95 && q >= 0.88 ? 1 : 0), won = met.filter(Boolean).length, bonus = goals.length && won === goals.length ? shift.plan.all || 0 : 0;
  const total = (failed && s.coins > 0 ? Math.round(s.coins / 2) : s.coins) + goals.reduce((n, g, i) => n + (met[i] ? g.pay : 0), 0) + bonus; S.coins = Math.max(0, S.coins + total); const ups = st.addXp({ ...s.by, goal: won * 15, stars: stars3 * 8 }); S.lastXp = Object.values(s.by).reduce((a, b) => a + (b || 0), won * 15 + stars3 * 8) | 0;
  S.total.served += s.served; S.total.perfect += s.perfect; S.total.combo = Math.max(S.total.combo, s.bestCombo); S.total.coins += Math.max(0, total);
  const week = shift.week && (!quit || shift.met[0]) ? settle(score(shift)) : null; if (week) { ups.push(...week.ups); if (week.first) s.starUps = []; }
  const record = shift.mode === 'rush' && s.served > S.best; if (record) S.best = s.served;
  let note = null, tale = null, locals = null, hi = null; const again = shift.again;
  if (day && !quit && !failed && s.served) { const i = again ? again.i : st.trip().days, n = points(s, won, stars3); hi = { points: n, at: i }; }
  if (again) { if (hi) { const had = st.localsNow().length; hi.more = st.starAgain(again.id, again.i, stars3); locals = st.localsNow().slice(had); } } else if (day && !quit && !failed) { const T = st.trip(), had = st.localsNow().length; st.logDay(stars3, total, shift.plan.kinds); S.day++; note = st.nextNote(); if (note) S.read.push(st.mark(note)); T.stars += stars3; T.days++; locals = st.localsNow().slice(had); tale = tonight(); }
  if (hi && hi.at < townOf(S.town).days) Object.assign(hi, st.logBest(S.town, hi.at, S.set.pace, hi.points, stars3, total));
  const peeled = [...(play?.earned || []), ...check()];
  save(); ui.clear(); ui.summary({ stat: s, mode: shift.mode, stars3, met, goals, bonus, total, ups, note, record, failed, quit, won: peeled, tale, locals, week, shot: shift.star, hi, again }, go);
}
const onTip = (id, spot, done) => tip(id, spot, done);
function start(mode) {
  ui.clear(); ui.again(); wake(); flushPeople();
  play = new Play(view, { mode, look: look(), tips: occ ? 2 : 1, onPause: pause, onOver: sh => { if (play?.shift === sh && !play.banked) over(sh); }, onTip, onBag: ui.bagCard, onOffer: (o, cb) => tip('cater', null, () => ui.offer(o, cb)) });
}
// the scenery flips over, and there is the marquee
function enter(mode, tier) {
  ui.clear(); ui.again(); wake(); flushPeople(); const make = () => { play = new Contest(view, { mode, tier, look: look(), onPause: pause, onTip, onDone: mode === 'contest' ? judged : c => { c.freeze(); tested(c.dish, to => { c.thaw(); if (to) go('leave', to); }); } }); if (mode === 'test') play.from = tier || 'mine'; play.meLook = ui.me(); };
  if (S.set.calm || matchMedia('(prefers-reduced-motion: reduce)').matches) return make(); cv.classList.remove('flip'); void cv.offsetWidth; cv.classList.add('flip'); if (play) play.paused = play.over = true; setTimeout(make, 400); setTimeout(() => cv.classList.remove('flip'), 820);
}
function judged(c) {
  if (play !== c) return; const res = c.results(), T = c.T, first = res[0].you, r = (S.contest[T.id] ||= {}), prize = first && !r.won ? { coins: T.coins, xp: T.xp } : null, mine = res.find(q => q.you).total; r.best = Math.max(r.best || 0, mine);
  let ups = []; if (prize) { r.won = 1; S.coins += T.coins; S.total.coins += T.coins; ups = st.addXp({ contest: T.xp }); } save(); c.paused = true; ui.verdict(res, T, prize, (to, a) => (ups.length ? ui.levels(ups, () => go(to, a)) : go(to, a)));
}
function pause() { if (!play || play.paused || play.over || play.shift?.over || coaching() || document.querySelector('#ui .veil')) return; play.paused = true; play.up(true); ui.pause(go, () => { wake(); play.paused = false; }, play.shift ? '' : play.mode, !!play.shift?.week); }
let homeKey = ''; const dayKey = () => st.today() + sky();
export function go(where, arg) {
  // a day that is played again: everything but baking and closing time leads back out of it
  if (where === 'retry' && S.again) { where = 'again'; arg = null; }
  let spot = null; if (S.again && !['day', 'quit', 'again'].includes(where)) { const q = st.endAgain(); spot = [q.id, q.i]; front = null; save(); }
  if (where === 'again') { if (arg && !st.startAgain(arg[0], arg[1], st.noOf(...arg, dayOf(...arg)))) return; if (!S.again) return go('home'); save(); play = null; front = drift = null; tune(); ui.home(go, null); return ui.intro(go); }
  if (where === 'map' && spot) { drift = null; go('home', 'quiet'); return map(go, 'home', spot); }
  if (where === 'contest' || where === 'test') return enter(where, arg);
  if (where === 'weekly') { go('home', 'quiet'); return weekCard(go); }
  if (where === 'retry') { go('home', 'quiet'); return ui.intro(go); }
  if (where === 'leave') { const back = arg || play?.from; tune(); go('home', back && 'quiet'); if (back) ui.book(go, back); return; }
  if (where === 'home') {
    const o = st.occasion(); if (o?.id !== occ?.id) { occ = o; drift = null; ui.again(); }
    play = null; front = pals = null; tune(); homeKey = dayKey(); ui.home(go, arg === 'quiet' ? null : celebrate);
  }
  if (where === 'arrive') { pals = null; occ = st.occasion(); drift = null; arrive(); }
  if (where === 'intro') ui.intro(go);
  if (where === 'map') map(go, arg);
  if (where === 'day' || where === 'rush' || where === 'week') start(where);
  if (where === 'quit') { const sh = play.shift; sh.over = true; over(sh, true); }
  if (where === 'redraw') { occ = st.occasion(); front = drift = null; }
}

// fingers: one at a time, in game units
let finger = null; const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / view.k, (e.clientY - r.top) / view.k]; };
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); wake(); 
  // a second finger may tap an oven or an order without disturbing a pour or a swirl
  if (finger !== null && play?.busy) { const [x, y] = at(e); if (y < play.L.bench) play.down(x, y); return; }
  if (finger !== null && play) play.up(true); finger = e.pointerId; try { cv.setPointerCapture(finger); } catch { /* pointer already gone */ } play?.down(...at(e));
});
cv.addEventListener('pointermove', e => { if (e.pointerId !== finger || !play) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) play.move(...at(q)); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (e.pointerId === finger) { finger = null; play?.up(n === 'pointercancel'); } });
for (const n of ['pointerup', 'touchend', 'click']) document.addEventListener(n, wake); addEventListener('pageshow', () => wake()); addEventListener('focus', () => wake()); for (const n of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(n, e => { if (!e.target.closest?.('.snap')) e.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); hold(); rest(); } else { wake(); if (!play && homeKey !== dayKey() && !document.querySelector('#ui .page, #ui .veil')) go('home'); } });
addEventListener('pagehide', hold); addEventListener('resize', size); addEventListener('orientationchange', () => setTimeout(size, 200));

function takeGift() {
  const m = location.hash.match(/^#gift=([\w-]+)/); if (!m || m[1] === S.giftHash) return;
  try { const p = st.cleanPersonal(st.decode(m[1]).gift); if (p) { S.personal = p; S.giftHash = m[1]; save(); } } catch { ui.toast('That gift link is incomplete'); }
}
function celebrate() {
  const now = new Date(), y = now.getFullYear() + (occ?.id === 'ny' && now.getMonth() === 11 ? 1 : 0); if (occ && S.dates[occ.id] !== y) { const n = occ.own ? 250 + S.lvl * 20 : 80 + S.lvl * 8; S.dates[occ.id] = y; S.coins += n; save(); ui.occasionCard(occ, n, () => go('home')); }
}
function arrive() {
  occ = st.occasion(); go('home', 'quiet'); const known = S.seen.hello, news = known && S.ver !== VERSION ? since(S.ver) : []; S.ver = VERSION; if (!known) { S.seen.hello = 1; S.seen.foods = 2; save(); return ui.welcome(() => go('home')); }
  // somebody who played before sees what is new, once. Newcomers have nothing to compare it with
  save(); const on = () => (missed.length ? ui.levels(missed.splice(0), () => go('home')) : go('home')); news.length ? ui.whatsNew(news, on) : on();
}
Promise.race([Promise.all([document.fonts.load('20px "Lilita One"'), document.fonts.load('800 20px Nunito')]), new Promise(r => setTimeout(r, 1500))]).catch(() => {}).then(() => {
  size(); takeGift(); bank(); requestAnimationFrame(frame);
  // in Safari itself (not the installed app), suggest installing before she starts
  if (navigator.standalone === false && window.top === window.self) { go('home', 'quiet'); ui.install(arrive); } else arrive();
  navigator.storage?.persist?.().catch(() => {});
});
// A phone keeps the game in memory for days, so opening it is often just waking it up. Look for a new version then too, not only on a fresh start,
// and start again with it as soon as she is at the front door: never during a day, a contest or with something open
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const sw = navigator.serviceWorker; let had = !!sw.controller, fresh = false, last = Date.now();
  const swap = () => { if (fresh && !document.hidden && !play && document.querySelector('#ui .dock') && !document.querySelector('#ui .page, #ui .veil, #ui .coach')) { fresh = false; location.reload(); } };
  sw.addEventListener('controllerchange', () => { if (had) fresh = true; had = true; swap(); }); setInterval(swap, 1000);
  sw.register('sw.js').then(reg => {
    const look = () => { if (document.hidden || Date.now() - last < 20000) return; last = Date.now(); reg.update().catch(() => { last = 0; }); }; // no connection yet: try again at the next chance
    for (const n of ['pageshow', 'focus']) addEventListener(n, look); addEventListener('online', () => { last = 0; look(); }); document.addEventListener('visibilitychange', look); setInterval(look, 600000);
  }).catch(() => {});
}
// used by tests/play.test.js
window.CCB = { get play() { return play; }, view, go, get S() { return S; }, GUESTS };
