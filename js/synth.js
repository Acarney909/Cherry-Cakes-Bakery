// Composes sound as plain numbers. Runs in a background worker so the game never stutters, and in node for tests.
// Two soundtracks: a music box tune for the shopfront and a bouncy cafe tune for the kitchen (with a quicker rush hour version).
// Each is a perfect loop: anything still ringing at the end is folded back into the start.
import { NEW, creatureOf } from './shops.js';
export const RATE = 32000;
const TAU = Math.PI * 2, hz = n => 440 * 2 ** ((n - 69) / 12);
const CH = {
  C: [48, 55, 64, 67], G: [43, 55, 59, 65], Am: [45, 57, 60, 64], F: [41, 53, 60, 65], Em: [40, 55, 59, 64], Dm: [50, 57, 62, 65], C7: [48, 58, 64, 67], Fm: [41, 56, 60, 65],
  FM: [41, 57, 60, 64], D7m: [38, 57, 60, 65], Gm: [43, 58, 62, 65], C9: [36, 58, 62, 64], Bb: [46, 57, 62, 65], A7m: [45, 55, 60, 64], CM: [48, 55, 59, 64], Dm7: [50, 57, 60, 65], G13: [43, 53, 59, 64], Em7: [40, 55, 59, 62], FM7: [41, 57, 60, 64], E7: [40, 56, 59, 62], A7: [45, 55, 61, 64], D7: [38, 54, 60, 66], F6: [41, 57, 60, 62],
};
const HOME = {
  bpm: 104, bars: 'C Em F G C Am Dm G C Em F Fm C G C C7 F G Em Am F G C C7 F G Em Am Dm Fm G G'.split(' '),
  mel: [[76, 0, 79, 0, 84, 0, 83, 79], [76, 0, 0, 74, 76, 0, 0, 0], [77, 0, 81, 0, 84, 0, 81, 77], [79, 0, 0, 0, 0, 0, 74, 76], [79, 0, 76, 0, 72, 0, 74, 76], [81, 0, 0, 79, 76, 0, 0, 0], [77, 0, 76, 74, 0, 0, 77, 0], [74, 0, 0, 0, 0, 0, 0, 0],
    [76, 0, 79, 0, 84, 0, 83, 79], [76, 0, 0, 74, 76, 0, 79, 0], [81, 0, 84, 0, 86, 0, 84, 81], [80, 0, 0, 0, 84, 0, 0, 0], [79, 0, 76, 0, 79, 0, 84, 0], [83, 0, 0, 81, 79, 0, 77, 74], [72, 0, 0, 0, 76, 0, 79, 0], [84, 0, 0, 0, 0, 0, 0, 0],
    [81, 0, 0, 84, 81, 0, 77, 0], [79, 0, 0, 83, 79, 0, 74, 0], [76, 0, 79, 0, 83, 0, 79, 0], [81, 0, 0, 0, 76, 0, 0, 0], [77, 0, 81, 0, 84, 0, 88, 0], [86, 0, 0, 83, 79, 0, 0, 0], [84, 0, 79, 0, 76, 0, 79, 0], [82, 0, 0, 0, 0, 0, 79, 0],
    [81, 0, 0, 84, 81, 0, 77, 0], [79, 0, 0, 83, 79, 0, 86, 0], [88, 0, 86, 0, 83, 0, 79, 0], [84, 0, 0, 81, 0, 0, 0, 0], [77, 0, 81, 0, 86, 0, 84, 0], [80, 0, 84, 0, 87, 0, 84, 0], [83, 0, 0, 0, 79, 0, 81, 0], [83, 0, 0, 86, 0, 0, 79, 0]],
};
const TUNE = [[72, 0, 74, 72, 0, 69, 0, 65], [67, 0, 69, 0, 65, 0, 0, 0], [70, 0, 72, 70, 0, 67, 0, 62], [64, 0, 67, 0, 72, 0, 0, 0], [72, 0, 74, 72, 0, 69, 0, 72], [77, 0, 0, 74, 0, 69, 0, 0], [70, 0, 74, 0, 77, 0, 76, 74], [72, 0, 0, 0, 0, 67, 69, 70],
  [74, 0, 0, 77, 0, 74, 0, 70], [72, 0, 0, 76, 0, 72, 0, 69], [70, 0, 74, 0, 72, 0, 70, 0], [67, 0, 0, 0, 0, 67, 69, 70], [72, 0, 74, 72, 0, 69, 0, 65], [74, 0, 78, 0, 81, 0, 78, 74], [79, 0, 77, 0, 74, 0, 70, 0], [72, 0, 69, 67, 65, 0, 0, 0]];
const PROG = 'FM D7m Gm C9 FM D7m Gm C9 Bb A7m Gm C9 FM D7 C9 F6'.split(' ');
const SHIFT = { bpm: 112, swing: 0.17, bars: [...PROG, ...PROG], mel: [...TUNE, ...TUNE] };
// a strutting showtime tune for the baking contest
const FAIR = [[72, 0, 76, 79, 0, 76, 79, 84], [83, 0, 79, 0, 74, 0, 0, 0], [81, 0, 84, 81, 0, 76, 0, 72], [79, 0, 0, 0, 76, 74, 72, 0], [77, 0, 81, 84, 0, 81, 77, 0], [76, 0, 79, 0, 84, 0, 79, 76], [74, 0, 77, 0, 81, 0, 79, 77], [79, 0, 0, 74, 0, 76, 77, 78],
  [72, 0, 76, 79, 0, 76, 79, 84], [83, 0, 86, 0, 83, 0, 79, 0], [84, 0, 81, 84, 0, 81, 76, 0], [81, 0, 79, 0, 77, 0, 0, 0], [77, 0, 81, 0, 84, 0, 86, 84], [80, 0, 84, 0, 87, 0, 84, 0], [84, 0, 79, 76, 0, 79, 83, 0], [84, 0, 0, 79, 72, 0, 0, 0]];
