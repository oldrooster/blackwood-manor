# Blackwood Manor

Style test for a 3D point-and-click adventure: two rooms, one investigator, a near-fixed camera.
Built with [three.js](https://threejs.org), with no build step.

    npm start     # then open http://localhost:5173

- Click or tap the floor to walk, or an object to look at it. Arrow keys or WASD also walk.
- Hold (or right-click) on an object for the verb coin: look, talk or use.
- Hold the star button (or H) to make everything you can click glow. The satchel (I) holds what you've picked up: drag an item out onto whatever you want to use it on (or click the item, then the object).
- The gear opens settings: save, load and restart. There is one save, kept in the browser.

| File | What it holds |
| --- | --- |
| `src/main.js` | Renderer, camera, input, game loop, colour grade |
| `src/drawing.js` | The drawing room: furniture, lights, fire, moonbeams, clickable objects |
| `src/hall.js` | The hallway, through the drawing room door |
| `src/stage.js` | What every room shares: walls, materials, doorways, candles, dust |
| `src/characters.js` | The investigator (procedural walk) and the ghost |
| `src/story.js` | Every line and reaction, the items, and the puzzle |
| `src/ui.js` | Verb coin, inventory, labels |
| `src/nav.js` | Walkable floor and path-finding |
| `src/menu.js` | The settings menu and the saved game |
| `src/glow.js` | The glow round clickable objects. Each object's `glow` box says which surfaces belong to it |
| `src/build.js` | Small modelling kit |
| `src/textures.js` | Textures |
| `assets/` | Painted textures and icons, AI-generated with Gemini |

Good places to change the look: material colours in `stage.js`, the Lights section of each room,
the hero's colours (`C`) in `characters.js`, and the `grade` shader, exposure and camera in `main.js`.
