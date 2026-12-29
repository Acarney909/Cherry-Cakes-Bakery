# Cherry Cakes Bakery

A hands-on bakery game for iPhone. Take orders, pour, swirl, stack and decorate, juggle the ovens through rush hour, and grow the shop.

- A free kitchen: any jar, any amount, any order, cakes as tall as you can balance. Customers judge what you hand over
- Mistakes matter: wrong orders lose tips, bad ones are sent back, hearts run out and the day starts over
- 314 recipes in 17 categories, from cupcakes to pretzels you twist by hand, pancakes you flip and toaster tarts you catch, plus 12 local ones in every shop away from home, picky requests, and a test kitchen to build your own
- Oven fires, catering calls, power cuts and a food critic, introduced one at a time after three lesson days
- 170 baking contests, ten in every shop, from level 6 against three rival bakers. Every one is a different challenge with its own rules and marks: fewest ingredients, a cookie pie, the nastiest cake, from memory, in the dark and more. Each prize is won once
- 170 regulars to befriend, plus your own family and pets
- Seventeen shops, opened in order: Cherry Cakes, Seaside, Chinatown, the Arctic, Space, the Rooftop, the Reef, Fairyland, the Mushroom Wood, the Cruise Ship, Swampland, Pastel Village, Candy Hills, the Carnival, the Rustic Bar, Dino Valley and Love Land. The next one opens when every day and every story of the one before it is done. Each has its own look, music, 12 recipes, 12 locals, at least three stories, and trouble: seagulls, a dragon parade, frozen ovens, a tiny thief in a saucer, asteroids, and something new in every shop after that
- A map of the whole journey: every day is a stop on the road, with its stars and what happened there. Any finished day can be played again from it, with a best score for each pace
- 67 customer stories told in chapters after closing time, with special orders to bake. You can write your own for family and pets
- A sticker book with 255 achievements, some of them secret
- Three speeds (Cozy, Lively, Frenzy), eight kinds of special days that decorate the shop, three bonus goals a day, and Endless Rush
- Every day serves its own small choice of three to five kinds of treats, and has its own difficulty that rises over the whole journey. A day keeps both when it is played again
- A shop pet that naps on the counter, wears outfits and finds coins. Pets from the personal touches can move in, and thirteen unusual friends (turtle, mouse, squirrel, a fish in a bowl, parrot, earthworm, fly, crab, frog, raccoon, axolotl, a mushroom in a pot and a baby dinosaur) can be bought in any order. Every pet has its own trick when it is tapped and its own way to carry a coin
- A music box: the songs take turns from day to day, or pick a favorite in Settings
- A new weekly challenge every Monday: one special rule, and a window sill prize that can only be won that week. The 12 rules take turns
- 64 secret recipes to work out from riddles in the test kitchen
- Photos of her best bakes, kept in an album and sent through the phone's own share menu
- 25 kitchen upgrades with 118 levels, every one a help from its first step, whose prices grow with the shop (nothing in the game costs more or less at another pace),
  eight of them for bakers from level 36 to 90. Eight goodies to use up on busy days and in Endless Rush, 35 decorations, and a baker to dress up: woman or man, hair and hats. The eleven shops after Space each give a hat when they are finished, and there is a golden chef's hat for reaching the end of Space and a rainbow one for finishing everything
- Works offline. No ads, no accounts, no purchases, nothing sent anywhere

It is plain HTML, CSS and JavaScript with no build step. All art is drawn in code and all sound is synthesised.

## Put it on an iPhone

1. Host the folder on any HTTPS static host, for example GitHub Pages (Settings, Pages, deploy from a branch).
2. Open the address in **Safari** on the phone.
3. Tap Share, then **Add to Home Screen**.

## Personal touches

Settings, Personal touches: the baker's name, love notes, family and pets as customers, and special dates. "Make a gift link" packs all of that into a link (or a code to paste under Settings, Restore from a code). **Personal details live only on the phone and in that link. Do not commit them to this repository.**

