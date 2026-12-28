
import * as THREE from 'three';
import { createBaseRoom } from './baseRoom.js';
import { createBench } from '../game/bench.js';

export function createColorRoom(group) {

  const room = createBaseRoom(group, {
    name: '色彩實驗室',
    floor: '#b28d65',
    wall: '#f4e5c9',
    accent: '#a4b48a'
  });

  const wood = '#79563e';
  const darkWood = '#513d30';
  const cream = '#fff1d6';
  const gold = '#c5a36a';

  const colors = [
    '#d96565',
    '#e8a45f',
    '#e6ca69',
    '#87a67e',
    '#779ac1',
    '#a18ab5'
  ];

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

  // 主招牌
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

  // 天花板與木樑
  room.box(54, 0.3, 54, 0, 8.2, 0, '#e4c9a5');

  for (let x = -24; x <= 24; x += 8) {

    room.box(
      0.6, 0.5, 54,
      x, 7.8, 0, '#987253'
    );

  }

  // 固定牆面畫框
  function wallPicture(canvas, x, y, w, h) {

    room.box(
      w + 0.4, h + 0.4, 0.2,
      x, y, -25.6, darkWood
    );

    room.box(
      w + 0.15, h + 0.15, 0.1,
      x, y, -25.45, gold
    );

    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;

    const picture = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        map: texture
      })
    );

    picture.position.set(x, y, -25.35);

    group.add(picture);

    return picture;
  }

  // 色相環
  const wheelCanvas = document.createElement('canvas');

  wheelCanvas.width = 800;
  wheelCanvas.height = 800;

  const ctx = wheelCanvas.getContext('2d');

  ctx.fillStyle = '#f5e8ca';
  ctx.fillRect(0, 0, 800, 800);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 42px Cubic, sans-serif';
  ctx.fillStyle = darkWood;
  ctx.fillText('傳統色相環', 400, 65);

  const wheelColors = [
    '#e44b4b',
    '#ed8c35',
    '#f5d43d',
    '#55a65b',
    '#4676cf',
    '#9257ad'
  ];

  const names = [
    '紅', '橙', '黃',
    '綠', '藍', '紫'
  ];

  wheelColors.forEach((color, i) => {

    const start =
      i * Math.PI / 3 - Math.PI / 2;

    const end = start + Math.PI / 3;

    ctx.beginPath();
    ctx.moveTo(400, 400);
    ctx.arc(400, 400, 275, start, end);
    ctx.closePath();

    ctx.fillStyle = color;
    ctx.fill();

    const middle = (start + end) / 2;

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px sans-serif';

    ctx.fillText(
      names[i],
      400 + Math.cos(middle) * 205,
      400 + Math.sin(middle) * 205
    );

  });

  ctx.beginPath();
  ctx.arc(400, 400, 115, 0, Math.PI * 2);
  ctx.fillStyle = '#f5e8ca';
  ctx.fill();

  ctx.fillStyle = darkWood;
  ctx.font = '32px sans-serif';
  ctx.fillText('RYB', 400, 400);

  wallPicture(wheelCanvas, -16, 3.8, 5, 5);

  room.interactables.push({
    name: '觀察色相環',
    position: new THREE.Vector3(-16, 0, -23),
    action: {
      type: 'lesson',
      target: 'primaryColors'
    }
  });

  // 玩家作品展示
  const displayCanvas = document.createElement('canvas');

  displayCanvas.width = 800;
  displayCanvas.height = 600;

  const displayCtx = displayCanvas.getContext('2d');

  const display = wallPicture(
    displayCanvas, 16, 3.8, 6, 4.5
  );

  let lastArtwork = null;

  function updateArtwork() {

    const artwork = window.artopiaArtwork || '';

    if (artwork === lastArtwork) return;

    lastArtwork = artwork;

    displayCtx.fillStyle = '#f5e8ca';

    displayCtx.fillRect(0, 0, 800, 600);

    displayCtx.fillStyle = darkWood;
    displayCtx.textAlign = 'center';
    displayCtx.font = 'bold 42px Cubic, sans-serif';

    displayCtx.fillText(
      '我的藝術作品', 400, 90
    );

    displayCtx.font = '28px sans-serif';

    displayCtx.fillText(
      '等待小藝術家的創作……',
      400, 310
    );

    display.material.map.needsUpdate = true;

    if (!artwork) return;

    const image = new Image();

    image.onload = () => {

      if (lastArtwork !== artwork) return;

      displayCtx.fillStyle = '#f5e8ca';
      displayCtx.fillRect(0, 0, 800, 600);

      const scale = Math.min(
        800 / image.width,
        600 / image.height
      );

      const w = image.width * scale;
      const h = image.height * scale;

      displayCtx.drawImage(
        image,
        (800 - w) / 2,
        (600 - h) / 2,
        w, h
      );

      display.material.map.needsUpdate = true;

    };

    image.src = artwork;
  }

  updateArtwork();

  // 魔法調色桌
  function mixingTable(x, z) {

    room.box(
      3, 0.25, 6,
      x, 1.8, z, wood
    );

    for (const dx of [-1.1, 1.1]) {
      for (const dz of [-2.5, 2.5]) {

        room.box(
          0.25, 1.7, 0.25,
          x + dx, 0.85, z + dz,
          darkWood
        );

      }
    }

    // 顏料罐
    colors.forEach((color, i) => {

      const px = x - 0.8 + (i % 2) * 1.3;
      const pz = z - 1.8 + Math.floor(i / 2) * 1.5;

      mesh(
        new THREE.CylinderGeometry(
          0.38, 0.32, 0.65, 24
        ),
        cream, px, 2.25, pz
      );

      mesh(
        new THREE.CylinderGeometry(
          0.33, 0.33, 0.08, 24
        ),
        color, px, 2.6, pz
      );

      mesh(
        new THREE.CylinderGeometry(
          0.385, 0.36, 0.2, 24
        ),
        color, px, 2.25, pz
      );

    });

    room.sign(
      '魔法顏料桌',
      x, 4.2, z, 4.5
    );

    room.interactables.push({
      name: '使用魔法調色桌',
      position: new THREE.Vector3(x + 2, 0, z),
      action: {
        type: 'lesson',
        target: 'colorMixing'
      }
    });

  }

  mixingTable(-24, -5);

  // 自由繪畫畫架
  function drawingEasel(x, z) {

    const easel = new THREE.Group();

    function part(w, h, d, px, py, pz, color) {

      const object = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.85
        })
      );

      object.position.set(px, py, pz);
      easel.add(object);

      return object;
    }

    for (const dx of [-1, 1]) {

      const leg = part(
        0.2, 4.2, 0.2,
        dx, 2.1, 0, wood
      );

      leg.rotation.z = dx * 0.12;

    }

    const back = part(
      0.2, 4, 0.2,
      0, 2, -0.9, darkWood
    );

    back.rotation.x = -0.25;

    part(
      3.3, 0.25, 0.6,
      0, 1.7, 0.2, wood
    );

    part(
      3.1, 2.6, 0.18,
      0, 3.1, 0.25, cream
    );

    easel.position.set(x, 0, z);

    easel.rotation.y = -Math.PI / 2;

    group.add(easel);

    room.sign(
      '自由繪畫',
      x - 0.8, 5, z, 4
    );

    room.interactables.push({
      name: '開始自由繪畫',
      position: new THREE.Vector3(x - 2, 0, z),
      action: {
        type: 'lesson',
        target: 'colorDrawing'
      }
    });

  }

  drawingEasel(24, -5);

  // 靠牆長椅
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
      darkWood, x, 7.1, z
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
  const knowledge = room.station(
    '認識色彩',
    -14, -8,
    {
      type: 'lesson',
      target: 'primaryColors'
    }
  );

  const mixing = room.station(
    '互動調色盤',
    0, -8,
    {
      type: 'lesson',
      target: 'colorMixing'
    }
  );

  const challenge = room.station(
    '色彩搭配挑戰',
    14, -8,
    {
      type: 'lesson',
      target: 'colorChallenge'
    }
  );

  function update() {

    const time = performance.now() * 0.001;

    [knowledge, mixing, challenge]
      .forEach((gem, i) => {

        gem.rotation.y = time * 0.5;

        gem.position.y =
          2 + Math.sin(time * 2 + i) * 0.15;

      });

    updateArtwork();

  }

  return {
    interactables: room.interactables,
    update
  };

}
