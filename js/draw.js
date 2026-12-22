// Small canvas helpers shared by all the art.
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => 1 - (1 - t) ** 3;
export const INK = '#43121f';

const rgb = {};
function parse(h) {
  if (rgb[h]) return rgb[h];
  const s = h.slice(1), f = s.length === 3 ? [...s].map(c => c + c).join('') : s;
  return (rgb[h] = [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16)));
}
export function mix(a, b, t) {
  const x = parse(a), y = parse(b);
  return '#' + x.map((v, i) => Math.round(lerp(v, y[i], clamp(t))).toString(16).padStart(2, '0')).join('');
}
export const dark = (c, t = 0.2) => mix(c, '#3a0d1c', t);
export const light = (c, t = 0.3) => mix(c, '#ffffff', t);
export const lum = c => { const [r, g, b] = parse(c); return (r * 0.299 + g * 0.587 + b * 0.114) / 255; };

export function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
export function rr(c, x, y, w, h, r, fill) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
export function poly(c, pts, fill) {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
export function line(c, pts, col, w) {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke();
}
export function curve(c, x1, y1, cx, cy, x2, y2, col, w) {
  c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2);
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
export const DISPLAY = '"Lilita One", "Arial Rounded MT Bold", sans-serif';
export const BODY = 'Nunito, "Arial Rounded MT Bold", system-ui, sans-serif';
export function text(c, s, x, y, size, fill, { font = BODY, weight = 800, align = 'center', stroke, sw = 5, max } = {}) {
  c.font = `${font === DISPLAY ? 400 : weight} ${size}px ${font}`;
  if (max) { const w = c.measureText(s).width; if (w > max) c.font = `${font === DISPLAY ? 400 : weight} ${size * max / w}px ${font}`; }
  c.textAlign = align; c.textBaseline = 'middle';
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = sw; c.lineJoin = 'round'; c.strokeText(s, x, y); }
  c.fillStyle = fill; c.fillText(s, x, y);
}
export function star(c, x, y, r, fill, n = 5, inner = 0.48) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * inner : r;
    c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}
export function heart(c, x, y, r, fill) {
  c.beginPath(); c.moveTo(x, y + r);
  c.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.4, x, y - r * 0.45);
  c.bezierCurveTo(x + r * 0.8, y - r * 1.4, x + r * 1.7, y - r * 0.2, x, y + r);
  c.closePath(); c.fillStyle = fill; c.fill();
}
export function coin(c, x, y, r) {
  ell(c, x, y + r * 0.12, r, r, '#c07d12'); ell(c, x, y, r, r, '#f7bf35'); ell(c, x, y, r * 0.74, r * 0.74, '#ffd968');
  ell(c, x - r * 0.22, y + r * 0.2, r * 0.24, r * 0.24, '#d9932a'); ell(c, x + r * 0.24, y + r * 0.16, r * 0.24, r * 0.24, '#d9932a');
  curve(c, x - r * 0.2, y, x, y - r * 0.3, x + r * 0.2, y - r * 0.42, '#d9932a', r * 0.12);
}
// Repeatable pseudo random, so art does not flicker between frames.
export const rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
export function sprite(w, h, scale, paint) {
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(w * scale); cv.height = Math.ceil(h * scale);
  const c = cv.getContext('2d'); c.scale(scale, scale); paint(c);
  cv.w = w; cv.h = h;
  return cv;
}
