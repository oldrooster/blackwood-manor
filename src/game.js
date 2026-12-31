// What makes this game this game: its rooms, where it starts, and what the puzzles do to the world.
// Start here when making another one. The words are in story.js.
import { buildDrive, buildFront, buildGraves, buildLake } from './grounds.js';
import { buildDrawingRoom } from './drawing.js';
import { buildHall } from './hall.js';
import { buildLanding, buildBedroom, buildTower } from './upstairs.js';
import { buildCellar, buildCrypt } from './below.js';

export const GAME = {
  id: 'blackwood-manor', // names the save in the browser, so it must differ between games on one site
  rooms: { // each is built the first time she goes there
    drawing: { name: 'Drawing room', build: buildDrawingRoom },
    hall: { name: 'Hallway', build: buildHall },
    drive: { name: 'The gates', build: buildDrive },
    front: { name: 'Front of the house', build: buildFront },
    graves: { name: 'Graveyard', build: buildGraves },
    lake: { name: 'The lake', build: buildLake },
    landing: { name: 'Landing', build: buildLanding },
    bedroom: { name: 'A bedroom', build: buildBedroom },
    cellar: { name: 'Cellar', build: buildCellar },
    crypt: { name: 'Crypt', build: buildCrypt },
    tower: { name: 'Clock tower', build: buildTower },
    dawn: { name: 'Morning', build: () => buildLake(true) },
  },
  start: { room: 'drive', x: -1.2, z: 1.2, heading: .3, items: ['letter'] }, // heading 0 faces the camera, Math.PI the back wall
};

// Things story.js can make happen beyond giving, losing and taking items. What a room looks like afterwards is up to
// its own show(state), which runs after everything she does
export const effects = ({ rooms, ghost, lord, sound, hero, room, options, after, jolt, glance, blackout, card, walk, go, end, say }) => {
  const play = (n, o) => sound.play(n, o), here = () => hero.pos.x, narrow = () => innerWidth < innerHeight;
  // The loud part of a scare. Everything still happens with Options > Sudden scares off, only quietly
  const shock = (dark = 0, n = 1) => { if (!options.scares) return; play('sting'); jolt(n); if (dark) blackout(dark); };
  return {
    play, after, card, say, shock, glance,
    shelve() { rooms.drawing.shelve(); play('shelf', { x: 8.4 }); },
    unlock() { rooms.drawing.unlock(); play('lock', { x: -8.7 }); play('door', { x: -8.7, delay: .5 }); },
    crown() { rooms.hall.crown(true); play('stone', { x: .5 }); ghost.summon(4.4, 1.25, -2.2); glance(narrow() ? 3.4 : 2, 6); },
    uncrown() { rooms.hall.crown(false); play('stone', { x: .5 }); },
    smash() { play('smash'); play('ice', { delay: .2, volume: .5 }); after(1.6, () => { room().hand?.(); shock(0, .8); }); },
    knock() { play('knock'); play('door', { delay: 2.2 }); },
    // Someone who wasn't there before, at the other end of the room
    behind() { sound.hushMusic(25); const x = here() - (narrow() ? 1.05 : 1.7); lord.appear(x, .5, { stay: 2.4, shy: 0, at: .75 }); glance(x + .5, 2.6); shock(0, .7); },
    winch() { play('winch', { x: 3 }); },
    snuff() { sound.hushMusic(30, .4); play('breath', { delay: .5 }); blackout(options.scares ? 3.2 : 1); },
    lunge() { if (options.scares) room().lunge?.(); shock(0, 1.2); },
    turn(i) { play('stone', { rate: .7 + i * .04 }); },
    openCrypt() { play('slab'); jolt(.35); },
    rise() { play('slab'); jolt(.5); sound.hushMusic(40, .4); },
    vanish() { play('ghost'); blackout(options.scares ? 2.2 : .8); after(.3, () => room().vanish?.()); },
    crack(far) { play('ice', { soft: far ? .6 : 0, volume: far ? .8 : 1 }); jolt(.2); },
    steps() { play('above'); },
    fit() { play('shelf'); play('stone', { delay: .3 }); },
    confront() { sound.hushMusic(60, .5); lord.appear(1.5, -1.7, { shy: 0 }); shock(.25, .6); },
    lordStands() { lord.appear(1.5, -1.7, { shy: 0, at: 1 }); }, lordYields() { lord.appear(3.6, -1.6, { shy: 0, at: .8 }); },
    midnight() {
      sound.hushMusic(1e6, .5); for (let i = 0; i < 12; i++) play('bell', { delay: i * 1.5, volume: 1 - i * .04 }); jolt(.6);
      glance(1.2, 5); after(1.5, () => lord.dismiss(false)); after(5, () => go('dawn', { x: -5.4, z: 1.4, heading: 1.3 }));
    },
    morning() { sound.track = 'music'; sound.musicAt = 6; ghost.life = 1e9; ghost.a = 0; ghost.group.position.set(5.4, 0, -4.4); ghost.dir = 0; ghost.base = 0; lord.appear(6.7, -4.6, { shy: 0, hat: false }); },
    walkOut() { walk([2, -1.6], [4.4, -4], [5.2, -7]); after(5, () => end('The End', 'The clock at Blackwood Manor struck twelve a very long time late. In the morning they found the house empty and the gates standing open. A single set of footprints led away from them, and none led back.')); },
    again() { blackout(60); play('clock', { delay: 1 }); after(2.5, () => end('One More Night', 'It is a minute to midnight at Blackwood Manor. It always is. There is snow at the gates, and somebody standing in it, wondering how she got there.')); },
  };
};
