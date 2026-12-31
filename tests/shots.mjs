// npm run shots. Pictures of every room, left to right, plain and with the glow, into shots/.
//   npm run shots -- hall        just one room
//   npm run shots -- hall phone  at phone size
import { open } from './harness.mjs';

const args = process.argv.slice(2), phone = args.includes('phone'), only = args.filter(a => a !== 'phone');
const g = await open(phone ? { touch: true, width: 390, height: 780 } : {});
await g.page.evaluate(() => { document.getElementById('hint').style.display = 'none'; });
for (const room of await g.page.evaluate(() => Object.keys(game.rooms))) {
  if (only.length && !only.includes(room)) continue;
  for (const [i, f] of [.08, .5, .92].entries()) {
    await g.page.evaluate(([room, f]) => {
      if (game.rooms[room] !== game.room) game.enter(room);
      const { x0, x1 } = game.room.bounds, x = x0 + (x1 - x0) * f; // the nearest clear floor to that spot
      const p = [0, .3, -.3, .6, -.6, 1, -1].map(d => x + d).find(x => game.nav.free(x, .8)) ?? x;
      game.hero.pos.set(p, 0, .8); game.ghost.next = 1e9; for (let i = 0; i < 200; i++) game.step(1 / 30);
    }, [room, f]);
    await g.shot(`shots/${room}-${i + 1}.png`);
    await g.page.evaluate(() => { game.ui.highlight(true); for (let i = 0; i < 20; i++) game.step(1 / 30); }); await g.shot(`shots/${room}-${i + 1}-glow.png`);
    await g.page.evaluate(() => { game.ui.highlight(false); for (let i = 0; i < 20; i++) game.step(1 / 30); });
  }
}
if (g.problems.length) console.log(g.problems.join('\n'));
await g.close(); console.log('Pictures are in shots/');
