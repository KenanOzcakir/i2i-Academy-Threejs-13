// player.js
// The player is a sphere the user drives around the field with WASD / arrow
// keys. I keep the mesh, the keyboard handling and the movement together in
// this one module, so the player is a self-contained "thing".

import * as THREE from "three";

// --- Tunable numbers (kept at the top so they're easy to tweak) ---
const RADIUS = 0.6; // sphere radius
const SPEED = 8; // movement speed in world-units per second
const BOUNDS = 11; // how far from the centre the player may travel.
// The ground plane is 24 wide (±12), so 11 keeps the ball just inside the edge.

export function createPlayer(scene) {
  // --- The mesh: a sphere resting on top of the ground ---
  const geometry = new THREE.SphereGeometry(RADIUS, 32, 32);
  const material = new THREE.MeshStandardMaterial({ color: 0xffcc00 }); // yellow
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true; // the ball should drop a shadow on the ground
  mesh.position.set(0, RADIUS, 0); // y = RADIUS so it sits exactly on the floor
  scene.add(mesh);

  // --- Keyboard state ---
  // I remember which keys are currently held down in a Set. Reacting to
  // keydown/keyup (rather than a single keypress) is what makes the movement
  // smooth and continuous for as long as a key is held.
  const keys = new Set();
  window.addEventListener("keydown", (e) => keys.add(e.key.toLowerCase()));
  window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));

  // update() runs once per frame. `delta` = seconds since the last frame, so
  // multiplying by it keeps the speed identical on fast and slow machines.
  function update(delta) {
    let dx = 0; // intended movement on the X axis (left / right)
    let dz = 0; // intended movement on the Z axis (forward / back)

    if (keys.has("arrowup") || keys.has("w")) dz -= 1; // forward = into the screen
    if (keys.has("arrowdown") || keys.has("s")) dz += 1; // back = toward camera
    if (keys.has("arrowleft") || keys.has("a")) dx -= 1; // left
    if (keys.has("arrowright") || keys.has("d")) dx += 1; // right

    // Without this, moving diagonally (two keys) would be ~1.4x faster than
    // moving straight. Dividing by √2 makes every direction the same speed.
    if (dx !== 0 && dz !== 0) {
      const inv = 1 / Math.sqrt(2);
      dx *= inv;
      dz *= inv;
    }

    // Apply the movement, scaled by speed and the frame time.
    mesh.position.x += dx * SPEED * delta;
    mesh.position.z += dz * SPEED * delta;

    // Keep the ball inside the field: clamp() stops it at the boundary instead
    // of letting it roll off the edge.
    const limit = BOUNDS - RADIUS;
    mesh.position.x = THREE.MathUtils.clamp(mesh.position.x, -limit, limit);
    mesh.position.z = THREE.MathUtils.clamp(mesh.position.z, -limit, limit);
  }

  // Put the ball back in the centre and forget any keys that were held when
  // the last game ended (so it doesn't drift the instant we restart).
  function reset() {
    mesh.position.set(0, RADIUS, 0);
    keys.clear();
  }

  // I expose the mesh (so main.js can add/collide with it), its radius (handy
  // for the collision maths) and the update/reset functions.
  return { mesh, radius: RADIUS, update, reset };
}
