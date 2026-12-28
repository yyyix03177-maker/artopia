
import { addScore } from '../systems/scoreManager.js';

let audioContext;
let keyboardHandler = null;
let demoTimer = null;
let active = false;

const voices = new Set();

const names = [
  'C', 'C#', 'D', 'D#', 'E', 'F',
  'F#', 'G', 'G#', 'A', 'A#', 'B'
];

const solNames = {
  C: 'Do', D: 'Re', E: 'Mi',
  F: 'Fa', G: 'Sol', A: 'La', B: 'Si'
};

const shortcuts = [
  'A', 'W', 'S', 'E', 'D', 'F',
  'T', 'G', 'Y', 'H', 'U', 'J',
  'K', 'O', 'L', 'P', ';', 'Z',
  'X', 'C', 'V', 'B', 'N', 'M', ','
];

// 產生 C4 到 C6，共 25 個琴鍵
const notes = Array.from({ length: 25 }, (_, i) => {

  const name = names[i % 12];
  const octave = 4 + Math.floor(i / 12);

  return {
    id: name + octave,
    name,
    octave,
    sol: solNames[name] || name,
    freq: 261.625565 * Math.pow(2, i / 12),
    key: shortcuts[i],
    black: name.includes('#')
  };

});

const pages = [
  {
    name: '自由彈奏',
    description: '探索不同琴鍵，感受高音與低音的差異。',
    tasks: []
  },
  {
    name: '音階練習',
    description: '依照提示彈奏音階，認識音符的排列方式。',
    tasks: [
      {
        name: 'C 大調',
        points: 10,
        sequence: 'C4 D4 E4 F4 G4 A4 B4 C5'
      },
      {
        name: 'G 大調',
        points: 15,
        sequence: 'G4 A4 B4 C5 D5 E5 F#5 G5'
      },
      {
        name: 'F 大調',
        points: 15,
        sequence: 'F4 G4 A4 A#4 C5 D5 E5 F5'
      },
      {
        name: '半音階',
        points: 20,
        sequence: 'C4 C#4 D4 D#4 E4 F4 F#4 G4 G#4 A4 A#4 B4 C5'
      }
    ]
  },
  {
    name: '旋律模仿',
    description: '先聆聽示範，再試著憑記憶彈奏。',
    tasks: [
      {
        name: '初級：四個音符',
        points: 10,
        sequence: 'C4 E4 G4 E4'
      },
      {
        name: '初級：上行旋律',
        points: 10,
        sequence: 'C4 D4 E4 G4 A4'
      },
      {
        name: '中級：六個音符',
        points: 15,
        sequence: 'G4 E4 F4 D4 E4 C4'
      },
      {
        name: '中級：高低音變化',
        points: 20,
        sequence: 'C4 G4 C5 A4 E5 D5 C5'
      },
      {
        name: '高級：黑鍵挑戰',
        points: 25,
        sequence: 'D4 F#4 A4 G4 F#4 E4 D4'
      },
      {
        name: '高級：跨八度旋律',
        points: 30,
        sequence: 'C4 E4 G4 C5 E5 G5 C6 G5 E5 C5'
      }
    ]
  },
  {
    name: '樂曲挑戰',
    description: '將學到的音符組合成完整的旋律片段。',
    tasks: [
      {
        name: '小星星',
        points: 20,
        sequence: 'C4 C4 G4 G4 A4 A4 G4 F4 F4 E4 E4 D4 D4 C4'
      },
      {
        name: '歡樂頌',
        points: 25,
        sequence: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4 D4 D4'
      },
      {
        name: '兩隻老虎',
        points: 25,
        sequence: 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4 E4 F4 G4'
      },
      {
        name: '生日快樂',
        points: 30,
        sequence: 'C4 C4 D4 C4 F4 E4 C4 C4 D4 C4 G4 F4 C4 C4 C5 A4 F4 E4 D4 A#4 A#4 A4 F4 G4 F4'
      }
    ]
  }
];

