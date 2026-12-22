// Boots the game, runs the frame loop and moves between screens.
import * as st from './store.js';
import { S, save } from './store.js';
import * as ui from './ui.js';
import { Play } from './play.js';
import { GUESTS } from './people.js';
import { facade, halfDoor, Drift, sky } from './scene.js';
import { person, flushPeople } from './art-people.js';
import { rnd } from './draw.js';
import { wake, rest, setTune } from './audio.js';

const stage = document.getElementById('stage'), cv = document.getElementById('game'), c = cv.getContext('2d'), probe = document.getElementById('probe');
const view = { W: 390, H: 844, st: 0, sb: 0, scale: 2, k: 1 };
let play = null, front = null, drift = null, t = 0, last = 0, occ = st.occasion();
const look = () => occ?.look || st.season();

const sideways = matchMedia('(orientation: landscape) and (max-height: 500px) and (pointer: coarse)');
function size() {
  if (sideways.matches) pause();
  const vw = innerWidth, vh = innerHeight, w = Math.min(vw, vh * 0.66), cs = getComputedStyle(probe), dpr = Math.min(3, devicePixelRatio || 1);
  stage.style.width = w + 'px'; stage.style.height = vh + 'px'; view.k = w / 390; view.H = vh / view.k; view.st = parseFloat(cs.paddingTop) / view.k; view.sb = parseFloat(cs.paddingBottom) / view.k; view.scale = view.k * dpr;
  cv.width = Math.round(w * dpr); cv.height = Math.round(vh * dpr); flushPeople(); front = null; play?.layout();
}
function drawHome(dt) {
  front ||= facade(view.W, view.H, view.st, view.sb, view.scale, look(), S.personal?.her ? S.personal.her + "'s Bakery" : 'Bakery'); drift ||= new Drift(look(), 26);
  c.drawImage(front, 0, 0, front.w, front.h); const b = front.base; person(c, ui.me(), front.doorX, b + 2, 124, t % 9 < 1.6 ? 2 : 1, t, 1); halfDoor(c, front.doorX, b);
  // townsfolk strolling past
  const pals = st.guestsNow(); for (let i = 0; i < 3; i++) { const q = t * (15 + i * 4) + i * 190, lap = Math.floor(q / 560), x = q % 560 - 80, g = pals[Math.floor(rnd(lap * 7 + i * 13) * pals.length)]; person(c, g, i % 2 ? 390 - x : x, view.H - view.sb - 166 + i * 6 + Math.abs(Math.sin(t * 6 + i)) * -3, 78, 1, t, 1); }
  drift.draw(c, dt, view.H, t);
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; t += dt;
  c.setTransform(view.scale, 0, 0, view.scale, 0, 0); play ? play.frame(c, dt) : drawHome(dt);
}

// If the phone closes the app mid-shift, what was earned so far is paid out next time.
function hold() { if (play && !play.banked) { const { coins, by, served, perfect, bestCombo } = play.shift.stat; S.pending = { mode: play.shift.mode, coins, by, served, perfect, bestCombo }; } save(); }
function bank() { const q = S.pending; if (!q) return; S.pending = null; if (q.coins > 0) { S.coins += q.coins; st.addXp(q.by || { bake: q.xp }); S.total.served += q.served; S.total.perfect += q.perfect; S.total.coins += q.coins; S.total.combo = Math.max(S.total.combo, q.bestCombo); if (q.mode === 'rush') S.best = Math.max(S.best, q.served); ui.toast(`Your last ${q.coins} coins are safe in the till`); } save(); }

