import * as THREE from 'three';
import * as shaders from './shaders';
import { findPage, frontendSkills, backendSkills } from '../data/site';
import buildIsland from './buildIsland';
import portraitUrl from '../assets/portrait-suit.webp';

// Colours are written straight to the screen, so the CSS and the scene match.
THREE.ColorManagement.enabled = false;

const TONES = {
    red: { top: '#a30f17', horizon: '#dd3a26', rock: '#1c0709', lit: '#8f1c1c', fog: '#cf2f22', moon: '#f7e8d1', moonShade: '#d9a184', crow: '#1c0709' },
    day: { top: '#ecdfca', horizon: '#f8f0e2', rock: '#c0ad97', lit: '#fffaf0', fog: '#f3e9d8', moon: '#d3202a', moonShade: '#9c0f18', crow: '#1c0709' },
    night: { top: '#0f0709', horizon: '#4c0f13', rock: '#080304', lit: '#5a1a1c', fog: '#38090d', moon: '#d9262c', moonShade: '#6d0b11', crow: '#050203' },
};

// Where the camera stands on each page, and where the moon sits on screen
// (x and y run from -1 to 1, size is a share of the shorter screen edge).
const SHOTS = {
    '/': { pos: [0, 3, 14], look: [0, 5.2, -30], moon: [0.42, 0.32, 0.36], narrowLook: [0, 9.5, -30], narrowMoon: [0.2, -0.05, 0.28], crows: [18, 5.5, 0.3] },
    '/about': { pos: [-22, 6, 4], look: [-30, 10, -50], moon: [0.52, 0.34, 0.27], narrowMoon: [0.72, 0.62, 0.12], crows: [30, 8, 0.45] },
    '/experience': { pos: [8, 9, 0], look: [12, 14.5, -50], moon: [0.6, 0.62, 0.12], narrowMoon: [0.72, 0.66, 0.1], crows: [34, 9, 0.45] },
    '/services': { pos: [26, 5, -4], look: [16, 11, -60], moon: [0.5, 0.3, 0.32], narrowMoon: [0.36, 0.08, 0.28], crows: [30, 8, 0.5] },
    '/portfolio': { pos: [34, 7, 6], look: [44, 12, -50], moon: [0.74, 0.56, 0.13], narrowMoon: [0.72, 0.32, 0.12], crows: [30, 8, 0.45] },
    '/testimonials': { pos: [-36, 6, -2], look: [-30, 12, -60], moon: [0.5, 0.35, 0.4], narrowMoon: [0.72, 0.28, 0.14], crows: [30, 9, 0.5] },
    '/contact': { pos: [-2, 13, -12], look: [2, 16, -80], moon: [0.66, 0.5, 0.2], narrowMoon: [0.6, 0.56, 0.15], crows: [28, 8, 0.45] },
};

const FLAG_COLOURS = [['#2f62b5', '#fff'], ['#f4ede0', '#1c0709'], ['#cf2027', '#fff'], ['#2c7d4b', '#fff'], ['#f0bd2d', '#1c0709']];
const UP = new THREE.Vector3(0, 1, 0);
const TILT = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.38); // look down on the island

const makeRandom = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const damp = (rate, dt) => 1 - Math.exp(-rate * dt);

function buildTerrain() {
    const random = makeRandom(25);
    const N = 64;
    const grid = Array.from({ length: N * N }, random);
    const value = (x, z) => {
        const xi = Math.floor(x), zi = Math.floor(z);
        const u = smooth(0, 1, x - xi), v = smooth(0, 1, z - zi);
        const at = (i, j) => grid[(((j % N) + N) % N) * N + (((i % N) + N) % N)];
        const top = at(xi, zi) + (at(xi + 1, zi) - at(xi, zi)) * u;
        const low = at(xi, zi + 1) + (at(xi + 1, zi + 1) - at(xi, zi + 1)) * u;
        return top + (low - top) * v;
    };
    const height = (x, z) => {
        let sum = 0, amp = 0.55, f = 0.055;
        for (let i = 0; i < 5; i++) {
            const ridge = 1 - Math.abs(value(x * f + i * 13, z * f + i * 7) * 2 - 1);
            sum += ridge * ridge * amp;
            amp *= 0.48;
            f *= 2.1;
        }
        const far = smooth(-6, -62, z);
        return sum * (1.6 + far * 19) - 2.2 - far * 3;
    };
    const geometry = new THREE.PlaneGeometry(230, 125, 250, 135);
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(0, 0, -45);
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
    return geometry;
}