const FAIRS = 'C G Am C F C Dm G C G Am F F Fm G C'.split(' '), CONTEST = { bpm: 124, swing: 0.1, bars: [...FAIRS, ...FAIRS], mel: [...FAIR, ...FAIR] };

// the other towns: steel drums by the sea, plucked strings in Chinatown, sleigh bells in the snow, and slow glass bells in space
const twice = (bars, mel) => ({ bars: [...bars.split(' '), ...bars.split(' ')], mel: [...mel, ...mel] });
const TOWN = {
  sea: { bpm: 102, swing: 0.14, ...twice('C C F C F C G G C C F C F G C C', [[76, 0, 79, 76, 0, 72, 0, 74], [76, 0, 0, 72, 0, 67, 0, 0], [77, 0, 81, 77, 0, 72, 0, 77], [76, 0, 0, 0, 0, 0, 72, 74], [77, 0, 77, 81, 0, 77, 0, 74], [76, 0, 76, 79, 0, 76, 0, 72], [74, 0, 0, 71, 0, 74, 0, 77], [79, 0, 0, 0, 77, 0, 74, 0],
    [76, 0, 79, 76, 0, 72, 0, 74], [76, 0, 0, 79, 0, 84, 0, 0], [81, 0, 84, 81, 0, 77, 0, 81], [79, 0, 0, 0, 0, 0, 76, 77], [81, 0, 77, 0, 81, 0, 84, 0], [83, 0, 79, 0, 74, 0, 77, 0], [76, 0, 0, 72, 0, 74, 0, 71], [72, 0, 0, 0, 0, 0, 0, 0]]) },
  snow: { bpm: 92, swing: 0.06, ...twice('C Am F G C Em F G Am Em F C Dm Fm G C', [[79, 0, 0, 76, 0, 0, 72, 0], [76, 0, 0, 0, 0, 0, 74, 72], [69, 0, 0, 72, 0, 0, 77, 0], [74, 0, 0, 0, 0, 0, 71, 74], [79, 0, 0, 84, 0, 0, 83, 0], [79, 0, 0, 0, 0, 0, 76, 79], [81, 0, 0, 79, 0, 0, 77, 0], [74, 0, 0, 0, 0, 0, 0, 0],
    [76, 0, 0, 81, 0, 0, 84, 0], [83, 0, 0, 79, 0, 0, 76, 0], [77, 0, 0, 81, 0, 0, 84, 0], [79, 0, 0, 0, 0, 0, 76, 79], [77, 0, 0, 74, 0, 0, 81, 0], [80, 0, 0, 77, 0, 0, 72, 0], [74, 0, 0, 71, 0, 0, 74, 0], [72, 0, 0, 0, 0, 0, 0, 0]]) },
  china: { bpm: 100, swing: 0.05, ...twice('C C Am Am F C G G C Em Am F Dm G C C', [[76, 0, 79, 81, 79, 0, 76, 0], [74, 0, 72, 74, 76, 0, 0, 0], [72, 0, 76, 79, 81, 0, 79, 76], [74, 0, 0, 0, 72, 0, 69, 0], [69, 0, 72, 74, 76, 0, 74, 72], [79, 0, 0, 76, 79, 0, 0, 0], [74, 0, 76, 74, 72, 0, 69, 0], [67, 0, 0, 0, 0, 0, 74, 76],
    [84, 0, 81, 79, 81, 0, 84, 0], [83, 0, 79, 0, 76, 0, 0, 0], [81, 0, 79, 76, 74, 0, 76, 0], [72, 0, 0, 74, 72, 0, 69, 0], [74, 0, 76, 79, 81, 0, 79, 76], [74, 0, 79, 0, 76, 0, 74, 0], [72, 0, 0, 69, 72, 0, 74, 76], [72, 0, 0, 0, 0, 0, 0, 0]]) },
  space: { bpm: 90, swing: 0, ...twice('CM Em7 FM7 G CM A7m Dm7 G Am Em7 FM7 CM Fm C Dm7 G', [[79, 0, 0, 83, 0, 0, 86, 0], [83, 0, 0, 0, 79, 0, 0, 0], [81, 0, 0, 84, 0, 0, 88, 0], [86, 0, 0, 0, 0, 0, 0, 0], [84, 0, 83, 0, 79, 0, 76, 0], [79, 0, 0, 0, 81, 0, 0, 0], [77, 0, 81, 0, 84, 0, 81, 0], [79, 0, 0, 0, 0, 0, 0, 0],
    [76, 0, 0, 81, 0, 0, 84, 0], [83, 0, 0, 79, 0, 0, 0, 0], [81, 0, 84, 0, 88, 0, 84, 0], [86, 0, 0, 83, 79, 0, 0, 0], [80, 0, 0, 84, 0, 0, 87, 0], [88, 0, 0, 84, 0, 0, 79, 0], [81, 0, 77, 0, 74, 0, 77, 0], [74, 0, 0, 0, 0, 0, 0, 0]]) },
};

