// The regulars. Row: name | skin 0-5 | hair | hair colour | outfit | extra | favourite | trait | line
// Traits: calm (waits longer), quick (in a hurry, tips more), sweet (big tipper), hungry (orders more), '' (easygoing).
// Append new people at the end: saves refer to them by position.
const P = `
Maribel|3|long|k|c|earrings|cupcake||Something pink today, please!
Mr. Whitaker|0|bald|g|n|glasses+mustache|pie|calm|No rush. The bench outside is comfortable.
Dani|4|afro|k|y||donut|quick|I have four minutes before my bus!
Priya|3|braid|k|p|earrings|drink||It smells like a hug in here.
Officer Lund|1|short|b|n|cap|donut||Yes, I know. A cop at a donut counter.
Grandma Jo|0|bun|g|v|glasses|pie|sweet|You remind me of me, dear.
Theo|2|curly|b|g|headphones|cookie||Huh? Oh! Cookie. Definitely a cookie.
Coach Rivera|3|buzz|k|r|cap|bread|hungry|Carbs for the whole team!
Nadia|2|scarf|v|t||macaron||Your window display made me cross the street.
Beckett|1|messy|o|b||cookie|quick|Mom said I could pick ANYTHING.
Yuki|1|bob|k|w|bow|cupcake||I drew your shop in my sketchbook.
Big Earl|1|bald|g|o|beard|bread|hungry|If it is still warm, I will take two.
Simone|5|bun|k|y|earrings|macaron|sweet|Keep the change. I mean it.
Paulie|1|short|k|r|mustache|pastry||In my family we judge a town by its bakery.
Harper|0|pony|y|p||donut||Extra sprinkles? Is that allowed?
Dr. Osei|5|short|k|w|glasses|drink|quick|Back to surgery in ten!
Wren|2|pixie|t|v|nosering|drink||I only drink things that match my hair.
Lottie|0|pigtail|o|c|bow|cookie||I lost a tooth so I get a treat.
Mr. Alvarez|3|short|g|b|mustache|bread|calm|Same as my father used to buy.
Keisha|4|braid|k|o|headphones|sundae||This place is my whole weekend plan.
Finn|0|messy|y|t||sundae|quick|My ice cream clock is ticking!
Ingrid|0|braid|y|n||pastry||Almost as good as Copenhagen. Almost.
Tomas|2|curly|k|g|beard|bread||I came for one thing. I never leave with one thing.
Miss Pearl|5|curly|g|v|hat+earrings|layer|sweet|Sugar, you have outdone yourself.
Ravi|3|short|k|t|glasses|drink|calm|I will just read until it is ready.
Camila|2|wavy|b|r|earrings|cupcake|hungry|Office party. Do not judge the quantity.
Gus|1|messy|g|o|beard+cap|pie||Drove two hours for this pie.
Zoe|4|afro|b|p|bow|donut||I am giving this one a ten already.
Hank|0|short|y|b|cap|pie|hungry|Truck is loaded. Now load me up.
Amina|4|scarf|c|y||pastry||My sister says yours beat hers. She is upset.
Leo|1|curly|o|r||cookie||Can the cookie be bigger than my face?
Beatrice|0|bob|g|t|glasses|macaron|calm|One should never hurry a macaron.
Jamal|5|buzz|k|g|headphones|sundae||Beat drops when the cherry drops.
Chloe|1|long|y|c||cupcake|quick|Wedding tasting in fifteen minutes!
Sven|0|long|y|n|beard|bread|hungry|Bread. Much bread.
Mei Lin|1|bun|k|r|earrings|pastry|sweet|My daughter still talks about the last one.
Oscar|2|short|b|y|glasses|pie||I am writing a very serious pie review.
Tilly|0|pigtail|b|g||sundae||Is it breakfast ice cream time?
Marcus|4|short|k|n|beard|layer||Anniversary. I almost forgot. Help.
Rosa|3|wavy|k|v|flower|layer|sweet|Make it beautiful, like always.
Professor Finch|1|messy|g|b|glasses+mustache|drink|calm|Tea first. Then theories.
Bianca|2|pony|b|w|cap|bread|quick|Mid-run. Legs still going!
Otis|5|bald|k|o|beard|donut||Morning is not official until donut.
Lena|0|pixie|o|c|glasses|cookie||I am studying. This is brain food.
Diego|3|messy|k|t||donut|hungry|One for me. One for later me.
Hazel|1|wavy|o|g|hat|pie||I picked those berries myself!
Winston|4|short|g|n|glasses+hat|pastry|sweet|A gentleman always tips his baker.
Kai|2|spiky|t|p|headphones|sundae|quick|Stream starts soon, let's go!
Fatima|3|scarf|p|n|glasses|layer||It is my turn to bring dessert. I cannot bake.
Ruby|0|bob|r|w|bow|cupcake||Red hair, red velvet, red everything.
Desmond|5|short|k|v||macaron||I iron my shirts. I respect precision.
Nana Bea|4|bun|g|p|glasses|bread|calm|I brought my own butter.
Elliot|1|curly|b|y||drink||Whatever has the most marshmallow.
Sasha|0|long|k|k|nosering|pastry||Dark chocolate. Dark coat. Bright day.
Hugo|2|short|b|r|mustache|pastry|quick|Bonjour! Hello! Hurry!
Imani|5|afro|k|t|earrings|cupcake|sweet|I told my whole salon about you.
Walter|0|bald|g|g|glasses|pie|calm|Forty years married. She likes the cherry.
Pippa|1|pony|o|y||cookie|hungry|Bake sale emergency!
Arjun|3|curly|k|b|beard|drink||My code works better after this.
Lucille|0|curly|v|c|earrings|layer||I dressed to match the frosting.
Mateo|3|buzz|k|w||bread|quick|Restaurant opens at five. Need bread at four!
Joy|2|bob|k|o|flower|sundae|sweet|Today is a good day. Have some of it.
Bruno|1|short|k|n|beard+cap|donut|hungry|Construction crew of six. Good luck.
Astrid|0|pixie|y|v||macaron||Tiny food makes me feel powerful.
Calvin|4|short|k|r|glasses|cookie||Spelling bee champion. C-O-O-K-I-E.
Noor|3|long|k|t|flower|pastry||I can hear the layers. Listen.
Mrs. Dalloway|1|bun|b|p|hat|layer|calm|I said I would buy the cake myself.
Tyrell|5|spiky|k|y|headphones|donut||New sneakers. No glaze drips, please.
June|0|wavy|g|b|flower|pie|sweet|Picked you a daisy. It is by the register.
Emilio|2|messy|g|o|mustache|bread||I tune pianos. Your oven hums in B flat.
Tasha|4|long|k|c|earrings|cupcake|quick|Photo shoot! Frosting must be perfect!
Birdie|1|pigtail|y|t|glasses|drink||I am four and three quarters.
Reggie|5|bald|k|g|glasses+beard|sundae||Doctor said more fruit. Cherry counts.
Colette|0|bob|k|r|beret|macaron||This is the correct amount of Paris.
Sam|2|short|b|v||cookie|calm|Take your time, I like watching.
Xochitl|3|braid|k|y|flower|cupcake||My abuela wants the recipe. I said no way.
Ned|0|messy|o|n|cap|pie||Caught nothing all day. Pie it is.
Violet|1|wavy|v|v||cupcake||Do you have anything in purple?
Abe|4|curly|g|b|glasses+beard|pastry|calm|I retired just to have breakfast here.
Francesca|2|long|b|g|earrings|layer|hungry|Fourteen cousins are arriving tonight.
Milo|1|curly|k|c||cookie|quick|I ran all the way from school!
Opal|5|braid|g|w|earrings|drink|sweet|Drink slow, tip big. That is my rule.
Kenji|1|spiky|k|b|glasses|bread||The crust. Let me hear the crust.
Maeve|0|curly|r|g|flower|bread||It tastes like my gran's kitchen.
Anton|1|buzz|y|k||macaron|quick|Ballet at six. One macaron. Maybe three.
Selma|3|scarf|y|r|earrings|pie|sweet|For my neighbors. And also for me.
Quincy|4|spiky|k|p|glasses|sundae||Science fair: which topping wins?
Dot|0|bun|w|c|glasses+earrings|cookie|calm|I have a coupon from 1987.
Ivan|1|short|g|n|mustache|bread|hungry|Loaf for me. Loaf for each cat.
Lola|2|pony|p|y|bow|donut||I dance better with glaze.
Farmer Clem|1|short|o|o|hat+beard|pie||Brought you eggs. Trade for pie?
Greta|0|braid|g|r||pastry|calm|I walked here through the snow in 1962.
Jax|2|buzz|t|k|nosering|donut|quick|Band practice! Loud and hungry!
Marguerite|5|bob|k|p|beret+earrings|macaron|sweet|Exquisite. Wrap one for my driver.
Tobias|0|curly|y|b|bow|layer||I am proposing tonight. Wish me luck!
The Mayor|4|short|g|n|hat+mustache|layer|sweet|This bakery is on the town flag now.
`.trim().split('\n');