function buildCrows(count, seed) {
    const random = makeRandom(seed);
    const geometry = new THREE.InstancedBufferGeometry();
    // Flying towards +z: body, tail, then two swept triangles for each wing.
    geometry.setAttribute('position', new THREE.Float32BufferAttribute([
        0, 0, .75, -.13, 0, 0, .13, 0, 0,
        -.13, 0, 0, 0, 0, -.55, .13, 0, 0,
        0, 0, -.3, -.2, 0, -.85, .2, 0, -.85,
        0, 0, .3, .75, 0, .3, 0, 0, -.25,
        .75, 0, .3, 1.5, 0, -.3, .4, 0, -.2,
        0, 0, .3, 0, 0, -.25, -.75, 0, .3,
        -.75, 0, .3, -.4, 0, -.2, -1.5, 0, -.3,
    ], 3));
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) seeds.set([random(), random(), random(), 0.6 + random() * 0.7], i * 4);
    geometry.setAttribute('iSeed', new THREE.InstancedBufferAttribute(seeds, 4));
    geometry.instanceCount = count;
    return geometry;
}

function canvasTexture(width, height, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext('2d'));
    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 4;
    return texture;
}

function flagTexture(text, [ground, ink]) {
    return canvasTexture(256, 288, (c) => {
        c.fillStyle = ground;
        c.fillRect(0, 0, 256, 270);
        for (let x = 0; x < 256; x += 8) c.fillRect(x, 268, 4 + (x % 3), 10 + (x % 5) * 2);
        c.strokeStyle = ink;
        c.globalAlpha = 0.45;
        c.lineWidth = 3;
        c.strokeRect(14, 22, 228, 234);
        c.globalAlpha = 1;
        c.fillStyle = ink;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const lines = text.split(' ');
        let size = 76;
        do { c.font = `700 ${--size}px Eczar, serif`; } while (Math.max(...lines.map((l) => c.measureText(l).width)) > 206);
        size = Math.min(size, 190 / lines.length);
        lines.forEach((line, i) => c.fillText(line, 128, 144 + (i - (lines.length - 1) / 2) * size * 0.95));
    });
}

