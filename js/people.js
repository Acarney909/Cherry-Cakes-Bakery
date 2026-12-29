import { NEW, shopOf } from './shops.js';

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
Coach Rivera|3|buzz|k|r|cap|pretzel|hungry|Carbs for the whole team!
Nadia|2|scarf|v|t||macaron||Your window display made me cross the street.
Beckett|1|messy|o|b||cookie|quick|Mom said I could pick ANYTHING.
Yuki|1|bob|k|w|bow|cupcake||I drew your shop in my sketchbook.
Big Earl|1|bald|g|o|beard|pretzel|hungry|If it is still warm, I will take two.
Simone|5|bun|k|y|earrings|macaron|sweet|Keep the change. I mean it.
Paulie|1|short|k|r|mustache|pastry||In my family we judge a town by its bakery.
Harper|0|pony|y|p||brownie||Extra sprinkles? Is that allowed?
Dr. Osei|5|short|k|w|glasses|drink|quick|Back to surgery in ten!
Wren|2|pixie|t|v|nosering|drink||I only drink things that match my hair.
Lottie|0|pigtail|o|c|bow|cookie||I lost a tooth so I get a treat.
Mr. Alvarez|3|short|g|b|mustache|bread|calm|Same as my father used to buy.
Keisha|4|braid|k|o|headphones|pancake||This place is my whole weekend plan.
Finn|0|messy|y|t||sundae|quick|My ice cream clock is ticking!
Ingrid|0|braid|y|n||pastry||Almost as good as Copenhagen. Almost.
Tomas|2|curly|k|g|beard|bread||I came for one thing. I never leave with one thing.
Miss Pearl|5|curly|g|v|hat+earrings|layer|sweet|Sugar, you have outdone yourself.
Ravi|3|short|k|t|glasses|drink|calm|I will just read until it is ready.
Camila|2|wavy|b|r|earrings|cupcake|hungry|Office party. Do not judge the quantity.
Gus|1|messy|g|o|beard+cap|pie||Drove two hours for this pie.
Zoe|4|afro|b|p|bow|donut||I am giving this one a ten already.
Hank|0|short|y|b|cap|pancake|hungry|Truck is loaded. Now load me up.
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
Bianca|2|pony|b|w|cap|pretzel|quick|Mid-run. Legs still going!
Otis|5|bald|k|o|beard|donut||Morning is not official until donut.
Lena|0|pixie|o|c|glasses|muffin||I am studying. This is brain food.
Diego|3|messy|k|t||brownie|hungry|One for me. One for later me.
Hazel|1|wavy|o|g|hat|pie||I picked those berries myself!
Winston|4|short|g|n|glasses+hat|pastry|sweet|A gentleman always tips his baker.
Kai|2|spiky|t|p|headphones|tart|quick|Stream starts soon, let's go!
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
Birdie|1|pigtail|y|t|glasses|cakepop||I am four and three quarters.
Reggie|5|bald|k|g|glasses+beard|sundae||Doctor said more fruit. Cherry counts.
Colette|0|bob|k|r|beret|macaron||This is the correct amount of Paris.
Sam|2|short|b|v||muffin|calm|Take your time, I like watching.
Xochitl|3|braid|k|y|flower|cupcake||My abuela wants the recipe. I said no way.
Ned|0|messy|o|n|cap|pie||Caught nothing all day. Pie it is.
Violet|1|wavy|v|v||cupcake||Do you have anything in purple?
Abe|4|curly|g|b|glasses+beard|waffle|calm|I retired just to have breakfast here.
Francesca|2|long|b|g|earrings|pancake|hungry|Fourteen cousins are arriving tonight.
Milo|1|curly|k|c||tart|quick|I ran all the way from school!
Opal|5|braid|g|w|earrings|drink|sweet|Drink slow, tip big. That is my rule.
Kenji|1|spiky|k|b|glasses|bread||The crust. Let me hear the crust.
Maeve|0|curly|r|g|flower|waffle||It tastes like my gran's kitchen.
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
Skipper Dale|1|messy|g|n|cap+beard|bread|hungry|Ship leaves at dawn. Fill the hold!
Anika|3|wavy|k|p|earrings|macaron||I match my nail polish to your macarons.
Bodhi|2|long|b|g|beard|drink|calm|Breathe in. Smell that? Breathe out.
Mrs. Park|1|curly|k|v|glasses|pastry|sweet|My choir voted. You won.
Darnell|5|afro|k|r|headphones|cupcake|quick|DJ set in twenty. Need sugar!
Elsie|0|pigtail|y|p|bow|cakepop||I am a princess on weekdays.
Vikram|3|short|k|k|mustache|layer||It is our tenth anniversary. No pressure.
Rowan|0|pixie|o|t|nosering|cookie||I knit. You bake. Let us trade.
Nurse Carla|3|bun|b|t||donut|quick|Night shift runs on these.
Old Man Percy|0|bald|w|g|mustache+hat|pie|calm|Back in my day, pie was also excellent.
Zuri|5|braid|k|y|earrings|sundae|sweet|I painted your shop. It is my best one.
Felix|1|spiky|o|b|glasses|tart||I have calculated the ideal glaze ratio.
Hanna|0|braid|y|r|flower|bread||Bread first, everything else second.
Tito Ramon|3|short|g|o|hat|pastry|hungry|The whole block sent me with a list.
Clementine|1|curly|o|o|bow|layer||Guess my favorite color.
Amir|3|curly|k|n|beard|bread|sweet|My restaurant serves only your loaves.
Poppy|0|bob|r|g|glasses|cakepop|quick|The school bell is about to ring!
Leilani|2|long|k|c|flower|drink||Something sunny in a glass, please.
Mr. Novak|1|short|g|k|glasses|macaron|calm|I repair clocks. I have time.
Shanice|4|bun|k|p|headphones|brownie||One bite and I started singing.
Teddy|1|messy|b|r||pie|hungry|I can eat a whole one. Watch me.
Ximena|3|bob|k|t|earrings|layer||My quince cake must have three layers!
Gunnar|0|long|o|n|beard|donut|hungry|In my village, donut is a unit of time.
Priscilla|0|wavy|w|v|hat+earrings|macaron|sweet|Darling, box them all.
Deshawn|5|buzz|k|b|cap|waffle|quick|Halftime! Go go go!
Miriam|1|scarf|b|y|glasses|bread|calm|I will sit with my book a while.
Ozzy|1|long|k|k|nosering|cupcake||Heavy metal. Light frosting.
Bao|1|buzz|k|g|glasses|pastry||Flaky is the highest compliment.
Tallulah|2|curly|p|t|bow|donut||I roller-skated here. I cannot stop!
Coral|4|pony|k|o|flower|drink|quick|The surf is perfect right now!
Ernest|4|bald|g|v|glasses+beard|cookie|sweet|I write children's books. You are in one.
Wilhelmina|0|bun|g|n|earrings|pastry||Straighten the tray, dear. Lovely.
Rafael|2|wavy|k|r|beard|layer||I drew the plans for this cake myself.
Nia|5|pigtail|k|v|glasses|cupcake||Can it have two cherries? Three?
Captain Yves|1|short|w|b|cap+mustache|pie|calm|Clear skies, smooth landing, warm pie.
Lark|0|pixie|t|y|headphones|macaron||I heard these hum if you listen.
Samira|3|scarf|c|p|earrings|sundae|sweet|My treat today. For the whole line!
Benji|1|curly|y|g|cap|cakepop|hungry|I already ate one on the way in.
Odette|4|long|k|w|flower|layer||I dance the swan. I eat the cake.
Judge Harlow|5|bob|g|k|glasses+earrings|pie||The verdict is: delicious.
`.trim().split('\n');

// name | animal | fur | outfit | favourite | trait | line
const C = `
Biscuit|dog|d8a05c|c|bread||Woof. (He would like the bread.)
Duchess|cat|f5efe6|v|macaron|calm|She has decided you may serve her.
Hopscotch|bunny|cdb7a5|g|muffin|quick|Carrot anything! Fast, fast!
Honeybun|bear|a5683c|y|pastry|hungry|Is that honey? Is ALL of that honey?
Marmalade|cat|ee9440|b|pie||Mrrp. Nap first, then pie.
Sir Quacks|duck|ffe27a|n|bread|hungry|Bread is a treat. He knows.
Rascal|raccoon|8f8d97|r|brownie|quick|Paid in shiny buttons. And coins.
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
Ziggy|raccoon|a08a78|y|tart|quick|Midnight snack at noon.
Lily|frog|9ad07a|p|pancake||Brought her own lily pad to sit on.
Copper|fox|c9562a|n|pretzel|calm|Waits by the door like a gentleman.
Waddles|duck|ffffff|r|macaron||Formal walk. Formal order.
Nutmeg|hamster|c78e5b|c|layer||Is planning to live inside the cake.
Old Hootie|owl|c9b28f|g|muffin|sweet|He tips in very good advice, and money.
Bamboo|panda|ffffff|g|bread|calm|Sat down. May never get up.
Captain Flap|penguin|3d4663|r|sundae|quick|Dressed up. Slid here on his belly.
Eucalyptus|koala|a9adb8|p|drink|calm|Ordered, then fell asleep in line.
Dumpling|panda|fdf3ea|c|pastry|hungry|Rolls in. Rolls out rounder.
Pebble|penguin|59627e|y|cookie|sweet|Pays with her very best pebble.
Peanut|dog|c98a4b|t|cookie||Sits. Stays. Drools.
Socks|cat|7d7a86|c|cupcake|quick|Knocked one thing off the counter. On purpose.
Thistle|bunny|a39a94|v|donut|sweet|Thumps twice for more sprinkles.
Maple|bear|7d4b2a|r|pie|hungry|Woke up from winter just for this.
Gumbo|frog|5fa06a|o|sundae||Sings bass in the pond choir.
`.trim().split('\n');

export const SKIN = ['#fbd9c2', '#f2c19c', '#dfa277', '#c4865a', '#96603d', '#6b422b'];
export const HAIR = { k: '#2a1f24', b: '#6e4329', o: '#b8562a', y: '#e9bf62', g: '#c9c6c8', r: '#b5262e', t: '#2f9c95', v: '#8d63b5', p: '#e87fa5', c: '#c4344f', w: '#f1ecea' };
export const CLOTH = { c: '#d5304c', n: '#33406b', y: '#f2b632', p: '#f08fb0', g: '#5d9a63', v: '#8f6cc0', r: '#b3303a', t: '#34a39a', b: '#4b83c4', o: '#e5803a', w: '#f7efe6', k: '#3b3340' };
export const HAIRS = ['long', 'bob', 'wavy', 'curly', 'bun', 'pony', 'braid', 'afro', 'pixie', 'short', 'messy', 'spiky', 'buzz', 'pigtail', 'scarf', 'bald'];
// small friends for the shop, bought in any order: [name, price, color]
export const RARE = { turtle: ['Turtle', 800, '#8cbf6a'], mouse: ['Mouse', 1500, '#a9a4b2'], squirrel: ['Squirrel', 2300, '#c4743c'], fish: ['Fish in a bowl', 2700, '#f58a2e'], parrot: ['Parrot', 3200, '#e0483e'], worm: ['Earthworm', 4100, '#ee9ba0'], fly: ['Fly', 5000, '#56607a'], crab: ['Crab', 6000, '#e63a3f'], frog: ['Frog', 1900, '#74b65c'], mushroom: ['Mushroom', 3600, '#e4585c'], raccoon: ['Raccoon', 5500, '#a29dab'], axolotl: ['Axolotl', 7000, '#f8b9c6'], /* 15,000 in the shop. He is worth it */ dino: ['Baby dinosaur', 12500, '#a6c89c'] };
export const ANIMALS = ['dog', 'cat', 'bunny', 'bear', 'fox', 'hamster', 'duck', 'owl', 'frog', 'pig', 'raccoon', 'panda', 'penguin', 'koala'];

const KIDS = new Set(['Beckett', 'Lottie', 'Leo', 'Tilly', 'Birdie', 'Milo', 'Harper', 'Calvin', 'Quincy', 'Elsie', 'Poppy', 'Teddy', 'Nia', 'Benji']);
// Voices for impatient noises, in the order of the list above: f or m. Children use the same letters and sound younger.
const VOICE = ('fmffmfmmfm' + 'fmfmfmffmf' + 'mfmfmfmfmf' + 'mfmfmfmfmf' + 'mfmfmfmmff' + 'mfmfmfmfmf' + 'mfmfmffmfm' + 'ffmfmfmfmf'
  + 'mfmfmfmfmf' + 'mfmfmm' + 'mfmfmfmffm' + 'fmfmfmffmf' + 'mfmfmfmmff' + 'mfmfmffmff').split('');
const people = P.map((row, i) => {
  const [name, skin, hair, hc, cloth, extra, fav, trait, line] = row.split('|');
  return { id: 'p' + i, name, skin: SKIN[skin], hair, hairC: HAIR[hc], cloth: CLOTH[cloth], extra: extra ? extra.split('+') : [], fav, trait, line, kid: KIDS.has(name), voice: VOICE[i] };
});
const critters = C.map((row, i) => {
  const [name, animal, fur, cloth, fav, trait, line] = row.split('|');
  return { id: 'c' + i, name, animal, fur: '#' + fur, cloth: CLOTH[cloth], extra: [], fav, trait, line };
});
// Townsfolk from the other towns, who only shop there. Same columns, then voice (f, m) at the end.
const T = { sea: `
Captain Marlow|2|messy|g|n|cap+beard|pie|calm|Forty years at sea. Never found treasure like this.|m
Kailani|3|wavy|k|t|flower|drink||The waves are good, but this is better.|f
Lifeguard Drew|1|short|y|r|cap|donut|quick|I can only leave my tower for five minutes!|m
Shelly|0|pony|o|y|bow|cookie|sweet|I trade shells. Would you take a shell?|f
Old Barnaby|1|bald|g|b|mustache|bread|calm|The fish are not biting. So I will.|m
Marisol|4|curly|k|o|earrings|sundae||Sand in my shoes, sundae in my hand.|f
Pip Squeak|5|buzz|k|g||cookie|hungry|I built a castle! It needs a snack bar.|m
Aunt Coraline|0|bun|g|p|hat+glasses|cupcake|sweet|Every beach day needs a cupcake, darling.|f
Barnacle|dog|b98a5a|b|donut||Rolled in seaweed. Very proud of it.
Splash|frog|4fb3a0|o|drink|quick|Technically a pond frog. On vacation.
Bubbles|duck|fff3c4|t|bread|hungry|Beach bread is still bread. He knows.
Sandy|cat|e8c48a|c|pie|calm|Found one very big litter box.
`, snow: `
Ranger Birgit|0|braid|y|g|hat|bread|calm|The ice is thick. The bread is warm. Good day.|f
Lars|0|long|o|r|beard|drink|hungry|I chopped wood all morning. Two cocoas, please.|m
Sled Coach Imani|5|braid|k|b|headphones|donut|quick|The dogs leave in five minutes!|f
Grandpa Otto|1|bald|w|n|glasses+mustache|pie|sweet|My late wife made one just like it.|m
Freya|0|wavy|w|v|earrings|cupcake||The snow told me you would have cupcakes.|f
Mikko|1|spiky|y|t||cookie|quick|Race you to the igloo! After a cookie.|m
Noor|3|scarf|r|w|glasses|pastry|calm|I came to paint the northern lights. I painted a croissant.|f
Hilda|2|bun|g|c|flower|sundae|hungry|Ice cream in the snow? Of course, dear.|f
Flurry|bunny|f4f8ff|b|cookie|quick|You only see her when she blinks.
Boulder|bear|6d4a34|g|pie|hungry|Should be asleep. Smelled pie.
Tundra|fox|f2f4f8|t|pastry|calm|Leaves the neatest little footprints.
Slippers|penguin|3f4a63|y|sundae|sweet|Took a wrong turn at the South Pole. Staying.
`, china: `
Auntie Fang|2|curly|k|p|glasses+earrings|pastry|hungry|My card table has four seats and nine snacks.|f
Uncle Bo|2|bald|w|g|mustache|drink|calm|Tea first. Then talking. Then more tea.|m
Lantern Maker Jun|1|short|k|r|glasses|donut||I made three hundred lanterns. I still want one more donut.|m
Lily Chen|1|pigtail|k|y||cookie|quick|I am the front half of a lion!|f
Grandma Mei|2|bun|w|v|flower|bread|calm|I was born behind that red door, dear.|f
Kai|2|spiky|k|t|headphones|drink|quick|Forty deliveries, one bicycle, zero naps.|m
Architect Wen|1|pixie|k|k|glasses|layer||I draw towers all day. Yours taste better.|f
Drummer Zhao|3|short|k|n|cap+beard|cupcake|sweet|Boom! That was my stomach, not the drum.|m
Bao|panda|ffffff|r|bread|hungry|Has eaten the bamboo plant. Is not sorry.
Lucky|cat|fffaf0|r|cookie|sweet|Waves at everyone who walks in.
Firecracker|dog|c9572f|y|donut|quick|Only four legs, but sounds like forty.
Ping|duck|fff3c4|b|sundae|calm|Crosses the street like he paid for it.
`, space: `
Zib|alien|7fd36b|b|donut|quick|We come in peace. And in a hurry.|1as
Captain Quorra|alien|a98be0|r|layer|calm|Nine galaxies. Not one of them had frosting.|3h
Blorp|alien|6fc9e8|o|drink|hungry|Blorp blorp. Blorp? Blorp!|2ts
Mimi Moonbeam|alien|ff9ac9|t|cupcake|sweet|You have ONE moon? You must love it so much.|2fa
Professor Orbit|alien|ffd36b|k|pie|calm|I am studying you. It is going very well.|3ad
Tik|alien|ff9a6b|y|cookie|quick|I am only two hundred years old!|2aas
Bolt|alien|b9c4d0|g|macaron||Beep. Translation: yum.|2r
Glimmer|alien|c8f07a|p|sundae|sweet|I glow when I am happy. Look!|1fs
Nova|alien|5fd0b4|v|drink||I parked on your roof. Is that all right?|2h
Gloop|alien|8f9bea|c|bread|hungry|Has no bones. Has a wonderful appetite.|3ts
Pock|alien|e58ad8|n|donut||I told everyone back home about napkins.|1b
Queen Zaza|alien|f2b0a0|w|layer|sweet|My seven suns are nice. This cake is nicer.|2cf
` };
export const TOWNIES = [...Object.entries(T), ...NEW.map(b => [b.town.id, b.people])].flatMap(([town, s]) => s.trim().split('\n').map((row, i) => {
  const q = row.split('|'), id = town + '-' + i, B = shopOf(town), kid = !!B?.kids?.includes(q[0]); if (B ? B.beasts.includes(i) : i > 7 || q[1] === 'alien') { const [name, animal, fur, cloth, fav, trait, line, look] = q; return { id, look, kid: kid || name === 'Tik', town, name, animal, fur: '#' + fur, cloth: CLOTH[cloth], extra: [], fav, trait, line, lvl: 1 }; }
  const [name, skin, hair, hc, cloth, extra, fav, trait, line, voice] = q; return { id, town, name, skin: SKIN[skin], hair, hairC: HAIR[hc], cloth: CLOTH[cloth], extra: extra ? extra.split('+') : [], fav, trait, line, voice, kid: kid || ['Pip Squeak', 'Mikko', 'Lily Chen'].includes(name), lvl: 1 };
}));
// One critter for every four people, in the order they discover the shop.
export const GUESTS = [];
for (let i = 0, c = 0; i < people.length; i++) {
  GUESTS.push(people[i]);
  if (i % 4 === 3 && c < critters.length) GUESTS.push(critters[c++]);
}
GUESTS.forEach((g, i) => { g.lvl = i < 15 ? 1 : 2 + Math.floor((i - 15) / 4); });
export const TRAITS = { calm: 'Patient', quick: 'In a hurry', sweet: 'Big tipper', hungry: 'Big appetite', '': 'Easygoing' };
