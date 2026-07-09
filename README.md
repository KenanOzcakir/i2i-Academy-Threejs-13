# 3D Dodger — A Three.js Browser Game

A small, beginner-friendly 3D game I built with **Vite** and **Three.js**. You
drive a yellow ball around a flat field and dodge red cubes that rush toward
you from the horizon. Every cube you avoid is a point; touching one ends the
run. The goal of the assignment was to go through a complete, realistic 3D
web-game workflow: set up a modern build tool, draw a 3D scene in the browser,
move a player with the keyboard, spawn and clean up obstacles, detect
collisions, and wrap it all in a clean HTML score/game-over overlay.

![Three.js](https://img.shields.io/badge/Three.js-r185-black)
![Vite](https://img.shields.io/badge/Vite-8-purple)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-yellow)
![WebGL](https://img.shields.io/badge/Renderer-WebGL-blue)

## Assignment Objective

Build a modern frontend project using Vite and implement a simple 3D game with
Three.js. The game must include a scene, camera, renderer, lighting, player
movement, obstacles/targets, collision detection, score tracking, a game-over
state, restart logic, and a clean HTML UI overlay.

## What the Game Does

- Renders a 3D field (a green ground plane) under a light-blue sky.
- Lets me drive a **yellow ball** with the keyboard, kept inside the field.
- Continuously spawns **red cubes** at the far end that slide toward me.
- Removes cubes once they pass the camera, so they never pile up.
- Counts **+1 for every cube I dodge** and shows the score on screen.
- Detects when the ball touches a cube, freezes the game, and shows a
  **Game Over** panel with the final score.
- Lets me **restart** instantly with the `R` key or a button.

## Technologies Used

| Tool | Role |
|---|---|
| [Three.js](https://threejs.org/) | 3D engine — scene, camera, WebGL renderer, meshes, lights, shadows |
| [Vite](https://vite.dev/) | Dev server (instant hot-reload) and production bundler |
| Vanilla JavaScript (ES modules) | Game logic, split across small `import`/`export` files |
| HTML + CSS | The 2D overlay (score + game-over panel) drawn on top of the canvas |
| WebGL | The browser graphics API Three.js draws through (I never call it directly) |

## Required Packages

Only one runtime dependency — the rest is built into the browser and Vite.

```jsonc
// dependencies
"three": "^0.185.1"      // the 3D engine

// devDependencies
"vite": "^8.1.1"         // dev server + bundler
```

> I chose **Vanilla Three.js**, so I did *not* need React, `@react-three/fiber`,
> `@react-three/drei`, or the TypeScript `@types/three`. See
> `DESIGN_CHOICES.md` for why.

## Setup Instructions

**Prerequisite: Node.js.** Vite needs Node to run. I installed it with
Homebrew, but the official installer works just as well.

```bash
# Option A — Homebrew (macOS)
brew install node

# Option B — download the LTS installer from https://nodejs.org

# Verify it worked (any recent version is fine):
node -v
npm -v
```

Then install the project's packages:

```bash
cd game
npm install
```

## How to Run the Project

```bash
# From inside the game/ folder:
npm run dev
```

Vite prints a local URL — open it in a browser:

```
➜  Local:   http://localhost:5173/
```

To create an optimized production build instead:

```bash
npm run build      # outputs a dist/ folder
npm run preview    # serves that build locally to check it
```

## Controls

| Key(s) | Action |
|---|---|
| `W` / `↑` | Move forward (away, into the screen) |
| `S` / `↓` | Move back (toward the camera) |
| `A` / `←` | Move left |
| `D` / `→` | Move right |
| `R` | Restart (after a Game Over) |
| Mouse | Click the **Restart** button on the Game Over panel |

Both WASD and the arrow keys work, and they work together.

## Game Rules

1. Red cubes spawn at the far end of the field and move toward you.
2. Steer the ball to avoid them — you can move in all four directions but you
   can't leave the field.
3. Every cube that passes you safely scores **+1 point**.
4. If the ball **touches a cube**, the game is over and it freezes in place.
5. Press `R` or click **Restart** to reset the score and cubes and try again.

The cubes move slightly faster than the ball on purpose, so you can't simply
outrun them — you have to dodge sideways.

## Expected Output

When the dev server is running and you open the page, you should see:

- A **light-blue sky** above a **green ground plane** with faint grid lines,
  viewed from a slightly raised, tilted angle.
- A **yellow ball** in the centre that follows your key presses smoothly and
  casts a shadow.
- **Red cubes** appearing near the horizon and sliding toward you, each casting
  a shadow, disappearing after they pass.
- A **"Score: N"** readout in the top-left corner that climbs as you dodge.
- On a collision: a dimmed **"Game Over"** panel showing the final score, a
  **Restart** button, and an "or press R" hint.
- A completely **clean browser console** — no errors or warnings.

## File / Folder Structure

```
i2i-Three-ReactGameDev/
├── docs/                    # documentation
│   ├── README.md
│   └── DESIGN_CHOICES.md    # why the project is built the way it is
├── .gitignore
└── game/                    # the Vite + Three.js app
    ├── index.html           # page + the HTML overlay markup
    ├── package.json         # dependencies and npm scripts
    ├── package-lock.json    # exact dependency versions
    ├── public/
    │   └── favicon.svg      # browser-tab icon
    └── src/
        ├── main.js          # entry point: game loop, state, restart
        ├── scene.js         # scene, camera, renderer, lights, ground
        ├── player.js        # the ball: mesh + keyboard + movement + bounds
        ├── obstacles.js     # spawning, moving and cleaning up the cubes
        ├── collision.js     # sphere-vs-box hit test
        ├── ui.js            # updates the HTML score / game-over overlay
        └── style.css        # canvas + overlay styling
```

Each file has one clear job, so the game loop in `main.js` stays short and
readable.

## Submission Checklist

- [x] `game/src/` — all seven source files
- [x] `game/index.html`
- [x] `game/package.json` **and** `game/package-lock.json`
- [x] `game/public/` (favicon)
- [x] `docs/` — the documentation
- [x] `.gitignore` — keeps the excluded files out of the repo
- [ ] **Not committed** (via `.gitignore`): `game/node_modules/` (re-created by `npm install`) and `game/dist/` (a build artifact)

## License

Released under the MIT License. Free to use for learning and reference.
