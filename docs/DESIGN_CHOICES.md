# Design Choices

Every significant decision in this game, what the alternative was, and why I
chose what I chose.

---

## 1. Vanilla Three.js + Vanilla JavaScript on Vite

**Alternatives:** React Three Fiber (R3F), or plain Three.js written in
TypeScript.

I picked the simplest stack that still ticks every box in the assignment.

- **Vanilla Three.js vs React Three Fiber.** R3F is a React wrapper that lets
  you describe a scene with `<mesh>` components. It's powerful, but it adds a
  whole second layer (React + a reconciler) on top of Three.js — more setup and
  more concepts for a small game. Writing Three.js directly means the code maps
  one-to-one to the official docs and tutorials, which is exactly what I wanted
  while learning the fundamentals.
- **JavaScript vs TypeScript.** TypeScript's types (and `@types/three`) are
  genuinely nice, but for a beginner game they add a compile-config layer and a
  lot of red squiggles to fight. Plain JS let me focus on the 3D concepts.
- **Vite** is the modern default: an instant dev server with hot-reload, and a
  one-command production build. No manual bundler config needed.

Trade-off: no compile-time type safety and no declarative component tree. For a
project this size, neither is missed.

## 2. Code split into small single-purpose modules

**Alternative:** one big `main.js` with everything in it.

I split the code so each file has exactly one job:

| File | Responsibility |
|---|---|
| `main.js` | The game loop, the score/state, and restart wiring |
| `scene.js` | Scene, camera, renderer, lights, ground |
| `player.js` | The ball: mesh + keyboard + movement + boundaries |
| `obstacles.js` | Spawning, moving, and cleaning up the cubes |
| `collision.js` | The sphere-vs-box hit test |
| `ui.js` | Updating the HTML overlay |

The payoff is that `main.js` reads like a summary of the game — "make a world,
make a player, make obstacles, each frame update them and check for a hit." One
giant file would have been faster to write but much harder to follow or debug.

## 3. Player shape: a sphere

**Alternative:** a cube (or capsule).

I chose a sphere for two concrete reasons:

- **Collision is trivial.** A sphere is described by a single number — its
  radius. That makes the hit test cheap and easy to reason about (see §4).
- **It reads as "the ball you control"** — round and friendly, clearly
  different from the angular red hazards.

Because a sphere looks the same from every angle, I don't even need to rotate it
as it moves; sliding it looks perfectly natural, which keeps the movement code
simple. Colour: bright yellow, so it stands out against the green field and the
red cubes.

## 4. Collision method: a Sphere vs each cube's Box3

**Alternatives:** a plain centre-to-centre distance check (treat both as
circles), or box-vs-box (`Box3.intersectsBox`).

I wrap the player in a `THREE.Sphere` and each cube in a `THREE.Box3`
(axis-aligned bounding box), then let Three.js' built-in
`box.intersectsSphere()` do the maths.

- A **pure distance check** would mean pretending the square cube is a circle,
  which feels wrong near the cube's corners (it would trigger too early or too
  late depending on the radius I picked).
- **Box-vs-box** would mean pretending the round ball is a square, with the same
  corner problem.
- **Sphere-vs-box** matches the *actual* shapes, so a hit registers right when
  the ball visibly touches a face of the cube.

I also create the `Box3` and `Sphere` helper objects **once** and reuse them
every frame, instead of allocating new ones inside the loop — that avoids
creating garbage the browser would have to clean up, which can cause little
stutters.

## 5. Obstacle behaviour: cubes rushing toward the player

**Alternative:** obstacles that fall from the top (down the Y axis).

The assignment allowed either "fall from the top" or "move toward the player."
I went with cubes that **spawn at the far end of the field and slide toward the
camera** because it fits the camera angle I chose (a tilted, slightly top-down
view looking down the field). Falling-from-above would have needed a side-on
camera to read well. This gives the classic "dodge the incoming traffic" feel.

Two tuning decisions:

| Choice | Value | Why |
|---|---|---|
| Cube speed | `9` | Just above the player's `8`, so you can't out-run them — you must dodge sideways |
| Spawn interval | every `0.9s` | Frequent enough to be tense, sparse enough to leave gaps to slip through |

