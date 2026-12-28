
import {
  playGenre,
  playInstrument,
  playCorrect,
  playWrong,
  stopAudio
} from '../systems/audioManager.js';

import { addScore } from '../systems/scoreManager.js';

const genres = [
  {
    id: 'classical',
    name: '古典音樂',
    icon: '🎻',
    description: '西方藝術音樂傳統中的作品，重視旋律、和聲與曲式結構。',
    instruments: '鋼琴、小提琴、管弦樂器',
    feature: '旋律發展、力度變化與樂曲結構',
    observation: '注意音樂的速度、強弱和旋律是否有所變化。'
  },
  {
    id: 'jazz',
    name: '爵士音樂',
    icon: '🎷',
    description: '起源於非裔美國人音樂文化，經常運用即興演奏與特殊的節奏。',
    instruments: '薩克斯風、小號、鋼琴、低音提琴',
    feature: '即興演奏、切分節奏與豐富和聲',
    observation: '注意節奏的律動，以及不同樂器之間的互動。'
  },
  {
    id: 'pop',
    name: '流行音樂',
    icon: '🎤',
    description: '面向廣大聽眾的音樂，通常具有容易記憶的旋律與清楚的歌曲結構。',
    instruments: '人聲、吉他、電子琴、鼓',
    feature: '容易記憶的旋律與重複段落',
    observation: '試著找出重複出現的旋律或節奏。'
  },
  {
    id: 'rock',
    name: '搖滾音樂',
    icon: '🎸',
    description: '常以電吉他、貝斯與鼓為主要編制，具有鮮明的節奏與表現力。',
    instruments: '電吉他、貝斯、鼓',
    feature: '鮮明節奏、吉他音色與強烈表現力',
    observation: '注意鼓聲、吉他音色以及音樂的力量感。'
  }
];

const instruments = [
  {
    id: 'piano',
    name: '鋼琴',
    icon: '🎹',
    explanation: '鋼琴透過琴槌敲擊琴弦發聲，能同時演奏旋律與和聲。'
  },
  {
    id: 'guitar',
    name: '吉他',
    icon: '🎸',
    explanation: '吉他透過撥動琴弦產生聲音，常用於伴奏與獨奏。'
  },
  {
    id: 'flute',
    name: '長笛',
    icon: '🪈',
    explanation: '長笛透過氣流吹向吹口邊緣發聲，音色通常清亮而柔和。'
  }
];