// name | animal | fur | outfit | favourite | trait | line
const C = `
Biscuit|dog|d8a05c|c|bread||Woof. (He would like the bread.)
Duchess|cat|f5efe6|v|macaron|calm|She has decided you may serve her.
Hopscotch|bunny|cdb7a5|g|cupcake|quick|Carrot anything! Fast, fast!
Honeybun|bear|a5683c|y|pastry|hungry|Is that honey? Is ALL of that honey?
Marmalade|cat|ee9440|b|pie||Mrrp. Nap first, then pie.
Sir Quacks|duck|ffe27a|n|bread|hungry|Bread is a treat. He knows.
Rascal|raccoon|8f8d97|r|cookie|quick|Paid in shiny buttons. And coins.
Truffles|pig|f6b0b0|p|sundae|hungry|Snout says something good is in the oven.
Clover|bunny|ffffff|p|layer|sweet|She left you a four-leaf clover.
Pepper|dog|4a4549|r|donut||Best donut hole catcher in town.
Foxtrot|fox|e2702e|t|pastry||He danced in line. Nobody minded.
Pickles|frog|7dbb58|y|drink|calm|Ribbit. Something fizzy, please.
Professor Hoot|owl|9b7653|n|pie|calm|Whooo ordered the blueberry?
Pancake|hamster|edc28b|o|cookie|hungry|Puts the whole cookie in one cheek.
Snowball|bear|f4f6fa|t|sundae|sweet|Prefers dessert at freezing.
Noodle|dog|f2dcc0|g|cupcake||Very long dog. Very short patience. Just kidding.
Midnight|cat|35323d|v|drink||Appears. Orders. Vanishes.
Peaches|pig|ffc7b8|g|pie|sweet|Named after her favorite pie.
Ziggy|raccoon|a08a78|y|donut|quick|Midnight snack at noon.
Lily|frog|9ad07a|p|cupcake||Brought her own lily pad to sit on.
Copper|fox|c9562a|n|bread|calm|Waits by the door like a gentleman.
Waddles|duck|ffffff|r|macaron||Formal walk. Formal order.
Nutmeg|hamster|c78e5b|c|layer||Is planning to live inside the cake.
Old Hootie|owl|c9b28f|g|cookie|sweet|He tips in very good advice, and money.
`.trim().split('\n');

