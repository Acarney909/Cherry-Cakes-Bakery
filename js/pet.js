// The shop pet: a cat, a dog, a bunny, or somebody from the family. It naps on the counter, wears outfits, and now and then finds a coin.
import { TAU, INK, dark, light, ell, rr, line, curve, poly, heart, star, coin, text, sprite, DISPLAY } from './draw.js';
import { S } from './store.js';
import { critterHead, eyesShut, mouthOf, faceOf } from './art-people.js';
import { CLOTH } from './people.js';

export const KINDS = { cat: 'Cat', dog: 'Dog', bunny: 'Bunny' };
export const FURS = ['#e8a04c', '#d8a05c', '#8a5a3a', '#4a4048', '#9a9aa6', '#fbf3e6', '#f3c9a0', '#c98a8f'];
export const WEAR = { '': ['Nothing', 0], bow: ['Red bow', 60], flower: ['Daisy', 90], scarf: ['Cozy scarf', 140], party: ['Party hat', 180], cap: ['Cap', 220], beret: ['Beret', 260], glasses: ['Reading glasses', 320], hat: ['Sun hat', 400], cape: ['Hero cape', 600], headphones: ['Headphones', 800], chef: ["Chef's hat", 1200], crown: ['Royal crown', 3000] };
export const adoptable = () => S.learn >= 3 && S.lvl >= 3;
// the pet as something to draw. A family pet always looks the way it does in the personal touches
export function pet(q = S.pet) {
  if (!q.kind) return null; const f = q.from && (S.personal?.people || []).find(p => p.id === q.from && p.animal), kind = f ? f.animal : q.kind, fur = f ? f.fur : q.fur, wear = q.wear || '';
  return { id: 'pet', name: (f ? f.name : q.name) || KINDS[kind] || 'Friend', animal: kind, fur, cloth: CLOTH.c, hatC: CLOTH.c, wear, extra: ['scarf', 'cape', 'party', ''].includes(wear) ? [] : [wear], from: f ? f.id : '' };
}

