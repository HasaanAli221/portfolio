
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';

const mount = document.querySelector('#world');

const scene = new THREE.Scene();
scene.background = new THREE.Color('#e7e1d3');
scene.fog = new THREE.Fog('#e7e1d3', 20, 42);

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.set(10, 9, 13);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

mount.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.8, 0);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 8;
controls.maxDistance = 23;
controls.maxPolarAngle = Math.PI * 0.48;

scene.add(new THREE.HemisphereLight(0xffffff, 0x827b6b, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(-5, 10, 7);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

// Materials

const mat = (c, rough = 1) =>
    new THREE.MeshStandardMaterial({
        color: c,
        roughness: rough
    });

const ink = mat('#292923');
const paper = mat('#d9d1bf');
const grass = mat('#b8b99e');
const red = mat('#bd523b');
const blue = mat('#8ea6aa');
const green = mat('#7d9275');

const world = new THREE.Group();
scene.add(world);

// Basic object helpers

function add(g, m, x, y, z, parent = world) {
    const o = new THREE.Mesh(g, m);

    o.position.set(x, y, z);
    o.castShadow = true;
    o.receiveShadow = true;

    parent.add(o);

    return o;
}

function box(x, y, z, sx, sy, sz, m = paper, parent = world) {
    return add(
        new THREE.BoxGeometry(sx, sy, sz),
        m,
        x,
        y,
        z,
        parent
    );
}

function stroke(points, m = ink, parent = world) {
    const geo = new THREE.BufferGeometry().setFromPoints(
        points.map(p => new THREE.Vector3(...p))
    );

    const line = new THREE.Line(geo, m);
    parent.add(line);

    return line;
}

const thinInk = new THREE.LineBasicMaterial({
    color: '#292923',
    transparent: true,
    opacity: 0.65
});

// Floating island

const island = add(
    new THREE.CylinderGeometry(6.4, 5.1, 1.05, 9),
    grass,
    0, 0, 0
);

island.rotation.y = 0.16;

const underside = add(
    new THREE.ConeGeometry(5.15, 3.4, 9),
    paper,
    0, -2.05, 0
);

underside.rotation.y = 0.12;

// Island edges

for (let i = 0; i < 9; i++) {
    let a = i * Math.PI * 2 / 9;

    stroke([
        [Math.cos(a) * 6.25, 0.5, Math.sin(a) * 6.25],
        [Math.cos(a) * 5.4, -0.4, Math.sin(a) * 5.4],
        [Math.cos(a) * 3.2, -1.6, Math.sin(a) * 3.2]
    ]);
}

// Ground details

for (let i = 0; i < 42; i++) {
    let a = i * 2.399;
    let r = 1.6 + (i % 31) / 10;

    stroke([
        [Math.cos(a) * r, 0.535, Math.sin(a) * r],
        [
            Math.cos(a + 0.06) * (r + 0.17),
            0.54,
            Math.sin(a + 0.06) * (r + 0.17)
        ]
    ], new THREE.LineBasicMaterial({
        color: '#777765',
        transparent: true,
        opacity: 0.35
    }));
}

add(
    new THREE.CylinderGeometry(1.6, 1.9, 0.04, 24),
    mat('#d8cfbb'),
    0, 0.55, 0
).scale.set(1.7, 1, 1.2);

// Decorative objects

for (let i = 0; i < 24; i++) {
    let a = i * 2.4;
    let r = 4.5 + (i % 3) * 0.28;

    add(
        new THREE.DodecahedronGeometry(0.18 + (i % 3) * 0.07),
        i % 4 === 0 ? red : paper,
        Math.cos(a) * r,
        0.62,
        Math.sin(a) * r
    );
}

for (let i = 0; i < 17; i++) {
    let a = i * 2.1;
    let r = 3.8 + (i % 4) * 0.22;

    let x = Math.cos(a) * r;
    let z = Math.sin(a) * r;

    add(new THREE.ConeGeometry(0.13, 0.5, 5), green, x, 0.82, z);
    add(new THREE.SphereGeometry(0.2, 7, 6), green, x, 0.98, z);
}

// Trees

function tree(x, z) {
    add(new THREE.CylinderGeometry(0.08, 0.13, 0.8, 6), red, x, 0.95, z);

    let c = add(
        new THREE.IcosahedronGeometry(0.58, 1),
        green,
        x, 1.65, z
    );

    c.scale.set(0.85, 1.1, 0.85);

    stroke([
        [x - 0.35, 1.7, z],
        [x + 0.25, 1.9, z + 0.08],
        [x + 0.42, 1.5, z]
    ]);
}

tree(-4, -2.8);
tree(4.3, 2.2);

// Chess display

const chess = new THREE.Group();
world.add(chess);
chess.position.set(-2.7, 0.63, -1.3);

box(0, 0.12, 0, 2.25, 0.22, 2.25, ink, chess);

for (let x = 0; x < 8; x++) {
    for (let z = 0; z < 8; z++) {
        box(
            -0.98 + x * 0.28,
            0.245,
            -0.98 + z * 0.28,
            0.28,
            0.025,
            0.28,
            (x + z) % 2 ? paper : red,
            chess
        );
    }
}

for (let i = 0; i < 5; i++) {
    let x = -0.72 + i * 0.35;

    add(
        new THREE.CylinderGeometry(0.1, 0.14, 0.42, 8),
        i % 2 ? ink : red,
        x, 0.56, -0.6,
        chess
    );

    add(
        new THREE.SphereGeometry(0.12, 8, 6),
        i % 2 ? ink : red,
        x, 0.83, -0.6,
        chess
    );
}

// Rubik's cube

const cube = new THREE.Group();
world.add(cube);
cube.position.set(2.3, 0.98, -1.4);
cube.rotation.set(0.3, 0.5, 0.2);

const cubeColors = [
    '#bd523b',
    '#d8c99d',
    '#778e79',
    '#879da9',
    '#292923',
    '#d6d0c1'
];

for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
        add(
            new THREE.BoxGeometry(0.42, 0.42, 0.42),
            mat(cubeColors[(x + y + 6) % 6]),
            x * 0.44,
            y * 0.44,
            0.04,
            cube
        );
    }
}

