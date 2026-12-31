# Blackwood Manor

A 3D point-and-click adventure: two rooms, one investigator, a near-fixed camera.
Built with [three.js](https://threejs.org), with no build step. **[Play it](https://oldrooster.github.io/blackwood-manor/)**

    npm start     # then open http://localhost:5173

- Click or tap the floor to walk, or an object to look at it. Arrow keys or WASD also walk.
- Hold (or right-click) on an object for the verb coin: look, talk or use.
- Hold the star button (or H) to make everything you can click glow. The satchel (I) holds what you've picked up: drag an item out onto whatever you want to use it on (or click the item, then the object).
- The gear opens settings: save, load, restart, and options for walking speed, music, sound effects, reading time, text size, brightness, camera movement and full screen. There is one save, kept in the browser.

## Make your own

This is also a starting point for other adventure games.

- [Making a game](docs/MAKING-A-GAME.md): start a new one, add rooms, objects, items, puzzles and options
- [The look](docs/LOOK.md): style, lighting, and prompts for matching art
- [Sound](docs/SOUND.md): effects, music, and how to make more cheaply
- [Testing](docs/TESTING.md): `npm test` plays the whole game, `npm run shots` photographs every room
- [A room to copy](docs/room-template.js)

| File | What it holds |
| --- | --- |
| `src/game.js` | **Start here.** The rooms, the starting place, and what puzzles do to the world |
| `src/story.js` | Every line and reaction, the items, and the puzzle |
| `src/drawing.js`, `src/hall.js` | The rooms: furniture, lights, clickable objects |
| `src/stage.js` | What every room shares: walls, materials, doorways, candles, dust |
| `src/characters.js` | The investigator (walks by arithmetic, no animation files) and the ghost |
| `src/sounds.js`, `src/audio.js` | The list of sounds, and what plays them |
| `src/options.js` | The player's options |
| `src/menu.js` | The settings menu and the saved game |
| `src/ui.js` | Verb coin, satchel, captions |
| `src/main.js` | Renderer, camera, input, walking between rooms, game loop, colour grade |
| `src/glow.js`, `src/nav.js` | The highlight glow, and finding a way round the furniture |
| `src/build.js`, `src/textures.js` | Modelling kit, and textures painted in code |
| `assets/` | Painted textures, icons and music, AI-generated with Gemini. Sound effects, AI-generated with ElevenLabs |
| `tests/` | Plays the game in a real browser |