// 合成鋼琴音色
function playTone(frequency) {

  if (!audioContext) {

    const Context =
      window.AudioContext || window.webkitAudioContext;

    if (!Context) return;

    audioContext = new Context();
  }

  audioContext.resume().catch(() => {});

  const now = audioContext.currentTime;

  const harmonics = [
    [1, 0.18],
    [2, 0.06],
    [3, 0.02]
  ];

  harmonics.forEach(([multiple, volume]) => {

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.value = frequency * multiple;

    gain.gain.setValueAtTime(0.001, now);

    gain.gain.exponentialRampToValueAtTime(
      volume, now + 0.015
    );

    gain.gain.exponentialRampToValueAtTime(
      0.001, now + 0.85
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    voices.add(oscillator);

    oscillator.onended = () => {

      voices.delete(oscillator);
      oscillator.disconnect();
      gain.disconnect();

    };

    oscillator.start(now);
    oscillator.stop(now + 0.9);

  });

}

function stopVoices() {

  voices.forEach(voice => {
    try {
      voice.stop();
    } catch {}
  });

  voices.clear();

}

// 離開鋼琴
export function closePianoLesson() {

  active = false;

  clearTimeout(demoTimer);
  demoTimer = null;

  stopVoices();

  if (keyboardHandler) {

    window.removeEventListener(
      'keydown', keyboardHandler, true
    );

    keyboardHandler = null;
  }

  document.getElementById('game-panel')
    ?.classList.remove('piano-v2-panel');

}

// 開啟鋼琴
export function openPianoLesson() {

  closePianoLesson();

  active = true;

  const panel =
    document.getElementById('game-panel');

  const content =
    document.getElementById('panel-text');

  const title =
    document.getElementById('panel-title');

  panel.classList.add('piano-v2-panel');

  panel.scrollTop = 0;

  title.textContent = '魔法鋼琴';

  let page = 0;
  let taskIndex = 0;
  let progress = 0;
  let mistakes = 0;
  let finished = false;
  let demoPlaying = false;
  let demoHeard = false;
  let hintUsed = false;
  let speed = 550;

  const keyElements = new Map();
  const flashTimers = new WeakMap();

  content.innerHTML = `
    <div class="piano-v2">

      <div class="piano-page-nav">

        <button id="piano-prev">◀ 上一頁</button>

        <div id="piano-page-title"></div>

        <button id="piano-next">下一頁 ▶</button>

      </div>

      <div id="piano-description"></div>

      <div id="piano-task-bar">

        <select id="piano-task"></select>

        <select id="piano-speed">
          <option value="850">慢速示範</option>
          <option value="550" selected>正常速度</option>
          <option value="350">快速示範</option>
        </select>

        <button id="piano-demo">聆聽示範</button>

        <button id="piano-hint">音符提示</button>

        <button id="piano-reset">重新練習</button>

      </div>

      <div id="piano-instruction"></div>

      <div id="piano-progress-track">
        <div id="piano-progress-fill"></div>
      </div>

      <div class="piano-body">

        <div class="piano-brand">ARTOPIA</div>

        <div id="piano-keyboard"></div>

      </div>

      <div id="piano-feedback"></div>

      <div class="piano-bottom-info">

        <span id="piano-mistakes"></span>

        <span>鍵盤或觸控皆可彈奏</span>

      </div>

    </div>
  `;

  const get = id => document.getElementById(id);

  const keyboard = get('piano-keyboard');
  const feedback = get('piano-feedback');
  const instruction = get('piano-instruction');
  const taskSelect = get('piano-task');

  // 建立白鍵及黑鍵
  const whiteNotes = notes.filter(note => !note.black);
  const whiteCount = whiteNotes.length;

  let whiteIndex = 0;

  notes.forEach(note => {

    const button = document.createElement('button');

    button.type = 'button';

    button.className = note.black
      ? 'piano-key piano-black'
      : 'piano-key piano-white';

    button.setAttribute(
      'aria-label', `${note.id} 琴鍵`
    );

    if (note.black) {

      button.style.left =
        `${whiteIndex / whiteCount * 100}%`;

      button.style.width =
        `${100 / whiteCount * 0.62}%`;

      button.innerHTML = `
        <span>${note.name}</span>
        <small>${note.key}</small>
      `;

    } else {

      button.style.left =
        `${whiteIndex / whiteCount * 100}%`;

      button.style.width =
        `${100 / whiteCount}%`;

      button.innerHTML = `
        <span>${note.sol}</span>
        <small>${note.octave}</small>
        <small>${note.key}</small>
      `;

      whiteIndex++;

    }

    button.addEventListener('pointerdown', event => {

      event.preventDefault();

      pressNote(note);

    });

    keyboard.appendChild(button);

    keyElements.set(note.id, button);

  });

  function getTask() {

    return pages[page].tasks[taskIndex];

  }

  function getSequence() {

    return getTask()?.sequence.split(' ') || [];

  }

  function displayNote(id) {

    const note = notes.find(item => item.id === id);

    if (!note) return id;

    if (id === 'A#4' && getTask()?.name === 'F 大調') {
      return 'Si♭4';
    }

    return `${note.sol}${note.octave}`;

  }

  function flashKey(note) {

    const element = keyElements.get(note.id);

    if (!element) return;

    clearTimeout(flashTimers.get(element));

    element.classList.add('piano-pressed');

    const timer = setTimeout(() => {

      element.classList.remove('piano-pressed');

    }, 220);

    flashTimers.set(element, timer);

  }

  function clearHints() {

    keyElements.forEach(element => {

      element.classList.remove('piano-hint-key');

    });

  }

  function showHint() {

    if (page === 0 || finished || demoPlaying) return;

    const sequence = getSequence();

    const next = sequence[progress];

    clearHints();

    hintUsed = true;

    keyElements.get(next)
      ?.classList.add('piano-hint-key');

    feedback.textContent =
      `下一個音符：${displayNote(next)}`;

  }

  function stopDemo() {

    clearTimeout(demoTimer);

    demoTimer = null;

    demoPlaying = false;

    stopVoices();

  }

  function updateUI() {

    const sequence = getSequence();

    const total = sequence.length;

    get('piano-page-title').textContent =
      `${pages[page].name}（${page + 1}/4）`;

    get('piano-description').textContent =
      pages[page].description;

    get('piano-prev').disabled = page === 0;

    get('piano-next').disabled = page === 3;

    get('piano-task-bar').style.display =
      page === 0 ? 'none' : 'flex';

    get('piano-progress-track').style.display =
      page === 0 ? 'none' : 'block';

    get('piano-progress-fill').style.width =
      total ? `${progress / total * 100}%` : '0%';

    get('piano-mistakes').textContent =
      page === 0 ? '' : `錯誤次數：${mistakes}`;

    get('piano-demo').disabled =
      demoPlaying || page === 0;

    get('piano-hint').disabled =
      demoPlaying || finished;

    if (page === 0) {

      instruction.textContent =
        '低音 ◀　C4 至 C6　▶ 高音';

    } else if (page === 2) {

      instruction.textContent =
        `記憶旋律：${progress} / ${total} 個音符`;

    } else {

      const preview = sequence
        .slice(progress, progress + 6)
        .map(displayNote)
        .join(' → ');

      instruction.textContent = finished
        ? '旋律練習完成！'
        : `${progress}/${total}　下一段：${preview}`;

    }

  }

  function resetChallenge() {

    stopDemo();

    clearHints();

    progress = 0;
    mistakes = 0;
    finished = false;
    demoHeard = false;
    hintUsed = false;

    feedback.style.color = '#594737';

    feedback.textContent = page === 2
      ? '請先聆聽示範，再開始模仿。'
      : '準備好就開始彈奏吧！';

    updateUI();

  }

  function changePage(nextPage) {

    if (nextPage < 0 || nextPage > 3) return;

    page = nextPage;
    taskIndex = 0;

    taskSelect.innerHTML = '';

    pages[page].tasks.forEach((task, index) => {

      const option = document.createElement('option');

      option.value = index;
      option.textContent = task.name;

      taskSelect.appendChild(option);

    });

    resetChallenge();

  }

  function pressNote(note) {

    if (!active || demoPlaying) return;

    playTone(note.freq);

    flashKey(note);

    if (page === 0) {

      feedback.style.color = '#594737';

      feedback.textContent =
        `目前音符：${displayNote(note.id)}　${note.freq.toFixed(1)} Hz`;

      return;

    }

    if (finished) return;

    if (page === 2 && !demoHeard) {

      feedback.textContent =
        '請先完整聆聽一次示範。';

      return;

    }

    const sequence = getSequence();

    if (note.id === sequence[progress]) {

      progress++;

      clearHints();

      feedback.style.color = '#547c4b';

      feedback.textContent =
        '音符正確！繼續彈奏。';

      if (progress === sequence.length) {

        finished = true;

        const task = getTask();

        const bonus =
          mistakes === 0 && !hintUsed ? 5 : 0;

        const points = task.points + bonus;

        const rewarded = addScore(
          points,
          `piano-v2-${page}-${taskIndex}`
        );

        feedback.textContent = rewarded
          ? `挑戰成功！藝術能量 +${points}${bonus ? '（含完美獎勵）' : ''}`
          : '挑戰成功！本任務已領取過獎勵。';

      }

    } else {

      mistakes++;

      feedback.style.color = '#b86e65';

      feedback.textContent =
        '音符不太對，再試一次！';

    }

    updateUI();

  }

  // 播放示範
  get('piano-demo').onclick = () => {

    if (page === 0 || demoPlaying) return;

    stopDemo();

    clearHints();

    progress = 0;
    mistakes = 0;
    finished = false;
    demoHeard = false;
    hintUsed = false;
    demoPlaying = true;

    const sequence = getSequence();

    let index = 0;

    feedback.style.color = '#594737';

    feedback.textContent = '正在播放示範旋律……';

    updateUI();

    function nextNote() {

      if (!active || !demoPlaying) return;

      if (index >= sequence.length) {

        demoPlaying = false;
        demoHeard = true;

        feedback.textContent =
          '示範結束，現在換你彈奏！';

        updateUI();

        return;

      }

      const note = notes.find(
        item => item.id === sequence[index]
      );

      if (note) {

        playTone(note.freq);

        // 旋律模仿不顯示琴鍵答案
        if (page !== 2) {
          flashKey(note);
        }

      }

      index++;

      demoTimer = setTimeout(nextNote, speed);

    }

    nextNote();

  };

  get('piano-prev').onclick = () => {

    changePage(page - 1);

  };

  get('piano-next').onclick = () => {

    changePage(page + 1);

  };

  get('piano-reset').onclick = resetChallenge;

  get('piano-hint').onclick = showHint;

  taskSelect.onchange = () => {

    taskIndex = Number(taskSelect.value);

    resetChallenge();

  };

  get('piano-speed').onchange = event => {

    speed = Number(event.target.value);

  };

  // 電腦鍵盤操作
  keyboardHandler = event => {

    if (!active || event.repeat) return;

    if (event.target instanceof HTMLSelectElement ||
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement) {
      return;
    }

    const note = notes.find(
      item => item.key === event.key.toUpperCase()
    );

    if (!note) return;

    event.preventDefault();

    event.stopImmediatePropagation();

    pressNote(note);

  };

  window.addEventListener(
    'keydown',
    keyboardHandler,
    true
  );

  changePage(0);

}
