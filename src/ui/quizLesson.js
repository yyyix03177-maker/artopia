
import { getQuestions } from '../systems/quizManager.js';

import {
  addScore,
  getScore
} from '../systems/scoreManager.js';

import {
  awardBadge,
  hasItem
} from '../systems/inventoryManager.js';

import { showEnding } from './ending.js';

import {
  playCorrect,
  playWrong
} from '../systems/audioManager.js';

let activeQuestion = null;
let requestId = 0;

const rewards = {

  music: {
    id: 'music-badge',
    name: '音樂徽章',
    icon: '🎵',
    color: '#7895b2'
  },

  art: {
    id: 'art-badge',
    name: '藝術徽章',
    icon: '🖼️',
    color: '#bd8d94'
  },

  color: {
    id: 'color-badge',
    name: '色彩徽章',
    icon: '🎨',
    color: '#849b7c'
  },

  final: {
    id: 'art-crystal',
    name: '藝術水晶',
    icon: '💎',
    color: '#a18ab5'
  }

};

export function getCurrentHint() {

  return activeQuestion?.hint ||
    '先到三個學習展館探索，再回來接受考官的挑戰吧！';

}

export async function openQuizLesson(target) {

  const currentRequest = ++requestId;

  activeQuestion = null;

  const title =
    document.getElementById('panel-title');

  const content =
    document.getElementById('panel-text');

  const panel =
    document.getElementById('game-panel');

  const names = {

    music: '音樂考官',
    art: '藝術考官',
    color: '色彩考官',
    final: '最終挑戰'

  };

  const reward = rewards[target];

  if (!reward) return;

  title.textContent = names[target];

  content.textContent = '正在讀取題庫...';

  function isCurrent() {

    return (
      currentRequest === requestId &&
      panel.style.display !== 'none' &&
      title.textContent === names[target]
    );

  }

  let questions;

  try {

    if (target === 'final') {

      const groups = await Promise.all([

        getQuestions('music', 2),
        getQuestions('art', 2),
        getQuestions('color', 2)

      ]);

      questions = groups.flat();

      for (
        let i = questions.length - 1;
        i > 0;
        i--
      ) {

        const j = Math.floor(
          Math.random() * (i + 1)
        );

        [questions[i], questions[j]] =
          [questions[j], questions[i]];

      }

    } else {

      questions = await getQuestions(target, 2);

    }

    const expected =
      target === 'final' ? 6 : 2;

    if (questions.length !== expected) {

      throw new Error('題庫數量不足');

    }

  } catch (error) {

    if (isCurrent()) {

      content.textContent =
        '題庫讀取失敗，請確認 public/data/questions.csv。';

    }

    console.error(error);

    return;

  }

  if (!isCurrent()) return;

  let index = 0;
  let correctCount = 0;

  const total = questions.length;

  const passCount =
    target === 'final' ? 5 : total;

  // =========================
  // 考官開場介紹
  // =========================

  function renderIntro() {

    content.innerHTML = `

      <div class="quiz-v4">

        <div class="examiner-intro">

          <div class="examiner-avatar"
            style="--reward-color:${reward.color}">

            ${target === 'final'
              ? '🔮'
              : reward.icon}

          </div>

          <h2>${names[target]}</h2>

          <div class="examiner-dialogue">

            ${target === 'final'

              ? '小藝術家，最後的考驗到了！運用你在三個展館學到的知識，讓藝術水晶重新發光吧！'

              : '歡迎你，小藝術家！只要成功回答我的問題，就能獲得專屬的收藏徽章。準備好了嗎？'}

          </div>

          <div class="examiner-rules">

            <div>
              <small>題目數量</small>
              <strong>${total} 題</strong>
            </div>

            <div>
              <small>通過條件</small>
              <strong>${passCount}/${total}</strong>
            </div>

            <div>
              <small>通關獎勵</small>
              <strong>${reward.icon} ${reward.name}</strong>
            </div>

          </div>

          <p class="examiner-score-rule">

            答對 +10 能量｜答錯 -5 能量

          </p>

          <button id="start-quiz">

            開始挑戰 ▶

          </button>

        </div>

      </div>

    `;

    content.querySelector('#start-quiz')
      .onclick = () => {

        renderQuestion();

      };

    panel.scrollTop = 0;

  }

  // =========================
  // 測驗結果與收藏獎勵
  // =========================

  function renderResult() {

    activeQuestion = null;

    const percent = Math.round(
      correctCount / total * 100
    );

    const passed =
      correctCount >= passCount;

    const hadCertificate =
      hasItem('art-certificate');

    let newReward = false;

    if (passed) {

      newReward = awardBadge(target);

      playCorrect();

    } else {

      playWrong();

    }

    const newCertificate =
      !hadCertificate &&
      hasItem('art-certificate');

    content.innerHTML = `

      <div class="quiz-v4">

        <div class="examiner-result">

          <div class="examiner-result-icon">

            ${passed ? '🏆' : '🌱'}

          </div>

          <h2>${passed
            ? '挑戰成功！'
            : '再接再厲！'}</h2>

          <div class="examiner-result-score">

            ${correctCount} / ${total}

          </div>

          <p>正確率：${percent}%</p>

          <p>

            ${passed

              ? '你成功完成了考官的挑戰！'

              : '回到學習展館複習知識，再來接受挑戰吧。'}

          </p>

          ${passed ? `

            <div class="quiz-reward-card"
              style="--reward-color:${reward.color}">

              <div class="reward-caption">

                ${newReward
                  ? '✦ NEW COLLECTION ✦'
                  : '✦ 已收藏物品 ✦'}

              </div>

              <div class="quiz-reward-icon">

                ${reward.icon}

              </div>

              <h3>${newReward
                ? '獲得'
                : '已擁有'}${reward.name}！</h3>

              <div class="reward-collected">

                ✓ 已收藏至背包

              </div>

            </div>

          ` : `

            <div class="examiner-failed">

              尚未取得 ${reward.icon} ${reward.name}

              <p>
                至少答對 ${passCount} 題即可獲得。
              </p>

            </div>

          `}

          ${newCertificate ? `

            <div class="certificate-reward">

              📜 額外獎勵：藝術學習證書！

              <p>
                你已集齊三枚徽章，
                證書已放入背包。
              </p>

            </div>

          ` : ''}

          <div class="examiner-result-actions">

            <button id="retry-quiz">

              再次挑戰

            </button>

            ${target === 'final' ? `

              <button id="view-ending">

                觀看故事結局

              </button>

            ` : ''}

          </div>

        </div>

      </div>

    `;

    content.querySelector('#retry-quiz')
      .onclick = () => {

        openQuizLesson(target);

      };

    const endingButton =
      content.querySelector('#view-ending');

    if (endingButton) {

      endingButton.onclick = () => {

        showEnding(correctCount, total);

      };

    }

    panel.scrollTop = 0;

  }

  // =========================
  // 顯示題目
  // =========================

  function renderQuestion() {

    if (!isCurrent()) return;

    if (index >= total) {

      renderResult();

      return;

    }

    const question = questions[index];

    activeQuestion = question;

    let answered = false;

    content.innerHTML = `

      <div class="quiz-v4">

        <div class="examiner-topbar">

          <span>
            第 ${index + 1} / ${total} 題
          </span>

          <span>
            答對 ${correctCount} 題
          </span>

          <span id="examiner-energy">
            ✨ ${getScore()}
          </span>

        </div>

        <div class="quiz-progress">

          <div style="
            width:${index / total * 100}%
          "></div>

        </div>

        <div class="examiner-question">

          <div class="question-speaker">

            ${reward.icon} ${names[target]}

          </div>

          <h3 id="examiner-question-text"></h3>

        </div>

        <div class="quiz-options">

          ${Object.keys(question.options)
            .map(key => `

              <button data-option="${key}"></button>

            `).join('')}

        </div>

        <div class="examiner-actions">

          <button id="quiz-hint">

            🧚 向小精靈求助

          </button>

          <button id="next-question"
            style="visibility:hidden">

            ${index === total - 1
              ? '查看結果'
              : '下一題 ▶'}

          </button>

        </div>

        <div id="quiz-hint-text"></div>

        <div id="quiz-feedback"></div>

      </div>

    `;

    content.querySelector('#examiner-question-text')
      .textContent = question.question;

    const buttons =
      content.querySelectorAll('[data-option]');

    buttons.forEach(button => {

      const key = button.dataset.option;

      button.textContent =
        `${key}. ${question.options[key]}`;

    });

    // 小精靈提示

    content.querySelector('#quiz-hint')
      .onclick = () => {

        const hint =
          content.querySelector('#quiz-hint-text');

        hint.textContent =
          `🧚 小精靈：${question.hint}`;

        hint.classList.add('examiner-hint');

      };

    // 答題

    buttons.forEach(button => {

      button.onclick = () => {

        if (answered || !isCurrent()) return;

        answered = true;

        const correct =
          button.dataset.option === question.answer;

        let rewarded = false;
        let deducted = 0;

        if (correct) {

          correctCount++;

          rewarded = addScore(
            10,
            `quiz-${question.id}`
          );

          playCorrect();

        } else {

          const before = getScore();

          addScore(-5);

          deducted = before - getScore();

          playWrong();

        }

        const feedback =
          content.querySelector('#quiz-feedback');

        feedback.className = correct

          ? 'feedback-correct'

          : 'feedback-wrong';

        feedback.innerHTML = `

          <h3>${correct
            ? '✓ 答對了！'
            : '✕ 答錯了！'}</h3>

          <p id="examiner-answer"></p>

          <p id="examiner-explanation"></p>

          <strong>

            ${correct

              ? rewarded

                ? '藝術能量 +10'

                : '本題已領取過獎勵'

              : `藝術能量 -${deducted}`}

          </strong>

        `;

        feedback.querySelector('#examiner-answer')
          .textContent =
            `正確答案：${question.options[question.answer]}`;

        feedback.querySelector('#examiner-explanation')
          .textContent = question.explanation;

        content.querySelector('#examiner-energy')
          .textContent = `✨ ${getScore()}`;

        buttons.forEach(item => {

          item.disabled = true;

          if (
            item.dataset.option === question.answer
          ) {

            item.classList.add('answer-correct');

          } else if (item === button) {

            item.classList.add('answer-wrong');

          }

        });

        content.querySelector('#quiz-hint')
          .disabled = true;

        content.querySelector('#quiz-hint-text')
          .textContent = '';

        content.querySelector('#quiz-hint-text')
          .classList.remove('examiner-hint');

        content.querySelector('#next-question')
          .style.visibility = 'visible';

        activeQuestion = null;

      };

    });

    content.querySelector('#next-question')
      .onclick = () => {

        if (!answered) return;

        index++;

        renderQuestion();

      };

    panel.scrollTop = 0;

  }

  renderIntro();

}
