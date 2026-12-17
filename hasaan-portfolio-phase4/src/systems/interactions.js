import * as THREE from 'three';
import { ZONES, mesh } from '../world/island.js';
import { sections } from '../data/portfolio.js';
import { openSection } from '../ui/panels.js';

const KEYS = ['about', 'skills', 'projects', 'contact']; // same order as ZONES
const REACH = 5.5;

export function createInteractions(scene, camera, canvas) {
  const prompt = document.getElementById('prompt');
  const ray = new THREE.Raycaster(), pointer = new THREE.Vector2();
  const hitMaterial = new THREE.MeshBasicMaterial({ visible: false });
  const stations = ZONES.map((p, i) => {
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 3.6, 12), hitMaterial);
    hit.position.set(p.x, 1.8, p.z);
    hit.userData.key = KEYS[i];
    scene.add(hit);
    const marker = mesh(scene, new THREE.OctahedronGeometry(.42), 0xff6f59, p.x, 6, p.z);
    marker.castShadow = false;
    return { ...p, key: KEYS[i], hit, marker };
  });

  const pick = e => {
    pointer.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(pointer, camera);
    return ray.intersectObjects(stations.map(s => s.hit))[0]?.object.userData.key;
  };
  let start = null, near = null;
  canvas.addEventListener('pointerdown', e => { start = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => {
    // a drag rotates the camera; only a still click opens a station
    if (!start || Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 6) return;
    const key = pick(e);
    if (key) openSection(key);
  });
  canvas.addEventListener('pointermove', e => {
    canvas.style.cursor = !e.buttons && pick(e) ? 'pointer' : '';
  });
  addEventListener('keydown', e => {
    if (e.code === 'KeyE' && !e.repeat && near && !document.querySelector('dialog[open]')) openSection(near);
  });

  function update(t, player) {
    let found = null;
    for (const s of stations) {
      const close = Math.hypot(player.x - s.x, player.z - s.z) < REACH;
      if (close) found = s.key;
      s.marker.position.y = 6 + Math.sin(t * 2 + s.x) * .25;
      s.marker.rotation.y = t;
      s.marker.scale.setScalar(close ? 1.45 : 1);
    }
    if (found === near) return;
    near = found;
    prompt.hidden = !near;
    if (near) {
      prompt.dataset.open = near;
      prompt.textContent = `Open ${sections[near].title} (E)`;
    }
  }
  return { update };
}