const heads = new Map(), LONG = ['cat', 'dog', 'fox', 'raccoon', 'bear', 'panda', 'koala', 'hamster', 'pig', 'bunny'];
function head(g, z) {
  const key = [g.animal, g.fur, g.wear, Math.round(z * 40)].join(); if (!heads.has(key)) { if (heads.size > 24) heads.clear(); heads.set(key, sprite(124, 124, Math.max(0.6, z * Math.min(3, window.devicePixelRatio || 2) * 1.15), c => { c.translate(12, 24); critterHead(c, g); if (g.wear === 'party') { poly(c, [[34, 26], [66, 26], [50, -20]], '#5fb7e0'); for (const [x, y] of [[43, 18], [56, 14], [49, 2], [51, 22]]) ell(c, x, y, 2.8, 2.8, '#ffd23e'); ell(c, 50, -18, 6, 6, '#ff6f91'); } })); } return heads.get(key);
}
// x, y = the middle of where it lies. s = 1 makes the head about 100 wide. mood: 0 asleep, 1 awake, 2 delighted
export function petArt(c, g, x, y, s, { mood = 0, t = 0, flip = false } = {}) {
  const k = g.fur, d = dark(k, 0.16), pale = light(k, 0.55), bird = ['duck', 'owl', 'penguin', 'frog'].includes(g.animal), br = Math.sin(t * (mood ? 4 : 1.7)) * (mood ? 1.2 : 2.2), up = mood === 2 ? Math.abs(Math.sin(t * 8)) * 9 : 0, hy = mood ? -58 : -39 + br * 0.4;
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); ell(c, 8, 0, 74, 7, 'rgba(67,18,31,.2)'); c.translate(0, -up);
  // the back half: a round body, a tail that sways
  if (!bird && g.animal !== 'bunny') curve(c, 66, -16, 98 + Math.sin(t * 2) * 5, -30 - Math.sin(t * 2) * 5, 88, -56 + Math.sin(t * 2.6) * 6, d, g.animal === 'dog' || g.animal === 'cat' ? 13 : 16); if (g.animal === 'bunny') ell(c, 78, -20, 12, 12, '#fff');
  c.beginPath(); c.moveTo(-20, 0); c.bezierCurveTo(-28, -50 - br, 20, -70 - br, 50, -58 - br); c.bezierCurveTo(88, -46 - br, 86, 0, 66, 0); c.closePath(); c.fillStyle = k; c.fill();
  if (g.animal === 'cat') for (const q of [24, 40, 56]) curve(c, q, -57 - br, q + 5, -46 - br, q + 2, -36 - br, d, 5); if (g.animal === 'panda') { c.save(); c.clip(); ell(c, -4, -20, 30, 50, '#3a3038'); c.restore(); }
  if (g.wear === 'cape') { c.beginPath(); c.moveTo(-14, -34 - br); c.bezierCurveTo(8, -72 - br, 50, -72 - br, 76, -42 - br); c.quadraticCurveTo(70, -22, 78, -8); c.quadraticCurveTo(54, -18, 40, -8); c.quadraticCurveTo(20, -20, -6, -10); c.closePath(); c.fillStyle = '#d5304c'; c.fill(); star(c, 34, -36 - br, 12, '#ffd23e'); }
  if (!bird) { ell(c, 52, -13, 21, 15, light(k, 0.1)); ell(c, 40, -5, 15, 7, pale); }
  if (mood) { rr(c, -30, -46, 22, 46, 10, k); rr(c, -8, -46, 22, 46, 10, k); } ell(c, -24, -6, 13, 7.5, bird ? '#f39a2b' : pale); ell(c, 2, -6, 13, 7.5, bird ? '#f39a2b' : pale);
  // the head
  c.save(); c.translate(-14, hy); if (!mood) c.rotate(-0.07 + br * 0.006); if (g.wear === 'scarf') { ell(c, 0, 30, 29, 10, '#4faa84'); rr(c, 8, 30, 15, 27, 5, '#4faa84'); rr(c, 8, 40, 15, 5, 0, '#fff'); } c.translate(-50, -56);
  const h = head(g, s); c.drawImage(h, -12, -24, 124, 124); if (mood) faceOf(c, g, mood, t % 3.7 < 0.13); else eyesShut(c, g); mouthOf(c, g, mood || 1); c.restore(); c.restore();
  if (!mood) for (let i = 0; i < 2; i++) { const q = (t * 0.45 + i * 0.5) % 1; c.globalAlpha = Math.sin(q * Math.PI) * 0.9; text(c, 'z', x + (flip ? 1 : -1) * s * (52 + q * 14), y - s * (70 + q * 46), 11 + s * 12 * (0.5 + q), '#8478b8', { font: DISPLAY, stroke: '#fff', sw: 3 }); c.globalAlpha = 1; }
}
// before anyone has moved in: a cardboard box with a pair of eyes in it
export function stray(c, x, y, s, t) {
  const up = Math.max(0, Math.sin(t * 1.1)) * 15; c.save(); c.translate(x, y); c.scale(s, s); ell(c, 0, 0, 56, 7, 'rgba(67,18,31,.2)'); rr(c, -44, -48, 88, 20, 2, '#8a5a35');
  c.save(); c.beginPath(); c.rect(-60, -130, 120, 92); c.clip(); c.translate(0, -up); for (const q of [-1, 1]) { poly(c, [[q * 8, -52], [q * 30, -74], [q * 32, -40]], '#e8a04c'); poly(c, [[q * 14, -52], [q * 27, -66], [q * 28, -42]], '#f6a3ac'); } ell(c, 0, -34, 34, 28, '#e8a04c'); for (const q of [-12, 12]) if (t % 3.3 < 0.13) line(c, [[q - 5, -45], [q + 5, -45]], INK, 3); else { ell(c, q, -45, 5.4, 6.8, INK); ell(c, q + 2, -47.5, 2, 2.4, '#fff'); } c.restore();
  rr(c, -46, -40, 92, 40, 3, '#c98f58'); c.fillStyle = '#b67b46'; c.fillRect(-46, -40, 92, 6); poly(c, [[-46, -40], [-62, -26], [-58, -22], [-46, -30]], '#dba56c'); poly(c, [[46, -40], [62, -26], [58, -22], [46, -30]], '#dba56c'); heart(c, 0, -17, 10, '#e0405b'); c.restore();
}
export const petPic = (g, z, mood = 1, w = z) => { const v = sprite(w, z, 3, c => petArt(c, g, w * 0.47, z * 0.93, z / 136, { mood, t: 1 })); v.className = 'wide'; return v; };

// what it is up to during a shift. It sleeps, and up to twice a shift it wakes up with something shiny
export class Nap {
  constructor(shift) { this.shift = shift; this.g = pet(); this.left = shift.teach || shift.calm ? 0 : 2; this.next = 18 + Math.random() * 25; this.awake = 0; this.gold = 0; this.t = 0; this.hop = 0; }
  // a family pet cannot be on the counter and in the line at the same time
  get here() { return !!this.g && !(this.g.from && this.shift.guests.some(q => q.g.id === this.g.from)); }
  update(dt) { if (!this.g || !dt) return ''; this.t += dt; this.awake = Math.max(0, this.awake - dt); if (this.gold > 0) { this.gold = Math.max(0, this.gold - dt); if (!this.gold) this.next = 25; } else if (this.left && this.here && (this.next -= dt) <= 0) { this.left--; this.gold = 9; this.next = 30 + Math.random() * 25; return 'found'; } return ''; }
  tap() { if (!this.here) return null; this.awake = 2.4; if (this.gold > 0) { this.gold = 0; return { coins: 5 + S.lvl }; } return { coins: 0 }; }
  draw(c, x, y, s) { if (!this.here) return; const m = this.gold > 0 || this.awake > 0 ? 2 : 0; petArt(c, this.g, x, y, s, { mood: this.gold > 0 && !this.awake ? 1 : m, t: this.t }); if (this.gold > 0) { const b = Math.sin(this.t * 6) * 3; ell(c, x + 4, y - 58 * s - 25 + b, 17, 17, 'rgba(255,230,120,.55)'); coin(c, x + 4, y - 58 * s - 25 + b, 11.5); } }
}
