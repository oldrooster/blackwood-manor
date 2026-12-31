# Blackwood Manor

A 3D point-and-click ghost story in three.js (twelve places, two endings), and the scaffold for further ones. Plain ES modules, **no build step**:
what is in the repo is what runs. Player-facing summary in `README.md`,
the plot and solution in `docs/WALKTHROUGH.md`.

## Git

- Always commit and push directly to `main`. Don't leave work on a feature branch.
- Every push to `main` deploys to https://oldrooster.github.io/blackwood-manor/ (`.github/workflows/pages.yml`).
  Only `index.html`, `src/` and `assets/` are published.

## Commands

    npm install          # once, for the tests only. The game itself needs nothing installed
    npm start            # http://localhost:5173
    npm test             # rules every room must follow, plus the whole game by mouse and touch. About 25 seconds
    npm run shots        # pictures of every room into shots/ (add a room id, and "phone")

Before pushing: `npm test`, and look at `npm run shots` if anything visual changed. More in `docs/TESTING.md`.

## Where things are

| To change | Look in |
| --- | --- |
| Rooms, starting place, what puzzles do to the world, save name | `src/game.js` |
| Every word, item, puzzle step and hint | `src/story.js` |
| A room's furniture, lights, clickable objects | `src/drawing.js`, `hall.js`, `upstairs.js` (landing, bedroom, tower), `below.js` (cellar, crypt), `grounds.js` (gates, front, graves, lake, dawn) |
| What all rooms share: walls, doors, materials, candles, dust | `src/stage.js`; `src/shells.js` for vaults and outdoors |
| The people and how they move | `src/characters.js` |
| Sounds and music | `src/sounds.js` (the list), `src/audio.js` (the player), a room's `sounds` and `floor` |
| Player options (speed, sound, text, brightness) | `src/options.js` |
| Settings menu, saving | `src/menu.js`, and `snapshot`/`restore` in `src/main.js` |
| Verb coin, satchel, dragging, captions | `src/ui.js`, styles in `index.html` |
| Camera, input, walking, colour grade, game loop | `src/main.js` |
| Highlight glow, path-finding, modelling, textures | `src/glow.js`, `nav.js`, `build.js`, `textures.js` |

Step-by-step guides: **`docs/MAKING-A-GAME.md`** (new game, room, object, item, option, character),
**`docs/LOOK.md`** (style, lighting, art prompts) and **`docs/SOUND.md`** (effects, music, prompts). Read the relevant one before that kind of work.

## How it should feel

Decided with the project's owner. Keep to these unless asked to change them.

- The look is loved: dark, handmade puppet theatre, firelight against moonlight. Don't restyle existing rooms.
- The camera barely moves: a slow slide along the room, never past its ends.
- Click or tap looks at a thing (or goes through an open door). Holding opens the verb coin: look, talk, use.
- The satchel is top left, and never opens by itself. Items you pick up fly into it. Drag one out to use it, and
  the satchel closes as it leaves the box.
- The highlight glows only while its button is held: no words, edges only, objects and room otherwise unchanged.
- The hero talks in the first person: one or two short, dry, slightly haunted sentences. Every object answers look,
  talk and use, and every wrong idea still gets an answer.
- She starts without a light. The lantern is found, and the cellar and crypt need it.
- Scares are few and earned, and Options can turn them off. Puzzles are medium at most, and "What now?" always has a nudge.
- Everything must work with a mouse, with a finger on a phone, and with reduced motion.

## Things that will bite

- three.js is pinned in the import map in `index.html` and in `package.json`. Change both together.
- `k.flush(scene)` merges everything placed with the kit. Shapes added to `k` afterwards never appear.
- Objects are merged into big meshes, so the glow finds them by position: each hotspot's `glow` box
  (`[x0, x1, y0, y1, z0, z1]`, or its click box if there is none) says which surfaces light up.
- Save data is `story.state()`, the items, and where she stands. A new flag in `did` (`story.js`) is saved by itself, but
  the room's `show()` and `restore()` must show it, or loading and restarting leave the room wrong. Old saves must still load.
- Rooms are built on first visit (`rooms.x` builds it). Don't touch another room from an effect unless she is sure to have been there.
- `after()` timers and queued lines are dropped when she changes room. Set flags first, tell the story after.
- The order of `rooms` in `game.js` seeds each room's random details. Add new ones at the end or existing rooms change.
- The place is saved by itself after every step, under `<id>.auto`, for the title's Continue. `items()` in `story.js` hands back anything a half-finished scene lost.
- Buttons use `onTap` from `ui.js`, not `click`. Phones drop the click after a swipe, and a late click can land on
  whatever just appeared under the finger.
- On iPhones `innerHeight` can be wrong and the page can shift, putting touches beside what is drawn. Use `frameBox` in `main.js` for the picture's size, and keep `html` and `body` pinned.
- In shaders, clamp before `pow()`. A value a hair below zero is fine on some graphics chips and black on others.
- One absurdly bright pixel becomes a white screen through the bloom. `stage.js` guards the lit materials.
- New transparent things must go through `sortLayers` (done for everything in a room when the game starts).
- No sound can play before the first press. `audio.js` handles it: call `sound.play()` freely, and it stays quiet until then.
- Fixed times for walking should be divided by `options.pace`.

## Costs and privacy

- Sound effects come from ElevenLabs and music from Gemini, both paid. Make each once, short, and vary it in code. See `docs/SOUND.md`.
- Art comes from paid image generation (Gemini). Prefer textures painted in code (`textures.js`), reuse what is in
  `assets/`, and make several icons in one image. See `docs/LOOK.md`.
- The repo and site are public. No keys or personal details in files.
