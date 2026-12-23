// Everything that is remembered between visits, kept on the phone only.
import { RECIPES, LOCALS, CATS, FLAVORS, TOPPINGS } from './recipes.js';
import { GUESTS, TOWNIES, HAIR, SKIN, ANIMALS, RARE } from './people.js';
import { rnd } from './draw.js';
import { SECRETS } from './secrets.js';

const KEY = 'cherry-cakes-v1';
export const fresh = () => ({ was: 0,
  v: 1, coins: 40, xp: 0, lvl: 1, day: 1, up: {}, own: {}, deco: {}, rec: {}, met: {}, rep: 4, learn: 0, contest: {}, custom: [], lastGuests: [],
  read: [], pending: null, xpBy: {}, lastXp: 0, gift: { last: '', streak: 0 }, best: 0, seen: {}, total: { served: 0, perfect: 0, combo: 0, coins: 0 },
  set: { music: true, sfx: true, pace: 'lively', calm: false, song: '' },
  me: { skin: 1, hair: 'pony', hairC: 'b', apron: 'c', sex: 'f', hat: 'chef', beard: '' },
  personal: null, giftHash: '', dates: {},
  town: 'home', trips: {}, tally: {}, stick: {}, pages: {}, tale: {}, taleDay: 0, taleN: 0, famDay: 0, done: 0,
  pet: { kind: '', name: '', fur: '', wear: '', from: '', own: {}, got: {}, kept: {} }, week: { no: 0, won: 0, best: 0 }, secret: {}, album: [],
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
function migrate(s, d) { if (!('was' in d)) s.was = d.lvl | 0; s.custom = (Array.isArray(s.custom) ? s.custom : []).filter(okRecipe); s.rep = Math.max(1, Math.min(5, Number(s.rep) || 4)); s.learn = Math.max(0, s.learn | 0); for (const k of ['trips', 'tally', 'stick', 'pages', 'tale', 'secret', 'own', 'deco']) if (!s[k] || typeof s[k] !== 'object') s[k] = {}; if (s.town !== 'home' && !(['sea', 'china', 'snow', 'space'].includes(s.town) && s.trips[s.town])) s.town = 'home'; for (const k in s.trips) { const q = s.trips[k]; if (!q || typeof q !== 'object') delete s.trips[k]; else { q.days = Math.max(0, q.days | 0); q.stars = Math.max(0, q.stars | 0); } } for (const k in s.tale) if (!s.tale[k] || typeof s.tale[k] !== 'object') delete s.tale[k]; if (!s.trips[s.town] && s.town !== 'home') s.town = 'home'; s.tally.combo = Math.max(s.tally.combo || 0, s.total?.combo || 0); { const q = fresh(), w = s.week, p = s.pet; if (!w || typeof w !== 'object') s.week = q.week; else for (const k of ['no', 'won', 'best']) w[k] = w[k] | 0; if (!p || typeof p !== 'object' || (p.kind && !ANIMALS.includes(p.kind) && !Object.hasOwn(RARE, p.kind))) s.pet = q.pet; else { if (!/^#[0-9a-f]{6}$/i.test(p.fur)) p.fur = '#e8a04c'; p.name = str(p.name, 16); if (!p.own || typeof p.own !== 'object') p.own = {}; if (p.wear && !p.own[p.wear]) p.wear = ''; for (const k of ['got', 'kept']) if (!p[k] || typeof p[k] !== 'object') p[k] = {}; if (Object.hasOwn(RARE, p.kind)) p.got[p.kind] = 1; for (const k in p.kept) { const v = p.kept[k]; if (!v || typeof v !== 'object' || !/^#[0-9a-f]{6}$/i.test(v.fur) || !str(v.name, 16)) delete p.kept[k]; else v.name = str(v.name, 16); } } } s.album = (Array.isArray(s.album) ? s.album : []).filter(okPhoto).slice(0, 40); if (d.notes && !d.read) s.read = (s.personal?.notes || []).slice(0, d.notes).map(mark); return s; }
// a picture is kept as what was baked, not as an image, so an album takes hardly any room
// (these are functions, not constants, because the save is read while this file is still loading)
function paint(k) { return !k || Object.hasOwn(FLAVORS, k) || /^#[0-9a-f]{6}$/i.test(k); }
function nums(q, ...K) { return K.every(k => Number.isFinite(q[k])); }
function okPhoto(a) { const r = a?.r, p = a?.p; return !!(r && p && Object.hasOwn(CATS, r.cat) && typeof a.name === 'string' && paint(r.a) && paint(r.b) && paint(r.crust) && Array.isArray(p.put) && p.put.every(q => q && Object.hasOwn(TOPPINGS, q.k) && nums(q, 'x', 'y')) && (!p.lay || (Array.isArray(p.lay) && p.lay.every(q => q && paint(q.k) && paint(q.f) && nums(q, 'x'))))); }
function okRecipe(r) {
  const fl = k => !k || k in FLAVORS, o = r?.spec; if (!r || !CATS[r.cat] || !fl(r.a) || !fl(r.b) || (r.t && !TOPPINGS[r.t]) || typeof r.name !== 'string' || !(r.price > 0)) return false;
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
export function wipe(keepPersonal = true) { const p = S.personal, h = S.giftHash, set = S.set, me = S.me; S = fresh(); S.set = set; S.me = me; if (me.hat === 'gold') me.hat = 'chef'; if (keepPersonal) { S.personal = p; S.giftHash = h; } save(); }

// ---- codes: text people can copy, for backups and for the personal touches
// in small pieces: Safari gives up when a whole album is spread into one call
const chars = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return s; };
export const encode = o => btoa(chars(new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const decode = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.trim().replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
export function restore(code) {
  const d = decode(code);
  if (!d || d.v !== 1 || !['coins', 'lvl', 'xp', 'day'].every(k => Number.isFinite(d[k]) && d[k] >= 0) || d.lvl < 1 || d.lvl > 999) throw new Error('not a save');
  const mine = S.personal, hash = S.giftHash; S = migrate(merge(fresh(), d), d);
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
export const dayNow = () => trip().days + 1;
export const townRank = (id = S.town) => RANKS.filter(n => (S.trips[id]?.stars || 0) >= n).length;
export const localsNow = (id = S.town) => LOCALS.filter(r => r.town === id && r.rank <= townRank(id));
export const recipesNow = () => [...(S.town === 'home' ? [] : localsNow()), ...RECIPES.filter(r => r.lvl <= S.lvl)];
export const recipeById = id => RECIPES.find(r => r.id === id) || LOCALS.find(r => r.id === id) || SECRETS.find(r => r.id === id) || S.custom.find(r => r.id === id);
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
export const UPGRADES = [
  { id: 'oven', name: 'Extra oven', text: 'Bake one more thing at once', cost: [120, 1100, 6760], icon: 'oven' },
  { id: 'counter', name: 'Longer counter', text: 'Room for one more customer', cost: [200, 3640], icon: 'counter' },
  { id: 'heat', name: 'Faster ovens', text: 'Everything bakes 10% quicker', cost: [100, 340, 1020, 2650, 6240], icon: 'heat' },
  { id: 'bell', name: 'Golden timer', text: 'Bakes stay golden longer', cost: [80, 290, 940, 2450, 5720], icon: 'bell' },
  { id: 'hands', name: 'Steady hands', text: 'Pours and stacks are more forgiving', cost: [90, 310, 1000, 2650, 6240], icon: 'hands' },
  { id: 'chairs', name: 'Comfy chairs', text: 'Customers wait 8% longer', cost: [70, 260, 880, 2350, 5460], icon: 'chairs' },
  { id: 'jar', name: 'Tip jar', text: 'Tips are 10% bigger', cost: [110, 380, 1170, 3060, 7280], icon: 'jar' },
  { id: 'sign', name: 'Street sign', text: 'More customers every day', cost: [150, 500, 1410, 3470, 7800], icon: 'sign' },
  { id: 'helper', name: 'Kitchen helper', text: 'Sometimes lifts a bake just in time', cost: [500, 1880, 6760], icon: 'helper' },
];
export const up = id => S.up[id] || 0;
export const DECO = {
  wall: { name: 'Wallpaper', list: [['Blush stripes', 0], ['Cherry print', 180], ['Mint gingham', 260], ['Sky polka dots', 380], ['Lavender hearts', 520], ['Midnight stars', 2500]] },
  awning: { name: 'Awning', list: [['Cherry red', 0], ['Pistachio', 160], ['Sunshine', 240], ['Blueberry', 340], ['Lilac', 480], ['Rainbow', 3000]] },
  counter: { name: 'Counter', list: [['Rosewood', 0], ['White marble', 220], ['Teal tile', 320], ['Butter yellow', 420], ['Chocolate bar', 1400], ['Royal gold', 6000]] },
  lights: { name: 'Lights', list: [['Paper lamps', 0], ['Fairy lights', 200], ['Heart lamps', 360], ['Cherry lamps', 540], ['Star garland', 1500], ['Crystal drops', 4000]] },
  plant: { name: 'Shelf corner', list: [['Bread basket', 0], ['Tulips', 140], ['Cookie jars', 260], ['Gumball machine', 440], ['Teapots', 600], ['Sleeping cat', 3500]] },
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
const TITLES = [[1, 'Apron Newbie'], [3, 'Cookie Cadet'], [5, 'Donut Dynamo'], [8, 'Pie Pro'], [11, 'Sundae Star'], [14, 'Pastry Prodigy'], [18, 'Bread Whisperer'], [22, 'Macaron Maven'], [27, 'Cake Architect'], [32, 'Sugar Sorceress', 'Sugar Sorcerer'], [38, 'Frosting Royalty'], [44, 'Bakery Legend'], [50, 'Queen of Cherry Cakes', 'King of Cherry Cakes'], [75, 'Grand Queen of Cherry Cakes', 'Grand King of Cherry Cakes']];
export const title = l => named(TITLES.filter(t => t[0] <= l).pop())[1];
