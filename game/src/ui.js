// ui.js
// This module is the bridge between the game logic and the 2D HTML overlay.
// It grabs the overlay elements once and gives main.js simple functions like
// "set the score" or "show game over", so main.js never touches the DOM
// directly. The 3D game and the flat UI stay nicely separated.

// Grab the overlay elements defined in index.html.
const scoreEl = document.getElementById("score");
const gameOverEl = document.getElementById("game-over");
const finalScoreEl = document.getElementById("final-score");
const restartBtn = document.getElementById("restart-btn");

// Update the live score readout in the corner.
export function setScore(value) {
  scoreEl.textContent = "Score: " + value;
}

// Reveal the Game Over panel and fill in the final score.
export function showGameOver(finalScore) {
  finalScoreEl.textContent = finalScore;
  gameOverEl.classList.remove("hidden");
}

// Hide the Game Over panel again (used when restarting).
export function hideGameOver() {
  gameOverEl.classList.add("hidden");
}

// Let main.js decide what "Restart" does — I just forward the button click.
export function onRestart(callback) {
  restartBtn.addEventListener("click", callback);
}
