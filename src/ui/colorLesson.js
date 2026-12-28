
import { addScore } from '../systems/scoreManager.js';

import {
  playCorrect,
  playWrong
} from '../systems/audioManager.js';

const palettes = {
  ryb: [
    { name: '紅色', hex: '#f04444' },
    { name: '黃色', hex: '#ffdc32' },
    { name: '藍色', hex: '#3975ec' }
  ],
  rgb: [
    { name: '紅光', hex: '#ff0000' },
    { name: '綠光', hex: '#00ff00' },
    { name: '藍光', hex: '#0000ff' }
  ]
};

const lessons = [
  {
    title: '傳統繪畫三原色',
    english: 'RYB',
    colors: ['#f04444', '#ffdc32', '#3975ec'],
    names: ['紅色', '黃色', '藍色'],
    description:
      '傳統美術教學常使用紅、黃、藍作為三原色，透過混合顏料可以創造不同色彩。',
    example: '例如：紅色＋黃色＝橙色。',
    note: '實際混色結果會受到顏料材質與比例影響。'
  },
  {
    title: '三間色',
    english: 'Secondary Colors',
    colors: ['#ff922b', '#36a852', '#9333b8'],
    names: ['橙色', '綠色', '紫色'],
    description:
      '在傳統 RYB 色彩模型中，兩種原色混合可以形成間色。',
    example:
      '紅＋黃＝橙；黃＋藍＝綠；藍＋紅＝紫。',
    note: '試著在調色盤中找出這三種顏色。'
  },
  {
    title: '色光三原色',
    english: 'RGB',
    colors: ['#ff0000', '#00ff00', '#0000ff'],
    names: ['紅光', '綠光', '藍光'],
    description:
      '手機與電腦螢幕使用紅、綠、藍三種色光呈現不同顏色，這稱為加法混色。',
    example:
      '紅光＋綠光＝黃光，三種色光以最大強度混合可形成白光。',
    note: '顏料反射光線，而螢幕會發出光線。'
  },
  {
    title: '冷色與暖色',
    english: 'Warm & Cool Colors',
    colors: [
      '#d96565', '#e8a45f', '#e6ca69',
      '#87a67e', '#779ac1', '#a18ab5'
    ],
    names: ['紅', '橙', '黃', '綠', '藍', '紫'],
    description:
      '紅、橙、黃通常被視為暖色；藍、綠、紫通常被視為冷色。',
    example:
      '夕陽常使用暖色，海洋與夜空常使用冷色。',
    note: '色彩帶來的感受也會因搭配及個人經驗而不同。'
  },
  {
    title: '互補色',
    english: 'Complementary Colors',
    colors: [
      '#e44b4b', '#55a65b',
      '#ed8c35', '#4676cf',
      '#f5d43d', '#9257ad'
    ],
    names: ['紅', '綠', '橙', '藍', '黃', '紫'],
    description:
      '互補色位於傳統色相環相對的位置，搭配時能產生鮮明的視覺對比。',
    example:
      '紅與綠、橙與藍、黃與紫。',
    note: '畫家可以利用互補色突出畫面中的重點。'
  }
];

