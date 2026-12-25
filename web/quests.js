'use strict';
// Favours for the neighbours, and the small tasks that are always waiting.

// need: {items}, {event,n}, {flag}. 'fish:perch' means that exact species.
// need.visit: 'id' or [ids], neighbours to talk to while the favour is open (what they say is in visitLines); it can go with items.
const QUESTS = {
  hector: [
    { title: 'Three Silver Minnows for Hector', need: { items: { 'fish:minnow': 3 } },
      ask: ['Good day. I am Hector. I stand very still for a living.', 'My knees are not what they were. Would you bring me three Silver Minnows?', 'A tip: swim gently, and fish will hardly notice you. Then press Space to pounce.'],
      done: ['Splendid. Fresh, too.', 'Let me teach you the quiet paddle. Fish will notice you much later now.'], reward: { shell: 4, perk: 'quiet', text: 'Quiet paws: fish notice you later' } },
    { title: 'Two Striped Perch for Hector', need: { items: { 'fish:perch': 2 } },
      ask: ['The perch are wearing their stripes again. Two of them would make a fine supper.'], done: ['Excellent stripes.', 'I knitted this while I was standing about. I do a lot of standing about.'], reward: { shell: 5, outfit: 'scarf' } },
    { title: 'A Ribbon Eel for Hector', need: { items: { 'fish:eel': 1 } },
      ask: ['Have you ever seen a Ribbon Eel? They only come out among these reeds at night.', 'I am always asleep by then. Bring me one and tell me all about it.'], done: ['Remarkable. It really is just a ribbon with opinions.', 'Please have one of my feathers. You have earned it.'], reward: { shell: 8, outfit: 'feather' } },
  ],
  pip: [
    { title: 'Four flowers for Pip', need: { items: { flower: 4 } },
      ask: ['Hi! Hi! I am Pip! This is my pad!', 'It is a bit plain, though. Could you find me four flowers? They grow on islands and lily pads!'], done: ['Ooooh! Now it is the BEST pad!', 'Here, I polished some shells for you!'], reward: { shell: 4 } },
    { title: 'Hop 4 lily pads in a row', need: { event: 'pad', streak: 4 },
      ask: ['Can you hop? I can hop!', 'Try landing on four different lily pads in a row without getting wet. Press Space at the surface to leap up!'], done: ['You did it! You are practically a frog!', 'I made you a crown. Frogs give crowns to their friends.'], reward: { shell: 5, outfit: 'crown' } },
    { title: 'Catch 5 fireflies', need: { event: 'firefly', n: 5 },
      ask: ['At night the pond gets all twinkly with fireflies!', 'Can you catch five? Leap right through them! You can keep them, I just like watching.'], done: ['That was so pretty!', 'Now I will show you the secret to a REALLY big hop. Bend your knees!'], reward: { shell: 6, perk: 'hop', text: 'Frog legs: you leap much higher' } },
  ],
  mabel: [
    { title: 'Find Mabel’s 4 ducklings', need: { event: 'duckling', n: 4 },
      ask: ['Oh, thank goodness, a helpful face! I am Mabel.', 'My four little ones have paddled off in every direction. If you get close, they will follow you. Would you bring them home?'], done: ['One, two, three, four! All here, and only slightly damp.', 'You are welcome at our nest any time, dear.'], reward: { shell: 10 }, onAsk() { scatterDucklings([0, 1, 2, 3]); } },
    { title: 'Eight reeds for Mabel’s nest', need: { items: { reed: 8 } },
      ask: ['The nest is getting crowded. They grow so quickly!', 'Eight reeds would make it big enough for everyone.'], done: ['Perfect. Roomy and rustly.', 'These washed up by the nest. I saved them for you.'], reward: { shell: 5, pearl: 1 } },
  ],
  tobias: [
    { title: 'Eight pebbles for Tobias', need: { items: { pebble: 8 } },
      ask: ['Hmm? Oh. Hello. I am Tobias. I have been sitting here since spring. Which spring, I could not say.', 'Eight smooth pebbles would make this rock a little more comfortable.'], done: ['Ahh. That is the spot.', 'Now, breathe in slowly. Slower. There. You can stay under much longer now.'], reward: { shell: 4, lungs: 1, text: 'Deep breath: stay under longer' } },
    { title: 'Two pearls for Tobias', need: { items: { pearl: 2 } },
      ask: ['Down in The Deep there are old clams. They open and close, like yawning.', 'Wait until one opens, then take its pearl. I would dearly like to hold two of them.'], done: ['Two little moons. Thank you.', 'One more breathing lesson, then. This one took me sixty years.'], reward: { shell: 6, lungs: 2, text: 'Turtle breath: stay under for ages' } },
    { title: 'Find the music box in The Deep', need: { flag: 'musicbox' },
      ask: ['A little boat sank here once. Nobody was hurt. Everyone was embarrassed.', 'There was a music box aboard. I can still hear it on quiet nights. Look by the wreck, at the very bottom.', 'A Firefly Lantern from your cave would help you see.'], done: ['That tune! I had forgotten the middle part.', 'You keep it. Put it on a nice table, and I will come by and listen.'], reward: { shell: 8 } },
  ],
  bruno: [
    { title: 'Six driftwood for Bruno', need: { items: { wood: 6 } },
      ask: ['Morning! Bruno. Builder. Benches, shelves, the odd bridge.', 'I have had an idea for this island. A fun idea. I need six pieces of driftwood. They float along the surface.'], done: ['Stand back! No, further back!', '...There. A slide! Climb up the decks on the left and run off the end.'], reward: { shell: 4, perk: 'slide', text: 'Bruno built a slide on the island' } },
    { title: 'Ride Bruno’s slide 3 times', need: { event: 'slide', n: 3 },
      ask: ['It needs testing. Three rides should do it. For safety.'], done: ['Nobody fell off sideways! My best one yet.', 'You will want a proper hat in this sun.'], reward: { shell: 6, outfit: 'straw' } },
    { title: 'Wood and reeds for Bruno', need: { items: { wood: 8, reed: 6 } },
      ask: ['Last job. Eight driftwood and six reeds, for mending the slide.'], done: ['Good and solid.', 'Let me show you how a beaver uses a tail. Big sweeps. You will fly along.'], reward: { shell: 8, perk: 'paddle', text: 'Beaver tail: you swim faster' } },
    { title: 'Find 4 parts for Bruno’s balloon', need: { event: 'bpart', n: 4 }, onAsk: () => { S.active.bruno.p = S.bparts.length; },
      ask: ['You again. Good. I have had another idea. A bigger one.', 'Water goes down. Slides go down. I would like to build something that goes up.', 'A hot air balloon! I had all the parts. Then came the spring flood, and took them for a walk.', 'The long rope sank in The Deep. The basket was seen on Blossom Bank, the little stove in the Sunken Garden, and the patchwork cloth at the Old Mill.'], done: ['That is everything! Stand clear. It is mostly knots.', 'There. It waits at the new dock, just to the right. Climb in and hold the up arrow.', 'I will stay here. Somebody has to watch it from below. Beavers are not built for up.'], reward: { shell: 10, perk: 'balloon', text: 'Bruno built a hot air balloon' } },
  ],
  luma: [
    { title: 'Ring all 5 crystals for Luma', need: { event: 'crystal', streak: 5 },
      ask: ['Oh! A visitor! And you are upside down. No, wait. That is me.', 'I am Luma. This grotto can sing, but my wings only make the crystals wobble.', 'Squirt water at all five before the first one goes quiet. Hold F, and point with the arrow keys.'], done: ['Did you hear that? The whole mountain hummed along!', 'I have been saving these. They fell off all by themselves.'], reward: { shell: 6, crystal: 3 } },
    { title: 'Five cherries for Luma', need: { items: { cherry: 5 } },
      ask: ['Have you ever had a cherry? I smell them when the wind comes from the blossoms.', 'The trees are just outside, on the sunny side. Too sunny for me. Would you bring five?'], done: ['Sweet! And sour! And sweet again!', 'I shall hang one up here as a lamp. No, I have eaten it.'], reward: { shell: 7, pearl: 1 } },
  ],
  hazel: [
    { title: 'Water 4 thirsty flowers', need: { event: 'water', n: 4 },
      ask: ['Good morning! Hazel. I look after the bank. The flowers look after me.', 'Some of them are awfully dry, and my watering can has a hole. Two holes. It is mostly holes.', 'Could you water four of them? You find thirsty ones on every island along the river.'], done: ['Look at them! Standing up so straight!', 'Here is a gardener’s trick: fill your cheeks like this. Pfff. More water, and it flies further.'], reward: { shell: 5, perk: 'cheeks', text: 'Big cheeks: you squirt further and longer' } },
    { title: 'Eight cherries for Hazel', need: { items: { cherry: 8 } },
      ask: ['I would like to make jam. I cannot climb. I roll off.', 'Eight cherries would fill one jar. Knock them down, then pick them up before the river does.'], done: ['One for the jar, one for me, one for the jar...', 'I wove this while I waited. Pink suits you.'], reward: { shell: 7, outfit: 'blossom' } },
  ],
  millie: [
    { title: 'Get Millie’s mill turning', need: { flag: 'mill' },
      ask: ['Oh, hello! Millie. I run the mill. Well. I sit next to the mill.', 'The wheel has been stuck since winter. A good long squirt might get it going. Stay in the water and you will never run dry.'], done: ['It turns! It turns! Oh, listen to it rumble!', 'I will bake again tomorrow. Take these, I found them in the gears.'], reward: { shell: 7 } },
    { title: 'Four crystals for Millie', need: { items: { crystal: 4 } },
      ask: ['The millstone is a bit blunt. Crystals from the grotto would make it sharp again.', 'Four would do. They lie on the ground in there, glittering away.'], done: ['Now that is a fine grind.', 'Flour for you! I mixed in a lucky pearl. Please do not eat the pearl.'], reward: { shell: 6, pearl: 2 } },
  ],
  clement: [
    { title: 'Wash the lighthouse lamp', need: { flag: 'lighthouse' },
      ask: ['Ahoy! Captain Clement. Retired. From walking forwards, mostly.', 'The lamp up there is caked with mud, and I cannot reach it. Nobody can.', 'Stand at the foot of the tower and squirt straight up. Hold the up arrow and F. A little jump helps.'], done: ['Would you look at that. I can see my own house! I am standing in it!', 'You are an honorary sailor now. That comes with a hat.'], reward: { shell: 10, outfit: 'sailor' } },
    { title: 'Two Round Puffers for Clement', need: { items: { 'fish:puffer': 2 } },
      ask: ['I used to play ball with the puffers. They did not mind. They are very round.', 'Bring me two and I will tell them I am sorry I left.'], done: ['They say all is forgiven. One of them winked.', 'The sea gives back, they say. It gave me this.'], reward: { shell: 9, pearl: 2 } },
  ],
  nori: [
    { title: 'Toss your stone 5 times in a row', need: { event: 'juggle', streak: 5 },
      ask: ['Oh! Another otter! I am Nori. I wrap myself in kelp so I do not float off while I nap.', 'You have a favourite stone, right? Every otter does. Show me!', 'Press R to toss it. Press R again just before it lands, when the ring lights up. Five in a row, go!'], done: ['Ha! You have the paws for it!', 'Keep them a little softer, like this. There. Now catching is easier.'], reward: { shell: 6, perk: 'steady', text: 'Soft paws: more time to catch your stone' } },
    { title: 'Two Button Seahorses for Nori', need: { items: { 'fish:horse': 2 } },
      ask: ['There are tiny horses in my kelp. Nobody believes me.', 'Bring two, so I can show Ollie. I will let them go right after, promise.'], done: ['See? SEE? Horses!', 'Hold still. Kelp wreath. Very slimy. Very fashionable.'], reward: { shell: 7, outfit: 'kelp' } },
  ],
  ollie: [
    { title: 'Open the chest on the reef', need: { flag: 'chest' },
      ask: ['Good day. Ollie. I have eight arms and still no free hand.', 'There is a chest just east of my rock, buried in sand. My arms keep arguing about who should dig.', 'You blow water, I hear. Dive down and blow the sand away.'], done: ['Pearls! And crystals! Keep them. I only wanted to know.', 'It was keeping me up at night. All of me.'], reward: { shell: 8 } },
    { title: 'Three Jester Clownfish for Ollie', need: { items: { 'fish:clown': 3 } },
      ask: ['I am putting on a show, and I need a choir.', 'Three Jester Clownfish, if you please. Funny ones.'], done: ['One bass, two sopranos. Splendid.', 'Take my spare goggles. I own four pairs and only two eyes.'], reward: { shell: 7, outfit: 'goggles' } },
    { title: 'Find 3 lost parts of the diving gear', need: { event: 'part', n: 3 },
      ask: ['Psst. I am building something. It has a tank. It goes blub.', 'Diving gear! With it you could stay down for ten whole minutes. But I dropped three parts. Or four. No, three.', 'The air tank sank in the Kelp Forest. The hose is somewhere here in the reef. The mask rolled down the slope behind Percy’s island. They glitter.'], done: ['Hold this. And this. And this. And this. Done! Eight arms, you see.', 'You need not carry it. It puts itself on when you dive.', 'Now listen. Behind Star Island the sea falls away into the dark. I always wondered what is down there. Will you look for me?'], reward: { shell: 10, perk: 'scuba', text: 'Diving gear: ten minutes under water' } },
  ],
  percy: [
    { title: 'Ten pebbles for Percy', need: { items: { pebble: 10 } },
      ask: ['Hello! Percy. Do you like stones? I LOVE stones.', 'Where I come from, you give a pebble to somebody you like. I like a lot of people.', 'Could you bring me ten?'], done: ['These are excellent. This one! And THIS one!', 'Here. My best one, for you. That is how it works.'], reward: { shell: 5, stone: 'frost' } },
    { title: 'Melt 3 blocks of ice', need: { event: 'thaw', n: 3 },
      ask: ['Things keep freezing here. A flower. A shell. My lunch.', 'Squirt them until the ice gives up. Three would be a start.'], done: ['My lunch! It is still cold. Good.', 'I knitted you a hat. Flippers are terrible for knitting, so please be kind.'], reward: { shell: 7, outfit: 'wool' } },
  ],
  wilma: [
    { title: 'Be a fountain together with Wilma', need: { event: 'duet', n: 5 },
      ask: ['Hellooooo, little one. I am Wilma.', 'I sing, and I make fountains. It is nicer with two.', 'Float on your back next to me and squirt straight up. I will join in.'], done: ['That was the loveliest fountain since the big storm.', 'Now breathe like a whale. Slooowly. The bottom of the sea is yours.'], reward: { shell: 8, lungs: 3, text: 'Whale breath: two whole minutes under water' } },
    { title: 'Find the star that fell into the sea', need: { flag: 'starstone' },
      ask: ['A star fell down here, long ago. I heard it go plip.', 'It lies on the very bottom, right below us and a little to the east. I am too big to pick it up.'], done: ['There it is. Still shining. Keep it, little one. It likes you.', 'I kept a small piece, for your fur. Now you can always be found.'], reward: { shell: 12, outfit: 'star' } },
  ],
  greta: [
    { title: 'Light the five old lanterns', need: { event: 'citylamp', n: 5 }, onAsk: () => { S.active.greta.p = S.city.length; },
      ask: ['Oh! A visitor! Please do not scream. Everybody screams.', 'I am Greta. This is Otterlantis. Otters lived here, long ago, when it was an island.', 'Five street lanterns are still standing. Blow some bubbles into them and they will remember how to shine.'], done: ['Look at it. LOOK at it! I have only ever seen it one window at a time.', 'Here, a little light of your own. It matches mine.'], reward: { shell: 12, outfit: 'angler' } },
    { title: 'Two Sleepy Blobfish for Greta', need: { items: { 'fish:blob': 2 } },
      ask: ['Now that it is bright, I would like to have guests. For tea.', 'Two Sleepy Blobfish would be perfect. They never say much, and neither do I.'], done: ['They love it. You can tell by the faces. No, really.', 'I kept this for somebody who is not afraid of the dark.'], reward: { shell: 12, stone: 'moon' } },
  ],
  wolke: [
    { title: 'Fill 5 thirsty little clouds', need: { event: 'puff', n: 5 }, onAsk: () => { S.active.wolke.p = S.puffs.length; },
      ask: ['Meeeh! Somebody came UP! Nobody ever comes up!', 'I am Wolke. I look after the clouds. The big ones are fine, but five little ones are terribly thirsty.', 'You have such good cheeks. Could you give them a drink? When you run dry, just stand under a rain cloud.'], done: ['Look how round they are! And look at that rainbow. They made it for you.', 'You can walk on it. Up to Edda, and down again much faster. Press the down arrow for that.', 'And take this dandelion. Hold the up arrow when you fall, and it will carry you.'], reward: { shell: 10, perk: 'glide', text: 'Dandelion umbrella: hold ↑ while you fall' } },
    { title: 'Bring Wolke’s 3 lambs home', need: { event: 'lamb', n: 3 }, onAsk: () => { S.active.wolke.p = S.lambs.length; },
      ask: ['Have you seen my lambs? Small, white, fluffy. Yes, I know. Everything up here is.', 'One went as far left as the clouds go. One went to the right. And one wanted to look at the stars.'], done: ['All three! I counted them and did not even fall asleep.', 'This one likes you. It hardly ever rains.'], reward: { crystal: 3, outfit: 'raincloud' } },
  ],
  edda: [
    { title: 'Catch 5 lost stars for Edda', need: { event: 'star', n: 5 }, onAsk: () => { S.active.edda.p = S.stars.length; },
      ask: ['Whoo goes there? An otter. At this height. Remarkable.', 'I am Edda. I count the stars. Last night I was five short, and I never miscount.', 'They have come loose and are drifting about up here. With a balloon you could simply scoop them up.'], done: ['Five! Wonderful. I will hang them up properly this time. But where...', 'I know. Between the river and the moon. Look up when it gets dark. I think you will like the shape.'], reward: { shell: 12, stone: 'cloud', flag: 'otterstars', text: 'There is an otter in the night sky now' } },
    { title: 'Sky fish for Edda’s notebook', need: { items: { 'fish:puffling': 2, 'fish:kite': 1 } },
      ask: ['Now that the stars are in order, I would like to draw the fish.', 'Two Cloud Pufflings and one Kite Ray, please. I only want to look at them.'], done: ['Hold still. Hold still. Done!', 'I drew you as well. You are on page one.'], reward: { shell: 14, crystal: 3 } },
  ],
  // Bruno's other project. It runs next to his usual favours, see tracksOf
  dam: [
    { title: 'Tow 3 big logs to the dam', need: { event: 'damlog', n: 3 }, onAsk: () => { S.active.dam.p = S.logs.length; },
      ask: ['Sit down a moment. I have to tell you something embarrassing.', 'I am a beaver. I have built a slide, three benches and a very good shelf. But no dam. Not one.', 'My mother asks about it in every letter.', 'Three big logs would do for a start. They are floating about: two to the left of my island, one over by the falls.', 'Grab one, tow it to the stakes just past the reeds, and it goes right in.'], done: ['Straight as carrots, all three!', 'Look at that frame. Now it only needs everything else.'], reward: { shell: 6, text: 'The dam has a frame' } },
    { title: 'Stones, reeds and wood for the dam', need: { items: { pebble: 10, reed: 8, wood: 4 } },
      ask: ['Now we fill it up. Ten pebbles, eight reeds and four pieces of driftwood.', 'I do the stacking. And the patting. The patting is the best part.'], done: ['Stand back. This is what the tail is for.', 'Stack, pat. Stack, pat. And a little door in the middle, so everybody can still swim through.', 'Hm. Do you hear something dripping?'], reward: { shell: 8, text: 'The dam is standing. Mostly' } },
    { title: 'Plug 5 leaks in the dam', need: { event: 'leak', n: 5 }, onAsk: () => { S.active.dam.p = S.leaks.length; },
      ask: ['Leaks. Five of them. It is always five.', 'My paws are too big for those holes. Yours are just right.', 'Swim along the left side of the dam and press some mud into each one.'], done: ['Not a drop. Listen to that. Nothing!', 'We did it. A real dam. And my sister’s two little ones moved in before the mud was dry.', 'Every builder needs a proper hat. You have earned yours.'], reward: { shell: 12, outfit: 'helmet', flag: 'dam', text: 'Bruno has a dam, and you helped build it' } },
  ],
};
const SMALLTALK = {
  hector: ['I saw a Golden Koi by the falls once. I did not move for an hour.', 'Standing still is just very slow dancing.', 'The moon fish only rise at night. Beautiful things.'],
  pip: ['Ribbit! That means hello! And also everything else!', 'I counted the stars! There are at least nine!', 'Did you know you can jump off a lily pad and land on ANOTHER lily pad?'],
  mabel: ['They had a lovely bath today. They are ducks, so every day is bath day.', 'Are you eating enough, dear?', 'The little ones keep asking when you will visit.'],
  tobias: ['No hurry. There never was.', 'The river has gone past me all day. I let it.', 'I had a thought this morning. I expect to finish it by Thursday.'],
  bruno: ['Wood floats. People forget how clever that is.', 'I measured it twice. Then I chewed it once.', 'Your cave has good bones. Good roots, anyway.'],
  luma: ['Shh. Listen. That was me, earlier.', 'From up here, you are the one hanging from the ceiling.', 'The waterfall is my front door. I never have to wash it.'],
  hazel: ['Every petal lands exactly where it wants to.', 'I talk to the flowers. They are good listeners. Poor talkers.', 'A little water goes a long way. So does a little otter.'],
  millie: ['Mind the flour. And the floor. They are the same at the moment.', 'I dreamed about cheese again.', 'The old garden next door is under water. It still gets more sun than me.'],
  clement: ['The sea starts where you stop being able to see the end.', 'Sideways is a perfectly good direction.', 'At night the lamp turns all by itself. I only supervise.'],
  nori: ['I dropped my stone once. Worst four seconds of my life.', 'Hold paws when you sleep. Then nobody drifts away.', 'You should see the reef when the sun is high.'],
  ollie: ['I shook my own hand this morning. Twice.', 'My third arm says hello. Ignore it.', 'I can be any colour. I like this one.'],
  percy: ['I counted my pebbles. Then I counted them again, for fun.', 'On clear nights the sky dances. Come and look!', 'I can fly, you know. Only under water.'],
  wilma: ['I knew your river when it was a puddle.', 'The stars down here are just shy.', 'Humming carries far. I can hear Luma from here.'],
  wolke: ['Some clouds look like otters. I checked with the clouds.', 'I count otters when I cannot sleep.', 'Do not worry about falling. The river is very soft from up here.'],
  edda: ['Four thousand and eleven. Do not distract me.', 'Days are just nights with the lamp on.', 'From here your river looks like a ribbon somebody dropped.'],
  greta: ['I smile all the time. It is just hard to see down here.', 'The statue waves at night. Nobody believes me.', 'You were not afraid at all. I noticed.'],
};
const PARTY_LINES = { hector: 'I have never stood anywhere this comfortable.', pip: 'This is the best party in the whole river! Is there cake? I brought cake!', mabel: 'You have made such a lovely home, dear.', tobias: 'I left home on Tuesday to get here in time. Worth it.', bruno: 'Solid ceiling. Very solid. I checked.', luma: 'Your ceiling is excellent. I should know.', hazel: 'I brought jam! I sat on some of it.', millie: 'So warm in here! Could I move into a cupboard?', clement: 'A fine harbour you have here, sailor.', nori: 'Is that YOUR bed? Can I float in it?', ollie: 'I have shaken everybody’s hand. At once.', percy: 'I brought a pebble for every room!' };