export const SKIN = ['#fbd9c2', '#f2c19c', '#dfa277', '#c4865a', '#96603d', '#6b422b'];
export const HAIR = { k: '#2a1f24', b: '#6e4329', o: '#b8562a', y: '#e9bf62', g: '#c9c6c8', r: '#b5262e', t: '#2f9c95', v: '#8d63b5', p: '#e87fa5', c: '#c4344f', w: '#f1ecea' };
export const CLOTH = { c: '#d5304c', n: '#33406b', y: '#f2b632', p: '#f08fb0', g: '#5d9a63', v: '#8f6cc0', r: '#b3303a', t: '#34a39a', b: '#4b83c4', o: '#e5803a', w: '#f7efe6', k: '#3b3340' };
export const HAIRS = ['long', 'bob', 'wavy', 'curly', 'bun', 'pony', 'braid', 'afro', 'pixie', 'short', 'messy', 'spiky', 'buzz', 'pigtail', 'scarf', 'bald'];
export const ANIMALS = ['dog', 'cat', 'bunny', 'bear', 'fox', 'hamster', 'duck', 'owl', 'frog', 'pig', 'raccoon'];

const KIDS = new Set(['Beckett', 'Lottie', 'Leo', 'Tilly', 'Birdie', 'Milo', 'Harper', 'Calvin', 'Quincy']);
const people = P.map((row, i) => {
  const [name, skin, hair, hc, cloth, extra, fav, trait, line] = row.split('|');
  return { id: 'p' + i, name, skin: SKIN[skin], hair, hairC: HAIR[hc], cloth: CLOTH[cloth], extra: extra ? extra.split('+') : [], fav, trait, line, kid: KIDS.has(name) };
});
const critters = C.map((row, i) => {
  const [name, animal, fur, cloth, fav, trait, line] = row.split('|');
  return { id: 'c' + i, name, animal, fur: '#' + fur, cloth: CLOTH[cloth], extra: [], fav, trait, line };
});
// One critter for every four people, in the order they discover the shop.
export const GUESTS = [];
for (let i = 0, c = 0; i < people.length; i++) {
  GUESTS.push(people[i]);
  if (i % 4 === 3 && c < critters.length) GUESTS.push(critters[c++]);
}
GUESTS.forEach((g, i) => { g.lvl = i < 15 ? 1 : 2 + Math.floor((i - 15) / 4); });
export const TRAITS = { calm: 'Patient', quick: 'In a hurry', sweet: 'Big tipper', hungry: 'Big appetite', '': 'Easygoing' };
