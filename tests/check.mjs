// npm test. Three browsers at once: the rules every room must follow, then the whole game by mouse and by touch.
import assert from 'assert/strict';
import { open } from './harness.mjs';

/* ---------- True of any game built on this. Nothing here should need changing ---------- */
async function rules() {
  const g = await open({ width: 480, height: 270 });
  const wrong = await g.page.evaluate(async () => {
    const { GAME } = await import('./src/game.js'), { ITEMS } = await import('./src/story.js'), { SOUNDS, MUSIC } = await import('./src/sounds.js'), bad = [];
    for (const [id, r] of Object.entries(game.rooms)) {
      const near = Object.values(r.exits)[0] ?? { x: 0 }, from = id === GAME.start.room ? GAME.start : { x: near.x, z: -1.5 }, seen = new Set();
      for (const { userData: h } of r.hot) {
        const at = `${id}/${h.id}`, to = { x: h.stand[0], z: h.stand[1] };
        if (seen.has(h.id)) bad.push(`${at}: two objects share this id`); seen.add(h.id);
        if (!r.nav.free(to.x, to.z)) bad.push(`${at}: its stand spot is inside furniture or outside the room`);
        else { const p = r.nav.path(from, to).at(-1); if (!p || Math.hypot(p.x - to.x, p.z - to.z) > .01) bad.push(`${at}: she can't walk there`); }
        if (!game.story.knows(h.id)) { bad.push(`${at}: nothing written for it in story.js`); continue; }
        for (const v of ['look', 'talk']) { const said = game.story.act(h.id, v); if (typeof said !== 'string' && !(Array.isArray(said) && said.length)) bad.push(`${at}: no "${v}" line`); }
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
    for (const f of [...Object.values(SOUNDS).flatMap(s => s.files), ...Object.keys(MUSIC.tunes)]) if (!(await fetch(`assets/sounds/${f}.mp3`)).ok) bad.push(`no assets/sounds/${f}.mp3`);
    for (const [id, r] of Object.entries(game.rooms)) for (const n of [r.floor, ...(r.sounds ?? []).map(s => s.name)]) if (n && !SOUNDS[n]) bad.push(`${id}: no sound called "${n}" in sounds.js`);
    return bad;
  });
  assert.deepEqual(wrong, []);

  await g.reload();
  // Options: kept over a reload, and speed really is speed
  const run = pace => g.page.evaluate(pace => { game.options.pace = pace; game.hero.pos.set(-3, 0, 1.6); const x = game.hero.pos.x; dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight' })); for (let i = 0; i < 60; i++) game.step(1 / 60); dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight' })); return game.hero.pos.x - x; }, pace);
  const [slow, fast] = [await run(1), await run(2)]; assert(fast > slow * 1.8, `twice the pace went ${(fast / slow).toFixed(2)} times as far`);
  await g.page.evaluate(() => { const i = document.getElementById('opt-pace'); i.value = 2.5; i.dispatchEvent(new Event('input')); });
  await g.reload(); assert.equal(await g.page.evaluate(() => game.options.pace), 2.5);
  assert.deepEqual(g.problems, []); await g.close();
}

/* ---------- Blackwood Manor from start to finish. Rewrite this for another game ---------- */
// It is played in two halves at once, to save time. The first must end exactly where the second begins
const HALF = { room: 'landing', x: -3.6, z: -1.5, heading: 0, items: ['letter', 'iron'], broken: true, knocked: true, entered: true, unlocked: true, shelved: true, crowned: true, called: true, doll: true, played: true, lit: true,
  winched: false, discs: [3, 2, 0, 1], crypt: false, met: false, risen: false, heard: false, truth: false, tower: false, hand: false, weight: false, faced: false, forgiven: false, asked: false, stayed: false, ended: false,
  taken: ['iron', 'skull', 'book', 'lantern'], seen: ['front', 'drawing', 'hall', 'landing', 'bedroom'] };
