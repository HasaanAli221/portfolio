import * as THREE from 'three';
import { createStage } from './core/renderer.js';
import { createIsland } from './world/island.js';
import { createInteractions } from './systems/interactions.js';
import { createStations } from './world/stations.js';
import { createCharacter } from './player/character.js';
import { createInput } from './player/input.js';
import { createMover } from './player/movement.js';
import { createFollowCamera } from './camera/follow.js';

const canvas = document.getElementById('scene');
const { renderer, scene, camera } = createStage(canvas);
const island = createIsland();
const stations = createStations(island.world);
const character = createCharacter();
scene.add(island.world, character.root);

const readInput = createInput(document.getElementById('stick'));
const mover = createMover();
const follow = createFollowCamera(camera, canvas);
const interactions = createInteractions(scene, camera, canvas);
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const clock = new THREE.Clock();
let t = 0, shown = false;
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), .05); // avoids jumps after a tab switch
  t += dt;
  const speed = mover.update(dt, readInput(), follow.yaw);
  const p = mover.state;
  character.root.position.set(p.x, .18, p.z);
  character.root.rotation.y = p.heading;
  character.update(dt, speed, t);
  follow.update(dt, p);
  interactions.update(t, p);
  if (!still) { island.update(t); stations.update(t); }
  renderer.render(scene, camera);
  if (!shown) { shown = true; document.getElementById('loader').classList.add('done'); }
});
