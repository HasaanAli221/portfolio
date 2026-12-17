import * as THREE from 'three';
import { colliders, ZONES, mesh, mat } from './island.js';

const box = (g, w, h, d, c, x, y, z) => mesh(g, new THREE.BoxGeometry(w, h, d), c, x, y, z);
const cyl = (g, r, h, c, x, y, z, s = 12) => mesh(g, new THREE.CylinderGeometry(r, r, h, s), c, x, y, z);
const solid = (x, z, r, h = 2) => colliders.push({ x, z, r, h, view: r });

function group(world, x, z, y = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  world.add(g);
  return g;
}

function sign(world, text, x, z) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff8ea'; ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#21304f'; ctx.font = '600 62px Fredoka, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 68);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const g = group(world, x, z);
  cyl(g, .1, 1.3, 0x8a5a3b, 0, .65, 0);
  box(g, 2.3, .66, .12, 0x8a5a3b, 0, 1.45, 0);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.16, .54), new THREE.MeshBasicMaterial({ map }));
  face.position.set(0, 1.45, .07);
  g.add(face);
  solid(x, z, .2);
}

function chess(world, p) {
  const S = .66, g = group(world, p.x, p.z, .18);
  box(g, S * 8 + .4, .14, S * 8 + .4, 0x6b4630, 0, .05, 0);
  for (let i = 0; i < 64; i++) {
    const col = i % 8, row = i >> 3;
    box(g, S, .04, S, (col + row) % 2 ? 0x7a5a48 : 0xf3e3c3, (col - 3.5) * S, .13, (row - 3.5) * S);
  }
  const profile = h => [[0, 0], [.27, 0], [.27, .1], [.15, .2], [.1, h * .65], [.2, h * .7], [.08, h * .74], [.16, h * .88], [0, h]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const heights = { p: .7, r: .85, n: .95, b: 1.1, q: 1.35, k: 1.5 };
  // white: uppercase, black: lowercase
  ['r...k..r', 'pp...ppp', '..n.b...', '...q....', '..B.P...', '.....N..', 'PPP..PPP', 'R..Q..K.'].forEach((line, row) =>
    [...line].forEach((ch, col) => {
      if (ch === '.') return;
      const type = ch.toLowerCase(), color = ch === type ? 0x35304a : 0xfffaf0;
      const x = (col - 3.5) * S, z = (row - 3.5) * S, h = heights[type];
      mesh(g, new THREE.LatheGeometry(profile(h), 10), color, x, .15, z);
      if (type === 'k') { box(g, .06, .24, .06, color, x, h + .2, z); box(g, .18, .06, .06, color, x, h + .22, z); }
      if (type === 'n') box(g, .16, .24, .38, color, x, h + .05, z + .06);
      if (type === 'r') cyl(g, .2, .2, color, x, h + .08, z, 8);
      solid(p.x + x, p.z + z, .2, h);
    }));
}

function rubik(world, p) {
  cyl(world, 1.7, .8, 0x4b5578, p.x, .55, p.z, 8);
  const cube = group(world, p.x, p.z, 2.9);
  cube.rotation.z = .12;
  const top = new THREE.Group();
  cube.add(top);
  const faces = [0xff5a4f, 0xff9f43, 0xfff8ea, 0xffd23f, 0x3fbf6f, 0x3b82f6];
  const geo = new THREE.BoxGeometry(.88, .88, .88);
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const outer = [x === 1, x === -1, y === 1, y === -1, z === 1, z === -1];
    const m = new THREE.Mesh(geo, outer.map((o, i) => mat(o ? faces[i] : 0x1d1d28)));
    m.position.set(x * .92, y * .92, z * .92);
    m.castShadow = true;
    (y === 1 ? top : cube).add(m);
  }
  solid(p.x, p.z, 2, 4.4);
  return t => {
    const step = t / 2.5, f = Math.min(1, (step % 1) * 2.5);
    top.rotation.y = (Math.floor(step) + f * f * (3 - 2 * f)) * Math.PI / 2;
    cube.position.y = 2.9 + Math.sin(t) * .12;
  };
}

