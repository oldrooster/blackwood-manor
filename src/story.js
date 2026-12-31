// What everything says and does. Each object answers to look, use and talk, and to items used on it.
// A reply is a line of text, or a function that changes the world and returns one.

export const ITEMS = {
  skull: { name: 'Skull', noun: 'the skull', look: 'Cracked, polished, and faintly smug.', talk: 'He was more talkative on the mantelpiece.' },
  book: { name: 'Volume nine', noun: 'volume nine', look: '“Blackwood, Volume IX”. Every page is blank except the last, which says “put me back”.', talk: 'I read it a line aloud. It turned its own page.' },
  key: { name: 'Iron key', noun: 'the iron key', look: 'Heavy, cold, and cut for a very old lock.', talk: 'Keys keep their mouths shut. That’s the point of them.' },
};

export function createStory({ give, lose, take, shelve }) {
  let unlocked = false, shelved = false;
  const script = {
    window: {
      look: 'The moon hasn’t moved since I arrived. Nor has the owl.',
      use: 'Painted shut. From the outside.',
      talk: 'I breathed on the glass. Something wrote “hello” back.',
    },
    door: {
      look: () => unlocked ? 'Unlocked. I can hear the rest of the house breathing behind it.' : 'Locked. From this side, which is not where the key is.',
      use: () => unlocked ? 'It’s open, but I’m not ready to leave this room just yet.' : 'It won’t budge. I need the key.',
      talk: 'I knocked. Something knocked back, politely, once.',
      key: () => { lose('key'); unlocked = true; return 'The lock turns with a sigh. The rest of the manor is waiting.'; },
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
      look: () => shelved ? 'The full set. The dust has already started to settle.' : 'Every spine reads “Blackwood”. Volume nine is missing, and the dust says recently.',
      use: () => shelved ? 'I’m not taking volume nine out again. It looks happy.' : 'I pulled a few. No secret passage. Perhaps it wants the full set.',
      talk: 'I whispered, as one does. It shushed me anyway.',
      book: () => { lose('book'); shelve(); shelved = true; give('key'); return 'Volume nine slides home. Something clicks, and an iron key drops into my palm.'; },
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
  };
  const spare = {
    book: 'Volume nine seems to have somewhere else in mind.', key: 'There’s no lock there. I did look.', skull: 'The skull and I agreed that wouldn’t help.',
  };
  const say = r => typeof r === 'function' ? r() : r;
  return {
    act: (id, verb) => say(script[id][verb]),
    useOn: (item, id) => say(script[id][item] ?? spare[item]),
    item: (id, verb) => ITEMS[id][verb],
    combine: (a, b) => `I introduced ${ITEMS[a].noun} to ${ITEMS[b].noun}. They have nothing to say to each other.`,
  };
}
