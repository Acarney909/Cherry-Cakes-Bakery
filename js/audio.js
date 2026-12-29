// Plays the sound. Music is composed once by synth.js in the background, then loops as a finished recording, so there is nothing to run dry.
// iPhones cut a web page's sound for calls, alarms, Siri and the lock screen, and do not always give it back. watch() and wake() bring it back.
import { S } from './store.js';
import { track, grunt, critter, RATE } from './synth.js';
let ac, master, mus, sfxBus, noiseBuf, want = 'home', on = null, seenAt = -1, stuck = 0, deaf = 0, worker;
const hz = n => 440 * 2 ** ((n - 69) / 12), songs = {}, heard = new Map(), LOUD = 0.42;

function build() {
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  const old = ac; if (old) { old.onstatechange = null; old.close?.().catch(() => {}); }
  ac = new A(); on = null; seenAt = -1; stuck = deaf = 0; master = ac.createDynamicsCompressor(); master.connect(ac.destination);
  mus = ac.createGain(); mus.gain.value = 1; mus.connect(master); sfxBus = ac.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(master);
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  ac.onstatechange = () => { if (ac.state === 'running') play(); };
}
// called on every touch, because phones only let sound start from a touch
export function wake() {
  if (!ac || ac.state === 'closed' || deaf >= 2) build();
  if (!ac) return;
  if (ac.state !== 'running') { const me = ac; ac.resume().catch(() => {}); setTimeout(() => { if (me === ac && ac.state !== 'running' && !document.hidden) deaf++; }, 700); } else deaf = 0;
  play();
}
export function rest() { if (ac && ac.state === 'running') ac.suspend().catch(() => {}); }
export function setMusic(v) { S.set.music = v; if (v) wake(); else play(); }
// which tune: 'home' for the shopfront and menus, 'shift' in the kitchen, 'rush' for the same tune but quicker, 'contest' under the marquee
// the music box: every song there is, and where it belongs. The mix takes turns by day: the town's own song one day, a cozy one the next
export const SONGS = { home: 'Shop Window', candle: 'Candlelight', sunday: 'Sunday Slippers', shift: 'Flour Power', honey: 'Honey Butter', rain: 'Rain on the Window', bossa: 'Buttercream Bossa' };
const MENU = ['home', 'candle', 'sunday'], WORK = ['shift', 'honey', 'bossa', 'rain'], turn = (L, n) => L[((n % L.length) + L.length) % L.length], day = () => Math.max(1, S.day | 0) - 1, mine = () => (Object.hasOwn(SONGS, S.set.song || '') ? S.set.song : '');
export const kitchen = () => mine() || (S.town === 'home' ? turn(WORK, day()) : day() % 2 ? turn(WORK, 1 + (day() >> 1)) : S.town);
export const menuTune = () => mine() || (S.town === 'home' ? turn(MENU, day()) : S.town);
export const hurried = n => (n === 'shift' ? 'rush' : n + '!');
// a few songs at a time, so the phone does not have to hold all of them
const place = n => n.replace('!', '');
// what is wanted now, then what will be wanted next: the kitchen song, and its quick version
const soon = () => [want, ...(want === 'contest' ? [] : [kitchen(), hurried(kitchen())])], keep = () => [...soon(), place(want), menuTune(), want === 'rush' && 'shift', on?.name];
export function setTune(name) { want = name; if (name) { const K = keep(); for (const k in songs) if (!K.includes(k)) delete songs[k]; } play(); }

// Once a second or so: if the sound was taken away, take it back. A clock that stands still means the player itself has died, so make a new one.
function watch() {
  if (!ac || document.hidden) { seenAt = -1; stuck = 0; return; }
  if (job && worker && !worker.dead && ++job.waited > 20) { worker.dead = true; worker.terminate(); job.here(); }
  if (ac.state !== 'running') { ac.resume().catch(() => {}); seenAt = -1; return; }
  if (ac.currentTime === seenAt) { if (++stuck >= 2) { build(); ac?.resume().catch(() => {}); } } else { stuck = 0; seenAt = ac.currentTime; }
  play();
}
setInterval(watch, 1200);