const SEASONTALK = [
  ['Smell that? Everything is blooming at once.', 'The petals get everywhere. I found one in my soup.', 'If you plant something now, it will be strawberries.'],
  ['The evenings are so long now. I keep forgetting to go to bed.', 'Have you lain in the sun today? Highly recommended.', 'Sunflowers grow so fast, you can hear them creak.'],
  ['I jumped into a heap of leaves this morning. At my age!', 'There are acorns under the trees. Rocco pays well for those.', 'Pumpkins! You should grow pumpkins.'],
  ['You can slide on the ice! Take a good run-up first.', 'Somebody should build a snow otter. Somebody with your ears.', 'The fish tinkle in winter. Listen closely.'],
];
const DAMTALK = ['I wrote to my mother. It was a very long letter.', 'Sometimes I just stand here and look at it.', 'The little ones want to build a second one. I said: ask the otter.'];
// Most neighbours ask for one thing after another. Bruno has two projects going at once.
const tracksOf = id => (id === 'bruno' && S.quests.bruno >= 3 ? ['dam', 'bruno'] : [id]);
const hostOf = track => (track === 'dam' ? 'bruno' : track);
const trackOf = id => { const t = tracksOf(id); return t.find(questReady) || t.find(k => questOf(k) && !S.active[k]) || t.find(questOf) || t[t.length - 1]; };
// A favour with wait: () => false is not offered yet (say, until a building elsewhere is finished); the friend just chats.
const questOf = id => { const q = QUESTS[id][S.quests[id] || 0]; return q && q.wait && !S.active[id] && !q.wait() ? undefined : q; };
const progressOf = id => (S.active[id] ? S.active[id].p : 0);
function itemHave(k) { return k.startsWith('fish:') ? (S.fish[k.slice(5)] ? S.fish[k.slice(5)].have : 0) : haveRes(k); }
const visitsOf = id => [].concat(questOf(id).need.visit || []);
const visitsLeft = id => visitsOf(id).filter(w => !(S.active[id] && S.active[id].met || []).includes(w)).length;
function questReady(id) {
  const q = questOf(id);
  if (!q || !S.active[id] || visitsLeft(id)) return false;
  if (q.need.items) return Object.entries(q.need.items).every(([k, n]) => itemHave(k) >= n);
  if (q.need.flag) return !!S.flags[q.need.flag];
  if (q.need.visit && !q.need.event) return true;
  return progressOf(id) >= (q.need.n || q.need.streak);
}
function questProgress(id) {
  const q = questOf(id), v = visitsOf(id).length, met = [v - visitsLeft(id), v];
  if (q.need.items) return Object.entries(q.need.items).map(([k, n]) => [Math.min(n, itemHave(k)), n]).reduce((a, b) => [a[0] + b[0], a[1] + b[1]], met);
  if (q.need.visit && !q.need.event) return met;
  if (q.need.flag) return [S.flags[q.need.flag] ? 1 : 0, 1];
  const n = q.need.n || q.need.streak; return [Math.min(n, progressOf(id)), n];
}