const same = (a, b) => { for (const k of Object.keys(b)) if (!['x', 'z', 'heading', 'seen'].includes(k)) assert.deepEqual(a[k], b[k], k); };
async function play(how, half, ending) {
  const g = await open(how), fresh = await g.state(), room = async () => (await g.state()).room, has = async id => (await g.state()).items.includes(id);
  const go = async (...ids) => { for (const id of ids) await g.tap(id); };
  if (half === 1) {
  // Outside, with no light and no idea
  assert.match(await g.tap('gates'), /^Chained shut/); assert.match(await g.verb('carriage', 'use'), /came free/); assert(await has('iron')); await go('toFront'); assert.equal(await room(), 'front');
  assert.match(await g.tap('frontDoor'), /no handle/); assert.match(await g.use('iron', 'fountain'), /and so did a hand/); await g.use('ring', 'frontDoor');
  assert.equal(await g.page.evaluate(() => game.hero.lit), false, 'she must not start with the lantern');
  await go('frontDoor'); assert.equal(await room(), 'drawing', 'the house does what it likes the first time');

  // The drawing room and the hall
  assert.match(await g.tap('door'), /^Locked/); await g.verb('skull', 'use'); await g.verb('book', 'use');
  assert.equal((await g.state()).satchel, false, 'picking things up must not open the satchel');
  assert.match(await g.use('book', 'bookcase'), /iron key/); assert.match(await g.use('key', 'door'), /The lock turns/);
  await g.press('#gear'); await g.press('#save'); await g.press('#gear'); const saved = await g.state();
  await go('door'); assert.equal(await room(), 'hall'); assert.match(await g.tap('cupboard'), /cupboard/); assert.match(await g.verb('stairs', 'use'), /Not yet/);
  assert.match(await g.use('skull', 'bust'), /perfect fit/);
  await go('outside'); assert.equal(await room(), 'front'); await go('frontDoor'); assert.equal(await room(), 'hall', 'the front door behaves from then on');

  // Upstairs, for a light
  await go('stairs', 'bedroomDoor'); assert.equal(await room(), 'bedroom'); assert.match(await g.tap('dollhouse'), /standing behind her/); assert.match(await g.tap('sampler'), /moon went in, the owl took flight. The rose lay down. The bell/);
  assert.match(await g.use('winder', 'musicbox'), /just finished it/); assert.match(await g.use('matches', 'lantern'), /warm/); assert.equal(await g.page.evaluate(() => game.hero.lit), true);
  if (how.menus) { // Opening the options must not nudge one of them. Restart asks first. Load survives a reload
    const options = () => g.page.evaluate(() => ({ ...game.options })), usual = await options(), now = await g.state();
    await g.press('#gear'); await g.press('#options'); await g.wait(400); assert.deepEqual(await options(), usual); await g.press('#gear');
    await g.press('#gear'); await g.press('#restart'); assert.equal(await room(), 'bedroom'); await g.press('#restart'); await g.sim(60); same(await g.state(), fresh);
    const auto = await g.page.evaluate(() => localStorage.getItem('blackwood-manor.auto')); assert(auto);
    await g.reload(); await g.press('#gear'); await g.press('#load'); await g.press('#load'); await g.sim(60); same(await g.state(), saved);
    await g.wait(700); assert.equal(await g.page.evaluate(() => getComputedStyle(document.getElementById('fade')).opacity), '0', 'the screen must light up again');
    await g.page.evaluate(s => { localStorage.setItem('blackwood-manor.save', JSON.stringify({ v: 1, when: 1, ...s })); }, now); await g.press('#gear'); await g.press('#load'); await g.press('#load'); await g.sim(60); same(await g.state(), now);
  }

  await go('landingDoor'); same(await g.state(), HALF);
  assert.deepEqual(g.problems, []); return g.close();
  }

  // Down, with it
  await g.page.evaluate(s => { localStorage.setItem('blackwood-manor.save', JSON.stringify({ v: 1, when: 1, ...s })); }, HALF); await g.press('#gear'); await g.press('#load'); await g.sim(60); if ((await g.state()).menu) await g.press('#load'); await g.sim(60);
  await go('downstairs', 'cupboard'); assert.equal(await room(), 'cellar'); await g.use('iron', 'winch'); await g.sim(); assert.match(await g.said(), /pendulum/); assert(await has('pendulum')); await go('upstairs', 'outside', 'toGraves');
  for (const [i, n] of [[1, 1], [2, 3], [3, 2], [4, 2]]) for (let j = 0; j < n; j++) await g.tap(`disc${i}`);
  assert.equal((await g.state()).crypt, true); await go('cryptDoor'); assert.equal(await room(), 'crypt'); assert.match(await g.tap('tomb'), /above his collar/); assert.match(await g.verb('tomb', 'use'), /pulled back/);
  await go('cryptOut', 'toFront2', 'frontDoor'); await g.verb('bust', 'use'); assert(await has('skull')); await go('outside', 'toGraves', 'cryptDoor');
  assert.match(await g.use('skull', 'tomb'), /The tomb’s empty/); assert(await has('minute')); await go('cryptOut', 'toLake'); assert.equal(await room(), 'lake');

  // The lake
  await g.tap('hole'); await g.wait(600); await g.press('#card'); await g.sim(); assert.match(await g.said(), /my face/); assert(await has('frostkey'));
  await go('toGraves2', 'toFront2', 'frontDoor'); await g.verb('roses', 'use'); assert(await has('rose')); await go('stairs'); await g.use('frostkey', 'towerDoor'); await go('towerDoor'); assert.equal(await room(), 'tower');
  await g.use('pendulum', 'pendulum'); assert.match(await g.use('minute', 'dial'), /only late home/); assert.match(await g.use('rose', 'father'), /You can stop looking/);
  if (ending === 'stay') { assert.match(await g.verb('father', 'talk'), /never leave/); await g.verb('father', 'talk'); await g.sim(); }
  else { await g.verb('pendulum', 'use'); await g.sim(400); assert.equal(await room(), 'dawn'); await g.sim(300); }
  await g.wait(1800); assert.equal(await g.page.locator('#end h2').textContent(), ending === 'stay' ? 'One More Night' : 'The End');
  await g.press('#end button'); await g.sim(60); assert.equal(await room(), 'drive'); assert.deepEqual((await g.state()).items, ['letter']);
  assert.deepEqual(g.problems, []); await g.close();
}