function over(shift, quit) {
  setTune('home'); if (play) play.banked = true; S.pending = null;
  const s = shift.stat, day = shift.mode === 'day', goal = shift.plan.goal, goalHit = day && !quit && s[goal.id] >= goal.n, q = s.items ? s.quality / s.items : 0, all = s.served + s.lost;
  const stars3 = !day || !s.served ? 0 : 1 + (s.served / all >= 0.8 && q >= 0.72 ? 1 : 0) + (s.served / all >= 0.95 && q >= 0.88 ? 1 : 0);
  S.coins += s.coins + (goalHit ? goal.pay : 0); const ups = st.addXp({ ...s.by, goal: goalHit ? 15 : 0, stars: stars3 * 8 });
  S.total.served += s.served; S.total.perfect += s.perfect; S.total.combo = Math.max(S.total.combo, s.bestCombo); S.total.coins += s.coins;
  const record = !day && s.served > S.best; if (record) S.best = s.served;
  let note = null; if (day && !quit) { S.day++; note = st.nextNote(); if (note) S.read.push(st.mark(note)); }
  save(); ui.summary({ stat: s, mode: shift.mode, stars3, goalHit, goal, ups, note, record }, go);
}
function start(mode) {
  ui.clear(); wake(); flushPeople();
  play = new Play(view, { mode, look: look(), tips: occ ? 2 : 1, onPause: pause, onOver: sh => over(sh) });
}
function pause() { if (!play || play.paused || play.shift.over) return; play.paused = true; play.up(); ui.pause(go, () => { wake(); play.paused = false; }); }
let homeKey = ''; const dayKey = () => st.today() + sky();
export function go(where) {
  if (where === 'home') {
    const o = st.occasion(), changed = o?.id !== occ?.id; if (changed) { occ = o; drift = null; }
    play = null; front = null; homeKey = dayKey(); ui.home(go); if (changed && S.seen.hello) celebrate();
  }
  if (where === 'arrive') { occ = st.occasion(); drift = null; arrive(); }
  if (where === 'intro') ui.intro(go);
  if (where === 'day' || where === 'rush') start(where);
  if (where === 'quit') { play.shift.over = true; over(play.shift, true); }
  if (where === 'redraw') { occ = st.occasion(); front = drift = null; }
}

// fingers: one at a time, in game units
let finger = null; const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / view.k, (e.clientY - r.top) / view.k]; };
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); wake(); const cur = play?.shift.bench?.cur;
  // a second finger may tap an oven or an order without disturbing a pour or a swirl
  if (finger !== null && cur?.hold && !cur.done && ['pour', 'dunk', 'swirl', 'stir', 'spread', 'knead', 'roll', 'drizzle'].includes(cur.kind)) { const [x, y] = at(e); if (y < play.L.bench) play.down(x, y); return; }
  if (finger !== null && play) play.up(); finger = e.pointerId; try { cv.setPointerCapture(finger); } catch { /* pointer already gone */ } play?.down(...at(e));
});
cv.addEventListener('pointermove', e => { if (e.pointerId !== finger || !play) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) play.move(...at(q)); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (e.pointerId === finger) { finger = null; play?.up(); } });
for (const n of ['pointerup', 'touchend', 'click']) document.addEventListener(n, wake); addEventListener('pageshow', () => wake()); addEventListener('focus', () => wake()); for (const n of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(n, e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); hold(); rest(); } else { wake(); if (!play && homeKey !== dayKey() && !document.querySelector('#ui .page, #ui .veil')) go('home'); } });
addEventListener('pagehide', hold); addEventListener('resize', size); addEventListener('orientationchange', () => setTimeout(size, 200));

function takeGift() {
  const m = location.hash.match(/^#gift=([\w-]+)/); if (!m || m[1] === S.giftHash) return;
  try { const p = st.cleanPersonal(st.decode(m[1]).gift); if (p) { S.personal = p; S.giftHash = m[1]; save(); } } catch { ui.toast('That gift link is incomplete'); }
}
function celebrate() {
  const y = new Date().getFullYear(); if (occ && S.dates[occ.id] !== y) { const n = occ.own ? 250 + S.lvl * 20 : 80 + S.lvl * 8; S.dates[occ.id] = y; S.coins += n; save(); ui.occasionCard(occ, n, () => go('home')); }
}
function arrive() {
  occ = st.occasion(); go('home'); if (!S.seen.hello) { S.seen.hello = 1; save(); ui.welcome(celebrate); } else celebrate();
}
Promise.race([Promise.all([document.fonts.load('20px "Lilita One"'), document.fonts.load('800 20px Nunito')]), new Promise(r => setTimeout(r, 1500))]).catch(() => {}).then(() => {
  size(); takeGift(); bank(); requestAnimationFrame(frame);
  // in Safari itself (not the installed app), suggest installing before she starts
  if (navigator.standalone === false && window.top === window.self) { go('home'); ui.install(arrive); } else arrive();
  navigator.storage?.persist?.().catch(() => {});
});
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
// used by tests/play.test.js
window.CCB = { get play() { return play; }, view, go, get S() { return S; }, GUESTS };