function talkTo(id) {
  if (id === 'rocco') return meetRocco();
  const f = FRIENDS[id], first = !S.met[id];
  S.met[id] = true; bus.emit('talk', { who: id }); otter.face = friendPos(id).x > otter.x ? 1 : -1;
  if (first) S.stats.friends = Object.keys(S.met).length;
  if (atParty(id)) return UI.talk(id, [PARTY_LINES[id]]);
  if (visitFor(id)) return;
  if (giveGift(id)) return;
  const tr = trackOf(id), q = questOf(tr), news = q && (questReady(tr) || !S.active[tr]);
  if (where[id] && !news) { if (where[id].kind === 'guest') return greetGuest(id); return UI.talk(id, [atFest(id) ? pick(FEST_LINES) : tripLine(id)]); }
  if (crackTalk(id, news)) return;
  if (!q && id !== 'juni' && !FRIENDS[id].pole && !FRIENDS[id].cats && !FRIENDS[id].birds && !FRIENDS[id].isle && FRIENDS[id].x < CAVERN.a && Math.random() < 0.4) return UI.talk(id, [pick(SEASONTALK[seasonNow()])]);
  if (!q) return UI.talk(id, [pick(id === 'bruno' && S.flags.dam ? DAMTALK.concat(SMALLTALK[id]) : SMALLTALK[id])]);
  if (!S.active[tr]) { S.active[tr] = { p: 0 }; if (q.onAsk) q.onAsk(); UI.dirty = true; return UI.talk(id, q.ask, () => UI.toast('New favour', q.title, 'heart')); }
  if (!questReady(tr)) return UI.talk(id, [pick(SMALLTALK[id]), ...tracksOf(id).filter(k => S.active[k] && questOf(k)).map(k => { const [p, n] = questProgress(k); return `${questOf(k).title}: ${p} of ${n} so far. Take your time.`; })]);
  // Hand things over and say thank you
  if (q.need.items) for (const [k, n] of Object.entries(q.need.items)) k.startsWith('fish:') ? (S.fish[k.slice(5)].have -= n) : k === 'fish' ? spendFish(n) : (S.inv[k] -= n);
  delete S.active[tr]; S.quests[tr] = (S.quests[tr] || 0) + 1;
  UI.dirty = true;
  UI.talk(id, q.done, () => reward(id, q.reward));
}
function visitFor(id) { // somebody asked Hubert to come and talk to this neighbour
  const k = Object.keys(S.active).find(k => questOf(k) && visitsOf(k).includes(id) && !(S.active[k].met || []).includes(id));
  if (!k) return false;
  const q = questOf(k), lines = typeof q.visitLines === 'function' ? q.visitLines(id) : q.visitLines;
  (S.active[k].met = S.active[k].met || []).push(id); UI.dirty = true; saveGame();
  UI.talk(id, lines, () => { if (questReady(k)) UI.toast(`Tell ${FRIENDS[hostOf(k)].name} the good news`, q.title, 'heart'); });
  return true;
}
function reward(id, r) {
  const p = friendPos(id), got = [];
  if (r.shell) { give('shell', r.shell); got.push(`${r.shell} shells`); }
  if (r.pearl) { give('pearl', r.pearl); got.push(`${r.pearl} pearl${r.pearl > 1 ? 's' : ''}`); }
  if (r.crystal) { give('crystal', r.crystal); got.push(`${r.crystal} crystals`); }
  if (r.stone) { findStone(r.stone); got.push(STONES[r.stone].name.toLowerCase()); }
  if (r.item) { S.bag[r.item[0]] = (S.bag[r.item[0]] || 0) + r.item[1]; got.push(r.item[2]); }
  if (r.perk) S.perks[r.perk] = true;
  if (r.flag) S.flags[r.flag] = true;
  if (r.lungs) S.perks.lungs = Math.max(S.perks.lungs || 0, r.lungs);
  if (r.outfit) { if (!S.outfits.includes(r.outfit)) S.outfits.push(r.outfit); S.outfit = r.outfit; got.push(OUTFITS[r.outfit].toLowerCase()); UI.showWear(6000); }
  sound.play('level'); otter.joy = 3; S.stats.favours++;
  burst('heart', p.x, p.y - 60, 8, 60, 1.8, 9, '#e88d8d'); burst('confetti', p.x, p.y - 60, 26, 190, 1.9, 5, CONFETTI);
  UI.toast(r.text || `${FRIENDS[id].name} is delighted`, `You received ${got.join(got.length > 2 ? ', ' : ' and ')}.`, 'heart');
  UI.dirty = true; saveGame();
}
bus.on('*', (ev, d) => {
  for (const id of Object.keys(S.active)) {
    const n = questOf(id) && questOf(id).need;
    if (!n || n.event !== ev || (n.test && !n.test(d))) continue;
    const was = questReady(id);
    if (n.streak) S.active[id].p = Math.max(S.active[id].p, d.streak || 0); else S.active[id].p++;
    UI.dirty = true;
    if (!was && questReady(id)) UI.toast(`Tell ${FRIENDS[hostOf(id)].name} the good news`, questOf(id).title, 'heart');
  }
});
bus.on('duckling', () => {
  if (S.strays > 0 && S.quests.mabel > 0) { S.strays--; give('shell', 2, NEST_X, -60); }
});