// five slow, warm ones. lead, comp and beat say who plays what; the tune comes round twice, with a second voice the second time
const COZY = {
  honey: { bpm: 84, swing: 0.17, lead: 'keys', beat: 'soft', ...twice('FM7 Em7 Dm7 CM FM7 Em7 Dm7 G13 FM7 E7 A7m D7 Dm7 G C C', [[76, 0, 0, 74, 72, 0, 69, 0], [71, 0, 0, 74, 0, 0, 0, 0], [69, 0, 72, 0, 77, 0, 76, 74], [76, 0, 0, 0, 0, 0, 67, 72], [76, 0, 0, 74, 72, 0, 69, 0], [71, 0, 0, 74, 79, 0, 0, 0], [77, 0, 76, 0, 74, 0, 72, 0], [71, 0, 0, 0, 74, 0, 76, 0],
    [81, 0, 0, 79, 76, 0, 72, 0], [80, 0, 0, 76, 74, 0, 71, 0], [72, 0, 0, 76, 79, 0, 76, 0], [78, 0, 76, 0, 74, 0, 69, 0], [77, 0, 0, 76, 74, 0, 69, 0], [71, 0, 74, 0, 77, 0, 76, 0], [76, 0, 0, 72, 0, 0, 67, 0], [72, 0, 0, 0, 0, 0, 0, 74]]) },
  rain: { bpm: 78, swing: 0.1, lead: 'piano', beat: 'rain', ...twice('FM7 G Em7 A7m FM7 G Em7 Am Dm7 Em7 FM7 G Dm7 Em7 FM7 E7', [[69, 0, 72, 76, 0, 0, 74, 0], [74, 0, 71, 0, 67, 0, 0, 0], [71, 0, 74, 79, 0, 0, 76, 0], [76, 0, 72, 0, 69, 0, 0, 0], [69, 0, 72, 76, 0, 0, 81, 0], [79, 0, 74, 0, 71, 0, 0, 0], [71, 0, 74, 79, 0, 0, 83, 0], [84, 0, 0, 0, 76, 0, 0, 0],
    [81, 0, 0, 77, 0, 0, 74, 0], [79, 0, 0, 76, 0, 0, 71, 0], [76, 0, 0, 77, 76, 0, 72, 0], [74, 0, 0, 0, 71, 0, 74, 0], [81, 0, 0, 77, 0, 0, 81, 0], [83, 0, 0, 79, 0, 0, 76, 0], [81, 0, 76, 0, 72, 0, 69, 0], [68, 0, 0, 0, 71, 0, 74, 0]]) },
  bossa: { bpm: 112, swing: 0, lead: 'flute', beat: 'bossa', ...twice('CM A7 Dm7 G13 CM A7 Dm7 G13 FM7 Fm C A7 Dm7 G C G13', [[76, 0, 0, 79, 0, 76, 0, 74], [73, 0, 0, 76, 0, 0, 79, 0], [77, 0, 0, 81, 0, 77, 0, 76], [74, 0, 0, 71, 0, 0, 0, 0], [76, 0, 0, 79, 0, 83, 0, 81], [79, 0, 0, 76, 0, 0, 73, 0], [74, 0, 77, 0, 81, 0, 84, 0], [83, 0, 0, 79, 0, 0, 0, 0],
    [84, 0, 0, 81, 0, 76, 0, 72], [80, 0, 0, 77, 0, 72, 0, 0], [79, 0, 0, 76, 0, 72, 0, 71], [73, 0, 76, 0, 79, 0, 0, 0], [77, 0, 0, 76, 0, 74, 0, 72], [71, 0, 74, 0, 76, 0, 77, 0], [76, 0, 0, 72, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 74, 75]]) },
  candle: { bpm: 76, swing: 0.06, lead: 'box', beat: '', ...twice('C Em7 FM7 Fm C A7m Dm7 G FM7 Em7 Dm7 C FM7 Em7 Dm7 G', [[67, 0, 72, 0, 76, 0, 0, 0], [74, 0, 71, 0, 67, 0, 0, 0], [69, 0, 72, 0, 76, 0, 0, 0], [77, 0, 72, 0, 68, 0, 0, 0], [67, 0, 72, 0, 76, 0, 79, 0], [81, 0, 0, 79, 76, 0, 0, 0], [77, 0, 74, 0, 69, 0, 72, 0], [71, 0, 0, 0, 0, 0, 0, 0],
    [84, 0, 81, 0, 76, 0, 0, 0], [83, 0, 79, 0, 76, 0, 0, 0], [81, 0, 77, 0, 74, 0, 0, 0], [79, 0, 76, 0, 72, 0, 0, 0], [84, 0, 81, 0, 76, 0, 79, 0], [79, 0, 0, 83, 0, 0, 79, 0], [77, 0, 0, 76, 74, 0, 69, 0], [71, 0, 0, 0, 74, 0, 0, 0]]) },
  sunday: { bpm: 94, swing: 0.2, lead: 'vibes', beat: 'walk', ...twice('C A7m Dm7 G13 Em7 A7 Dm7 G13 FM7 Fm Em7 A7 Dm7 G13 C C', [[72, 0, 76, 79, 0, 81, 0, 79], [76, 0, 0, 72, 0, 0, 0, 0], [74, 0, 77, 81, 0, 84, 0, 81], [79, 0, 0, 74, 0, 0, 0, 0], [79, 0, 83, 0, 79, 0, 76, 0], [73, 0, 76, 0, 81, 0, 0, 0], [77, 0, 76, 0, 74, 0, 72, 0], [74, 0, 0, 0, 0, 71, 72, 74],
    [72, 0, 76, 81, 0, 84, 0, 81], [80, 0, 0, 77, 0, 0, 0, 0], [79, 0, 76, 0, 74, 0, 71, 0], [73, 0, 0, 76, 0, 0, 0, 0], [74, 0, 77, 0, 81, 0, 79, 77], [76, 0, 74, 0, 71, 0, 74, 0], [72, 0, 0, 76, 0, 0, 79, 0], [84, 0, 0, 0, 0, 0, 0, 0]]) },
};

