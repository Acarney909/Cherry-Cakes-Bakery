# Cherry Cakes Bakery

A hands-on bakery game for iPhone. Take orders, pour, swirl, stack and decorate, juggle the ovens through rush hour, and grow the shop.

- A free kitchen: any jar, any amount, any order, cakes as tall as you can balance. Customers judge what you hand over
- Mistakes matter: wrong orders lose tips, bad ones are sent back, hearts run out and the day starts over
- 200 recipes in 10 categories, picky requests, and a test kitchen to build your own
- Oven fires, catering calls, power cuts and a food critic, introduced one at a time after three lesson days
- 24 baking contests from level 6 against three rival bakers. Every one is a different challenge with its own rules and marks: fewest ingredients, a cookie pie, the nastiest cake, from memory, in the dark and more. Each prize is won once
- 170 regulars to befriend, plus your own family and pets
- Three speeds (Cozy, Lively, Frenzy), day events, three bonus goals a day, and Endless Rush
- 9 kitchen upgrades, 30 decorations, and a baker to dress up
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

The tests need Playwright. A bot plays the real touch code: it makes every recipe and plays several long careers. Run one part with `node tests/play.test.js every` (or `rules`, `again`, `contest`, `challenges`, `lesson`, `saves`, `fixes`, `sound`, `rush`, `sharp`, `casual`, `beginner`, `frenzy`, `cozy`).

## Where things are

| File | What it holds |
| --- | --- |
| `js/recipes.js`, `js/people.js` | The menu and the regulars. Add rows at the end |
| `js/kitchen.js` | What a treat is, what an order is, and the judge that compares them |
| `js/bench.js` | The workbench: jars and gestures |
| `js/contest.js` | The contest tent and the test kitchen |
| `js/challenges.js` | The 24 contest challenges: rules, marks and what rivals bake. To add one, add an entry |
| `js/coach.js` | Pip, who explains each new thing once |
| `js/shift.js` | Rules of a working day: arrivals, patience, ovens, pay, fires, events, goals |
| `js/play.js`, `js/scene.js`, `js/art-*.js` | Drawing |
| `js/ui.js`, `css/style.css` | Menus |
| `js/store.js` | Saves, levels, shop prices, holidays |
| `js/audio.js` | Plays music and sound |
| `js/synth.js` | Composes the three soundtracks and the impatient noises |

After any change, run `node tests/stamp.js`. It fingerprints the files in `sw.js`, which is how phones notice an update. New files must also be added to the list in `sw.js`.

Fonts: Lilita One and Nunito, both under the SIL Open Font License (see `fonts/`).
