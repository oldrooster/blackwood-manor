// Every sound in the game: the files in assets/sounds, and how loud each plays (1 is as recorded).
// Several files means one is picked at random each time. loop: seconds before it repeats. See docs/SOUND.md.
export const SOUNDS = {
  wood: { files: ['wood-1', 'wood-2', 'wood-3', 'wood-4'], volume: .16 }, // footsteps are named after a room's floor
  marble: { files: ['marble-1', 'marble-2', 'marble-3'], volume: .15 },
  fire: { files: ['fire'], volume: .75, loop: 7.6 },
  wind: { files: ['wind'], volume: .4, loop: 9.7 },
  clock: { files: ['clock'], volume: .16 },
  pickup: { files: ['pickup'], volume: .4 },
  shelf: { files: ['shelf'], volume: .6 },
  lock: { files: ['lock'], volume: .6 },
  door: { files: ['door'], volume: .45 },
  stone: { files: ['stone'], volume: .45 },
  ghost: { files: ['ghost'], volume: .4 },
};
// Plays, fades, rests for a while, then plays again
export const MUSIC = { file: 'music', volume: .55, first: 2, rest: 35 };
