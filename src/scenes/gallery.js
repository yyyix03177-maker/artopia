
import * as THREE from 'three';
import { createBaseRoom } from './baseRoom.js';
import { createBench } from '../game/bench.js';

export function createGalleryRoom(group) {

  const room = createBaseRoom(group, {
    name: '藝術畫廊',
    floor: '#b28d65',
    wall: '#f4e5c9',
    accent: '#bd8d94'
  });

  const wood = '#79563e';
  const darkWood = '#513d30';
  const gold = '#c5a36a';
  const cream = '#fff1d6';

  const loader = new THREE.TextureLoader();

  function mesh(geometry, color, x, y, z) {

    const object = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.85
      })
    );

    object.position.set(x, y, z);
    group.add(object);

    return object;
  }

  // 主招牌固定於中央
  group.children.forEach(object => {

    if (
      object.isMesh &&
      object.geometry?.type === 'PlaneGeometry' &&
      Math.abs(object.position.z + 26.3) < 0.15 &&
      object.position.y === 6
    ) {

      object.position.z = -25.6;

    }

  });

  // 地毯
  room.carpet(0, -8, 34, 15);
  room.carpet(0, 12, 10, 8);

  // 天花板
  room.box(
    54, 0.3, 54,
    0, 8.2, 0, '#e4c9a5'
  );

  for (let x = -24; x <= 24; x += 8) {

    room.box(
      0.6, 0.5, 54,
      x, 7.8, 0, '#987253'
    );

  }

  // 固定式牆壁銘牌
  function wallLabel(text, x, y, z, width = 3.5) {

    const canvas = document.createElement('canvas');

    canvas.width = 1024;
    canvas.height = 256;

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#513d30';
    ctx.fillRect(0, 0, 1024, 256);

    ctx.strokeStyle = '#c5a36a';
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, 996, 228);

    ctx.fillStyle = '#fff1d6';
    ctx.font = '76px Cubic, "Cubic 11", sans-serif';

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillText(text, 512, 128, 940);

    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;

    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(width, width / 4),
      new THREE.MeshBasicMaterial({
        map: texture,
        side: THREE.FrontSide
      })
    );

    label.position.set(x, y, z);

    group.add(label);

    return label;
  }

  // 四幅名畫，中央保留招牌空間
  const paintings = [
    {
      id: 'davinci',
      name: '蒙娜麗莎',
      file: 'davinci.jpg',
      width: 3.1,
      height: 4.4,
      x: -21
    },
    {
      id: 'monet',
      name: '印象・日出',
      file: 'monet.jpg',
      width: 5,
      height: 3.7,
      x: -12
    },
    {
      id: 'vangogh',
      name: '星夜',
      file: 'vangogh.jpg',
      width: 5,
      height: 3.9,
      x: 12
    },
    {
      id: 'mondrian',
      name: '紅黃藍構成',
      file: 'mondrian.jpg',
      width: 4,
      height: 4,
      x: 21
    }
  ];

  function createPainting(art) {

    const x = art.x;
    const y = 3.8;
    const z = -25.6;

    const w = art.width;
    const h = art.height;

    // 深木色畫框
    room.box(
      w + 0.55, h + 0.55, 0.24,
      x, y, z, darkWood
    );

    // 金色內框
    room.box(
      w + 0.28, h + 0.28, 0.12,
      x, y, z + 0.16, gold
    );

    // 畫布底板
    room.box(
      w, h, 0.06,
      x, y, z + 0.25, cream
    );

    const material = new THREE.MeshBasicMaterial({
      color: '#ffffff'
    });

    const painting = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      material
    );

    painting.position.set(x, y, z + 0.3);

    group.add(painting);

    loader.load(
      `${import.meta.env.BASE_URL}images/${art.file}`,

      texture => {

        texture.colorSpace = THREE.SRGBColorSpace;

        material.map = texture;
        material.needsUpdate = true;

        const ratio =
          texture.image.width / texture.image.height;

        const frameRatio = w / h;

        if (ratio > frameRatio) {

          painting.scale.y = frameRatio / ratio;

        } else {

          painting.scale.x = ratio / frameRatio;

        }

      },

      undefined,

      error => console.warn(
        '畫作載入失敗：', art.file, error
      )
    );

    // 名稱固定於牆面，不隨鏡頭旋轉
    const labelY = y - h / 2 - 0.65;

    room.box(
      3.5, 0.875, 0.12,
      x, labelY, z, darkWood
    );

    wallLabel(
      art.name,
      x,
      labelY,
      z + 0.075,
      3.5
    );

    // 展覽燈
    room.box(
      1.8, 0.18, 0.5,
      x, 6.5, z + 0.8, gold
    );

    const light = new THREE.PointLight(
      '#ffe5bd', 12, 8
    );

    light.position.set(
      x, 6.1, z + 1.3
    );

    group.add(light);

    // 名畫互動
    room.interactables.push({
      name: `欣賞《${art.name}》`,
      position: new THREE.Vector3(x, 0, -23),
      action: {
        type: 'lesson',
        target: 'paintings',
        artwork: art.id
      }
    });

  }

  paintings.forEach(createPainting);

  // 畫架：整組旋轉並靠牆
  function easel(x, z, rotation) {

    const easelGroup = new THREE.Group();

    function part(w, h, d, px, py, pz, color) {

      const object = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.9
        })
      );

      object.position.set(px, py, pz);

      easelGroup.add(object);

      return object;
    }

    // 前方支架
    for (const dx of [-0.9, 0.9]) {

      const leg = part(
        0.18, 3.8, 0.18,
        dx, 1.9, 0, wood
      );

      leg.rotation.z = dx * 0.15;

    }

    // 後方支架
    const backLeg = part(
      0.18, 3.6, 0.18,
      0, 1.8, -0.7, darkWood
    );

    backLeg.rotation.x = -0.2;

    // 畫架橫板
    part(
      2.6, 0.2, 0.55,
      0, 1.5, 0.2, wood
    );

    // 畫布
    part(
      2.3, 2.7, 0.15,
      0, 3, 0.2, cream
    );

    // 花朵插畫
    const canvas = document.createElement('canvas');

    canvas.width = 512;
    canvas.height = 600;

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f4e6c9';
    ctx.fillRect(0, 0, 512, 600);

    const colors = [
      '#bd8d94',
      '#d9b66f',
      '#9ba78b',
      '#a9a0c2'
    ];

    for (let i = 0; i < 7; i++) {

      const fx = 85 + i * 55;
      const fy = 160 + Math.sin(i * 2) * 65;

      ctx.strokeStyle = '#879879';
      ctx.lineWidth = 8;

      ctx.beginPath();
      ctx.moveTo(256, 480);
      ctx.quadraticCurveTo(fx, 350, fx, fy);
      ctx.stroke();

      ctx.fillStyle = colors[i % colors.length];

      for (let j = 0; j < 5; j++) {

        const angle = j * Math.PI * 2 / 5;

        ctx.beginPath();

        ctx.ellipse(
          fx + Math.cos(angle) * 20,
          fy + Math.sin(angle) * 20,
          18, 25, angle,
          0, Math.PI * 2
        );

        ctx.fill();

      }

      ctx.fillStyle = '#b68e54';

      ctx.beginPath();
      ctx.arc(fx, fy, 12, 0, Math.PI * 2);
      ctx.fill();

    }

    ctx.fillStyle = '#9eafbb';

    ctx.beginPath();

    ctx.ellipse(
      256, 470, 85, 100,
      0, 0, Math.PI * 2
    );

    ctx.fill();

    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;

    const picture = new THREE.Mesh(
      new THREE.PlaneGeometry(2.15, 2.55),
      new THREE.MeshBasicMaterial({
        map: texture
      })
    );

    picture.position.set(0, 3, 0.29);

    easelGroup.add(picture);

    easelGroup.position.set(x, 0, z);
    easelGroup.rotation.y = rotation;

    group.add(easelGroup);

  }

  // 左右靠牆，面向房間中央
  easel(-24.5, -7, Math.PI / 2);
  easel(24.5, -7, -Math.PI / 2);

  // 美術工作桌
  function artTable(x, z) {

    room.box(
      5, 0.25, 3,
      x, 1.8, z, wood
    );

    for (const dx of [-2.1, 2.1]) {

      for (const dz of [-1.1, 1.1]) {

        room.box(
          0.25, 1.7, 0.25,
          x + dx, 0.85, z + dz,
          darkWood
        );

      }

    }

    // 調色盤
    const palette = mesh(
      new THREE.CylinderGeometry(
        0.8, 0.8, 0.08, 32
      ),
      cream,
      x - 1, 1.99, z
    );

    palette.scale.z = 0.7;

    const paints = [
      '#bd626b',
      '#d9b65f',
      '#7895b2',
      '#849b7c',
      '#aa91bc'
    ];

    paints.forEach((color, i) => {

      const angle =
        i / paints.length * Math.PI * 2;

      mesh(
        new THREE.SphereGeometry(0.13, 12, 8),
        color,
        x - 1 + Math.cos(angle) * 0.48,
        2.04,
        z + Math.sin(angle) * 0.33
      );

    });

    // 畫筆
    for (let i = 0; i < 4; i++) {

      const brush = mesh(
        new THREE.CylinderGeometry(
          0.035, 0.035, 1.1, 8
        ),
        wood,
        x + 0.3 + i * 0.22,
        2,
        z
      );

      brush.rotation.x = Math.PI / 2;

      const tip = mesh(
        new THREE.ConeGeometry(0.07, 0.3, 8),
        paints[i],
        x + 0.3 + i * 0.22,
        2,
        z + 0.65
      );

      tip.rotation.x = Math.PI / 2;

    }

    // 顏料罐
    paints.forEach((color, i) => {

      mesh(
        new THREE.CylinderGeometry(
          0.18, 0.18, 0.45, 16
        ),
        color,
        x - 1.5 + i * 0.7,
        2.15,
        z - 0.9
      );

    });

    room.sign(
      '名畫觀察工作室',
      x, 3.8, z, 5
    );

    room.interactables.push({
      name: '名畫觀察練習',
      position: new THREE.Vector3(x, 0, z - 2),
      action: {
        type: 'lesson',
        target: 'paintings'
      }
    });

  }

  // 工作桌移到後方側邊
  artTable(-17, 22);

  // 長椅靠牆，面向中央
  createBench(
    room, group,
    -24.5, 10, Math.PI / 2
  );

  createBench(
    room, group,
    24.5, 10, -Math.PI / 2
  );

  // 吊燈
  function lantern(x, z) {

    mesh(
      new THREE.CylinderGeometry(
        0.04, 0.04, 1.5, 8
      ),
      darkWood,
      x, 7.1, z
    );

    const lamp = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.4, 0.6, 0.7, 24
      ),
      new THREE.MeshStandardMaterial({
        color: '#ffe5b0',
        emissive: '#ffcc80',
        emissiveIntensity: 0.8
      })
    );

    lamp.position.set(x, 6, z);

    group.add(lamp);

    const light = new THREE.PointLight(
      '#ffe0aa', 20, 18
    );

    light.position.set(x, 5.7, z);

    group.add(light);

  }

  lantern(-13, -10);
  lantern(13, -10);
  lantern(-13, 10);
  lantern(13, 10);

  // 學習任務
  const styles = room.station(
    '認識藝術流派',
    -14, -8,
    {
      type: 'lesson',
      target: 'artStyles'
    }
  );

  const observation = room.station(
    '世界名畫欣賞',
    0, -8,
    {
      type: 'lesson',
      target: 'paintings'
    }
  );

  const challenge = room.station(
    '藝術知識挑戰',
    14, -8,
    {
      type: 'lesson',
      target: 'artists'
    }
  );

  function update() {

    const time = performance.now() * 0.001;

    [styles, observation, challenge]
      .forEach((gem, i) => {

        gem.rotation.y = time * 0.5;

        gem.position.y =
          2 + Math.sin(time * 2 + i) * 0.15;

      });

  }

  return {
    interactables: room.interactables,
    update
  };

}
