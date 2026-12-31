// What makes this game this game: its rooms, where it starts, and what the puzzles do to the world.
// Start here when making another one. The words are in story.js.
import { buildDrawingRoom } from './drawing.js';
import { buildHall } from './hall.js';

export const GAME = {
  id: 'blackwood-manor', // names the save in the browser, so it must differ between games on one site
  rooms: {
    drawing: { name: 'Drawing room', build: buildDrawingRoom },
    hall: { name: 'Hallway', build: buildHall },
  },
  start: { room: 'drawing', x: -7.4, z: .6, heading: .9 }, // heading 0 faces the camera, Math.PI the back wall
};

// Things story.js can make happen beyond giving, losing and taking items
export const effects = ({ rooms, ghost, sound }) => ({
  shelve() { rooms.drawing.shelve(); sound.play('shelf', { x: 8.4 }); },
  unlock() { rooms.drawing.unlock(); sound.play('lock', { x: -8.7 }); sound.play('door', { x: -8.7, delay: .5 }); },
  crown() { rooms.hall.crown(); sound.play('stone', { x: .5 }); ghost.summon(5.6, 2, -2.3); },
});
