import { createStarRoof } from './starRoof.js';
import * as THREE from 'three';
import { createBaseRoom } from './baseRoom.js';

export function createQuizRoom(group) {

  const room = createBaseRoom(group, {
    title: '知識挑戰館',
    floorColor: '#b28d65',
    wallColor: '#f4e5c9',
    accentColor: '#a397cf'
  });
  const starRoof = createStarRoof(group);

  const npcs = [];
  const floatingBooks = [];

  function mesh(geometry, color, x, y, z, parent = group) {

    const object = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.85
      })
    );

    object.position.set(x, y, z);
    parent.add(object);

    return object;

  }

  function box(w, h, d, color, x, y, z, parent = group) {

    return mesh(
      new THREE.BoxGeometry(w, h, d),
      color, x, y, z, parent
    );

  }

  function oval(color, x, y, z, sx, sy, sz, parent = group) {

    const object = mesh(
      new THREE.SphereGeometry(1, 24, 16),
      color, x, y, z, parent
    );

    object.scale.set(sx, sy, sz);

    return object;

  }

  // =========================
  // 地毯
  // =========================

  room.carpet(0, -8, 36, 15);
  room.carpet(0, 12, 12, 12);

  // =========================
  // 木製天花板橫梁
  // =========================

  for (let x = -24; x <= 24; x += 12) {

    box(
      0.55, 0.45, 53,
      '#856348',
      x, 7.65, 0
    );

  }

  // =========================
  // 魔法圖書館書櫃
  // =========================

  const bookColors = [
    '#a397cf',
    '#849b83',
    '#bc8585',
    '#7e9cb6',
    '#d6b477',
    '#eee1c6'
  ];

  function createBookshelf(x, z, rotation = 0) {

    const shelf = new THREE.Group();

    shelf.position.set(x, 0, z);
    shelf.rotation.y = rotation;

    group.add(shelf);

    box(6, 5.6, 0.3, '#8b684b',
      0, 2.8, -0.65, shelf);

    box(0.25, 5.6, 1.5, '#76563d',
      -3, 2.8, 0, shelf);

    box(0.25, 5.6, 1.5, '#76563d',
      3, 2.8, 0, shelf);

    for (let row = 0; row < 5; row++) {

      const y = 0.2 + row * 1.3;

      box(6.2, 0.18, 1.6, '#a47c55',
        0, y, 0, shelf);

      if (row === 4) continue;

      for (let i = 0; i < 11; i++) {

        const h = 0.65 + Math.random() * 0.4;

        const color = bookColors[
          Math.floor(Math.random() * bookColors.length)
        ];

        const bookX = -2.65 + i * 0.51;

        box(
          0.39, h, 0.9,
          color,
          bookX, y + h / 2 + 0.09, 0.05,
          shelf
        );

        box(
          0.34, 0.055, 0.015,
          '#e9d4a3',
          bookX, y + h * 0.75, 0.51,
          shelf
        );

      }

    }

    box(6.5, 0.3, 1.8, '#76563d',
      0, 5.65, 0, shelf);

  }

  createBookshelf(-24.8, -16, Math.PI / 2);
  createBookshelf(-24.8, -6, Math.PI / 2);
  createBookshelf(-24.8, 5, Math.PI / 2);

  createBookshelf(24.8, -16, -Math.PI / 2);
  createBookshelf(24.8, -6, -Math.PI / 2);
  createBookshelf(24.8, 5, -Math.PI / 2);

  createBookshelf(-19, -25);
  createBookshelf(19, -25);

  // =========================
  // 魔法燈
  // =========================

  function createLantern(x, z) {

    box(0.08, 1.5, 0.08,
      '#795c43', x, 6.8, z);

    box(0.85, 0.12, 0.85,
      '#795c43', x, 5.95, z);

    box(0.85, 0.12, 0.85,
      '#795c43', x, 5.1, z);

    const lamp = new THREE.Mesh(

      new THREE.BoxGeometry(0.65, 0.75, 0.65),

      new THREE.MeshStandardMaterial({
        color: '#fff0c8',
        emissive: '#ffdf9e',
        emissiveIntensity: 0.6
      })

    );

    lamp.position.set(x, 5.52, z);
    group.add(lamp);

    const light = new THREE.PointLight(
      '#ffe3b2', 12, 20
    );

    light.position.set(x, 5.3, z);
    group.add(light);

  }

  createLantern(-15, -12);
  createLantern(15, -12);
  createLantern(-15, 12);
  createLantern(15, 12);

  // =========================
  // 漂浮魔法書
  // =========================

  function createMagicBook(x, y, z, color) {

    const book = new THREE.Group();

    group.add(book);

    box(1.25, 0.18, 1.6, color,
      -0.6, 0, 0, book);

    box(1.25, 0.18, 1.6, color,
      0.6, 0, 0, book);

    box(1.1, 0.12, 1.4, '#fff2d9',
      -0.57, 0.13, 0, book);

    box(1.1, 0.12, 1.4, '#fff2d9',
      0.57, 0.13, 0, book);

    for (let i = 0; i < 5; i++) {

      for (const side of [-1, 1]) {

        box(
          0.75, 0.008, 0.025,
          '#c5ad91',
          side * 0.58,
          0.195,
          -0.45 + i * 0.2,
          book
        );

      }

    }

    book.position.set(x, y, z);

    floatingBooks.push({
      object: book,
      baseY: y,
      phase: Math.random() * 6
    });

  }

  createMagicBook(-19, 3.5, -9, '#a397cf');
  createMagicBook(19, 3.5, -9, '#849b83');
  createMagicBook(-8, 4.8, -19, '#bc8585');
  createMagicBook(8, 4.8, -19, '#7e9cb6');

  // =========================
  // 魔法考官
  // =========================

  function createExaminer(
    name, x, z, color, target, symbol
  ) {

    const npc = new THREE.Group();

    npc.position.set(x, 0, z);
    group.add(npc);

    // 圓形考官平台

    mesh(
      new THREE.CylinderGeometry(2.3, 2.5, 0.3, 40),
      '#9c7956',
      x, 0.15, z
    );

    mesh(
      new THREE.CylinderGeometry(2.1, 2.1, 0.08, 40),
      color,
      x, 0.34, z
    );

    // 身體

    mesh(
      new THREE.CylinderGeometry(
        0.48, 0.9, 1.3, 32
      ),
      color,
      0, 1.12, 0, npc
    );

    // 衣服下擺

    mesh(
      new THREE.CylinderGeometry(
        0.86, 0.92, 0.15, 32
      ),
      '#fff0d8',
      0, 0.55, 0, npc
    );

    // 頭

    oval('#f5d9c3',
      0, 2.25, 0,
      0.73, 0.68, 0.65,
      npc);

    // 豆豆眼

    for (const side of [-1, 1]) {

      oval('#302820',
        side * 0.19, 2.23, 0.62,
        0.065, 0.09, 0.045,
        npc);

      oval('#e7a1a5',
        side * 0.4, 2.06, 0.5,
        0.1, 0.045, 0.035,
        npc);

    }

    // 魔法帽

    oval(color,
      0, 2.85, 0,
      1.03, 0.12, 0.9,
      npc);

    const hat = mesh(

      new THREE.ConeGeometry(0.65, 1.15, 32),

      color,
      0.08, 3.4, 0,
      npc

    );

    hat.rotation.z = -0.16;

    mesh(
      new THREE.CylinderGeometry(
        0.57, 0.64, 0.16, 32
      ),
      '#e6c584',
      0, 3.03, 0,
      npc
    );

    // 手臂

    const arms = [];

    for (const side of [-1, 1]) {

      const arm = new THREE.Group();

      arm.position.set(
        side * 0.65, 1.6, 0
      );

      npc.add(arm);

      oval(color,
        0, -0.28, 0,
        0.24, 0.43, 0.24,
        arm);

      oval('#f5d9c3',
        0, -0.62, 0,
        0.17, 0.17, 0.17,
        arm);

      arm.rotation.z = side * 0.3;

      arms.push(arm);

    }

    // 考官胸前徽章

    const canvas = document.createElement('canvas');

    canvas.width = 128;
    canvas.height = 128;

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#fff0d8';
    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '72px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(symbol, 64, 66);

    const badgeTexture = new THREE.CanvasTexture(canvas);

    const badge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.48, 0.48),
      new THREE.MeshBasicMaterial({
        map: badgeTexture,
        transparent: true
      })
    );

    badge.position.set(0, 1.45, 0.61);
    npc.add(badge);

    room.sign(name, x, 4.65, z);

    room.interactables.push({

      name,

      position: new THREE.Vector3(x, 0, z),

      action: {
        type: 'quiz',
        target
      }

    });

    npcs.push({
      object: npc,
      arms,
      phase: Math.random() * 6
    });

  }

  createExaminer(
    '音樂考官',
    -14, -10,
    '#8fa8ca',
    'music',
    '♪'
  );

  createExaminer(
    '藝術考官',
    0, -10,
    '#c894a5',
    'art',
    '✿'
  );

  createExaminer(
    '色彩考官',
    14, -10,
    '#c6ad76',
    'color',
    '★'
  );

  // =========================
  // 提示小精靈
  // =========================

  const fairy = new THREE.Group();

  fairy.position.set(-14, 1.8, 10);
  group.add(fairy);

  oval('#cbbce8',
    0, 0, 0,
    0.5, 0.6, 0.45,
    fairy);

  oval('#fff0d8',
    0, 0.62, 0,
    0.45, 0.43, 0.4,
    fairy);

  const wings = [];

  for (const side of [-1, 1]) {

    oval('#302820',
      side * 0.13, 0.64, 0.36,
      0.045, 0.065, 0.025,
      fairy);

    const wing = oval('#eee2ff',
      side * 0.65, 0.1, -0.1,
      0.48, 0.72, 0.08,
      fairy);

    wing.rotation.z = -side * 0.4;

    wings.push(wing);

  }

  room.sign('提示小精靈', -14, 4, 10);

  room.interactables.push({

    name: '提示小精靈',

    position: new THREE.Vector3(-14, 0, 10),

    action: {
      type: 'hint',
      target: 'guide'
    }

  });

  // =========================
  // 最終挑戰魔法祭壇
  // =========================

  const altarX = 14;
  const altarZ = 10;

  mesh(
    new THREE.CylinderGeometry(2.5, 2.7, 0.3, 40),
    '#a47c55',
    altarX, 0.15, altarZ
  );

  mesh(
    new THREE.CylinderGeometry(1.8, 2.2, 0.8, 40),
    '#e8d9bf',
    altarX, 0.7, altarZ
  );

  mesh(
    new THREE.CylinderGeometry(2.1, 1.8, 0.2, 40),
    '#b59acb',
    altarX, 1.2, altarZ
  );

  const crystal = new THREE.Mesh(

    new THREE.OctahedronGeometry(1.05),

    new THREE.MeshStandardMaterial({
      color: '#c4b5fd',
      emissive: '#9476d6',
      emissiveIntensity: 0.45,
      roughness: 0.25
    })

  );

  crystal.position.set(
    altarX, 2.8, altarZ
  );

  group.add(crystal);

  const rings = [];

  for (let i = 0; i < 2; i++) {

    const ring = new THREE.Mesh(

      new THREE.TorusGeometry(
        1.65 + i * 0.25,
        0.025, 12, 80
      ),

      new THREE.MeshBasicMaterial({
        color: '#f4dba5'
      })

    );

    ring.position.copy(crystal.position);

    ring.rotation.x =
      Math.PI / 2 + i * 0.4;

    group.add(ring);
    rings.push(ring);

  }

  room.sign('最終挑戰', altarX, 4.7, altarZ);

  room.interactables.push({

    name: '最終挑戰',

    position: new THREE.Vector3(
      altarX, 0, altarZ
    ),

    action: {
      type: 'quiz',
      target: 'final'
    }

  });

  // =========================
  // 魔法粒子
  // =========================

  const particlePositions = [];

  for (let i = 0; i < 100; i++) {

    particlePositions.push(
      (Math.random() - 0.5) * 46,
      Math.random() * 6 + 0.5,
      (Math.random() - 0.5) * 46
    );

  }

  const particleGeometry = new THREE.BufferGeometry();

  particleGeometry.setAttribute(

    'position',

    new THREE.Float32BufferAttribute(
      particlePositions, 3
    )

  );

  const particles = new THREE.Points(

    particleGeometry,

    new THREE.PointsMaterial({
      color: '#fff0bd',
      size: 0.055,
      transparent: true,
      opacity: 0.7,
      depthWrite: false
    })

  );

  group.add(particles);

  // =========================
  // 動畫
  // =========================

  function update() {

    const time = performance.now() * 0.001;

    npcs.forEach(npc => {

      npc.object.position.y =
        Math.sin(time * 2 + npc.phase) * 0.06;

      npc.arms.forEach((arm, i) => {

        arm.rotation.z =
          (i === 0 ? -0.3 : 0.3) +
          Math.sin(time * 2 + npc.phase + i) * 0.12;

      });

    });

    floatingBooks.forEach(book => {

      book.object.position.y =
        book.baseY +
        Math.sin(time * 1.5 + book.phase) * 0.25;

      book.object.rotation.y =
        Math.sin(time * 0.7 + book.phase) * 0.25;

      book.object.rotation.z =
        Math.sin(time + book.phase) * 0.08;

    });

    fairy.position.y =
      1.8 + Math.sin(time * 2.5) * 0.25;

    wings.forEach((wing, i) => {

      wing.rotation.y =
        Math.sin(time * 12) *
        (i === 0 ? -0.65 : 0.65);

    });

    crystal.rotation.y = time * 0.7;

    crystal.position.y =
      2.8 + Math.sin(time * 2) * 0.2;

    rings.forEach((ring, i) => {

      ring.position.y = crystal.position.y;

      ring.rotation.z =
        time * (i === 0 ? 0.4 : -0.4);

      ring.rotation.y =
        Math.sin(time + i) * 0.3;

    });

    particles.rotation.y = time * 0.015;

  }

  return {
    interactables: room.interactables,
    update
  };

}
