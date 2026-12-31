// What everything says and does. Each object answers to look, use and talk, and to items used on it.
// A reply is a line of text, or a function that changes the world and returns one.

export const ITEMS = {
  skull: { name: 'Skull', noun: 'the skull', look: 'Cracked, polished, and faintly smug.', talk: 'He was more talkative on the mantelpiece.' },
  book: { name: 'Volume nine', noun: 'volume nine', look: '“Blackwood, Volume IX”. Every page is blank except the last, which says “put me back”.', talk: 'I read it a line aloud. It turned its own page.' },
  key: { name: 'Iron key', noun: 'the iron key', look: 'Heavy, cold, and cut for a very old lock.', talk: 'Keys keep their mouths shut. That’s the point of them.' },
};

export function createStory({ give, lose, take, shelve, unlock, crown }) {
  const did = { unlocked: false, shelved: false, crowned: false }; // what has happened so far. Saved with the game
  const script = {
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
      key: () => { lose('key'); did.unlocked = true; unlock(); return 'The lock turns with a sigh, and the door opens before I touch it.'; },
    },
    fire: {
      look: 'A roaring fire, and nobody home to light it. It gives no heat at all.',
      use: 'I put my hand in the flames. It was like reaching into a cellar.',
      talk: 'It crackled in a way I can only describe as sarcastic.',
      book: 'Burn a book in this house? I’d like to live until breakfast.',
    },
    portrait: {
      look: 'Lord Blackwood, 1841. His eyes were painted by someone who understood grudges.',
      use: 'I tried to straighten him. He straightened me instead.',
      talk: '“Good evening, your lordship.” His moustache disapproved.',
      skull: 'I held them side by side. Same cheekbones. Oh dear.',
    },
    clock: {
      look: 'One minute to midnight. It ticks, but it doesn’t mean it.',
      use: 'I moved the hand forward. It moved it back.',
      talk: 'I asked it the time. It’s being coy.',
      key: 'Too big. This key wants a door.',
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
      book: () => { lose('book'); shelve(); did.shelved = true; give('key'); return 'Volume nine slides home. Something clicks, and an iron key drops into my palm.'; },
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

    /* The hallway */
    back: {
      look: 'The drawing room. From out here, it almost looks cosy.',
      use: { go: 'back' }, tap: { go: 'back' },
      talk: 'I said I’d be right back. The fire crackled doubtfully.',
    },
    coat: {
      look: 'A coat, a hat, and a stand. I apologised to it before I realised.',
      use: 'I checked the pockets. Somebody had already checked mine.',
      talk: '“After you,” I said. It insisted.',
      skull: 'No. It’s quite convincing enough already.',
    },
    lady: {
      look: 'Lady Blackwood. No date. She looks sorry for whoever is standing here.',
      use: 'The paint is wet around the eyes.',
      talk: 'I asked what happened to her. The candles leaned in to listen.',
      skull: 'She looked away. I’m almost certain she looked away.',
    },
    mirror: {
      look: 'There’s the hall. There are the candles. There’s no me.',
      use: 'I waved. After a while, something waved back.',
      talk: 'My voice came back a little older.',
    },
    roses: {
      look: 'White roses, long dead. The same kind she’s holding in the portrait.',
      use: 'One petal fell. It took its time.',
      talk: 'They’ve heard it all before.',
    },
    bust: {
      look: () => did.crowned ? 'He suits it. Or it suits him. Someone’s very pleased, at any rate.' : 'Marble shoulders, and nothing on top. The plaque says “In good company”.',
      use: () => did.crowned ? 'I’m not undoing my best work.' : 'It wobbles. It could do with a head on its shoulders.',
      talk: () => did.crowned ? '“Better?” He grinned. He doesn’t have a choice.' : 'It was all going in one ear… no. No, it wasn’t.',
      skull: () => { lose('skull'); did.crowned = true; crown(); return 'A perfect fit. And now there’s someone on the stairs.'; },
    },
    stairs: {
      look: 'They go up into moonlight. I can’t see a window up there.',
      use: 'The third stair creaked. Then the ninth did, and I was still on the third. Not yet.',
      talk: '“Is anybody up there?” The silence was very specific.',
    },
    cupboard: {
      look: 'A cupboard under the stairs. The scratches are on this side, which is something.',
      use: 'Stuck fast. Something on the other side is holding the knob. Gently.',
      talk: 'I knocked. It said “occupied”.',
    },
  };
  const spare = {
    book: 'Volume nine seems to have somewhere else in mind.', key: 'There’s no lock there. I did look.', skull: 'The skull and I agreed that wouldn’t help.',
  };
  const say = r => typeof r === 'function' ? r() : r;
  return {
    state: () => ({ ...did }),
    restore(s) { for (const k in did) did[k] = !!s[k]; },
    knows: id => id in script,
    act: (id, verb) => say(script[id][verb] ?? script[id].look), // tap means look, unless it's a way out
    useOn: (item, id) => say(script[id][item] ?? spare[item]),
    item: (id, verb) => ITEMS[id][verb],
    combine: (a, b) => `I introduced ${ITEMS[a].noun} to ${ITEMS[b].noun}. They have nothing to say to each other.`,
  };
}