// the tunes of the shops in js/shops/: like = which town's band plays it, or lead and beat as in the cozy songs. steps = how many eighths are in a bar: 8, or 6 for a waltz. Sixteen bars come round twice
const own = b => { const q = b.tune, bars = [q.bars].flat().join(' '); return bars.split(' ').length > 16 ? { ...q, bars: bars.split(' ') } : { ...q, ...twice(bars, q.mel) }; };
for (const b of NEW) TOWN[b.town.id] = own(b);

// a town's name with ! after it is the same tune at rush hour
export function track(name) {
  const tune = name.replace('!', ''), place = TOWN[tune], cozy = COZY[tune] || (place?.lead && place), hurry = name.endsWith('!');
  const rush = name === 'rush', song = cozy || (place || tune === 'home' ? place || HOME : name === 'contest' ? CONTEST : SHIFT), e = 60 / (rush ? 138 : song.bpm * (hurry ? 1.22 : 1)) / 2, M = song.steps || 8, N = Math.round(song.bars.length * M * e * RATE), dry = new Float32Array(N), wet = new Float32Array(N);
  let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1;
  const thump = (t, vol) => { const s0 = Math.round(t * RATE), L = Math.round(0.22 * RATE); let ph = 0; for (let i = 0; i < L; i++) { ph += TAU * (46 + 70 * Math.exp(-i / 420)) / RATE; dry[(s0 + i) % N] += Math.sin(ph) * vol * Math.exp(-5 * i / L) * Math.min(1, i / 60) * Math.min(1, (L - i) / 200); } };
  // a note is a few sine partials with a soft attack and a natural decay
  const note = (buf, n, t, len, vol, parts, attack = 0.006, send = 0) => {
    const f = hz(n), s0 = Math.round(t * RATE), L = Math.round(len * RATE), k = 5.5 / L, A = attack * RATE;
    for (const [mul, amp, dec] of parts) {
      const w = TAU * f * mul / RATE, c2 = 2 * Math.cos(w); let y1 = -Math.sin(w), y2 = -Math.sin(2 * w), env = vol * amp; const d = Math.exp(-k * dec);
      for (let i = 0; i < L; i++) { const y = c2 * y1 - y2; y2 = y1; y1 = y; env *= d; const v = y * env * (i < A ? i / A : 1) * (i > L - 200 ? (L - i) / 200 : 1), j = (s0 + i) % N; buf[j] += v; if (send) wet[j] += v * send; }
    }
  };
  const brush = (t, len, vol, bright) => { const s0 = Math.round(t * RATE), L = Math.round(len * RATE); let a = 0, b = 0; for (let i = 0; i < L; i++) { const x = rand(); a += (x - a) * bright; b += (a - b) * 0.12; dry[(s0 + i) % N] += (a - b) * vol * Math.exp(-6 * i / L) * Math.min(1, i / 40); } };
  const BOX = [[1, 1, 1], [2, 0.22, 1.7], [3, 0.1, 2.6], [5.4, 0.035, 5]], MARIMBA = [[1, 1, 1.25], [3.93, 0.2, 4], [9.2, 0.05, 9]], KEYS = [[1, 1, 0.55], [2, 0.32, 0.9], [3, 0.1, 1.4]], BASS = [[1, 1, 0.8], [2, 0.28, 1.3], [3, 0.06, 2]], FLUTE = [[1, 1, 0.35], [2, 0.12, 0.6]], STEEL = [[1, 1, 1], [2, 0.5, 1.5], [3.01, 0.16, 2.4], [4.1, 0.07, 4]], BELL = [[1, 1, 1], [1.5, 0.5, 1.6]], PLUCK = [[1, 1, 1.3], [2, 0.55, 1.8], [3, 0.3, 2.4], [4, 0.16, 3.2], [5, 0.08, 4]], RHODES = [[1, 1, 0.8], [2, 0.18, 1.6], [3, 0.05, 2.4], [7, 0.03, 7]], FELT = [[1, 1, 1.1], [2, 0.26, 1.7], [3, 0.08, 2.6], [4, 0.03, 4]], VIBES = [[1, 1, 0.8], [4, 0.14, 2.6], [10, 0.02, 8]], GLASS = [[1, 1, 0.8], [2.76, 0.12, 1.8], [5.4, 0.03, 3]], ORGAN = [[1, 1, 0.25], [2, 0.5, 0.3], [3, 0.2, 0.4], [4, 0.24, 0.45], [6, 0.06, 0.7]];
  for (let bar = 0; bar < song.bars.length; bar++) for (let step = 0; step < M; step++) {
    const ch = song.chords?.[song.bars[bar]] || CH[song.bars[bar]], t = (bar * M + step + (step % 2 ? (song.swing || 0.12) : 0)) * e, m = song.mel[bar][step], second = bar >= 16;
    if (cozy) {
      const root = ch[0] > 47 ? ch[0] - 12 : ch[0], up = ch.slice(1), q = (n, at, len, vol, parts, a, s) => note(dry, n, at, len, vol, parts, a, s), L = song.lead, B = song.beat;
      if (m) {
        if (L === 'keys') { q(m, t, 1.3, 0.2, RHODES, 0.006, 0.4); if (second) q(m + 12, t, 0.8, 0.035, BOX, 0.006, 0.5); }
        else if (L === 'piano') { q(m, t, 1.8, 0.2, FELT, 0.008, 0.5); if (second && step === 0) q(m - 12, t, 1.6, 0.07, FELT, 0.01, 0.4); }
        else if (L === 'flute') { let k = 1; while (step + k < 8 && !song.mel[bar][step + k]) k++; q(m, t, e * Math.min(k, 4) * 1.5, 0.15, FLUTE, 0.045, 0.4); if (second) q(m + 12, t, 0.5, 0.03, MARIMBA, 0.004, 0.4); }
        // pipes: every note is held until the next one, a second row of pipes hums along, and little bells join the second time around
        else if (L === 'organ') { let k = 1; while (step + k < M && !song.mel[bar][step + k]) k++; const o = ch.slice(1).filter(n => n < m - 2).pop() || m - 12; q(m, t, e * (k * 1.1 + 0.5), 0.12, ORGAN, 0.018, 0.3); q(o, t, e * k * 1.1, 0.035, ORGAN, 0.02, 0.3); if (second) q(m + 12, t, 0.7, 0.05, BELL, 0.002, 0.4); }
        else if (L === 'vibes') { q(m, t, 1.6, 0.19, VIBES, 0.004, 0.45); if (second && step % 4 === 0) q(m - 4 > ch[2] + 8 ? ch[2] + 12 : ch[1] + 12, t, 1.2, 0.05, VIBES, 0.01, 0.4); }
        else { q(m, t, 2, 0.19, BOX, 0.004, 0.6); q(m - 12, t, 1.6, 0.05, FELT, 0.01, 0.4); }
      }
      if (second && step === 0 && L !== 'flute') q(ch[2 + bar % 2] + 12, t, e * 7.6, 0.045, FLUTE, 0.12, 0.5);
      if (B === 'bossa') { if (step === 0 || step === 3 || step === 4 || step === 7) q(step === 0 || step === 7 ? root : root + 7, t, step % 4 ? 0.3 : 0.55, step % 4 ? 0.16 : 0.24, BASS, 0.01); if ((bar % 2 ? [1, 4, 6] : [0, 3, 6]).includes(step)) for (const n of up) q(n, t + (n - up[0]) * 0.0008, 0.5, 0.065, PLUCK, 0.003, 0.2); brush(t, 0.05, step % 2 ? 0.04 : 0.07, 0.75); if ((bar % 2 ? [2, 5] : [0, 3, 6]).includes(step)) q(88, t, 0.05, 0.035, MARIMBA, 0.001, 0.2); }
      else if (B === 'waltz') { if (step === 0) { q(bar % 2 ? root + 7 : root, t, e * 2.2, 0.26, BASS, 0.01); thump(t, 0.24); } if (step === 2 || step === 4) { for (const n of up) q(n, t, e * 1.3, 0.05, ORGAN, 0.008, 0.2); brush(t, 0.07, 0.12, 0.45); } if (step === 5 && bar % 4 === 3) brush(t, 0.05, 0.09, 0.6); }
      else if (B === 'walk') { if (step % 2 === 0) q([root, root + 7, root + 12, root + 7][step / 2], t, 0.42, step ? 0.19 : 0.25, BASS, 0.01); if (step === 2 || step === 5) for (const n of up) q(n, t, 0.45, 0.055, RHODES, 0.008, 0.2); if (step === 2 || step === 6) brush(t, 0.1, 0.13, 0.4); brush(t, 0.05, step % 2 ? 0.035 : 0.06, 0.8); }
      else {
        if (step === 0) { q(root, t, e * (B ? 3.4 : 7), 0.24, BASS, 0.014); up.forEach((n, i) => q(n, t + i * 0.022, e * 8.4, B === 'soft' ? 0.075 : 0.06, B === 'soft' ? RHODES : FELT, 0.02, 0.25)); }
        if (B === 'soft') { if (step === 5) { q(root + 7, t, 0.5, 0.14, BASS, 0.01); for (const n of up) q(n, t, 0.7, 0.045, RHODES, 0.012, 0.2); } if (step === 0 || step === 5) thump(t, step ? 0.2 : 0.3); if (step === 2 || step === 6) brush(t, 0.13, 0.2, 0.34); brush(t, 0.04, step % 2 ? 0.035 : 0.055, 0.85); }
        else { if (step % 2 === 1 || step === 4) q(ch[1 + (step + bar) % 3] + (B ? 0 : 12), t, B ? 0.9 : 0.6, 0.05, B ? FELT : BOX, 0.008, 0.5); if (step === 4) q(root + 7, t, e * 3, 0.13, BASS, 0.014); if (B === 'rain') { if (step === 0) thump(t, 0.16); if (step === 4) brush(t, 0.14, 0.1, 0.3); for (let i = 0; i < 5; i++) brush(t + (rand() + 1) * e * 0.5, 0.02 + (rand() + 1) * 0.02, 0.035 + (rand() + 1) * 0.02, 0.5 + rand() * 0.3); } }
      }
      if (hurry) { if (step % 2 === 0) brush(t + e / 2, 0.03, 0.05, 0.9); if (step === 0 || step === 4) thump(t, 0.2); }
    } else if (tune === 'home') {
      if (hurry && step % 2 === 0) brush(t + e / 2, 0.03, 0.05, 0.9);
      if (m) note(dry, m, t, 1.5, 0.2, BOX, 0.004, 0.55);
      if (step === 0 || step === 5) note(dry, ch[0] - (ch[0] > 47 ? 12 : 0), t, 0.7, 0.24, BASS, 0.01);
      if (step === 0) for (const n of ch.slice(1)) note(dry, n, t, e * 9, 0.05, KEYS, 0.18);
      if (step % 2 === 1 || step === 4) note(dry, ch[1 + (step * 3 + bar) % 3] + 12, t, 0.45, 0.05, BOX, 0.004, 0.5);
      if (step === 2 || step === 6) brush(t, 0.09, 0.1, 0.35);
    } else if (place) {
      const sea = song === TOWN.sea || song.like === 'sea', snow = song === TOWN.snow || song.like === 'snow', china = song === TOWN.china || song.like === 'china', root = ch[0] > 47 ? ch[0] - 12 : ch[0];
      if (m) { if (sea) note(dry, m, t, 0.8, 0.22, STEEL, 0.004, 0.4); else if (snow) { note(dry, m + 12, t, 1.7, 0.14, BOX, 0.004, 0.6); note(dry, m, t, 0.9, 0.12, FLUTE, 0.05, 0.4); } else if (china) { note(dry, m, t, 1.1, 0.2, PLUCK, 0.002, 0.35); if (step === 4 && m) note(dry, m, t + e / 2, 0.5, 0.07, PLUCK, 0.002, 0.3); } else { note(dry, m, t, 2.2, 0.15, GLASS, 0.008, 0.8); note(dry, m - 12, t, 1.6, 0.06, FLUTE, 0.08, 0.6); } }
      if (second && step === 0) note(dry, ch[2 + bar % 2] + 12, t, e * 7.6, 0.055, FLUTE, 0.09, 0.5);
      if (sea) { if (step === 0 || step === 3 || step === 6) note(dry, step === 3 ? root + 7 : root, t, 0.42, step ? 0.18 : 0.26, BASS, 0.008); if (step === 2 || step === 4 || step === 7) for (const n of ch.slice(1)) note(dry, n + 12, t, 0.26, 0.05, MARIMBA, 0.003, 0.15); brush(t, 0.05, step % 2 ? 0.09 : 0.05, 0.8); if (step === 4) brush(t, 0.1, 0.13, 0.35); }
      else if (snow) { if (step === 0 || step === 4) note(dry, step ? root + 7 : root, t, 0.8, step ? 0.15 : 0.22, BASS, 0.012); if (step === 0) for (const n of ch.slice(1)) note(dry, n, t, e * 8.4, 0.05, KEYS, 0.14); if (step % 2 === 1) note(dry, ch[1 + (step + bar) % 3] + 12, t, 0.5, 0.04, BOX, 0.004, 0.5); if (step % 2 === 0) for (const n of [100, 103, 107]) note(dry, n, t + (n - 100) * 0.0012, 0.12, step % 4 ? 0.016 : 0.026, BELL, 0.002); brush(t, 0.04, step % 2 ? 0.03 : 0.07, 0.92); }
      else if (china) { if (step === 0 || step === 4) note(dry, step ? root + 7 : root, t, 0.6, step ? 0.16 : 0.24, BASS, 0.01); if (step % 2 === 1) note(dry, ch[1 + (step + bar) % 3] + 12, t, 0.4, 0.055, PLUCK, 0.002, 0.25); if (step === 2 || step === 6) { note(dry, 84, t, 0.07, 0.05, MARIMBA, 0.001, 0.2); brush(t, 0.03, 0.06, 0.9); } if (step === 0) for (const n of ch.slice(1)) note(dry, n, t, e * 7, 0.03, FLUTE, 0.12, 0.3); }
      else { if (step === 0) { note(dry, root, t, e * 8, 0.2, BASS, 0.03); for (const n of ch.slice(1)) note(dry, n, t, e * 10, 0.055, FLUTE, 0.25, 0.4); } if (step === 5) note(dry, root + 12, t, 0.6, 0.09, BASS, 0.01); note(dry, ch[1 + (step + bar) % 3] + (step % 4 === 3 ? 24 : 12), t, 0.5, 0.03, BOX, 0.004, 0.7); if (step % 4 === 2) brush(t, 0.12, 0.05, 0.75); }
      if (hurry && step % 2 === 0) brush(t + e / 2, 0.03, 0.05, 0.9);
    } else {
      if (m) { note(dry, m, t, 0.75, 0.24, MARIMBA, 0.003, 0.35); if (second) note(dry, m + 12, t, 0.9, 0.055, BOX, 0.004, 0.6); }
      // a slow second voice joins the second time around
      if (second && step === 0) note(dry, ch[2 + bar % 2] + 12, t, e * 7.6, 0.06, FLUTE, 0.09, 0.5);
      if (step === 0 || step === 3 || step === 4 || step === 7) { const root = ch[0] + (ch[0] < 40 ? 0 : 0), n = step === 3 || step === 7 ? root + 7 : root; note(dry, n, t, step % 4 ? 0.28 : 0.5, step % 4 ? 0.17 : 0.27, BASS, 0.008); }
      if (step === 2 || step === 5 || (step === 7 && bar % 2)) for (const n of ch.slice(1)) note(dry, n, t, 0.42, 0.07, KEYS, 0.006, 0.12);
      if (step === 2 || step === 6) brush(t, 0.12, 0.2, 0.4);
      brush(t, 0.045, step % 2 ? 0.05 : 0.08, 0.85); if (rush && step % 2 === 0) brush(t + e / 2, 0.03, 0.05, 0.9);
    }
  }
  // warm echo, run twice around so the loop point is seamless
  const D = Math.round(e * 3 * RATE), echo = new Float32Array(N); let lp = 0;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < N; i++) { const j = (i - D + N) % N; lp += (wet[j] + echo[j] * 0.36 - lp) * 0.38; echo[i] = lp; }
  let peak = 0; for (let i = 0; i < N; i++) { dry[i] += echo[i] * 0.55; peak = Math.max(peak, Math.abs(dry[i])); }
  const g = 0.8 / peak; for (let i = 0; i < N; i++) dry[i] *= g;
  return dry;
}

