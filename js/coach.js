// Pip, a small cherry with opinions. Whenever something is new, Pip stops the clock, lights up the part that matters and explains it, once.
import { S, save } from './store.js';
import { ell, curve, sprite, INK } from './draw.js';
import { sfx } from './audio.js';
import { CHALLENGES } from './challenges.js';
import { TOWNS } from './towns.js';
import { NEW } from './shops.js';

export const TIPS = {
  ticket: ['This is the order', "I'm Pip! I'll show you around. Up here is the ticket: exactly what your customer wants, and how many of each."],
  base: ['What are we making?', 'Everything starts here. Pick the kind of treat that is on the ticket.'],
  a: ['Any jar you like', 'These shelves hold everything in the kitchen. Nobody stops you from grabbing the wrong jar, so match the ticket!'],
  oven: ['Into the oven', 'Looks good! Tap the oven button and it bakes by itself. You can start something else meanwhile.'],
  lift: ['Ready!', 'Tap the oven to take it out. Leave it too long and it burns.'],
  b: ['Time for frosting', 'Pick the flavor on the ticket, then swirl your finger round and round on the cupcake.'],
  t: ['Toppings go anywhere', 'Pick a topping, then tap the spots where you want it. Put on as many as the ticket says.'],
  serve: ['Hand it over', 'Happy with it? Tap Serve and it goes to the customer on the ticket.'],
  free: ['Now it is all yours', 'You can put anything on anything. But customers only want what they ordered: a mistake costs money, and a really wrong one gets sent back.'],
  hearts: ['These are your hearts', 'Lose one when an order is sent back or somebody walks out. Lose them all and the shop closes early and the day has to be done again.'],
  park: ['Need a hand free?', 'Tap an empty plate to set something aside. Tap it again to pick it back up. Three things fit.'],
  bin: ['Oops button', 'Made the wrong thing? The bin gets rid of it. It costs a few coins in ingredients, but less than an unhappy customer.'],
  goodies: ['Your goodie bag', 'Here is what you bought under Goodies. Tap the bag and pick one: the clock stops while you choose. You can use a few every day.'],
  goodshop: ['Goodies!', 'Little helpers for busy days, like freezing time. Each one works once, and they work on ordinary days and in Endless Rush.'],
  chips: ['Somebody is picky!', 'Red notes are special requests, like NO sprinkles or DOUBLE cherries. The picture shows it too. Read before you bake!'],
  rush: ['Rush hour!', 'Customers come in much faster for a while. Keep every oven busy, and look at who is running out of patience first.'],
  smoke: ['It is burning!', 'Smoke means it stayed in too long. Take it out right now.'],
  fire: ['FIRE!', 'Something was left in too long. Tap the flames as fast as you can to put them out, before they spread to the next oven!'],
  cater: ['A catering box', 'The driver needs several of the same treat. Get every one right in time and the whole box pays extra.'],
  dark: ['Power cut!', 'The ovens stop when the lights go out. Tap the glowing fuse box a few times to switch the power back on.'],
  critic: ['The food critic is here', 'She is very hard to please. A great treat pays triple and lifts your rating. A bad one makes the papers.'],
  tale: ['A special order', 'This one is part of a story. Make it as well as you can: when it turns out great, you will find out what happens next.'],
  gull: ['Shoo, seagull!', 'They love a treat that is sitting on a plate. Tap the bird three times before it flies off with your baking!'],
  frost: ['The ovens froze!', 'Everything inside stops baking. Tap the ice on each oven until it cracks.'],
  parade: ['The dragon parade!', 'Your customers would rather watch than wait. Bang the gong until it glows, and they will remember why they came.'],
  ufo: ['Look out, tiny thief!', 'That little saucer beams up treats from your plates. Tap it three times to send it home hungry.'],
  rocks: ['Asteroids!', 'Tap every rock before it lands! They rattle customers and knock treats right out of the oven. Big ones take two taps, and golden ones are full of coins.'],
  stickers: ['Your sticker book', 'You earn stickers for clever things, brave things and very silly things. Open the book to peel the new ones: every sticker pays coins!'],
  tales: ['Customer stories', 'Your regulars have lives of their own. Be kind to them, and at closing time you may find out more.'],
  travel: ['Where to next?', 'Finish every day and every story in one shop, and the road to the next one opens. There are ' + TOWNS.length + ' shops in all, and some of them are very far away.'],
  map: ['Your map', 'Every day you work is a stop on the road, with the stars you got. Tap a stop to see how that day went.'],
  goals: ['Bonus goals', 'Every day has three. They get a tick as you finish them, and each one pays extra at closing time.'],
  shop: ['You have coins!', 'Spend them here: more ovens, faster ovens, patient customers, and pretty things for the shop.'],
  rush4: ['Endless Rush is open', 'No closing time, and it keeps getting faster. How many can you serve before you lose three hearts?'],
  test: ['Your test kitchen', 'In the recipe book you can now build anything at all, as tall as you like, and put it on the menu.'],
  contest: ['The baking contest', 'You have been invited! Every contest is a different challenge with its own rules, and there are ' + CHALLENGES.length + ' of them, ten in every shop. Win one and its prize is yours.'],
  fair: ['Contests right here', 'This place has ten baking contests of its own, with tricks you will not see anywhere else. A new one opens every two days!'],
  pet: ['Somebody is in that box!', 'It followed you home, and it is looking for a place to nap. Tap the box to see who wants to move in.'],
  petcoin: ['Look what it found!', 'Your pet went looking and found something shiny. Tap it before it falls asleep again, and the coins are yours.'],
  week: ["This week's challenge", 'Every Monday there is a new special rule, and a decoration you can only win that week. It does not use up a day, and you can try as often as you like.'],
  album: ['Your photo album', 'Photos of your bakes live here. Pick a scene, get in the picture, and text it to somebody hungry.'],
  secret: ['Psst! Secret recipes', 'There are recipes nobody wrote down. The riddles are under Secrets in the recipe book. Solve one in the test kitchen and it is yours!'],
  stack: ['Build it up', 'Pick a sponge and tap when it is right above the cake. Use Filling between the layers. There is no limit, but a crooked tower falls!'],
};
// every contest is new, so every contest is explained
for (const b of NEW) for (const k in b.hazards) TIPS[k] = b.hazards[k].tip;
for (const C of CHALLENGES) { const say = typeof C.how === 'string' ? C.how : C.gist; TIPS['ch_' + C.id] = [C.name, `${C.rule}${/[.!?]$/.test(C.rule) ? '' : '.'} ${say}${/[.!?]$/.test(say) ? '' : '.'} The judges mark: ${C.marks.map(m => m[0]).join(', ')}.`]; }
// the first time each kind of treat is made
const HOW = {
  cookie: ['Cookies', 'Tap out balls of dough. More balls make a bigger cookie, so check the number on the ticket. Bake, then decorate.'], drink: ['Drinks', 'Choose a glass or a mug, hold to pour up to the pink line, then swirl on whipped cream.'],
  donut: ['Donuts', 'Hold your finger on the dough, slide the cutter to the middle and let go. Where you let go is where it cuts! Then fry it, dunk it in glaze and add the toppings.'], layer: ['Layer cakes', 'Bake a sponge, then stack more on top as it swings past. The ticket says how many layers. Then rub on the frosting.'],
  pie: ['Pies', 'Pour the filling, then swipe four times for the pastry strips. Bake it, then decorate.'], sundae: ['Sundaes', 'Drop scoops one by one, as many as the ticket says. Then drizzle the sauce. No oven needed.'],
  pastry: ['Pastries', 'Roll the dough flat, add the filling, choose how to fold it, and bake.'], bread: ['Breads', 'Pick a dough, knead it well, choose the shape, slash the top three times, and bake.'], macaron: ['Macarons', 'Pipe three shells, bake, then filling, shell, filling, shell. They can go as high as you want.'],
  cakepop: ['Cake pops', 'Fill the round mold and bake it. Hold the stick over the middle of the ball and slide straight down. Then hold to dunk it, let go near the pink line, and decorate.'],
  waffle: ['Waffles', 'Pour the batter on the iron up to the pink line and let it cook. Then slide your finger all over the waffle until every little pocket is full of sauce.'],
  pretzel: ['Pretzels', 'Pick a dough and roll it out side to side. Then put your finger on the big dot and follow the dotted line to twist it. Bake it, dip it, and decorate.'],
  brownie: ['Brownies', 'Fill the square pan up to the pink line and bake it. Then slice it with your finger: one swipe down, one swipe across. Spread the icing on all four squares and decorate.'],
  muffin: ['Muffins', 'Fill the case up to the pink line and drop berries, nuts or chocolate right into the batter. Bake it, then add a glaze and crumbs.'],
  pancake: ['Pancakes', 'Pour to the pink line, then use the griddle. Full of bubbles? Tap it and flick up to flip it! Cook the other side, then stack as high as the order says.'],
  tart: ['Toaster tarts', 'Rub to spread the filling, tap for the lid, then run your finger along the edge to press it shut. Catch it when it pops up! Keep the icing off the edge.'],
};
for (const k in HOW) TIPS['how_' + k] = HOW[k];