export default function createScene(canvas, { still, onReady }) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    const base = new THREE.PerspectiveCamera(42, 1, 0.1, 200); // the camera without pointer sway
    const time = { value: 0 };
    const disposables = [];
    const own = (thing) => { disposables.push(thing); return thing; };
    const colour = (key) => ({ value: new THREE.Color(TONES.red[key]) });
    const colours = Object.fromEntries(Object.keys(TONES.red).map((key) => [key, colour(key)]));

    const add = (geometry, shader, uniforms, options = {}) => {
        const mesh = new THREE.Mesh(own(geometry), own(new THREE.ShaderMaterial({ ...shader, uniforms, ...options })));
        mesh.frustumCulled = false;
        scene.add(mesh);
        return mesh;
    };

    const sky = add(new THREE.PlaneGeometry(2, 2), shaders.sky, { uTop: colours.top, uHorizon: colours.horizon, uTime: time, uAspect: { value: 1 } }, { depthWrite: false, depthTest: false });
    sky.renderOrder = -3;
    const moon = add(new THREE.SphereGeometry(1, 64, 48), shaders.moon, { uColor: colours.moon, uShade: colours.moonShade }, { depthWrite: false });
    moon.renderOrder = -1;
    add(buildTerrain(), shaders.terrain, { uRock: colours.rock, uLit: colours.lit, uFog: colours.fog });
    const flock = add(buildCrows(64, 7), shaders.flock, { uTime: time, uColor: colours.crow, uCenter: { value: new THREE.Vector3() }, uRadius: { value: 5 }, uSize: { value: 0.2 } }, { side: THREE.DoubleSide });
    const burst = add(buildCrows(90, 11), shaders.burst, { uTime: time, uColor: colours.crow, uBurst: { value: 1 }, uSpan: { value: new THREE.Vector2() } }, { side: THREE.DoubleSide, depthTest: false });
    burst.renderOrder = 9;
    burst.visible = false;

    // The portrait only exists on the home page.
    const home = new THREE.Group();
    scene.add(home);
    const portrait = new THREE.Mesh(own(new THREE.PlaneGeometry(1, 1)), own(new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.02 })));
    portrait.visible = false;
    home.add(portrait);

    renderer.shadowMap.enabled = true;
    const island = buildIsland(own);
    scene.add(island.group);
    // Where the About page leaves room for the island, in screen units.
    const stage = { x: 0, y: 0, size: 0 };
    const placeIsland = () => {
        const element = path === '/about' && document.querySelector('[data-stage="island"]');
        if (element) {
            const box = element.getBoundingClientRect();
            stage.x = ((box.left + box.width / 2) / width) * 2 - 1;
            stage.y = 1 - ((box.top + box.height / 2) / height) * 2;
            stage.size = (Math.min(box.width, box.height) / height) * 2;
            stage.y += stage.size * 0.06; // the rock hangs lower than the roof rises
        }
        const p = pose('/about');
        const depth = 14;
        locate(island.group.position, p, stage.x, stage.y, depth);
        island.group.quaternion.copy(p.quat).multiply(TILT);
        island.setScale(Math.max(0.01, (stage.size * halfHeight(depth)) / 6));
        island.update(time.value, sway);
    };

    const flags = new THREE.Group();
    scene.add(flags);
    const flagMeshes = [];
    const wind = { value: 1 };
    const flagGeometry = own(new THREE.PlaneGeometry(1, 1.125, 14, 14));
    const ropeMaterial = own(new THREE.LineBasicMaterial({ color: '#e9d9c0' }));

    let path = '/';
    let shot = null;
    let disposed = false;
    let width = 1, height = 1;
    const pointer = new THREE.Vector2();
    const sway = new THREE.Vector2();
    const from = { pos: new THREE.Vector3(), quat: new THREE.Quaternion(), moon: new THREE.Vector3(), crows: new THREE.Vector3() };
    const now = { pos: new THREE.Vector3(), quat: new THREE.Quaternion(), moon: new THREE.Vector3(), crows: new THREE.Vector3() };
    const fromColours = {};
    let progress = 1;

    const isNarrow = () => width / height < 0.85;
    const pose = (key) => {
        const s = SHOTS[key];
        const pos = new THREE.Vector3(...s.pos);
        const quat = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(pos, new THREE.Vector3(...((isNarrow() && s.narrowLook) || s.look)), UP));
        return { pos, quat, moon: new THREE.Vector3(...((isNarrow() && s.narrowMoon) || s.moon)), crows: new THREE.Vector3(...s.crows) };
    };
    // A point given in screen units at a distance from a camera pose, in the world.
    const halfHeight = (depth) => Math.tan(THREE.MathUtils.degToRad(base.fov / 2)) * depth;
    const locate = (target, { pos, quat }, x, y, depth) => {
        const h = halfHeight(depth);
        return target.set(x * h * base.aspect, y * h, -depth).applyQuaternion(quat).add(pos);
    };

    const placeHome = () => {
        const p = pose('/');
        const depth = 10, h = halfHeight(depth);
        const image = portrait.material.map && portrait.material.map.image;
        if (image) {
            const tall = isNarrow() ? 1.12 : 1.78;
            const scale = tall * h;
            portrait.scale.set(scale * (image.width / image.height), scale, 1);
            locate(portrait.position, p, isNarrow() ? 0.2 : 0.44, -1.1 + tall / 2, depth);
            portrait.quaternion.copy(p.quat);
        }
    };

    const rows = () => {
        const all = [frontendSkills, backendSkills];
        return isNarrow() ? all.flatMap((r) => [r.slice(0, 4), r.slice(4)]) : all;
    };
    const placeFlags = () => {
        flags.children.filter((c) => c.isLine).forEach((line) => { line.geometry.dispose(); flags.remove(line); });
        if (!flagMeshes.length) return;
        const p = pose('/experience');
        flags.position.copy(p.pos);
        flags.quaternion.copy(p.quat);
        const depth = 12, h = halfHeight(depth), w = h * base.aspect;
        const lines = rows();
        const top = isNarrow() ? 0.4 : 0.3, step = isNarrow() ? 0.36 : 0.62;
        let index = 0;
        lines.forEach((row, r) => {
            const slope = (r % 2 ? 1 : -1) * 0.05;
            const sag = isNarrow() ? 0.05 : 0.13;
            const rope = (x) => [x * w, (top - r * step + slope * x - sag * (1 - x * x)) * h, -depth];
            const points = Array.from({ length: 41 }, (_, i) => new THREE.Vector3(...rope(-1.15 + (i / 40) * 2.3)));
            flags.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), ropeMaterial));
            const size = Math.min((1.84 * w) / row.length * 0.9, h * (isNarrow() ? 0.29 : 0.43));
            row.forEach((_, i) => {
                const x = (i - (row.length - 1) / 2) * (size * 1.1 / w);
                const mesh = flagMeshes[index++];
                const [px, py, pz] = rope(x);
                mesh.position.set(px, py - size * 0.5, pz);
                mesh.rotation.z = (slope + 2 * sag * x) / base.aspect;
                mesh.scale.setScalar(size);
            });
        });
    };

    const draw = () => {
        const e = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
        const to = shot;
        now.pos.lerpVectors(from.pos, to.pos, e);
        now.quat.slerpQuaternions(from.quat, to.quat, e);
        now.moon.lerpVectors(from.moon, to.moon, e);
        now.crows.lerpVectors(from.crows, to.crows, e);
        Object.entries(TONES[findPage(path).tone]).forEach(([key, value]) => {
            colours[key].value.set(value).lerp(fromColours[key], 1 - e);
        });

        const range = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const scrolled = window.scrollY / Math.max(range, height);
        base.position.copy(now.pos);
        base.quaternion.copy(now.quat);
        camera.position.copy(now.pos);
        camera.quaternion.copy(now.quat);
        camera.translateX(sway.x * 0.55);
        camera.translateY(sway.y * 0.3 + scrolled * 1.6);
        camera.rotateY(sway.x * 0.03);

        const short = Math.min(1, base.aspect);
        locate(moon.position, now, now.moon.x, now.moon.y, 130);
        moon.scale.setScalar(halfHeight(130) * 2 * now.moon.z * short);
        moon.rotation.y = time.value * 0.02;
        locate(flock.material.uniforms.uCenter.value, now, now.moon.x, now.moon.y, now.crows.x);
        flock.material.uniforms.uRadius.value = now.crows.y * (isNarrow() ? 0.32 : 1);
        flock.material.uniforms.uSize.value = now.crows.z * (isNarrow() ? 0.55 : 1);

        const moving = progress < 1;
        island.group.visible = path === '/about' || (moving && from.path === '/about');
        if (island.group.visible) placeIsland();
        home.visible = path === '/' || (moving && from.path === '/');
        flags.visible = path === '/experience' || (moving && from.path === '/experience');
        // Flags belong to the page, so they scroll away with it.
        const lift = path === '/experience' ? (window.scrollY / height) * 2 * halfHeight(12) : 0;
        flags.position.copy(pose('/experience').pos).add(new THREE.Vector3(0, lift, 0).applyQuaternion(flags.quaternion));
        renderer.render(scene, camera);
    };

    let frame = 0;
    let last = 0;
    const tick = (stamp) => {
        frame = requestAnimationFrame(tick);
        const dt = Math.min(0.05, (stamp - last) / 1000 || 0);
        last = stamp;
        time.value += dt;
        progress = Math.min(1, progress + dt / 1.7);
        const sweep = burst.material.uniforms.uBurst;
        sweep.value = Math.min(1, sweep.value + dt / 1.5);
        burst.visible = sweep.value < 1;
        const before = sway.x;
        sway.lerp(pointer, damp(3, dt));
        wind.value += (1 + Math.min(1.6, Math.abs(sway.x - before) * 90) - wind.value) * damp(2, dt);
        draw();
    };
    const redraw = () => { if (still && shot && !disposed) draw(); };

    const resize = () => {
        width = canvas.clientWidth || window.innerWidth;
        height = canvas.clientHeight || window.innerHeight;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, width < 700 ? 1.75 : 1.5));
        renderer.setSize(width, height, false);
        [camera, base].forEach((c) => { c.aspect = width / height; c.updateProjectionMatrix(); });
        sky.material.uniforms.uAspect.value = camera.aspect;
        const span = halfHeight(1);
        burst.material.uniforms.uSpan.value.set(span * camera.aspect, span);
        placeHome();
        placeFlags();
        if (shot) shot = pose(path);
        redraw();
    };
    const move = (e) => { if (e.pointerType === 'mouse') pointer.set((e.clientX / width) * 2 - 1, 1 - (e.clientY / height) * 2); };
    const visibility = () => {
        cancelAnimationFrame(frame);
        if (!document.hidden && !still) frame = requestAnimationFrame((s) => { last = s; tick(s); });
    };

    const setPage = (next) => {
        const key = findPage(next).path;
        if (shot && key === path) return;
        const first = !shot;
        if (!first) {
            Object.keys(now).forEach((k) => from[k].copy(now[k]));
            Object.keys(colours).forEach((k) => { fromColours[k] = colours[k].value.clone(); });
            from.path = path;
        }
        path = key;
        shot = pose(key);
        if (first) {
            Object.keys(shot).forEach((k) => from[k].copy(shot[k]));
            Object.entries(TONES[findPage(key).tone]).forEach(([k, v]) => { fromColours[k] = new THREE.Color(v); });
        } else if (!still) {
            progress = 0;
            burst.material.uniforms.uBurst.value = 0;
        }
        redraw();
    };

    resize();
    time.value = 20;
    renderer.compile(scene, camera); // so the first page change doesn't stutter
    new THREE.TextureLoader().load(portraitUrl, (texture) => {
        if (disposed) { texture.dispose(); return; }
        texture.anisotropy = 4;
        portrait.material.map = own(texture);
        portrait.material.needsUpdate = true;
        portrait.visible = true;
        placeHome();
        redraw();
        onReady();
    }, undefined, onReady);

    document.fonts.load('700 40px Eczar', 'HTML')
        .catch(() => { })
        .then(() => {
            if (disposed) return;
            [...frontendSkills, ...backendSkills].forEach((skill, i) => {
                const map = own(flagTexture(skill, FLAG_COLOURS[i % 5]));
                const mesh = new THREE.Mesh(flagGeometry, own(new THREE.ShaderMaterial({
                    ...shaders.flag,
                    uniforms: { uMap: { value: map }, uTime: time, uWind: wind, uSeed: { value: i * 1.7 } },
                    side: THREE.DoubleSide,
                })));
                flagMeshes.push(mesh);
                flags.add(mesh);
            });
            placeFlags();
            redraw();
        });

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', move, { passive: true });
    if (still) window.addEventListener('scroll', redraw, { passive: true });
    else { document.addEventListener('visibilitychange', visibility); }

    return {
        setPage(next) { const first = !shot; setPage(next); if (first && !still) visibility(); },
        dispose() {
            disposed = true;
            cancelAnimationFrame(frame);
            window.removeEventListener('resize', resize);
            window.removeEventListener('pointermove', move);
            window.removeEventListener('scroll', redraw);
            document.removeEventListener('visibilitychange', visibility);
            flags.children.filter((c) => c.isLine).forEach((line) => line.geometry.dispose());
            island.dispose();
            disposables.forEach((d) => d.dispose());
            renderer.dispose();
        },
    };
}
