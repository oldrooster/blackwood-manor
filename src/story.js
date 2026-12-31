// What everything says and does. Each object answers to look, use and talk, and to items used on it.
// A reply is a line of text, a list of lines (functions among them run in turn), or a function that changes the world
// and returns one. '@lord …' is another voice: the class is in index.html.

export const ITEMS = {
  letter: {
    name: 'Sealed letter', noun: 'the letter', talk: 'I asked who it was from. I had a feeling I already knew.',
    look: d => d.truth ? ['The seal has gone soft, like something thawing. It opens.', '@letter Dear Rose. You’ve drowned, I’m afraid. It’s all right. You’ve been told before.', '@letter Papa stopped the clock so that you’d never quite be gone. He means well. He’ll ask you to stay.', '@letter Take him a white rose from Mother’s vase in the hall. He never could be stern with one of those.', '@letter Then start the clock. Yours, with love and very cold hands, Rose.'] : 'It’s addressed to me. It’s in my own handwriting. The seal won’t break, and I don’t remember writing it.',
  },
  iron: { name: 'Iron bar', noun: 'the iron bar', look: 'Heavy, rusty, and square at one end. It’s the sanest thing here.', talk: 'We have an understanding.' },
  ring: { name: 'Brass ring', noun: 'the brass ring', look: 'A door-knocker’s ring. Still so cold it hums.', talk: 'It rang very faintly. Somewhere, somebody got up.' },
  skull: { name: 'Skull', noun: 'the skull', look: d => d.met ? 'Those cheekbones. I know whose this is now, and he’ll want it back.' : 'Cracked, polished, and faintly smug.', talk: 'He was more talkative on the mantelpiece.' },
  book: { name: 'Volume nine', noun: 'volume nine', look: '“Blackwood, Volume IX”. Every page is blank except the last, which says “put me back”.', talk: 'I read it a line aloud. It turned its own page.' },
  key: { name: 'Iron key', noun: 'the iron key', look: 'Heavy, cold, and cut for a very old lock.', talk: 'Keys keep their mouths shut. That’s the point of them.' },
  winder: { name: 'Silver winder', noun: 'the silver winder', look: 'A little butterfly key, for winding something small. Not a door. Something that sings.', talk: 'It hummed two notes and thought better of it.' },
  matches: { name: 'Matches', noun: 'the matches', look: '“For when it gets dark. Mama.” Three left.', talk: 'I promised not to waste one on the silence.' },
  pendulum: { name: 'Pendulum', noun: 'the pendulum', look: 'A brass weight as big as my head, off a clock as big as a house. It won’t stop trying to swing.', talk: '“Tick,” I suggested. It’s thinking about it.' },
  minute: { name: 'Minute hand', noun: 'the minute hand', look: 'The long hand of a very large clock. He took it to the grave so that nobody could take the last minute.', talk: 'It only ever says one thing.' },
  frostkey: { name: 'Frozen key', noun: 'the frozen key', look: 'She kept it safe for me. I kept it safe. It hasn’t melted, and my hands are warm. I think my hands are warm.', talk: 'I said thank you. To me, I suppose.' },
  rose: { name: 'White rose', noun: 'the white rose', look: 'Dead for as long as I have, and holding up better.', talk: 'It’s one of the few things here that listens.' },
};

const FRESH = {
  broken: false, knocked: false, entered: false, unlocked: false, shelved: false, crowned: false, called: false, doll: false, played: false, lit: false,
  winched: false, discs: [3, 2, 0, 1], crypt: false, met: false, risen: false, heard: false, truth: false, tower: false, hand: false, weight: false, faced: false, forgiven: false, asked: false, stayed: false, ended: false,
  taken: [], seen: [],
};
export const SIGNS = ['moon', 'owl', 'rose', 'bell']; // what the discs on the crypt can show, and the order that opens it

