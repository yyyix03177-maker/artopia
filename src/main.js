import * as THREE from 'three';
import './style.css';

import { createWorld } from './game/world.js';
import { createPlayer } from './game/player.js';
import { createInteraction } from './game/interaction.js';
import { createPetFollower } from './game/petFollower.js';

import { playOpeningStory } from './ui/story.js';
import { createSceneManager } from './systems/sceneManager.js';

import { createMusicRoom } from './scenes/music.js';
import { createGalleryRoom } from './scenes/gallery.js';
import { createColorRoom } from './scenes/color.js';
import { createQuizRoom } from './scenes/quiz.js';
import { createPetRoom } from './scenes/pet.js';

const scene = new THREE.Scene();

scene.background =
  new THREE.Color('#17172e');

scene.fog =
  new THREE.Fog('#17172e', 35, 90);

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(
  window.innerWidth,
  window.innerHeight
);

renderer.setPixelRatio(
  Math.min(window.devicePixelRatio, 2)
);

document.body.appendChild(
  renderer.domElement
);

// 照明
const ambientLight = new THREE.AmbientLight(
  0xffffff,
  1.8
);

scene.add(ambientLight);

const directionalLight =
  new THREE.DirectionalLight(
    0xffffff,
    2
  );

directionalLight.position.set(
  10, 20, 10
);

scene.add(directionalLight);

// 玩家
const {
  player,
  update: updatePlayer
} = createPlayer(scene, camera);

// 場景管理
const sceneManager =
  createSceneManager(scene, player);

sceneManager.register(
  'lobby',
  createWorld
);

sceneManager.register(
  'music',
  createMusicRoom
);

sceneManager.register(
  'gallery',
  createGalleryRoom
);

sceneManager.register(
  'color',
  createColorRoom
);

sceneManager.register(
  'quiz',
  createQuizRoom
);

sceneManager.register(
  'pet',
  createPetRoom
);

sceneManager.goTo('lobby');

// 互動系統
const interaction =
  createInteraction(
    sceneManager,
    player
  );

// 精靈跟隨
const petFollower =
  createPetFollower(scene, player);

let started = false;

const startButton =
  document.getElementById('start-button');

const startScreen =
  document.getElementById('start-screen');

startButton.addEventListener('click', () => {

  startScreen.style.display = 'none';

  playOpeningStory(() => {

    started = true;

    // 開場故事結束後啟用背包與地圖
    interaction.enableMenus();

  });

});

// 遊戲更新
function animate() {

  requestAnimationFrame(animate);

  sceneManager.update();

  if (started) {

    const storyOpen = Boolean(
      document.querySelector('.story-overlay')
    );

    // 開啟背包或地圖時停止角色操作
    if (
      !interaction.isMenuOpen() &&
      !storyOpen
    ) {

      updatePlayer();

    }

    interaction.update();

    petFollower.update();

  }

  renderer.render(scene, camera);

}

// 視窗大小
window.addEventListener('resize', () => {

  camera.aspect =
    window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

});

animate();