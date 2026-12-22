// All sound is made on the spot with Web Audio: a soft music box waltz over warm chords, and little kitchen noises.
import { S } from './store.js';
let ac, master, mus, sfxBus, echo, timer, beat = 0, next = 0, rush = false, noiseBuf;
const hz = n => 440 * 2 ** ((n - 69) / 12);

export function wake() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); master = ac.createDynamicsCompressor(); master.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = 0; mus.connect(master);
    sfxBus = ac.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(master);
    echo = ac.createDelay(1); echo.delayTime.value = 0.31; const fb = ac.createGain(), wet = ac.createGain(), lp = ac.createBiquadFilter();
    fb.gain.value = 0.32; wet.gain.value = 0.26; lp.type = 'lowpass'; lp.frequency.value = 2200; echo.connect(lp); lp.connect(fb); fb.connect(echo); lp.connect(wet); wet.connect(mus);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
  if (!timer && S.set.music) startMusic();
}
export function rest() { if (ac && ac.state === 'running') ac.suspend().catch(() => {}); }
export function setMusic(on) { S.set.music = on; if (on) { wake(); startMusic(); } else stopMusic(); }
export function setRush(v) { rush = v; }
function startMusic() { if (!ac || timer) return; next = ac.currentTime + 0.1; mus.gain.cancelScheduledValues(0); mus.gain.setTargetAtTime(0.42, ac.currentTime, 0.8); timer = setInterval(plan, 90); }
function stopMusic() { clearInterval(timer); timer = null; if (ac) mus.gain.setTargetAtTime(0, ac.currentTime, 0.15); }

function tone(bus, f, t, len, vol, type = 'sine', { attack = 0.008, slide, send } = {}) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g); g.connect(bus); if (send) g.connect(echo); o.start(t); o.stop(t + len + 0.03);
}
function noise(t, len, vol, freq, q = 1, type = 'bandpass', bus = sfxBus) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 0.5); s.stop(t + len + 0.02);
}
// Eight eighth-notes to a bar, 32 bars: A A' B A''. Melody numbers are midi notes, 0 is a rest.
const CH = { C: [48, 55, 64, 67], G: [43, 55, 59, 65], Am: [45, 57, 60, 64], F: [41, 53, 60, 65], Em: [40, 55, 59, 64], Dm: [50, 57, 62, 65], C7: [48, 58, 64, 67], Fm: [41, 56, 60, 65] };
const BARS = 'C Em F G C Am Dm G C Em F Fm C G C C7 F G Em Am F G C C7 F G Em Am Dm Fm G G'.split(' ');
const MEL = [
  [76, 0, 79, 0, 84, 0, 83, 79], [76, 0, 0, 74, 76, 0, 0, 0], [77, 0, 81, 0, 84, 0, 81, 77], [79, 0, 0, 0, 0, 0, 74, 76],
  [79, 0, 76, 0, 72, 0, 74, 76], [81, 0, 0, 79, 76, 0, 0, 0], [77, 0, 76, 74, 0, 0, 77, 0], [74, 0, 0, 0, 0, 0, 0, 0],
  [76, 0, 79, 0, 84, 0, 83, 79], [76, 0, 0, 74, 76, 0, 79, 0], [81, 0, 84, 0, 86, 0, 84, 81], [80, 0, 0, 0, 84, 0, 0, 0],
  [79, 0, 76, 0, 79, 0, 84, 0], [83, 0, 0, 81, 79, 0, 77, 74], [72, 0, 0, 0, 76, 0, 79, 0], [84, 0, 0, 0, 0, 0, 0, 0],
  [81, 0, 0, 84, 81, 0, 77, 0], [79, 0, 0, 83, 79, 0, 74, 0], [76, 0, 79, 0, 83, 0, 79, 0], [81, 0, 0, 0, 76, 0, 0, 0],
  [77, 0, 81, 0, 84, 0, 88, 0], [86, 0, 0, 83, 79, 0, 0, 0], [84, 0, 79, 0, 76, 0, 79, 0], [82, 0, 0, 0, 0, 0, 79, 0],
  [81, 0, 0, 84, 81, 0, 77, 0], [79, 0, 0, 83, 79, 0, 86, 0], [88, 0, 86, 0, 83, 0, 79, 0], [84, 0, 0, 81, 0, 0, 0, 0],
  [77, 0, 81, 0, 86, 0, 84, 0], [80, 0, 84, 0, 87, 0, 84, 0], [83, 0, 0, 0, 79, 0, 81, 0], [83, 0, 0, 86, 0, 0, 79, 0],
];
function plan() {
  if (!ac || ac.state !== 'running') return;
  if (next < ac.currentTime - 0.5) next = ac.currentTime + 0.05;
  while (next < ac.currentTime + 0.28) {
    const step = beat % 8, bar = Math.floor(beat / 8) % 32, loop = Math.floor(beat / 256), ch = CH[BARS[bar]], e = 60 / (rush ? 132 : 104) / 2, t = next + (step % 2 ? e * 0.12 : 0);
    const m = MEL[bar][step];
    if (m) { tone(mus, hz(m), t, 1.1, 0.2, 'sine', { send: true }); tone(mus, hz(m + 12), t, 0.4, 0.045, 'sine'); tone(mus, hz(m), t, 0.22, 0.05, 'triangle'); if (loop % 2 && step % 4 === 0) tone(mus, hz(m - 12), t, 0.8, 0.06, 'triangle'); }
    if (step === 0 || step === 5) tone(mus, hz(ch[0] - (ch[0] > 47 ? 12 : 0)), t, 0.55, 0.26, 'sine');
    if (step === 0) for (const n of ch.slice(1)) tone(mus, hz(n), t, e * 9, 0.045, 'triangle', { attack: 0.25 });
    if (step % 2 === 1 || step === 4) tone(mus, hz(ch[1 + (step * 3 + bar) % 3] + 12), t, 0.32, 0.055, 'triangle', { send: true });
    if (step === 2 || step === 6) noise(t, 0.07, 0.05, 1900, 0.8, 'bandpass', mus);
    if (rush || loop % 2) noise(t, 0.03, step % 2 ? 0.018 : 0.03, 7000, 0.7, 'highpass', mus);
    next += e; beat++;
  }
}
let up = 0;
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
    case 'swish': noise(t, 0.16, 0.2, 1700, 0.8); break;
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
    case 'star': T(84 + v * 3, 0, 0.5, 0.24); T(91 + v * 3, 0.05, 0.5, 0.12); break;
  }
}
