import * as THREE from 'three';

// Seeded random: the island looks the same on every visit.
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const range = (a, b) => a + rand() * (b - a);

export const edgeRadius = a => 22 + Math.sin(a * 3) * 1.7 + Math.sin(a * 7 + 1) * 0.8;

// Where the four stations will stand (also kept clear of scenery).
export const ZONES = [
  { x: -12, z: -9 }, { x: 12, z: -9 }, { x: -12, z: 10 }, { x: 12, z: 10 }
];

// Solid objects: r blocks the player; view and h block the camera.
export const colliders = [];

const mats = new Map();
export function mat(color) {
  if (!mats.has(color)) mats.set(color, new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.9 }));
  return mats.get(color);
}
export function mesh(parent, geo, color, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat(color));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

// A faceted landmass: flat top at y = 0, layered cliffs tapering below.
function landmass() {
  const N = 56;
  const layers = [[0, 1], [-1.1, 1.02], [-1.5, .93], [-5, .8], [-9, .55], [-13, .28], [-17, .03]];
  const colors = [0x5da849, 0x4c8c40, 0xb9825a, 0x9a6650, 0x7b5149, 0x5e4046];
  const rings = layers.map(([y, s], i) => Array.from({ length: N }, (_, j) => {
    const a = j / N * Math.PI * 2;
    const r = edgeRadius(a) * s * (i > 1 ? range(.9, 1.08) : 1);
    return new THREE.Vector3(Math.cos(a) * r, y + (i > 1 ? range(-.6, .6) : 0), Math.sin(a) * r);
  }));
  const pos = [], col = [], c = new THREE.Color();
  const tri = (color, ...points) => {
    c.set(color).offsetHSL(0, 0, range(-.02, .02));
    for (const p of points) { pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); }
  };
  const center = new THREE.Vector3();
  for (let j = 0; j < N; j++) {
    const k = (j + 1) % N;
    tri(0x79c255, center, rings[0][k], rings[0][j]);
    for (let i = 0; i < rings.length - 1; i++) {
      const [a, b, d, e] = [rings[i][j], rings[i][k], rings[i + 1][j], rings[i + 1][k]];
      tri(colors[i], a, b, d);
      tri(colors[i], b, e, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }));
  m.receiveShadow = true;
  return m;
}

function pathDistance(x, z) {
  return Math.min(...ZONES.map(p => {
    const t = THREE.MathUtils.clamp((x * p.x + z * p.z) / (p.x * p.x + p.z * p.z), 0, 1);
    return Math.hypot(x - p.x * t, z - p.z * t);
  }));
}
function isClear(x, z) {
  return Math.hypot(x, z) > 7 && pathDistance(x, z) > 2 &&
    ZONES.every(p => Math.hypot(x - p.x, z - p.z) > 5.5) &&
    [[0, -16], [-18, 1]].every(([hx, hz]) => Math.hypot(x - hx, z - hz) > 4.5);
}
function spot(maxInset = 1.5) {
  for (let n = 0; n < 200; n++) {
    const a = range(0, Math.PI * 2), r = Math.sqrt(rand()) * (edgeRadius(a) - maxInset);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (isClear(x, z)) return { x, z };
  }
  return null;
}

function tree(parent, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(range(.75, 1.25));
  mesh(g, new THREE.CylinderGeometry(.18, .28, 1.4, 6), 0x8a5a3b, 0, .7);
  if (rand() < .5) {
    [[1.25, 1.8, 1.9], [1, 1.6, 2.8], [.7, 1.4, 3.6]].forEach(([r, h, y]) =>
      mesh(g, new THREE.ConeGeometry(r, h, 7), 0x2f8f6b, 0, y));
  } else {
    const leaf = [0xf4a3b4, 0x8ccf4d, 0xf6b84a][Math.floor(rand() * 3)];
    mesh(g, new THREE.IcosahedronGeometry(1.2, 0), leaf, 0, 2.1);
    mesh(g, new THREE.IcosahedronGeometry(.8, 0), leaf, .7, 2.8, .2);
  }
  parent.add(g);
  const s = g.scale.x;
  colliders.push({ x, z, r: .35 * s, view: 1.3 * s, h: 4.3 * s });
  return g;
}