export function openMusicLesson(target) {

  stopAudio();

  const title = document.getElementById('panel-title');
  const content = document.getElementById('panel-text');

  // 播放按鈕
  function bindGenreButtons() {

    content.querySelectorAll('[data-genre]').forEach(button => {

      button.onclick = async () => {

        const genre = button.dataset.genre;
        const version = Number(button.dataset.version);

        const success = await playGenre(genre, version);

        if (!success) {
          console.warn('無法播放音樂：', genre);
        }
      };
    });

    content.querySelectorAll('.stop-music').forEach(button => {
      button.onclick = stopAudio;
    });
  }

  // 認識音樂曲風
  if (target === 'genres') {

    title.textContent = '認識音樂曲風';

    content.innerHTML = `
      <p>
        音樂有不同的風格。
        試著聆聽並比較它們的旋律、節奏與樂器。
      </p>

      ${genres.map(genre => `
        <div class="lesson-card">

          <h3>${genre.icon} ${genre.name}</h3>

          <p>${genre.description}</p>

          <p><b>常見樂器：</b>${genre.instruments}</p>

          <p><b>音樂特色：</b>${genre.feature}</p>

          <div class="lesson-grid">

            <button
              data-genre="${genre.id}"
              data-version="1">
              ▶ 音樂範例一
            </button>

            <button
              data-genre="${genre.id}"
              data-version="2">
              ▶ 音樂範例二
            </button>

          </div>

          <button class="stop-music">
            ■ 停止播放
          </button>

        </div>
      `).join('')}
    `;

    bindGenreButtons();

    return;
  }

  // 音樂欣賞
  if (target === 'listening') {

    title.textContent = '音樂欣賞室';

    content.innerHTML = `
      <p>
        歡迎來到音樂欣賞室！
        選擇喜歡的唱片，仔細聆聽音樂，
        完成你的音樂觀察紀錄。
      </p>

      ${genres.map(genre => `
        <div class="lesson-card">

          <h3>${genre.icon} ${genre.name}</h3>

          <p>${genre.observation}</p>

          <div class="lesson-grid">

            <button
              data-genre="${genre.id}"
              data-version="1">
              💿 唱片一
            </button>

            <button
              data-genre="${genre.id}"
              data-version="2">
              💿 唱片二
            </button>

          </div>

          <button class="stop-music">
            ■ 停止播放
          </button>

        </div>
      `).join('')}

      <div class="lesson-card">

        <h3>我的音樂觀察紀錄</h3>

        <p>你最喜歡哪一種音樂？</p>

        <select id="favorite-genre">
          <option value="">請選擇</option>
          ${genres.map(genre => `
            <option value="${genre.id}">
              ${genre.name}
            </option>
          `).join('')}
        </select>

        <p>
          你聽到了哪些樂器、節奏或旋律特色？
        </p>

        <textarea
          id="music-reflection"
          placeholder="寫下你的觀察與感受……"
          rows="4"
        ></textarea>

        <button id="submit-music-reflection">
          完成觀察紀錄
        </button>

        <div id="music-reflection-result"></div>

      </div>
    `;

    bindGenreButtons();

    document.getElementById(
      'submit-music-reflection'
    ).onclick = () => {

      const favorite = document.getElementById(
        'favorite-genre'
      ).value;

      const reflection = document.getElementById(
        'music-reflection'
      ).value.trim();

      const result = document.getElementById(
        'music-reflection-result'
      );

      if (!favorite || reflection.length < 5) {

        result.textContent =
          '請選擇曲風，並寫下至少五個字的觀察。';

        return;
      }

      const rewarded = addScore(
        10,
        'music-reflection'
      );

      playCorrect();

      result.className = 'feedback-correct';

      result.textContent = rewarded
        ? '完成音樂觀察！藝術能量 +10'
        : '觀察紀錄已完成，本任務已領取過獎勵。';
    };

    return;
  }

  // 樂器辨識挑戰
  if (target === 'instruments') {

    title.textContent = '樂器辨識挑戰';

    content.innerHTML = `
      <p>
        先認識三種樂器的聲音，
        接著挑戰自己的音樂耳朵！
      </p>

      ${instruments.map(instrument => `
        <div class="lesson-card">

          <h3>
            ${instrument.icon} ${instrument.name}
          </h3>

          <p>${instrument.explanation}</p>

          <div class="lesson-grid">

            <button
              data-instrument="${instrument.id}"
              data-version="1">
              ▶ 聲音範例一
            </button>

            <button
              data-instrument="${instrument.id}"
              data-version="2">
              ▶ 聲音範例二
            </button>

          </div>

        </div>
      `).join('')}

      <button id="start-instrument-quiz">
        開始聽力挑戰
      </button>
    `;

    content.querySelectorAll(
      '[data-instrument]'
    ).forEach(button => {

      button.onclick = () => {

        playInstrument(
          button.dataset.instrument,
          Number(button.dataset.version)
        );
      };
    });

    document.getElementById(
      'start-instrument-quiz'
    ).onclick = startInstrumentQuiz;
  }

  function startInstrumentQuiz() {

    stopAudio();

    // 六個錄音各出現一次
    const questions = instruments.flatMap(
      instrument => [
        { ...instrument, version: 1 },
        { ...instrument, version: 2 }
      ]
    );

    // 隨機排列題目
    for (let i = questions.length - 1; i > 0; i--) {

      const j = Math.floor(Math.random() * (i + 1));

      [questions[i], questions[j]] =
        [questions[j], questions[i]];
    }

    let index = 0;
    let correctCount = 0;

    function renderQuestion() {

      stopAudio();

      if (index >= questions.length) {

        const passed = correctCount >= 5;

        content.innerHTML = `
          <div class="lesson-card">

            <h3>🎵 挑戰完成！</h3>

            <p>
              答對 ${correctCount} / ${questions.length} 題
            </p>

            <p>
              ${passed
                ? '太棒了！你已經能辨識不同樂器的音色。'
                : '再多聽幾次樂器範例，繼續練習吧！'}
            </p>

            <button id="retry-instruments">
              再挑戰一次
            </button>

            <button id="review-instruments">
              返回樂器介紹
            </button>

          </div>
        `;

        document.getElementById(
          'retry-instruments'
        ).onclick = startInstrumentQuiz;

        document.getElementById(
          'review-instruments'
        ).onclick = () => {
          openMusicLesson('instruments');
        };

        return;
      }

      const question = questions[index];

      let answered = false;
      let listened = false;

      content.innerHTML = `
        <div class="lesson-card">

          <p>第 ${index + 1} / ${questions.length} 題</p>

          <h3>這是哪一種樂器的聲音？</h3>

          <button id="play-question-audio">
            ▶ 聆聽神秘樂器
          </button>

          <div class="lesson-grid">

            ${instruments.map(instrument => `
              <button
                class="instrument-option"
                data-answer="${instrument.id}"
                disabled>
                ${instrument.icon} ${instrument.name}
              </button>
            `).join('')}

          </div>

          <div id="instrument-feedback"></div>

        </div>
      `;

      const playButton = document.getElementById(
        'play-question-audio'
      );

      const options = content.querySelectorAll(
        '.instrument-option'
      );

      const feedback = document.getElementById(
        'instrument-feedback'
      );

      playButton.onclick = async () => {

        const success = await playInstrument(
          question.id,
          question.version
        );

        if (answered || !playButton.isConnected) return;

        if (success) {

          listened = true;

          options.forEach(button => {
            button.disabled = false;
          });

        } else {

          feedback.textContent =
            '音檔播放失敗，請確認音樂檔案。';
        }
      };

      options.forEach(button => {

        button.onclick = () => {

          if (answered || !listened) return;

          answered = true;

          stopAudio();

          const correct =
            button.dataset.answer === question.id;

          options.forEach(option => {

            option.disabled = true;

            if (option.dataset.answer === question.id) {

              option.style.background = '#568b70';

            } else if (option === button) {

              option.style.background = '#a65d63';
            }
          });

          playButton.disabled = true;

          if (correct) {

            correctCount++;

            const rewarded = addScore(
              10,
              `instrument-${question.id}-${question.version}`
            );

            playCorrect();

            feedback.className = 'feedback-correct';

            feedback.innerHTML = `
              <h3>答對了！</h3>
              <p>${question.explanation}</p>
              <p>
                ${rewarded
                  ? '藝術能量 +10'
                  : '此題已領取過獎勵'}
              </p>
            `;

          } else {

            addScore(-5);

            playWrong();

            feedback.className = 'feedback-wrong';

            feedback.innerHTML = `
              <h3>再接再厲！</h3>
              <p>正確答案：${question.name}</p>
              <p>${question.explanation}</p>
              <p>藝術能量扣除 5（最低為 0）</p>
            `;
          }

          const nextButton = document.createElement(
            'button'
          );

          nextButton.textContent = '下一題';

          nextButton.onclick = () => {

            index++;

            renderQuestion();
          };

          feedback.appendChild(nextButton);
        };
      });
    }

    renderQuestion();
  }
}
