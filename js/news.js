// What changed, newest first. EVERY push to players needs a new entry on top: the version, the date and what is new, in words a player understands.
// Whoever played before sees it once, the next time the game opens. All of it stays in Settings, under Update history. tests/stamp.js refuses a new version of the game without one.
export const NEWS = [
  { v: '3.2', date: '2026-12-28', name: 'Postcards from far away', notes: [
    ['New', 'Ten new stickers on the Travel page, two for each shop after Space: one for finishing all 20 days there, one for three stars on every day'],
    ['New', 'Days you already played count, and playing an old day again can bring the stars you are missing'],
  ] },
  { v: '3.1', date: '2026-12-28', name: 'One more time, with a twist', notes: [
    ['New', 'Pretzels! Roll the dough, follow the dots with your finger to twist it, then bake and dip. Sixteen recipes, from level 6 on'],
    ['New', 'Every day has its own menu: a few kinds of treats instead of everything at once, and other ones tomorrow'],
    ['New', 'Every day on the map has its own difficulty, shown before you open. It rises little by little, with a breather in each new shop.'],
    ['New', 'Play any finished day again: tap it on the map. Better stars go straight onto the map, and your journey stays where it is'],
    ['New', 'High scores! Every day has a best score for Cozy, Lively and Frenzy, and the highest one hangs on the map'],
    ['New', 'Twenty more secret recipes to work out in the test kitchen, most of them cake pops, waffles and pretzels, and six new stickers'],
    ['New', 'A new pet: a fish in a bowl. He finds his coins in his own treasure chest, and jumps when you tap him'],
    ['New', 'Goodies work in Endless Rush now. The bag is beside your plates, just like on a normal day'],
    ['New', 'The cat, the dog and the bunny are in the pet shop too. They cost nothing and are yours already'],
    ['Better', 'Every pet now has its own colors, the ones it really comes in: ginger cats, golden dogs, green turtles, blue parrots'],
    ['Fixed', 'Hats no longer cover the eyes of the crab, the fly and the squirrel. When the crab peeks out of its shell, its hat rides along'],
    ['Fixed', 'A big hunt for little bugs: sliding a finger no longer spoils a contest, the closing page counts a day even if the phone goes to sleep, party days bring bigger orders again, and about twenty more'],
    ['Better', 'The man behind the counter has a new look: a strong jaw, short hair with sideburns, and a proper work apron'],
  ] },
  { v: '3.0', date: '2026-12-27', name: 'The big voyage', notes: [
    ['New', 'Five new shops after Space: a rooftop party, a coral reef, a fairy tale kingdom, a mushroom wood and a cruise ship'],
    ['New', 'Each one has its own recipes, customers, stories, music, mischief and ten contests'],
    ['New', 'A map of the whole journey, with every day and the stars you earned. Days from before today show as done'],
    ['New', 'Cake pops and waffles! More recipes keep coming all the way to level 90'],
    ['New', 'Eight more kitchen upgrades, twelve more titles, and new hats, decorations and goodies'],
    ['Better', 'Upgrades only ever help now. The street sign no longer hurries people in, and extra places at the counter wait without a clock'],
    ['Better', 'Special days really do what they promise, and the kitchen dresses up for them'],
    ['Better', 'Pets move like real little animals: they dart, stop, look around and settle'],
  ] },
  { v: '2.7', date: '2026-12-24', name: 'Pick your pet', notes: [
    ['Better', 'Buy any pet you like, in any order. No more waiting for the one before it'],
    ['Better', 'The crab has a new look: bright red, with big pincers and an even bigger smile'],
  ] },
  { v: '2.6', date: '2026-12-24', name: 'Pets with personality', notes: [
    ['New', 'Every pet does its own trick when you tap it. Try them all, and be nice to the fly'],
    ['New', 'Pets run off and bring the coin back themselves, each in its own way'],
    ['New', 'A crab that walks sideways moves in after the fly'],
    ['Better', 'The turtle has a new look: a softer head, big eyes and a proper shell'],
    ['Better', 'Bakes take 10% longer and customers wait 15% longer, so there is more time for everything'],
    ['Fixed', 'A day that closed early without earning anything no longer talks about half of the takings'],
  ] },
  { v: '2.5', date: '2026-12-24', name: 'One price list', notes: [
    ['Better', 'Everything costs the same at every pace: goodies, pets, outfits, decorations, and mistakes too'],
  ] },
  { v: '2.4', date: '2026-12-24', name: 'Special delivery', notes: [
    ['Better', 'Kitchen upgrades cost the same at every pace, with nothing added on top'],
    ['Fixed', 'New versions arrive by themselves now, even when the game was never fully closed'],
  ] },
  { v: '2.3', date: '2026-12-24', name: 'Goodies and grandeur', notes: [
    ['New', 'Goodies in the shop: six helpers for busy days, like Time freeze, Smart ovens and Express boxes'],
    ['New', 'Eight more kitchen upgrades, and more levels for most of the old ones. Everything you own stays yours'],
    ['New', 'This window, and an Update history in Settings'],
    ['Better', 'The squirrel was drawn all over again. Look at those eyes!'],
    ['Better', 'The earthworm is a proper little worm now, and inches along'],
    ['Better', 'The fly finally has real fly eyes'],
    ['Better', 'Serve, Oven and Bin are much further apart, and so are the contest buttons'],
    ['Better', 'More time to breathe: bakes take 30% longer and customers wait 40% longer. A bit more than that in Cozy, a bit less in Frenzy'],
    ['Better', 'Prices now go with your pace: Cozy adds 10%, Lively 20%, Frenzy 30%'],
    ['Fixed', 'Hats float no more. They sit snugly on every pet'],
  ] },
  { v: '2.2', date: '2026-12-23', name: 'Six unusual friends', notes: [
    ['New', 'Six pets to collect: turtle, mouse, squirrel, parrot, earthworm and a fly'],
    ['New', 'A music box in Settings with cozy new songs'],
    ['Better', 'You aim the donut cutter yourself, and stacking cakes takes a steadier hand'],
    ['Better', 'The ticket turns to the order you are making'],
    ['Fixed', 'The donut cutter and a few small things'],
  ] },
  { v: '2.1', date: '2026-12-22', name: 'A friend for the shop', notes: [
    ['New', 'A shop pet that naps on the counter, wears outfits and finds coins'],
    ['New', 'A weekly challenge with its own prize every week'],
    ['New', 'Cake photos and an album'],
    ['New', '24 secret recipes, each with a riddle'],
  ] },
  { v: '2.0', date: '2026-12-22', name: 'Around the world', notes: [
    ['New', 'Five shops with their own food, guests and stories: home, Seaside, Chinatown, the Arctic and Space'],
    ['New', 'A sticker book'],
    ['New', '50 baking contests, ten for every shop'],
    ['Better', 'More hats, and a choice of baker'],
    ['Fixed', 'The guide no longer asks for the same thing twice'],
  ] },
  { v: '1.4', date: '2026-12-22', name: 'Contest season', notes: [['New', 'Every baking contest is a challenge of its own'], ['Better', 'Hints that explain what the judges look for']] },
  { v: '1.3', date: '2026-12-22', name: 'Your kitchen, your rules', notes: [['New', 'Build any treat any way you like, and stack cakes as high as you dare'], ['New', 'Wrong orders, oven fires, power cuts, catering and a food critic'], ['New', 'Three bonus goals every day'], ['New', 'The baking contest and a test kitchen'], ['New', 'Pip, who explains everything new']] },
  { v: '1.2', date: '2026-12-22', name: 'More of everything', notes: [['New', '50 more recipes and 50 more customers'], ['New', 'A second soundtrack, and grumbles when somebody waits too long'], ['New', 'Reset progress in Settings'], ['Fixed', 'The music no longer stops'], ['Fixed', 'Pouring stays behind the cup']] },
  { v: '1.1', date: '2026-12-22', name: 'Level up', notes: [['New', 'Tap your level to see where your XP comes from'], ['Better', "A black outline around the baker's hat"], ['Fixed', 'Coins earned in a shift are safe when the game closes']] },
  { v: '1.0', date: '2026-12-22', name: 'Grand opening', notes: [['New', 'Cherry Cakes Bakery opens its doors']] },
];
export const VERSION = NEWS[0].v;
export const niceDate = d => { const [y, m, n] = d.split('-').map(Number); return new Date(y, m - 1, n).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); };
// everything since the version she saw last. Saves from before this existed only get the newest
export const since = ver => { const i = NEWS.findIndex(q => q.v === ver); return i < 0 ? NEWS.slice(0, 1) : NEWS.slice(0, i); };