// Training station

const gym = new THREE.Group();
world.add(gym);
gym.position.set(0.1, 0.62, 3);

for (const x of [-0.8, 0.8]) {
    add(
        new THREE.CylinderGeometry(0.045, 0.045, 1.5, 8),
        ink,
        x, 0.75, 0,
        gym
    );

    add(
        new THREE.CylinderGeometry(0.045, 0.045, 1.9, 8),
        ink,
        x, 1.5, 0,
        gym
    ).rotation.z = Math.PI / 2;
}

stroke([
    [-0.8, 0.75, 0],
    [0.8, 0.75, 0]
], ink, gym);

// Work desk

const desk = new THREE.Group();
world.add(desk);
desk.position.set(-3.8, 0.65, 1.9);

box(0, 0.55, 0, 1.6, 0.14, 0.9, red, desk);

for (const x of [-0.65, 0.65]) {
    for (const z of [-0.3, 0.3]) {
        box(x, 0.25, z, 0.08, 0.55, 0.08, ink, desk);
    }
}

const screen = box(0, 1, -0.12, 0.72, 0.48, 0.06, ink, desk);
screen.rotation.x = -0.12;

// Monitor shader

const monitorShader = new THREE.ShaderMaterial({

    uniforms: {
        uTime: { value: 0 },
        uReveal: { value: 0 }
    },

    vertexShader: `
        varying vec2 vUv;

        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `,

    fragmentShader: `
        varying vec2 vUv;

        uniform float uTime;
        uniform float uReveal;

        void main() {
            vec2 uv = vUv;

            float code = step(
                0.48,
                fract(sin(floor(uv.y * 18.0) * 31.0 +
                floor(uv.x * 28.0)) * 43758.0)
            );

            float scan = step(0.96, fract(uv.y * 18.0 + uTime * 0.08));

            vec3 dark = vec3(0.10, 0.14, 0.12);
            vec3 mint = vec3(0.55, 0.72, 0.62);
            vec3 rust = vec3(0.74, 0.32, 0.22);

            vec3 col = mix(
                dark,
                mint,
                code * 0.48 + 0.12 * sin(uv.x * 18.0 - uTime) * 0.2
            );

            col = mix(col, rust, smoothstep(0.72, 0.95, uv.x) * 0.25);
            col += scan * 0.08;
            col *= smoothstep(0.0, 1.0, uReveal);

            gl_FragColor = vec4(col, 1.0);
        }
    `
});