// ---- Little things: three at a time, forever
const TASKS = [
  { id: 'swimout', text: 'Swim out through the tunnel', ev: 'zone', n: 1, r: 2, test: d => d.id === 'home', intro: true },
  { id: 'firstfish', text: 'Catch a fish', ev: 'catch', n: 1, r: 2, intro: true },
  { id: 'firstpebble', text: 'Gather 3 pebbles from the riverbed', ev: 'gather', n: 3, r: 2, test: d => d.res === 'pebble', intro: true },
  { id: 'fish', text: 'Catch 4 fish', ev: 'catch', n: 4, r: 2 },
  { id: 'minnow', text: 'Catch 2 Silver Minnows', ev: 'catch', n: 2, r: 2, test: d => d.sp === 'minnow' },
  { id: 'trout', text: 'Catch a Speckled Trout', ev: 'catch', n: 1, r: 2, test: d => d.sp === 'trout' },
  { id: 'roach', text: 'Catch a Rosy Roach', ev: 'catch', n: 1, r: 2, test: d => d.sp === 'roach' },
  { id: 'perch', text: 'Catch a Striped Perch', ev: 'catch', n: 1, r: 2, test: d => d.sp === 'perch' },
  { id: 'bigfish', text: 'Catch a fish over 45 cm', ev: 'catch', n: 1, r: 3, test: d => d.cm > 45 },
  { id: 'salmon', text: 'Catch a Leaping Salmon', ev: 'catch', n: 1, r: 3, test: d => d.sp === 'salmon', when: () => S.zones.falls },
  { id: 'glimmer', text: 'Catch a Glimmerfin in The Deep', ev: 'catch', n: 1, r: 3, test: d => d.sp === 'glimmer', when: () => S.zones.deep && isBuilt('lantern') },
  { id: 'pebble', text: 'Gather 4 pebbles', ev: 'gather', n: 4, r: 2, test: d => d.res === 'pebble' },
  { id: 'wood', text: 'Collect 3 pieces of driftwood', ev: 'gather', n: 3, r: 2, test: d => d.res === 'wood' },
  { id: 'reed', text: 'Gather 5 reeds', ev: 'gather', n: 5, r: 2, test: d => d.res === 'reed' },
  { id: 'flower', text: 'Pick 3 flowers', ev: 'gather', n: 3, r: 2, test: d => d.res === 'flower', when: () => S.zones.reeds },
  { id: 'leap', text: 'Leap out of the water 3 times', ev: 'leap', n: 3, r: 1 },
  { id: 'bigleap', text: 'Leap more than 1.2 metres high', ev: 'leap', n: 1, r: 2, test: d => d.h > 120 },
  { id: 'float', text: 'Float on your back for 10 seconds', ev: 'floating', n: 10, r: 2, add: d => d.dt },
  { id: 'pop', text: 'Pop 6 bubbles', ev: 'pop', n: 6, r: 2 },
  { id: 'pads', text: 'Hop on 3 lily pads', ev: 'pad', n: 3, r: 2, when: () => S.zones.lily },
  { id: 'dive', text: 'Dive 3 metres deep', ev: 'depth', n: 1, r: 1, test: d => d.m > 3 },
  { id: 'dive8', text: 'Dive 8 metres deep', ev: 'depth', n: 1, r: 3, test: d => d.m > 8, when: () => S.zones.deep && S.perks.lungs },
  { id: 'hello', text: 'Say hello to a neighbour', ev: 'talk', n: 1, r: 1, when: () => Object.keys(S.met).length > 0 },
  { id: 'nap', text: 'Take a nap', ev: 'nap', n: 1, r: 2, when: () => isBuilt('bed') },
  { id: 'cook', text: 'Cook a fish at the hearth', ev: 'cook', n: 1, r: 2, when: () => isBuilt('hearth') },
  { id: 'bath', text: 'Splash in the bath', ev: 'bath', n: 1, r: 1, when: () => isBuilt('bath') },
  { id: 'firefly', text: 'Catch 2 fireflies', ev: 'firefly', n: 2, r: 2, when: () => sky.night > 0.5 && S.zones.reeds },
  { id: 'slide', text: 'Ride the slide', ev: 'slide', n: 1, r: 1, when: () => S.perks.slide },
  { id: 'water', text: 'Water 2 thirsty flowers', ev: 'water', n: 2, r: 2, when: () => S.zones.reeds },
  { id: 'cherry', text: 'Squirt down 3 cherries', ev: 'cherry', n: 3, r: 2, when: () => S.zones.reeds },
  { id: 'soak', text: 'Give a neighbour a little shower', ev: 'soak', n: 1, r: 2, when: () => Object.keys(S.met).length > 0 },
  { id: 'dizzy', text: 'Make 2 fish dizzy with a squirt', ev: 'dizzy', n: 2, r: 2 },
  { id: 'fountain', text: 'Be a fountain: float on your back and squirt', ev: 'fountain', n: 4, r: 2, add: d => d.dt },
  { id: 'crystal', text: 'Ring 3 crystals in the Echo Grotto', ev: 'crystal', n: 3, r: 2, when: () => S.zones.grotto },
  { id: 'glass', text: 'Catch a Glass Tetra', ev: 'catch', n: 1, r: 3, test: d => d.sp === 'glass', when: () => S.zones.grotto },
  { id: 'petal', text: 'Catch a Petal Goby', ev: 'catch', n: 1, r: 2, test: d => d.sp === 'petal', when: () => S.zones.blossom },
  { id: 'sturgeon', text: 'Catch a Grand Sturgeon', ev: 'catch', n: 1, r: 4, test: d => d.sp === 'sturgeon', when: () => S.zones.garden && S.perks.lungs },
  { id: 'mill', text: 'Spin the mill wheel as fast as it goes', ev: 'mill', n: 1, r: 2, when: () => S.zones.mill && S.flags.mill },
  { id: 'sail', text: 'Catch a Little Sailfish', ev: 'catch', n: 1, r: 3, test: d => d.sp === 'sail', when: () => S.zones.bay },
  { id: 'sleigh', text: 'Ride in Rudolph’s sleigh', ev: 'sleigh', n: 1, r: 2 },
  { id: 'advent', text: 'Open today’s little door at the North Pole', ev: 'advent', n: 1, r: 2, when: () => S.zones.pole && S.advent !== S.day },
  { id: 'wreath', text: 'Jump through 3 wreaths at the North Pole', ev: 'wreath', n: 3, r: 3, when: () => S.quests.jingles },
  { id: 'pie', text: 'Bake a cherry pie', ev: 'pie', n: 1, r: 3, when: () => isBuilt('oven') },
  { id: 'gobay', text: 'Say hello to the sea at Lantern Bay', ev: 'zone', n: 1, r: 4, test: d => d.id === 'bay', when: () => S.zones.bay && zoneAt(otter.x).id !== 'bay' },
  { id: 'juggle', text: 'Toss your stone 6 times in a row', ev: 'juggle', n: 1, r: 2, test: d => d.streak >= 6 },
  { id: 'juggle12', text: 'Toss your stone 12 times in a row', ev: 'juggle', n: 1, r: 4, test: d => d.streak >= 12, when: () => (S.stats.juggle || 0) >= 6 },
  { id: 'jelly', text: 'Bounce on 3 jellyfish', ev: 'jelly', n: 3, r: 2, when: () => S.zones.stars },
  { id: 'thaw', text: 'Melt a block of ice', ev: 'thaw', n: 1, r: 2, when: () => S.zones.frost },
  { id: 'duet', text: 'Make a fountain with Wilma', ev: 'duet', n: 4, r: 2, when: () => S.met.wilma },
  { id: 'horse', text: 'Catch a Button Seahorse', ev: 'catch', n: 1, r: 2, test: d => d.sp === 'horse', when: () => S.zones.kelp },
  { id: 'clown', text: 'Catch 2 Jester Clownfish', ev: 'catch', n: 2, r: 2, test: d => d.sp === 'clown', when: () => S.zones.reef },
  { id: 'ray', text: 'Catch a Starlight Ray', ev: 'catch', n: 1, r: 4, test: d => d.sp === 'ray', when: () => S.zones.stars && S.perks.lungs },
  { id: 'deep25', text: 'Dive 25 metres deep', ev: 'depth', n: 1, r: 4, test: d => d.m >= 25, when: () => S.perks.scuba },
  { id: 'lanternfish', text: 'Catch 2 Lanternfish', ev: 'catch', n: 2, r: 3, test: d => d.sp === 'lantern', when: () => S.zones.trench },
  { id: 'gulper', text: 'Catch a Velvet Gulper', ev: 'catch', n: 1, r: 4, test: d => d.sp === 'gulper', when: () => S.zones.trench },
  { id: 'coela', text: 'Catch a Grandfather Coelacanth', ev: 'catch', n: 1, r: 5, test: d => d.sp === 'coela', when: () => S.zones.city },
  { id: 'vase', text: 'Open 2 old vases in Otterlantis', ev: 'vase', n: 2, r: 3, when: () => S.zones.city },
  { id: 'rings', text: 'Swim through 4 bubble rings in the Pearl Quarter', ev: 'ring', n: 4, r: 3, when: () => S.zones.pearls },
  { id: 'clamtickle', text: 'Tickle a giant clam with bubbles', ev: 'clam', n: 1, r: 3, when: () => S.zones.pearls },
  { id: 'melody', text: 'Play the old island song on the coral organ', ev: 'melody', n: 1, r: 3, when: () => S.met.coralie },
  { id: 'merwave', text: 'Say hello to 3 swimming merotters', ev: 'merwave', n: 3, r: 2, when: () => S.zones.pearls },
  { id: 'ribbon', text: 'Catch a Ribbon Angelfish', ev: 'catch', n: 1, r: 4, test: d => d.sp === 'ribbon', when: () => S.zones.pearls },
  { id: 'gocloud', text: 'Fly up to the Cloud Meadow', ev: 'zone', n: 1, r: 3, test: d => d.id === 'clouds', when: () => S.perks.balloon && otter.y > -1000 },
  { id: 'skydive', text: 'Jump from the clouds into the river', ev: 'skydive', n: 1, r: 4, when: () => S.zones.clouds },
  { id: 'spring', text: 'Bounce on a pink cloud 3 times', ev: 'spring', n: 3, r: 2, when: () => S.zones.clouds },
  { id: 'rainbow', text: 'Slide down the rainbow', ev: 'rainbow', n: 1, r: 3, when: () => S.flags.rainbow },
  { id: 'puffling', text: 'Catch 2 Cloud Pufflings', ev: 'catch', n: 2, r: 3, test: d => d.sp === 'puffling', when: () => S.zones.clouds },
  { id: 'comet', text: 'Catch a Comet Carp', ev: 'catch', n: 1, r: 5, test: d => d.sp === 'comet', when: () => S.zones.clouds && sky.night > 0.5 },
  { id: 'kits', text: 'Give the beaver kits a shower', ev: 'kit', n: 2, r: 2, when: () => S.flags.dam },
  { id: 'tench', text: 'Catch a Pond Tench', ev: 'catch', n: 1, r: 3, test: d => d.sp === 'tench', when: () => S.flags.dam },
  { id: 'dace', text: 'Catch 2 Primrose Dace', ev: 'catch', n: 2, r: 3, test: d => d.sp === 'dace', when: () => seasonNow() === 0 },
  { id: 'sunfish', text: 'Catch 2 Little Sunfish', ev: 'catch', n: 2, r: 3, test: d => d.sp === 'sunfish', when: () => seasonNow() === 1 },
  { id: 'sunbathe', text: 'Lie in the sun for 8 seconds', ev: 'sunbathe', n: 8, r: 2, add: d => d.dt, when: () => seasonNow() === 1 && S.time > 0.3 && S.time < 0.6 },
  { id: 'maple', text: 'Catch 2 Maple Char', ev: 'catch', n: 2, r: 3, test: d => d.sp === 'maple', when: () => seasonNow() === 2 },
  { id: 'leaves', text: 'Jump into 2 heaps of leaves', ev: 'leaves', n: 2, r: 2, when: () => seasonNow() === 2 && S.zones.reeds },
  { id: 'acorn', text: 'Find 3 acorns under the trees', ev: 'gather', n: 3, r: 2, test: d => d.res === 'acorn', when: () => seasonNow() === 2 && S.zones.reeds },
  { id: 'smelt', text: 'Catch 2 Icicle Smelt', ev: 'catch', n: 2, r: 3, test: d => d.sp === 'smelt', when: () => seasonNow() === 3 },
  { id: 'skate', text: 'Slide on the ice for 3 seconds', ev: 'skate', n: 3, r: 2, add: d => d.dt, when: () => seasonNow() === 3 },
  { id: 'snowotter', text: 'Build a snow otter', ev: 'snowotter', n: 1, r: 3, when: () => seasonNow() === 3 && S.zones.reeds && S.snowmen.length < 4 },
  { id: 'plant', text: 'Plant 2 seeds in your garden', ev: 'plant', n: 2, r: 2, when: () => S.garden && haveRes('seed') > 1 && S.garden.plots.filter(p => !p).length > 1 },
  { id: 'waterplot', text: 'Water your garden 2 times', ev: 'waterplot', n: 2, r: 2, when: () => S.garden && S.garden.plots.some(p => p && p.stage < 2) },
  { id: 'photo', text: 'Take a picture of a neighbour', ev: 'photo', n: 1, r: 2, test: d => d.friends.length > 0, when: () => S.stats.tasks > 4 && Object.keys(S.met).length > 0 },
  { id: 'photonight', text: 'Take a picture at night', ev: 'photo', n: 1, r: 2, test: d => d.night, when: () => S.photos.length > 0 && sky.night > 0.3 },
  { id: 'photofish', text: 'Get 3 kinds of fish into one picture', ev: 'photo', n: 1, r: 3, test: d => d.fish.length >= 3, when: () => S.photos.length > 1 },
  { id: 'craft', text: 'Make something in the workshop', ev: 'craft', n: 1, r: 2, when: () => S.stats.tasks > 4 },
  { id: 'place', text: 'Put 2 things of yours in the river', ev: 'place', n: 2, r: 3, when: () => S.stats.tasks > 4 && S.placed.length < 40 },
  { id: 'arch', text: 'Swim through your stone arch 3 times', ev: 'arch', n: 3, r: 2, when: () => S.placed.some(p => p.id === 'arch') },
  { id: 'bell', text: 'Ring your singing shells 5 times', ev: 'bell', n: 5, r: 2, when: () => S.placed.some(p => p.id === 'bell') },
  { id: 'trade', text: 'Trade something with Rocco', ev: 'trade', n: 1, r: 2, when: () => S.met.rocco },
  { id: 'treasure', text: 'Dig up the treasure on your map', ev: 'treasure', n: 1, r: 4, when: () => !!S.treasure },
  { id: 'paws', text: 'Hold paws with Juni for 6 seconds', ev: 'paws', n: 6, r: 2, when: () => along() },
  { id: 'gopond', text: 'Visit the Lily Pond', ev: 'zone', n: 1, r: 2, test: d => d.id === 'lily', when: () => !S.zones.lily || zoneAt(otter.x).id !== 'lily' },
  { id: 'gofalls', text: 'Listen to the Singing Falls', ev: 'zone', n: 1, r: 3, test: d => d.id === 'falls', when: () => zoneAt(otter.x).id !== 'falls' && S.stats.tasks > 5 },
];
const TASK = Object.fromEntries(TASKS.map(t => [t.id, t]));
function newTask() {
  const busy = S.tasks.map(t => t.id).concat(S.recent);
  const pool = TASKS.filter(t => !t.intro && !busy.includes(t.id) && (!t.when || t.when()));
  return { id: pick(pool).id, p: 0 };
}
bus.on('*', (ev, d) => {
  S.tasks.forEach((t, i) => {
    const k = TASK[t.id];
    if (!k || t.done || k.ev !== ev || (k.test && !k.test(d))) return;
    const shown = Math.floor(t.p);
    t.p = Math.min(k.n, t.p + (k.add ? k.add(d) : 1));
    if (Math.floor(t.p) !== shown) UI.dirty = true;
    if (t.p < k.n) return;
    t.done = true; S.stats.tasks++; UI.dirty = true;
    setTimeout(() => {
      sound.play('task'); give('shell', k.r, otter.x, otter.y - 60); otter.joy = 2;
      burst('confetti', otter.x, otter.y - 40, 20, 170, 1.6, 5, CONFETTI);
    }, 350);
    setTimeout(() => { S.recent.push(t.id); if (S.recent.length > 7) S.recent.shift(); S.tasks[i] = newTask(); UI.dirty = true; }, 4200);
  });
});

