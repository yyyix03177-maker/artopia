import { openMusicLesson } from '../ui/musicLesson.js';
import { openArtLesson } from '../ui/artLesson.js';
import { openColorLesson } from '../ui/colorLesson.js';
import { openPetLesson } from '../ui/petLesson.js';
import { openQuizLesson, getCurrentHint } from '../ui/quizLesson.js';
import { openPianoLesson, closePianoLesson } from '../ui/pianoLesson.js';
import { stopAudio } from '../systems/audioManager.js';

import { openInventory } from '../ui/inventory.js';
import { openMap } from '../ui/map.js';

export function createInteraction(sceneManager, player) {

  let current = null;
  let panelOpen = false;
  let pianoOpen = false;
  let benchOpen = false;

  let menuOpen = null;
  let currentScene = 'lobby';
  let menusEnabled = false;

  const triggeredNPCs = new Set();

  const panel = document.getElementById('game-panel');
  const panelTitle = document.getElementById('panel-title');
  const panelText = document.getElementById('panel-text');
  const closeButton = document.getElementById('close-panel');
  const hint = document.getElementById('interaction-hint');

  closeButton.textContent = '繼續探索';

  // 右上角快捷工具
  const toolbar = document.createElement('div');

  toolbar.id = 'adventure-toolbar';

  toolbar.style.display = 'none';

  toolbar.innerHTML = `
    <button id="open-inventory">
      <span>🎒</span>
      背包
      <small>B</small>
    </button>

    <button id="open-map">
      <span>🗺️</span>
      地圖
      <small>M</small>
    </button>
  `;

  document.body.appendChild(toolbar);

  function enableMenus() {

    menusEnabled = true;

    toolbar.style.display = 'flex';

  }

  function openPanel(title, content) {

    panelTitle.textContent = title;
    panelText.textContent = content;

    panel.style.display = 'block';

    panelOpen = true;

    hint.style.display = 'none';

    document.exitPointerLock?.();

  }

  function closePanel() {

    stopAudio();

    if (pianoOpen) {

      closePianoLesson();

      player.userData.standUp?.();

      pianoOpen = false;

      panel.classList.remove('piano-panel');

    }

    panel.classList.remove('adventure-panel');

    panel.style.display = 'none';

    panelOpen = false;
    menuOpen = null;

    closeButton.textContent = '繼續探索';

  }

  function leaveBench() {

    player.userData.standUp?.();

    benchOpen = false;
    current = null;

    hint.style.display = 'none';

  }

  // 統一管理場景切換
  function travelTo(target) {

    if (benchOpen) {

      leaveBench();

    }

    if (panelOpen) {

      closePanel();

    }

    stopAudio();

    triggeredNPCs.clear();

    current = null;

    hint.style.display = 'none';

    document.exitPointerLock?.();

    if (target !== currentScene) {

      sceneManager.goTo(target);

      currentScene = target;

    }

  }

  // 背包與地圖
  function toggleMenu(type) {

    if (!menusEnabled) return;

    if (
      document.querySelector('.story-overlay')
    ) return;

    // 再按一次關閉
    if (menuOpen === type) {

      closePanel();

      return;

    }

    // 不強制中斷正在進行的學習或繪畫
    if (panelOpen && !menuOpen) return;

    if (benchOpen) {

      leaveBench();

    }

    menuOpen = type;

    if (type === 'inventory') {

      openPanel('我的背包', '');

      panel.classList.add('adventure-panel');

      openInventory(panelText);

    }

    if (type === 'map') {

      openPanel('ARTOPIA 魔法地圖', '');

      panel.classList.add('adventure-panel');

      openMap(
        panelText,
        currentScene,
        travelTo
      );

    }

  }

  toolbar.querySelector('#open-inventory')
    .onclick = () => {

      toggleMenu('inventory');

    };

  toolbar.querySelector('#open-map')
    .onclick = () => {

      toggleMenu('map');

    };

  function isAutoQuiz(item) {

    return (
      item?.action?.type === 'quiz' &&
      ['music', 'art', 'color']
        .includes(item.action.target)
    );

  }

  function interact() {

    if (
      document.querySelector('.story-overlay')
    ) return;

    // 離開長椅
    if (benchOpen) {

      leaveBench();

      return;

    }

    if (!current || panelOpen) return;

    const action = current.action;

    if (!action) return;

    // 切換場景
    if (action.type === 'scene') {

      travelTo(action.target);

      return;

    }

    // 長椅
    if (action.type === 'bench') {

      stopAudio();

      player.userData.sitOnBench?.(
        action.seat,
        action.exit
      );

      benchOpen = true;

      hint.textContent = '休息中｜按 E 起身';

      hint.style.display = 'block';

      return;

    }

    // 鋼琴
    if (action.type === 'piano') {

      stopAudio();

      player.userData.sitAtPiano?.(
        action.seat,
        action.exit
      );

      openPanel('魔法鋼琴', '');

      pianoOpen = true;

      panel.classList.add('piano-panel');

      closeButton.textContent = '起身離開鋼琴';

      openPianoLesson();

      return;

    }

    // 新手引導
    if (action.target === 'intro') {

      openPanel(
        '歡迎來到 ARTOPIA！',
        '博物館的藝術能量消失了！請前往音樂殿堂、藝術畫廊與色彩實驗室學習知識，再到知識挑戰館完成任務，幫助博物館恢復藝術能量。你也可以使用右上角的背包與魔法地圖。'
      );

      return;

    }

    // 提示小精靈
    if (action.type === 'hint') {

      openPanel(
        '提示小精靈',
        getCurrentHint()
      );

      return;

    }

    // 學習任務
    if (action.type === 'lesson') {

      openPanel(current.name, '');

      const musicTargets = [
        'genres',
        'listening',
        'instruments'
      ];

      const artTargets = [
        'artStyles',
        'paintings',
        'artists'
      ];

      const colorTargets = [
        'primaryColors',
        'colorMixing',
        'colorChallenge',
        'colorDrawing'
      ];

      if (musicTargets.includes(action.target)) {

        openMusicLesson(action.target);

      } else if (
        artTargets.includes(action.target)
      ) {

        openArtLesson(
          action.target,
          action.artwork
        );

      } else if (
        colorTargets.includes(action.target)
      ) {

        openColorLesson(action.target);

      } else {

        panelText.textContent =
          '學習內容正在建置中。';

      }

      return;

    }

    // 知識挑戰
    if (action.type === 'quiz') {

      if (isAutoQuiz(current)) {

        triggeredNPCs.add(current);

      }

      openPanel(current.name, '');

      openQuizLesson(action.target);

      return;

    }

    // 精靈小屋
    if (action.type === 'pet') {

      openPanel(current.name, '');

      openPetLesson(action.target);

      return;

    }

  }

  closeButton.addEventListener(
    'click',
    closePanel
  );

  // 鍵盤快捷鍵
  window.addEventListener('keydown', event => {

    if (
      document.querySelector('.story-overlay')
    ) return;

    if (event.code === 'Escape') {

      if (benchOpen) {

        leaveBench();

        return;

      }

      if (panelOpen) {

        closePanel();

        return;

      }

    }

    if (
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement ||
      event.target?.isContentEditable
    ) return;

    if (event.repeat) return;

    if (event.code === 'KeyB') {

      toggleMenu('inventory');

      return;

    }

    if (event.code === 'KeyM') {

      toggleMenu('map');

      return;

    }

    if (event.code === 'KeyE') {

      interact();

    }

  });

  function update() {

    const storyOpen = Boolean(
      document.querySelector('.story-overlay')
    );

    // 避免學習介面與快捷工具互相干擾
    const toolbarVisible =
      menusEnabled &&
      !storyOpen &&
      (!panelOpen || menuOpen);

    toolbar.style.display =
      toolbarVisible ? 'flex' : 'none';

    if (panelOpen || storyOpen) return;

    if (benchOpen) {

      hint.textContent = '休息中｜按 E 起身';

      hint.style.display = 'block';

      return;

    }

    current = null;

    let closestDistance = 5;

    const items =
      sceneManager.getInteractables();

    for (const item of triggeredNPCs) {

      const distance =
        player.position.distanceTo(
          item.position
        );

      if (
        distance > 6 ||
        !items.includes(item)
      ) {

        triggeredNPCs.delete(item);

      }

    }

    for (const item of items) {

      const distance =
        player.position.distanceTo(
          item.position
        );

      const limit =
        item.action?.type === 'bench'
          ? 3 : 5;

      if (
        distance < closestDistance &&
        distance < limit
      ) {

        closestDistance = distance;

        current = item;

      }

    }

    if (!current) {

      hint.style.display = 'none';

      return;

    }

    if (
      isAutoQuiz(current) &&
      closestDistance < 3.5 &&
      !triggeredNPCs.has(current)
    ) {

      triggeredNPCs.add(current);

      interact();

      return;

    }

    // 互動提示文字
    if (current.action.type === 'bench') {

      hint.textContent = '按 E 坐下休息';

    } else if (
      current.action.type === 'piano'
    ) {

      hint.textContent = '按 E 坐下彈奏鋼琴';

    } else if (
      current.action.type === 'scene' &&
      current.action.target === 'lobby'
    ) {

      hint.textContent = '返回中央大廳';

    } else if (isAutoQuiz(current)) {

      hint.textContent =
        triggeredNPCs.has(current)

          ? `按 E 再次挑戰 ${current.name}`

          : `靠近 ${current.name} 接受挑戰`;

    } else {

      const verb =
        current.action.type === 'scene'
          ? '前往'
          : '互動：';

      hint.textContent =
        `按 E ${verb} ${current.name}`;

    }

    hint.style.display = 'block';

  }

  return {

    update,
    interact,
    openPanel,
    closePanel,
    travelTo,
    enableMenus,

    isOpen: () => panelOpen,

    isPianoOpen: () => pianoOpen,

    isBenchOpen: () => benchOpen,

    isMenuOpen: () => Boolean(menuOpen),

    getCurrentScene: () => currentScene

  };

}