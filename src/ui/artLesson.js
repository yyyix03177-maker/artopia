
import { addScore } from '../systems/scoreManager.js';

import {
  playCorrect,
  playWrong
} from '../systems/audioManager.js';

const artworks = [
  {
    id: 'davinci',
    title: '蒙娜麗莎',
    artist: '李奧納多・達文西',
    english: 'Leonardo da Vinci',
    year: '約1503–1519年',
    style: '文藝復興',
    file: 'davinci.jpg',
    description:
      '達文西透過細膩的明暗過渡描繪人物，使臉部表情與背景呈現柔和的效果。',
    feature:
      '寫實人物、透視法、柔和的明暗變化。',
    observation:
      '觀察人物臉部的光影與嘴角，你能發現哪些細微變化？',
    question:
      '這幅畫最明顯的藝術特色是什麼？',
    options: [
      '柔和的明暗變化',
      '大量幾何色塊',
      '強烈旋轉的筆觸'
    ],
    answer: 0
  },
  {
    id: 'monet',
    title: '印象・日出',
    artist: '克洛德・莫內',
    english: 'Claude Monet',
    year: '1872年',
    style: '印象派',
    file: 'monet.jpg',
    description:
      '莫內描繪港口日出的景象，利用簡短筆觸與色彩呈現光線和空氣的瞬間變化。',
    feature:
      '自然光線、瞬間印象、鬆散筆觸。',
    observation:
      '觀察橘色太陽與藍灰色海面，兩種色彩帶給你什麼感受？',
    question:
      '莫內在這幅作品中特別重視什麼？',
    options: [
      '精確的幾何圖形',
      '光線與色彩的瞬間變化',
      '人物的細部描繪'
    ],
    answer: 1
  },
  {
    id: 'vangogh',
    title: '星夜',
    artist: '文森・梵谷',
    english: 'Vincent van Gogh',
    year: '1889年',
    style: '後印象派',
    file: 'vangogh.jpg',
    description:
      '梵谷以流動的線條、旋轉的筆觸與鮮明的色彩描繪夜空，展現強烈的個人情感。',
    feature:
      '鮮明色彩、旋轉筆觸、情感表達。',
    observation:
      '觀察天空的線條與星星，畫面看起來是靜止的還是具有流動感？',
    question:
      '《星夜》的天空為什麼具有流動感？',
    options: [
      '使用大量直線',
      '完全沒有筆觸',
      '使用旋轉與曲線筆觸'
    ],
    answer: 2
  },
  {
    id: 'mondrian',
    title: '紅黃藍構成',
    artist: '皮特・蒙德里安',
    english: 'Piet Mondrian',
    year: '20世紀',
    style: '風格派',
    file: 'mondrian.jpg',
    description:
      '蒙德里安透過水平線、垂直線與基本色彩，探索畫面中的秩序、平衡與抽象形式。',
    feature:
      '幾何構圖、黑色線條、紅黃藍三原色。',
    observation:
      '觀察不同大小的色塊，想想畫家如何利用線條與色彩取得平衡。',
    question:
      '蒙德里安主要使用哪些元素構成畫面？',
    options: [
      '直線與幾何色塊',
      '寫實人物與風景',
      '旋轉的星空筆觸'
    ],
    answer: 0
  }
];

const styles = [
  {
    name: '文藝復興',
    english: 'Renaissance',
    period: '約14至16世紀',
    artist: '達文西',
    artwork: 'davinci',
    description:
      '重視人文精神、人體比例、自然觀察與寫實表現。',
    features: [
      '透視法',
      '人體比例',
      '明暗與立體感'
    ]
  },
  {
    name: '印象派',
    english: 'Impressionism',
    period: '19世紀後期',
    artist: '莫內',
    artwork: 'monet',
    description:
      '重視光線與色彩的瞬間變化，常描繪自然景色及日常生活。',
    features: [
      '自然光線',
      '短而鬆散的筆觸',
      '瞬間的視覺印象'
    ]
  },
  {
    name: '後印象派',
    english: 'Post-Impressionism',
    period: '19世紀末至20世紀初',
    artist: '梵谷',
    artwork: 'vangogh',
    description:
      '在印象派基礎上發展不同的個人風格，強調情感、形式或主觀表現。',
    features: [
      '個人情感',
      '鮮明色彩',
      '具有表現力的筆觸'
    ]
  },
  {
    name: '風格派',
    english: 'De Stijl',
    period: '1917年起',
    artist: '蒙德里安',
    artwork: 'mondrian',
    description:
      '透過簡化的線條、色彩與幾何形式，追求抽象藝術中的秩序與平衡。',
    features: [
      '水平與垂直線',
      '基本色彩',
      '抽象幾何構圖'
    ]
  }
];

function imageURL(file) {

  return `${import.meta.env.BASE_URL}images/${file}`;

}