// First steps: one hint at a time, gone once you have done it.
const HINTS = [
  { text: 'Walk with ← → or A D. The pool on the right is your front door.', done: () => otter.mode === 'swim' || S.stats.out },
  { text: 'Swim down and out through the tunnel. Arrow keys or WASD, or hold the mouse button.', done: () => otter.x > 60 },
  { text: 'Swim gently up to a fish, then press Space to pounce.', done: () => Object.keys(S.fish).length > 0 },
  { text: 'Pebbles on the riverbed, driftwood on the surface: swim into things to gather them.', done: () => (S.inv.pebble || 0) + (S.inv.wood || 0) >= 2 || Object.keys(S.built).length },
  { text: 'Press Space at the surface to leap. Reeds and neighbours are waiting upriver, to the right.', done: () => otter.x > 1900 || Object.keys(S.met).length },
  { text: 'Press B to see what you can build in your cave.', done: () => S.flags.sawBuild || Object.keys(S.built).length },
];
// Later hints: each one only when it makes sense, and only for a little while
const MORE_HINTS = [
  { id: 'sleigh', text: 'Somebody with a red nose is waiting in the Home Pool. Swim up to the sleigh and press E.', when: () => otter.y > -900, done: () => S.zones.pole },
  { id: 'bells', text: 'Squirt the heaps of snow with F. The kettle next to Santa fills your cheeks.', when: () => bellHunt() && atPole(), done: () => S.bells.length > 1 },
  { id: 'squirt', text: 'Hold F to squirt water, and aim with the arrow keys. Cherries, dry flowers and friends all like it.', done: () => (S.stats.squirt || 0) > 1.2 },
  { id: 'stone', text: 'Press R to play with your favourite stone. Press R again just before it lands.', done: () => (S.stats.juggle || 0) > 1 },
  { id: 'wear', text: 'Press C to put on the next present from your neighbours.', when: () => S.outfits.length > 1, done: () => S.flags.wore },
  { id: 'falls', text: 'There is something behind the Singing Falls. Swim right through the water.', when: () => S.zones.falls, done: () => S.zones.grotto },
  { id: 'sea', text: 'The beach is not the end. Walk past the lighthouse and dive into the sea.', when: () => S.zones.bay && S.met.clement, done: () => S.zones.kelp },
  { id: 'tow', text: 'Swim up to a big log and press E to grab it. Then tow it to the stakes right of Bruno’s island.', when: () => logging(), done: () => S.logs.length > 0 },
  { id: 'leaks', text: 'Dive along the left side of the dam and press E at every leak.', when: () => damStage() === 2 && S.active.dam, done: () => S.leaks.length > 1 },
  { id: 'dam', text: 'Bruno at Beaver Bend could use a strong helper. Go and ask.', when: () => !where.bruno && S.quests.bruno >= 3 && !S.active.dam && !S.quests.dam, done: () => S.quests.dam || S.active.dam },
  { id: 'balloon', text: 'Bruno at Beaver Bend has a very big idea. Go and ask.', when: () => !where.bruno && S.quests.bruno === 3 && !S.active.bruno, done: () => S.perks.balloon },
  { id: 'fly', text: 'Arrow keys steer the balloon. Press Space to hop out, wherever you like.', when: () => flying(), done: () => S.zones.clouds },
  { id: 'board', text: 'The balloon is ready at the dock to the right of Bruno. Press E to climb in.', when: () => S.perks.balloon && Math.abs(otter.x - 7300) < 900 && otter.y > -200, done: () => S.flags.flew },
  { id: 'trench', text: 'Your diving gear is ready. Swim past Star Island and follow the sea floor down.', when: () => S.perks.scuba, done: () => S.zones.trench },
  { id: 'pearls', text: 'There is light behind the statue. Swim on to the right.', when: () => S.zones.city && underMount(otter.x), done: () => S.zones.pearls },
  { id: 'juni', text: 'Somebody is sitting on the log in the Home Pool. Somebody with whiskers.', when: () => juniHere() && !S.met.juni, done: () => S.met.juni },
  { id: 'place', text: 'Swim or walk to a good spot, then press E to put it there.', when: () => !!placing.id, done: () => S.placed.length > 1 },
  { id: 'take', text: 'Press X next to something you placed to take it back.', when: () => S.placed.length > 0, done: () => S.flags.tookBack },
  { id: 'craft', text: 'Press T for the workshop. You can make things and put them anywhere in the river.', when: () => S.stats.tasks > 3, done: () => S.placed.length || Object.keys(S.bag).length },
  { id: 'map', text: 'There is a red cross on your map. Swim there, dive down and press E to dig.', when: () => !!S.treasure, done: () => S.dug > 0 },
  { id: 'fest', text: 'There is a festival tonight. Click the lantern place on the map to drift there.', when: () => fest.on && !fest.here && !S.fests.length, done: () => S.fests.length > 0 },
  { id: 'garden', text: 'There is room for a floating garden in the Home Pool. Swim to the dashed line and press E.', when: () => S.stats.tasks > 5 && canAfford(GARDENCOST), done: () => S.garden },
  { id: 'photo', text: 'Press P to take a picture of something nice.', when: () => S.stats.tasks > 6, done: () => S.photos.length > 0 },
  { id: 'rocco', text: 'A market boat has moored somewhere along the river. Look for the shell on the map.', when: () => S.stats.tasks > 4 && S.zones.reeds, done: () => S.met.rocco },
];