// ---- impatient noises: a buzzing voice shaped by mouth resonances, plus breath
const V = { uh: [640, 1190, 2400], mm: [260, 1050, 2200], er: [470, 1250, 1700], eh: [560, 1750, 2500], oo: [340, 900, 2250] };
// each version is a list of pieces: [mouth, seconds, pitch from, pitch to, loudness, breath, growl]
export const GRUNTS = [
  { say: 'Hmph!', p: [['mm', 0.15, 1.12, 0.92, 1, 0.05, 0], ['oo', 0.13, 0.9, 0.8, 0.06, 0.9, 0]] },
  { say: 'Ugh!', p: [['uh', 0.24, 1.18, 0.82, 1, 0.12, 0.25], ['er', 0.1, 0.8, 0.72, 0.35, 0.25, 0.4]] },
  { say: 'Hrrm', p: [['mm', 0.12, 0.95, 0.9, 0.7, 0.05, 0.6], ['er', 0.34, 0.92, 0.74, 1, 0.1, 0.75]] },
  { say: 'Ahem!', p: [['uh', 0.11, 1, 1.02, 0.9, 0.35, 0.2], ['', 0.06, 1, 1, 0, 0, 0], ['eh', 0.09, 1.16, 1.2, 0.8, 0.2, 0], ['mm', 0.17, 1.2, 0.94, 1, 0.04, 0]] },
  { say: 'Mmm...', p: [['mm', 0.2, 0.94, 1.18, 0.9, 0.03, 0], ['mm', 0.28, 1.18, 0.82, 1, 0.03, 0.15]] },
  { say: 'Haaah...', p: [['uh', 0.16, 1.1, 1, 0.12, 0.55, 0], ['oo', 0.42, 1, 0.7, 0.22, 0.8, 0]] },
  { say: 'Eh?', p: [['eh', 0.12, 0.95, 1.05, 1, 0.1, 0], ['eh', 0.14, 1.05, 1.42, 0.9, 0.08, 0]] },
  { say: 'Tsk!', p: [['tsk', 0.05, 1, 1, 0, 1, 0], ['', 0.09, 1, 1, 0, 0, 0], ['uh', 0.26, 1.06, 0.78, 0.9, 0.15, 0.3]] },
];
// voice: f, m, or anything else for in between. kid makes it younger. tune (0.9 to 1.1) is what makes each person unique.
export function grunt(voice, version, { kid = false, tune = 1, cross = 0 } = {}) {
  const base = (voice === 'f' ? 212 : voice === 'm' ? 112 : 158) * (kid ? (voice === 'm' ? 2.35 : 1.42) : 1) * tune * (1 + cross * 0.1), size = (voice === 'f' ? 1.17 : voice === 'm' ? 1 : 1.08) * (kid ? 1.2 : 1) * (0.5 + tune / 2);
  const out = []; let ph = 0, seed = 11 + version * 97 + Math.round(tune * 1000), age = 0; const rand = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1, F = [0, 1, 2, 3].map(() => [0, 0]);
  let cur = null; const P = GRUNTS[version % GRUNTS.length].p, W = [1, 0.5, 0.22];
  P.forEach(([m, sec, a, b, loud, breath, growl], pi) => {
    const n = Math.round(sec * RATE), fm = V[m] || V.uh; cur ||= [...fm];
    for (let i = 0; i < n; i++) {
      const q = i / n, f = base * (a + (b - a) * q) * (1 + 0.012 * Math.sin(age * 34) + 0.008 * rand()); ph += f / RATE; if (ph >= 1) ph -= 1; age += 1 / RATE;
      // a rounded pulse, closer to a throat than a plain buzz
      const buzz = (ph < 0.6 ? Math.sin(Math.PI * ph / 0.6) ** 2 : -0.35 * Math.sin(Math.PI * (ph - 0.6) / 0.4)) - 0.2, rough = 1 - growl * (0.5 + 0.5 * Math.sin(age * TAU * 31)), edge = Math.min(1, i / (0.012 * RATE), (n - i) / ((pi === P.length - 1 ? 0.06 : 0.012) * RATE));
      const src = (buzz * loud * rough + rand() * breath * 0.3) * edge; let y = 0;
      for (let k = 0; k < 3; k++) { cur[k] += (fm[k] - cur[k]) * 0.0016; const w = TAU * cur[k] * size / RATE, r = Math.exp(-Math.PI * (70 + k * 45) * (m === 'mm' ? 0.8 : 1.2) / RATE), s = F[k], v = src * (1 - r) * 2 + 2 * r * Math.cos(w) * s[0] - r * r * s[1]; s[1] = s[0]; s[0] = v; y += v * W[k] * (m === 'mm' && k ? 0.4 : 1); }
      if (m === 'tsk') y = rand() * Math.exp(-q * 7) * 0.5; out.push(y + src * (m === 'mm' ? 0.12 : 0.05));
    }
  });
  return finish(out, 0.75);
}
function finish(a, top) { const o = Float32Array.from(a); let p = 1e-6, dc = 0; for (let i = 0; i < o.length; i++) { dc += (o[i] - dc) * 0.004; o[i] -= dc; p = Math.max(p, Math.abs(o[i])); } const e = Math.min(300, o.length); for (let i = 0; i < o.length; i++) o[i] *= top / p * Math.min(1, (o.length - i) / e); return o; }

