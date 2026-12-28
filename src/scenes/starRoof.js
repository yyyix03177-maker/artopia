
import * as THREE from 'three';

export function createStarRoof(group) {

  const roof = new THREE.Group();
  group.add(roof);

  // 星空背景

  const canvas = document.createElement('canvas');

  canvas.width = 2048;
  canvas.height = 2048;

  const ctx = canvas.getContext('2d');

  const gradient = ctx.createLinearGradient(
    0, 0, 2048, 2048
  );

  gradient.addColorStop(0, '#10172f');
  gradient.addColorStop(0.5, '#292747');
  gradient.addColorStop(1, '#171e3b');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 2048, 2048);

  // 淡紫色星雲

  for (let i = 0; i < 12; i++) {

    const x = Math.random() * 2048;
    const y = Math.random() * 2048;

    const cloud = ctx.createRadialGradient(
      x, y, 0,
      x, y, 350
    );

    cloud.addColorStop(
      0, 'rgba(150,120,200,0.13)'
    );

    cloud.addColorStop(
      1, 'rgba(150,120,200,0)'
    );

    ctx.fillStyle = cloud;
    ctx.fillRect(0, 0, 2048, 2048);

  }

  // 遠方的小星星

  for (let i = 0; i < 650; i++) {

    const x = Math.random() * 2048;
    const y = Math.random() * 2048;
    const size = Math.random() * 2.5 + 0.5;

    ctx.globalAlpha =
      Math.random() * 0.7 + 0.3;

    ctx.fillStyle = '#fff3dc';

    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();

  }

  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;

  const sky = new THREE.Mesh(

    new THREE.PlaneGeometry(54, 54),

    new THREE.MeshBasicMaterial({
      map: texture,
      side: THREE.DoubleSide
    })

  );

  sky.rotation.x = Math.PI / 2;
  sky.position.y = 9.5;

  roof.add(sky);

  // 半透明玻璃

  const glass = new THREE.Mesh(

    new THREE.PlaneGeometry(53, 53),

    new THREE.MeshPhysicalMaterial({

      color: '#b6c6ed',
      transparent: true,
      opacity: 0.09,
      roughness: 0.15,
      metalness: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false

    })

  );

  glass.rotation.x = Math.PI / 2;
  glass.position.y = 8.05;

  roof.add(glass);

  // 木質玻璃窗框

  const woodMaterial =
    new THREE.MeshStandardMaterial({

      color: '#89664d',
      roughness: 0.9

    });

  function beam(w, h, d, x, y, z) {

    const object = new THREE.Mesh(

      new THREE.BoxGeometry(w, h, d),

      woodMaterial

    );

    object.position.set(x, y, z);

    roof.add(object);

  }

  for (let i = -27; i <= 27; i += 9) {

    beam(0.22, 0.3, 54, i, 8, 0);

    beam(54, 0.3, 0.22, 0, 8, i);

  }

  // 閃爍的星星

  const stars = [];

  for (let i = 0; i < 85; i++) {

    const material =
      new THREE.MeshBasicMaterial({

        color: i % 3 === 0
          ? '#ffe5b5'
          : '#e1e5ff',

        transparent: true,
        opacity: 0.8,
        depthWrite: false

      });

    const star = new THREE.Mesh(

      new THREE.SphereGeometry(
        Math.random() * 0.045 + 0.025,
        8, 8
      ),

      material

    );

    star.position.set(

      (Math.random() - 0.5) * 52,

      8.8,

      (Math.random() - 0.5) * 52

    );

    roof.add(star);

    stars.push({
      object: star,
      phase: Math.random() * Math.PI * 2
    });

  }

  function update() {

    const time = performance.now() * 0.001;

    stars.forEach(star => {

      star.object.material.opacity =

        0.55 +

        Math.sin(
          time * 1.8 + star.phase
        ) * 0.4;

    });

  }

  return { update };

}
