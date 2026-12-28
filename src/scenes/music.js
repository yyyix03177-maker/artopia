
import * as THREE from 'three';
import { createBaseRoom } from './baseRoom.js';
import { createBench } from '../game/bench.js';

export function createMusicRoom(group) {

  const room = createBaseRoom(group, {
    name: '音樂殿堂',
    floor: '#b28d65',
    wall: '#f4e5c9',
    accent: '#7895b2'
  });

  const wood = '#79563e';
  const darkWood = '#513d30';
  const gold = '#c5a36a';
  const cream = '#fff1d6';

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

  // 修正主招牌
  group.children.forEach(object => {
    if (
      object.isMesh &&
      object.geometry?.type === 'PlaneGeometry' &&
      Math.abs(object.position.z + 26.3) < 0.15 &&
      object.position.y === 6
    ) {
      object.position.z = -25.8;
    }
  });

  // 地毯
  room.carpet(0, -8, 34, 15);
  room.carpet(0, 12, 10, 8);

  // 天花板
  room.box(54, 0.3, 54, 0, 8.2, 0, '#e4c9a5');

  for (let x = -24; x <= 24; x += 8) {
    room.box(0.6, 0.5, 54, x, 7.8, 0, '#987253');
  }

  // 鋼琴
  function piano(x, z) {

    room.box(6, 3.8, 1.5, x, 2.3, z, darkWood);
    room.box(6.3, 0.25, 1.8, x, 4.3, z, wood);
    room.box(5.4, 1.4, 0.12, x, 3.2, z + 0.8, wood);
    room.box(5.1, 0.06, 0.15, x, 3.85, z + 0.9, gold);
    room.box(6, 0.3, 1.6, x, 1.85, z + 1, wood);

    for (let i = 0; i < 21; i++) {
      room.box(
        0.245, 0.15, 1.15,
        x - 2.6 + i * 0.26,
        2.08, z + 1.15, cream
      );
    }

    for (let i = 0; i < 20; i++) {
      if (i % 7 === 2 || i % 7 === 6) continue;

      room.box(
        0.14, 0.16, 0.65,
        x - 2.47 + i * 0.26,
        2.22, z + 0.9, '#282420'
      );
    }

    for (const dx of [-2.6, 2.6]) {
      room.box(
        0.35, 1.7, 0.4,
        x + dx, 0.85, z + 1.4, darkWood
      );
    }

    for (let i = -1; i <= 1; i++) {
      room.box(
        0.18, 0.12, 0.65,
        x + i * 0.35, 0.2, z + 1.1, gold
      );
    }

    // 琴椅
    room.box(
      2.5, 0.25, 1.3,
      x, 1.25, z + 3.4, '#8b9b83'
    );

    for (const dx of [-1, 1]) {
      for (const dz of [-0.45, 0.45]) {
        room.box(
          0.18, 1.15, 0.18,
          x + dx, 0.575,
          z + 3.4 + dz, wood
        );
      }
    }

    room.sign('魔法鋼琴', x, 5.2, z + 1, 4.5);

    room.interactables.push({
      name: '坐下彈鋼琴',
      position: new THREE.Vector3(x, 0, z + 3.4),
      action: {
        type: 'piano',
        seat: {
          x,
          y: 1.375,
          z: z + 3.4,
          yaw: 0
        },
        exit: {
          x: x + 2.5,
          y: 0,
          z: z + 4.5
        }
      }
    });
  }

  piano(0, -23);

  // 樂譜
  const sheetCanvas = document.createElement('canvas');
  sheetCanvas.width = 512;
  sheetCanvas.height = 640;

  const ctx = sheetCanvas.getContext('2d');

  ctx.fillStyle = '#f5e8ca';
  ctx.fillRect(0, 0, 512, 640);
  ctx.fillStyle = '#594737';
  ctx.font = '32px serif';
  ctx.textAlign = 'center';
  ctx.fillText('ARTOPIA MUSIC', 256, 55);

  for (let row = 0; row < 4; row++) {
    const y = 110 + row * 125;

    ctx.strokeStyle = '#786650';
    ctx.lineWidth = 2;

    for (let line = 0; line < 5; line++) {
      ctx.beginPath();
      ctx.moveTo(35, y + line * 12);
      ctx.lineTo(477, y + line * 12);
      ctx.stroke();
    }

    for (let i = 0; i < 7; i++) {
      const nx = 65 + i * 60;
      const ny = y + (i % 5) * 12;

      ctx.beginPath();
      ctx.ellipse(nx, ny, 8, 5, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(nx + 6, ny - 35, 2, 35);
    }
  }

  const sheetTexture = new THREE.CanvasTexture(sheetCanvas);
  sheetTexture.colorSpace = THREE.SRGBColorSpace;

  function musicStand(x, z) {

    mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 2.5, 12),
      darkWood, x, 1.25, z
    );

    mesh(
      new THREE.CylinderGeometry(0.55, 0.7, 0.12, 24),
      darkWood, x, 0.06, z
    );

    room.box(1.9, 1.5, 0.12, x, 2.6, z, wood);

    const sheet = new THREE.Mesh(
      new THREE.PlaneGeometry(1.65, 1.3),
      new THREE.MeshBasicMaterial({
        map: sheetTexture,
        side: THREE.DoubleSide
      })
    );

    sheet.position.set(x, 2.6, z + 0.075);
    group.add(sheet);
  }

  musicStand(-6, -20);
  musicStand(6, -20);
  musicStand(-17, -18);
  musicStand(17, -18);

  // 唱片機
  function recordPlayer(x, z) {

    room.box(4, 0.25, 2.6, x, 1.8, z, wood);

    for (const dx of [-1.7, 1.7]) {
      for (const dz of [-1, 1]) {
        room.box(
          0.25, 1.7, 0.25,
          x + dx, 0.85, z + dz, darkWood
        );
      }
    }

    room.box(2.8, 0.55, 2.2, x, 2.2, z, '#987253');

    const record = mesh(
      new THREE.CylinderGeometry(0.85, 0.85, 0.06, 48),
      '#282523', x - 0.3, 2.51, z
    );

    mesh(
      new THREE.CylinderGeometry(0.25, 0.25, 0.07, 32),
      '#b98775', x - 0.3, 2.52, z
    );

    const arm = room.box(
      0.09, 0.09, 1.3,
      x + 0.7, 2.65, z, gold
    );

    arm.rotation.y = -0.4;

    const colors = [
      '#849b7c', '#b4a3d0', '#bc8b78', '#7892a8'
    ];

    for (let i = 0; i < 4; i++) {
      const album = room.box(
        0.12, 1.1, 1.1,
        x + 1.6 + i * 0.15,
        2.5, z, colors[i]
      );
      album.rotation.z = -0.12;
    }

    room.interactables.push({
      name: '播放唱片',
      position: new THREE.Vector3(x, 0, z + 2),
      action: {
        type: 'lesson',
        target: 'listening'
      }
    });

    room.sign('復古唱片機', x, 4, z, 4);

    return record;
  }

  const record = recordPlayer(-19, -22);

  // 音樂海報
  function musicPoster(x, symbol, title, color) {

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 640;

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#79563e';
    ctx.fillRect(0, 0, 512, 640);

    ctx.fillStyle = '#f4e5c9';
    ctx.fillRect(22, 22, 468, 596);

    ctx.strokeStyle = '#b28d65';
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 40, 432, 560);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = color;
    ctx.font = '230px serif';
    ctx.fillText(symbol, 256, 270);

    ctx.fillStyle = '#594737';
    ctx.font = '42px monospace';
    ctx.fillText(title, 256, 500);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    const poster = new THREE.Mesh(
      new THREE.PlaneGeometry(3.5, 4.4),
      new THREE.MeshBasicMaterial({ map: texture })
    );

    poster.position.set(x, 4.3, -25.8);
    group.add(poster);
  }

  musicPoster(-10, '♫', 'Classical', '#849b7c');
  musicPoster(10, '♪', 'Jazz', '#b28d65');
  musicPoster(19, '♬', 'Pop & Rock', '#7895b2');

  // 長椅靠牆，面向中央
  createBench(room, group, -24.5, 8, Math.PI / 2);
  createBench(room, group, 24.5, 8, -Math.PI / 2);

  // 吊燈
  function lantern(x, z) {

    mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 1.5, 8),
      darkWood, x, 7.1, z
    );

    const lamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.6, 0.7, 24),
      new THREE.MeshStandardMaterial({
        color: '#ffe5b0',
        emissive: '#ffcc80',
        emissiveIntensity: 0.8
      })
    );

    lamp.position.set(x, 6, z);
    group.add(lamp);

    const light = new THREE.PointLight('#ffe0aa', 20, 18);
    light.position.set(x, 5.7, z);
    group.add(light);
  }

  lantern(-13, -10);
  lantern(13, -10);
  lantern(-13, 10);
  lantern(13, 10);

  // 學習任務
  const genres = room.station(
    '認識音樂曲風', -14, -8,
    { type: 'lesson', target: 'genres' }
  );

  const listening = room.station(
    '音樂欣賞', 0, -8,
    { type: 'lesson', target: 'listening' }
  );

  const instruments = room.station(
    '樂器辨識挑戰', 14, -8,
    { type: 'lesson', target: 'instruments' }
  );

  // 漂浮音符
  const notes = [];

  for (let i = 0; i < 8; i++) {

    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;

    const ctx = canvas.getContext('2d');

    ctx.font = '100px serif';
    ctx.fillStyle = '#e5c38a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(i % 2 ? '♪' : '♫', 64, 64);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    const note = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: texture,
        transparent: true
      })
    );

    note.scale.set(0.8, 0.8, 1);
    group.add(note);
    notes.push(note);
  }

  function update() {

    const time = performance.now() * 0.001;

    [genres, listening, instruments].forEach((gem, i) => {
      gem.rotation.y = time * 0.5;
      gem.position.y = 2 + Math.sin(time * 2 + i) * 0.15;
    });

    record.rotation.y = time * 0.5;

    notes.forEach((note, i) => {

      const angle =
        time * 0.5 + i / notes.length * Math.PI * 2;

      note.position.set(
        Math.cos(angle) * 4,
        5 + Math.sin(time + i) * 0.6,
        -21 + Math.sin(angle) * 1.5
      );
    });
  }

  return {
    interactables: room.interactables,
    update
  };
}
