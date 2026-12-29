// The shops after Space. Each one is a single file in js/shops/ that brings everything with it: the place, the people, the recipes,
// the tune, stories, contests and its own kind of trouble. The rest of the game only ever asks this file, so nothing else has to know them by name.
// A shop file may import ../draw.js and nothing else. This file comes before all the others and imports no other part of the game.
import roof from './shops/roof.js';
import reef from './shops/reef.js';
import fairy from './shops/fairy.js';
import shroom from './shops/shroom.js';
import cruise from './shops/cruise.js';
import swamp from './shops/swamp.js';
import pastel from './shops/pastel.js';
import candy from './shops/candy.js';
import carnival from './shops/carnival.js';
import tavern from './shops/tavern.js';
import dino from './shops/dino.js';
import love from './shops/love.js';

// in the order they open
export const NEW = [roof, reef, fairy, shroom, cruise, swamp, pastel, candy, carnival, tavern, dino, love];
const by = f => Object.assign({}, ...NEW.map(f)), get = (o, k) => (Object.hasOwn(o, k) ? o[k] : null);
const SHOP = by(b => ({ [b.town.id]: b })), HAZ = by(b => b.hazards || {}), KIND = by(b => Object.fromEntries((b.creature?.kinds || []).map(k => [k, b.creature])));
export const shopOf = id => get(SHOP, id);
// what can go wrong there: see Shift.trial() in shift.js
export const hazardOf = id => get(HAZ, id);
// the drawing of a creature that lives only in one of these shops, by its kind
export const creatureOf = kind => get(KIND, kind);
// a creature, but not one of the animals from around the corner
export const strange = g => g.animal === 'alien' || !!creatureOf(g.animal);
// toppings, flavors and the shapes of toppings from all of them, for recipes.js and art-food.js
export const TOPS = by(b => Object.fromEntries(Object.entries(b.toppings || {}).map(([k, q]) => [k, [q[0], q[1], q[2], 2]]))), TASTES = by(b => b.flavors || {}), DRAWN = by(b => b.shapes || {});
