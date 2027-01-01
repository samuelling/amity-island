# Amity Island

A white shark of your own, in a glass tank of sea water 160 meters wide, with a reef and an island in it that thrive or wither with the way you look after them. All of it is simulated: muscle, water, light, smell, and who eats whom.

Live at https://linglab.org/amity-island/

It was called JAWZ until December 25, 2026. That name was taken in the App Store, so the page and the app both changed theirs; the old address leads here.

![The tank with the reef standing in it, her head close up, a pup taking a salmon, the crest of the reef under its kelp, a breach with a seal in her jaws, and her glowing wake at night](preview.jpg)

You name a newborn and look after her: find out what she likes to eat, race her until she is strong, teach her shapes and numbers and find out how well
she sees. She lives a week for every day of yours, whether the page is open or not. Forget her and she dies, and the reef below eats her down to the jaws.

The reef starts out nearly bare. Up to fifty-nine kinds of weed, animals and birds move in, spread, get crowded out and die out, each on its own and place by
place, and what decides it is where she patrols and what you do. Grown and well kept, she finds a mate and has pups, each with traits from both of its parents. She
grows old and dies, or goes out to sea when you would rather be with the next one, and her line goes on.

The simulator is the rest of it. Watch a grown one hunt: seals slip off a raft, she waits in the dark below, picks one out against the light and
goes. Pour chum anywhere on the water and she has to smell her way to it. Steer her yourself, make her leap, shove the tank so that 1.3 million tonnes of
water slosh, change gravity, peel her to muscle, bone and nerve, or turn the light out and let the plankton show you where the water moves.
https://linglab.org/amity-island/#simulator goes straight there.

## The page

Two modes, switched at the top left and built alike: a card that says who she is and how she is, and a few sections under it, one of them open. A
closed section says how things stand in it.

| Pet shark | | Simulator | |
| --- | --- | --- | --- |
| Feed | choose what she eats, and throw it to her; from 3 m, seals to catch and a dead whale | Behavior | hunt, smell or steer; a whole tuna or a dead whale for her; make her leap; skip the waiting |
| Play | a race, a hunt by hand and a big leap, which make her stronger; ball, hoops, kelp, a light, a fish in ice, on a string or hidden in the reef, and waves | Tank | shove, grab, shake, gravity, light |
| Learn | the bell, and four lessons with two lit panels, which make her a better hunter | Body | take the skin off |
| Tank | a chart of the reef; the gate to the sea; plant, scrub, or take something out; the tank log | Workshop | what if she were different, and every number |
| Family | mate, pups, who stays, who is out at sea, the family tree; a friend's shark | | |
| Growth | how long she is; have Miss Herring mind her for some days, or skip a year; send her out to sea | | |