export function createStory(fx) {
  const did = structuredClone(FRESH); // what has happened so far. Saved with the game
  const { give, lose } = fx, has = id => did.taken.includes(id), take = id => { did.taken.push(id); fx.take(id); };
  const FRAGILE = 'It’s too dark in there to see my own hand. Something in there can see it perfectly well. I need a light.';
  const down = () => did.lit ? { go: 'cupboard' } : 'Stuck fast. Something on the other side is holding the knob. Gently.';
  const ready = () => did.hand && did.weight;
  const placed = line => { if (!ready()) return line; did.faced = true; return [line, () => fx.confront(), '@lord No.', '@lord It is a minute to midnight. It will always be a minute to midnight.', '@lord And as long as it is, Rose, you are only late home.']; };
  const push = () => {
    if (!did.weight) return 'There’s a hook where the pendulum should hang. It’s been waiting so long it’s worn thin.';
    if (!did.hand) return 'It swung once and stopped. It can’t count to midnight with only one hand.';
    if (!did.forgiven) return 'He’s standing between me and the clock, and he has no intention of moving.';
    did.ended = true;
    return ['It only takes a push.', () => fx.midnight(), 'One.', 'Two.', 'Oh. I remember the ice. I remember it was beautiful.'];
  };
  const under = () => {
    if (did.truth) return 'The water’s closed over. There’s nobody under there now. I’m up here.';
    did.truth = true; fx.crack();
    return ['The ice has opened. There’s someone under it.', () => fx.card('ice', 'A woman floating beneath the ice. She has my coat, my scarf, and my face.', () => {
      fx.shock(.4); fx.play('ghost', { delay: .6 }); fx.say(['She’s wearing my coat.', 'She’s wearing my scarf.', 'She’s wearing my face.', () => give('frostkey'), 'I took the key out of her hand. She let go as if she’d only been minding it.', 'So that’s how I got here. I never left.']);
    })];
  };
  const stay = () => {
    if (!did.forgiven) return ['“Papa, let me by.”', '@lord You went out on the ice, and I turned my back for one minute. I have it still. I shall not spend it.', 'He’s not angry. I’d have known what to do with angry.'];
    if (!did.asked) { did.asked = true; return ['@lord One more night, Rose? Say it again, and I’ll leave the clock as it is. The fire’s lit. There’s tea.', 'If I ask him again, I’ll never leave. If I push the pendulum, I will.']; }
    did.ended = did.stayed = true; return ['“One more night, Papa.”', '@lord There’s my girl.', () => fx.again(), 'It’s warm here. I’m nearly sure it’s warm.'];
  };
  const disc = i => {
    const turn = () => {
      if (did.crypt) return 'They’ve sunk into the stone. They’ve said what they had to say.';
      did.discs[i] = (did.discs[i] + 1) % 4; fx.turn(i);
      if (did.discs.some((s, j) => s !== j)) return `${['The first', 'The second', 'The third', 'The last'][i]} disc grinds round. ${['A moon.', 'An owl.', 'A rose.', 'A bell.'][did.discs[i]]}`;
      did.crypt = true; fx.openCrypt(); return ['Moon, owl, rose, bell.', 'The stone door slides back, and the dark comes out to have a look at me.'];
    };
    return { look: () => `A stone disc, carved with ${['a moon', 'an owl', 'a rose', 'a bell'][did.discs[i]]}. It turns.`, use: turn, tap: turn, talk: 'I asked what it wanted. Stone is very good at not saying.', iron: 'Force won’t do it. This wants to be told something.' };
  };

  const script = {
    /* ---------- The gates ---------- */
    gates: {
      look: 'Chained shut, from the inside. The road beyond goes ten yards and then forgets where it was going.',
      use: 'I shook them. The snow fell off. The chain didn’t so much as rattle.',
      talk: '“Let me out,” I said. Then I wondered who I was telling.',
      iron: 'I put my whole weight on it. The bar bent. Then it straightened, looking embarrassed.',
    },
    prints: {
      look: 'Footprints in the snow. They start where I woke up, and they go towards the house. None of them lead here.',
      use: 'My boot fits exactly. I’d rather it hadn’t.',
      talk: 'I called out, in case somebody was still attached to them.',
    },
    carriage: {
      look: () => has('iron') ? 'A carriage, on its side, with nobody in it. The door is open and the seat is wet.' : 'A carriage, on its side, with nobody in it. There’s an iron bar wedged through the wheel.',
      use: () => { if (has('iron')) return 'The seat’s soaked through. Lake water, by the smell. So is my coat, come to think of it.'; take('iron'); give('iron'); return 'It came free with a shriek. I assume that was the iron.'; },
      talk: 'I asked if anyone was hurt. The wheel turned, about an inch.',
    },
    owl: {
      look: 'An owl on the gatepost. A stone one. I’m almost sure it was facing the other way.',
      use: 'I reached up to touch it. It blinked. I’ve decided it was snow.',
      talk: () => { fx.play('owl'); return '“Who?” it said. I told it I’d been hoping it could tell me.'; },
      ring: 'It isn’t that sort of owl.',
    },
    toFront: { look: 'The drive goes up to the house. The house is looking back down it.', use: { go: 'toFront' }, tap: { go: 'toFront' }, talk: 'I announced myself to the trees. They drew in a little.' },

    /* ---------- The front of the house ---------- */
    toDrive: { look: 'Back down the drive, to the gates.', use: { go: 'toDrive' }, tap: { go: 'toDrive' }, talk: 'My voice went down the drive and didn’t come back.' },
    toGraves: { look: 'A path round the side of the house. There are headstones at the end of it, leaning in to talk.', use: { go: 'toGraves' }, tap: { go: 'toGraves' }, talk: 'I said hello to the headstones. It pays to be polite to the majority.' },
    fountain: {
      look: () => did.broken ? 'Broken ice, black water. Nothing in it now. I’d still keep my hands to myself.' : 'Frozen solid in the middle of a splash. There’s something brass under the ice. A ring.',
      use: () => did.broken ? 'I’m not putting my hand in there again. It might be given back.' : 'I knocked on the ice with my knuckles. Something underneath knocked back. I need something heavier than knuckles.',
      talk: 'I made a wish. I’d like it back now, please.',
      iron: () => { if (did.broken) return 'It’s been hit enough.'; did.broken = true; fx.smash(); give('ring'); return ['One good blow. The ring came up into my hand…', '…and so did a hand.', 'It’s gone. It was very white, and it let go politely. I am going to keep moving.']; },
    },
    frontDoor: {
      look: () => did.knocked ? 'Open. It’s warmer inside. I don’t find that reassuring.' : 'There’s no handle, and no keyhole. Only a brass face with its mouth open, as if something’s been taken out of it.',
      use: () => did.knocked ? enter() : 'I pushed. It might as well be painted on. The brass face looks hungry.',
      tap: () => did.knocked ? enter() : script.frontDoor.look(),
      talk: () => did.knocked ? '“Hello?” The house said it back, but not as a question.' : 'I shouted into the brass mouth. It swallowed.',
      ring: () => { lose('ring'); did.knocked = true; fx.knock(); return ['The ring goes between its teeth, and it bites down. I knocked, once.', 'It knocked three times.', 'The door’s opening. Nobody’s opening it.']; },
      iron: 'It’s four inches of oak. I’d only be annoying it.',
    },
    litWindow: {
      look: () => did.risen ? 'He’s at the window. He isn’t pretending not to be.' : 'One window’s lit. There’s someone standing in it. There’s… no. Curtains.',
      use: 'Too high to reach. I’m a little relieved.', talk: '“I can see you,” I called. The light went out, and came back on a little nearer.',
    },
    snowman: {
      look: 'A snowman in a top hat. Somebody’s given him a pocket watch. It says a minute to midnight.',
      use: 'I straightened his hat. He’s colder than snow ought to be.', talk: 'He’s a good listener. He leaned in.', skull: 'He looked hopeful. I had to disappoint him.',
    },

    /* ---------- The graveyard ---------- */
    toFront2: { look: 'Back round to the front of the house.', use: { go: 'toFront2' }, tap: { go: 'toFront2' }, talk: 'The house didn’t answer. It was listening, though.' },
    toLake: {
      look: 'A gap in the hedge, and a white emptiness beyond it. The lake.', use: { go: 'toLake' }, tap: { go: 'toLake' }, talk: 'The wind off the ice knew my name. I didn’t like how it said it.',
    },
    grave: {
      look: () => did.truth ? 'ROSE BLACKWOOD. 1819 to 1841. Beloved daughter. It’s empty because I’m standing next to it.' : 'The newest stone, and the only one with flowers. White roses. The name’s under moss: R, O… The grave is open. The earth’s been thrown out from the inside.',
      use: () => did.truth ? 'I brushed the snow off the name. It seemed only manners.' : 'I scraped at the moss. “31st December 1841.” That’s tonight. I think that’s tonight.',
      talk: 'I looked down into it and said “Hello?” It’s the right length. I don’t know why I noticed that.',
      rose: 'No. This one’s for somebody else.', skull: 'It isn’t his. It’s far too well kept.',
    },
    angel: {
      look: 'A stone angel with its face in its hands. It was over there before. Its feet are in different footprints.',
      use: 'I tried to see its face. The fingers closed a little tighter.', talk: '“What’s the matter?” I asked. It peeped.',
    },
    stones: {
      look: 'Blackwoods. Blackwoods all the way back. Not one of them made it past midnight.', use: 'I tidied the ivy off one. Someone had scratched “IS IT TOMORROW YET” underneath.', talk: 'I asked if there was room for one more. There was a sort of shuffling.',
    },
    cryptDoor: {
      look: () => did.crypt ? 'Open. The steps go down, and the cold comes up.' : 'The Blackwood crypt. There’s no lock, only four stone discs across the door, each with a little picture on it.',
      use: () => cryptIn(), tap: () => did.crypt ? cryptIn() : script.cryptDoor.look(), talk: 'I knocked. I regretted it, and so did they, from the sound of it.', iron: 'It’s two tons of granite and a principle.', matches: () => did.crypt ? FRAGILE : 'There’s nothing to light but my own face.',
    },
    disc1: disc(0), disc2: disc(1), disc3: disc(2), disc4: disc(3),

    /* ---------- The lake ---------- */
    toGraves2: { look: 'Back through the hedge, to the graves.', use: { go: 'toGraves2' }, tap: { go: 'toGraves2' }, talk: 'Something in the hedge held its breath.' },
    ice: {
      look: () => did.risen ? 'There’s a crack running all the way across, from the far shore to my feet.' : 'Black ice, a foot thick. There’s nothing under it. I’ve decided there’s nothing under it.',
      use: 'I put one foot on it. My whole body said no, as if it had been asked before.', talk: 'It groaned. Lakes do that. They do it when something turns over.', iron: 'I hit it once. From a long way down, something hit it back.',
    },
    hole: { look: under, use: under, tap: under, talk: () => did.truth ? '“Goodnight, Rose,” I said. It’s very odd, being on both ends of that.' : '“Are you all right down there?” Bubbles.' },
    village: {
      look: 'Lights on the far shore. A village. They’re all out in the square, looking up at the church clock.', use: 'It’s too far. It was always just too far.', talk: 'I waved. They’re about to sing. They’ve been about to sing for a very long time.',
    },
    skates: {
      look: 'A pair of ice skates on the jetty, laces frozen stiff. There’s a name inside. R. BLACKWOOD.', use: 'They fit. I took them off again quite quickly.', talk: 'They’ve nothing to say. They only ever went one way.',
    },
    sun: { look: 'The sun.', use: 'I held up my hand. It went straight through.', talk: '“Good morning.”' },

    /* ---------- The drawing room ---------- */
    window: {
      look: 'The moon hasn’t moved since I arrived. Nor has the owl.',
      use: 'Painted shut. From the outside.',
      talk: 'I breathed on the glass. Something wrote “hello” back.',
    },
    door: {
      look: () => did.unlocked ? 'Open at last. I can hear the rest of the house breathing out there.' : 'Locked. From this side, which is not where the key is.',
      use: () => did.unlocked ? { go: 'door' } : 'It won’t budge. I need the key.',
      tap: () => did.unlocked ? { go: 'door' } : script.door.look(),
      talk: 'I knocked. Something knocked back, politely, once.',
      key: () => { lose('key'); did.unlocked = true; fx.unlock(); return 'The lock turns with a sigh, and the door opens before I touch it.'; },
      iron: 'I gave it a shove with the iron. The door gave me one back.',
    },
    fire: {
      look: 'A roaring fire, and nobody home to light it. It gives no heat at all.',
      use: 'I put my hand in the flames. It was like reaching into a cellar.',
      talk: 'It crackled in a way I can only describe as sarcastic.',
      book: 'Burn a book in this house? I’d like to live until breakfast.',
      iron: 'I gave it a poke. It gave me a look.', letter: 'It went in, and came out again. Unsinged, and slightly damp.',
    },
    portrait: {
      look: () => did.truth && did.risen ? 'An empty chair in an empty frame. He’s gone to stand by his clock.' : did.risen ? 'The frame’s still here. The chair’s still in it. Lord Blackwood isn’t.' : 'Lord Blackwood, 1841. His eyes were painted by someone who understood grudges.',
      use: () => did.risen ? 'The canvas is warm where he was sitting.' : 'I tried to straighten him. He straightened me instead.',
      talk: () => did.risen ? '“You can come out now.” He already has. That’s rather the trouble.' : '“Good evening, your lordship.” His moustache disapproved.',
      skull: 'I held them side by side. Same cheekbones. Oh dear.',
    },
    clock: {
      look: 'One minute to midnight. It ticks, but it doesn’t mean it.',
      use: 'I moved the hand forward. It moved it back.',
      talk: 'I asked it the time. It’s being coy.',
      key: 'Too big. This key wants a door.', pendulum: 'It already has one, and it’s doing its best. This belongs to something much larger.', minute: 'Three feet too long. There must be a bigger clock.', winder: 'Too small. It wants something that sings.',
    },
    sheet: {
      look: 'It’s only a chair. I’m going to keep telling myself it’s only a chair.',
      use: 'I lifted a corner. There’s another sheet underneath. I stopped there.',
      talk: '“Hello?” The sheet breathed in, and very carefully did not breathe out.',
    },
    chair: {
      look: 'The cushion is still warm, and the tea is still steeping.',
      use: 'I’d rather not sit on whoever’s already sitting there.',
      talk: 'I said good evening to the empty chair. The springs creaked.',
    },
    armour: {
      look: 'Polished this morning. Someone here has their priorities.',
      use: 'I shook its hand. It shook back a moment too long.',
      talk: '“Anyone in there?” Echo. Echo. “No.”',
      skull: 'He already has one. I checked.',
    },
    bookcase: {
      look: () => did.shelved ? 'The full set. The dust has already started to settle.' : 'Every spine reads “Blackwood”. Volume nine is missing, and the dust says recently.',
      use: () => did.shelved ? 'I’m not taking volume nine out again. It looks happy.' : 'I pulled a few. No secret passage. Perhaps it wants the full set.',
      talk: 'I whispered, as one does. It shushed me anyway.',
      book: () => { lose('book'); fx.shelve(); did.shelved = true; give('key'); return 'Volume nine slides home. Something clicks, and an iron key drops into my palm.'; },
    },
    book: {
      look: 'A red book, sitting up in the chair as if it had been reading. Volume nine.',
      use: () => { take('book'); give('book'); return 'Volume nine. It’s warmer than a book ought to be.'; },
      talk: 'It rustled. I think I lost its place.',
    },
    skull: {
      look: 'A human skull, used as a bookend. There are no books.',
      use: () => { take('skull'); give('skull'); return 'I’ll borrow you. You look like good company.'; },
      talk: '“Alas,” I began. He’d heard it.',
      book: 'He says he’s waiting for the film.',
    },

    /* ---------- The hallway ---------- */
    outside: { look: 'The front door. It’s on this side of the house after all. It must have needed a minute.', use: { go: 'outside' }, tap: { go: 'outside' }, talk: 'I asked it where it had been. It creaked, evasively.' },
    back: {
      look: 'The drawing room. From out here, it almost looks cosy.',
      use: { go: 'back' }, tap: { go: 'back' },
      talk: 'I said I’d be right back. The fire crackled doubtfully.',
    },
    coat: {
      look: () => did.risen ? 'The stand’s bare. He’s taken his coat. And his hat.' : 'A coat, a hat, and a stand. I apologised to it before I realised.',
      use: () => did.risen ? 'The hooks are still swinging.' : 'I checked the pockets. Somebody had already checked mine.',
      talk: () => did.risen ? 'I asked the stand which way he went. It pointed up.' : '“After you,” I said. It insisted.',
      skull: 'No. It’s quite convincing enough already.',
    },
    lady: {
      look: () => did.truth ? 'Mother. She wasn’t looking sorry for a stranger, all this time. She was looking at me.' : 'Lady Blackwood. No date. She looks sorry for whoever is standing here.',
      use: 'The paint is wet around the eyes.',
      talk: () => did.truth ? '“I know,” I told her. “I know now.” The candles stood up very straight.' : 'I asked what happened to her. The candles leaned in to listen.',
      skull: 'She looked away. I’m almost certain she looked away.', rose: 'She has hers. This one was always going to be for him.',
    },
    mirror: {
      look: () => did.truth ? 'There I am. Wet hair, blue lips, my own good coat. I don’t know why I couldn’t see it before.' : 'There’s the hall. There are the candles. There’s no me.',
      use: 'I waved. After a while, something waved back.',
      talk: 'My voice came back a little older.',
    },
    roses: {
      look: () => did.truth && !has('rose') ? 'White roses. All dead but one. She’s been keeping it back.' : 'White roses, long dead. The same kind she’s holding in the portrait.',
      use: () => { if (has('rose')) return 'I’ve got mine. The rest are hers.'; if (!did.truth) return 'One petal fell. It took its time.'; did.taken.push('rose'); give('rose'); return 'There’s one with all its petals. I think she’s been saving it for me to give away.'; },
      talk: 'They’ve heard it all before.',
    },
    bust: {
      look: () => did.crowned ? did.met ? 'He looks very settled. But I’ve seen the rest of him now, and it’s waiting.' : 'He suits it. Or it suits him. Someone’s very pleased, at any rate.' : 'Marble shoulders, and nothing on top. The plaque says “In good company”.',
      use: () => { if (did.crowned && did.met) { did.crowned = false; fx.uncrown(); give('skull'); return 'Sorry, your lordship. It turns out you’re needed elsewhere.'; } return did.crowned ? 'I’m not undoing my best work.' : 'It wobbles. It could do with a head on its shoulders.'; },
      talk: () => did.crowned ? '“Better?” He grinned. He doesn’t have a choice.' : 'It was all going in one ear… no. No, it wasn’t.',
      skull: () => {
        if (did.met) return 'He has a body of his own to go to. It’s holding something I need.';
        lose('skull'); did.crowned = true; fx.crown(); if (did.called) return 'Back where he likes it.';
        did.called = true; give('winder'); return ['A perfect fit. A little drawer slides out of the plinth, with a silver winder in it.', 'And now there’s someone on the stairs.'];
      },
    },
    stairs: {
      look: () => did.called ? 'She went up, and she didn’t use the steps.' : 'They go up into moonlight. I can’t see a window up there.',
      use: () => did.called ? { go: 'stairs' } : 'The third stair creaked. Then the ninth did, and I was still on the third. Not yet.',
      tap: () => did.called ? { go: 'stairs' } : script.stairs.look(),
      talk: '“Is anybody up there?” The silence was very specific.',
    },
    cupboard: {
      look: () => did.lit ? 'The door under the stairs. It’s let go of the knob. I can see steps, going down.' : 'A cupboard under the stairs. The scratches are on this side, which is something.',
      use: down, tap: () => did.lit ? down() : script.cupboard.look(), talk: () => did.lit ? 'I knocked. It said nothing, from further down.' : 'I knocked. It said “occupied”.', iron: 'It pulled the iron out of my hand, had a look at it, and gave it back.', matches: 'A match would last as far as the second step. I’d like to come back up.',
    },

    /* ---------- Upstairs ---------- */
    downstairs: { look: 'Back down to the hall.', use: { go: 'downstairs' }, tap: { go: 'downstairs' }, talk: '“Mind the ninth stair,” somebody said. It may have been me.' },
    scratched: {
      look: () => did.truth ? 'Someone’s put the face back. It’s mine. “Rose, 1841.” She looks as though she’s about to say something.' : 'Somebody’s scratched the face out of this one. A red coat, a yellow scarf, a white rose. I’ve got that coat. I’ve got that scarf.',
      use: () => did.truth ? 'I touched the paint. She was colder than I was. Only just.' : 'The scratches are fresh. There’s paint under my nails.',
      talk: () => did.truth ? '“Hello, Rose.” It was nice to be introduced at last.' : '“Who are you?” I said. We both waited.',
    },
    bells: {
      look: 'Bells for the servants. Dining room. Study. “Miss Rose” is swinging, all on its own.', use: 'I stopped it with a finger. It waited until I’d let go.', talk: 'I said there was nobody left to come. One of them rang.',
    },
    trunk: {
      look: 'A travelling trunk, packed for a long way. There’s a gap in it the shape of a red coat.', use: 'A ticket for the New Year coach, one way. It would have gone from the other side of the lake.', talk: '“Going somewhere?” No answer. No, then.',
    },
    bedroomDoor: { look: 'Somebody’s kept this door oiled.', use: { go: 'bedroomDoor' }, tap: { go: 'bedroomDoor' }, talk: 'I knocked, and said “it’s only me”. I don’t know why I said that.' },
    towerDoor: {
      look: () => did.tower ? 'The stair goes up into the clock tower. Nothing’s ticking.' : 'A narrow door, furred with frost. The keyhole’s full of ice. There ought to be ticking behind it.',
      use: () => did.tower ? { go: 'towerDoor' } : 'Locked, and so cold it burns. It would want a key that didn’t mind the cold.',
      tap: () => did.tower ? { go: 'towerDoor' } : script.towerDoor.look(), talk: 'I listened. On the other side, something had stopped, and was holding its breath.', key: 'Wrong lock. Wrong temperature.', iron: 'The iron stuck to the frost. I had to ask for it back.', matches: 'The flame leaned away from the lock. I don’t blame it.',
      frostkey: () => { lose('frostkey'); did.tower = true; fx.play('lock'); fx.play('door', { delay: .6 }); return 'Ice into ice. It turns without a sound, and the frost runs down the door like tears.'; },
    },
    /* ---------- The bedroom ---------- */
    landingDoor: { look: 'Back to the landing.', use: { go: 'landingDoor' }, tap: { go: 'landingDoor' }, talk: 'I told the room I’d be back. It plumped a pillow.' },
    bed: {
      look: () => did.played ? 'The covers are turned down. There’s a dent in the pillow. I’m not looking underneath.' : 'The bed’s been turned down for someone. The sheets are soaking wet.',
      use: 'I sat down. Beside me, the mattress sank a little more.', talk: '“Goodnight,” I said. “Goodnight,” said the bed, or something under it.',
    },
    lantern: {
      look: 'A lantern, in the window, where you’d put one to guide somebody home. It’s gone out.',
      use: 'I tried it at the candles. The flame just looked at it. Every fire in this house is cold. I need a real one.',
      talk: 'I asked who it was waiting for. The glass misted over.',
      matches: () => { lose('matches'); take('lantern'); did.lit = true; fx.play('match'); return ['It caught. It’s warm. It’s the first warm thing I’ve touched all night.', 'Downstairs, something let go of a doorknob.']; },
    },
    musicbox: {
      look: () => did.played ? 'It’s run down. I could wind it again. I don’t think I will.' : 'A music box, with a little skater under glass. There’s a hole in the side for a winder.',
      use: () => did.played ? 'Not again. I don’t want to find out who else knows the tune.' : 'The lid’s stuck. It won’t open until it’s been wound.', talk: 'I hummed at it. It seemed to think I was flat.',
      winder: () => {
        lose('winder'); did.played = true; fx.play('musicbox'); give('matches');
        return ['The skater turns, and there’s a box of matches under her. “For when it gets dark. Mama.”', 'I know this tune. I don’t know how I know it. It stops one note short.', () => fx.play('lastnote', { x: -3.6 }), '…', 'Something under the bed just finished it.'];
      },
      key: 'Much too big. It wants something the size of a butterfly.',
    },
    dollhouse: {
      look: () => { if (did.doll) return 'Only one little figure in it now. I’ve counted. I keep counting.'; did.doll = true; return ['It’s this house. Every chair, every candle.', 'There’s a tiny figure in the tiny bedroom, in a red coat, bending down to look in a tiny doll’s house.', 'There’s somebody standing behind her.', () => fx.behind()]; },
      use: 'I moved the little chair in the little drawing room. Downstairs, something scraped.', talk: 'I said hello through the window. My voice came in through mine.',
    },
    sampler: {
      look: ['A child’s sampler. Four pictures in a row, and a rhyme.', '@letter The moon went in, the owl took flight. The rose lay down. The bell said goodnight.'],
      use: 'It’s nailed to the wall. Rather a lot of nails, for a sampler.', talk: 'I read it aloud. On the last word, a bell somewhere agreed.',
    },
    diary: {
      look: ['The last page. The ink’s run.', '@letter 31st December. Papa has locked the gates, and says I shan’t go. But the lake is frozen right across.', '@letter I shall be on the other side by midnight.'],
      use: 'The pages after that are stuck together. They smell of the lake.', talk: 'I told it I wouldn’t tell anyone.',
    },

    /* ---------- The cellar ---------- */
    upstairs: { look: 'Back up to the hall. I’d know that patch of light anywhere. I’ve been staring at it.', use: { go: 'upstairs' }, tap: { go: 'upstairs' }, talk: 'I said I was just coming. Two of us started up the steps. I didn’t look round.' },
    well: {
      look: () => did.winched ? 'The chain’s run back down, all by itself. It’s gone very tight.' : 'A well, under the house. It goes all the way out to the lake. There’s a chain going down, and something heavy on it.',
      use: () => did.winched ? 'No. It’s had its turn.' : 'I pulled the chain by hand. It pulled mine.', talk: '“Hello,” I said. “Rose,” it said. I don’t know anyone called Rose.',
      iron: () => winch(),
    },
    winch: {
      look: () => did.winched ? 'It’s done its work. The handle’s still turning, a little, on its own.' : 'A winch, with no handle. There’s only a square socket.',
      use: () => did.winched ? 'I’m not winding up whatever else is down there.' : 'It won’t turn by hand. It wants a bar, with a square end.', talk: 'It squeaked. I squeaked back. We were both being brave.',
      iron: () => winch(),
    },
    tally: {
      look: ['Scratches on the wall. Fives, and fives, and fives, right up to the ceiling. Somebody’s been counting nights.', 'The last one’s fresh. The stone dust is still falling.', 'It’s my handwriting. You wouldn’t think a scratch could have handwriting.'],
      use: 'I picked up the nail. My fingers knew just where to hold it.', talk: 'I began to count aloud. Something in the corner counted with me, and got ahead.',
    },
    wine: { look: 'Blackwood port, 1841. Every bottle. They must have been planning quite a party.', use: 'I pulled one out. It was full of lake.', talk: 'A cork went, politely, at the back.', skull: 'He looked wistful.' },
    eyes: { look: 'There’s something in the corner. It’s got too many eyes, and it’s shut all of them so I won’t notice.', use: 'I held up the light. It went back a step. So did I.', talk: '“I can see you.” “We know,” it said.', iron: 'I waved the iron at it. It clapped.' },

    /* ---------- The crypt ---------- */
    cryptOut: { look: 'The steps back up to the snow.', use: { go: 'cryptOut' }, tap: { go: 'cryptOut' }, talk: 'I told them I was only visiting. Someone laughed, in the wall.' },
    tomb: {
      look: () => { if (did.risen) return 'Empty. The stone’s still warm. It was never warm before.'; did.met = true; return ['Lord Edmund Blackwood. The lid’s been pushed aside.', 'He’s holding the hand of a clock against his chest. A long one. And there’s nothing at all above his collar.']; },
      use: () => { if (did.risen) return 'There’s room for one. No, thank you.'; did.met = true; return 'I took hold of the clock hand, and pulled. He pulled back. He won’t give it to someone he can’t see. He’d need his head for that.'; },
      talk: () => did.risen ? '“Hello?” Nobody home. That’s so much worse.' : 'I explained the situation. He’s got no ears, so I’m not sure how much went in.',
      skull: () => {
        lose('skull'); did.met = did.risen = true;
        return ['I set it down where it belongs, and turned it to face me.', () => fx.rise(), 'The fingers are opening. One. Two. Three. Four.', () => give('minute'), '@lord Thank you, child.', () => fx.vanish(), 'The tomb’s empty.', () => fx.crack(true), 'And a long way off, out on the lake, something cracked from end to end.'];
      },
      iron: 'I tried to lever it out of his grip. He tutted. I don’t know with what.', rose: 'He isn’t in.',
    },
    ladyTomb: { look: 'Lady Eleanor Blackwood. “She sat up waiting.” There’s a candle, and it’s the only one here that isn’t looking at me.', use: 'I laid my hand on the marble. It was the temperature of a hand.', talk: '“Was it you, on the stairs?” The candle bowed.', rose: 'She gave it to me to give away. I don’t think she’d want it back.' },
    niche: { look: () => did.truth ? 'A place set aside for Rose. I’m sorry, Papa. I’m not using it.' : 'An empty place, swept clean, with a cushion. The plaque says “Not yet”.', use: 'I measured it against myself, without meaning to. It would do.', talk: 'It echoed. It sounded like an invitation.' },
    bones: { look: 'Several generations, filed by size. The Blackwoods were thorough.', use: 'I put one back that had fallen out. A hand patted mine.', talk: 'I asked if they were comfortable. There was a general murmur of no.', skull: 'They all turned to look. He’s something of a celebrity.' },

    /* ---------- The clock tower ---------- */
    towerDown: { look: 'The stair back down to the landing.', use: { go: 'towerDown' }, tap: { go: 'towerDown' }, talk: 'I said I’d only be a minute. That’s rather the difficulty.' },
    dial: {
      look: () => did.hand ? 'A minute to midnight. It’s all in one piece at last. It’s only waiting for a push.' : 'The great clock, from behind. The hour hand’s on twelve. There’s no other hand. So that’s how you stop a night.',
      use: 'I pushed the hour hand. It’s waiting for its other half.', talk: '“It’s late,” I told it. It knows.',
      minute: () => { lose('minute'); did.hand = true; fx.fit(); return placed('It slides on to the spindle, and quivers. One minute to midnight.'); },
      pendulum: 'Not on the face. It hangs below, on the hook.', rose: 'It isn’t the clock I need to win over.',
    },
    pendulum: {
      look: () => did.weight ? 'It hangs dead still. I’ve never seen anything want so much to move.' : 'A long rod with a bare hook at the end, where a pendulum used to be.',
      use: push, tap: () => did.weight ? script.pendulum.look() : push(), talk: '“Go on,” I whispered.',
      pendulum: () => { lose('pendulum'); did.weight = true; fx.fit(); return placed('Back on its hook. All the gears leaned in.'); },
      iron: 'It wants to swing, not be hit.', minute: 'That goes on the face.',
    },
    father: {
      look: () => did.forgiven ? 'My father. He’s smaller than his portrait.' : 'Lord Blackwood. He’s wearing his head. He’s looking at me the way you’d look at something on a high shelf.',
      use: () => did.forgiven ? 'I took his hand. It was colder than mine. We’ve both been out in it.' : 'I tried to go round him. There was more of him there too.', talk: stay, minute: 'I’m not giving it back.', letter: 'He knows the handwriting. He looked away.', skull: 'He has it on.',
      rose: () => {
        lose('rose'); did.forgiven = true;
        return ['I held out the rose. He looked at it for a long time, even for here.', '@lord You went out on the ice.', '“I know, Papa. You can stop looking for me now. I’m here.”', '@lord I thought, if it were never tomorrow…', '“I know.”', () => fx.lordYields(), 'He’s stepped away from the clock.', '@lord Push it, and it’s over. Or stay. I’ll not lock the gates this time. It will have to be you who says.'];
      },
    },
    gears: { look: 'Teeth as long as my arm. There’s a rag doll sitting in the biggest one, where a thumb might go.', use: 'I leaned on one. The whole tower took a breath, and let it go.', talk: 'I asked them what they were waiting for. All of them pointed at me, being round.', iron: 'Tempting. But I want it to start, not break.' },
  };
  function enter() { if (did.entered) return { go: 'frontDoor' }; did.entered = true; return { go: 'frontDoor', to: 'drawing', arrive: { x: -7.4, z: .6, heading: .9 } }; }
  function cryptIn() { return !did.crypt ? 'It won’t shift. It’s waiting for the discs.' : did.lit ? { go: 'cryptDoor' } : FRAGILE; }
  function winch() {
    if (did.winched) return 'The iron’s in there now, and I’m not reaching for it.';
    lose('iron'); did.winched = true;
    return ['The square end goes in as if it had been made for it.', () => fx.winch(), 'It’s heavy. It’s a good deal heavier than a bucket.', () => fx.snuff(), 'The light’s gone.', 'Something’s breathing, and I’m holding my breath.', () => { fx.lunge(); give('pendulum'); fx.after(1.5, () => fx.say(['It’s all right. It’s all right. It’s a pendulum, off a very big clock. Wet through.', 'There’s hair caught in the chain. It’s the same colour as mine.'])); }];
  }

  const firsts = {
    drive: ['Cold. That’s the first thing.', 'Then gates, and snow, and me, standing in it, as though I’d been put down here and forgotten.', 'I don’t remember the road. I don’t remember setting out.', 'There’s a letter in my satchel.'],
    front: ['Blackwood Manor. I know the name. I don’t know how I know it.'],
    graves: ['A family plot. It’s a big family. It’s a very quiet family.'],
    lake: () => did.risen ? [] : ['The lake, frozen from shore to shore. My teeth have started chattering. They didn’t before.'],
    drawing: ['I came in by the front door. This isn’t the hall.', 'And there isn’t a front door behind me any more.'],
    hall: ['So this is the hall. It was only being shy.'],
    landing: ['Nobody up here. But the air smells of roses, and the carpet’s wet.'],
    bedroom: ['A girl’s room. Everything dusted, and nothing moved. Somebody’s been waiting.'],
    cellar: ['It’s black as a pocket. If I keep the light up, I can see most of what isn’t looking at me.'],
    crypt: ['Blackwoods to the left, Blackwoods to the right. I kept my elbows in.'],
    tower: ['The inside of the clock. It’s enormous, and it isn’t moving, and it knows I’m here.'],
  };
  const spare = {
    letter: 'I offered to have it read. Nobody was willing.', iron: 'There are things an iron bar can’t fix. I’m making a list.', ring: 'It rang against it, and I felt watched. It wants a mouth to go in.',
    book: 'Volume nine seems to have somewhere else in mind.', key: 'There’s no lock there. I did look.', skull: 'The skull and I agreed that wouldn’t help.', winder: 'There’s nothing there to wind. Except me.', matches: 'I’ve three matches. I’m not spending one on that.',
    pendulum: 'It swung at it, once, wistfully.', minute: 'It pointed, as it always does, at the last minute.', frostkey: 'My fingers have gone numb. It isn’t for that.', rose: 'No. It’s for somebody in particular.',
  };
  const nudges = () => {
    if (!has('iron')) return 'I ought to have something heavy with me. There’s a bar stuck through the wheel of that carriage by the gates.';
    if (!did.broken) return 'There was something brass under the ice, in the fountain. And I’ve an iron bar.';
    if (!did.knocked) return 'The brass face on the front door has nothing in its mouth. And I’ve a brass ring.';
    if (!did.entered) return 'The front door’s open. I suppose that’s an invitation.';
    if (!did.shelved) return 'The bookcase in the drawing room is missing volume nine. There’s a red book sitting in the chair.';
    if (!did.unlocked) return 'The bookcase gave me a key, and I’ve only met one locked door.';
    if (!did.called) return 'There’s a bust in the hall without a head, and a skull on the mantelpiece without a body. I’m not a doctor, but.';
    if (!did.played) return 'I’ve a little silver winder. Upstairs, in the bedroom, there’s something that wants winding.';
    if (!did.lit) return 'There’s a lantern in the bedroom window, and I’ve got real matches.';
    if (!did.winched) return did.seen.includes('cellar') ? 'The winch in the cellar wants a handle. Something with a square end. I’ve been carrying it all night.' : 'Whatever was holding the door under the stairs let go when I lit the lantern. I could go down.';
    if (!did.crypt) return 'Four discs on the crypt door, out in the graveyard. Four pictures on the sampler, in the bedroom. The rhyme has them in order.';
    if (!did.met) return 'The crypt’s open. Somebody in there has something of mine.';
    if (!did.risen) return did.crowned ? 'He won’t let go until he can see me. His head’s on the bust in the hall. I put it there.' : 'I’ve got his head. I ought to take it back to him, in the crypt.';
    if (!did.truth) return 'Something cracked, out on the lake. Past the graveyard. I don’t want to look. I’m going to have to look.';
    if (!did.tower) return 'A key made of ice, and a door on the landing covered in frost.';
    if (!ready()) return 'The great clock wants its hand and its pendulum. I’ve got what he hid.';
    if (!did.forgiven) return has('rose') ? 'The rose is for Papa.' : 'My letter might open, now I know who wrote it. I’ll look at it again.';
    return 'I can push the pendulum. Or I can talk to him, and stay.';
  };

  const say = r => typeof r === 'function' ? r(did) : r;
  return {
    state: () => structuredClone(did),
    restore(s) { // older saves know less, so anything missing is worked out or left as it was at the start
      for (const k in did) did[k] = structuredClone(s[k] ?? FRESH[k]);
      if (!s.taken) {
        did.taken = ['iron', ...['book', 'skull'].filter(i => s.items?.includes(i) || s[{ book: 'shelved', skull: 'crowned' }[i]])];
        did.broken = did.knocked = did.entered = true; did.called = !!s.crowned; did.seen = ['drive', 'front', 'drawing', ...(s.unlocked ? ['hall'] : [])];
      }
    },
    items(s) { // and nothing she needs may be missing, even if the game closed halfway through a sentence
      const items = (s.items ?? []).filter(i => i in ITEMS), add = (id, need) => { if (need && !items.includes(id)) items.push(id); };
      add('letter', true); add('iron', has('iron') && !did.winched); add('ring', did.broken && !did.knocked); add('book', has('book') && !did.shelved); add('key', did.shelved && !did.unlocked); add('skull', has('skull') && !did.crowned && !did.risen);
      add('winder', did.called && !did.played); add('matches', did.played && !did.lit); add('pendulum', did.winched && !did.weight); add('minute', did.risen && !did.hand); add('frostkey', did.truth && !did.tower); add('rose', has('rose') && !did.forgiven);
      return items;
    },
    // What she says on walking in
    arrive(room) {
      if (did.ended && room === 'dawn') return [() => fx.morning(), 'Oh. It’s morning.', 'I’d forgotten it came in colours.', '@lady There you are.', () => fx.glance(4.6, 14), 'They’re waiting for me, out on the ice. Papa’s taken his hat off. I’ve never seen him do that.', '“Happy New Year,” I said.', () => fx.walkOut()];
      if (room === 'tower' && did.faced) { if (did.forgiven) fx.lordYields(); else fx.lordStands(); }
      if (!did.seen.includes(room)) { did.seen.push(room); const l = say(firsts[room]); if (l?.length) return l; }
      if (did.risen && !did.heard && ['hall', 'drawing', 'landing'].includes(room)) { did.heard = true; return [() => fx.steps(), 'Someone’s walking about upstairs. Slowly. He knows which boards creak.']; }
    },
    over: () => did.ended,
    hint: () => nudges(),
    knows: id => id in script,
    act: (id, verb) => say(script[id][verb] ?? script[id].look), // tap means look, unless it's a way out
    useOn: (item, id) => say(script[id][item] ?? spare[item]),
    item: (id, verb) => say(ITEMS[id][verb]),
    combine: (a, b) => `I introduced ${ITEMS[a].noun} to ${ITEMS[b].noun}. They have nothing to say to each other.`,
  };
}