// One song at a time is composed in the background, always the one that is needed first, so a song she has already skipped never holds up the next.
// Only a phone whose background worker is dead or never answers has to do it in the foreground
let job = null;
function compose() {
  if (job || !want || !S.set.music) return; const name = soon().find(k => !songs[k]); if (!name) return;
  const me = (job = { name, waited: 0, got: data => { if (job !== me) return; job = null; if (keep().includes(name)) songs[name] = data; play(); }, here: () => { if (job === me) me.got(track(name)); } });
  try {
    if (!worker) { worker = new Worker(new URL('./synth.js', import.meta.url), { type: 'module' }); worker.onmessage = e => { if (job?.name === e.data.name) job.got(e.data.data); }; worker.onerror = () => { worker.dead = true; job?.here(); }; }
    if (worker.dead) setTimeout(me.here, 50); else worker.postMessage(name);
  } catch { setTimeout(me.here, 50); }
}
function play() {
  if (!ac) return; const t = ac.currentTime, name = S.set.music ? want : null;
  compose();
  if (on && on.name !== name && (!name || songs[name])) { const o = on; on = null; o.src.onended = null; o.g.gain.cancelScheduledValues(t); o.g.gain.setTargetAtTime(0, t, name ? 0.35 : 0.12); o.src.stop(t + 2.5); }
  if (!name || on || !songs[name] || ac.state !== 'running') return;
  const buf = (songs[name].buf ||= (() => { const b = ac.createBuffer(1, songs[name].length, RATE); b.getChannelData(0).set(songs[name]); songs[name] = { buf: b }; return b; })());
  const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = buf; src.loop = true; g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(LOUD, t, 0.45); src.connect(g); g.connect(mus);
  const me = (on = { name, src, g }); src.onended = () => { if (on === me) { on = null; play(); } }; src.start(t);
}
export const musicState = () => ({ state: ac?.state, playing: on?.name || null, ctx: ac });

// ---- impatient customers. Each person keeps their own pitch, and never makes the same noise twice in a row.
const lastSaid = {};
export function grumble(who, cross = 0) {
  const h = [...who.id + who.name].reduce((n, q) => (n * 31 + q.charCodeAt(0)) >>> 0, 7), tune = 0.91 + (h % 19) / 100;
  let v = Math.floor(Math.random() * 8); const used = (lastSaid[who.id] ||= []); while (used.includes(v)) v = (v + 1) % 8; used.push(v); if (used.length > 4) used.shift();
  if (ac && S.set.sfx && ac.state === 'running') {
    const key = [who.animal || who.voice || 'n', who.kid ? 1 : 0, v, tune, cross].join(); let b = heard.get(key);
    if (!b) { const d = who.animal ? critter(who.animal, v, tune) : grunt(who.voice, v, { kid: who.kid, tune, cross }); b = ac.createBuffer(1, d.length, RATE); b.getChannelData(0).set(d); heard.set(key, b); if (heard.size > 60) heard.delete(heard.keys().next().value); }
    const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime; s.buffer = b; g.gain.value = 0.62 + cross * 0.2; s.connect(g); g.connect(sfxBus);
    // the music dips a touch so the grunt is easy to notice
    mus.gain.cancelScheduledValues(t); mus.gain.setTargetAtTime(0.55, t, 0.04); mus.gain.setTargetAtTime(1, t + b.duration, 0.25); s.start(t);
  }
  return v;
}

