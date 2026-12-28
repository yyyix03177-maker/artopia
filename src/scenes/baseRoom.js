
import * as THREE from 'three';

export function createBaseRoom(group, config) {

  const interactables = [];
  const loader = new THREE.TextureLoader();
  const base = import.meta.env.BASE_URL;

  function loadTexture(file, repeatX = 1, repeatY = 1) {

    const texture = loader.load(
      `${base}textures/${file}`
    );

    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
    texture.anisotropy = 4;

    return texture;
  }

  const woodTexture = loadTexture('wood.jpg', 12, 12);
  const wallTexture = loadTexture('wall.jpg', 6, 1);
  const stoneTexture = loadTexture('stone.jpg', 3, 1);
  const carpetTexture = loadTexture('carpet.jpg');

  // 共用物件
  function box(w, h, d, x, y, z, color, texture = null) {

    const object = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({
        color: texture ? '#ffffff' : color,
        map: texture,
        roughness: 1,
        metalness: 0
      })
    );

    object.position.set(x, y, z);
    group.add(object);

    return object;
  }

  // 木質地板
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 54),
    new THREE.MeshStandardMaterial({
      map: woodTexture,
      roughness: 1
    })
  );

  floor.rotation.x = -Math.PI / 2;
  group.add(floor);

  // 手繪牆壁
  box(54, 8, 0.5, 0, 4, -27, '#ffffff', wallTexture);
  box(54, 8, 0.5, 0, 4, 27, '#ffffff', wallTexture);
  box(0.5, 8, 54, -27, 4, 0, '#ffffff', wallTexture);
  box(0.5, 8, 54, 27, 4, 0, '#ffffff', wallTexture);

  // 牆壁下方木質裝飾
  for (const z of [-26.6, 26.6]) {

    box(54, 1.3, 0.25, 0, 0.65, z, '#89664d');
    box(54, 0.15, 0.35, 0, 1.35, z, '#b18a62');

  }

  for (const x of [-26.6, 26.6]) {

    box(0.25, 1.3, 54, x, 0.65, 0, '#89664d');
    box(0.35, 0.15, 54, x, 1.35, 0, '#b18a62');

  }

  // 木質牆面支柱
  for (let i = -24; i <= 24; i += 8) {

    box(0.55, 8, 0.55, i, 4, -26.5, '#987253');
    box(0.55, 8, 0.55, i, 4, 26.5, '#987253');

    box(0.55, 8, 0.55, -26.5, 4, i, '#987253');
    box(0.55, 8, 0.55, 26.5, 4, i, '#987253');

  }

  // 暖色照明
  const light = new THREE.PointLight(
    '#ffe4b5',
    65,
    50
  );

  light.position.set(0, 6, 0);
  group.add(light);

  // 英文名稱
  const englishNames = {
    'ARTOPIA 中央大廳': 'ARTOPIA',
    '音樂殿堂': 'Music Hall',
    '藝術畫廊': 'Art Gallery',
    '色彩實驗室': 'Color Studio',
    '知識挑戰館': 'Knowledge Hall',
    '精靈小屋': 'Fairy Cottage',
    '返回中央大廳': 'Return to Lobby',
    '新手引導': 'Welcome, Apprentice'
  };

  // 像素風招牌
  function sign(text, x, y, z, width = 8, fixed = false) {

    const canvas = document.createElement('canvas');

    canvas.width = 1024;
    canvas.height = 320;

    const ctx = canvas.getContext('2d');

    function drawSign() {

      ctx.clearRect(0, 0, 1024, 320);

      // 外框
      ctx.fillStyle = '#b28d65';
      ctx.fillRect(30, 10, 964, 300);
      ctx.fillRect(10, 30, 1004, 260);

      // 深色木板
      ctx.fillStyle = '#594737';
      ctx.fillRect(48, 28, 928, 264);
      ctx.fillRect(28, 48, 968, 224);

      // 金色細框
      ctx.strokeStyle = '#e5c38a';
      ctx.lineWidth = 5;
      ctx.strokeRect(58, 48, 908, 224);

      // 中文標題
      ctx.fillStyle = '#fff0d2';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '100px "Cubic11", monospace';

      ctx.fillText(
        text,
        512,
        englishNames[text] ? 120 : 160,
        870
      );

      // 英文副標題
      if (englishNames[text]) {

        ctx.font = '42px "Cubic11", monospace';
        ctx.fillStyle = '#e5c38a';

        ctx.fillText(
          englishNames[text],
          512,
          220,
          870
        );

      }

    }

    drawSign();

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    // 等待像素字體載入
    if (document.fonts) {

      document.fonts.load(
        '100px "Cubic11"',
        text
      ).then(() => {

        drawSign();
        texture.needsUpdate = true;

      }).catch(() => {});

    }

    let board;

    if (fixed) {

      board = new THREE.Mesh(
        new THREE.PlaneGeometry(
          width,
          width * 0.3125
        ),
        new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          alphaTest: 0.05
        })
      );

    } else {

      board = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: texture,
          transparent: true
        })
      );

      board.scale.set(
        width,
        width * 0.3125,
        1
      );

    }

    board.position.set(x, y, z);
    group.add(board);

    return board;
  }

  // 房間主招牌
  if (config.name !== 'ARTOPIA 中央大廳') {

    sign(
    config.name,
    0, 6, -25.9,
    12,
    true
  );

  }

  // 學習及互動站
  function station(name, x, z, action) {

    box(
      4, 0.8, 3,
      x, 0.4, z,
      '#ffffff',
      stoneTexture
    );

    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.65),
      new THREE.MeshStandardMaterial({
        color: config.accent,
        emissive: config.accent,
        emissiveIntensity: 0.35,
        roughness: 0.4
      })
    );

    gem.position.set(x, 2, z);
    group.add(gem);

    sign(name, x, 3.5, z, 6);

    interactables.push({
      name,
      position: new THREE.Vector3(x, 0, z),
      action
    });

    return gem;
  }

  // 手繪地毯
  function carpet(x, z, width = 12, depth = 8) {

    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(width, depth),
      new THREE.MeshStandardMaterial({
        map: carpetTexture,
        roughness: 1
      })
    );

    rug.rotation.x = -Math.PI / 2;
    rug.position.set(x, 0.025, z);

    group.add(rug);

    return rug;
  }

  // 返回中央大廳
  if (config.name !== 'ARTOPIA 中央大廳') {

    station(
      '返回中央大廳',
      0,
      22,
      {
        type: 'scene',
        target: 'lobby'
      }
    );

  }

  return {
    interactables,
    station,
    sign,
    box,
    carpet,
    textures: {
      wood: woodTexture,
      wall: wallTexture,
      stone: stoneTexture,
      carpet: carpetTexture
    }
  };
}