*What?* at the top explains the whole thing. Click any fish, crab or seal and a tag says who it is and what it is up to; click the tag to go along with
it. Where you look from has its own row at the bottom and never changes anything else; the first in it, *Tour*, takes you round the tank (https://linglab.org/amity-island/#tour starts with it). What you set in the simulator stays set from section to section,
so she can be steered at dusk under the Moon's gravity with her skin off. Going back to your own shark puts it all back.

**On a phone or a tablet** the tank has the whole screen. Her name sits at the top and one row of words at the bottom, and after a few quiet seconds both
go. A touch brings them back. A word opens its menu, which takes about a quarter of the screen and leaves by itself; flick it down to be rid of it
sooner. Drag to look around, pinch to go in or out, touch her to stroke her. With Feed open, a touch on the water throws a fish there. In Safari, Share
and *Add to Home Screen* gives it the full screen and an icon, and after that it also opens without a connection (`sw.js`).

## A shark of your own

**The welcome film** (`src/tour.js`). Whoever names a first shark, or has one from before there was a film, is offered *So You've Got a Shark!* once: it is the Amity Island Shark Bureau's film for new keepers, a little over
three minutes long, with Miss Herring, who is one. It looks like a classroom film of the fifties and happens in your own tank, with your own shark: tap her, learn to read
her moods (there is a chart; it is the same face four times), feed her, let her chase a light, swim as her through three hoops, open the gate to the sea and see the first
two fur seals come in, and answer one question, which is how long one may forget her. Each stop is something you do, and earns a stamp. At the end you sign a keeper's
license, and she bites off the corner, with Miss Herring. The license can be saved or sent, is kept with her books, and is under *Welcome film* in the menu, as is the film. It works with a
shark of any size, in any tank: one that has eaten takes one fish more, one too weak to race is spared the hoops, and where seals live already, they are shown. During the film she
minds one thing at a time (`only` in `src/pet.js`); otherwise nothing in it is staged, so she may take a while.
The film is a generator: each `yield` is what it waits for, and `step()` goes on with it when that is so. Whoever does nothing gets a word of encouragement after nine seconds,
an offer to be shown after nineteen, and is shown after 45. Everything that is said can be read, and with the sound off the lines take as long as they would to hear.
She is drawn in `src/herring.js`, with a dozen pictures a second, as was usual; the license and the shark that bites it are in `src/license.js`. The words, when each comes, and how
loud she is at every moment, which moves her mouth, are in `src/lines.js`. That file and the sound (`assets/tour.mp3`, `assets/tour-music.mp3`) are written by `tools/tour.py`, out of
takes made with ElevenLabs: two voices of its library (*Celeste - Vintage Hollywood Accent* and *Andrew - Fifties Announcer*), two pieces of music and four sounds.

**Miss Herring minds her** (`src/sitter.js`). *I'll be away*, under Growth, leaves her with Miss Herring for two, four or seven of your days. She throws her about three meals a day, from
a distance, and once a day she goes round the tank: brushes slime and devil weed off the rock, thins out urchins and jellyfish, plants kelp where it is thin, and opens the gate if the
air runs low. What she did is in the tank log under her name, and at the end there is a report. She does not play and gives no lessons, so your shark comes back a little
softer. After that it is up to you, and she wants two days off before she does it again.

**One tank on several devices** (`src/far.js`). Switched on under *My devices* in the app, an iPhone, an iPad and a Mac show the same tank. Her books travel as one letter through the
owner's own iCloud, in the key-value store that every app may have there (`ios/Jawz/Cloud.swift`; one megabyte, of which she takes a few percent). No clock decides who is right: every tank keeps count
of the seconds somebody has spent with it, and the books with more of them hold. So a device that only shows her never overwrites what you did on another, and of two that were used apart from
each other the one with more of your company counts. A device goes over to newer books when it is opened, touched, or once the other one has been put down, by starting the page again. Two different
tanks are a question for you: one is kept, and the sharks of the other go out to sea in its family book. Whenever books give way that hold something the others do not know of, a copy stays for two weeks, and one
can go back to it. `test/far.mjs` tries the rules with three devices and an iCloud that is late.

A browser cannot reach that iCloud. So the same letters have a second way (`src/box.js`): a mailbox on the internet (`tools/mailbox`, a Cloudflare Worker), where each tank has a box with its newest letter in it. The
letter is packed and locked before it leaves (AES-GCM), and the address of the box is worked out from the same key, so whoever runs the mailbox can neither read it nor tell whose it is. In the app Swift does this, in the same
way (`ios/Jawz/Box.swift`). To connect the two, the browser makes a key that is good for ten minutes, lays a question into the box that belongs to it, and shows the key as a code (`src/qr.js`). The phone's camera opens the
app with it, the app says who is asking, and with your yes it lays the tank's real key into that box. The real key also goes along in the letters through iCloud, so one code is enough for all your devices with the app.
Whoever writes says which letter they know, so nobody overwrites what they have not read. `test/box.mjs` runs the real mailbox and up to four devices, each a thread of its own: company on one side or on both, no
connection, a browser closed in the middle of it, two sharks, two groups that become one, and the end of it.

**Hunting by hand** (`src/stalk.js`, *Hunt* under Play). You steer her in the deep, and a few seals cross against the light above. How well they see her is worked out as it is when she hunts by
herself: how dark she is against what lies under her, how far off, how bright the day is; and a shark close under the surface gives herself away. A bar says how much they know. Once it is full they are
all alarmed for a while. The sprint has breath for thirteen seconds. Three tries, and what counts is how soon. `test/hunt.mjs` plays it with a machine that is a third of a second late.

**Blood.** The menu has a setting for it with three levels: a little, plenty, and ridiculous (`src/gore.js`). It changes what is seen, never what happens.

**Strength and skill** (`src/pet.js`). Whatever makes her go flat out builds muscle: seven minutes of it put on two thirds of what she can still gain, and two of your weeks of lying about cost
her more than half. At full strength her muscle pulls 30% harder, she beats 4% faster and sweeps wider, and that is all that is set. What comes out of the simulation is a
sprint 8 to 25% faster, depending on her size, and with that a longer lap record and a higher leap. Lessons, the bell and catches train her for the hunt: she keeps her eyes on a
dodging seal in the last few meters, settles later on where to snap, turns more tightly, and snaps a little wider. At 4 m, an untrained shark gets its seal on 24% of its runs, and one that has had all
the training on about 45% (`hunts` in `test/lib.mjs`, 84 minutes each).
How far either can go is in her genes (*Muscle* and *Hunting* under Traits): the strongest line gains twice what the slightest does, and pups land between their parents. That training
does this to a white shark is a guess.

**Food and growth** (`src/pet.js`). Her books are kept in kilograms and megajoules. How big a liver is and what it holds come from wild white sharks
(Pethybridge 2014); what she burns, and the 27% of her food that is lost, from the young ones kept at the Monterey Bay Aquarium (Ezcurra 2012); how
much a stomach takes, from makos. Flesh is added no faster than she can lengthen, fat is what is left over, and between meals she grows on the fat.
The growth limit was set by the length of the aquarium's first shark, a female that went from 1.52 m to 1.94 m in 198 days (model 1.93 m). Two males
were left out as a test: 1.73 to 1.96 m in 137 days (model 1.96 m) and 1.45 to 1.78 m in 162 (model 1.79 m). All three were plumper than the model
lets them be, by 6 to 14% of their weight. They ate 1.6% of their weight a day; the model eats 1.6 to 1.8%.

**What she eats** (`src/food.js`). Mackerel, salmon, sablefish, squid, skate, tuna and, from 3 m, whale blubber, each with its own worth: 4 MJ in
a kilogram of skate, 7.4 in what the aquarium fed, 28 in blubber (Semmens 2013). Young white sharks in the wild eat mostly fish and pick rays off the
bottom, and the bigger ones eat fatter (Grainger 2020). She was born with likes and dislikes, which you find out by feeding her. The same thing every day
wears off until she spits it out, and on one food alone she makes up to a quarter less of it. That last part is a guess about white sharks.

**The island's own seals** (`src/colony.js`). Where there is fish and the gate is open, up to four fur seals haul out on the island. The page charts the rock every 12 cm, the
roughness of the drawn stone included, and looks for places where a body can lie, for low ledges with deep water in front of them, and for a way over the stone from the
one to the other. A seal climbs down, dives in, crosses the deep, floats about, chases fish along the reef and comes home: low and fast at its ledge, and up in one jump. On
the rock its back bends with the stone under it and each flipper finds its own height. A shark under 2.6 m gets rings swum round her. From 3 m on, a hungry one goes and waits
deep below the way they take, and hunts them as she would the seals of the raft. Twelve hungry sharks of 3.4 to 4.8 m had just under twelve minutes each. They struck
seventeen times, and seven of them caught one. After that the others stay on their rock for a while, and no new ones come for some days. Four of them thin out the small fish by about a fifth.

**Prey too big to swallow** (`src/whale.js`, `src/toys.js`, `src/hunt.js`). From 2.5 m a tuna goes in whole, as much as three helpings, and she bites it
apart, tail first, while the rest sinks. From 3 m, the length at which white sharks turn to mammals (Tricas & McCosker 1984), there are seals, alive, on a
raft: she has to catch them from below as the grown one does in the simulator, and mostly does not. And there is a dead whale, a young humpback 8.6 m
long. It falls in with a crash, floats belly up and rocks on the waves. How she feeds on it follows what was seen at whales in False Bay (Fallows 2013). She
circles it slowly and mouths it before she bites in earnest, begins at the tail stock and works her way along the body, and shakes her head from side to
side for some 15 seconds until a piece tears loose, with her eyes not rolled back, for this prey does not fight. A shark of 4.5 m was seen to take 20 kg at a time,
and so does she, which fills her in four or five bites. Now and then she spits a piece out and comes straight back for another. Every bite stays in it as a
hollow, and she returns to it when she is hungry, also while the page is closed. After four of your days the keepers lift it out. Gulls come for their
share. What is made up is how she lines up on it: she needs a run of three lengths to come in straight. At the real ones there were up to 40 sharks at once, and
the small ones kept their distance.

**Be the shark** (`src/race.js`, `src/leap.js`, `src/games.js`). Eleven hoops stand round the island, 239 m in all. You point, and her own muscles and reflexes do the
rest: a bend is as wide as her body makes it, and a sprint lasts six and a half seconds, after which she needs eleven to get her wind back. A hoop gives her some of it. The first
rival is a wild one that never misses. After that it is whoever was fastest at her size, as a ghost on the way it really took. A hand that is a third of a second late gets a pup round
in 94 seconds and a grown one in 57. For the big leap you pull a board shaped like a seal. She follows from far below, the deeper the longer you hold on, until she has seen that it is a
board. Let go, and how high she gets is what her muscles and her weight make of it: 0.8 to 0.9 m for a pup, 1.6 to 2.6 m for one of 4 to 5 m, at the snout. Records are kept by size, with
the name of the shark, and stay when she is gone.

**Day and night** (`src/hour.js`). The light over the tank goes by your clock. Sun and moon stand where they stand over an island off Massachusetts, 41.4° north, on the day it is: low and golden soon
after seven in late December, gone before half past four, high until eight in the evening in June. Nobody is asked where they are. From the height of the sun come its color, how much the sky gives and how much of it is cloud
light, and the hall, the water and the reef take theirs from that; for dusk and night the eye opens up, as eyes do. The moon has the phase it has tonight, and the stars are behind it. The reef's fish go to bed and its
night shift comes out by the same light. The button at the top right, or under the three dots, turns lamps on under the roof at night, and by day puts the light out altogether. Lamps come on by themselves
for the games and the welcome film. The simulator keeps noon unless *Light by your clock* is on.

**Lights out** (`dim` in `src/care.js`). The only light left is what plankton give off where something moves, as dinoflagellates do. How bright each thing glows follows how fast it goes.

**The bell buoy** (`src/buoy.js`). Four meters of steel lattice on a round float, over the deep on the far side of the reef, at the end of a chain. Nothing about it is played back. The water lifts it, a
sloping wave tilts it, and the weight on its foot rights it a little late and a little too far, with a period of about three seconds. Four clappers hang round the bell, each a pendulum on a hinge that the
tower throws about; one that swings far enough strikes, and how loud depends on how fast it was going. That makes a stroke or two a minute over a pet, more in a breeze, and a racket in a storm. The bell
itself is worked out too, from its partials (`cast` in `src/sound.js`). Under water one hears a dull knock and no more. The lamp has an eye of its own for the dusk: half a second of red every four seconds, mirrored in the
waves. Birds stand on it, boats go round it, and it gives way when she bumps into it. On the chart it is marked the way charts do it.

**What washes in** (`src/flotsam.js`, `src/drift.js`). With the gate open, the tide pushes something in through the pipe every few days, and it comes up from 27 m down like a cork. All of it floats
on its own weight and lift in the same water as everything else. The barrel is on a rope. She takes the rope in her mouth and pulls, the barrel pulls back at up to a sixth of her weight, she gets it
one to four meters under, and when she lets go it leaves the water at up to 3 m/s. The crate gives way after a few knocks, or after one if she comes from below, and lets out twenty bath ducks. A shark of three meters or
more takes a duck the way she would take a seal, and lets go of it in the air. It happened much like that: on 10 January 1992 a container with 28,800 bath toys went over the side in the
North Pacific, and where they turned up on the beaches of Alaska was used to test a model of the currents ([Ebbesmeyer & Ingraham 1994](https://doi.org/10.1029/94EO01056), read as an
abstract). The bottles have letters in them. Those from your own sharks at sea say where they are, and that is where white sharks of their size are at that time of the year. The rest is made up.

**Postcards** (`src/postcard.js`). A photo of her as she is, with the name of the place in block letters and a postmark with the day.

**What she wants** (`src/pet.js`, `src/toys.js`). Hungry, she swims laps at the top where fish came from last. Full, after about six helpings, she lets
them sink. A ball, a hanging bed of kelp, a hoop, a light in the dark, a fish on a string and the school hold her interest for a
minute or two each and win it back with rest. A fish frozen in ice floats and thaws in three minutes, or cracks sooner if she tries her teeth on it. One
hidden in the reef she cannot see: she has to smell her way to it, with the same nose and the same current as in the simulator, before the crabs have it.
She goes through a hoop out of curiosity; feed her within ten seconds of it and she will do it again to be fed, and in time through three in a row. Whether sharks play is argued about; that they lose interest in what is always there is measured, in smaller species. The bell is learned
from how surprising each fish is (Rescorla and Wagner's rule): four rings that bring one and she comes, quicker than the thirty or so lessons young
Port Jackson sharks took (Guttridge & Brown 2013), for the sake of your patience. Rings that bring nothing are slowly forgotten. She can learn to
ring it herself, as lemon sharks did for Eugenie Clark in 1959.

**Lessons** (`src/lessons.js`, `src/board.js`). Two lit panels hang in the water, there is fish behind one of them, and she has to work out which, ten
times to a round. She has learned it when seven of ten are right three rounds running, the rule used with small sharks. While she works, the page marks the
panel that has the fish and keeps the score of the round (`src/quiz.js`); before the first round a drawing shows how the game goes, and after it the graph of
her rounds stands there, with a sentence that says what it shows (`reads()` in `src/lessons.js`). *Shapes*: a square against a
triangle (after Fuss, Bleckmann & Schluessel 2014). *Dots*: more against fewer, with the sizes mixed up so that only the number helps; bamboo sharks told
five from three and not five from four (Kreuter 2021). *Bars*: a grating that gets fainter once she knows the job, so that her results draw the curve
that says how little contrast she can see. *Switch*: the rule turns round, again and again (Daniel 2020). Each choice is a draw between what her eyes make
of the panels and what the panels have been worth so far; each fish, or none, moves that worth by a part of the surprise. How fast she learns, how good
she is with numbers and how well she sees were settled by chance the day she was born, within what smaller species do, and are written nowhere on the
page. Of a few hundred simulated pupils the middle one learned shapes in four sessions, and the threshold read off the curve came out within half an
octave of the true one for most. *Save the results* writes every trial to a table. Nobody has taught a white shark any of this.

**Neglect.** In your days:

| | newborn, 1.4 m | 2.5 m | 4 m |
| --- | --- | --- | --- |
| Never fed: dies on day | 9.5 | 14 | 19 |
| Fed every day, never played with: off her food from day 3, refuses it from day 9, dies on day | 16 | 23 | 32 |

Unfed, she burns the oil in her liver, and sinks more as it goes, which tags have shown in white sharks crossing an ocean (Del Raye 2013). Then she
burns muscle, and dies when 30% of it is gone, which is a guess. The newborn loses 0.5% of her weight for each day of hers; starved young lemon
sharks lost 1.1% (Cortés & Gruber 1994). That having nothing to do puts her off her food is an invention. A minute or so with the ball mends it.

**The reef and the island** (`src/web.js`, `src/garden.js`, `src/eco.js`; built by `tools/reef.py`, grown and drawn in `src/reef.js`, `src/reefgl.js`,
`src/sea.js`, `src/kelp.js`, `src/guests.js`). A drowned headland that fills a third of the tank. Its top stands six meters out of the water as an island of some 200
square meters, where birds rest and surf breaks. From there spurs, gullies and ledges run down to boulders and sand, and the deep half is left to her and the
seals. The script lays out the ridges, wears them with running water and sliding stones, breaks them into blocks along tilted beds, and lets the loose sand
settle. It is the cool kind of reef found off California.

What lives on it is a map of 48 by 48 patches, a little over three meters each. On every patch 31 kinds of weed and fixed animals settle, spread, crowd each other
out and die back, each with its own likes for light, depth, swell, company and manure, and urchins walk from patch to patch after food. Over the whole tank go the
water (nutrients, plankton, oxygen) and the numbers of everything that swims or crawls. What is drawn stands where the map has it. Two hands move all this:

- *She* keeps sevengill sharks and bat rays away from wherever she patrols. What those would have eaten comes out of its cracks, lobsters and sheephead above
  all, and eats the urchins, and where urchins are few the kelp stands. Where she never goes the rock is grazed bare. False Bay went that way after it lost its
  white sharks (Hammerschlag 2025), and the kelp forests of southern California hang on the same few animals (Eisaguirre 2020). A pup rules nobody yet.
- *You* decide what falls in and what is left lying. A little of it feeds the garden. A lot turns the water green, which shades the kelp, brings slime and sea
  nettles and takes the oxygen, by night first. Then fish gasp at the surface, and after that the reef dies back. A dead whale is a feast for days and foul water after
  them. None of it harms the shark: the reef pays first. The gate to the sea lets new kinds in, and mates, and now and then a weed nobody wants. You can plant
  kelp, scrub a patch, and take out what you touch.

A new pup starts with some 25 kinds and kelp on half the ground there is for it. Fed and played with once a day for two months, it has 49 and four fifths. With six fish
too many thrown in every day the oxygen is down to three quarters by then and falling, and once the shark is gone the kelp is grazed to a fiftieth within a month. The rates are this
tank's own, set so that a few weeks of its time are enough to see the change. *Tank log* counts everybody, says for each kind what it eats and what it needs, and draws
the last months of the water: oxygen, nutrients, plankton, how far one can see, warmth.

**Its fish** (`src/shoal.js`). Blacksmiths hang up in the water by day, picking plankton, and sleep each in its own crack at night, where their dung
feeds the reef (Bray, Miller & Geesey 1981). Señoritas pick over the kelp and clean the blacksmiths. A garibaldi keeps one patch of rock, and a male
weeds and guards a nest of red algae (Clarke 1970). Sheephead crack urchins (Hamilton & Caselle 2015), opaleyes graze in a band, kelp bass stand among
the fronds and mostly miss, and gobies the size of a thumb sit under the urchins (Hartney & Grorud 2002). Rockfish, treefish, black perch and a giant sea bass come
once the garden suits them. They fear her by how fast and how near she comes. Who does what comes from those papers, of which only the abstracts were read; how often
and how fast is chosen to look right. The big school (`src/school.js`), up to 640 mackerel, minds only its neighbours and her, and shrinks and grows with the tank.

**Who else comes** (`src/guests.js`). Sevengill sharks, bat rays, leopard and horn sharks, lobsters, a sunflower star, an octopus, a green turtle, an ocean sunfish, sea
nettles, and pilot fish and remoras that keep her company when she does well. Each comes for a reason that the log gives, and leaves when it is gone.

**Family** (`src/family.js`, `src/white.js`, `src/duet.js`). A grown shark, 4.5 m for a female and 3.5 m for a male, that is well fed, in a tank with its gate open,
gets a visitor from the sea sooner or later. Left in peace the two swim closer and closer, and mate, he with her fin in his mouth, which is how grown females get their scars (Ritter & Amin 2018). She
carries for a year, which is 52 of your days, or *Skip a year* under Growth. How long a white shark carries nobody knows, and a year is the usual guess. Then there are 2 to 10
pups, about 1.2 to 1.5 m long, that look after themselves from the first minute. They stay for a few days, and one of them may stay for good. There is room for three grown ones.

**Traits** (`src/genes.js`, `src/traits.js`). Nerve, play, leaps, depth, learning, numbers, eyesight, growth, length, length of life, shade and tint, and favorite foods. A
pup lands between its parents in each, give or take, and what it is shows in what it does: a playful one keeps at a toy for longer, a leaper leaps for no reason, one that likes it
deep swims deep. The family tree draws how each trait has moved from one generation to the next. That sharks differ in such ways is known. How any of it is handed down in
white sharks is not, so this is invented.

**Growing into it.** Nobody can tell what a newborn will be like, and the Traits page does not pretend to. What a pup has from its parents comes out as it grows, and the page fills in: nerve and
play first, how it hunts when it is half grown, its temper last, at three to four meters. Young lemon sharks already differ steadily in how they explore (Dhellemmes 2020, abstract read) and in how social
they are (Finger 2017, abstract read), grown bull sharks run from placid to aggressive (Vignaud 2023, abstract read), and the teeth, jaw and diet of white sharks change at 2.6 to 3 m (Hunt 2026). The lengths
at which each trait settles are guesses. Of 15 white sharks from California about a third climbed the food chain all their lives, a third did until they were about five, and a third stayed where they were
(Kim 2012): each pup is dealt one of the three. What happens to a shark bends its traits a little, either way.

A bad-tempered shark says so before she does anything about it: side fins stiffly down, snout up, mouth open. That is the threat of the gray reef shark (Johnson & Nelson 1973). For white sharks it is a guess.
Whoever sees it and leaves her alone has seen the last of it.

There is more in here than this page tells. Whoever would rather be surprised should not read the code.

**Old age, and the sea.** A white shark lives for decades: bomb carbon in their backbones gave ages up to 73 (Hamady 2014). Here it is about thirty years, more or less by her
traits, so that you can see a whole life: some four years of yours, or thirty turns with the keepers. She slows down, eats less, carries scars, and dies when you are
there. If a pup of hers stayed, it is yours next. You can also make the pup yours early and send its mother out through the gate. Out there she keeps her name and all she has
learned, goes on growing and aging, and can be called back in. Nobody dies out there: an old one comes home first.

**A friend's shark** (`src/meet.js`). A shark packs into a code of some 62 letters: name, size, traits. Two iPhones with the app, held together, hand each other theirs (in the app
only, over the local network and Bluetooth, nothing goes through a server). Anywhere else it travels as a link. It comes in by the gate as a visitor with a name, stays yours to look
at while its owner keeps the real one, and if the two take to each other, both owners get a litter. A pup can be given away the same way.

**Next door** (`src/visit.js`). Two people can also have a gate between their tanks: one sends the other a link. When one of the sharks goes out to sea, she may turn up in the other
tank with a name tag on, where somebody feeds her, takes her picture, or doesn't, and what happened comes home with her. The two tanks write to each other through the mailbox described
above: one letter per pair, locked with a key that stands in the link and nowhere else. Whoever writes puts what is new to what is there, and everything that comes in is checked before it
is used. `test/visit.mjs` runs both sides through the real mailbox: both writing at once, no connection, a third one with the same link, and the gate being shut.

**Notifications** (`src/notify.js`). You pick what for: her hunger, her weight, boredom, danger and age; oxygen, green water, slime and urchins; a mate, a birth, pups that wait for
an answer; a kind that is about to vanish or has come. When you put the phone down, the page runs a copy of the tank two weeks ahead and books what it finds there, at most
two a day and none at night unless you say otherwise. All of it happens on the device.

**The fin** (`src/fin.js`, `ios/Fin`). A widget for the home screen and the lock screen with nothing in it but water and a fin, somewhere else every time and closer when she is hungry. It is
drawn hours and days after the page has gone, so the page leaves a note when you put the tank down: from when on she will be hungry, whether she is in at all, and how light it is going to
be. The pictures were taken in the tank itself, from just above the water (`ios/Fin/Water`), and `ios/Shared` holds what the app and the widget both need. `test/fin.mjs` checks the note.

**On a television** (`src/tv.js`, `src/remote.js`, `ios/Jawz/Tv.swift`). With a screen connected to the phone, over AirPlay or by cable, the app moves this page over there, whole, and opens a second
one on the phone: `remote.html`. That one has no shark in it. It gets everything there is to press from the tank's page, word for word, several times a second, and a small picture of what is on,
fetched from the graphics card without waiting for it. What is pressed goes back, and so does where a finger is on the picture, so nothing had to be written twice: every menu and every game works
from the sofa. Left alone for four minutes, the television starts the tour. `test/tv.mjs` checks that the two pages use the same words.

**Dung.** Within a minute of a meal she lets go what is left of the last one, in a cloud. Small fish take what they can and the rest feeds the rock.
Grey reef sharks at one atoll were worked out to drop up to 51 kg of nitrogen a day (Williams 2018, corrected 2019).

**After she dies** she sinks into the sand bowl and is eaten. A 28 kg body is bare in five or six of your days and gone but for the jaws in nine; a
640 kg one takes four weeks. That is slow for a carcass, on purpose. On the deep-sea floor one of 28 kg usually lasts about three days, but
scavengers are put off by shark, and one 23 kg shark went at 0.4 kg a day (figures gathered by Higgs 2014). The skeleton is only cartilage and goes
too. While you watch, they eat in turns. A fish finds a stretch where nobody else is, comes in slantwise, tugs, backs off and makes room; crabs and
bat stars draw up along her side by side. The next shark swims over what is left.

## Her looks

**Shape** (`tools/sculpt.py`). Sculpted in code as one smooth solid, 250,000 triangles, from published landmarks, the measured heads of two newborns
(Kabasakal & Gedikoğlu 2008) and photographs of living white sharks on Wikimedia Commons, which were looked at and not copied. Her eyes grow more
slowly than she does, so a pup's look bigger.

**Skin** (`src/skin.js`, `tools/skin.py`). The painting holds only broad shapes: tone, scars, where grey stops. The rest is worked out for each
pixel, so it stays sharp with the camera against her: the ragged edge between grey and white, scales, pores on the snout, five gill slits that open
as she breathes, nostrils, gums and teeth, frayed fin edges, a film of water when she is in the air. Her eye rolls back when she strikes, as in the
films Tricas and McCosker described in 1984. She lifts her head about half as far for a fish as for a seal: they saw only slight lifts on small
baits, and how slight is a guess. The *Close up* button, or scrolling in, brings the camera to her face; turn it and it goes round her the long way,
from nose to tail.

**The seals** (`tools/seal.py`, `src/sealrig.js`, `src/seals.js`). One sculpted fur seal on eighteen bones: they sit up on their fore flippers, sleep,
scratch and look about on the raft, and row with both fore flippers in the water. Fur is short shells of hair, plush when dry and sleek when wet. The
raft is solid, so the only way back onto it is over its edge: two metres down and a few metres off a seal turns up in one long curve and leaves the
water at 64 degrees, as fast as a leap of 1.15 m takes under whatever gravity you set. On Jupiter that is more than a seal has, and most tries fail.
The shark cannot swim through it either: cruising near the surface she goes under it, and if a chase carries her into it, it stops her and rocks.

**The whale** (`tools/whale.py`, `src/whale.js`). A young humpback sculpted in code from published proportions and photographs: pleats from chin to navel,
knobs on the snout, long scalloped flippers, a stained white belly coming away in patches. A bite is a bowl pressed into the mesh; the shader then works out
for each pixel whether it looks at skin, at thick white blubber or at the meat under it.

**The hall** (`HALL` in `src/glsl.js`, `src/hall.js`, `tools/people.py`, `tools/sky.py`). 250 m high, under a roof of steel and old glass that stands open above the tank, with tall
windows in walls three and a half meters thick. The sky behind all that is a photograph; with the lights out it has stars and a moon. The water mirrors the roof, the windows, the
island and whatever rides on it, sharp close by and smeared farther off, as rippled water does. Round the tank runs a railing with lamps, and visitors in twos and threes turn their
heads after her. *Hall* among the views puts you on the floor beside them.

**The birds** (`tools/gull.py`, `src/gulls.js`). Every minute or two one or two come down through the roof and settle on the island, the rim, the raft or the water, where
they ride the waves. Western gulls preen, nap, call, and may steal a small fish that floats too long. Cormorants dive for fish and hang their wings out to dry. Brown pelicans
circle and plunge. More come when there are more fish, and what they drop feeds the shallows (Graham 2018). They leave by themselves, or in a hurry when she comes up under them. Tagged white sharks do look into birds and floating things (Hammerschlag and others 2012).

**The fish and the ground** (`tools/fish.py`, `tools/ground.py`). The fish bodies are modelled and painted by a script from proportions in photographs and
field guides. What covers the rock is six tiles. Turf, pink crusts, anemones, silt and shelly sand are thousands of small modelled things laid on scanned stone. The island is
scanned stone by itself, in two sizes at once so that it never repeats, under belts of weed and barnacles, lichen, and what the gulls leave.

**The year** (`src/feasts.js`, `src/trims.js`, `src/trims2.js`, `src/sparks.js`). The tank keeps the holidays, by your own calendar and clock. What it does on them is not written here. `test/feasts.mjs` goes through three years of them.

**Sound** (`tools/sounds.py`, `src/sound.js`). Nothing is a recording. Splashes and wash are thousands of ringing bubbles, each at the pitch its size gives it;
gulls, seals and pups are a buzz through a throat with moving resonances; a reef crackles because snapping shrimp do. A sound-recognition network
(YAMNet) served as a second ear while they were tuned: it hears the wash as ocean, the gurgle as gurgling, the bell as a bell. The beds follow the
water that is really moving, single sounds come from where they happen, late if far off, and the ear goes dull when the camera crosses the surface.
An iPhone takes the sound away for a call, another app or the control center, and WebKit does not always bring it back, though it says it did
(bugs 263627, 276687, 283419). So `src/sound.js` watches the sound's own clock and restarts it, and the app asks for that whenever it comes to the front.

## What is simulated

**Her body** (`src/body.js`). Eleven rigid links, ten sideways hinges, free in three dimensions. Muscles pull,
tissue resists, water pushes back on every link and fin: added mass, skin friction, cross-flow drag, lift
with a delayed wake on the tail, slamming at the surface, buoyancy that switches off in air. Nothing about
the swimming is prescribed. Speed, the body wave, turning, coasting and leaping are what is left when the
forces are added up. Steps of 1/720 s; halving the step changes the speed by a tenth of a percent.

**Her nerves** (`src/nerve.js`). A spinal rhythm generator with stretch feedback sets the beat. At a slow beat her body is stiff for the pace and bends only
as it is told, so the wave has to be in the command; in a sprint the body and the water make most of it. So there are two patterns of muscle, fitted once
each, and she slides from one to the other with the beat. Reflexes steer, bank and trim with the pectoral fins, and keep them just short of stalling. For a
steep change of course she rolls and bends into it.

**The hunt** (`src/hunt.js`). Nothing is a scripted scene. Eight seals swim loops from a raft. She sees one only if its contrast against the
surface beats her threshold for that light, distance and size; each glimpse is noisy, and a simple tracker guesses where the seal will be by the
time she could reach it. The run-up, the speed at the surface and the height of the breach come from her muscles. Seals glance down now and then
and feel the water she shoves ahead of her; one that notices in time jinks. Their loops keep to deep water, and she leaves alone what swims over
the reef, where she could not come up from the dark. In eight hours of simulated hunting in calm water, with the reef in the tank, she struck 383
times and caught 166 (43%; give or take 5), at 4.2 m/s on average. At Seal Island, wild sharks caught 47% (Martin 2005). How watchful the seals are
was fitted to that figure, so it is not a prediction. (`node test/measure.mjs hunt` with 9000 and 9100 after it, four hours each.)

**Chum and smell** (`src/scent.js`). A bucket of chum and a hung bag of fish become parcels of juice carried by the same water that moves everything
else: a slow current, the slosh, passing bodies. Each spreads and thins until it is below what a shark's nose can register. She has two nostrils and
no other knowledge of where the source is. She turns to the side that smells it first if the other follows within about half a second, swims up the
current while she smells it, turns back when she loses it, then casts from side to side. The rules come from experiments on smaller sharks, mostly
smooth dogfish; how a white shark does it has not been tested. Started 28 m down-current, she found the bait in 17 of 20 tries, in 18 with one
nostril plugged, in 15 in still water, in 6 with her lateral line switched off, and never when there was none.

**The water** (`src/slosh.js`). The surface is a sum of 20,736 natural modes of a square tank, each an exact
oscillator, so waves have the right speed, bounce off the glass, and drive the right flow underneath. Tilting
or shoving the tank turns gravity sideways. Shaking it up and down makes Faraday's standing waves appear on
their own. Extra damping of steep water is a modelling addition, and in the simulator wave dampers switch on unless you are in its Tank section or shoved it in the last 40 seconds. Ripples shorter than the modes can carry are a repeating pattern.

**The overflow** (`src/slosh.js`, `src/life.js`). Water standing above the rim leaves at the rate of flow over a weir,
taking its volume and momentum out of the tank. Outside it is in free fall, 101 m down, so on Earth it lands four and a half
seconds later. The level drops by what was lost and is topped up slowly.

**Her wake** (`src/sim.js`). Each half beat, the push the tail gave the water rolls up into one vortex ring with
exactly that momentum. The rings carry the plankton. At night plankton flash where water is sheared.

**Light** (`src/glsl.js`, `src/view.js`). Every pixel is traced through glass and water: Snell's law at each face,
total internal reflection off the side walls and the underside of the surface, partial reflection inside the
critical angle, absorption that takes the reds first, which is why blood looks red near the surface and dark green below. Sunlight is bent through the
moving surface and gathered into the bright net on the sand; the same map lights the shafts and her back, and she and the raft cast shadows through it. The water scatters light as well, so the net on the rock and the edges of shadows soften with depth. One liberty is taken: seen from inside, a wall more than some 11 m off is not drawn, and the sea seems to go on. Raw WebGL2, no libraries.

**Her jaws** (`src/jaws.js`, `tools/sculpt.py`, `src/skin.js`). A linkage of braincase, upper and lower jaw, timed from film (Tricas & McCosker 1984; Tricas 1985). A bite goes in this order. The head bends up on the
neck, just behind the skull, while the lower jaw drops, until the two jaws stand at about a right angle. Then the upper jaw swings down and out from under the lip by 2% of her length, and the red flesh above the gum
shows, as it does in photographs of sharks at a dead whale (Fallows 2013, Fig. 4). The lower jaw comes up to meet it, and the snout comes down last. On small food she sometimes drops the lower jaw and does no more.
Where the eye, the nostril, the lips and the jaw joint sit was measured on the film study's drawings, on photographs and on a pup that was measured part by part (Kabasakal & Bayri 2021), and the row of teeth on jaws
from Brazil (Nisa-Castro-Neto 2026). Behind the lips there is a sheet of gums, palate and throat with the inner openings of the gills, and rows of teeth in waiting. The skin parts at the corner of her mouth the way any sheet
does at the end of a slit, so the corner is round when she opens wide. When she closes on nothing the snout comes down sooner than it does over prey, which is a guess. While she holds something, the jaws shut only
as far as it lets them: teeth in, gums bare, snout up. Now and then she opens her mouth slowly with nothing in front of it. That is what cameras worn by 42 white sharks recorded most often, and nobody knows what it is for
(Mueller 2026, abstract read).

**The camera** (`src/director.js`). Under her while she stalks, at the surface for the strike, below again for what follows. Drag the picture, or pick another view, and it lets go. `src/follow.js` is the one that keeps her company.

**The tour** (`src/sights.js`). *Tour*, among the views, swims you round the tank: along the reef at arm's length, up to a sponge, alongside her, over the island, up through the kelp, out into the hall.
What comes next goes by turns, so that near follows far, she is never long out of sight, and what you have not seen yet comes first; everything it can stop at is what lives in the tank just then. A plate
says what it is, and of an animal also what it is doing. The eye has weight: it gathers way and loses it again, slower the nearer the rock, looks for a way round the island and over
the rest, and keeps its distance by the same map of the rock that keeps her off it. If she goes for a seal meanwhile, the hunt gets the picture. Take hold of it and it waits; *Next* goes on. On a computer the words fade until the mouse moves, and a phone or a tablet stays lit for an hour.
`test/sights.mjs` lets it run for 50 minutes and checks that it never goes into the rock, jolts, or gets stuck.

## Where the numbers come from

Every parameter in `src/params.js` carries a tag, shown under Workshop, Every number:

| Tag | Meaning |
| --- | --- |
| W | measured in white sharks |
| R | borrowed from a relative |
| M | modelling assumption |
| F | fitted here, once |
| G | guess, no data found |

The 51 papers it leans on most are listed on the page itself, under *What?*, each with its link (`src/papers.js`).

## Known limits

- Your own shark is a model of a white shark's body with guesses for its spirits. White sharks do not keep: the longest stay at Monterey was 198 days.
- The reef's numbers are rough figures for such animals, set so that it thins and thickens over weeks. Strawberry anemones are drawn several times life size. Of the papers on
  the reef, Hammerschlag 2025 was read in full and the others as abstracts; the same goes for those on mating and birth.
- Mating is staged from what is known of sharks in general and from the scars. Hardly anybody has seen white sharks do it.
- The colors and folds behind her lips follow a handful of photographs. How far the ligament lets the upper jaw out, how fast the closing muscle brings the lower jaw up at sizes nobody filmed, and how often she gapes are guesses.
- What a white shark can learn, how many she can tell apart and how faint a pattern she sees are borrowed from small sharks. Fuss 2014 and Daniel 2020 were read as abstracts only.
- Nobody has measured what a white shark's dung does for a reef, or how fast a white shark's body is eaten in shallow water.
- Much of the hunt and most of the search for scent rests on guesses or on other species. The tags say which.
- She strikes at a flatter angle than tagged sharks do: about 51 degrees on average against about 75. Told simply to leap, she goes up at 76.
- Her head turns with every beat, about 9 degrees to each side at rest and 7 at a brisk pace. In two kinds of shark a meter long it is 7.5 (McComb 2009);
  nobody has measured a white shark's. In a sprint her snout swings 8% of her length from side to side, and nothing measured says whether that is right.
- The surface is linear: crests do not curl or break. Spray and foam are drawn where they would. A shove hard enough to
  send water over the rim is well past where linear waves are accurate. There a crest is flattened off just above the
  glass and a trough 28 m down, where a real wave that tall would have fallen over.
- Scent parcels are round and smooth. Real plumes are torn into filaments, which matters to how animals follow them.
- The shape is sculpted from photographs and published landmarks, not scanned. At 4 m it displaces about a
  tenth more than the tag length-mass relation gives. Head cartilages and nerves are laid out from descriptions.
- She is one shape at every size but for the eyes. Real pups are proportioned a little differently.

## Working on it

    python3 -m http.server          # then open http://localhost:8000
    npm test                        # water against theory; swimming, hunting, smell, growth and hunger against field and lab numbers; lessons, toys and foods; whale and tuna; the reef's books; the gulls; the games; what washes in; that she starts in open water, and that no number that runs away reaches her books. About half an hour
    python3 tools/press.py 15 1 phone     # somebody who presses everything for a quarter of an hour, without a plan; or pad, or web, and any other number for another somebody
    node test/measure.mjs           # every number quoted above
    python3 tools/sculpt.py /tmp/out 0.0010 shark ; python3 tools/skin.py assets ; python3 tools/reef.py assets ; python3 tools/seal.py assets ; python3 tools/fish.py assets ; python3 tools/people.py assets ; python3 tools/people.py assets crowd ; python3 tools/gull.py assets ; python3 tools/whale.py assets ; python3 tools/sounds.py assets
    SCANS=folder python3 tools/ground.py assets ; python3 tools/sky.py photograph.hdr assets/sky.jpg      # the stone and the sky, from Poly Haven's files
    node tools/boats.mjs                         # the heavier shapes of boats, boards, hats and diving gear, worked out beforehand
    python3 tools/tour.py TAKES assets src       # the voices and the music of the welcome film, from the takes
    python3 tools/shots.py out.jpg '[{"step":3}]' 1280 760       # headless stills; add --pet, --phone (393 852) or --webkit (Safari's engine)

Your shark, the reef and the sharks before her are kept in the browser's own storage on this device (`jawz.pet`, `jawz.reef`, `jawz.kin` and a few more: the old name, so that nobody lost a shark over the new one) and sent nowhere.

`?low` asks for the lighter settings used on phones, and `?low&plain` for lighter ones still. Keys: 1 to 5 for the sections, space to throw a fish or leap, arrows to look
around, S for slow motion, M for sound, H to hide the controls, ? for what all this is. Sound starts with the first click, since browsers allow it no sooner.

Behind *Filling the tank*, everything is drawn once, one new thing after another (`rehearse` in `src/app.js`), because iOS takes the graphics away from a page
that keeps them busy for five seconds. Whatever is made only once has to be made before that. If the graphics are taken all the same, the page starts over with
her in it, and with the lightest settings when it happens again within five minutes.

**The app** is in `ios/` (`Jawz` in its files, *Amity Island* on the phone): this page, packed whole into an app for iPhone and iPad, so it needs no connection at all. `src/host.js` is
the page's side of it. It does eight things a page in Safari cannot. It keeps her books in a file of its own, since what a browser stores for a page may be
cleared after a week without a visit. It knocks in the hand when she meets the glass, bites or comes down on the water. It hands pictures to the share
sheet, and keeps the screen lit while you watch. If you ask for them, it books notifications when you put her down. It finds a friend's iPhone beside yours and lets the sharks
meet, and it opens links with a shark in them. And it can share one tank with your other devices.

One page fits three kinds of screen. With a mouse there is a column at the left whose sections open one at a time. On a phone the tank has the screen to itself: her
name, a row of words, and what a word opens lies over it. An iPad on its side has the column, made for fingers: six words that stay where they are, with how each stands
under it, and what is open below them. Upright it has the row of words, as wide as the screen. `lay()` in `src/app.js` decides, and the style sheet calls them `hand` and `pad`.
On anything held in the hand the words fade when nobody touches them. The
workflow *iPhone app* builds it and goes through every screen on a simulated iPhone and iPad; it is started by hand. What the App Store
says about it is in `store/LISTING.md`, with the pictures and the script that takes them.

The size of everything is set in `src/dim.js`. The first, open-sea version is in `v06/` and at https://linglab.org/amity-island/v06/.

A [MEGAzine](https://megazine.org/) production.

Typefaces, all under the SIL Open Font License: Ranchers by Pablo Impallari and Brenda Gallo for names and titles (`assets/ranchers-LICENSE.txt`), Jost by indestructible type* for everything else (`assets/jost-LICENSE.txt`), Oleo Script by Soytutype in the film and on the postcard (`assets/oleo-script-LICENSE.txt`), and for the MEGAzine mark a few letters each of Bowlby One SC by Vernon Adams (`assets/bowlby-one-sc-LICENSE.txt`) and Spline Sans by the Spline Sans Project Authors (`assets/spline-sans-LICENSE.txt`).

The shapes and joints of human bodies in `assets/men.mesh.txt` come from MakeHuman (makehumancommunity.org, CC0), by way of `tools/man.py`.

The skull in `assets/skull.bin` is Vladimir Petkovic's (CC0), out of KhronosGroup/glTF-Sample-Assets, by way of `tools/skull.py`.

The stone in `assets/ground6.webp` is made from three scans, `mossy_rock`, `rock_3` and `rock_boulder_dry`, and `assets/sky.jpg` from a photographed sky, `kloofendal_48d_partly_cloudy_puresky`, all from Poly Haven (polyhaven.com, CC0).