const monitor = add(
    new THREE.PlaneGeometry(0.62, 0.36),
    monitorShader,
    0, 1.01, -0.075,
    desk
);

monitor.rotation.x = -0.12;

// Exhibit signboards

function sign(title, sub, x, z) {
    let c = document.createElement('canvas');

    c.width = 512;
    c.height = 180;

    let ctx = c.getContext('2d');

    ctx.fillStyle = '#eee9dc';
    ctx.fillRect(0, 0, 512, 180);

    ctx.strokeStyle = '#292923';
    ctx.lineWidth = 5;
    ctx.strokeRect(8, 8, 496, 164);

    ctx.fillStyle = '#292923';
    ctx.font = 'bold 42px monospace';
    ctx.fillText(title, 28, 78);

    ctx.fillStyle = '#bd523b';
    ctx.font = '22px monospace';
    ctx.fillText(sub, 30, 125);

    let tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;

    box(x, 0.95, z, 1.55, 0.72, 0.08, paper);

    add(
        new THREE.PlaneGeometry(1.42, 0.58),
        new THREE.MeshBasicMaterial({ map: tex }),
        x, 0.96, z + 0.047
    );
}

sign('CHESS', 'STRATEGY', -2.7, -2.55);
sign('PUZZLE', 'CURIOSITY', 2.3, -2.65);
sign('TRAIN', 'DISCIPLINE', 0.1, 4.05);
sign('BUILD', 'MAKE THINGS', -3.8, 3);

// Shader picture studies

const shaderStudies = [];

