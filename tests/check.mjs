// npm test. Three browsers at once: the rules every room must follow, then the whole game by mouse and by touch.
import assert from 'assert/strict';
import { open } from './harness.mjs';

/* ---------- True of any game built on this. Nothing here should need changing ---------- */
async function rules() {
  const g = await open({ width: 480, height: 270 });
  const wrong = await g.page.evaluate(async () => {
    const { GAME } = await import('./src/game.js'), { ITEMS } = await import('./src/story.js'), { SOUNDS, MUSIC } = await import('./src/sounds.js'), bad = [];
    for (const [id, r] of Object.entries(game.rooms)) {
      const near = Object.values(r.exits)[0], from = id === GAME.start.room ? GAME.start : { x: near.x, z: -1.5 }, seen = new Set();
      for (const { userData: h } of r.hot) {
        const at = `${id}/${h.id}`, to = { x: h.stand[0], z: h.stand[1] };
        if (seen.has(h.id)) bad.push(`${at}: two objects share this id`); seen.add(h.id);
        if (!r.nav.free(to.x, to.z)) bad.push(`${at}: its stand spot is inside furniture or outside the room`);
        else { const p = r.nav.path(from, to).at(-1); if (!p || Math.hypot(p.x - to.x, p.z - to.z) > .01) bad.push(`${at}: she can't walk there`); }
        if (!game.story.knows(h.id)) { bad.push(`${at}: nothing written for it in story.js`); continue; }
        for (const v of ['look', 'talk']) if (typeof game.story.act(h.id, v) !== 'string') bad.push(`${at}: no "${v}" line`);
      }
      for (const [door, x] of Object.entries(r.exits)) {
        if (!game.rooms[x.to]?.exits[x.arrive]) bad.push(`${id}: exit "${door}" leads to ${x.to}/${x.arrive}, which doesn't exist`);
        if (!seen.has(door)) bad.push(`${id}: exit "${door}" has no object to click`);
      }
    }
    for (const [id, item] of Object.entries(ITEMS)) {
      for (const k of ['name', 'noun', 'look', 'talk']) if (!item[k]) bad.push(`item ${id}: no ${k}`);
      if (!(await fetch(`assets/icons/${id}.png`)).ok) bad.push(`item ${id}: no assets/icons/${id}.png`);
    }
    for (const f of [...Object.values(SOUNDS).flatMap(s => s.files), MUSIC.file]) if (!(await fetch(`assets/sounds/${f}.mp3`)).ok) bad.push(`no assets/sounds/${f}.mp3`);
    for (const [id, r] of Object.entries(game.rooms)) for (const n of [r.floor, ...(r.sounds ?? []).map(s => s.name)]) if (n && !SOUNDS[n]) bad.push(`${id}: no sound called "${n}" in sounds.js`);
    return bad;
  });
  assert.deepEqual(wrong, []);

  // Options: kept over a reload, and speed really is speed
  const run = pace => g.page.evaluate(pace => { game.options.pace = pace; game.hero.pos.set(-4, 0, 1.2); const x = game.hero.pos.x; dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight' })); for (let i = 0; i < 60; i++) game.step(1 / 60); dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight' })); return game.hero.pos.x - x; }, pace);
  const [slow, fast] = [await run(1), await run(2)]; assert(fast > slow * 1.8, `twice the pace went ${(fast / slow).toFixed(2)} times as far`);
  await g.page.evaluate(() => { const i = document.getElementById('opt-pace'); i.value = 2.5; i.dispatchEvent(new Event('input')); });
  await g.reload(); assert.equal(await g.page.evaluate(() => game.options.pace), 2.5);
  assert.deepEqual(g.problems, []); await g.close();
}

/* ---------- Blackwood Manor from start to finish. Rewrite this for another game ---------- */
async function play(how) {
  const g = await open(how), fresh = await g.state();
  assert.match(await g.tap('door'), /^Locked/);
  await g.verb('skull', 'use'); await g.verb('book', 'use');
  assert.deepEqual((await g.state()).items, ['skull', 'book']);
  assert.equal((await g.state()).satchel, false, 'picking things up must not open the satchel');

  assert.match(await g.use('book', 'bookcase'), /iron key/);
  assert.match(await g.use('key', 'door'), /The lock turns/);
  await g.press('#gear'); await g.press('#save'); await g.press('#gear'); const saved = await g.state();

  await g.tap('door'); assert.equal((await g.state()).room, 'hall');
  assert.match(await g.use('skull', 'bust'), /perfect fit/);

  // Opening the options must not nudge one of them
  const options = () => g.page.evaluate(() => ({ ...game.options })), usual = await options();
  await g.press('#gear'); await g.press('#options'); await g.wait(400); assert.deepEqual(await options(), usual); await g.press('#gear');

  // Restart asks first, then puts everything back. Load survives a reload
  await g.press('#gear'); await g.press('#restart'); assert.equal((await g.state()).room, 'hall'); await g.press('#restart'); await g.sim(60);
  assert.deepEqual(await g.state(), fresh);
  await g.reload(); await g.press('#gear'); await g.press('#load'); await g.press('#load'); await g.sim(60);
  assert.deepEqual(await g.state(), saved);
  await g.wait(700); assert.equal(await g.page.evaluate(() => getComputedStyle(document.getElementById('fade')).opacity), '0', 'the screen must light up again');
  await g.tap('door'); await g.tap('back'); assert.equal((await g.state()).room, 'drawing');
  assert.deepEqual(g.problems, []); await g.close();
}

const jobs = { rules: rules(), mouse: play({ width: 960, height: 540 }), touch: play({ touch: true, width: 390, height: 780 }) };
const done = await Promise.allSettled(Object.values(jobs));
done.forEach((r, i) => console.log(r.status === 'fulfilled' ? 'ok  ' : 'FAIL', Object.keys(jobs)[i], r.reason?.stack ?? ''));
process.exit(done.every(r => r.status === 'fulfilled') ? 0 : 1);