export function createIsland() {
  seed = 7;
  colliders.length = 0;
  const world = new THREE.Group();
  world.add(landmass());

  // central plaza and stepping-stone paths
  mesh(world, new THREE.CylinderGeometry(4.6, 4.8, .16, 32), 0xead9b5, 0, .06);
  mesh(world, new THREE.CylinderGeometry(2, 2, .2, 32), 0xff8d6b, 0, .08);
  for (const p of ZONES) {
    const len = Math.hypot(p.x, p.z);
    for (let d = 5.6; d < len - 4; d += 1.35) {
      const s = mesh(world, new THREE.CylinderGeometry(.68, .72, .14, 7), 0xead9b5,
        p.x * d / len + range(-.2, .2), .05, p.z * d / len + range(-.2, .2));
      s.rotation.y = range(0, 3);
    }
    mesh(world, new THREE.CylinderGeometry(3.8, 4, .2, 8), 0xd8c59f, p.x, .08, p.z);
  }

  const trees = [];
  for (let i = 0; i < 46; i++) {
    const s = spot(2);
    if (s) trees.push(tree(world, s.x, s.z));
  }
  for (let i = 0; i < 34; i++) {
    const s = spot(.8);
    if (!s) continue;
    const r = range(.25, .7);
    mesh(world, new THREE.DodecahedronGeometry(r, 0), 0x9aa3ad, s.x, r * .4, s.z).rotation.set(rand(), rand(), 0);
    if (r > .35) colliders.push({ x: s.x, z: s.z, r: r * .9, view: r, h: r * 1.4 });
  }

  const flowers = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.14, 0), mat(0xffffff), 320);
  const m = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < 320; i++) {
    const s = spot(1) || { x: 8, z: 0 };
    flowers.setMatrixAt(i, m.makeTranslation(s.x, .12, s.z));
    flowers.setColorAt(i, c.set([0xffffff, 0xffd23f, 0xff6f59, 0xb892ff][i % 4]));
  }
  world.add(flowers);

  const floaters = [];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2 + range(0, .5), r = range(26, 34);
    const rock = mesh(world, new THREE.DodecahedronGeometry(range(.6, 1.8), 0), 0x9a6650,
      Math.cos(a) * r, range(-10, -2), Math.sin(a) * r);
    floaters.push({ obj: rock, y: rock.position.y, phase: i });
  }

  const clouds = [];
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group();
    for (let k = 0; k < 4; k++) {
      const puff = mesh(g, new THREE.IcosahedronGeometry(range(1.2, 2.4), 1), 0xffffff, k * 1.8 - 2.7, range(-.3, .5), range(-.6, .6));
      puff.castShadow = false;
    }
    const a = i / 9 * Math.PI * 2, r = range(36, 52);
    g.position.set(Math.cos(a) * r, range(-12, 9), Math.sin(a) * r);
    world.add(g);
    clouds.push({ obj: g, a, r });
  }

  const specks = new Float32Array(220 * 3);
  for (let i = 0; i < 220; i++) specks.set([range(-24, 24), range(.5, 11), range(-24, 24)], i * 3);
  const dust = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(specks, 3)),
    new THREE.PointsMaterial({ color: 0xfff1b8, size: .14, transparent: true, opacity: .8 }));
  world.add(dust);

  function update(t) {
    trees.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 1.2 + i) * .025; });
    floaters.forEach(f => { f.obj.position.y = f.y + Math.sin(t * .8 + f.phase) * .6; });
    clouds.forEach(k => {
      const a = k.a + t * .012;
      k.obj.position.x = Math.cos(a) * k.r;
      k.obj.position.z = Math.sin(a) * k.r;
    });
    dust.position.y = Math.sin(t * .5) * .4;
    dust.rotation.y = t * .02;
  }
  return { world, update };
}
