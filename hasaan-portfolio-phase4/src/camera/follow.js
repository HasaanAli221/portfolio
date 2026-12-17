import * as THREE from 'three';
import { colliders } from '../world/island.js';

export function createFollowCamera(camera, canvas) {
  let yaw = 0, pitch = .55, wanted = 17, dist = 17, last = null;
  const target = new THREE.Vector3(0, 1.6, 3);
  const clamp = THREE.MathUtils.clamp;
  canvas.addEventListener('pointerdown', e => {
    last = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!last || e.pointerId !== last.id) return;
    yaw -= (e.clientX - last.x) * .006;
    pitch = clamp(pitch + (e.clientY - last.y) * .004, .25, 1.15);
    last.x = e.clientX; last.y = e.clientY;
  });
  const end = () => { last = null; };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    wanted = clamp(wanted + e.deltaY * .015, 9, 32);
  }, { passive: false });

  // Longest distance before the view line runs into a tree or rock.
  function clearDistance(dx, dy, dz) {
    for (let d = 2; d < wanted; d += .5) {
      const x = target.x + dx * d, y = target.y + dy * d, z = target.z + dz * d;
      if (colliders.some(c => y < c.h && Math.hypot(x - c.x, z - c.z) < c.view)) return Math.max(5, d - 1);
    }
    return wanted;
  }
  function update(dt, player) {
    target.lerp(new THREE.Vector3(player.x, 1.6, player.z), 1 - Math.exp(-8 * dt));
    const dx = Math.sin(yaw) * Math.cos(pitch), dy = Math.sin(pitch), dz = Math.cos(yaw) * Math.cos(pitch);
    const safe = clearDistance(dx, dy, dz);
    dist += (safe - dist) * (1 - Math.exp(-(safe < dist ? 10 : 3) * dt));
    camera.position.set(target.x + dx * dist, target.y + dy * dist, target.z + dz * dist);
    camera.lookAt(target);
  }
  return { update, get yaw() { return yaw; } };
}
