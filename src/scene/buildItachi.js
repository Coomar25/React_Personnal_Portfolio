import * as THREE from 'three';
import * as shaders from './shaders';
import photoUrl from '../assets/portrait-about.webp';
import depthUrl from '../assets/portrait-about-depth.webp';

// The About page: a 3D portrait rising out of the dark in front of a turning
// Mangekyo Sharingan, with red clouds and drops of water around it.
// One unit is half the height of the space the page keeps free for the scene.

const PHOTO_HEIGHT = 2.3;
const additive = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor };

// Three curved blades around a hub, with a round hole in the middle.
function pinwheel() {
    const at = (radius, angle) => [Math.cos(angle) * radius, Math.sin(angle) * radius];
    const shape = new THREE.Shape();
    const third = (Math.PI * 2) / 3;
    shape.moveTo(...at(0.3, 0));
    for (let k = 0; k < 3; k++) {
        const a = k * third;
        shape.bezierCurveTo(...at(0.62, a - 0.05), ...at(0.92, a + 0.3), ...at(0.93, a + 1.25));
        shape.bezierCurveTo(...at(0.68, a + 1.0), ...at(0.4, a + 1.3), ...at(0.3, a + third));
    }
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.13, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    return new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.018, bevelSegments: 3, curveSegments: 28 });
}

// A red cloud with a pale outline, drawn as overlapping puffs.
function cloudTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 320;
    const c = canvas.getContext('2d');
    const puffs = [[120, 205, 42], [190, 172, 56], [285, 128, 80], [385, 160, 62], [465, 190, 48], [535, 214, 32], [280, 205, 60], [390, 215, 48]];
    const fill = (grow, colour) => {
        c.fillStyle = colour;
        puffs.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r + grow, 0, Math.PI * 2); c.fill(); });
        c.beginPath();
        c.roundRect(40 - grow, 206 - grow, 560 + grow * 2, 40 + grow * 2, 20 + grow);
        c.fill();
    };
    fill(11, '#f3e4d6');
    fill(0, '#a80f1c');
    c.strokeStyle = '#f3e4d6';
    c.lineWidth = 9;
    c.lineCap = 'round';
    c.beginPath(); // one curl
    for (let t = 0; t <= 1; t += 0.02) c.lineTo(292 + Math.cos(2.6 + t * 8.2) * 50 * (1 - t * 0.8), 146 + Math.sin(2.6 + t * 8.2) * 50 * (1 - t * 0.8));
    c.stroke();
    c.beginPath();
    c.moveTo(392, 206);
    c.quadraticCurveTo(440, 176, 500, 204);
    c.stroke();
    return new THREE.CanvasTexture(canvas);
}

export default function buildItachi(own, onLoad) {
    const group = new THREE.Group();
    const time = { value: 0 };
    const opacity = { value: 0 };
    const mesh = (geometry, material, order, parent = group) => {
        const m = new THREE.Mesh(own(geometry), own(material));
        m.renderOrder = order;
        m.frustumCulled = false;
        parent.add(m);
        return m;
    };

    // Everything here is see-through or fixed in order, so it is painted back to front.
    const eye = new THREE.Group();
    eye.position.set(-0.34, 0.2, -1.1);
    group.add(eye);
    mesh(new THREE.CircleGeometry(2, 48), new THREE.ShaderMaterial({ ...shaders.halo, uniforms: { uOpacity: opacity }, ...additive }), 1, eye).position.z = -0.1;
    mesh(new THREE.CircleGeometry(1, 96), new THREE.ShaderMaterial({ ...shaders.iris }), 2, eye);
    const black = own(new THREE.MeshPhongMaterial({ color: '#060203', specular: '#b8362f', shininess: 38 }));
    const wheel = new THREE.Group();
    eye.add(wheel);
    mesh(new THREE.TorusGeometry(1, 0.055, 16, 120), black, 3, eye);
    mesh(pinwheel(), black, 3, wheel).position.z = 0.03;
    eye.scale.setScalar(0.98);

    const cloudMap = own(cloudTexture());
    const clouds = [[0.95, 0.9, -1.5, 0.8], [-0.8, -0.74, -0.7, 0.7], [0.92, -0.68, 0.1, 0.8]].map(([x, y, z, size], i) => {
        const cloud = mesh(new THREE.PlaneGeometry(size, size / 2), new THREE.MeshBasicMaterial({ map: cloudMap, transparent: true, depthWrite: false }), [0, 5, 8][i]);
        cloud.position.set(x, y, z);
        return cloud;
    });
    const cloudHomes = clouds.map((cloud) => cloud.position.clone());

    const photo = { value: null };
    const depth = { value: null };
    const portrait = mesh(new THREE.PlaneGeometry(PHOTO_HEIGHT / 1.5, PHOTO_HEIGHT, 128, 192), new THREE.ShaderMaterial({
        ...shaders.relief,
        uniforms: { uPhoto: photo, uDepth: depth, uRelief: { value: 0.62 }, uOpacity: opacity },
        transparent: true,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
    }), 6);
    portrait.position.set(0.2, 0, 0);
    portrait.visible = false;

    const sphere = new THREE.IcosahedronGeometry(1, 2);
    const drops = new THREE.InstancedBufferGeometry();
    drops.setAttribute('position', sphere.attributes.position);
    drops.setAttribute('normal', sphere.attributes.normal);
    const count = 70;
    const seeds = new Float32Array(count * 4).map((_, i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); });
    drops.setAttribute('iSeed', new THREE.InstancedBufferAttribute(seeds, 4));
    drops.instanceCount = count;
    mesh(drops, new THREE.ShaderMaterial({ ...shaders.drops, uniforms: { uTime: time, uOpacity: opacity }, ...additive }), 7);

    const light = new THREE.DirectionalLight('#ffd9cf', 2.6);
    light.position.set(-3, 4, 5);
    group.add(light, light.target);

    const loader = new THREE.TextureLoader();
    Promise.all([loader.loadAsync(photoUrl), loader.loadAsync(depthUrl)]).then(([a, b]) => {
        photo.value = own(a);
        depth.value = own(b);
        a.anisotropy = 4;
        portrait.visible = true;
        onLoad();
    }).catch(() => { });

    return {
        group,
        // `arrival` runs from 0 to 1 as the camera reaches the page.
        update(now, sway, arrival) {
            time.value = now;
            opacity.value = arrival;
            wheel.rotation.z = -now * 0.22 + (1 - arrival) * 9;
            eye.rotation.set(-sway.y * 0.22 + Math.sin(now * 0.4) * 0.06, sway.x * 0.35 + Math.sin(now * 0.3) * 0.14, 0);
            portrait.rotation.set(-sway.y * 0.16, sway.x * 0.34 + Math.sin(now * 0.45) * 0.09, 0);
            clouds.forEach((cloud, i) => {
                cloud.position.x = cloudHomes[i].x + Math.sin(now * 0.22 + i * 2.1) * 0.09 - sway.x * 0.1 * i;
                cloud.material.opacity = arrival;
            });
        },
    };
}
