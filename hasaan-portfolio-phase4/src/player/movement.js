import { resolve, blocked } from '../systems/collision.js';

const SPEED = 7;

export function createMover() {
  const state = { x: 0, z: 3, vx: 0, vz: 0, heading: 0 };
  // input is camera-relative; yaw is the camera's angle around the player
  function update(dt, input, yaw) {
    const len = Math.max(1, Math.hypot(input.x, input.y));
    const ix = input.x / len, iy = input.y / len;
    const tx = (Math.cos(yaw) * ix - Math.sin(yaw) * iy) * SPEED;
    const tz = (-Math.sin(yaw) * ix - Math.cos(yaw) * iy) * SPEED;
    const k = 1 - Math.exp(-(ix || iy ? 9 : 12) * dt);
    state.vx += (tx - state.vx) * k;
    state.vz += (tz - state.vz) * k;
    const ox = state.x, oz = state.z;
    state.x += state.vx * dt;
    state.z += state.vz * dt;
    resolve(state);
    if (blocked(state)) { state.x = ox; state.z = oz; }
    const speed = dt ? Math.hypot(state.x - ox, state.z - oz) / dt : 0;
    if (speed > .3) {
      const d = Math.atan2(state.vx, state.vz) - state.heading;
      state.heading += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-12 * dt));
    }
    return speed;
  }
  return { state, update };
}
