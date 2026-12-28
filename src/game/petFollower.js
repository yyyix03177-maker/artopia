
import * as THREE from 'three';

import {
  getActivePet
} from '../systems/petManager.js';

export function createPetFollower(scene, player) {

  const follower = new THREE.Group();

  scene.add(follower);

  let currentId = null;
  let tail = null;
  let ears = [];
  let feet = [];
  let wings = [];

  const cream = '#fff4e4';
  const black = '#302820';
  const blush = '#edb5bf';

  function clearModel() {

    follower.traverse(object => {

      if (object.isMesh) {
        object.geometry.dispose();
        object.material.dispose();
      }

    });

    follower.clear();

    tail = null;
    ears = [];
    feet = [];
    wings = [];

  }

  function buildPet(pet) {

    clearModel();

    const color = pet.color;

    function part(
      geometry, color, x, y, z,
      parent = follower
    ) {

      const mesh = new THREE.Mesh(

        geometry,

        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.85
        })

      );

      mesh.position.set(x, y, z);
      parent.add(mesh);

      return mesh;

    }

    function oval(
      color, x, y, z,
      sx, sy, sz,
      parent = follower
    ) {

      const mesh = part(

        new THREE.SphereGeometry(1, 24, 16),

        color, x, y, z, parent

      );

      mesh.scale.set(sx, sy, sz);

      return mesh;

    }

    function face(y, z, spacing = 0.15) {

      for (const side of [-1, 1]) {

        oval(
          black,
          side * spacing, y, z,
          0.045, 0.065, 0.028
        );

        oval(
          blush,
          side * 0.29, y - 0.13, z - 0.07,
          0.075, 0.035, 0.025
        );

      }

    }

    function paws(color) {

      for (const side of [-1, 1]) {

        for (const z of [-0.24, 0.35]) {

          const foot = oval(

            color,

            side * 0.25, 0.14, z,

            0.16, 0.14, 0.20

          );

          feet.push(foot);

        }

      }

    }

    // =========================
    // Mimi：貓咪
    // =========================

    if (pet.id === 'cat') {

      oval(color,
        0, 0.43, -0.08,
        0.43, 0.37, 0.49);

      oval(color,
        0, 0.95, 0.17,
        0.53, 0.46, 0.45);

      oval(cream,
        0, 0.40, 0.31,
        0.26, 0.27, 0.12);

      for (const side of [-1, 1]) {

        const ear = part(

          new THREE.ConeGeometry(
            0.23, 0.43, 3
          ),

          color,
          side * 0.32, 1.36, 0.13

        );

        ear.rotation.z = -side * 0.15;

        ears.push(ear);

        const inner = part(

          new THREE.ConeGeometry(
            0.13, 0.26, 3
          ),

          blush,
          side * 0.32, 1.34, 0.24

        );

        inner.rotation.z = -side * 0.15;

      }

      face(0.98, 0.60);

      paws(color);

      tail = new THREE.Group();

      tail.position.set(0, 0.4, -0.45);
      follower.add(tail);

      const curve = new THREE.CatmullRomCurve3([

        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.08, 0.15, -0.2),
        new THREE.Vector3(0.14, 0.4, -0.25),
        new THREE.Vector3(0.12, 0.65, -0.2),
        new THREE.Vector3(0.02, 0.75, -0.12)

      ]);

      part(

        new THREE.TubeGeometry(
          curve, 24, 0.09, 12, false
        ),

        color, 0, 0, 0, tail

      );

      oval(color,
        0.02, 0.75, -0.12,
        0.09, 0.09, 0.09,
        tail);

    }

    // =========================
    // Momo：兔子
    // =========================

    else if (pet.id === 'rabbit') {

      oval(color,
        0, 0.43, 0,
        0.43, 0.39, 0.45);

      oval(color,
        0, 0.98, 0.14,
        0.5, 0.46, 0.43);

      oval(cream,
        0, 0.42, 0.37,
        0.26, 0.27, 0.1);

      for (const side of [-1, 1]) {

        const ear = new THREE.Group();

        ear.position.set(
          side * 0.22, 1.33, 0.1
        );

        follower.add(ear);

        oval(color,
          0, 0.36, 0,
          0.16, 0.46, 0.14,
          ear);

        oval(blush,
          0, 0.37, 0.115,
          0.09, 0.34, 0.04,
          ear);

        ear.rotation.z = -side * 0.15;

        ears.push(ear);

      }

      face(1.0, 0.55);

      paws(color);

      tail = oval(cream,
        0, 0.43, -0.45,
        0.23, 0.23, 0.23);

    }

    // =========================
    // Kuri：狐狸
    // =========================

    else if (pet.id === 'fox') {

      oval(color,
        0, 0.43, -0.06,
        0.4, 0.36, 0.5);

      oval(color,
        0, 0.95, 0.18,
        0.53, 0.44, 0.44);

      for (const side of [-1, 1]) {

        const ear = part(

          new THREE.ConeGeometry(
            0.24, 0.53, 3
          ),

          color,
          side * 0.33, 1.37, 0.12

        );

        ear.rotation.z = -side * 0.18;

        oval(cream,
          side * 0.24, 0.80, 0.47,
          0.26, 0.16, 0.13);

      }

      oval(cream,
        0, 0.43, 0.35,
        0.27, 0.28, 0.12);

      face(0.99, 0.60);

      paws('#ad775b');

      tail = new THREE.Group();

      tail.position.set(0, 0.45, -0.42);

      follower.add(tail);

      const fluffyTail = oval(color,
        0, 0.25, -0.38,
        0.25, 0.28, 0.55,
        tail);

      fluffyTail.rotation.x = 0.35;

      oval(cream,
        0, 0.39, -0.78,
        0.19, 0.22, 0.22,
        tail);

    }

    // =========================
    // Pingu：企鵝
    // =========================

    else if (pet.id === 'penguin') {

      const penguinColor = '#414957';

      // 圓滾滾的身體

      oval(penguinColor,
        0, 0.65, 0,
        0.46, 0.60, 0.42);

      // 白色肚子

      oval(cream,
        0, 0.60, 0.30,
        0.35, 0.43, 0.16);

      // 頭部

      oval(penguinColor,
        0, 1.14, 0.05,
        0.48, 0.40, 0.43);

      // 白色臉部

      oval(cream,
        0, 1.12, 0.34,
        0.37, 0.29, 0.17);

      face(1.17, 0.50, 0.14);

      // 小小黃色嘴巴

      oval('#e6b66e',
        0, 1.03, 0.51,
        0.10, 0.065, 0.09);

      for (const side of [-1, 1]) {

        // 翅膀

        const wing = new THREE.Group();

        wing.position.set(
          side * 0.4, 0.83, 0
        );

        follower.add(wing);

        oval(penguinColor,
          side * 0.06, -0.22, 0,
          0.13, 0.32, 0.15,
          wing);

        wing.rotation.z = side * 0.2;

        wings.push(wing);

        // 黃色小腳

        const foot = oval('#e6b66e',
          side * 0.19, 0.12, 0.19,
          0.18, 0.11, 0.25);

        feet.push(foot);

      }

      // 淡藍色圍巾

      const scarf = part(

        new THREE.TorusGeometry(
          0.35, 0.07, 12, 40
        ),

        color,
        0, 0.91, 0.02

      );

      scarf.rotation.x = Math.PI / 2;

      const scarfTail = part(

        new THREE.BoxGeometry(
          0.15, 0.29, 0.06
        ),

        color,
        0.23, 0.77, 0.35

      );

      scarfTail.rotation.z = -0.15;

    }

    // =========================
    // Pudding：奶油狗狗
    // =========================

    else if (pet.id === 'dog') {

      const earColor = '#ad805f';

      oval(color,
        0, 0.42, -0.1,
        0.43, 0.36, 0.54);

      oval(color,
        0, 0.95, 0.20,
        0.53, 0.46, 0.46);

      // 奶油色臉部

      oval(cream,
        0, 0.85, 0.53,
        0.28, 0.21, 0.16);

      // 垂耳

      for (const side of [-1, 1]) {

        const ear = new THREE.Group();

        ear.position.set(
          side * 0.44, 1.13, 0.12
        );

        follower.add(ear);

        oval(earColor,
          side * 0.08, -0.20, 0,
          0.17, 0.35, 0.19,
          ear);

        ear.rotation.z = side * 0.15;

        ears.push(ear);

      }

      face(1.01, 0.63);

      oval('#584333',
        0, 0.90, 0.68,
        0.075, 0.05, 0.035);

      paws(color);

      // 紫色項圈

      const collar = part(

        new THREE.TorusGeometry(
          0.32, 0.055, 12, 40
        ),

        '#a397cf',
        0, 0.67, 0.12

      );

      collar.rotation.x = Math.PI / 2;

      oval('#e8c17b',
        0, 0.60, 0.47,
        0.08, 0.08, 0.035);

      // 搖尾巴

      tail = new THREE.Group();

      tail.position.set(
        0, 0.43, -0.52
      );

      follower.add(tail);

      const dogTail = oval(color,
        0, 0.21, -0.18,
        0.12, 0.32, 0.13,
        tail);

      dogTail.rotation.x = -0.65;

    }

    // =========================
    // Dino：小恐龍
    // =========================

    else if (pet.id === 'dinosaur') {

      const spikeColor = '#72946d';

      // 圓圓的身體

      oval(color,
        0, 0.47, -0.13,
        0.46, 0.43, 0.56);

      // 奶油色肚子

      oval(cream,
        0, 0.43, 0.30,
        0.30, 0.32, 0.16);

      // 短脖子

      oval(color,
        0, 0.91, 0.17,
        0.27, 0.43, 0.28);

      // 大頭

      oval(color,
        0, 1.24, 0.27,
        0.46, 0.40, 0.45);

      face(1.28, 0.69, 0.14);

      // 小手

      for (const side of [-1, 1]) {

        const arm = oval(color,
          side * 0.39, 0.69, 0.25,
          0.13, 0.22, 0.14);

        arm.rotation.z = side * 0.3;

        const foot = oval(color,
          side * 0.26, 0.14, 0.15,
          0.21, 0.17, 0.26);

        feet.push(foot);

      }

      // 圓形背刺

      const spikes = [

        [0, 1.59, 0.12],
        [0, 1.42, -0.12],
        [0, 1.16, -0.30],
        [0, 0.91, -0.45],
        [0, 0.74, -0.58]

      ];

      spikes.forEach(([x, y, z]) => {

        oval(spikeColor,
          x, y, z,
          0.105, 0.16, 0.13);

      });

      // 小恐龍尾巴

      tail = new THREE.Group();

      tail.position.set(
        0, 0.38, -0.53
      );

      follower.add(tail);

      const dinoTail = oval(color,
        0, 0.02, -0.28,
        0.22, 0.20, 0.44,
        tail);

      dinoTail.rotation.x = 0.12;

      oval(color,
        0, 0.08, -0.60,
        0.12, 0.12, 0.22,
        tail);

      oval(spikeColor,
        0, 0.18, -0.22,
        0.09, 0.12, 0.12,
        tail);

      oval(spikeColor,
        0, 0.18, -0.48,
        0.07, 0.10, 0.10,
        tail);

    }

  }

  // =========================
  // 跟隨與動畫
  // =========================

  function update() {

    const pet = getActivePet();

    if (!pet) {

      follower.visible = false;
      return;

    }

    follower.visible = true;

    if (currentId !== pet.id) {

      currentId = pet.id;

      buildPet(pet);

      follower.position.copy(
        player.position
      );

    }

    const time = performance.now() * 0.001;

    const offset = new THREE.Vector3(
      1.6, 0, 2.2
    );

    offset.applyAxisAngle(

      new THREE.Vector3(0, 1, 0),

      player.rotation.y

    );

    const target = player.position
      .clone()
      .add(offset);

    target.x = THREE.MathUtils.clamp(
      target.x, -25, 25
    );

    target.z = THREE.MathUtils.clamp(
      target.z, -25, 25
    );

    target.y = 0;

    const distance =
      follower.position.distanceTo(target);

    const moving = distance > 0.15;

    // 各種精靈的移動方式

    if (moving) {

      if (pet.id === 'rabbit') {

        target.y =
          Math.abs(Math.sin(time * 9)) * 0.23;

      } else if (pet.id === 'penguin') {

        target.y =
          Math.abs(Math.sin(time * 7)) * 0.035;

      } else {

        target.y =
          Math.abs(Math.sin(time * 8)) * 0.08;

      }

    }

    if (distance > 10) {

      follower.position.copy(target);

    } else {

      follower.position.lerp(target, 0.08);

    }

    follower.rotation.y =
      player.rotation.y + Math.PI;

    // 企鵝左右搖晃

    follower.rotation.z =

      pet.id === 'penguin' && moving

        ? Math.sin(time * 8) * 0.12

        : 0;

    // 呼吸動畫

    follower.scale.set(
      1,
      1 + Math.sin(time * 2.5) * 0.018,
      1
    );

    // 尾巴動畫

    if (tail) {

      tail.rotation.y =

        Math.sin(
          time * (pet.id === 'dog' ? 8 : 3)
        ) * (pet.id === 'dog' ? 0.6 : 0.25);

    }

    // 耳朵動畫

    ears.forEach((ear, i) => {

      const side = i === 0 ? -1 : 1;

      const base =
        pet.id === 'dog'
          ? side * 0.15
          : -side * 0.15;

      ear.rotation.z =

        base +

        Math.sin(time * 5 + i) *
        (moving ? 0.08 : 0.025);

    });

    // 腳步動畫

    feet.forEach((foot, i) => {

      foot.rotation.x = moving

        ? Math.sin(
            time * 9 + i * Math.PI
          ) * 0.25

        : 0;

    });

    // 企鵝翅膀動畫

    wings.forEach((wing, i) => {

      const side = i === 0 ? -1 : 1;

      wing.rotation.z =

        side * 0.2 +

        Math.sin(time * 6 + i) *
        (moving ? 0.15 : 0.035);

    });

  }

  return { update };

}
