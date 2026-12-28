
import {
  playCorrect,
  playWrong
} from '../systems/audioManager.js';

export function showEnding(correctCount, total) {

  const passed = correctCount >= 5;

  const overlay = document.createElement('div');

  overlay.className = passed
    ? 'story-overlay ending-success'
    : 'story-overlay ending-failure';

  document.exitPointerLock?.();

  document.body.appendChild(overlay);

  if (passed) {
    playCorrect();
  } else {
    playWrong();
  }

  overlay.innerHTML = `

    <div class="story-card">

      <p class="story-subtitle">
        ARTOPIA
      </p>

      <div class="ending-crystal">
        <div class="crystal-shape"></div>
      </div>

      <h1>
        ${passed
          ? '藝術之光重現'
          : '尚未甦醒的光'}
      </h1>

      <p class="ending-label">
        ${passed ? '成功結局' : '失敗結局'}
      </p>

      <div class="quiz-result">
        ${correctCount} / ${total}
      </div>

      <h3>🧚 引導小精靈</h3>

      <p class="story-dialogue">

        ${passed
          ? '你成功了！音樂再次響起，畫作重新綻放色彩，藝術水晶也恢復了光芒。從今天開始，你就是 ARTOPIA 的藝術守護者！'
          : '藝術水晶還沒有完全恢復，但每一次錯誤都是新的學習機會。回到展館複習知識，我相信你一定能找回藝術之光！'}

      </p>

      <div class="story-buttons">

        <button id="continue-ending">
          ${passed
            ? '繼續自由探索'
            : '返回遊戲繼續學習'}
        </button>

      </div>

    </div>
  `;

  overlay.querySelector('#continue-ending')
    .onclick = () => {

      overlay.remove();
    };
}
