// Everything that is remembered between visits, kept on the phone only.
import { RECIPES, LOCALS, CATS, FLAVORS, TOPPINGS } from './recipes.js';
import { GUESTS, TOWNIES, HAIR, SKIN, ANIMALS, RARE } from './people.js';
import { rnd } from './draw.js';
import { SECRETS } from './secrets.js';
import { shopOf } from './shops.js';

const KEY = 'cherry-cakes-v1';
// what is added to the list price of goodies, pets, outfits, decorations and mistakes. Kitchen upgrades have their final prices in the list below
export const MARKUP = 1.2;
export const fresh = () => ({ was: 0,
  v: 1, coins: 40, xp: 0, lvl: 1, day: 1, up: {}, own: {}, deco: {}, rec: {}, met: {}, rep: 4, learn: 0, contest: {}, custom: [],
  read: [], pending: null, xpBy: {}, lastXp: 0, gift: { last: '', streak: 0 }, best: 0, seen: {}, total: { served: 0, perfect: 0, combo: 0, coins: 0 },
  set: { music: true, sfx: true, pace: 'lively', calm: false, song: '' },
  again: null, // a day that is being played once more: { id, i, day, back }, see startAgain()
  me: { skin: 1, hair: 'pony', hairC: 'b', apron: 'c', sex: 'f', hat: 'chef', beard: '' },
  personal: null, giftHash: '', dates: {},
  town: 'home', trips: {}, tally: {}, stick: {}, pages: {}, tale: {}, taleDay: 0, taleN: 0, famDay: 0, done: 0, done2: 0,
  pet: { kind: '', name: '', fur: '', wear: '', from: '', own: {}, got: {}, kept: {} }, week: { no: 0, won: 0, best: 0 }, secret: {}, album: [], bag: {}, ver: '',
});
export let S = load();
export function load() {
  const base = fresh();
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && d.v === 1) return migrate(merge(base, d), d);
  } catch { /* first visit, or storage is off */ }
  return base;
}
// early saves counted love notes; now each delivered note is remembered by its own mark
function migrate(s, d) { if (s.again) { if (typeof s.again.back === 'string') s.town = s.again.back; s.again = null; } if (!('was' in d)) s.was = d.lvl | 0; s.custom = (Array.isArray(s.custom) ? s.custom : []).filter(okRecipe); s.rep = Math.max(1, Math.min(5, Number(s.rep) || 4)); s.learn = Math.max(0, s.learn | 0); for (const k of ['trips', 'tally', 'stick', 'pages', 'tale', 'secret', 'own', 'deco', 'bag']) if (!s[k] || typeof s[k] !== 'object') s[k] = {}; if (s.town !== 'home' && !((['sea', 'china', 'snow', 'space'].includes(s.town) || shopOf(s.town)) && s.trips[s.town])) s.town = 'home'; for (const k in s.trips) { const q = s.trips[k]; if (!q || typeof q !== 'object') delete s.trips[k]; else { q.days = Math.max(0, q.days | 0); q.stars = Math.max(0, q.stars | 0); tidyLog(q); } } for (const k in s.tale) if (!s.tale[k] || typeof s.tale[k] !== 'object') delete s.tale[k]; if (!s.trips[s.town] && s.town !== 'home') s.town = 'home'; delete s.till; s.ver = str(s.ver, 12); for (const k in s.bag) s.bag[k] = Math.max(0, s.bag[k] | 0); s.tally.combo = Math.max(s.tally.combo || 0, s.total?.combo || 0); { const q = fresh(), w = s.week, p = s.pet; if (!w || typeof w !== 'object') s.week = q.week; else for (const k of ['no', 'won', 'best']) w[k] = w[k] | 0; if (!p || typeof p !== 'object' || (p.kind && !ANIMALS.includes(p.kind) && !Object.hasOwn(RARE, p.kind))) s.pet = q.pet; else { if (!/^#[0-9a-f]{6}$/i.test(p.fur)) p.fur = '#e8a04c'; p.name = str(p.name, 16); if (!p.own || typeof p.own !== 'object') p.own = {}; if (p.wear && !p.own[p.wear]) p.wear = ''; for (const k of ['got', 'kept']) if (!p[k] || typeof p[k] !== 'object') p[k] = {}; if (Object.hasOwn(RARE, p.kind) && !p.from /* a raccoon from the family is not one from the shop */) p.got[p.kind] = 1; if (p.kind === 'crab' && p.fur === '#f4805c') p.fur = RARE.crab[2]; if (p.kept.crab?.fur === '#f4805c') p.kept.crab.fur = RARE.crab[2]; for (const k in p.kept) { const v = p.kept[k]; if (!v || typeof v !== 'object' || !/^#[0-9a-f]{6}$/i.test(v.fur) || !str(v.name, 16)) delete p.kept[k]; else v.name = str(v.name, 16); } } } s.album = (Array.isArray(s.album) ? s.album : []).filter(okPhoto).slice(0, 40); if (d.notes && !d.read) s.read = (s.personal?.notes || []).slice(0, d.notes).map(mark); return s; }
// the day log of a shop, one entry per finished day, first day first. null = played before the log was kept, so nobody knows.
// log: stars. facts: [date as 20261227, coins, and what was told that evening as 'story:chapter']
function tidyLog(q) {
  if (Array.isArray(q.log)) q.log = q.log.slice(0, q.days).map(v => (Number.isInteger(v) && v >= 0 && v <= 3 ? v : null)); else delete q.log;
  if (Array.isArray(q.facts)) q.facts = q.facts.slice(0, q.days).map(f => (Array.isArray(f) ? [f[0] | 0, f[1] | 0, ...f.slice(2, 6).filter(v => typeof v === 'string').map(v => v.slice(0, 40))] : null)); else delete q.facts;
  if (Array.isArray(q.nos)) q.nos = q.nos.slice(0, q.days).map(v => (Number.isInteger(v) && v > 0 ? v : 0)); else delete q.nos;
  if (Array.isArray(q.menus)) q.menus = q.menus.slice(0, q.days).map(v => (typeof v === 'string' ? v : '')); else delete q.menus;
  // best: the best run of each day at each pace, { 0: { cozy: [points, stars, coins, date] }, ... }
  const B = q.best; if (!B || typeof B !== 'object') { delete q.best; return; }
  for (const i in B) { const o = {}; for (const k of MODES()) { const v = B[i]?.[k]; if (Array.isArray(v) && v.length === 4 && v.every(Number.isFinite)) o[k] = [Math.max(0, v[0] | 0), Math.max(0, Math.min(3, v[1] | 0)), v[2] | 0, v[3] | 0]; } if (Object.keys(o).length && +i < q.days) B[i] = o; else delete B[i]; }
}
function MODES() { return ['cozy', 'lively', 'frenzy']; }
// a picture is kept as what was baked, not as an image, so an album takes hardly any room
// (these are functions, not constants, because the save is read while this file is still loading)
function paint(k) { return !k || Object.hasOwn(FLAVORS, k) || /^#[0-9a-f]{6}$/i.test(k); }
function nums(q, ...K) { return K.every(k => Number.isFinite(q[k])); }
function okPhoto(a) { const r = a?.r, p = a?.p; return !!(r && p && Object.hasOwn(CATS, r.cat) && typeof a.name === 'string' && paint(r.a) && paint(r.b) && paint(r.crust) && Array.isArray(p.put) && p.put.every(q => q && Object.hasOwn(TOPPINGS, q.k) && nums(q, 'x', 'y')) && (!p.lay || (Array.isArray(p.lay) && p.lay.every(q => q && paint(q.k) && paint(q.f) && nums(q, 'x')))) && (!p.syr || (Array.isArray(p.syr) && p.syr.length === 9 && p.syr.every(Number.isFinite))) && (!p.over || (Array.isArray(p.over) && p.over.length < 20 && p.over.every(q => Array.isArray(q) && q.every(Number.isFinite)))) && (!p.mix || (Array.isArray(p.mix) && p.mix.every(q => q && Object.hasOwn(TOPPINGS, q.k) && nums(q, 'x', 'y'))))); }
function okRecipe(r) {
  const fl = k => !k || k in FLAVORS, o = r?.spec; if (!r || !CATS[r.cat] || !fl(r.a) || !fl(r.b) || (r.t && !TOPPINGS[r.t]) || (r.m && !TOPPINGS[r.m]) || (o?.m && !(TOPPINGS[o.m] && o.mn > 0 && o.mn < 20)) || typeof r.name !== 'string' || !(r.price > 0)) return false;
  return !o || (o.cat === r.cat && fl(o.a) && fl(o.b) && (!o.lay || (Array.isArray(o.lay) && o.lay.every(k => k in FLAVORS))) && Array.isArray(o.ts) && o.ts.every(q => Array.isArray(q) && TOPPINGS[q[0]] && q[1] > 0 && q[1] < 20) && o.n >= 0 && o.n <= 9);
}
export const mark = t => { let h = 5381; for (const ch of t) h = (h * 33 + ch.codePointAt(0)) >>> 0; return h.toString(36) + t.length; };
export const found = () => (S.personal?.notes || []).filter(n => S.read.includes(mark(n)));
export const nextNote = () => (S.personal?.notes || []).find(n => !S.read.includes(mark(n))) || null;
function merge(base, d) {
  for (const k in base) if (k in d && d[k] !== undefined) base[k] = base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) ? { ...base[k], ...d[k] } : d[k];
  return base;
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { return false; } }
// hats that have to be earned: done = everything up to the moon, done2 = the first ten shops, or the shop that has to be finished
export const HAT_FOR = { party: 'roof', pearls: 'reef', wreath: 'fairy', toadstool: 'shroom', froggy: 'swamp', cloud: 'pastel', lolly: 'candy', ringer: 'carnival', ranch: 'tavern', dino: 'dino', hearts: 'love', gold: 'done', rainbow: 'done2' };
export const hatOpen = (h, to = HAT_FOR[h]) => !to || !!(/^done/.test(to) ? S[to] : S.seen['done_' + to]);
export function wipe() { const p = S.personal, h = S.giftHash, set = S.set, me = S.me; S = fresh(); S.set = set; S.me = me; if (HAT_FOR[me.hat]) me.hat = 'chef'; S.personal = p; S.giftHash = h; save(); }

// ---- codes: text people can copy, for backups and for the personal touches
// in small pieces: Safari gives up when a whole album is spread into one call
const chars = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return s; };
export const encode = o => btoa(chars(new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const decode = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.trim().replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
export function restore(code) {
  const d = decode(code);
  if (!d || d.v !== 1 || !['coins', 'lvl', 'xp', 'day'].every(k => Number.isFinite(d[k]) && d[k] >= 0) || d.lvl < 1 || d.lvl > 999) throw new Error('not a save');
  const mine = S.personal, hash = S.giftHash, ver = S.ver; S = migrate(merge(fresh(), d), d); S.ver = ver;
  S.personal = cleanPersonal(S.personal) || mine; S.giftHash = hash; S.pending = null; save();
}
function str(v, n) { return String(v ?? '').slice(0, n).trim(); }
export function cleanPersonal(d) {
  if (!d || typeof d !== 'object') return null;
  const md = v => (/^\d\d-\d\d$/.test(v) ? v : ''), ids = new Set(), uid = (v, i) => { let k = /^f\w{1,12}$/.test(v) ? v : 'f' + i; while (ids.has(k)) k += 'x'; ids.add(k); return k; };
  return {
    her: str(d.her, 24), from: str(d.from, 24),
    notes: (Array.isArray(d.notes) ? d.notes : []).map(n => str(n, 4000)).filter(Boolean).slice(0, 200),
    people: (Array.isArray(d.people) ? d.people : []).slice(0, 24).map((p, i) => ({
      id: uid(p.id, i), name: str(p.name, 16), animal: str(p.animal, 10), skin: Math.max(0, Math.min(5, p.skin | 0)), hair: str(p.hair, 10) || 'short', hairC: HAIR[p.hairC] ? p.hairC : 'b',
      voice: ['f', 'm'].includes(p.voice) ? p.voice : '', cloth: /^#[0-9a-f]{6}$/i.test(p.cloth) ? p.cloth : '#d5304c', fur: /^#[0-9a-f]{6}$/i.test(p.fur) ? p.fur : '#d8a05c',
      extra: str(p.extra, 12), fav: CATS[p.fav] ? p.fav : 'cupcake', line: str(p.line, 90), story: str(p.story, 2500),
    })).filter(p => p.name),
    dates: (Array.isArray(d.dates) ? d.dates : []).slice(0, 20).map(x => ({ md: md(x.md), label: str(x.label, 40) || 'A special day', msg: str(x.msg, 300) })).filter(x => x.md),
  };
}

// ---- derived facts
// in another town the local recipes come first: four to begin with, two more with every rank
export const RANKS = [4, 10, 18, 28];
// days and stars earned in one shop. Everything played before there were other shops counts for the first one
export const trip = (id = S.town) => (S.trips[id] ||= { stars: 0, days: id === 'home' ? Math.max(0, S.day - 1) : 0 });
export const dayNow = () => (S.again ? S.again.i : trip().days) + 1;
// ---- playing a finished day once more. She stands in that shop until she leaves it, and then she is back where she was. Her journey does not move
// the number a day had. One from before the numbers were kept is counted back from today in the shop she is in, or guessed
export const noOf = (id, i, guess) => { const T = S.trips[id], back = (S.again?.back || S.town) === id ? S.day - T.days + i : 0; return T.nos?.[i] || (back > 0 && id !== 'home' ? back : guess); };
// the kinds of treats that day had, when they were kept
export const menuOf = (id, i) => (S.trips[id]?.menus?.[i] || '').split(',').filter(c => Object.hasOwn(CATS, c));
export function startAgain(id, i, day) { if (!S.trips[id] || i >= S.trips[id].days) return false; S.again = { id, i, day, back: S.again?.back || S.town }; S.town = id; return true; }
export function endAgain() { const q = S.again; if (!q) return null; S.town = q.back; S.again = null; return q; }
// the best points of a day at each pace. Answers what stood there before, so the closing page can cheer
export function logBest(id, i, pace, points, stars, coins) {
  const B = ((S.trips[id].best ||= {})[i] ||= {}), all = Object.values(B).reduce((a, v) => Math.max(a, v[0]), 0), was = B[pace] || null, record = !was || points > was[0]; if (record) B[pace] = [points, stars, Math.round(coins) || 0, +today().replace(/-/g, '')];
  return { was: was ? was[0] : null, record, top: !!all && points > all };
}
export const bestsOn = (id, i) => MODES().filter(k => S.trips[id]?.best?.[i]?.[k]).map(k => [k, ...S.trips[id].best[i][k]]);
export const topOn = (id, i) => bestsOn(id, i).sort((a, b) => b[1] - a[1])[0] || null;
// the stars of a day played again: only ever more. A day from before the log may have had stars already, and those are in the total,
// so it counts what the day adds on top of its fair share of them
export function starAgain(id, i, stars) {
  const T = S.trips[id], L = (T.log ||= []); while (L.length < T.days) L.push(null); const was = L[i]; let more = 0;
  if (was === null) { const pool = starsBefore(id), left = L.filter(v => v === null).length, had = Math.min(3, Math.ceil(pool / left)); more = Math.max(0, stars - had); L[i] = Math.max(stars, Math.min(3, Math.max(0, pool - 3 * (left - 1)))); }
  else { more = Math.max(0, stars - was); L[i] = Math.max(was, stars); }
  T.stars = Math.max(T.stars + more, L.reduce((a, v) => a + (v || 0), 0)); return more;
}
// call this when a day is really finished, before the day is counted. A day that failed or was left early is simply played again, so it is not written down
export function logDay(stars, coins, kinds = []) {
  const T = trip(), n = T.days, L = (T.log ||= []), F = (T.facts ||= []); while (L.length < n) L.push(null); while (F.length < n) F.push(null);
  const N = (T.nos ||= []); while (N.length < n) N.push(0); N[n] = S.day; // its number in the whole journey: what kind of day it was hangs on that
  const M = (T.menus ||= []); while (M.length < n) M.push(''); M[n] = kinds.join(); // the kinds of treats it had
  L[n] = stars; F[n] = [+today().replace(/-/g, ''), Math.round(coins) || 0];
}
// a chapter that was told after closing time belongs to the day that just ended
export function logTale(id, chapter) { const T = trip(), f = T.facts?.[T.days - 1], v = id + ':' + chapter; if (f && f.length < 6 && !f.includes(v)) f.push(v); }
// stars of one day: 0 to 3, or null when it was played before the log was kept
export const starsOn = (id, i) => S.trips[id]?.log?.[i] ?? null;
// stars that cannot be put on a day anymore
export const starsBefore = id => Math.max(0, (S.trips[id]?.stars || 0) - (S.trips[id]?.log || []).reduce((a, v) => a + (v || 0), 0));
export const townRank = (id = S.town) => RANKS.filter(n => (S.trips[id]?.stars || 0) >= n).length;
export const localsNow = (id = S.town) => LOCALS.filter(r => r.town === id && r.rank <= townRank(id));
export const recipesNow = () => [...(S.town === 'home' ? [] : localsNow()), ...RECIPES.filter(r => r.lvl <= S.lvl)];
export const secretsNow = () => SECRETS.filter(r => S.secret[r.id] && CATS[r.cat].lvl <= S.lvl);
export const stars = id => { const p = S.rec[id]?.p || 0; return p >= 25 ? 5 : p >= 14 ? 4 : p >= 7 ? 3 : p >= 3 ? 2 : p >= 1 ? 1 : 0; };
export const NEXT_STAR = [1, 3, 7, 14, 25];
export const hearts = id => { const v = S.met[id]?.v || 0; return v >= 20 ? 5 : v >= 12 ? 4 : v >= 7 ? 3 : v >= 3 ? 2 : v >= 1 ? 1 : 0; };
export const xpNeed = l => 60 + l * 28;
export function family() {
  return (S.personal?.people || []).map((p, i) => ({
    id: p.id || 'f' + i, rev: JSON.stringify(p).length + p.name + p.cloth + p.hair + p.hairC + p.skin + p.fur + p.extra, name: p.name, animal: p.animal || undefined, skin: SKIN[p.skin], hair: p.hair,
    hairC: HAIR[p.hairC], cloth: p.cloth, fur: p.fur, extra: p.extra ? [p.extra] : [], fav: p.fav, trait: 'sweet', line: p.line || 'My favorite baker!', story: p.story || '', voice: p.voice, family: true, lvl: 1,
  }));
}
// other towns have their own people, plus a few old friends on vacation (different ones every day)
export const guestsNow = () => {
  const all = GUESTS.filter(g => g.lvl <= S.lvl); if (S.town === 'home') return [...family(), ...all];
  const known = all.filter(g => S.met[g.id]), trip = known.filter((_, i) => rnd(S.day * 3.1 + i * 7.7) < 12 / known.length); return [...family(), ...TOWNIES.filter(g => g.town === S.town), ...trip];
};
// ---- counting things, for the sticker book. tally adds up over a lifetime, best keeps the highest
export const tally = (k, n = 1) => { S.tally[k] = (S.tally[k] || 0) + n; };
export const most = (k, n) => { if (n > (S.tally[k] || 0)) S.tally[k] = n; };

export const today = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
export function occasion(date = today()) {
  const md = date.slice(5), [y, m, d] = date.split('-').map(Number), dow = new Date(y, m - 1, d).getDay();
  const leap = new Date(y, 1, 29).getMonth() === 1, mine = (S.personal?.dates || []).filter(q => q.md === md || (md === '02-28' && !leap && q.md === '02-29'));
  if (mine.length) return { id: 'mine-' + md, name: mine.map(q => q.label).join(' & '), msg: mine.map(q => q.msg).filter(Boolean).join('\n\n'), look: 'hearts', own: true };
  if (m === 12 && d >= 10 && d <= 26) return { id: 'xmas', name: d === 25 ? 'Merry Christmas!' : d === 24 ? 'Christmas Eve' : 'Holiday market', look: 'snow' };
  if ((m === 12 && d === 31) || (m === 1 && d === 1)) return { id: 'ny', name: 'Happy New Year!', look: 'confetti' };
  if (m === 2 && d >= 10 && d <= 14) return { id: 'val', name: "Valentine's week", look: 'hearts' };
  if (m === 7 && d === 4) return { id: 'july4', name: 'Fourth of July', look: 'confetti' };
  if (m === 10 && d >= 24) return { id: 'hall', name: 'Spooky season', look: 'leaves' };
  if (m === 11 && dow === 4 && d >= 22 && d <= 28) return { id: 'thanks', name: 'Happy Thanksgiving!', look: 'leaves' };
  if (m === 5 && dow === 0 && d >= 8 && d <= 14) return { id: 'mom', name: "Mother's Day", look: 'petals' };
  return null;
}
export function season() { const m = new Date().getMonth(); return m === 11 || m < 2 ? 'snow' : m < 5 ? 'petals' : m < 8 ? '' : 'leaves'; }

// ---- the shop
// cost = before the pace is added. fx = what each level adds up to in the end. say = how that reads in the shop.
// next = the same in a few words, for the step after the one she has
// The early levels are quick to get. The later ones cost far more than a day's work and also ask for a baker's level, see needs()
const pc = v => Math.round(v * 100) + '%', by = (step, n, then, m) => Array.from({ length: n + m }, (_, i) => +(i < n ? step * (i + 1) : step * n + then * (i + 1 - n)).toFixed(3));
// Every step may only help: nothing here makes customers hurry, bakes burn sooner or trouble bigger
export const UPGRADES = [
  { id: 'oven', name: 'Extra oven', cost: [120, 1100, 6760, 14000], fx: [1, 2, 3, 4], say: v => `${2 + v} ovens in all. The new ones never catch fire, and thaw in one tap`, next: v => `${2 + v} ovens`, icon: 'oven' },
  { id: 'counter', name: 'Longer counter', cost: [200, 3640], fx: [1, 2], say: v => `${v === 1 ? 'A seat' : v + ' seats'} for people who come early. Their clock waits until they are one of the first three`, next: v => `${v} seats`, icon: 'counter' },
  { id: 'heat', name: 'Faster ovens', cost: [100, 340, 1020, 2650, 6240, 8800, 12000, 16000], fx: by(0.1, 5, 0.03, 3), say: v => `Bakes are ready ${pc(v)} sooner, but never burn sooner than before`, next: v => `${pc(v)} sooner`, icon: 'heat' },
  { id: 'bell', name: 'Golden timer', cost: [80, 290, 940, 2450, 5720, 8000, 11000, 15000], fx: by(1, 5, 0.6, 3), say: v => `Bakes stay golden ${v} ${v === 1 ? 'second' : 'seconds'} longer`, icon: 'bell' },
  { id: 'hands', name: 'Steady hands', cost: [90, 310, 1000, 2650, 6240, 8600, 11500, 15500], fx: by(0.09, 5, 0.05, 3), say: v => `Pours and stacks are ${pc(v)} more forgiving`, icon: 'hands' },
  { id: 'chairs', name: 'Comfy chairs', cost: [70, 260, 880, 2350, 5460, 7800, 10500, 14500], fx: by(0.08, 5, 0.06, 3), say: v => `Customers wait ${pc(v)} longer`, icon: 'chairs' },
  { id: 'jar', name: 'Tip jar', cost: [110, 380, 1170, 3060, 7280, 9000, 11500, 14500, 18000, 22000], fx: by(0.1, 5, 0.08, 5), say: v => `Tips are ${pc(v)} bigger, and even a slow order earns a fair one`, next: v => `${pc(v)} bigger`, icon: 'jar' },
  { id: 'sign', name: 'Street sign', cost: [150, 500, 1410, 3470, 7800, 10500, 14000, 18500], fx: [0.04, 0.06, 0.08, 0.09, 0.1, 0.11, 0.12, 0.13], say: (v, n) => `Customers read it first: their clock starts ${n + 1} seconds later, and they pay ${pc(v)} more`, next: (v, n) => `${n + 1} seconds later, and ${pc(v)} more`, icon: 'sign' },
  { id: 'helper', name: 'Kitchen helper', cost: [500, 1880, 6760, 11000, 17000], fx: [0.2, 0.4, 0.6, 0.7, 0.8], say: v => `Lifts ${pc(v)} of forgotten bakes just in time, or keeps them warm while your plates are full`, next: v => `${pc(v)} of forgotten bakes`, icon: 'helper' },
  { id: 'case', name: 'Glass display', cost: [260, 700, 1700, 3600, 6500, 10000, 15000, 21000], fx: by(0.03, 8, 0, 0), say: v => `Every treat sells for ${pc(v)} more`, icon: 'case' },
  { id: 'cook', name: "Grandma's cookbook", cost: [180, 560, 1500, 3600, 7500, 13000], fx: by(0.04, 6, 0, 0), say: v => `Every shift teaches ${pc(v)} more XP`, icon: 'cook' },
  { id: 'radio', name: 'Kitchen radio', cost: [220, 800, 2200, 5200, 10500], fx: [0.02, 0.03, 0.04, 0.05, 0.06], say: (v, n) => `Everyone's clock runs ${n * 3}% slower, and each great order cheers them up by ${pc(v)}`, next: (v, n) => `${n * 3}% slower, and cheered up by ${pc(v)}`, icon: 'radio' },
  { id: 'alarm', name: 'Smoke alarm', cost: [160, 700, 2400, 6500], fx: by(1.5, 4, 0, 0), say: (v, n) => `Fires start ${v} seconds later, go out in ${7 - n} taps, and scare people ${n * 25}% less`, next: (v, n) => `${v} seconds later, ${7 - n} taps, ${n * 25}% less scary`, icon: 'alarm' },
  { id: 'pantry', name: 'Tidy pantry', cost: [120, 520, 1700, 4600], fx: by(0.15, 4, 0, 0), say: v => `Mistakes and fires cost ${pc(v)} less`, icon: 'pantry' },
  { id: 'van', name: 'Delivery van', cost: [400, 1400, 4200, 9800], fx: by(0.15, 4, 0, 0), say: (v, n) => `Catering pays a ${pc(v)} bigger bonus, and the driver waits ${n * 10}% longer`, next: (v, n) => `${pc(v)} bigger, ${n * 10}% longer`, icon: 'van' },
  { id: 'spare', name: 'Spare heart', cost: [2800, 12500], fx: [1, 2], say: v => `${v} more ${v === 1 ? 'heart' : 'hearts'} every day. Cozy days do not need it`, icon: 'spare' },
  { id: 'drawer', name: 'Goodie drawer', cost: [1500, 8500], fx: [1, 2], say: v => `Use ${3 + v} goodies a day`, icon: 'drawer' },
  // for bakers who have nearly everything. lvl = the baker's level that each step asks for
  { id: 'tray', name: 'Sample tray', late: 1, lvl: [36, 48, 62], cost: [16000, 21000, 28000], fx: [0.2, 0.35, 0.5], say: v => `Whoever is first in line gets a nibble, and their clock runs ${pc(v)} slower`, next: v => `${pc(v)} slower`, icon: 'tray' },
  { id: 'wrap', name: 'Ribbon station', late: 1, lvl: [38, 51, 66], cost: [16500, 22000, 29000], fx: [0.3, 0.5, 0.7], say: v => `After the first treat of a bigger order, the clock runs ${pc(v)} slower while you make the rest`, next: v => `${pc(v)} slower`, icon: 'wrap' },
  { id: 'dust', name: 'Sugar shaker', late: 1, lvl: [41, 55, 70], cost: [17000, 23000, 30000], fx: [2, 4, 6], say: v => `Saves the first ${v} bakes a day that come out too dark. A little sugar, and they are perfect`, next: v => `the first ${v} bakes`, icon: 'dust' },
  { id: 'book', name: 'Guest book', late: 1, lvl: [44, 59], cost: [18000, 24000], fx: [1, 2], say: v => `Every happy visit counts ${v === 1 ? 'one' : 'two'} extra towards a friendship`, next: v => `${v} extra`, icon: 'book' },
  { id: 'cheer', name: 'Party bell', late: 1, lvl: [47, 63, 78], cost: [19000, 25000, 32000], fx: [0.15, 0.22, 0.3], say: v => `Rings after every 5 great orders in a row, and cheers up everyone waiting by ${pc(v)}`, next: v => `cheers them up by ${pc(v)}`, icon: 'cheer' },
  { id: 'tools', name: 'Toolbox', late: 1, lvl: [50, 68], cost: [20000, 27000], fx: [1, 2], say: v => `Power cuts, thieves and ice take ${v} ${v === 1 ? 'tap' : 'taps'} less, and other trouble does ${v * 20}% less harm`, next: v => `${v} taps less, ${v * 20}% less harm`, icon: 'tools' },
  { id: 'lane', name: 'Express lane', late: 1, lvl: [54, 72, 86], cost: [21000, 28000, 35000], fx: [0.15, 0.3, 0.45], say: v => `Anyone who orders just one treat tips ${pc(v)} more`, next: v => `${pc(v)} more`, icon: 'lane' },
  { id: 'luck', name: 'Lucky cherry jar', late: 1, lvl: [58, 75, 90], cost: [22000, 30000, 38000], fx: [0.04, 0.07, 0.1], say: v => `${pc(v)} of great orders bring luck and pay double`, next: v => `${pc(v)} of great orders`, icon: 'luck' },
];
export const up = id => S.up[id] || 0;
export const fx = id => UPGRADES.find(u => u.id === id).fx[up(id) - 1] || 0;
// One price list for everybody, whatever the pace: otherwise somebody could switch to an easy pace just to go shopping
export const price = n => Math.round(n * MARKUP);
export const costOf = u => (up(u.id) < u.cost.length ? u.cost[up(u.id)] : 0);
// the baker's level that the next step asks for
export const needs = u => u.lvl ? u.lvl[up(u.id)] || 0 : [[20000, 34], [14500, 30], [11500, 26], [9500, 22], [7500, 18], [5000, 14], [3000, 10], [2000, 7]].find(q => (u.cost[up(u.id)] || 0) >= q[0])?.[1] || 0;
export const canBuy = u => !!costOf(u) && S.lvl >= needs(u) && S.coins >= costOf(u);
export function buyUp(u) { if (!canBuy(u)) return false; S.coins -= costOf(u); S.up[u.id] = up(u.id) + 1; save(); return true; }
export const DECO = {
  wall: { name: 'Wallpaper', list: [['Blush stripes', 0], ['Cherry print', 180], ['Mint gingham', 260], ['Sky polka dots', 380], ['Lavender hearts', 520], ['Midnight stars', 2500], ['Climbing roses', 8000]] },
  awning: { name: 'Awning', list: [['Cherry red', 0], ['Pistachio', 160], ['Sunshine', 240], ['Blueberry', 340], ['Lilac', 480], ['Rainbow', 3000], ['Sea breeze', 7000]] },
  counter: { name: 'Counter', list: [['Rosewood', 0], ['White marble', 220], ['Teal tile', 320], ['Butter yellow', 420], ['Chocolate bar', 1400], ['Royal gold', 6000], ['Rose quartz', 12000]] },
  lights: { name: 'Lights', list: [['Paper lamps', 0], ['Fairy lights', 200], ['Heart lamps', 360], ['Cherry lamps', 540], ['Star garland', 1500], ['Crystal drops', 4000], ['Toadstool lamps', 9000]] },
  plant: { name: 'Shelf corner', list: [['Bread basket', 0], ['Tulips', 140], ['Cookie jars', 260], ['Gumball machine', 440], ['Teapots', 600], ['Sleeping cat', 3500], ['Ship in a bottle', 15000]] },
  // these cannot be bought: each is won in its own week, in the order of RULES in week.js
  prize: { name: 'Window sill', won: true, list: [['Nothing', 0], ...['Chocolate fountain', 'Kissing swans', 'Pink flamingo', 'Little brass stove', 'Strawberry pot', 'Goldfish bowl', 'Cuckoo clock', 'Sprinkle globe', 'Lava lamp', 'Crystal heart', 'Tiny giraffe', 'Little cactus'].map(n => [n, null])] },
};
export const charm = () => Object.values(S.own).reduce((n, a) => n + Object.keys(a).length, 0);
export const eq = slot => S.deco[slot] || 0;

// XP arrives as { source: amount } so the level screen can show where it came from.
export const XP_FROM = { bake: ['Treats baked', '7 for every order you get right'], skill: ['Baking skill', 'Up to 6 more for a perfect treat'], fancy: ['Fancy recipes', 'Pricier treats teach you more'], stars: ['Day stars', '8 for each star at closing time'], goal: ['Daily goals', '15 for each goal you reach'], story: ['Customer stories', '30 or more for every chapter'], contest: ['Baking contests', 'A big prize for each contest you win'], week: ['Weekly challenges', 'A prize for every week you win'] };
export const xpTotal = () => { let n = S.xp; for (let l = 1; l < S.lvl; l++) n += xpNeed(l); return n; };
export function addXp(by) {
  let sum = 0; for (const k in by) { const v = Math.round(by[k]) || 0; sum += v; S.xpBy[k] = (S.xpBy[k] || 0) + v; }
  S.xp += sum; const ups = [];
  while (S.xp >= xpNeed(S.lvl)) { S.xp -= xpNeed(S.lvl); S.lvl++; ups.push(S.lvl); S.coins += 25 + S.lvl * 5; }
  return ups;
}
const named = t => t && [t[0], (S.me.sex === 'm' && t[2]) || t[1]];
export const nextTitle = l => named(TITLES.find(t => t[0] > l));
const TITLES = [[1, 'Apron Newbie'], [3, 'Cookie Cadet'], [5, 'Donut Dynamo'], [8, 'Pie Pro'], [11, 'Sundae Star'], [14, 'Pastry Prodigy'], [18, 'Bread Whisperer'], [22, 'Macaron Maven'], [27, 'Cake Architect'], [32, 'Sugar Sorceress', 'Sugar Sorcerer'], [38, 'Frosting Royalty'], [44, 'Bakery Legend'], [50, 'Queen of Cherry Cakes', 'King of Cherry Cakes'], [75, 'Grand Queen of Cherry Cakes', 'Grand King of Cherry Cakes'],
  // the long way around, and never a step down from Grand Queen: the rooftop, the reef, the fairy tale, the red caps and the ship
  [79, 'Queen of the Rooftops', 'King of the Rooftops'], [83, 'Star of the Skyline'], [88, 'Mermaid of the Mixing Bowl', 'Merman of the Mixing Bowl'], [93, 'Queen of the Coral Palace', 'King of the Coral Palace'], [99, 'Fairy Godmother of Pie', 'Fairy Godfather of Pie'], [106, 'Keeper of the Dragon Fire'],
  [114, 'High Queen of the Red Caps', 'High King of the Red Caps'], [124, 'Woodland Enchantress', 'Woodland Enchanter'], [137, 'Captain of All Sweets'], [153, 'Sea Queen of Sprinkles', 'Sea King of Sprinkles'], [174, 'Grand Admiral of Cakes'], [200, 'Empress of Every Oven', 'Emperor of Every Oven']];
// every title from the first to the last, as [level, name], for the level page
export const titles = () => TITLES.map(named);
export const title = l => named(TITLES.filter(t => t[0] <= l).pop())[1];