## Run and test

```bash
python3 -m http.server 8123
```

```bash
node tests/play.test.js
```

The tests need Playwright. A bot plays the real touch code: it makes every recipe and plays several long careers. A clumsy one (`clumsy`) does it all wrong on purpose: burns things, hands over the wrong ones, lets customers wait and fails days. Run one part with `node tests/play.test.js every` (or `hands`, `motion`, `map`, `kitchenware`, `shops`, `old`, `book`, `tricks`, `rules`, `again`, `contest`, `challenges`, `lesson`, `saves`, `fixes`, `sound`, `rush`, `sharp`, `casual`, `beginner`, `clumsy`, `clumsy2`, `frenzy`, `cozy`, `guide`, `towns` to `towns5`, `stories`, `stickers`, `pets`, `weekly`, `photos`, `secrets`, `news`, `goods`).

```bash
node tests/balance.js upgrades   # or events, trouble or road (does the journey get harder, and stay fair?)
```

This one plays hundreds of days without drawing them, each with something and without it: every upgrade has to help, every special day has to do what it says in every shop, and trouble has to come often enough. It needs no server.

## Before every update

1. Add an entry on top of `js/news.js`: version, date, and what is new for the player. `tests/stamp.js` refuses to stamp changed files without one.
2. Run `node tests/stamp.js`, so installed copies notice the new version. They look every time the game comes to the front, and switch as soon as the player is on the home screen.

## Where things are

| File | What it holds |
| --- | --- |
| `js/recipes.js`, `js/people.js` | The menu and the regulars. Add rows at the end |
| `js/shops.js`, `js/shops/` | The shops after Space. One file each holds everything: the place, people, recipes, tune, stories, contests, stickers and its own trouble |
| `js/kitchen.js` | What a treat is, what an order is, and the judge that compares them |
| `js/bench.js` | The workbench: jars and gestures |
| `js/contest.js` | The contest tent and the test kitchen |
| `js/challenges.js` | The contest challenges of the first five shops, and which shop holds them: rules, marks and what rivals bake. To add one, add an entry |
| `js/coach.js` | Pip, who explains each new thing once |
| `js/towns.js`, `js/stories.js`, `js/stickers.js` | Towns, customer stories and achievements. Add an entry to add one |
| `js/map.js` | The map of all the days |
| `js/pages.js` | Their screens |
| `js/pet.js`, `js/moves.js` | The shop pet: how it looks, its outfits, its naps, and how each kind moves |
| `js/motion.js` | Breathing, blinking and swaying, for everybody |
| `js/goodies.js` | The goodies: what they do, what they cost, their pictures |
| `js/news.js` | What changed in every version. Players see the newest entry once after an update |
| `js/week.js` | The weekly challenges. To add one, add a rule, its prize name in `store.js` and its drawing in `scene.js` |
| `js/secrets.js` | The secret recipes and their riddles |
| `js/album.js` | Paints the photos |
| `js/extras.js` | Screens for the pet, the week, photos and secrets |
| `js/shift.js` | Rules of a working day: arrivals, patience, ovens, pay, fires, events, goals |
| `js/play.js`, `js/scene.js`, `js/dayart.js`, `js/art-*.js` | Drawing |
| `js/ui.js`, `css/style.css` | Menus |
| `js/store.js` | Saves, levels, shop prices, holidays |
| `js/audio.js` | Plays music and sound |
| `js/synth.js` | Composes the soundtracks and the impatient noises |

`node tests/update.test.js` puts the game on a pretend phone, publishes a newer one and checks that it arrives. After any change, run `node tests/stamp.js`. It fingerprints the files in `sw.js`, which is how phones notice an update. New files must also be added to the list in `sw.js`.

Fonts: Lilita One and Nunito, both under the SIL Open Font License (see `fonts/`).
