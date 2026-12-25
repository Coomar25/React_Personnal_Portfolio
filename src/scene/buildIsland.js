import * as THREE from 'three';

// The floating island on the About page: a small world with a developer's desk,
// a pagoda and prayer flags. It is built from simple faceted shapes, no model files.
const FLAG_COLOURS = ['#2f62b5', '#fffaf1', '#cf2027', '#2c7d4b', '#f0bd2d'];

function codeTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 320;
    const c = canvas.getContext('2d');
    c.fillStyle = '#1c0709';
    c.fillRect(0, 0, 512, 320);
    const inks = ['#ff6a55', '#f7e8d1', '#f0bd2d', '#8fc79a'];
    // [indent, then the length of each coloured word]
    const lines = [[0, 60, 110, 30], [1, 80, 60], [1, 50, 140, 40], [2, 120, 70], [2, 60, 40, 130], [1, 40], [1, 90, 100], [0, 40]];
    lines.forEach(([indent, ...words], row) => {
        let x = 34 + indent * 40;
        words.forEach((width, i) => {
            c.fillStyle = inks[(row + i) % inks.length];
            c.fillRect(x, 30 + row * 34, width, 14);
            x += width + 16;
        });
    });
    return new THREE.CanvasTexture(canvas);
}

export default function buildIsland(own) {
    const group = new THREE.Group(); // placed and tilted towards the viewer
    const world = new THREE.Group(); // turns
    group.add(world);

    const materials = {};
    const paint = (colour) => {
        if (!materials[colour]) materials[colour] = own(new THREE.MeshLambertMaterial({ color: colour, flatShading: true, side: THREE.DoubleSide }));
        return materials[colour];
    };
    const add = (geometry, colour, [x, y, z], parent = world) => {
        const mesh = new THREE.Mesh(own(geometry), typeof colour === 'string' ? paint(colour) : own(colour));
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        parent.add(mesh);
        return mesh;
    };
    const box = (w, h, d, colour, at, parent) => add(new THREE.BoxGeometry(w, h, d), colour, at, parent);
    // Push corners about by an amount that depends only on where they are, so faces stay joined.
    const roughen = (geometry, amount, keepTop) => {
        const p = geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
            if (keepTop !== undefined && y > keepTop) continue;
            const n = (k) => Math.sin(x * 5.1 * k + y * 3.7 + z * 4.3 * k + k * 9);
            p.setXYZ(i, x + n(1) * amount, y + n(1.7) * amount, z + n(2.3) * amount);
        }
        return geometry;
    };

    // Ground
    const rock = new THREE.ConeGeometry(2.3, 2.9, 11, 5);
    rock.rotateX(Math.PI);
    add(roughen(rock, 0.2, 1.4), '#6b2f2a', [0, -1.7, 0]);
    add(new THREE.CylinderGeometry(2.42, 2.28, 0.3, 11), '#6f8a4c', [0, -0.15, 0]);
    [[0.15, 1.95], [-0.2, 1.45], [-0.45, 0.95], [-0.75, 0.5]].forEach(([x, z]) => add(new THREE.CylinderGeometry(0.2, 0.22, 0.06, 6), '#d9c6a5', [x, 0.03, z]));

    // Pagoda
    const pagoda = new THREE.Group();
    pagoda.position.set(-0.85, 0, -0.75);
    world.add(pagoda);
    const roof = (radius, height, y) => {
        const geometry = new THREE.CylinderGeometry(radius * 0.32, radius, height, 4);
        geometry.rotateY(Math.PI / 4);
        add(geometry, '#7a1a18', [0, y, 0], pagoda);
        const edge = new THREE.CylinderGeometry(radius, radius, 0.05, 4);
        edge.rotateY(Math.PI / 4);
        add(edge, '#f0bd2d', [0, y - height / 2, 0], pagoda);
    };
    box(1.5, 0.16, 1.5, '#d9c6a5', [0, 0.08, 0], pagoda);
    box(1, 0.75, 1, '#b5543a', [0, 0.52, 0], pagoda);
    box(0.3, 0.5, 0.05, '#2a0d0c', [0, 0.41, 0.51], pagoda);
    [-0.33, 0.33].forEach((x) => box(0.16, 0.2, 0.05, '#f0bd2d', [x, 0.6, 0.51], pagoda));
    roof(1.12, 0.42, 1.08);
    box(0.62, 0.42, 0.62, '#b5543a', [0, 1.45, 0], pagoda);
    box(0.2, 0.2, 0.05, '#f0bd2d', [0, 1.45, 0.32], pagoda);
    roof(0.78, 0.36, 1.8);
    box(0.32, 0.26, 0.32, '#b5543a', [0, 2.08, 0], pagoda);
    roof(0.48, 0.34, 2.34);
    add(new THREE.ConeGeometry(0.07, 0.4, 6), '#f0bd2d', [0, 2.68, 0], pagoda);

    // Tree
    const trunk = add(new THREE.CylinderGeometry(0.07, 0.13, 1.5, 6), '#4a221d', [1.35, 0.7, -0.75]);
    trunk.rotation.z = -0.08;
    [[1.4, 1.75, -0.75, 0.62], [0.98, 1.5, -0.6, 0.4], [1.8, 1.45, -0.62, 0.44], [1.4, 1.42, -0.3, 0.38]].forEach(([x, y, z, r], i) => {
        const leaves = add(roughen(new THREE.IcosahedronGeometry(r, 1), 0.05), i % 2 ? '#e2901f' : '#f0b02d', [x, y, z]);
        leaves.rotation.y = i;
    });

    // Desk with a laptop, a mug, books and a stool
    const desk = new THREE.Group();
    desk.position.set(0.72, 0, 0.75);
    desk.rotation.y = -0.12;
    world.add(desk);
    box(1.6, 0.08, 0.8, '#c98a4b', [0, 0.72, 0], desk);
    [[-0.72, -0.32], [0.72, -0.32], [-0.72, 0.32], [0.72, 0.32]].forEach(([x, z]) => box(0.07, 0.7, 0.07, '#4a221d', [x, 0.35, z], desk));
    box(0.8, 0.04, 0.5, '#d8d2c8', [-0.05, 0.78, 0.05], desk);
    box(0.66, 0.01, 0.24, '#3a3234', [-0.05, 0.805, 0.02], desk);
    const lid = new THREE.Group();
    lid.position.set(-0.05, 0.79, -0.2);
    lid.rotation.x = -0.28;
    desk.add(lid);
    box(0.8, 0.54, 0.035, '#d8d2c8', [0, 0.27, 0], lid);
    const screen = add(new THREE.PlaneGeometry(0.73, 0.46), new THREE.MeshBasicMaterial({ map: own(codeTexture()) }), [0, 0.275, 0.021], lid);
    screen.castShadow = false;
    add(new THREE.CylinderGeometry(0.075, 0.065, 0.16, 10), '#cf2027', [0.55, 0.84, 0.14], desk);
    ['#2f62b5', '#f0bd2d', '#2c7d4b'].forEach((colour, i) => { box(0.34, 0.06, 0.25, colour, [-0.62 + i * 0.015, 0.79 + i * 0.06, -0.12], desk).rotation.y = i * 0.2; });
    add(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 10), '#cf2027', [-0.45, 0.42, 0.72], desk);
    add(new THREE.CylinderGeometry(0.05, 0.15, 0.4, 8), '#4a221d', [-0.45, 0.2, 0.72], desk);

    // Prayer flags from the pagoda to the tree
    const start = new THREE.Vector3(-0.85, 2.5, -0.75), end = new THREE.Vector3(1.45, 2.25, -0.75);
    const along = (t) => start.clone().lerp(end, t).add(new THREE.Vector3(0, -1.5 * t * (1 - t), 0));
    const rope = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 25 }, (_, i) => along(i / 24)));
    world.add(new THREE.Line(own(rope), own(new THREE.LineBasicMaterial({ color: '#4a221d' }))));
    const flagShape = new THREE.PlaneGeometry(0.17, 0.2);
    flagShape.translate(0, -0.1, 0);
    const flags = Array.from({ length: 10 }, (_, i) => {
        const { x, y, z } = along(0.1 + i * 0.085);
        return add(flagShape, FLAG_COLOURS[i % 5], [x, y, z]);
    });

    // Loose stones drifting around the island
    const stones = [[-2.7, -0.7, 0.5, 0.22], [2.75, -1, 0.3, 0.28], [1.9, -2.3, 0.6, 0.2], [-1.8, -2.4, -0.2, 0.26], [2.9, 0.7, -0.8, 0.14]].map(([x, y, z, r]) =>
        add(roughen(new THREE.IcosahedronGeometry(r, 0), r * 0.25), '#6b2f2a', [x, y, z]));
    const heights = stones.map((stone) => stone.position.y);

    group.add(new THREE.HemisphereLight('#fff3e0', '#a8604e', 1.9));
    const sun = new THREE.DirectionalLight('#ffe9cc', 2.5);
    sun.position.set(-4, 7, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.bias = -0.002;
    group.add(sun, sun.target);

    return {
        group,
        setScale(scale) {
            if (group.scale.x === scale) return;
            group.scale.setScalar(scale);
            const reach = 3.4 * scale;
            Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.1, far: 20 * scale });
            sun.shadow.camera.updateProjectionMatrix();
            sun.shadow.normalBias = 0.02 * scale;
        },
        update(time, sway) {
            world.rotation.y = -0.1 + Math.sin(time * 0.35) * 0.4 + sway.x * 0.6;
            world.position.y = Math.sin(time * 0.9) * 0.07;
            flags.forEach((flag, i) => { flag.rotation.x = Math.sin(time * 2.4 + i * 0.8) * 0.35; });
            stones.forEach((stone, i) => {
                stone.position.y = heights[i] + Math.sin(time * 0.8 + i * 2) * 0.12;
                stone.rotation.y = time * 0.2 + i;
            });
        },
        dispose() { sun.shadow.dispose(); },
    };
}
