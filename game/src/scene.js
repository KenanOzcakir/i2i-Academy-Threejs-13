// scene.js
// This file builds the whole 3D "world": the scene, camera, renderer,
// lighting and the ground. I keep it in its own file so that main.js (the
// game loop) stays short and easy to read.

import * as THREE from "three";

// createWorld() builds everything once and hands back the three core objects
// that main.js needs to run the game.
export function createWorld(container) {
  // --- Scene: the container that holds every 3D object and light ---
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb); // a light "sky blue" backdrop

  // --- Camera: my "eye" into the scene ---
  // PerspectiveCamera mimics how a human eye sees: far things look smaller.
  const camera = new THREE.PerspectiveCamera(
    60, // field of view (how wide the view is, in degrees)
    window.innerWidth / window.innerHeight, // aspect ratio = match the window
    0.1, // near clip: anything closer than this is not drawn
    100 // far clip: anything farther than this is not drawn
  );
  // I place the camera up high and pulled back, then aim it at the centre so
  // I get a tilted top-down view of the field.
  camera.position.set(0, 9, 12);
  camera.lookAt(0, 0, 0);

  // --- Renderer: draws the scene onto a <canvas> using WebGL ---
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  // Cap the pixel ratio at 2 so 4K / Retina screens don't hurt performance.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; // turn shadows on
  renderer.shadowMap.type = THREE.PCFShadowMap; // smooth-ish shadow edges (the current default)
  container.appendChild(renderer.domElement); // add the canvas to the page

  // Build the lights and the ground (kept in small helpers below).
  addLights(scene);
  addGround(scene);

  return { scene, camera, renderer };
}

// Balanced lighting = one soft ambient fill + one strong directional "sun".
function addLights(scene) {
  // Ambient light hits every surface equally, so no face is ever pure black.
  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);

  // Directional light acts like the sun: parallel rays from one direction.
  // This is the light that actually casts the shadows.
  const sun = new THREE.DirectionalLight(0xffffff, 1.2);
  sun.position.set(6, 12, 8);
  sun.castShadow = true;

  // Shadows are rendered from the light's own little camera. I widen its view
  // box to cover the whole field, otherwise shadows get clipped at the edges.
  sun.shadow.camera.left = -15;
  sun.shadow.camera.right = 15;
  sun.shadow.camera.top = 15;
  sun.shadow.camera.bottom = -15;
  sun.shadow.mapSize.set(1024, 1024); // shadow texture resolution
  scene.add(sun);
}

// The flat playing field that the player and obstacles live on.
function addGround(scene) {
  const geometry = new THREE.PlaneGeometry(24, 24);
  // MeshStandardMaterial reacts to light (needed for shadows to show).
  const material = new THREE.MeshStandardMaterial({ color: 0x3a7d44 }); // grass
  const ground = new THREE.Mesh(geometry, material);
  // A plane is born standing up (facing the camera). I rotate it -90° around
  // the X axis so it lies flat like a floor.
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true; // let the player/obstacles drop shadows on it
  scene.add(ground);

  // A faint grid on top makes depth and movement much easier to see — really
  // handy while debugging. I can remove it later for a cleaner look.
  const grid = new THREE.GridHelper(24, 24, 0x000000, 0x000000);
  grid.material.opacity = 0.15;
  grid.material.transparent = true;
  scene.add(grid);
}
