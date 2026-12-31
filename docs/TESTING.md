# Testing

    npm install                       # once
    npx playwright install chromium   # once, unless a browser is already there (it is in Claude Code's cloud)
    npm test

`tests/check.mjs` runs three browsers side by side:

- **rules**: true of any game made with this. Every object can be reached, has something written for it, and has a unique id in its room; exits match up;
  items have icons; the speed option works and is remembered.
- **mouse** and **touch**: this game from start to finish, including saving, loading and restarting. Rewrite `play()` when the puzzles change.

`npm run shots` saves pictures of every room, plain and glowing, to `shots/`. Look at them: the tests can't tell whether a room is ugly.

## Playing by script

Add `#debug` to the address and the game stops running by itself and offers `window.game`. Move time with `game.step(1/30)`, draw with `game.draw()`.
`tests/harness.mjs` wraps this:

    import { open } from './harness.mjs';
    const g = await open({ touch: true, width: 390, height: 780 });
    await g.verb('skull', 'use');           // hold, slide to a verb, let go
    await g.use('skull', 'armour');         // drag from the satchel
    console.log(await g.line(), await g.state());
    await g.shot('shots/now.png'); await g.close();

`open({ live: true })` runs the ordinary loop instead.

## What it can't tell you

The test browser draws in software. It has missed things that only showed on real graphics chips and phones, so try a real phone after changing shaders or touch handling.
