// Every sound in the game: the files in assets/sounds, and how loud each plays (1 is as recorded).
// Several files means one is picked at random each time. loop: seconds before it repeats. See docs/SOUND.md.
export const SOUNDS = {
  wood: { files: ['wood-1', 'wood-2', 'wood-3', 'wood-4'], volume: .16 }, // footsteps are named after a room's floor
  snow: { files: ['snow-1', 'snow-2'], volume: .22 },
  dirt: { files: ['dirt-1', 'dirt-2'], volume: .2 },
  marble: { files: ['marble-1', 'marble-2', 'marble-3'], volume: .15 },
  fire: { files: ['fire'], volume: .75, loop: 7.6 },
  wind: { files: ['wind'], volume: .4, loop: 9.7 },
  clock: { files: ['clock'], volume: .16 },
  pickup: { files: ['pickup'], volume: .4 },
  shelf: { files: ['shelf'], volume: .6 },
  lock: { files: ['lock'], volume: .6 },
  door: { files: ['door'], volume: .45 },
  stone: { files: ['stone'], volume: .45 },
  // The grounds, the dark, and nasty surprises
  owl: { files: ['owl'], volume: .2 },
  smash: { files: ['smash'], volume: .7 },
  ice: { files: ['ice'], volume: .8 },
  knock: { files: ['knock'], volume: .7 },
  match: { files: ['match'], volume: .5 },
  winch: { files: ['winch'], volume: .5 },
  slab: { files: ['slab'], volume: .6 },
  sting: { files: ['sting'], volume: .75 },
  breath: { files: ['breath'], volume: .5 },
  above: { files: ['above'], volume: .8 },
  drip: { files: ['drip'], volume: .7, loop: 6.35 },
  gears: { files: ['gears'], volume: .5, loop: 4.65 },
  musicbox: { files: ['musicbox'], volume: .5 },
  lastnote: { files: ['lastnote'], volume: .5 },
  bell: { files: ['bell'], volume: .8 },
  ghost: { files: ['ghost'], volume: .4 },
};
// A room says which tune it wants (music: 'dread'), or gets the first. Each plays, fades, rests for a while, then plays again
export const MUSIC = { tunes: { music: .55, dread: .6 }, first: 2, rest: 35 };