const questions = [
  {
    id: 'mix-orange',
    question: '紅色與黃色混合會形成什麼間色？',
    options: ['紫色', '橙色', '綠色', '藍色'],
    answer: '橙色',
    explanation: '在傳統 RYB 模型中，紅色加黃色形成橙色。',
    hint: '想想橘子的顏色。'
  },
  {
    id: 'mix-green',
    question: '黃色與藍色混合會形成什麼間色？',
    options: ['紅色', '橙色', '綠色', '紫色'],
    answer: '綠色',
    explanation: '在傳統 RYB 模型中，黃色加藍色形成綠色。',
    hint: '想想樹葉的顏色。'
  },
  {
    id: 'complementary',
    question: '傳統色相環中，藍色的互補色是什麼？',
    options: ['綠色', '紫色', '橙色', '紅色'],
    answer: '橙色',
    explanation: '藍色與橙色位於傳統色相環相對的位置。',
    hint: '它是紅色與黃色混合形成的間色。'
  },
  {
    id: 'warm-color',
    question: '下列哪一組通常屬於暖色？',
    options: [
      '藍色與青色',
      '紅色與橙色',
      '藍色與紫色',
      '青色與藍綠色'
    ],
    answer: '紅色與橙色',
    explanation: '紅色與橙色常讓人聯想到火焰及陽光。',
    hint: '想想火焰的顏色。'
  },
  {
    id: 'rgb-white',
    question: '紅、綠、藍色光以最大強度混合會形成什麼？',
    options: ['黑色', '褐色', '白色', '紫色'],
    answer: '白色',
    explanation: 'RGB 屬於加法混色，三種色光最大強度混合形成白光。',
    hint: '加入色光會增加亮度。'
  },
  {
    id: 'cool-color',
    question: '如果想表現寒冷的海洋，通常適合使用哪組色彩？',
    options: ['紅與橙', '橙與黃', '藍與青', '紅與黃'],
    answer: '藍與青',
    explanation: '藍色與青色通常屬於冷色。',
    hint: '想想冰塊與海水。'
  },
  {
    id: 'rgb-device',
    question: '下列哪一種設備主要使用 RGB 色光？',
    options: ['水彩筆', '手機螢幕', '蠟筆', '調色盤'],
    answer: '手機螢幕',
    explanation: '電子螢幕透過紅、綠、藍色光呈現色彩。',
    hint: '哪個物品會自己發光？'
  },
  {
    id: 'mix-purple',
    question: '傳統繪畫中，紅色與藍色混合會形成什麼？',
    options: ['橙色', '綠色', '黃色', '紫色'],
    answer: '紫色',
    explanation: '紅色與藍色混合可形成紫色。',
    hint: '想想薰衣草的顏色。'
  }
];

function shuffle(array) {

  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {

    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] =
      [result[j], result[i]];

  }

  return result;
}

function hexToRGB(hex) {

  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16)
  ];
}

function rgbToHex(rgb) {

  return '#' + rgb.map(value =>
    Math.round(
      Math.max(0, Math.min(255, value))
    ).toString(16).padStart(2, '0')
  ).join('');
}

// 簡化的 RYB 教學混色模型
function mixRYB(values) {

  const total = values.reduce((a, b) => a + b, 0);

  if (!total) return '#fff8e8';

  const max = Math.max(...values);

  const [r, y, b] = values.map(v => v / max);

  const corners = [
    [0, 0, 0, '#fff8e8'],
    [1, 0, 0, '#f04444'],
    [0, 1, 0, '#ffdc32'],
    [0, 0, 1, '#3975ec'],
    [1, 1, 0, '#ff922b'],
    [0, 1, 1, '#36a852'],
    [1, 0, 1, '#9333b8'],
    [1, 1, 1, '#78543b']
  ];

  const result = [0, 0, 0];

  corners.forEach(([cr, cy, cb, hex]) => {

    const weight =
      (cr ? r : 1 - r) *
      (cy ? y : 1 - y) *
      (cb ? b : 1 - b);

    const rgb = hexToRGB(hex);

    rgb.forEach((value, i) => {
      result[i] += value * weight;
    });

  });

  return rgbToHex(result);
}

function mixRGB(values) {

  return rgbToHex(
    values.map(value => value / 100 * 255)
  );

}

