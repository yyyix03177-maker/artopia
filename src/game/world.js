
import * as THREE from 'three';
import { createBaseRoom } from '../scenes/baseRoom.js';

export function createWorld(group) {

  const room = createBaseRoom(group, {
    name: 'ARTOPIA 中央大廳',
    floor: '#b28d65',
    wall: '#f4e5c9',
    accent: '#b4a3d0'
  });

  const loader = new THREE.TextureLoader();
  const base = import.meta.env.BASE_URL;

  // 共用物件
  function mesh(geometry, color, x, y, z, glow = 0, map = null) {

    const object = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({
        color,
        map,
        roughness: 0.85,
        emissive: color,
        emissiveIntensity: glow
      })
    );

    object.position.set(x, y, z);
    group.add(object);

    return object;
  }

  // 中央地毯
  room.carpet(0, 0, 15, 10);

  // 水晶底座
  mesh(
    new THREE.CylinderGeometry(2.5, 2.8, 0.35, 48),
    '#ffffff',
    0, 0.175, 0,
    0,
    room.textures.stone
  );

  mesh(
    new THREE.CylinderGeometry(2, 2.3, 0.7, 48),
    '#ffffff',
    0, 0.7, 0,
    0,
    room.textures.stone
  );

  mesh(
    new THREE.CylinderGeometry(2.2, 2.2, 0.18, 48),
    '#e5cba7',
    0, 1.14, 0
  );

  // 藝術水晶
  const crystal = mesh(
    new THREE.OctahedronGeometry(1.15),
    '#c5a6e8',
    0, 3, 0,
    0.55
  );

  crystal.scale.y = 1.5;

  // 水晶光環
  const ring = mesh(
    new THREE.TorusGeometry(1.9, 0.025, 8, 80),
    '#ffe2a1',
    0, 3, 0,
    0.8
  );

  ring.rotation.x = Math.PI / 2.5;

  // 水晶光源
  const crystalLight = new THREE.PointLight(
    '#e9caff',
    30,
    15
  );

  crystalLight.position.set(0, 3, 0);
  group.add(crystalLight);

  // 漂浮星光
  const particles = [];

  for (let i = 0; i < 16; i++) {

    const particle = mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      '#fff0c7',
      0, 0, 0,
      1
    );

    particles.push(particle);

  }

  // ==================================
  // 手繪展館門
  // ==================================

  function createDoor(name, x, z, target, file) {

    const height = 5;

    let doorX = x;
    let doorZ = z;
    let rotation = 0;

    // 左側牆壁
    if (x < -20) {

      rotation = Math.PI / 2;
      doorX = -25;

    }

    // 右側牆壁
    else if (x > 20) {

      rotation = -Math.PI / 2;
      doorX = 25;

    }

    // 正前方牆壁
    else {

      rotation = 0;
      doorZ = -25;

    }

    const material = new THREE.MeshBasicMaterial({
      transparent: true,
      alphaTest: 0.08,
      side: THREE.DoubleSide
    });

    const door = new THREE.Mesh(
      new THREE.PlaneGeometry(height, height),
      material
    );

    door.position.set(
      doorX,
      height / 2 + 0.02,
      doorZ
    );

    door.rotation.y = rotation;
    door.visible = false;

    group.add(door);

    // 載入手繪門素材
    loader.load(
      `${base}decorations/${file}`,

      texture => {

        texture.colorSpace = THREE.SRGBColorSpace;

        const ratio =
          texture.image.width / texture.image.height;

        door.scale.x = ratio;

        material.map = texture;
        material.needsUpdate = true;

        door.visible = true;

      },

      undefined,

      error => {

        console.error(
          '門素材載入失敗：',
          file,
          error
        );

      }
    );

    // 降低招牌高度
    const board = room.sign(
      name,
      doorX,
      6,
      doorZ,
      5.5,
      true
    );

    board.rotation.y = rotation;

    // 避免招牌與門重疊
    board.position.x += Math.sin(rotation) * 0.1;
    board.position.z += Math.cos(rotation) * 0.1;

    // 登記互動位置
    room.interactables.push({
      name,
      position: new THREE.Vector3(
        doorX,
        0,
        doorZ
      ),
      action: {
        type: 'scene',
        target
      }
    });

  }

  // 音樂殿堂
  createDoor(
    '音樂殿堂',
    0, -25.8,
    'music',
    'music-door.png'
  );

  // 藝術畫廊
  createDoor(
    '藝術畫廊',
    -25.8, -8,
    'gallery',
    'gallery-door.png'
  );

  // 色彩實驗室
  createDoor(
    '色彩實驗室',
    25.8, -8,
    'color',
    'color-door.png'
  );

  // 知識挑戰館
  createDoor(
    '知識挑戰館',
    -25.8, 13,
    'quiz',
    'quiz-door.png'
  );

  // 精靈小屋
  createDoor(
    '精靈小屋',
    25.8, 13,
    'pet',
    'pet-door.png'
  );

  // 木質天花板
  room.box(
    54, 0.3, 54,
    0, 8.2, 0,
    '#e4c9a5'
  );

  // 天花板木梁
  for (let i = -24; i <= 24; i += 8) {

    room.box(
      0.6, 0.5, 54,
      i, 7.8, 0,
      '#987253'
    );

  }

  // ==================================
  // 復古吊燈
  // ==================================

  function lantern(x, z) {

    mesh(
      new THREE.CylinderGeometry(
        0.035, 0.035, 1.4, 8
      ),
      '#67513e',
      x, 7.3, z
    );

    mesh(
      new THREE.CylinderGeometry(
        0.5, 0.35, 0.2, 12
      ),
      '#987253',
      x, 6.5, z
    );

    mesh(
      new THREE.CylinderGeometry(
        0.35, 0.45, 0.8, 12
      ),
      '#ffe3a1',
      x, 6, z,
      0.8
    );

    mesh(
      new THREE.CylinderGeometry(
        0.48, 0.35, 0.15, 12
      ),
      '#987253',
      x, 5.55, z
    );

    const light = new THREE.PointLight(
      '#ffdfa5',
      18,
      14
    );

    light.position.set(x, 5.8, z);
    group.add(light);

  }

  lantern(-12, -12);
  lantern(12, -12);
  lantern(-12, 12);
  lantern(12, 12);

  // ==================================
  // 木製書櫃
  // ==================================

  function bookshelf(x, z) {

    room.box(
      5, 5, 0.7,
      x, 2.5, z,
      '#987253'
    );

    const colors = [
      '#849b7c',
      '#b4a3d0',
      '#bc8b78',
      '#c5ab76',
      '#7892a8'
    ];

    for (let row = 0; row < 4; row++) {

      const y = 0.4 + row * 1.2;

      room.box(
        5.2, 0.18, 1.3,
        x, y, z + 0.5,
        '#795b42'
      );

      for (let i = 0; i < 10; i++) {

        const height =
          0.55 + Math.random() * 0.35;

        room.box(
          0.32,
          height,
          0.6,
          x - 2 + i * 0.44,
          y + height / 2 + 0.1,
          z + 0.55,
          colors[i % colors.length]
        );

      }

    }

  }

  bookshelf(-15, -25.8);
  bookshelf(15, -25.8);

  // 新手引導
  const guide = room.station(
    '新手引導',
    8, -8,
    {
      type: 'hint',
      target: 'intro'
    }
  );

  // ==================================
  // 動畫
  // ==================================

  function update() {

    const time = performance.now() * 0.001;

    crystal.rotation.y = time * 0.4;

    crystal.position.y =
      3 + Math.sin(time * 1.5) * 0.2;

    ring.rotation.z = time * 0.3;
    ring.position.y = crystal.position.y;

    guide.rotation.y = time * 0.5;

    guide.position.y =
      2 + Math.sin(time * 2) * 0.15;

    particles.forEach((particle, i) => {

      const angle =
        time * 0.4 +
        i / particles.length * Math.PI * 2;

      particle.position.set(
        Math.cos(angle) * 2.2,
        2.8 + Math.sin(time + i) * 1.2,
        Math.sin(angle) * 2.2
      );

    });

  }

  return {
    interactables: room.interactables,
    update
  };
}