function tone(bus, f, t, len, vol, type = 'sine', { attack = 0.008, slide } = {}) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + len + 0.03);
}
function noise(t, len, vol, freq, q = 1, type = 'bandpass') {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t, Math.random() * 0.5); s.stop(t + len + 0.02);
}
let up = 0; const rndUp = i => (i * 5) % 9;
export function sfx(name, v = 0) {
  if (!ac || !S.set.sfx || ac.state !== 'running') return;
  const t = ac.currentTime, T = (n, d, len, vol, ty, o) => tone(sfxBus, hz(n), t + d, len, vol, ty, o);
  switch (name) {
    case 'tap': T(76, 0, 0.08, 0.16, 'sine', { slide: hz(83) }); break;
    case 'pick': T(72, 0, 0.1, 0.22, 'triangle', { slide: hz(84) }); noise(t, 0.05, 0.12, 3000); break;
    case 'wrong': T(58, 0, 0.16, 0.2, 'triangle', { slide: hz(52) }); break;
    case 'plop': T(64 + (up++ % 5) * 2, 0, 0.12, 0.3, 'sine', { slide: hz(76 + (up % 5) * 2) }); break;
    case 'pour': noise(t, 0.12, 0.1, 700 + v * 1400, 3); break;
    case 'rub': noise(t, 0.09, 0.07, 1200 + v * 900, 1.2); break;
    case 'slice': noise(t, 0.13, 0.22, 2300, 0.9); noise(t + 0.1, 0.05, 0.2, 480, 1.1); T(55, 0.1, 0.1, 0.22, 'sine', { slide: hz(43) }); break;
    case 'blub': T(57 + (up++ % 4) * 2, 0, 0.13, 0.3, 'sine', { slide: hz(45) }); T(69, 0.09, 0.07, 0.12, 'sine', { slide: hz(81) }); break;
    case 'flip': noise(t, 0.22, 0.24, 1500, 0.8); T(62, 0, 0.34, 0.2, 'sine', { slide: hz(86) }); break;
    case 'crimp': noise(t, 0.05, 0.2, 2400, 1.2); T(74 + (v % 5) * 2, 0, 0.06, 0.12, 'triangle'); break;
    case 'lever': T(50, 0, 0.09, 0.3, 'triangle', { slide: hz(42) }); noise(t + 0.03, 0.05, 0.3, 1600, 1); noise(t + 0.1, 0.9, 0.05, 3800, 0.6); break;
    case 'popup': noise(t, 0.05, 0.34, 1300, 1); T(60, 0, 0.3, 0.28, 'triangle', { slide: hz(84) }); T(91, 0.06, 0.4, 0.14, 'sine'); break;
    case 'slap': noise(t, 0.1, 0.34, 900, 0.7); T(52, 0, 0.14, 0.34, 'sine', { slide: hz(40) }); noise(t + 0.06, 0.6, 0.09, 5200, 0.6, 'highpass'); break;
    case 'bubbles': for (let i = 0; i < 6; i++) T(62 + rndUp(i), i * 0.07, 0.08, 0.16, 'sine', { slide: hz(74 + rndUp(i)) }); break;
    case 'swish': noise(t, 0.16, 0.2, 1700, 0.8); break;
    case 'gull': T(86, 0, 0.16, 0.12, 'triangle', { slide: hz(79) }); T(84, 0.2, 0.2, 0.1, 'triangle', { slide: hz(76) }); break;
    case 'drum': case 'drum4': T(name === 'drum' ? 45 : 40, 0, 0.2, name === 'drum' ? 0.4 : 0.55, 'sine', { slide: hz(33) }); noise(t, 0.04, 0.1, 700); break;
    case 'thud': T(48, 0, 0.16, 0.45, 'sine', { slide: hz(38) }); noise(t, 0.05, 0.12, 500); break;
    // perfects climb a pentatonic scale with the combo
    case 'perfect': { const n = 72 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][Math.min(9, v)]; T(n, 0, 0.35, 0.24, 'sine'); T(n + 7, 0.07, 0.45, 0.2, 'sine'); T(n + 12, 0.14, 0.5, 0.12, 'sine'); break; }
    case 'good': T(72, 0, 0.2, 0.18, 'sine'); T(76, 0.07, 0.25, 0.14, 'sine'); break;
    case 'oops': T(60, 0, 0.18, 0.18, 'triangle'); T(56, 0.12, 0.25, 0.16, 'triangle'); break;
    case 'oven': noise(t, 0.2, 0.18, 350, 1); T(50, 0.02, 0.12, 0.3); break;
    case 'ding': T(88, 0, 0.9, 0.26); T(95, 0, 0.7, 0.1); T(88, 0.16, 0.8, 0.16); break;
    case 'sizzle': noise(t, 0.6, 0.08, 5200, 0.6, 'highpass'); break;
    case 'bell': T(84, 0, 0.6, 0.12); T(91, 0.09, 0.7, 0.1); break;
    case 'coin': for (let i = 0; i < 4; i++) T(83 + i * 3 + (i > 1 ? 1 : 0), i * 0.055, 0.3, 0.15, 'sine'); T(100, 0.24, 0.5, 0.07); break;
    case 'serve': T(76, 0, 0.2, 0.2); T(81, 0.08, 0.3, 0.2); break;
    case 'sad': T(64, 0, 0.25, 0.18, 'triangle'); T(60, 0.2, 0.4, 0.18, 'triangle', { slide: hz(57) }); break;
    case 'buy': T(79, 0, 0.15, 0.2); T(84, 0.09, 0.15, 0.2); T(88, 0.18, 0.5, 0.2); break;
    case 'level': [72, 76, 79, 84, 88, 91].forEach((n, i) => { T(n, i * 0.09, 0.6, 0.2); T(n - 12, i * 0.09, 0.4, 0.08, 'triangle'); }); break;
    case 'ring': for (const d of [0, 0.09, 0.18, 0.42, 0.51, 0.6]) T(d % 0.18 < 0.05 ? 86 : 89, d, 0.12, 0.16, 'triangle'); break;
    case 'alarm': for (let i = 0; i < 4; i++) T(i % 2 ? 74 : 81, i * 0.16, 0.17, 0.26, 'triangle'); break;
    case 'warn': T(81, 0, 0.12, 0.2, 'triangle'); T(81, 0.16, 0.14, 0.2, 'triangle'); break;
    case 'spray': noise(t, 0.28, 0.3, 2600, 0.5); break;
    case 'splat': noise(t, 0.16, 0.34, 420, 0.8); T(50, 0, 0.18, 0.3, 'sine', { slide: hz(36) }); break;
    case 'refuse': T(57, 0, 0.2, 0.22, 'triangle'); T(56, 0.18, 0.2, 0.22, 'triangle'); T(51, 0.36, 0.45, 0.24, 'triangle', { slide: hz(47) }); break;
    case 'off': T(62, 0, 0.7, 0.26, 'triangle', { slide: hz(36) }); break;
    case 'pip': T(84, 0, 0.09, 0.16, 'sine', { slide: hz(91) }); T(88, 0.1, 0.14, 0.16, 'sine', { slide: hz(96) }); break;
    case 'cheer': for (let i = 0; i < 26; i++) noise(t + Math.random() * 1.5, 0.05, 0.14, 1300 + Math.random() * 1600, 1.4); [72, 76, 79, 84].forEach((n, i) => T(n, i * 0.1, 0.7, 0.18)); break;
    case 'squawk': for (const [d, n] of [[0, 86], [0.17, 88], [0.33, 85]]) { T(n, d, 0.13, 0.13, 'sawtooth', { slide: hz(n - 9) }); T(n + 7, d, 0.1, 0.05, 'triangle', { slide: hz(n - 3) }); } break;
    case 'chip': noise(t, 0.05, 0.3, 4200, 1.5); T(96, 0, 0.09, 0.16, 'sine', { slide: hz(88) }); break;
    case 'gong': for (const [n, v, d] of [[45, 0.34, 1.9], [52.3, 0.16, 1.5], [57.6, 0.12, 1.2], [64.2, 0.07, 0.8], [69.7, 0.05, 0.5]]) T(n, 0, d, v); noise(t, 0.09, 0.12, 1800, 0.6); break;
    case 'ufo': for (let i = 0; i < 5; i++) T(79 + (i % 2) * 5, i * 0.075, 0.09, 0.13, 'sine', { slide: hz(i % 2 ? 79 : 85) }); break;
    case 'smash': noise(t, 0.16, 0.3, 900, 0.7); T(57, 0, 0.12, 0.2, 'triangle', { slide: hz(43) }); for (let i = 0; i < 4; i++) noise(t + 0.05 + i * 0.035, 0.03, 0.12, 2600 + i * 500, 1.6); break;
    case 'boom': T(41, 0, 0.4, 0.5, 'sine', { slide: hz(28) }); noise(t, 0.3, 0.32, 320, 0.7); break;
    case 'peel': noise(t, 0.16, 0.2, 2400, 0.7); T(79, 0.08, 0.12, 0.2, 'sine', { slide: hz(91) }); break;
    // the pets. Each one is as long as what the pet does (pet.js)
    case 'bark': for (const d of [0.05, 0.45, 1.05]) { T(62, d, 0.13, 0.26, 'sawtooth', { slide: hz(50) }); T(69, d, 0.09, 0.16, 'triangle', { slide: hz(55) }); noise(t + d, 0.07, 0.2, 900, 0.8); } break;
    case 'boing': for (const d of [0, 0.6, 1.2]) T(64, d, 0.26, 0.24, 'sine', { slide: hz(81) }); break;
    case 'tuck': T(72, 0, 0.16, 0.24, 'sine', { slide: hz(50) }); noise(t + 0.12, 0.06, 0.2, 500); T(60, 1.45, 0.14, 0.26, 'sine', { slide: hz(84) }); break;
    case 'chitter': for (const [d, n] of [[0, 92], [0.08, 95], [0.16, 92], [0.95, 94], [1.03, 97], [1.11, 94]]) T(n, d, 0.05, 0.13, 'triangle', { slide: hz(n - 5) }); break;
    case 'caw': for (const [d, n] of [[0.1, 80], [0.45, 82], [0.8, 79]]) { T(n, d, 0.24, 0.13, 'sawtooth', { slide: hz(n - 8) }); noise(t + d, 0.16, 0.12, 1500, 1.2); } break;
    case 'splash': for (const [d, n] of [[0.12, 67], [0.52, 72], [0.9, 76], [1.24, 79], [1.56, 84], [1.88, 79], [2.24, 84], [2.66, 88]]) { T(n, d, 0.17, 0.13, 'sine', { slide: hz(n + 5) }); T(n + 12, d + 0.07, 0.06, 0.05, 'sine', { slide: hz(n + 19) }); } for (const d of [0.1, 1.05, 1.95]) noise(t + d, 0.5, 0.03, 900, 0.6); break; // a tune out of bubbles, one lap after the other
    case 'curl': T(76, 0, 0.45, 0.2, 'sine', { slide: hz(58) }); T(58, 1.95, 0.5, 0.2, 'sine', { slide: hz(76) }); break;
    case 'swat': noise(t, 0.12, 0.36, 520, 0.8); T(52, 0, 0.15, 0.3, 'sine', { slide: hz(36) }); [84, 88, 91].forEach((n, i) => T(n, 0.8 + i * 0.12, 0.5, 0.06, 'sine')); for (let i = 0; i < 12; i++) T(57 + (i % 2) * 1.5 + i * 0.2, 2 + i * 0.09, 0.11, 0.06, 'sawtooth', { slide: hz(58 - (i % 2)) }); break;
    case 'clack': T(70, 0, 0.14, 0.2, 'sine', { slide: hz(50) }); T(62, 1.95, 0.14, 0.22, 'sine', { slide: hz(82) }); for (const d of [2.44, 2.76, 3.14, 3.24]) { noise(t + d, 0.03, 0.3, 3400, 1.6); T(93, d, 0.04, 0.12, 'triangle', { slide: hz(86) }); } break;
    // a tiny music box dance: one, two, one two three, round we go, ta-da
    case 'jig': for (const [d, n] of [[0.04, 79], [0.22, 84], [0.4, 76], [0.58, 83], [0.76, 79], [0.86, 81], [0.95, 83], [1.04, 86]]) { T(n, d, 0.16, 0.17, 'sine'); T(n + 12, d, 0.07, 0.05, 'triangle'); } for (const d of [0.04, 0.4, 0.76, 0.94]) T(55, d, 0.09, 0.2, 'sine', { slide: hz(48) }); T(72, 1.3, 0.44, 0.13, 'sine', { slide: hz(91) }); T(62, 1.81, 0.1, 0.22, 'sine', { slide: hz(52) }); T(70, 1.92, 0.08, 0.14, 'sine', { slide: hz(80) }); [79, 84, 88].forEach((n, i) => T(n, 2.05 + i * 0.045, 0.45, 0.13, 'sine')); T(96, 2.2, 0.35, 0.05, 'sine'); break;
    // rib (up), bit (up and held), the spring, the splat, and a small one because it went so well
    case 'ribbit': for (const [d, n, up, len] of [[0.02, 54, 59, 0.17], [0.31, 57, 66, 0.26], [2.06, 61, 67, 0.13]]) { const k = Math.round(len / 0.022); for (let i = 0; i < k; i++) { const q = i / k; T(n + (up - n) * q, d + i * 0.022, 0.026, 0.2 * (0.6 + 0.4 * Math.sin(q * Math.PI)), 'triangle'); T(n + 19 + (up - n) * q, d + i * 0.022, 0.02, 0.05, 'sawtooth'); } } T(57, 1.1, 0.3, 0.2, 'sine', { slide: hz(79) }); T(60, 1.78, 0.13, 0.24, 'sine', { slide: hz(43) }); noise(t + 1.78, 0.09, 0.12, 700, 0.9); break;
    // whoosh goes the tail, a giggle behind it, two little steps up while he peeks, whoosh, and BOO
    case 'peekaboo': noise(t + 0.24, 0.22, 0.13, 1500, 0.6); for (const [d, n] of [[0.68, 82], [0.77, 85], [0.86, 82]]) T(n, d, 0.06, 0.09, 'triangle', { slide: hz(n - 3) }); T(76, 1.1, 0.1, 0.13, 'sine', { slide: hz(79) }); T(79, 1.3, 0.12, 0.13, 'sine', { slide: hz(83) }); noise(t + 1.98, 0.2, 0.16, 1900, 0.6); T(64, 2.06, 0.3, 0.22, 'triangle', { slide: hz(76) }); T(83, 2.08, 0.22, 0.1, 'sine', { slide: hz(88) }); [88, 91, 95].forEach((n, i) => T(n, 2.24 + i * 0.05, 0.3, 0.07, 'sine')); for (const [d, n] of [[2.6, 84], [2.69, 87], [2.78, 84]]) T(n, d, 0.06, 0.08, 'triangle', { slide: hz(n - 3) }); break;
    // glug, up and over, splash, a deep breath, and a ring that sings
    case 'bloop': T(67, 0.22, 0.2, 0.18, 'sine', { slide: hz(48) }); for (const [d, n] of [[0.46, 74], [0.55, 79], [0.63, 76]]) T(n, d, 0.05, 0.1, 'sine', { slide: hz(n + 9) }); T(62, 0.76, 0.42, 0.16, 'sine', { slide: hz(86) }); T(86, 1.18, 0.4, 0.12, 'sine', { slide: hz(64) }); noise(t + 0.78, 0.13, 0.07, 2400, 0.8); noise(t + 1.6, 0.3, 0.13, 1500, 0.7); T(70, 1.6, 0.18, 0.18, 'sine', { slide: hz(48) }); T(58, 2.68, 0.2, 0.24, 'sine', { slide: hz(82) }); T(84, 2.84, 0.7, 0.07, 'sine', { slide: hz(91) }); T(96, 3.67, 0.06, 0.11, 'sine', { slide: hz(103) }); break;
    // the deepest breath, and then: a squeak. A startled one, two small stomps, a big one, and ta-da all the same
    case 'roar': noise(t + 0.06, 0.4, 0.07, 900, 0.7); for (let i = 0; i < 9; i++) T(57 + i * 0.5 + (i % 2) * 1.6, 0.55 + i * 0.03, 0.045, 0.12, 'sawtooth', { slide: hz(56 + i) }); T(76, 0.8, 0.3, 0.2, 'triangle', { slide: hz(96) }); T(98, 1.02, 0.1, 0.09, 'sine', { slide: hz(93) }); T(84, 1.26, 0.09, 0.13, 'sine', { slide: hz(93) }); for (const [d, v] of [[2.19, 0.26], [2.53, 0.26], [3, 0.38]]) { T(45, d, 0.17, v, 'sine', { slide: hz(33) }); noise(t + d, 0.07, v * 0.4, 380, 0.8); T(91, d + 0.05, 0.05, v * 0.16, 'triangle'); } [72, 76, 79, 84].forEach((n, i) => T(n, 3.3 + i * 0.07, 0.4, 0.13, 'triangle')); break;
    case 'squeak': T(98, 0, 0.07, 0.14, 'sine', { slide: hz(104) }); T(100, 0.1, 0.09, 0.14, 'sine', { slide: hz(106) }); break;
    case 'chirp': for (const [d, n] of [[0, 91], [0.09, 95], [0.2, 93]]) T(n, d, 0.1, 0.13, 'triangle', { slide: hz(n + 6) }); break;
    case 'purr': for (let i = 0; i < 34; i++) noise(t + i * 0.058, 0.05, 0.3 * (1 - i / 48), 190 + (i % 3) * 30 + (i % 17 > 8 ? 45 : 0), 2.4); T(67, 0.05, 0.4, 0.08, 'sine', { slide: hz(74) }); break;
    case 'star': T(84 + v * 3, 0, 0.5, 0.24); T(91 + v * 3, 0.05, 0.5, 0.12); break;
  }
}