export function openColorLesson(target) {

  const title = document.getElementById('panel-title');
  const content = document.getElementById('panel-text');
  const panel = document.getElementById('game-panel');

  function scrollTop() {
    panel.scrollTop = 0;
  }

  // =========================
  // 色彩知識：五頁
  // =========================

  if (target === 'primaryColors') {

    title.textContent = '認識色彩';

    let page = 0;

    function render() {

      const lesson = lessons[page];

      content.innerHTML = `
        <div class="color-v3">

          <div class="color-navigation">
            <button id="color-prev"
              ${page === 0 ? 'disabled' : ''}>
              ◀ 上一頁
            </button>

            <span>
              色彩圖鑑 ${page + 1}/${lessons.length}
            </span>

            <button id="color-next"
              ${page === lessons.length - 1
                ? 'disabled' : ''}>
              下一頁 ▶
            </button>
          </div>

          <div class="color-spread">

            <div class="color-book">

              <div class="color-book-swatches">

                ${lesson.colors.map((color, i) => `
                  <div>
                    <div class="color-book-dot"
                      style="background:${color}">
                    </div>
                    <span>${lesson.names[i]}</span>
                  </div>
                `).join('')}

              </div>

              <small>${lesson.english}</small>

            </div>

            <div class="color-information">

              <h2>${lesson.title}</h2>

              <p>${lesson.description}</p>

              <div class="color-note">
                ${lesson.example}
              </div>

              <p>${lesson.note}</p>

              <button id="color-learned">
                完成學習
              </button>

              <div id="color-message"></div>

            </div>

          </div>

        </div>
      `;

      content.querySelector('#color-prev')
        .onclick = () => {
          if (page > 0) {
            page--;
            render();
          }
        };

      content.querySelector('#color-next')
        .onclick = () => {
          if (page < lessons.length - 1) {
            page++;
            render();
          }
        };

      content.querySelector('#color-learned')
        .onclick = () => {

          const rewarded = addScore(
            5, `color-knowledge-${page}`
          );

          playCorrect();

          content.querySelector('#color-message')
            .textContent = rewarded
              ? '完成學習！藝術能量 +5'
              : '這一頁已完成學習。';

        };

      scrollTop();

    }

    render();
  }

  // =========================
  // 魔法調色盤
  // =========================

  if (target === 'colorMixing') {

    title.textContent = '魔法調色盤';

    let mode = 'ryb';
    let values = [0, 0, 0];
    let mission = 0;

    const missions = {
      ryb: [
        { name: '橙色', values: [100, 100, 0] },
        { name: '綠色', values: [0, 100, 100] },
        { name: '紫色', values: [100, 0, 100] },
        { name: '近似褐色', values: [100, 100, 100] }
      ],
      rgb: [
        { name: '黃色', values: [100, 100, 0] },
        { name: '青色', values: [0, 100, 100] },
        { name: '洋紅色', values: [100, 0, 100] },
        { name: '白色', values: [100, 100, 100] }
      ]
    };

    function getColor(input) {

      return mode === 'ryb'
        ? mixRYB(input)
        : mixRGB(input);

    }

    function render() {

      const task = missions[mode][mission];

      content.innerHTML = `
        <div class="color-v3">

          <div class="color-tabs">
            <button id="ryb-mode">
              傳統顏料 RYB
            </button>
            <button id="rgb-mode">
              色光混合 RGB
            </button>
          </div>

          <div class="color-spread">

            <div class="color-information">

              <h3>調整混色比例</h3>

              ${palettes[mode].map((color, i) => `
                <div class="mix-slider">

                  <div class="mix-slider-label">
                    <span class="mix-small-dot"
                      style="background:${color.hex}">
                    </span>

                    ${color.name}

                    <span id="mix-value-${i}">
                      ${values[i]}%
                    </span>
                  </div>

                  <input type="range"
                    min="0"
                    max="100"
                    step="5"
                    value="${values[i]}"
                    data-slider="${i}"
                    style="accent-color:${color.hex}">

                </div>
              `).join('')}

              <button id="mix-clear">
                清空調色盤
              </button>

              <button id="mix-use">
                使用此色繪畫
              </button>

              <p class="lesson-note">
                ${mode === 'ryb'
                  ? '此為簡化的顏料混色模型，非真實顏料物理模擬。'
                  : 'RGB 滑桿代表各色光的強度。'}
              </p>

            </div>

            <div class="mix-preview">

              <div id="mixed-color"
                style="background:${getColor(values)}">
              </div>

              <b id="mixed-hex">
                ${getColor(values)}
              </b>

              <div class="mix-mission">

                <span>
                  調色任務 ${mission + 1}/4
                </span>

                <h3>調出${task.name}</h3>

                <div class="mix-target"
                  style="background:${getColor(task.values)}">
                </div>

                <button id="mix-check">
                  提交顏色
                </button>

                <button id="mix-next">
                  下一個任務
                </button>

                <div id="mix-message"></div>

              </div>

            </div>

          </div>

        </div>
      `;

      content.querySelector(
        mode === 'ryb' ? '#ryb-mode' : '#rgb-mode'
      ).classList.add('color-active');

      function updatePreview() {

        const color = getColor(values);

        content.querySelector('#mixed-color')
          .style.background = color;

        content.querySelector('#mixed-hex')
          .textContent = color;

        values.forEach((value, i) => {

          content.querySelector(`#mix-value-${i}`)
            .textContent = `${value}%`;

        });

      }

      content.querySelectorAll('[data-slider]')
        .forEach(input => {

          input.oninput = () => {

            values[Number(input.dataset.slider)] =
              Number(input.value);

            updatePreview();

          };

        });

      content.querySelector('#ryb-mode')
        .onclick = () => {
          mode = 'ryb';
          values = [0, 0, 0];
          mission = 0;
          render();
        };

      content.querySelector('#rgb-mode')
        .onclick = () => {
          mode = 'rgb';
          values = [0, 0, 0];
          mission = 0;
          render();
        };

      content.querySelector('#mix-clear')
        .onclick = () => {
          values = [0, 0, 0];
          render();
        };

      content.querySelector('#mix-next')
        .onclick = () => {
          mission = (mission + 1) % 4;
          values = [0, 0, 0];
          render();
        };

      content.querySelector('#mix-use')
        .onclick = () => {

          window.artopiaBrushColor = getColor(values);

          openColorLesson('colorDrawing');

        };

      content.querySelector('#mix-check')
        .onclick = () => {

          const current = hexToRGB(getColor(values));

          const expected = hexToRGB(
            getColor(task.values)
          );

          const distance = Math.sqrt(
            current.reduce((sum, value, i) =>
              sum + (value - expected[i]) ** 2, 0
            )
          );

          const message =
            content.querySelector('#mix-message');

          if (
            distance <= 30 &&
            values.some(value => value > 0)
          ) {

            const rewarded = addScore(
              10,
              `mix-mission-${mode}-${mission}`
            );

            playCorrect();

            message.textContent = rewarded
              ? '調色成功！藝術能量 +10'
              : '調色成功！已領取過獎勵。';

            message.style.color = '#547c4b';

          } else {

            playWrong();

            message.textContent =
              '還差一點！試著調整顏色比例。';

            message.style.color = '#a55e56';

          }

        };

      scrollTop();

    }

    render();
  }

  // =========================
  // 自由繪畫
  // =========================

  if (target === 'colorDrawing') {

    title.textContent = '魔法繪畫工作室';

    const brushColors = [
      '#292522', '#ffffff',
      '#e44b4b', '#ed8c35',
      '#f5d43d', '#55a65b',
      '#4676cf', '#9257ad',
      '#bd8d94', '#79563e',
      '#87a67e', '#a18ab5'
    ];

    let brushColor =
      window.artopiaBrushColor || '#292522';

    let brushSize = 8;
    let eraser = false;
    let drawing = false;
    let pointerId = null;
    let hasDrawing = false;

    const history = [];

    content.innerHTML = `
      <div class="color-v3 drawing-studio">

        <div class="drawing-toolbar">

          <div class="drawing-palette">

            ${brushColors.map(color => `
              <button
                data-brush="${color}"
                aria-label="選擇顏色 ${color}"
                style="background:${color}">
              </button>
            `).join('')}

            <input type="color"
              id="custom-brush"
              value="${brushColor}"
              aria-label="自訂顏色">

          </div>

          <div class="drawing-tools">

            <button id="brush-tool"
              class="color-active">
              畫筆
            </button>

            <button id="eraser-tool">
              橡皮擦
            </button>

            <label>
              粗細
              <input type="range"
                id="brush-size"
                min="1"
                max="50"
                value="8">
              <span id="size-value">8</span>
            </label>

            <button id="drawing-undo">
              復原
            </button>

            <button id="drawing-clear">
              清空
            </button>

          </div>

        </div>

        <div class="drawing-paper">

          <canvas
            id="drawing-canvas"
            width="1000"
            height="600">
          </canvas>

        </div>

        <div class="drawing-actions">

          <button id="drawing-save">
            儲存圖片
          </button>

          <button id="drawing-display">
            展示我的作品
          </button>

          <button id="drawing-mix">
            返回調色盤
          </button>

        </div>

        <div id="drawing-message">
          選擇喜歡的顏色，開始創作吧！
        </div>

      </div>
    `;

    const canvas =
      content.querySelector('#drawing-canvas');

    const ctx = canvas.getContext('2d');

    const message =
      content.querySelector('#drawing-message');

    ctx.fillStyle = '#ffffff';

    ctx.fillRect(
      0, 0, canvas.width, canvas.height
    );

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    function saveHistory() {

      history.push({
        image: ctx.getImageData(
          0, 0, canvas.width, canvas.height
        ),
        hasDrawing
      });

      if (history.length > 15) {
        history.shift();
      }

    }

    function getPosition(event) {

      const rect = canvas.getBoundingClientRect();

      return {
        x: (event.clientX - rect.left)
          * canvas.width / rect.width,

        y: (event.clientY - rect.top)
          * canvas.height / rect.height
      };

    }

    function updateTools() {

      content.querySelector('#brush-tool')
        .classList.toggle(
          'color-active', !eraser
        );

      content.querySelector('#eraser-tool')
        .classList.toggle(
          'color-active', eraser
        );

      content.querySelectorAll('[data-brush]')
        .forEach(button => {

          button.classList.toggle(
            'brush-selected',
            !eraser &&
            button.dataset.brush === brushColor
          );

        });

    }

    canvas.addEventListener('pointerdown', event => {

      if (drawing) return;

      event.preventDefault();

      saveHistory();

      drawing = true;
      pointerId = event.pointerId;

      canvas.setPointerCapture(pointerId);

      const point = getPosition(event);

      ctx.strokeStyle = eraser
        ? '#ffffff'
        : brushColor;

      ctx.fillStyle = ctx.strokeStyle;

      ctx.lineWidth = brushSize;

      // 點一下也可以畫出圓點
      ctx.beginPath();

      ctx.arc(
        point.x, point.y,
        brushSize / 2,
        0, Math.PI * 2
      );

      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(point.x, point.y);

      if (!eraser) hasDrawing = true;

    });

    canvas.addEventListener('pointermove', event => {

      if (
        !drawing ||
        event.pointerId !== pointerId
      ) return;

      event.preventDefault();

      const point = getPosition(event);

      ctx.lineTo(point.x, point.y);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(point.x, point.y);

    });

    function stopDrawing(event) {

      if (event.pointerId !== pointerId) return;

      drawing = false;
      pointerId = null;

      ctx.beginPath();

    }

    canvas.addEventListener(
      'pointerup', stopDrawing
    );

    canvas.addEventListener(
      'pointercancel', stopDrawing
    );

    canvas.addEventListener(
      'lostpointercapture', stopDrawing
    );

    content.querySelectorAll('[data-brush]')
      .forEach(button => {

        button.onclick = () => {

          brushColor = button.dataset.brush;

          eraser = false;

          content.querySelector('#custom-brush')
            .value = brushColor;

          updateTools();

        };

      });

    content.querySelector('#custom-brush')
      .oninput = event => {

        brushColor = event.target.value;
        eraser = false;

        updateTools();

      };

    content.querySelector('#brush-size')
      .oninput = event => {

        brushSize = Number(event.target.value);

        content.querySelector('#size-value')
          .textContent = brushSize;

      };

    content.querySelector('#brush-tool')
      .onclick = () => {

        eraser = false;
        updateTools();

      };

    content.querySelector('#eraser-tool')
      .onclick = () => {

        eraser = true;
        updateTools();

      };

    content.querySelector('#drawing-undo')
      .onclick = () => {

        const previous = history.pop();

        if (!previous) return;

        ctx.putImageData(previous.image, 0, 0);

        hasDrawing = previous.hasDrawing;

        message.textContent = '已復原上一步。';

      };

    content.querySelector('#drawing-clear')
      .onclick = () => {

        saveHistory();

        ctx.fillStyle = '#ffffff';

        ctx.fillRect(
          0, 0, canvas.width, canvas.height
        );

        hasDrawing = false;

        message.textContent = '畫布已清空。';

      };

    content.querySelector('#drawing-save')
      .onclick = () => {

        const link = document.createElement('a');

        link.download = 'ARTOPIA-artwork.png';

        link.href = canvas.toDataURL('image/png');

        document.body.appendChild(link);

        link.click();
        link.remove();

        message.textContent = '已送出圖片下載。';

      };

    content.querySelector('#drawing-display')
      .onclick = () => {

        if (!hasDrawing) {

          message.textContent =
            '請先在畫布上完成創作。';

          return;
        }

        window.artopiaArtwork =
          canvas.toDataURL('image/png');

        const rewarded = addScore(
          15, 'color-first-artwork'
        );

        playCorrect();

        message.textContent = rewarded
          ? '作品已展示於牆壁！藝術能量 +15'
          : '展示牆上的作品已更新！';

      };

    content.querySelector('#drawing-mix')
      .onclick = () => {

        window.artopiaDrawingDraft =
          canvas.toDataURL('image/png');

        window.artopiaDraftHasDrawing = hasDrawing;

        openColorLesson('colorMixing');

      };

    // 返回畫布時恢復暫存作品
    if (window.artopiaDrawingDraft) {

      const image = new Image();

      image.onload = () => {

        if (!canvas.isConnected) return;

        ctx.drawImage(
          image, 0, 0,
          canvas.width, canvas.height
        );

        hasDrawing =
          Boolean(window.artopiaDraftHasDrawing);

      };

      image.src = window.artopiaDrawingDraft;

      window.artopiaDrawingDraft = null;

    }

    updateTools();
    scrollTop();

  }

  // =========================
  // 色彩知識挑戰
  // =========================

  if (target === 'colorChallenge') {

    title.textContent = '色彩搭配挑戰';

    const quiz = shuffle(questions);

    let index = 0;
    let correctCount = 0;

    function renderQuestion() {

      if (index >= quiz.length) {

        content.innerHTML = `
          <div class="color-v3 color-result">

            <div class="color-result-icon">
              ${correctCount >= 6 ? '🏆' : '🎨'}
            </div>

            <h2>色彩挑戰完成！</h2>

            <h3>
              答對 ${correctCount}/${quiz.length} 題
            </h3>

            <p>
              ${correctCount >= 6
                ? '你已經是一位色彩小魔法師！'
                : '再複習色彩圖鑑，繼續挑戰吧！'}
            </p>

            <button id="color-retry">
              再挑戰一次
            </button>

            <button id="color-review">
              複習色彩知識
            </button>

          </div>
        `;

        content.querySelector('#color-retry')
          .onclick = () => {
            openColorLesson('colorChallenge');
          };

        content.querySelector('#color-review')
          .onclick = () => {
            openColorLesson('primaryColors');
          };

        return;
      }

      const question = quiz[index];

      let answered = false;

      content.innerHTML = `
        <div class="color-v3">

          <div class="color-quiz-progress">
            第 ${index + 1}/${quiz.length} 題
            ｜答對 ${correctCount} 題
          </div>

          <div class="color-progress-track">
            <div style="
              width:${index / quiz.length * 100}%
            "></div>
          </div>

          <h2 class="color-question">
            ${question.question}
          </h2>

          <div class="color-quiz-options">

            ${shuffle(question.options)
              .map(option => `
                <button data-answer="${option}">
                  ${option}
                </button>
              `).join('')}

          </div>

          <div class="color-quiz-actions">

            <button id="color-hint">
              取得提示
            </button>

            <button id="next-color"
              style="visibility:hidden">
              下一題 ▶
            </button>

          </div>

          <div id="color-hint-text"></div>

          <div id="color-feedback"></div>

        </div>
      `;

      content.querySelector('#color-hint')
        .onclick = () => {

          content.querySelector('#color-hint-text')
            .textContent = question.hint;

        };

      const buttons =
        content.querySelectorAll('[data-answer]');

      buttons.forEach(button => {

        button.onclick = () => {

          if (answered) return;

          answered = true;

          const feedback =
            content.querySelector('#color-feedback');

          const correct =
            button.dataset.answer === question.answer;

          buttons.forEach(item => {

            item.disabled = true;

            if (
              item.dataset.answer === question.answer
            ) {
              item.classList.add('color-correct');
            }

          });

          if (correct) {

            correctCount++;

            const rewarded = addScore(
              10, `color-question-${question.id}`
            );

            playCorrect();

            feedback.className = 'color-correct-box';

            feedback.textContent =
              `答對了！${question.explanation} ` +
              (rewarded
                ? '藝術能量 +10'
                : '已領取過獎勵。');

          } else {

            addScore(-5);

            playWrong();

            button.classList.add('color-wrong');

            feedback.className = 'color-wrong-box';

            feedback.textContent =
              `正確答案：${question.answer}。` +
              `${question.explanation} ` +
              '藝術能量 -5（最低為0）';

          }

          content.querySelector('#next-color')
            .style.visibility = 'visible';

        };

      });

      content.querySelector('#next-color')
        .onclick = () => {

          index++;
          renderQuestion();

        };

      scrollTop();

    }

    renderQuestion();

  }

}
