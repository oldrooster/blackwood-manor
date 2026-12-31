# Blackwood Manor

Style test for a 3D point-and-click adventure: one room, one investigator, a near-fixed camera.
Built with [three.js](https://threejs.org), with no build step.

    npm start     # then open http://localhost:5173

Click the floor to walk and click objects to look at them. Arrow keys or WASD also work.

| File | What it holds |
| --- | --- |
| `src/main.js` | Renderer, camera, input, game loop, colour grade |
| `src/room.js` | The drawing room: furniture, lights, fire, moonbeams, clickable objects and their lines |
| `src/characters.js` | The investigator (procedural walk) and the ghost |
| `src/nav.js` | Walkable floor and path-finding |
| `src/build.js` | Small modelling kit |
| `src/textures.js` | Textures |
| `assets/` | Four painted textures, AI-generated with Gemini |

Good places to change the look: material colours (`M`) and the Lights section in `room.js`,
the hero's colours (`C`) in `characters.js`, and the `grade` shader, exposure and camera in `main.js`.