export function pip(c, x, y, s, talk = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  curve(c, 0, -26, 4, -44, 22, -50, '#5f8a3a', 5); ell(c, 30, -48, 13, 6.5, '#74a848', -0.35); ell(c, 0, 34, 24, 5, 'rgba(67,18,31,.18)'); ell(c, 0, 3, 33, 31, '#a51f3b'); ell(c, -1, 0, 32, 30, '#e0405b'); ell(c, -13, -14, 9, 6, '#ff9db0', -0.6);
  for (const q of [-11, 11]) { ell(c, q, 0, 5, 6.4, INK); ell(c, q + 1.6, -2, 1.9, 2.3, '#fff'); ell(c, q * 1.75, 9, 5, 3.2, '#ff8fa3'); } c.beginPath(); c.moveTo(-6, 8); c.quadraticCurveTo(0, 16 + talk * 4, 6, 8); c.closePath(); c.fillStyle = '#7a1026'; c.fill();
  for (const q of [-1, 1]) { ell(c, q * 34, 8, 6, 5, '#e0405b'); ell(c, q * 11, 33, 7, 4, '#a51f3b'); }
  c.strokeStyle = INK; c.lineWidth = 3; for (const [a, b, r, h] of [[-13, -33, 9, 8], [1, -38, 11, 10], [-6, -31, 14, 7]]) { ell(c, a, b, r, h); c.stroke(); } for (const [a, b, r, h] of [[-13, -33, 9, 8], [1, -38, 11, 10], [-6, -31, 14, 7]]) ell(c, a, b, r, h, '#fff'); c.restore();
}
export const pipPic = (z = 92) => sprite(z, z, 3, c => pip(c, z * 0.46, z * 0.62, z / 108, 1));