function addStudy(x, y, z, rotationY, accent) {

    const frame = new THREE.Group();

    world.add(frame);
    frame.position.set(x, y, z);
    frame.rotation.y = rotationY;

    add(
        new THREE.BoxGeometry(1.18, 0.92, 0.12),
        ink,
        0, 0, 0,
        frame
    );

    const art = new THREE.ShaderMaterial({

        uniforms: {
            uTime: { value: 0 },
            uReveal: { value: 0 },
            uAccent: { value: new THREE.Color(accent) }
        },

        vertexShader: `
            varying vec2 vUv;

            void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,

        fragmentShader: `
            varying vec2 vUv;

            uniform float uTime;
            uniform float uReveal;
            uniform vec3 uAccent;

            float hash(vec2 p) {
                return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
            }

            void main() {
                vec2 uv = vUv;

                float grain = hash(floor(uv * vec2(34.0, 26.0)));

                float sketch = step(
                    0.54,
                    fract(sin(floor(uv.y * 22.0) * 17.0 +
                    floor(uv.x * 28.0)) * 43758.0)
                );

                float shape = 1.0 - smoothstep(
                    0.28,
                    0.48,
                    length(
                        (uv - 0.5) * vec2(1.0, 0.82) +
                        vec2(sin(uv.y * 8.0 + uTime * 0.3) * 0.035, 0.0)
                    )
                );

                vec3 paper = vec3(0.86, 0.82, 0.73);
                vec3 colour = mix(vec3(0.16, 0.17, 0.15), uAccent, 0.9);

                vec3 col = mix(
                    paper,
                    colour,
                    shape * smoothstep(0.0, 1.0, uReveal)
                );

                col = mix(col, vec3(0.18), sketch * 0.18);
                col += (grain - 0.5) * 0.035;

                gl_FragColor = vec4(col, 1.0);
            }
        `
    });

    add(
        new THREE.PlaneGeometry(1.02, 0.76),
        art,
        0, 0, 0.067,
        frame
    );

    shaderStudies.push({
        material: art,
        position: new THREE.Vector3(x, y, z)
    });
}

addStudy(-4.65, 2.0, -2.65, 0.45, '#bd523b');
addStudy(4.55, 2.0, -2.4, -0.45, '#879da9');
addStudy(2.6, 2.0, 4.1, Math.PI - 0.25, '#7d9275');

// Clouds

for (let i = 0; i < 10; i++) {

    let cloud = add(
        new THREE.IcosahedronGeometry(0.24 + (i % 3) * 0.1),
        paper,
        Math.sin(i * 8) * 9,
        3.6 + (i % 3) * 0.55,
        Math.cos(i * 5) * 8
    );

    cloud.scale.set(1.4, 0.55, 0.7);
}

// Player character

const player = new THREE.Group();
world.add(player);
player.position.set(0, 0.58, 5.1);

const body = add(
    new THREE.CapsuleGeometry(0.25, 0.55, 4, 8),
    paper,
    0, 0.67, 0,
    player
);

add(
    new THREE.SphereGeometry(0.28, 12, 10),
    paper,
    0, 1.25, 0.06,
    player
);

const faceMat = new THREE.MeshBasicMaterial({
    color: '#292923'
});

for (const x of [-0.095, 0.095]) {
    add(
        new THREE.SphereGeometry(0.027, 6, 6),
        faceMat,
        x, 1.28, 0.3,
        player
    );
}

add(
    new THREE.SphereGeometry(0.04, 7, 6),
    red,
    0, 1.19, 0.32,
    player
);

const hat = add(
    new THREE.ConeGeometry(0.29, 0.3, 5),
    ink,
    0, 1.56, 0.02,
    player
);

hat.rotation.z = 0.08;

const limbs = [];

for (const x of [-0.13, 0.13]) {

    let leg = add(
        new THREE.CapsuleGeometry(0.075, 0.34, 3, 6),
        ink,
        x, 0.23, 0,
        player
    );

    limbs.push(leg);

    let arm = add(
        new THREE.CapsuleGeometry(0.055, 0.34, 3, 6),
        paper,
        x * 2, 0.72, 0.02,
        player
    );

    limbs.push(arm);
}

// Character outline

stroke([
    [-0.22, 0.8, 0],
    [-0.3, 1.1, 0.02],
    [-0.18, 1.45, 0.02],
    [0, 1.57, 0.02],
    [0.2, 1.43, 0.02],
    [0.27, 1.1, 0.02]
], thinInk, player);

// Exhibit information

const exhibitData = [

    {
        obj: chess,
        title: 'CHESS / STRATEGY',
        text: 'A little space for patience, planning and thinking several moves ahead.',
        pos: new THREE.Vector3(-2.7, 0.6, -1.3)
    },

    {
        obj: cube,
        title: 'PUZZLE / CURIOSITY',
        text: 'Complicated things become manageable when you break them into smaller pieces.',
        pos: new THREE.Vector3(2.3, 0.9, -1.4)
    },

    {
        obj: gym,
        title: 'TRAINING / DISCIPLINE',
        text: 'Consistency outside the editor matters too. Progress is built one repetition at a time.',
        pos: new THREE.Vector3(0.1, 0.6, 3)
    },

    {
        obj: desk,
        title: 'BUILD / EXPERIMENT',
        text: 'A tiny workstation for writing code, testing ideas and occasionally wondering why nothing compiles.',
        pos: new THREE.Vector3(-3.8, 0.6, 1.9)
    }

];

// Dialog

const dialog = document.querySelector('#infoDialog');

function showNote(title, text) {

    document.querySelector('#dialogKicker').textContent =
        'INTERACTIVE FIELD NOTE';

    document.querySelector('#dialogTitle').textContent = title;
    document.querySelector('#dialogText').textContent = text;

    dialog.showModal();
}

document.querySelector('.close-dialog').addEventListener('click', () => {
    dialog.close();
});

dialog.addEventListener('close', () => {
    activeNote = null;
});

// Keyboard controls

const keys = {};

addEventListener('keydown', e => {

    keys[e.key.toLowerCase()] = true;

    if ([
        'arrowup',
        'arrowdown',
        'arrowleft',
        'arrowright',
        ' '
    ].includes(e.key.toLowerCase())) {
        e.preventDefault();
    }

}, { passive: false });

addEventListener('keyup', e => {
    keys[e.key.toLowerCase()] = false;
});

// Touch controls

document.querySelector('[data-action="interact"]').addEventListener(
    'pointerdown',
    event => {

        event.preventDefault();

        keys.e = true;

        setTimeout(() => {
            keys.e = false;
        }, 120);

    }
);

document.querySelectorAll('[data-move]').forEach(button => {

    const key = button.dataset.move;

    const release = () => {
        keys[key] = false;
    };

    button.addEventListener('pointerdown', event => {

        event.preventDefault();

        keys[key] = true;

        button.setPointerCapture(event.pointerId);
    });

    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);

});

// Player interaction

let nearest = null;
let activeNote = null;

const lastPlayerPosition = player.position.clone();
const clock = new THREE.Clock();

// Resize

function resize() {

    let w = mount.clientWidth;
    let h = mount.clientHeight;

    if (!w || !h) return;

    camera.aspect = w / h;
    camera.updateProjectionMatrix();

    renderer.setSize(w, h, false);
}

addEventListener('resize', resize);
resize();

// Enter world button

document.querySelector('#enterWorld').addEventListener('click', () => {

    mount.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
    });

});

// Project cards

document.querySelectorAll('.project-card').forEach(card => {

    card.addEventListener('click', () => {

        let data = {

            hospital: [
                'SMART HOSPITAL MANAGEMENT',
                'A university group project built with C++ and OOP, with a Qt interface. Workflows include patient and staff records, appointments, admissions and emergency cases.'
            ],

            game: [
                'DIE AGAIN',
                'A 2D game experiment made with C++, Raylib and object-oriented programming.'
            ],

            portfolio: [
                'THIS PORTFOLIO',
                'A creative coding experiment using Three.js, procedural geometry and interactive 3D elements.'
            ]

        }[card.dataset.project];

        showNote(data[0], data[1]);
    });

});

// Double-click exhibits

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

renderer.domElement.addEventListener('dblclick', e => {

    let r = renderer.domElement.getBoundingClientRect();

    pointer.set(
        (e.clientX - r.left) / r.width * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1
    );

    raycaster.setFromCamera(pointer, camera);

    let hits = raycaster.intersectObjects(
        [chess, cube, gym, desk],
        true
    );

    if (hits.length) {

        let hit = hits[0].object;

        let item = exhibitData.find(d => {

            let o = hit;

            while (o) {

                if (o === d.obj) {
                    return true;
                }

                o = o.parent;
            }

            return false;
        });

        if (item) {
            showNote(item.title, item.text);
        }
    }
});

// Animation loop

function animate() {

    requestAnimationFrame(animate);

    let dt = Math.min(clock.getDelta(), 0.04);
    let t = clock.elapsedTime;

    // Cube animation

    cube.rotation.y += dt * 0.35;
    cube.rotation.x = 0.3 + Math.sin(t * 0.6) * 0.06;

    // Player movement

    let move = new THREE.Vector3(
        (keys.d || keys.arrowright ? 1 : 0) -
        (keys.a || keys.arrowleft ? 1 : 0),

        0,

        (keys.s || keys.arrowdown ? 1 : 0) -
        (keys.w || keys.arrowup ? 1 : 0)
    );

    if (move.lengthSq()) {

        move.normalize();

        let next = player.position.clone().addScaledVector(
            move,
            dt * 3.2
        );

        if (Math.hypot(next.x, next.z) < 5.55) {

            player.position.copy(next);

            player.rotation.y = Math.atan2(move.x, move.z);

            limbs[0].rotation.x = Math.sin(t * 12) * 0.45;
            limbs[1].rotation.x = -Math.sin(t * 12) * 0.45;
            limbs[2].rotation.x = -Math.sin(t * 12) * 0.25;
            limbs[3].rotation.x = Math.sin(t * 12) * 0.25;

            body.position.y = 0.67 + Math.abs(Math.sin(t * 12)) * 0.035;
        }

    } else {

        limbs.forEach(l => {
            l.rotation.x *= 0.8;
        });

        body.position.y = 0.67 + Math.sin(t * 2) * 0.012;
    }

    // Find nearest exhibit

    let nearestDistance = 99;
    nearest = null;

    for (const item of exhibitData) {

        let d = player.position.distanceTo(item.pos);

        if (d < nearestDistance) {

            nearestDistance = d;
            nearest = item;
        }
    }

    // Display interaction hint

    document.querySelector('#worldTip').textContent =
        nearestDistance < 2.2
            ? 'PRESS E TO OPEN: ' + nearest.title
            : 'WASD / ARROWS TO WALK · FIND AN EXHIBIT';

    // Open nearby exhibit

    if (keys.e && nearestDistance < 2.2 && activeNote !== nearest) {

        activeNote = nearest;

        showNote(nearest.title, nearest.text);

        keys.e = false;
    }

    if (nearestDistance >= 2.2) {
        activeNote = null;
    }

    // Camera follows player

    const playerDelta = player.position.clone().sub(lastPlayerPosition);

    camera.position.add(playerDelta);
    controls.target.add(playerDelta);

    lastPlayerPosition.copy(player.position);

    const followTarget = player.position.clone().add(
        new THREE.Vector3(0, 0.7, 0)
    );

    controls.target.lerp(followTarget, 0.12);

    // Shader effects

    shaderStudies.forEach(s => {

        const d = player.position.distanceTo(s.position);

        s.material.uniforms.uReveal.value = THREE.MathUtils.damp(
            s.material.uniforms.uReveal.value,
            d < 5 ? 1 : 0,
            1.2,
            dt
        );

        s.material.uniforms.uTime.value = t;
    });

    monitorShader.uniforms.uTime.value = t;

    monitorShader.uniforms.uReveal.value = THREE.MathUtils.damp(
        monitorShader.uniforms.uReveal.value,
        nearestDistance < 5 ? 1 : 0.45,
        1,
        dt
    );

    // World floating animation

    world.position.y = Math.sin(t * 0.7) * 0.025;

    controls.update();

    renderer.render(scene, camera);
}

animate();

// Initial loader

setTimeout(() => {
    document.querySelector('#loader').classList.add('done');
}, 1900);

// Replay intro

const introLoader = document.querySelector('#loader');

document.querySelector('#replayIntro').addEventListener('click', () => {

    introLoader.classList.remove('done', 'replay');

    void introLoader.offsetWidth;

    introLoader.querySelectorAll('.tear-paper, .tear-mark').forEach(el => {

        el.style.animation = 'none';

        void el.offsetWidth;

        el.style.animation = '';
    });

    introLoader.classList.add('replay');

    setTimeout(() => {
        introLoader.classList.add('done');
    }, 1750);

    setTimeout(() => {
        introLoader.classList.remove('replay');
    }, 2500);

});