// The title, as a player meets it: Begin works, and next time there is a Continue
async function title(how) {
  const g = await open({ ...how, live: true }); assert.equal(await g.page.locator('#carryOn').isVisible(), false);
  await g.press('#start'); await g.page.waitForFunction(() => document.getElementById('line').textContent, null, { timeout: 15000 });
  await g.press('#gear'); await g.press('#nudge'); await g.wait(300); assert(await g.line());
  await g.page.evaluate(s => { localStorage.setItem('blackwood-manor.auto', JSON.stringify(s)); }, HALF); await g.reload(); await g.press('#carryOn');
  await g.page.waitForFunction(() => document.getElementById('veil').classList.contains('off')); assert.deepEqual(g.problems, []); await g.close();
}

// A phone on its side. Touches must land where things are drawn, even when the browser is wrong about its own height, as iPhones can be
async function landscape() {
  const g = await open({ touch: true, width: 844, height: 340 });
  await g.page.evaluate(() => { Object.defineProperty(window, 'innerHeight', { value: 410, configurable: true }); dispatchEvent(new Event('resize')); });
  assert.match(await g.tap('gates'), /^Chained shut/);
  for (const [sel, open] of [['#bag', 'satchel'], ['#gear', 'menu']]) { // both edges of each button, and nothing just below it
    const r = await g.page.locator(sel).boundingBox(), x = r.x + r.width / 2, tap = async y => { await g.down(x, y); await g.up(); await g.wait(60); return (await g.state())[open]; };
    assert.equal(await tap(r.y + 6), true); assert.equal(await tap(r.y + r.height - 6), false); assert.equal(await tap(r.y + r.height + 6), false);
  }
  const at = await g.page.evaluate(() => { document.body.insertAdjacentHTML('beforeend', '<i style="position:absolute;top:900px">x</i>'); scrollTo(0, 80); const v = scrollY; return v; });
  assert.equal(at, 0, 'the page must not scroll'); assert.deepEqual(g.problems, []); await g.close();
}

const PC = { width: 960, height: 540 }, PHONE = { touch: true, width: 390, height: 780 };
const jobs = { rules: rules(), 'title, touch': title({ touch: true, width: 390, height: 780 }), 'phone on its side': landscape(), 'mouse, first half': play({ ...PC, menus: true }, 1), 'mouse, second half': play(PC, 2, 'leave'), 'touch, first half': play(PHONE, 1), 'touch, second half': play(PHONE, 2, 'stay') };
const done = await Promise.allSettled(Object.values(jobs));
done.forEach((r, i) => console.log(r.status === 'fulfilled' ? 'ok  ' : 'FAIL', Object.keys(jobs)[i], r.reason?.stack ?? ''));
process.exit(done.every(r => r.status === 'fulfilled') ? 0 : 1);
