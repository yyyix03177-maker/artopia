
const storyPages = [
  {
    speaker: '旁白',
    icon: '✨',
    text: '曾經，ARTOPIA 是一座充滿旋律、色彩與想像力的魔法博物館。'
  },
  {
    speaker: '旁白',
    icon: '🔮',
    text: '然而某一天，維持博物館運作的藝術水晶突然失去了光芒。音樂逐漸沉寂，畫作失去色彩，整座博物館陷入沉睡。'
  },
  {
    speaker: '引導小精靈',
    icon: '🧚',
    text: '你終於來了！身為藝術魔法見習生的你，必須幫助我們找回失落的藝術之光。'
  },
  {
    speaker: '引導小精靈',
    icon: '🧚',
    text: '請前往音樂殿堂、藝術畫廊與色彩實驗室，透過觀察、聆聽及實驗學習藝術知識。'
  },
  {
    speaker: '引導小精靈',
    icon: '🧚',
    text: '完成學習後，前往知識挑戰館接受考官的測驗。最終挑戰六題中答對至少五題，就能恢復藝術之光！'
  },
  {
    speaker: '引導小精靈',
    icon: '🧚',
    text: '別忘了，你也可以使用藝術能量兌換可愛的精靈，讓牠陪伴你一起探索。現在，開始你的冒險吧！'
  }
];

export function playOpeningStory(onFinish) {

  const overlay = document.createElement('div');

  overlay.className = 'story-overlay';

  document.body.appendChild(overlay);

  let index = 0;

  function finish() {

    overlay.remove();

    onFinish?.();
  }

  function render() {

    const page = storyPages[index];

    overlay.innerHTML = `

      <div class="story-card">

        <p class="story-subtitle">
          ARTOPIA
        </p>

        <h1>消失的藝術之光</h1>

        <div class="story-character">
          ${page.icon}
        </div>

        <h3>${page.speaker}</h3>

        <p class="story-dialogue">
          ${page.text}
        </p>

        <p class="story-page">
          ${index + 1} / ${storyPages.length}
        </p>

        <div class="story-buttons">

          <button id="skip-story">
            跳過劇情
          </button>

          <button id="next-story">
            ${index === storyPages.length - 1
              ? '開始冒險'
              : '下一段'}
          </button>

        </div>

      </div>
    `;

    overlay.querySelector('#skip-story')
      .onclick = finish;

    overlay.querySelector('#next-story')
      .onclick = () => {

        index++;

        if (index >= storyPages.length) {

          finish();

        } else {

          render();
        }
      };
  }

  render();
}