// animals: [pitch path as multiples, seconds, base pitch, growl speed, noise, mouth low, mouth high]
const A = { dog: [[1, 1.3, 0.8], 0.24, 190, 45, 0.25, 700, 1500, 2], cat: [[0.8, 1.25, 1.1, 0.75], 0.55, 520, 0, 0.05, 900, 2100, 1], bunny: [[1, 1.5], 0.09, 900, 0, 0.2, 1500, 3000, 2], bear: [[1, 1.15, 0.8], 0.6, 78, 26, 0.3, 420, 950, 1], fox: [[1, 1.6, 0.9], 0.26, 430, 30, 0.15, 900, 2200, 1], hamster: [[1, 1.3, 1], 0.08, 1500, 0, 0.05, 2000, 3500, 3],
  duck: [[1, 1.05, 0.85], 0.2, 230, 0, 0.35, 1150, 2300, 2], owl: [[1, 1.06, 0.92], 0.3, 330, 0, 0.12, 380, 760, 2], frog: [[0.8, 1.5], 0.2, 120, 38, 0.1, 600, 1700, 2], pig: [[1, 1.2, 0.8], 0.22, 130, 55, 0.6, 550, 1300, 2], raccoon: [[1, 1.4, 1.1], 0.2, 360, 60, 0.2, 800, 2000, 2], panda: [[1, 1.3, 0.9], 0.34, 210, 34, 0.2, 520, 1200, 1], penguin: [[1, 1.12, 0.9], 0.26, 260, 48, 0.25, 900, 1900, 2], koala: [[1, 0.8, 1.05, 0.7], 0.6, 70, 22, 0.45, 380, 900, 1], alien: [[0.8, 1.5, 1, 1.7, 1.2], 0.3, 420, 18, 0.04, 800, 2400, 2] };