function workstation(world, p) {
  const g = group(world, p.x, p.z - .8, .18);
  box(g, 5, .16, 1.8, 0xb67b4f, 0, 1.3, 0);
  for (const x of [-2.3, 2.3]) box(g, .18, 1.3, 1.6, 0x4b5578, x, .65, 0);
  const inks = [0x7ee0b8, 0xffd23f, 0xff8d6b, 0x9fc3ff];
  [-1.6, 0, 1.6].forEach((x, i) => {
    const screen = group(g, x, -.4, 1.38);
    screen.rotation.y = -x * .22;
    box(screen, .12, .5, .12, 0x2b2f45, 0, .25, 0);
    box(screen, 1.45, .95, .1, 0x2b2f45, 0, .9, 0);
    box(screen, 1.32, .82, .02, 0x17243f, 0, .9, .06);
    for (let k = 0; k < 6; k++) {
      const w = .3 + ((k * 7 + i * 3) % 6) * .11, indent = (k % 3) * .1;
      box(screen, w, .055, .01, inks[(k + i) % 4], -.56 + indent + w / 2, 1.2 - k * .12, .08);
    }
  });
  box(g, 1.5, .08, .5, 0x2b2f45, -.2, 1.42, .45);
  for (let i = 0; i < 27; i++) box(g, .11, .04, .1, 0xfff8ea, -.8 + (i % 9) * .15, 1.48, .31 + (i / 9 | 0) * .14);
  cyl(g, .14, .3, 0xff6f59, 1.7, 1.53, .4);
  for (const x of [.95, 1.31]) mesh(g, new THREE.TorusGeometry(.14, .025, 8, 20), 0x21304f, x, 1.43, .5).rotation.x = Math.PI / 2;
  box(g, .1, .025, .025, 0x21304f, 1.13, 1.43, .5);
  box(g, 1, .14, .9, 0x3c8d8a, 0, .75, 1.5);
  box(g, 1, 1.1, .14, 0x3c8d8a, 0, 1.35, 1.95);
  cyl(g, .1, .7, 0x2b2f45, 0, .35, 1.5);
  for (const x of [-1.7, 0, 1.7]) solid(p.x + x, p.z - .8, .95, 3);
  solid(p.x, p.z + .8, .6, 2);
}

function calisthenics(world, p) {
  const steel = 0x3b4668;
  cyl(world, 3.6, .08, 0x52a9a0, p.x, .2, p.z, 24);
  const post = (x, z, h) => {
    cyl(world, .12, h, steel, p.x + x, h / 2 + .2, p.z + z);
    solid(p.x + x, p.z + z, .16, h);
  };
  const bar = (len, x, y, z, axis) => {
    const b = cyl(world, .08, len, 0xffd23f, p.x + x, y, p.z + z);
    b.rotation[axis] = Math.PI / 2;
  };
  // two pull-up heights
  post(-2.6, -1.8, 3.6); post(-.4, -1.8, 3.6); post(1.8, -1.8, 2.9);
  bar(2.2, -1.5, 3.7, -1.8, 'z'); bar(2.2, .7, 3, -1.8, 'z');
  // parallel dip bars
  for (const x of [-1, .2]) {
    post(x, .3, 1.5); post(x, 2, 1.5);
    bar(1.9, x, 1.7, 1.15, 'x');
  }
}

function scenery(world) {
  for (const [x, z] of [[0, -16], [-18, 1]]) { // terraced hills
    [[3.4, 1.1, 0x79c255], [2.4, 2.1, 0x6bb44c], [1.4, 3, 0x5da849]].forEach(([r, h, c]) =>
      mesh(world, new THREE.CylinderGeometry(r * .82, r, h, 9), c, x, h / 2, z));
    mesh(world, new THREE.ConeGeometry(1, 2.2, 7), 0x2f8f6b, x, 4.1, z);
    solid(x, z, 3.3, 5);
  }
  for (const [x, z, turn] of [[0, -6, 0], [-6.2, 0, 1], [6.2, 0, -1]]) { // benches
    const g = group(world, x, z);
    g.rotation.y = turn * Math.PI / 2;
    box(g, 2.2, .14, .65, 0xb67b4f, 0, .6, 0);
    box(g, 2.2, .5, .12, 0xb67b4f, 0, 1.05, -.33);
    for (const s of [-.9, .9]) box(g, .14, .6, .55, 0x3b4668, s, .3, 0);
    for (const s of [-.6, .6]) solid(x + (turn ? 0 : s), z + (turn ? s : 0), .5, 1.3);
  }
  const glow = new THREE.MeshBasicMaterial({ color: 0xffe08a });
  for (let i = 0; i < 4; i++) { // lamps around the plaza
    const a = i * Math.PI / 2 + Math.PI / 4 + .25, x = Math.cos(a) * 5.4, z = Math.sin(a) * 5.4;
    cyl(world, .09, 2, 0x3b4668, x, 1, z);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.26, 12, 10), glow);
    lamp.position.set(x, 2.15, z);
    world.add(lamp);
    solid(x, z, .15, 2.4);
  }
}

export function createStations(world) {
  const [a, b, c, d] = ZONES;
  chess(world, a);
  const spin = rubik(world, b);
  workstation(world, c);
  calisthenics(world, d);
  scenery(world);
  [['Chess', a], ['Cube', b], ['Code', c], ['Training', d]].forEach(([name, p]) =>
    sign(world, name, p.x - Math.sign(p.x) * 2, p.z + 3.8));
  return { update: spin };
}
