// main.js
// This is the entry point Vite loads first. My job here is to wire the world
// together, run the animation loop, and keep the canvas matching the window.

import "./style.css";
import * as THREE from "three";
import { createWorld } from "./scene.js";
import { createPlayer } from "./player.js";
import { createObstacles } from "./obstacles.js";
import { findHit } from "./collision.js";
import * as ui from "./ui.js";

// Build the scene, camera and renderer (all the heavy setup lives in scene.js).
const app = document.getElementById("app");
const { scene, camera, renderer } = createWorld(app);

// The player is the sphere the user drives around the field.
const player = createPlayer(scene);

// The obstacles are the red cubes that rush toward the player.
const obstacles = createObstacles(scene);

// A Timer measures the time between frames, so movement is frame-rate
// independent (same real-world speed on a 60Hz and a 144Hz screen).
// (Timer is the modern replacement for the older THREE.Clock.)
const timer = new THREE.Timer();

// --- Game state -----------------------------------------------------------
// I keep the whole game in one of two states. Almost everything only happens
// while we're "playing"; a crash flips us to "gameover" and freezes the loop.
let score = 0;
let status = "playing"; // "playing" | "gameover"

// Start (or restart) a clean run. Also used for the very first game.
function startGame() {
  score = 0;
  status = "playing";
  player.reset(); // ball back to the centre
  obstacles.reset(); // clear every cube off the field
  ui.setScore(0);
  ui.hideGameOver();
}

// End the current run: freeze the game and show the Game Over panel.
function endGame() {
  status = "gameover";
  ui.showGameOver(score);
}

// The player can restart with the R key (only once they've lost)...
window.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "r" && status === "gameover") {
    startGame();
  }
});
// ...or by clicking the Restart button in the overlay.
ui.onRestart(startGame);

// --- Animation loop -------------------------------------------------------
// requestAnimationFrame asks the browser to call animate() before the next
// screen repaint (~60 times per second). Each frame I update the game, then
// redraw the scene.
function animate() {
  requestAnimationFrame(animate);
  timer.update(); // recompute timings for this frame
  const delta = timer.getDelta(); // seconds since the previous frame

  // Only run the game logic while we're still alive. When "gameover", I skip
  // all of this, so the ball and cubes simply stop where they are.
  if (status === "playing") {
    player.update(delta); // move the player based on the keys being held
    const dodged = obstacles.update(delta); // spawn / move / clean up cubes
    if (dodged > 0) {
      score += dodged; // every cube that got past me is one point
      ui.setScore(score); // show it on the overlay
    }

    // Did the ball touch a cube this frame? If so, the run is over.
    if (findHit(player.mesh, player.radius, obstacles.list)) {
      endGame();
    }
  }

  renderer.render(scene, camera); // always redraw, even after game over
}

startGame(); // set up the first run (resets state + UI)
animate();

// --- Keep everything sized to the window ----------------------------------
// If the window changes size, the camera and canvas must update too, or the
// image looks stretched.
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix(); // apply the new aspect ratio
  renderer.setSize(window.innerWidth, window.innerHeight);
});
