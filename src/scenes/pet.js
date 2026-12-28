
import * as THREE from 'three';
import { createStarRoof } from './starRoof.js';
import { createBaseRoom } from './baseRoom.js';

export function createPetRoom(group) {

  const room = createBaseRoom(group, {
    name: '精靈小屋',
    floor: '#45344f',
    wall: '#654a75',
    accent: '#d8b4fe'
  });

  const starRoof = createStarRoof(group);

  const animatedPets = [];
  const gems = [];

  // 共用模型工具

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

  function oval(color, x, y, z, sx, sy, sz, parent = group) {

    const object = mesh(
      new THREE.SphereGeometry(1, 24, 16),
      color, x, y, z, parent
    );

    object.scale.set(sx, sy, sz);

    return object;

  }

  function box(w, h, d, color, x, y, z, parent = group) {

    return mesh(
      new THREE.BoxGeometry(w, h, d),
      color, x, y, z, parent
    );

  }

  // 地毯

  room.carpet(0, -12, 36, 10);
  room.carpet(0, 10, 12, 28);

  // 互動站

  gems.push(
    room.station('精靈兌換商店', -14, -12, {
      type: 'pet',
      target: 'shop'
    })
  );

  gems.push(
    room.station('我的精靈', 0, -12, {
      type: 'pet',
      target: 'collection'
    })
  );

  gems.push(
    room.station('精靈照顧區', 14, -12, {
      type: 'pet',
      target: 'care'
    })
  );

  // 暖色吊燈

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

  // 精靈床

  function createPetBed(x, z, color) {

    oval('#a47c55',
      x, 0.3, z,
      2.5, 0.3, 1.9);

    oval(color,
      x, 0.6, z,
      2.25, 0.4, 1.7);

    const rim = mesh(
      new THREE.TorusGeometry(1.9, 0.23, 16, 64),
      color, x, 0.7, z
    );

    rim.rotation.x = Math.PI / 2;
    rim.scale.set(1.12, 0.83, 1);

    oval('#fff0d8',
      x, 0.95, z - 0.8,
      0.95, 0.22, 0.55);

  }

  // 食物碗及水碗

  function createBowl(x, z, color, food) {

    mesh(
      new THREE.CylinderGeometry(0.8, 0.6, 0.35, 32),
      color, x, 0.2, z
    );

    oval(
      food ? '#9c6945' : '#8dc9dd',
      x, 0.39, z,
      0.67, 0.07, 0.67
    );

    if (food) {

      for (let i = 0; i < 15; i++) {

        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * 0.5;

        oval(
          '#b78b5b',
          x + Math.cos(angle) * radius,
          0.46,
          z + Math.sin(angle) * radius,
          0.09, 0.065, 0.09
        );

      }

    }

  }

  // 六種精靈模型

  function createDisplayPet(type, x, z, color) {

    const pet = new THREE.Group();

    pet.position.set(x, 0.95, z);

    // 讓精靈面向中央走道
    pet.rotation.y = x < 0
      ? Math.PI / 2
      : -Math.PI / 2;

    group.add(pet);

    const cream = '#fff4e4';
    const dark = '#414957';

    function p(c, x, y, z, sx, sy, sz) {

      return oval(
        c, x, y, z,
        sx, sy, sz, pet
      );

    }

    const bodyColor =
      type === 'penguin' ? dark : color;

    // 身體

    p(bodyColor,
      0, 0.4, 0,
      0.52, 0.42, 0.6);

    // 頭部

    p(bodyColor,
      0, 0.98, 0.25,
      0.58, 0.52, 0.49);

    // 肚子

    p(cream,
      0, 0.4, 0.48,
      0.32, 0.28, 0.15);

    // 企鵝臉部及嘴巴

    if (type === 'penguin') {

      p(cream,
        0, 0.98, 0.59,
        0.43, 0.35, 0.17);

      p('#e6b66e',
        0, 0.85, 0.77,
        0.12, 0.07, 0.09);

    }

    const ears = [];
    const wings = [];

    for (const side of [-1, 1]) {

      // 兔子耳朵

      if (type === 'rabbit') {

        const ear = new THREE.Group();

        ear.position.set(
          side * 0.23, 1.45, 0.23
        );

        pet.add(ear);

        oval(color,
          0, 0.28, 0,
          0.15, 0.48, 0.13,
          ear);

        oval('#edb5c5',
          0, 0.3, 0.11,
          0.08, 0.34, 0.04,
          ear);

        ears.push({
          object: ear,
          side
        });

      }

      // 貓咪及狐狸耳朵

      if (type === 'cat' || type === 'fox') {

        const ear = mesh(
          new THREE.ConeGeometry(0.25, 0.55, 3),
          color,
          side * 0.35, 1.46, 0.22,
          pet
        );

        ear.rotation.z = -side * 0.2;

      }

      // 狗狗垂耳

      if (type === 'dog') {

        const ear = p('#ad805f',
          side * 0.52, 0.98, 0.22,
          0.19, 0.4, 0.22);

        ears.push({
          object: ear,
          side
        });

      }

      // 企鵝翅膀

      if (type === 'penguin') {

        const wing = p(dark,
          side * 0.49, 0.48, 0,
          0.15, 0.36, 0.19);

        wings.push({
          object: wing,
          side
        });

      }

      // 小恐龍手手

      if (type === 'dinosaur') {

        const arm = p(color,
          side * 0.45, 0.5, 0.38,
          0.13, 0.16, 0.22);

        arm.rotation.z = side * 0.3;

      }

      // 眼睛

      p('#302820',
        side * 0.17, 1.04, 0.74,
        0.045, 0.07, 0.025);

      // 腮紅

      p('#edb5bf',
        side * 0.32, 0.89, 0.66,
        0.075, 0.035, 0.025);

      // 腳掌

      p(
        type === 'penguin'
          ? '#e6b66e'
          : color,

        side * 0.3, 0.15, 0.45,

        0.2, 0.16, 0.24

      );

    }

    // 狗狗鼻子及項圈

    if (type === 'dog') {

      p(cream,
        0, 0.85, 0.65,
        0.28, 0.18, 0.15);

      p('#584333',
        0, 0.91, 0.79,
        0.075, 0.05, 0.035);

      const collar = mesh(
        new THREE.TorusGeometry(0.32, 0.055, 12, 32),
        '#a397cf',
        0, 0.65, 0.12,
        pet
      );

      collar.rotation.x = Math.PI / 2;

      p('#e8c17b',
        0, 0.58, 0.46,
        0.08, 0.1, 0.04);

    }

    // 小恐龍背刺

    if (type === 'dinosaur') {

      const spikes = [
        [0, 1.52, 0.12],
        [0, 1.36, -0.15],
        [0, 1.05, -0.35],
        [0, 0.78, -0.48],
        [0, 0.58, -0.58]
      ];

      spikes.forEach(([x, y, z]) => {

        p('#72946d',
          x, y, z,
          0.12, 0.18, 0.14);

      });

    }

    // 尾巴

    const tail = new THREE.Group();

    tail.position.set(0, 0.4, -0.5);
    pet.add(tail);

    if (type === 'fox') {

      const fluffy = oval(
        color,
        0, 0.28, -0.32,
        0.3, 0.32, 0.55,
        tail
      );

      fluffy.rotation.x = 0.35;

      oval(
        cream,
        0, 0.43, -0.72,
        0.22, 0.22, 0.23,
        tail
      );

    } else if (type === 'dinosaur') {

      oval(
        color,
        0, 0, -0.35,
        0.25, 0.22, 0.5,
        tail
      );

      oval(
        color,
        0, 0.05, -0.7,
        0.13, 0.13, 0.25,
        tail
      );

    } else if (type === 'cat' || type === 'dog') {

      const t = oval(
        color,
        0, 0.3, -0.15,
        0.12, 0.4, 0.13,
        tail
      );

      t.rotation.x = -0.5;

    } else if (type === 'rabbit') {

      oval(
        cream,
        0, 0, -0.12,
        0.23, 0.23, 0.23,
        tail
      );

    }

    animatedPets.push({
      object: pet,
      type,
      tail,
      ears,
      wings,
      phase: Math.random() * 6
    });

  }

  // 六隻精靈配置

  const displayPets = [

    {
      id: 'cat',
      name: 'Mimi',
      color: '#c4b5fd',
      x: -16, z: 3
    },

    {
      id: 'rabbit',
      name: 'Momo',
      color: '#f9a8d4',
      x: -16, z: 11
    },

    {
      id: 'fox',
      name: 'Kuri',
      color: '#fdba74',
      x: -16, z: 19
    },

    {
      id: 'penguin',
      name: 'Pingu',
      color: '#a5bdd5',
      x: 16, z: 3
    },

    {
      id: 'dog',
      name: 'Pudding',
      color: '#e6c398',
      x: 16, z: 11
    },

    {
      id: 'dinosaur',
      name: 'Dino',
      color: '#a8c6a0',
      x: 16, z: 19
    }

  ];

  displayPets.forEach(pet => {

    createPetBed(
      pet.x, pet.z, pet.color
    );

    createDisplayPet(
      pet.id, pet.x, pet.z, pet.color
    );

    room.sign(
      pet.name,
      pet.x, 3.5, pet.z,
      4
    );

    const bowlX = pet.x < 0
      ? pet.x + 3.5
      : pet.x - 3.5;

    createBowl(
      bowlX, pet.z - 0.9,
      '#e6b8c5', true
    );

    createBowl(
      bowlX, pet.z + 0.9,
      '#a5bdd5', false
    );

  });

  // 精靈用品置物架

  const toyColors = [
    '#c4b5fd',
    '#e8b5c5',
    '#e6c398',
    '#a8c6a0'
  ];

  function createShelf(x, z, rotation) {

    const shelf = new THREE.Group();

    shelf.position.set(x, 0, z);
    shelf.rotation.y = rotation;

    group.add(shelf);

    box(5.5, 4.5, 0.25,
      '#9c7956',
      0, 2.25, -0.7, shelf);

    for (const side of [-1, 1]) {

      box(0.2, 4.5, 1.5,
        '#79583e',
        side * 2.75, 2.25, 0,
        shelf);

    }

    for (let i = 0; i < 4; i++) {

      const y = 0.2 + i * 1.4;

      box(5.7, 0.18, 1.5,
        '#a47c55',
        0, y, 0, shelf);

      if (i === 3) continue;

      for (let j = 0; j < 4; j++) {

        const color = toyColors[(i + j) % 4];

        box(0.95, 0.7, 0.85,
          color,
          -1.8 + j * 1.2,
          y + 0.45, 0,
          shelf);

        box(1.02, 0.12, 0.92,
          '#fff0d8',
          -1.8 + j * 1.2,
          y + 0.85, 0,
          shelf);

      }

    }

  }

  createShelf(-24.5, -10, Math.PI / 2);
  createShelf(24.5, -10, -Math.PI / 2);
  createShelf(-19, -25, 0);
  createShelf(19, -25, 0);

  // 彩色玩具球

  for (let i = 0; i < 8; i++) {

    const x = i < 4 ? -21 : 21;

    oval(
      toyColors[i % 4],
      x + Math.random() * 2 - 1,
      0.35,
      4 + (i % 4) * 5,
      0.35, 0.35, 0.35
    );

  }

  // 盆栽

  function createPlant(x, z) {

    mesh(
      new THREE.CylinderGeometry(0.65, 0.45, 0.8, 24),
      '#bd8c70',
      x, 0.4, z
    );

    oval('#74583e',
      x, 0.82, z,
      0.57, 0.07, 0.57);

    for (let i = 0; i < 6; i++) {

      const angle = i * Math.PI / 3;

      const leaf = oval(
        i % 2 ? '#91ad7d' : '#77976b',
        x + Math.cos(angle) * 0.35,
        1.35,
        z + Math.sin(angle) * 0.35,
        0.25, 0.65, 0.17
      );

      leaf.rotation.z = Math.cos(angle) * 0.6;
      leaf.rotation.x = Math.sin(angle) * 0.6;

    }

  }

  createPlant(-23, 23);
  createPlant(23, 23);
  createPlant(-23, -23);
  createPlant(23, -23);

  // 魔法光點

  const positions = [];

  for (let i = 0; i < 100; i++) {

    positions.push(
      (Math.random() - 0.5) * 45,
      Math.random() * 6 + 0.5,
      (Math.random() - 0.5) * 45
    );

  }

  const particleGeometry = new THREE.BufferGeometry();

  particleGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );

  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({
      color: '#fff0bd',
      size: 0.06,
      transparent: true,
      opacity: 0.65,
      depthWrite: false
    })
  );

  group.add(particles);

  // 動畫更新

  function update() {

    starRoof.update();

    const time = performance.now() * 0.001;

    gems.forEach((gem, i) => {

      gem.rotation.y = time * 0.7;

      gem.position.y =
        2 + Math.sin(time * 2 + i) * 0.2;

    });

    animatedPets.forEach(pet => {

      const t = time + pet.phase;

      pet.object.position.y =
        0.95 + Math.sin(t * 2) * 0.06;

      pet.object.scale.y =
        1 + Math.sin(t * 2) * 0.025;

      pet.tail.rotation.y =
        Math.sin(t * 3) *
        (pet.type === 'dog' ? 0.6 : 0.25);

      pet.ears.forEach(ear => {

        ear.object.rotation.z =
          ear.side * 0.15 +
          Math.sin(t * 2) * 0.08;

      });

      pet.wings.forEach(wing => {

        wing.object.rotation.z =
          wing.side *
          (0.2 + Math.sin(t * 3) * 0.15);

      });

    });

    particles.rotation.y = time * 0.012;

  }

  return {
    ...room,
    update
  };

}
