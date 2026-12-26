# Twin Circuit

Two robots share one set of controls. Your job is to park both on their matching chargers at the same time. A wall can stop one robot while the other keeps moving, so a blocked path can be exactly what you need.

## Play

Open **index.html** in a browser with WebGL 2. The standalone file contains the models, fonts, sky and sound effects. No local server, API key or internet connection is needed for gameplay.

| Control | Action |
| --- | --- |
| Arrow keys, WASD, directional buttons or a swipe | Send one command to both robots |
| Z | Undo a move |
| R | Restart the current board |
| H | Reveal one optimal next move |
| Grid button | Choose any of the 15 levels |

Blue belongs on the circle and orange on the diamond. Robots can leave a charger again. They cannot swap places or end a move on the same tile. A blocked command costs nothing if neither robot moves.

- **Levels 1–5** teach synchronized movement and how to separate the robots with walls.
- **Levels 6–9** reverse horizontal commands for orange. Vertical commands stay the same.
- **Levels 10–15** start with synchronized controls. Landing on a purple switch toggles horizontal mirroring. The effect persists after the robot leaves the switch.

Earn a star by matching the minimum move count. Best scores, the selected level and the sound setting are saved in local storage when available. Reloading starts the current level from its initial position.

## The logic behind a hint

Each node in the search graph records the tile occupied by blue, the tile occupied by orange and a Boolean flag for the mirrored controls. A single shared command creates an edge to another state. Every legal edge costs one move, so breadth-first search finds a shortest sequence from the current state. The hint reveals only the first command of that sequence.

For a board of N tiles, there are at most 2 × N × (N − 1) distinct states before excluding obstacles. With at most four commands per state, the search uses O(N²) time and memory in the worst case.

The tests replay the shortest solutions and check every reachable position by tracing the graph backward from winning states. The 15 boards contain 9,316 reachable states in total. All have a route to a win.

## Build and test

Install Node.js 22 or later. Run these commands in the folder containing package.json.

```bash
npm ci
npm test
npm run build
```

| File | Purpose |
| --- | --- |
| src/puzzle.js | Simultaneous moves, collision rules, polarity and shortest-path solver |
| src/levels.js | Board layouts and titles |
| src/scene.js | Three.js geometry, shadows, robot movement and camera |
| src/main.js | Input, hints, undo history, progress and sound |
| src/page.html and src/style.css | Interface and responsive layout |
| tests/logic.test.js | Movement tests, optimal solutions and exhaustive reachability |
| build.mjs | Bundles the standalone HTML with esbuild |

Add a board with equal-length rows. Use **A** and **B** for the two starting tiles, **a** and **b** for the matching goals, **#** for walls, **.** for floor and **\*** for a switch. Pass true as the third argument to start mirrored. Add the expected optimal length to the test suite and rebuild the game.

## Publish to GitHub Pages

1. Create an empty public repository, for example `twin-circuit`.
2. Extract the ZIP. Open the inner project directory and upload its contents so index.html is in the repository root.
3. Commit to main. In **Settings → Pages**, select **Deploy from a branch**, **main** and **/(root)**. Save.
4. Open the URL shown on the Pages screen once the deployment completes.

For later edits, run the build before committing both the sources and the updated index.html.

## Credits

The board and robots are generated from geometry in JavaScript. The illustrated sky was created with OpenAI image generation, and the movement and completion effects with OpenAI Sound. Third-party notices for Three.js, Fredoka and Nunito are in the licenses directory and embedded in the standalone file.

