// collision.js
// One small job: decide whether the player (a sphere) is touching any of the
// obstacle cubes (boxes). I use Three.js bounding volumes for this:
//   - a Sphere around the player
//   - a Box3 (axis-aligned bounding box) around each cube
// and Three.js' built-in box.intersectsSphere() does the actual maths.

import * as THREE from "three";

// I create these two helper objects ONCE and reuse them every frame. Making
// new ones each frame would create a lot of garbage for the browser to clean
// up, which can cause little stutters.
const box = new THREE.Box3();
const sphere = new THREE.Sphere();

// Returns the first cube the player is overlapping, or null if it's safe.
// (Returning the cube instead of just true/false is handy if I later want to
// do something with the exact cube that was hit.)
export function findHit(playerMesh, playerRadius, obstacleList) {
  // Describe the player as a sphere at its current position.
  sphere.center.copy(playerMesh.position);
  sphere.radius = playerRadius;

  for (const cube of obstacleList) {
    box.setFromObject(cube); // the cube's real bounding box in world space
    if (box.intersectsSphere(sphere)) {
      return cube; // overlap detected → this is a hit
    }
  }
  return null; // got through the whole list with no overlap
}
