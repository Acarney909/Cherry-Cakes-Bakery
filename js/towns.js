// The shops, in the order they open. The first five are here, the others are in js/shops/. Each has its own days to work through, a look, a tune, a dozen recipes (recipes.js, LOCAL),
// a dozen locals (people.js, TOWNIES), at least three stories (stories.js) and trouble that only happens there.
// The next one opens when every day and every story of the one before it is done.
import { S, townRank, RANKS, trip } from './store.js';
import { STORIES, finished } from './stories.js';
import { NEW } from './shops.js';

// in = where something happens (She will come in tomorrow ...). the = the name inside a sentence, when that is not the plain name
export const TOWNS = [
  { id: 'home', name: 'Cherry Cakes', in: 'at Cherry Cakes', shop: 'Bakery', days: 30, text: 'Where it all began. More than two hundred recipes and the whole town at the door.' },
  { id: 'sea', name: 'Seaside', in: 'at the seaside', shop: 'Seaside Shack', days: 20, text: 'Salt air, sandy feet, and seagulls with no manners.', hazard: 'gull', hello: 'Smell that? Salt, sunshine and somebody frying dough. The locals want fizzy blue drinks and anything shaped like a shell. Watch the seagulls!' },
  { id: 'china', name: 'Chinatown', in: 'in Chinatown', shop: 'Lucky Lantern Bakery', days: 20, text: 'Red lanterns, warm buns, and a parade that steals the show.', hazard: 'parade', hello: 'Look at all those lanterns! People here know good tea and better pastry, so bring your best. When the dragon parade goes by, bang the gong or nobody will remember they were hungry.' },
  { id: 'snow', name: 'Arctic', in: 'in the Arctic', the: 'the Arctic', shop: 'Igloo Bakery', days: 20, text: 'Northern lights, hot cocoa, and ovens that freeze solid.', hazard: 'frost', hello: 'Brrr! Up here everyone comes in with red cheeks and wants something warm. When the cold gets in, the ovens freeze. Bring your elbows!' },
  { id: 'space', name: 'Space', in: 'in space', shop: 'Starlight Bakery', days: 20, text: 'Moon cheese, very polite aliens, and one that is not.', hazard: 'ufo rocks', hello: 'We made it! The first bakery on the moon. The aliens have never seen a donut before, and they have so many questions. Keep an eye on that little ship. It likes to help itself.' },
  ...NEW.map(b => ({ ...b.town, hazard: Object.keys(b.hazards || {}).join(' ') })),
];
// the shops of the first journey, from the corner to the moon. The first ending is about these
export const FIRST5 = TOWNS.slice(0, 5);
// and those of the second one, all the way to the cruise ship. What was promised for all ten stays that way, however many shops come after them
export const FIRST10 = TOWNS.slice(0, 10);
export const townOf = id => TOWNS.find(t => t.id === id) || TOWNS[0];
export const inText = t => t.the || t.name;
export const inCaps = t => inText(t).replace(/^t/, 'T');
export const away = () => S.town !== 'home';
export const opened = id => id === 'home' || !!S.trips[id];
export const HAZARDS = Object.fromEntries(TOWNS.filter(t => t.hazard).map(t => [t.id, t.hazard.split(' ')]));
export const tales = id => STORIES.filter(s => (s.town || 'home') === id);
// how far along a shop is
export const progress = id => { const t = townOf(id), L = tales(id); return { days: Math.min(t.days, id === 'home' || S.trips[id] ? trip(id).days : 0), of: t.days, tales: L.filter(finished).length, all: L.length }; };
export const complete = id => { const p = progress(id); return p.days >= p.of && p.tales >= p.all; };
export const before = id => TOWNS[TOWNS.findIndex(t => t.id === id) - 1] || null;
export const after = id => TOWNS[TOWNS.findIndex(t => t.id === id) + 1] || null;
export const canOpen = t => { const b = before(t.id); return !opened(t.id) && !!b && opened(b.id) && complete(b.id); };
// stars still needed for the next pair of recipes, or 0 when the town has no more secrets
export const toNext = id => { const r = townRank(id); return r >= RANKS.length ? 0 : RANKS[r] - (S.trips[id]?.stars || 0); };
export function open(id) { if (!canOpen(townOf(id))) return false; S.trips[id] = { stars: 0, days: 0 }; S.town = id; return true; }
// the number a day had in the whole journey, which decides what kind of day it is (a party, a heatwave, a quiet one)
export const dayOf = (id, i) => TOWNS.slice(0, TOWNS.findIndex(t => t.id === id)).reduce((n, t) => n + t.days, 0) + i + 1;