export function critter(kind, version = 0, tune = 1) {
  const [path, sec, f0, growl, air, lo, hi, reps] = A[kind] || creatureOf(kind)?.voices?.[kind] || creatureOf(kind)?.voice || A.dog, out = []; let ph = 0, seed = 5 + version * 31; const rand = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1, F = [[0, 0], [0, 0]], n = Math.round(sec * (1 + (version % 3 - 1) * 0.15) * RATE), shift = 1 + (version % 4 - 1.5) * 0.07;
  for (let r = 0; r < Math.max(1, reps - (version % 2)); r++) { for (let i = 0; i < n; i++) { const q = i / n * (path.length - 1), k = Math.min(path.length - 2, Math.floor(q)), f = f0 * tune * shift * (path[k] + (path[k + 1] - path[k]) * (q - k)); ph = (ph + f / RATE) % 1; const g = growl ? 0.55 + 0.45 * Math.sin(i / RATE * TAU * growl) : 1, src = ((ph < 0.5 ? Math.sin(TAU * ph) : -0.4 * Math.sin(TAU * (ph - 0.5))) * g + rand() * air * 0.5) * Math.sin(Math.PI * i / n) ** 0.6; let y = src * 0.1;
    [lo, hi].forEach((h, j) => { const w = TAU * h / RATE, d = Math.exp(-Math.PI * 160 / RATE), s = F[j], v = src * (1 - d) * 2 + 2 * d * Math.cos(w) * s[0] - d * d * s[1]; s[1] = s[0]; s[0] = v; y += v * (j ? 0.6 : 1); }); out.push(y); } for (let i = 0; i < RATE * 0.07; i++) out.push(0); }
  return finish(out, 0.6);
}
// what the speech bubble says for each noise
const CALLS = { dog: 'Grr-woof!', cat: 'Mrrow!', bunny: 'Thump!', bear: 'Hrrr', fox: 'Yip!', hamster: 'Eek!', duck: 'Quack!', owl: 'Hoo!', frog: 'Ribbit!', pig: 'Oink!', raccoon: 'Chrrr!', panda: 'Bleat!', penguin: 'Honk!', koala: 'Hrrnk', alien: 'Bloop!' };
export const says = (who, v) => who.animal ? CALLS[who.animal] || creatureOf(who.animal)?.calls?.[who.animal] || creatureOf(who.animal)?.call || 'Hmph!' : GRUNTS[v % GRUNTS.length].say;
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = e => { const d = track(e.data); self.postMessage({ name: e.data, data: d }, [d.buffer]); };