function shuffle(array) {

  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {

    const j = Math.floor(
      Math.random() * (i + 1)
    );

    [result[i], result[j]] =
      [result[j], result[i]];

  }

  return result;

}

export function openArtLesson(target, artworkId) {

  const panel =
    document.getElementById('game-panel');

  const title =
    document.getElementById('panel-title');

  const content =
    document.getElementById('panel-text');

  let page = 0;

  if (artworkId) {

    page = Math.max(
      0,
      artworks.findIndex(
        art => art.id === artworkId
      )
    );

  }

  // 分頁導覽
  function navigation(total, label) {

    return `
      <div class="art-page-nav">

        <button id="art-prev"
          ${page === 0 ? 'disabled' : ''}>
          ◀ 上一頁
        </button>

        <span>
          ${label} ${page + 1}/${total}
        </span>

        <button id="art-next"
          ${page === total - 1 ? 'disabled' : ''}>
          下一頁 ▶
        </button>

      </div>
    `;

  }

  function bindNavigation(total, render) {

    document.getElementById('art-prev')
      .onclick = () => {

        if (page > 0) {
          page--;
          render();
        }

      };

    document.getElementById('art-next')
      .onclick = () => {

        if (page < total - 1) {
          page++;
          render();
        }

      };

    panel.scrollTop = 0;

  }

  // 藝術流派
  function renderStyle() {

    const style = styles[page];

    const art = artworks.find(
      item => item.id === style.artwork
    );

    title.textContent = '認識藝術流派';

    content.innerHTML = `
      <div class="art-v2">

        ${navigation(styles.length, '藝術流派')}

        <div class="art-spread">

          <div class="art-image-frame">

            <img
              src="${imageURL(art.file)}"
              alt="${art.title}"
            >

            <div class="art-image-caption">
              ${art.title}
            </div>

          </div>

          <div class="art-information">

            <div class="art-period">
              ${style.period}
            </div>

            <h2>${style.name}</h2>

            <small>${style.english}</small>

            <p>${style.description}</p>

            <p>
              <b>代表畫家：</b>${style.artist}
            </p>

            <h3>藝術特色</h3>

            <div class="art-feature-tags">

              ${style.features.map(feature => `
                <span>${feature}</span>
              `).join('')}

            </div>

            <button id="art-learned">
              完成學習
            </button>

            <div id="art-feedback"></div>

          </div>

        </div>

      </div>
    `;

    bindNavigation(styles.length, renderStyle);

    document.getElementById('art-learned')
      .onclick = () => {

        const rewarded = addScore(
          5, `art-style-${style.artwork}`
        );

        playCorrect();

        document.getElementById(
          'art-feedback'
        ).textContent = rewarded
          ? '完成學習！藝術能量 +5'
          : '這個流派已完成學習。';

      };

  }

  // 名畫欣賞與觀察
  function renderPainting() {

    const art = artworks[page];

    title.textContent = '世界名畫欣賞';

    content.innerHTML = `
      <div class="art-v2">

        ${navigation(artworks.length, '館藏作品')}

        <div class="art-spread">

          <div class="art-image-frame">

            <img
              src="${imageURL(art.file)}"
              alt="${art.title}"
            >

            <div class="art-image-caption">
              ${art.english}
            </div>

          </div>

          <div class="art-information">

            <div class="art-period">
              ${art.year} ｜ ${art.style}
            </div>

            <h2>${art.title}</h2>

            <p><b>${art.artist}</b></p>

            <p>${art.description}</p>

            <div class="art-observation">

              <h3>觀察任務</h3>

              <p>${art.observation}</p>

            </div>

            <button id="art-observe">
              開始名畫觀察挑戰
            </button>

          </div>

        </div>

      </div>
    `;

    bindNavigation(
      artworks.length,
      renderPainting
    );

    document.getElementById('art-observe')
      .onclick = () => {

        renderObservation(art);

      };

  }

  // 名畫觀察題
  function renderObservation(art) {

    title.textContent = '名畫觀察挑戰';

    content.innerHTML = `
      <div class="art-v2">

        <div class="art-spread">

          <div class="art-image-frame">

            <img
              src="${imageURL(art.file)}"
              alt="${art.title}"
            >

            <div class="art-image-caption">
              ${art.title}
            </div>

          </div>

          <div class="art-information">

            <h3>${art.question}</h3>

            <div class="art-options">

              ${art.options.map((option, index) => `
                <button data-answer="${index}">
                  ${option}
                </button>
              `).join('')}

            </div>

            <div id="art-feedback"></div>

            <button id="art-return">
              返回畫作介紹
            </button>

          </div>

        </div>

      </div>
    `;

    let answered = false;

    const buttons = content.querySelectorAll(
      '[data-answer]'
    );

    buttons.forEach(button => {

      button.onclick = () => {

        if (answered) return;

        const feedback =
          document.getElementById('art-feedback');

        const correct =
          Number(button.dataset.answer) === art.answer;

        if (correct) {

          answered = true;

          buttons.forEach(item => {
            item.disabled = true;
          });

          button.classList.add('art-correct');

          const rewarded = addScore(
            10, `art-observe-${art.id}`
          );

          playCorrect();

          feedback.className = 'art-correct-text';

          feedback.textContent = rewarded
            ? `答對了！${art.feature} 藝術能量 +10`
            : `答對了！${art.feature}`;

        } else {

          button.classList.add('art-wrong');
          button.disabled = true;

          playWrong();

          feedback.className = 'art-wrong-text';

          feedback.textContent =
            '再仔細觀察畫作，試一次看看！';

        }

      };

    });

    document.getElementById('art-return')
      .onclick = renderPainting;

  }

  // 藝術知識挑戰
  function startChallenge() {

    title.textContent = '藝術知識挑戰';

    const questions = shuffle(
      artworks.flatMap(art => [

        {
          id: `${art.id}-artist`,
          art,
          question: '這幅畫是哪位畫家的作品？',
          answer: art.artist,
          options: artworks.map(
            item => item.artist
          )
        },

        {
          id: `${art.id}-style`,
          art,
          question: '這幅畫屬於哪一種藝術流派？',
          answer: art.style,
          options: artworks.map(
            item => item.style
          )
        }

      ])
    );

    let index = 0;
    let correctCount = 0;

    function renderQuestion() {

      if (index >= questions.length) {

        content.innerHTML = `
          <div class="art-v2 art-result">

            <div class="art-result-icon">
              ${correctCount >= 6 ? '🏆' : '🎨'}
            </div>

            <h2>藝術挑戰完成！</h2>

            <h3>
              答對 ${correctCount}/${questions.length} 題
            </h3>

            <p>
              ${correctCount >= 6
                ? '你已經具備小小藝術鑑賞家的能力！'
                : '再欣賞幾幅名畫，繼續累積藝術知識吧！'}
            </p>

            <button id="art-retry">
              再挑戰一次
            </button>

            <button id="art-review">
              返回名畫欣賞
            </button>

          </div>
        `;

        document.getElementById('art-retry')
          .onclick = startChallenge;

        document.getElementById('art-review')
          .onclick = () => {

            page = 0;
            renderPainting();

          };

        return;

      }

      const question = questions[index];

      let answered = false;

      content.innerHTML = `
        <div class="art-v2">

          <div class="art-quiz-progress">

            第 ${index + 1}/${questions.length} 題
            ｜答對 ${correctCount} 題

          </div>

          <div class="art-progress-track">

            <div style="
              width:${index / questions.length * 100}%
            "></div>

          </div>

          <div class="art-spread">

            <div class="art-image-frame">

              <img
                src="${imageURL(question.art.file)}"
                alt="題目畫作"
              >

            </div>

            <div class="art-information">

              <h3>${question.question}</h3>

              <div class="art-options">

                ${shuffle(question.options)
                  .map(option => `
                    <button data-option="${option}">
                      ${option}
                    </button>
                  `).join('')}

              </div>

              <div id="art-feedback"></div>

              <button id="art-next-question"
                style="visibility:hidden">
                下一題 ▶
              </button>

            </div>

          </div>

        </div>
      `;

      const buttons = content.querySelectorAll(
        '[data-option]'
      );

      buttons.forEach(button => {

        button.onclick = () => {

          if (answered) return;

          answered = true;

          const correct =
            button.dataset.option === question.answer;

          const feedback =
            document.getElementById('art-feedback');

          buttons.forEach(item => {

            item.disabled = true;

            if (
              item.dataset.option === question.answer
            ) {
              item.classList.add('art-correct');
            }

          });

          if (correct) {

            correctCount++;

            const rewarded = addScore(
              10, `art-quiz-${question.id}`
            );

            playCorrect();

            feedback.className = 'art-correct-text';

            feedback.textContent = rewarded
              ? '答對了！藝術能量 +10'
              : '答對了！此題已領取過獎勵。';

          } else {

            addScore(-5);

            playWrong();

            button.classList.add('art-wrong');

            feedback.className = 'art-wrong-text';

            feedback.textContent =
              `正確答案：${question.answer}。藝術能量 -5（最低為0）`;

          }

          document.getElementById(
            'art-next-question'
          ).style.visibility = 'visible';

        };

      });

      document.getElementById('art-next-question')
        .onclick = () => {

          index++;
          renderQuestion();

        };

    }

    renderQuestion();

  }

  if (target === 'artStyles') {

    page = 0;
    renderStyle();

  } else if (target === 'paintings') {

    renderPainting();

  } else if (target === 'artists') {

    startChallenge();

  }

}