## 6. Cleaning up obstacles + sharing geometry/material

**Alternative:** leave every cube in the scene, and build a fresh geometry +
material for each spawn.

An endless dodger spawns *a lot* of cubes over time. Two decisions keep it fast:

- **I remove each cube the moment it passes the camera** (both from the scene
  and from my tracking array). Otherwise thousands of invisible cubes would keep
  travelling forever, wasting memory and draw calls.
- **Every cube shares one `BoxGeometry` and one `MeshStandardMaterial`.**
  Creating new ones per spawn would churn memory for no visual benefit — every
  cube looks identical anyway.

Trade-off: because the material is shared, all cubes must be the same colour.
That's exactly what I wanted here, so it costs nothing.

## 7. Frame-rate independent movement (delta time)

**Alternative:** move by a fixed amount every frame (e.g. `x += 0.1`).

Everything that moves is scaled by **`delta`** — the number of seconds since the
last frame, measured with `THREE.Timer`. A fixed per-frame step would make the
game run twice as fast on a 120 Hz screen as on a 60 Hz one. Multiplying by
`delta` means "8 units **per second**" is 8 units per second on any machine.

## 8. Score = cubes dodged

**Alternative:** score by survival time (seconds alive).

I count **+1 for every cube that safely passes me**. It's tied directly to the
core mechanic (dodging), so the number feels earned, and it's trivial to compute
— the obstacles module already knows exactly when a cube leaves the field, so it
just reports how many left each frame.

## 9. The UI overlay is plain HTML/CSS on top of the canvas

**Alternative:** draw the score and "Game Over" text *inside* the 3D scene (as
3D text or a `CanvasTexture`).

The score and the Game Over panel are ordinary HTML elements positioned over the
WebGL `<canvas>` with CSS. This is deliberate:

- **HTML text is crisp and easy to style** (fonts, a button, hover states,
  centring) — all things that are painful to do inside a 3D scene.
- **It keeps the two worlds separate:** the 3D game never touches the DOM
  directly; it just calls `ui.setScore()` / `ui.showGameOver()`. The `ui.js`
  module is the only place that knows about HTML elements.

Design details: the overlay covers the whole screen but has
`pointer-events: none`, so clicks pass straight through to the game — except the
Restart button, which turns clicks back on. The Game Over panel is a dimmed,
centred layer so the frozen scene still shows behind it.

## 10. Restart with both a key and a button

**Alternative:** only one of them.

Losing shows a **Restart** button *and* an "or press `R`" hint, and both run the
exact same `startGame()` function. A mouse user and a keyboard user each get the
obvious option, with zero extra logic — one function, two triggers.

`startGame()` fully resets a run: score back to 0, ball back to the centre, every
cube cleared off the field, and the Game Over panel hidden. Doing it all in one
place means "restart" and "first launch" can't drift out of sync — the first game
is literally just a call to `startGame()`.

## 11. Tunable constants grouped at the top of each module

**Alternative:** sprinkle magic numbers through the code.

Speed, size, spawn rate, boundaries, etc. all live in named `const`s at the top
of their module (`SPEED`, `SIZE`, `SPAWN_EVERY`, `BOUNDS`, …). Re-balancing the
difficulty is then a one-line edit in an obvious place, instead of hunting for a
`0.9` buried in a loop.

## 12. Simplifications I made on purpose

The assignment asks for a *simple* game, so I deliberately left some things out:

- **No sound, no levels, no difficulty ramp** — the cube speed and spawn rate
  are constant. Adding a gradual speed-up would be a natural next step.
- **A visible grid on the ground.** It started as a debugging aid (it makes
  depth and motion obvious) and I kept it because it also makes the plain field
  look better. It's one line to remove.
- **The score isn't saved.** There's no high-score persistence; each reload
  starts fresh. `localStorage` would be an easy addition.
- **Exact collision, no "mercy."** A hit registers as soon as the shapes touch,
  with no forgiving shrink factor. It's honest and simple; if it ever felt too
  punishing, shrinking the collision sphere slightly is a one-line change.