const queue = []; let open = null; export const coaching = () => !!open;
// spot: a DOM element, or { x, y, w, h } in pixels of the stage. done runs when she taps on.
export function tip(id, spot, done = () => {}) {
  if (S.seen['t_' + id] || !TIPS[id]) return done(); S.seen['t_' + id] = 1; save(); queue.push([id, spot, done]); if (!open) next();
}
export function hush() { queue.length = 0; open?.remove(); open = null; }
function next() {
  const q = queue.shift(); if (!q) return; const [id, spot, done] = q, [title, body] = TIPS[id], stage = document.getElementById('stage'), box = stage.getBoundingClientRect(), v = document.createElement('div'); v.className = 'coach'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true');
  let r = spot instanceof Element ? spot.getBoundingClientRect() : null; r = r ? { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height } : spot; const pad = 6, low = r && r.y + r.h / 2 > box.height / 2;
  v.innerHTML = `${r ? `<i class="hole" style="left:${Math.max(2, r.x - pad)}px;top:${Math.max(2, r.y - pad)}px;width:${Math.min(box.width - 4, r.w + pad * 2)}px;height:${r.h + pad * 2}px"></i>` : '<i class="hole none"></i>'}<div class="say" style="${!r ? 'top:32%' : low ? `bottom:${Math.min(box.height * 0.62, box.height - r.y + 26)}px` : `top:${Math.min(box.height * 0.62, r.y + r.h + 26)}px`}"><div class="pip"></div><div class="bub"><h2>${title}</h2><p>${body}</p><button class="btn sun">${id === 'fire' ? 'On it!' : 'Got it'}</button></div></div>`;
  v.querySelector('.pip').append(pipPic()); stage.append(v); open = v; sfx('pip'); const go = v.querySelector('button'); go.onclick = () => { sfx('tap'); v.remove(); open = null; done(); if (!open) next(); };
}
