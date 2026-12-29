// The weekly challenge: a shift with one special rule, and a decoration for the window sill that can only be won that week.
// To add one, add a row to RULES and draw its prize in scene.js (sill). The order is also the order of the prizes in saves, so add at the end.
import { RECIPES, CATS } from './recipes.js';
import { S, addXp, tally } from './store.js';

export const OPENS = 5;
const has = (...L) => { const s = new Set(L); return r => s.has(r.a) || s.has(r.b) || s.has(r.t) || s.has(r.m); }, kinds = (...L) => r => L.includes(r.cat);
// share = how much of the day's crowd has to go home happy. fits = what may be on the menu. The rest are read by shift.js
export const RULES = [
  { id: 'choc', name: 'Chocolate Week', prize: 'Chocolate fountain', text: 'Everyone wants chocolate. Nothing but chocolate.', share: 0.85, fits: has('choc', 'fudge', 'cocoa', 'csprink', 'chip', 'flk', 'pbcup', 'cdriz') },
  { id: 'twins', name: 'Twins Week', prize: 'Kissing swans', text: 'Everybody orders two, and the two have to match.', share: 0.95, twins: true },
  { id: 'pink', name: 'Pink Week', prize: 'Pink flamingo', text: 'If it is not pink, nobody wants it.', share: 0.85, fits: has('straw', 'bubble', 'rose', 'cotton', 'guava', 'melon', 'rasp', 'rhu', 'lychee', 'heart', 'jbean', 'pdriz') },
  { id: 'oven', name: 'One-Oven Week', prize: 'Little brass stove', text: 'Every oven but one is out for repair. Plan ahead!', share: 0.65, ovens: 1 },
  { id: 'berry', name: 'Berry Week', prize: 'Strawberry pot', text: 'The berries are ripe, and everyone wants them in something.', share: 0.85, fits: has('cherry', 'straw', 'blue', 'rasp', 'black', 'cran') },
  { id: 'critters', name: 'Critter Week', prize: 'Goldfish bowl', text: 'Animals only. Mind the tails!', share: 0.85, animals: true },
  { id: 'tea', name: 'Tea Party Week', prize: 'Cuckoo clock', text: 'Drinks and cookies, as fast as you can make them.', share: 1.05, fits: kinds('drink', 'cookie') },
  { id: 'double', name: 'Double Topping Week', prize: 'Sprinkle globe', text: 'Twice the toppings on every single order.', share: 0.65, double: true, fits: r => !!r.t },
  { id: 'hot', name: 'Hot Oven Week', prize: 'Lava lamp', text: 'The ovens run fast this week. Blink and it burns.', share: 0.8, hot: 0.55, fits: r => CATS[r.cat].bake > 0 },
  { id: 'glass', name: 'Glass Heart Week', prize: 'Crystal heart', text: 'You get one heart. One mistake and the doors close.', share: 0.4, lives: 1 },
  { id: 'tall', name: 'Sky-High Week', prize: 'Tiny giraffe', text: 'Cakes, sundaes, macarons and pancakes, and everyone wants them two taller.', share: 0.6, tall: 2, fits: kinds('layer', 'sundae', 'macaron', 'pancake') },
  { id: 'plain', name: 'Plain Week', prize: 'Little cactus', text: 'No toppings on anything. Hands off the sprinkles!', share: 1, plain: true, fits: r => !['bread', 'pastry'].includes(r.cat) },
];
// weeks run from Monday to Sunday, wherever she is
const dayNo = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + 3;
export const weekNo = d => Math.floor(dayNo(d) / 7);
export const daysLeft = d => 7 - (dayNo(d) % 7);
const FIRST = 2973, turn = n => ((n - FIRST) % RULES.length + RULES.length) % RULES.length;
export const ruleOf = n => RULES[turn(n)];
export const thisWeek = () => ruleOf(weekNo());
export const open = () => S.lvl >= OPENS && S.learn >= 3;
export const wonNow = () => S.week.no === weekNo() && !!S.week.won;
export const owned = i => !!S.own.prize?.[i + 1];
// the Monday on which a prize can be won again
export function returns(i) { const now = weekNo(); let n = now; while (turn(n) !== i) n++; return n === now ? null : new Date(1970, 0, 1 + n * 7 - 3); }
export const when = d => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
// what may be ordered. Beginners borrow a few recipes from later levels, so there is always enough to choose from
export function weekMenu(rule, list) {
  const ok = rule.fits || (() => true), L = list.filter(ok); if (L.length >= 5) return L;
  const more = RECIPES.filter(r => ok(r) && CATS[r.cat].lvl <= S.lvl && !L.includes(r)).sort((a, b) => a.lvl - b.lvl); return [...L, ...more.slice(0, 5 - L.length)];
}
export const prizeCoins = () => 100 + S.lvl * 12;
// the shift is over: did it work, and what does she get? Reaching the goal counts, however the shift ends
export function settle({ no, n, need }) {
  const rule = ruleOf(no), i = RULES.indexOf(rule), ok = n >= need, out = { rule, i, n, need, ok, first: false, again: false, coins: 0, ups: [] };
  if (S.week.no !== no) S.week = { no, won: 0, best: 0 }; S.week.best = Math.max(S.week.best, n);
  if (ok && !S.week.won) { S.week.won = 1; tally('weeks'); out.first = true; out.again = owned(i); out.coins = prizeCoins() * (out.again ? 2 : 1); S.coins += out.coins; S.total.coins += out.coins; if (!out.again) { (S.own.prize ||= {})[i + 1] = 1; S.deco.prize = i + 1; } out.ups = addXp({ week: 60 + S.lvl * 6 }); }
  return out;
}
// what has to be remembered about a shift for that
export const score = s => ({ no: s.weekNo, n: s.stat.week, need: s.plan.goals[0].n });
