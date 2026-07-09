// obstacles.js
// The obstacles are red cubes that appear at the far end of the field and
// rush toward the player. This module owns spawning them, moving them every
// frame, and cleaning up the ones that have gone past the camera so they
// don't pile up and slow the game down.

import * as THREE from "three";

// --- Tunable numbers (grouped so difficulty is easy to adjust) ---
const SIZE = 1.2; // cube edge length
const SPEED = 9; // cube travel speed — kept just a touch above the player's 8
// so you can't simply outrun them, but dodging still feels fair.
const SPAWN_EVERY = 0.9; // seconds between spawns
const START_Z = -12; // spawn line at the far end of the field
const DESPAWN_Z = 14; // once a cube passes this (behind the camera) I delete it
const X_RANGE = 10; // cubes appear at a random X in [-X_RANGE, +X_RANGE]

export function createObstacles(scene) {
  const list = []; // every cube currently alive on the field
  let spawnTimer = 0; // counts up in seconds until it's time to spawn again

  // I reuse ONE geometry and ONE material for every cube. Creating fresh ones
  // per spawn would waste memory and GPU work — this keeps the game smooth
  // even after hundreds of cubes have come and gone.
  const geometry = new THREE.BoxGeometry(SIZE, SIZE, SIZE);
  const material = new THREE.MeshStandardMaterial({ color: 0xd7263d }); // red

  // Make one cube at a random horizontal position on the far spawn line.
  function spawnOne() {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    const x = THREE.MathUtils.randFloatSpread(X_RANGE * 2); // -X_RANGE..+X_RANGE
    mesh.position.set(x, SIZE / 2, START_Z); // y = SIZE/2 so it sits on the ground
    scene.add(mesh);
    list.push(mesh);
  }

  // Called once per frame from the game loop. Returns how many cubes made it
  // safely past the player this frame — main.js uses that to add to the score.
  function update(delta) {
    // 1) Spawn a new cube whenever enough time has passed.
    spawnTimer += delta;
    if (spawnTimer >= SPAWN_EVERY) {
      spawnTimer = 0;
      spawnOne();
    }

    // 2) Move every cube toward the player, and remove the ones that have gone
    //    past the camera. I loop BACKWARDS so that splicing an item out
    //    doesn't make me skip the next one.
    let dodged = 0;
    for (let i = list.length - 1; i >= 0; i--) {
      const mesh = list[i];
      mesh.position.z += SPEED * delta; // +Z = toward the player / camera

      if (mesh.position.z > DESPAWN_Z) {
        scene.remove(mesh); // take it off the screen
        list.splice(i, 1); // and stop tracking it
        dodged++; // it slipped past the player = one point
      }
    }
    return dodged;
  }

  // Clear the field completely — I'll use this when restarting the game later.
  // Note: I only remove the meshes, not the shared geometry/material, because
  // future cubes will reuse them.
  function reset() {
    for (const mesh of list) scene.remove(mesh);
    list.length = 0;
    spawnTimer = 0;
  }

  // Expose the live list (the collision check reads it) plus update/reset.
  return { list, update, reset };
}
