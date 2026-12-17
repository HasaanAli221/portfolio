import * as THREE from 'three';

// Procedural character, facing +z. update() drives idle and walk animation.
export function createCharacter() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const add = (parent, geo, color, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: .8 }));
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  };
  const capsule = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10);
  const limb = (x, y, make) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    make(pivot);
    body.add(pivot);
    return pivot;
  };
  const legs = [-.2, .2].map(x => limb(x, .85, p => {
    add(p, capsule(.15, .45), 0x2d3f66, 0, -.37);
    add(p, new THREE.BoxGeometry(.3, .18, .46), 0xfff8ea, 0, -.76, .08);
  }));
  const arms = [-.52, .52].map(x => limb(x, 1.55, p => {
    add(p, capsule(.12, .42), 0xff6f59, 0, -.3);
    add(p, new THREE.SphereGeometry(.12, 10, 8), 0xc98d66, 0, -.66);
  }));
  add(body, capsule(.37, .35), 0xff6f59, 0, 1.22);
  add(body, new THREE.BoxGeometry(.5, .55, .24), 0x3c8d8a, 0, 1.28, -.4); // backpack
  const head = new THREE.Group();
  head.position.y = 2.1;
  body.add(head);
  add(head, new THREE.SphereGeometry(.43, 20, 16), 0xc98d66);
  add(head, new THREE.SphereGeometry(.46, 20, 12, 0, Math.PI * 2, 0, Math.PI * .45), 0x2a1d18, 0, .03, -.03).rotation.x = -.25;
  for (const x of [-.16, .16]) {
    add(head, new THREE.SphereGeometry(.045, 8, 8), 0x1b1b22, x, .02, .41);
    add(head, new THREE.TorusGeometry(.11, .018, 8, 20), 0x21304f, x, .02, .45);
  }
  add(head, new THREE.BoxGeometry(.1, .025, .025), 0x21304f, 0, .03, .45);

  let phase = 0, blend = 0;
  function update(dt, speed, t) {
    blend += (Math.min(speed / 7, 1) - blend) * (1 - Math.exp(-10 * dt));
    phase += speed * dt * 1.6;
    const swing = Math.sin(phase) * .8 * blend;
    legs[0].rotation.x = swing;
    legs[1].rotation.x = -swing;
    arms[0].rotation.x = -swing * .8;
    arms[1].rotation.x = swing * .8;
    body.position.y = Math.abs(Math.cos(phase)) * .11 * blend + Math.sin(t * 2) * .02 * (1 - blend);
    body.rotation.x = .08 * blend;
    head.rotation.y = Math.sin(t * .6) * .25 * (1 - blend);
  }
  return { root, update };
}
