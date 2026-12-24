# Cherry Cakes Bakery

A hands-on bakery game for iPhone. Take orders, pour, swirl, stack and decorate, juggle the ovens through rush hour, and grow the shop.

- A free kitchen: any jar, any amount, any order, cakes as tall as you can balance. Customers judge what you hand over
- Mistakes matter: wrong orders lose tips, bad ones are sent back, hearts run out and the day starts over
- 200 recipes in 10 categories, picky requests, and a test kitchen to build your own
- Oven fires, catering calls, power cuts and a food critic, introduced one at a time after three lesson days
- 50 baking contests, ten in every shop, from level 6 against three rival bakers. Every one is a different challenge with its own rules and marks: fewest ingredients, a cookie pie, the nastiest cake, from memory, in the dark and more. Each prize is won once
- 170 regulars to befriend, plus your own family and pets
- Five shops, opened in order: Cherry Cakes, Seaside, Chinatown, the Arctic and Space. The next one opens when every day and every story of the one before it is done. Each has its own look, music, 12 recipes, 12 locals, at least three stories, and trouble: seagulls, a dragon parade, frozen ovens, a tiny thief in a saucer and asteroids
- 18 customer stories told in chapters after closing time, with special orders to bake. You can write your own for family and pets
- A sticker book with 105 achievements, some of them secret
- Three speeds (Cozy, Lively, Frenzy), day events, three bonus goals a day, and Endless Rush
- A shop pet that naps on the counter, wears outfits and finds coins. Pets from the personal touches can move in, and seven unusual friends (turtle, mouse, squirrel, parrot, earthworm, fly and a crab) are bought one after the other. Every pet has its own trick when it is tapped and its own way to carry a coin
- A music box: the songs take turns from day to day, or pick a favorite in Settings
- A new weekly challenge every Monday: one special rule, and a window sill prize that can only be won that week. The 12 rules take turns
- 24 secret recipes to work out from riddles in the test kitchen
- Photos of her best bakes, kept in an album and sent through the phone's own share menu
- 17 kitchen upgrades with 96 levels, whose prices grow with the shop (nothing in the game costs more or less at another pace),
  six goodies to use up on busy days, 30 decorations, and a baker to dress up: woman or man, hair, hats, and a golden chef's hat for finishing the game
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

The tests need Playwright. A bot plays the real touch code: it makes every recipe and plays several long careers. A clumsy one (`clumsy`) does it all wrong on purpose: burns things, hands over the wrong ones, lets customers wait and fails days. Run one part with `node tests/play.test.js every` (or `hands`, `rules`, `again`, `contest`, `challenges`, `lesson`, `saves`, `fixes`, `sound`, `rush`, `sharp`, `casual`, `beginner`, `clumsy`, `clumsy2`, `frenzy`, `cozy`, `guide`, `towns`, `stories`, `stickers`, `pets`, `weekly`, `photos`, `secrets`, `news`, `goods`).

## Before every update

1. Add an entry on top of `js/news.js`: version, date, and what is new for the player. `tests/stamp.js` refuses to stamp changed files without one.
2. Run `node tests/stamp.js`, so installed copies notice the new version. They look every time the game comes to the front, and switch as soon as the player is on the home screen.

## Where things are

| File | What it holds |
| --- | --- |
| `js/recipes.js`, `js/people.js` | The menu and the regulars. Add rows at the end |
| `js/kitchen.js` | What a treat is, what an order is, and the judge that compares them |
| `js/bench.js` | The workbench: jars and gestures |
| `js/contest.js` | The contest tent and the test kitchen |
| `js/challenges.js` | The 50 contest challenges, and which shop holds them: rules, marks and what rivals bake. To add one, add an entry |
| `js/coach.js` | Pip, who explains each new thing once |
| `js/towns.js`, `js/stories.js`, `js/stickers.js` | Towns, customer stories and achievements. Add an entry to add one |
| `js/pages.js` | Their screens |
| `js/pet.js` | The shop pet: how it looks, its outfits, its naps |
| `js/goodies.js` | The goodies: what they do, what they cost, their pictures |
| `js/news.js` | What changed in every version. Players see the newest entry once after an update |
| `js/week.js` | The weekly challenges. To add one, add a rule, its prize name in `store.js` and its drawing in `scene.js` |
| `js/secrets.js` | The secret recipes and their riddles |
| `js/album.js` | Paints the photos |
| `js/extras.js` | Screens for the pet, the week, photos and secrets |
| `js/shift.js` | Rules of a working day: arrivals, patience, ovens, pay, fires, events, goals |
| `js/play.js`, `js/scene.js`, `js/art-*.js` | Drawing |
| `js/ui.js`, `css/style.css` | Menus |
| `js/store.js` | Saves, levels, shop prices, holidays |
| `js/audio.js` | Plays music and sound |
| `js/synth.js` | Composes the soundtracks and the impatient noises |

`node tests/update.test.js` puts the game on a pretend phone, publishes a newer one and checks that it arrives. After any change, run `node tests/stamp.js`. It fingerprints the files in `sw.js`, which is how phones notice an update. New files must also be added to the list in `sw.js`.

Fonts: Lilita One and Nunito, both under the SIL Open Font License (see `fonts/`).
