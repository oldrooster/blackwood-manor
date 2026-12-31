# Blackwood Manor

Style test for a 3D point-and-click adventure: one room, one investigator, a near-fixed camera.
Built with [three.js](https://threejs.org), with no build step.

    npm start     # then open http://localhost:5173

- Click or tap the floor to walk, or an object to look at it. Arrow keys or WASD also walk.
- Hold (or right-click) on an object for the verb coin: look, talk or use.
- The star button (H) shows everything you can click. The satchel (I) holds what you've picked up: pick an item, then click what to use it on.

| File | What it holds |
| --- | --- |
| `src/main.js` | Renderer, camera, input, game loop, colour grade |
| `src/room.js` | The drawing room: furniture, lights, fire, moonbeams, clickable objects |
| `src/characters.js` | The investigator (procedural walk) and the ghost |
| `src/story.js` | Every line and reaction, the items, and the puzzle |
| `src/ui.js` | Verb coin, inventory, highlights, labels |
| `src/nav.js` | Walkable floor and path-finding |
| `src/build.js` | Small modelling kit |
| `src/textures.js` | Textures |
| `assets/` | Painted textures and icons, AI-generated with Gemini |

Good places to change the look: material colours (`M`) and the Lights section in `room.js`,
the hero's colours (`C`) in `characters.js`, and the `grade` shader, exposure and camera in `main.js`.
