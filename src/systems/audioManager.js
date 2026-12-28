
let audioContext = null;
let currentAudio = null;
let audioTimer = null;

const activeOscillators = new Set();

const audioFiles = {
  classical: ['classical.mp3', 'classical2.mp3'],
  jazz: ['jazz.mp3', 'jazz2.mp3'],
  pop: ['pop.mp3', 'pop2.mp3'],
  rock: ['rock.mp3', 'rock2.mp3'],
  piano: ['piano.mp3', 'piano2.mp3'],
  guitar: ['guitar.mp3', 'guitar2.mp3'],
  flute: ['flute.mp3', 'flute2.mp3']
};

function getContext() {

  if (!audioContext) {
    audioContext = new (
      window.AudioContext ||
      window.webkitAudioContext
    )();
  }

  if (audioContext.state === 'suspended') {
    audioContext.resume().catch(console.error);
  }

  return audioContext;
}

// 停止所有音效與音樂
export function stopAudio() {

  clearTimeout(audioTimer);
  audioTimer = null;

  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }

  for (const oscillator of activeOscillators) {
    try {
      oscillator.stop();
    } catch {}
  }

  activeOscillators.clear();
}

// 播放真實音樂檔案
export async function playRecording(
  category,
  version = 0,
  duration = 30
) {

  stopAudio();

  const files = audioFiles[category];

  if (!files) return false;

  const index = version === 0
    ? Math.floor(Math.random() * files.length)
    : version - 1;

  const filename = files[index];

  if (!filename) return false;

  const audio = new Audio(
    `${import.meta.env.BASE_URL}audio/${filename}`
  );

  currentAudio = audio;

  audio.volume = 0.65;

  try {

    await audio.play();

    if (currentAudio !== audio) {
      audio.pause();
      return false;
    }

    audioTimer = setTimeout(() => {

      if (currentAudio === audio) {
        stopAudio();
      }

    }, duration * 1000);

    return true;

  } catch (error) {

    console.error('音樂播放失敗：', filename, error);

    if (currentAudio === audio) {
      stopAudio();
    }

    return false;
  }
}

// 曲風欣賞
export function playGenre(genre, version = 0) {
  return playRecording(genre, version, 30);
}

// 樂器辨識
export function playInstrument(instrument, version = 0) {
  return playRecording(instrument, version, 10);
}

// 基礎合成音效
function note(
  frequency,
  duration,
  type = 'sine',
  delay = 0,
  volume = 0.12
) {

  const context = getContext();

  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = type;
  oscillator.frequency.value = frequency;

  oscillator.connect(gain);
  gain.connect(context.destination);

  const start = context.currentTime + delay;
  const end = start + duration;

  gain.gain.setValueAtTime(0.001, start);

  gain.gain.exponentialRampToValueAtTime(
    volume,
    start + 0.02
  );

  gain.gain.exponentialRampToValueAtTime(
    0.001,
    end
  );

  activeOscillators.add(oscillator);

  oscillator.onended = () => {
    activeOscillators.delete(oscillator);
    oscillator.disconnect();
    gain.disconnect();
  };

  oscillator.start(start);
  oscillator.stop(end + 0.01);
}

// 答對音效
export function playCorrect() {

  stopAudio();

  note(523.25, 0.2, 'sine', 0);
  note(659.25, 0.2, 'sine', 0.15);
  note(783.99, 0.4, 'sine', 0.3);
}

// 答錯音效
export function playWrong() {

  stopAudio();

  note(329.63, 0.25, 'triangle', 0);
  note(196, 0.4, 'triangle', 0.2);
}
