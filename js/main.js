// Boots the game, runs the frame loop and moves between screens.
import * as st from './store.js';
import { S, save } from './store.js';
import * as ui from './ui.js';
import { Play } from './play.js';
import { GUESTS } from './people.js';
import { facade, halfDoor, Drift } from './scene.js';
import { person, flushPeople } from './art-people.js';
import { rnd } from './draw.js';
import { wake, rest } from './audio.js';

const stage = document.getElementById('stage'), cv = document.getElementById('game'), c = cv.getContext('2d'), probe = document.getElementById('probe');
const view = { W: 390, H: 844, st: 0, sb: 0, scale: 2, k: 1 };
let play = null, front = null, drift = null, t = 0, last = 0, occ = st.occasion();
const look = () => occ?.look || st.season();

function size() {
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

function over(shift, quit) {
  const s = shift.stat, day = shift.mode === 'day', goal = shift.plan.goal, goalHit = day && !quit && s[goal.id] >= goal.n, q = s.items ? s.quality / s.items : 0, all = s.served + s.lost;
  const stars3 = !day || !s.served ? 0 : 1 + (s.served / all >= 0.8 && q >= 0.72 ? 1 : 0) + (s.served / all >= 0.95 && q >= 0.88 ? 1 : 0);
  S.coins += s.coins + (goalHit ? goal.pay : 0); const ups = st.addXp(s.xp + (goalHit ? 15 : 0) + stars3 * 8);
  S.total.served += s.served; S.total.perfect += s.perfect; S.total.combo = Math.max(S.total.combo, s.bestCombo); S.total.coins += s.coins;
  const record = !day && s.served > S.best; if (record) S.best = s.served;
  let note = null; if (day && !quit) { S.day++; const N = S.personal?.notes || []; if (S.notes < N.length) note = N[S.notes++]; }
  save(); ui.summary({ stat: s, mode: shift.mode, stars3, goalHit, goal, ups, note, record }, go);
}
function start(mode) {
  ui.clear(); wake(); flushPeople();
  play = new Play(view, { mode, look: look(), tips: occ ? 2 : 1, onPause: pause, onOver: sh => over(sh) });
}
function pause() { if (!play || play.paused || play.shift.over) return; play.paused = true; play.up(); ui.pause(go, () => { wake(); play.paused = false; }); }
export function go(where) {
  if (where === 'home') { play = null; front = null; ui.home(go); }
  if (where === 'intro') ui.intro(go);
  if (where === 'day' || where === 'rush') start(where);
  if (where === 'quit') { play.shift.over = true; over(play.shift, true); }
  if (where === 'redraw') { occ = st.occasion(); front = drift = null; }
}

// fingers: one at a time, in game units
let finger = null; const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / view.k, (e.clientY - r.top) / view.k]; };
cv.addEventListener('pointerdown', e => { e.preventDefault(); wake(); if (finger !== null && play) play.up(); finger = e.pointerId; try { cv.setPointerCapture(finger); } catch { /* pointer already gone */ } play?.down(...at(e)); });
cv.addEventListener('pointermove', e => { if (e.pointerId !== finger || !play) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) play.move(...at(q)); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (e.pointerId === finger) { finger = null; play?.up(); } });
document.addEventListener('pointerup', wake); for (const n of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(n, e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); save(); rest(); } else { wake(); const o = st.occasion(); if (o?.id !== occ?.id && !play) { go('redraw'); arrive(); } } });
addEventListener('pagehide', save); addEventListener('resize', size); addEventListener('orientationchange', () => setTimeout(size, 200));

function takeGift() {
  const m = location.hash.match(/^#gift=([\w-]+)/); if (!m || m[1] === S.giftHash) return;
  try { const p = st.cleanPersonal(st.decode(m[1]).gift); if (p) { S.personal = p; S.giftHash = m[1]; save(); } } catch { ui.toast('That gift link is incomplete'); }
}
function arrive() {
  go('home'); const y = new Date().getFullYear(), fine = () => { if (occ && S.dates[occ.id] !== y) { const n = occ.own ? 250 + S.lvl * 20 : 80 + S.lvl * 8; S.dates[occ.id] = y; S.coins += n; save(); ui.occasionCard(occ, n, () => go('home')); } };
  if (!S.seen.hello) { S.seen.hello = 1; save(); ui.welcome(fine); } else fine();
}
Promise.race([Promise.all([document.fonts.load('20px "Lilita One"'), document.fonts.load('800 20px Nunito')]), new Promise(r => setTimeout(r, 1500))]).catch(() => {}).then(() => {
  size(); takeGift(); arrive(); requestAnimationFrame(frame); navigator.storage?.persist?.().catch(() => {});
});
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
// used by tests/play.test.js
window.CCB = { get play() { return play; }, view, go, get S() { return S; }, GUESTS };
