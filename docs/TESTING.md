# Testing

    npm install                       # once
    npx playwright install chromium   # once, unless a browser is already there (it is in Claude Code's cloud)
    npm test

`tests/check.mjs` runs several browsers side by side, in about 25 seconds:

- **rules**: true of any game made with this. Every object can be reached, has something written for it, and has a unique id in its room; exits match up;
  items have icons; the speed option works and is remembered.
- **title**: Begin and Continue, in the game as players get it.
- **mouse** and **touch**: this game from start to finish, with a different ending each, and saving, loading and restarting. To save time each is played in two halves at once.
  The first must finish in exactly the state called `HALF`, which is where the second starts. Rewrite `play()` and `HALF` when the puzzles change.

`npm run shots` saves pictures of every room, plain and glowing, to `shots/`, with the lantern lit so the dark rooms can be seen. Under a minute for all of them. Look at them: the tests can't tell whether a room is ugly.

## Playing by script

Add `#debug` to the address and the game stops running by itself and offers `window.game`. Move time with `game.step(1/30)`, draw with `game.draw()`.
`tests/harness.mjs` wraps this:

    import { open } from './harness.mjs';
    const g = await open({ touch: true, width: 390, height: 780 });
    await g.verb('skull', 'use');           // hold, slide to a verb, let go
    await g.use('skull', 'armour');         // drag from the satchel
    console.log(await g.said(), await g.state());   // everything said since last asked
    await g.shot('shots/now.png'); await g.close();

`open({ live: true })` runs the ordinary loop instead, and stops at the title: `await g.press('#start')`.

To jump ahead, set the story and walk in: `game.story.restore({ ...game.story.state(), lit: true }); game.enter('cellar')`.

## What it can't tell you

The test browser draws in software. It has missed things that only showed on real graphics chips and phones, so try a real phone after changing shaders or touch handling.
