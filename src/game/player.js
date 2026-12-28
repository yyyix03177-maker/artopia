
import * as THREE from 'three';

import { GLTFLoader } from
  'three/addons/loaders/GLTFLoader.js';

import { OBJLoader } from
  'three/addons/loaders/OBJLoader.js';

import { MTLLoader } from
  'three/addons/loaders/MTLLoader.js';

import { createMobileControls } from
  './mobileControls.js';

export function createPlayer(scene, camera) {

  const player = new THREE.Group();
  const character = new THREE.Group();
  const modelGroup = new THREE.Group();

  player.add(character);
  character.add(modelGroup);
  scene.add(player);

  // =========================
  // 模型設定
  // =========================

  const MODEL_HEIGHT = 2.8;
  const MODEL_ROTATION = Math.PI;

  const modelPath =
    `${import.meta.env.BASE_URL}models/`;

  const bones = {};
  const rest = {};
  const worldRest = {};

  const AXIS_X = new THREE.Vector3(1, 0, 0);
  const AXIS_Y = new THREE.Vector3(0, 1, 0);
  const AXIS_Z = new THREE.Vector3(0, 0, 1);

  let modelLoaded = false;
  let rigged = false;

  // =========================
  // 模型大小與位置
  // =========================

  function prepareModel(model) {

    model.updateMatrixWorld(true);

    const box = new THREE.Box3()
      .setFromObject(model);

    const size = box.getSize(
      new THREE.Vector3()
    );

    const center = box.getCenter(
      new THREE.Vector3()
    );

    const scale = MODEL_HEIGHT / size.y;

    model.scale.multiplyScalar(scale);

    model.position.multiplyScalar(scale);

    model.position.sub(
      new THREE.Vector3(
        center.x * scale,
        box.min.y * scale,
        center.z * scale
      )
    );

    model.traverse(object => {

      if (object.isMesh) {

        object.castShadow = true;
        object.receiveShadow = true;

      }

      if (object.isSkinnedMesh) {

        object.frustumCulled = false;

      }

    });

    modelGroup.add(model);

    modelGroup.rotation.y = MODEL_ROTATION;

    modelLoaded = true;

  }

  // =========================
  // 備用 OBJ 模型
  // =========================

  function loadFallbackModel() {

    rigged = false;

    const mtlLoader = new MTLLoader();

    mtlLoader.setPath(modelPath);
    mtlLoader.setResourcePath(modelPath);

    mtlLoader.load(

      'witch.mtl',

      materials => {

        materials.preload();

        const objLoader = new OBJLoader();

        objLoader.setMaterials(materials);
        objLoader.setPath(modelPath);

        objLoader.load(

          'witch.obj',

          model => {

            prepareModel(model);

            console.log(
              'ARTOPIA 備用 OBJ 模型載入成功'
            );

          },

          undefined,

          error => console.error(
            'OBJ 載入失敗', error
          )

        );

      },

      undefined,

      error => console.error(
        'MTL 載入失敗', error
      )

    );

  }

  // =========================
  // 載入骨架 GLB 模型
  // =========================

  const gltfLoader = new GLTFLoader();

  gltfLoader.load(

    modelPath + 'witch_rigged.glb',

    gltf => {

      const model = gltf.scene;

      prepareModel(model);

      player.updateMatrixWorld(true);

      const groupQuaternion =
        modelGroup.getWorldQuaternion(
          new THREE.Quaternion()
        );

      const inverseGroup =
        groupQuaternion.clone().invert();

      model.traverse(object => {

        if (object.isBone) {

          bones[object.name] = object;

          rest[object.name] =
            object.quaternion.clone();

          worldRest[object.name] =
            inverseGroup.clone().multiply(

              object.getWorldQuaternion(
                new THREE.Quaternion()
              )

            );

        }

      });

      rigged =
        Object.keys(bones).length > 0;

      console.log(
        'ARTOPIA 骨架模型載入成功！',
        Object.keys(bones)
      );

    },

    undefined,

    error => {

      console.error(
        'GLB 載入失敗，切換備用模型',
        error
      );

      loadFallbackModel();

    }

  );

  // =========================
  // 骨架控制
  // =========================

  function resetBones() {

    for (const name in bones) {

      bones[name].quaternion.copy(
        rest[name]
      );

    }

  }

  function rotateBone(name, axis, angle) {

    name = name.replace(/\./g, '');

    if (name === 'Head') {

      name = 'head';

    }

    const bone = bones[name];

    if (!bone) return;

    const localAxis = axis.clone()

      .applyQuaternion(

        worldRest[name].clone().invert()

      )

      .normalize();

    const rotation = new THREE.Quaternion()

      .setFromAxisAngle(localAxis, angle);

    bone.quaternion.multiply(rotation);

  }

  function resetPose() {

    character.position.set(0, 0, 0);
    character.rotation.set(0, 0, 0);
    character.scale.set(1, 1, 1);

    modelGroup.position.set(0, 0, 0);

    modelGroup.rotation.set(
      0,
      MODEL_ROTATION,
      0
    );

    resetBones();

  }

  // =========================
  // 操作系統
  // =========================

  const keys = {};

  let yaw = 0;
  let pitch = 0;

  let firstPerson = false;
  let frontView = false;

  let seated = false;
  let seatMode = null;
  let seatYaw = 0;
  let exitPosition = null;

  let previousView = false;
  let previousFrontView = false;

  function clearKeys() {

    Object.keys(keys).forEach(key => {

      keys[key] = false;

    });

  }

  function panelIsOpen() {

    const panel =
      document.getElementById('game-panel');

    return panel &&
      getComputedStyle(panel).display !== 'none';

  }

  function storyIsOpen() {

    return Boolean(
      document.querySelector('.story-overlay')
    );

  }

  window.addEventListener('keydown', event => {

    if (
      seated ||
      panelIsOpen() ||
      storyIsOpen() ||
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement ||
      event.target?.isContentEditable
    ) return;

    keys[event.code] = true;

    if (
      event.code === 'KeyC' &&
      !event.repeat
    ) {

      firstPerson = false;
      frontView = !frontView;

    }

    if (
      event.code === 'KeyV' &&
      !event.repeat
    ) {

      firstPerson = !firstPerson;
      frontView = false;

    }

  });

  window.addEventListener('keyup', event => {

    keys[event.code] = false;

  });

  window.addEventListener('blur', clearKeys);

  // =========================
  // 滑鼠控制
  // =========================

  const canvas =
    document.querySelector('canvas');

  canvas?.addEventListener('click', () => {

    if (
      seatMode === 'piano' ||
      panelIsOpen() ||
      storyIsOpen()
    ) return;

    if (
      matchMedia('(pointer: fine)').matches &&
      canvas.requestPointerLock
    ) {

      try {

        const result =
          canvas.requestPointerLock();

        result?.catch?.(() => {});

      } catch {}

    }

  });

  document.addEventListener(

    'mousemove',

    event => {

      if (
        seatMode === 'piano' ||
        panelIsOpen() ||
        storyIsOpen() ||
        document.pointerLockElement !== canvas
      ) return;

      yaw -= event.movementX * 0.002;

      pitch -= event.movementY * 0.002;

      pitch = THREE.MathUtils.clamp(
        pitch, -1.2, 1.2
      );

    }

  );

  // =========================
  // 待機動畫
  // =========================

  function idleAnimation(time) {

    character.position.y =
      Math.sin(time * 2) * 0.008;

    character.scale.y =
      1 + Math.sin(time * 2) * 0.003;

    if (rigged) {

      rotateBone(
        'head',
        AXIS_Z,
        Math.sin(time) * 0.015
      );

      rotateBone(
        'Spine',
        AXIS_X,
        Math.sin(time * 2) * 0.008
      );

    }

  }

  // =========================
  // 走路動畫
  // =========================

  let walkPhase = 0;

  function walkAnimation(delta) {

    walkPhase += delta * 10;

    const phase = walkPhase;

    const swing =
      Math.sin(phase) * 0.38;

    character.position.y =
      Math.abs(Math.sin(phase)) * 0.035;

    if (rigged) {

      rotateBone(
        'ThighR', AXIS_X, swing
      );

      rotateBone(
        'ThighL', AXIS_X, -swing
      );

      rotateBone(
        'ShinR',
        AXIS_X,
        Math.max(0, -Math.sin(phase)) * 0.28
      );

      rotateBone(
        'ShinL',
        AXIS_X,
        Math.max(0, Math.sin(phase)) * 0.28
      );

      rotateBone(
        'UpperArmR',
        AXIS_X,
        -swing * 0.55
      );

      rotateBone(
        'UpperArmL',
        AXIS_X,
        swing * 0.55
      );

      rotateBone(
        'Spine',
        AXIS_Y,
        Math.sin(phase) * 0.025
      );

    } else {

      character.position.y =
        Math.abs(Math.sin(phase)) * 0.065;

      character.rotation.z =
        Math.sin(phase) * 0.025;

      character.rotation.x = -0.025;

    }

  }

  // =========================
  // 坐下動畫
  // =========================

  function sittingAnimation(time) {

  character.position.y =
    -0.4 + Math.sin(time * 2) * 0.008;

  if (!rigged) return;

  rotateBone(
    'ThighR', AXIS_X, 1.4
  );

  rotateBone(
    'ThighL', AXIS_X, 1.4
  );

  rotateBone(
    'ShinR', AXIS_X, -1.4
  );

  rotateBone(
    'ShinL', AXIS_X, -1.4
  );

  rotateBone(
    'head',
    AXIS_Z,
    Math.sin(time * 1.5) * 0.015
  );

}

  // =========================
  // 彈鋼琴動畫
  // =========================

  function pianoAnimation(time) {

    sittingAnimation(time);

    if (rigged) {

      rotateBone(
        'UpperArmR', AXIS_X, -0.65
      );

      rotateBone(
        'UpperArmL', AXIS_X, -0.65
      );

      rotateBone(
        'ForearmR',
        AXIS_X,
        -0.45 + Math.sin(time * 9) * 0.09
      );

      rotateBone(
        'ForearmL',
        AXIS_X,
        -0.45 + Math.cos(time * 9) * 0.09
      );

      rotateBone(
        'head',
        AXIS_X,
        0.08 + Math.sin(time * 2) * 0.02
      );

    } else {

      character.rotation.x =
        0.035 + Math.sin(time * 3) * 0.025;

      character.rotation.z =
        Math.sin(time * 2) * 0.015;

    }

  }

  // =========================
  // 長椅與鋼琴互動
  // =========================

  function sit(seat, exit, mode) {

    if (seated) return;

    clearKeys();

    seated = true;
    seatMode = mode;
    exitPosition = exit;

    previousView = firstPerson;
    previousFrontView = frontView;

    firstPerson = false;
    frontView = false;

    document.exitPointerLock?.();

    player.position.set(
      seat.x,
      seat.y,
      seat.z
    );

    seatYaw = seat.yaw ?? 0;

    yaw = seatYaw;
    pitch = 0;

    resetPose();

    if (mode === 'piano') {

      pianoAnimation(
        performance.now() * 0.001
      );

    } else {

      sittingAnimation(
        performance.now() * 0.001
      );

    }

    character.visible = true;

    updateCamera();

  }

  function standUp() {

    if (!seated) return;

    seated = false;
    seatMode = null;

    if (exitPosition) {

      player.position.set(
        exitPosition.x,
        exitPosition.y,
        exitPosition.z
      );

    }

    exitPosition = null;

    firstPerson = previousView;
    frontView = previousFrontView;

    resetPose();
    clearKeys();
    updateCamera();

  }

  player.userData.sitAtPiano =
    (seat, exit) => {

      sit(seat, exit, 'piano');

    };

  player.userData.sitOnBench =
    (seat, exit) => {

      sit(seat, exit, 'bench');

    };

  player.userData.standUp = standUp;

  player.userData.isSeated = () => seated;

  // =========================
  // 攝影機
  // =========================

  function updateCamera() {

    player.rotation.y =
      seated ? seatYaw : yaw;

    // 鋼琴視角

    if (seatMode === 'piano') {

      character.visible = true;

      camera.position.set(
        player.position.x + 4,
        player.position.y + 3.2,
        player.position.z + 5
      );

      camera.lookAt(
        player.position.x,
        player.position.y + 0.7,
        player.position.z - 1
      );

      return;

    }

    // 長椅視角

    if (seatMode === 'bench') {

      character.visible = true;

      const offset = new THREE.Vector3(

        Math.sin(yaw + Math.PI) * 4,

        2.2 - Math.sin(pitch) * 1.5,

        Math.cos(yaw + Math.PI) * 4

      );

      camera.position
        .copy(player.position)
        .add(offset);

      camera.position.x =
        THREE.MathUtils.clamp(
          camera.position.x,
          -25.5,
          25.5
        );

      camera.position.z =
        THREE.MathUtils.clamp(
          camera.position.z,
          -25.5,
          25.5
        );

      camera.lookAt(
        player.position.x,
        player.position.y + 0.8,
        player.position.z
      );

      return;

    }

    // 第一人稱

    if (firstPerson) {

      character.visible = false;

      camera.position.copy(
        player.position
      );

      camera.position.y += 1.8;

      camera.rotation.order = 'YXZ';

      camera.rotation.set(
        pitch,
        yaw,
        0
      );

    } else {

      // 第三人稱

      character.visible = true;

      const offset = new THREE.Vector3(

        0,

        frontView
          ? 2.2
          : 3.3 - Math.sin(pitch) * 2.5,

        frontView
          ? -3.5
          : 6

      );

      offset.applyAxisAngle(
        AXIS_Y,
        yaw
      );

      camera.position
        .copy(player.position)
        .add(offset);

      camera.position.x =
        THREE.MathUtils.clamp(
          camera.position.x,
          -25.5,
          25.5
        );

      camera.position.z =
        THREE.MathUtils.clamp(
          camera.position.z,
          -25.5,
          25.5
        );

      camera.lookAt(
        player.position.x,
        player.position.y + 1.3,
        player.position.z
      );

    }

  }

  // =========================
  // 遊戲更新
  // =========================

  let previousTime = performance.now();

  function update() {

    const now = performance.now();

    const time = now * 0.001;

    const delta = Math.min(

      (now - previousTime) / 1000,

      0.05

    );

    previousTime = now;

    resetPose();

    // 彈鋼琴

    if (seatMode === 'piano') {

      pianoAnimation(time);

      updateCamera();

      return;

    }

    // 長椅休息

    if (seatMode === 'bench') {

      sittingAnimation(time);

      updateCamera();

      return;

    }

    // 開啟介面時停止移動

    if (
      panelIsOpen() ||
      storyIsOpen()
    ) {

      clearKeys();

      idleAnimation(time);

      updateCamera();

      return;

    }

    const direction =
      new THREE.Vector3();

    if (
      keys.KeyW || keys.ArrowUp
    ) direction.z -= 1;

    if (
      keys.KeyS || keys.ArrowDown
    ) direction.z += 1;

    if (
      keys.KeyA || keys.ArrowLeft
    ) direction.x -= 1;

    if (
      keys.KeyD || keys.ArrowRight
    ) direction.x += 1;

    const moving =
      direction.lengthSq() > 0;

    if (moving) {

      direction.normalize();

      // 讓角色朝向實際移動方向

      const moveAngle = Math.atan2(

        -direction.x,

        -direction.z

      );

      character.rotation.y = moveAngle;

      direction.applyAxisAngle(
        AXIS_Y,
        yaw
      );

      const speed = 7;

      player.position.addScaledVector(

        direction,

        speed * delta

      );

      walkAnimation(delta);

    } else {

      walkPhase = 0;

      idleAnimation(time);

    }

    // 防止走出房間

    player.position.x =
      THREE.MathUtils.clamp(
        player.position.x,
        -26,
        26
      );

    player.position.z =
      THREE.MathUtils.clamp(
        player.position.z,
        -26,
        26
      );

    updateCamera();

  }

  resetPose();

  updateCamera();

  // =========================
  // 手機觸控操作
  // =========================

  createMobileControls({

    keys,

    canMove: () => {

      return (

        !seated &&

        !panelIsOpen() &&

        !storyIsOpen()

      );

    },

    onLook: (dx, dy) => {

      yaw -= dx * 0.005;

      pitch -= dy * 0.005;

      pitch = THREE.MathUtils.clamp(
        pitch,
        -1.2,
        1.2
      );

    }

  });

  return {

    player,

    update

  };

}
