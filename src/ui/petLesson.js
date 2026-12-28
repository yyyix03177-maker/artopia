
import {
  petCatalog,
  getPets,
  buyPet,
  renamePet,
  feedPet,
  selectPet,
  getActivePet,
  hidePet
} from '../systems/petManager.js';

import {
  getScore
} from '../systems/scoreManager.js';

import {
  playCorrect
} from '../systems/audioManager.js';

const petDescriptions = {

  cat: '喜歡安靜陪伴你的紫色小貓。',

  rabbit: '總是蹦蹦跳跳的粉色兔子。',

  fox: '有著蓬鬆尾巴的橘色狐狸。',

  penguin: '走起路來搖搖晃晃的小企鵝。',

  dog: '喜歡搖尾巴的奶油色狗狗。',

  dinosaur: '有著圓圓背刺的綠色小恐龍。'

};

export function openPetLesson(
  target,
  message = '',
  page = 0
) {

  const title =
    document.getElementById('panel-title');

  const content =
    document.getElementById('panel-text');

  content.innerHTML = '';

  const root = document.createElement('div');

  root.className = 'pet-v2';

  content.appendChild(root);

  function refresh(text = '', nextPage = page) {

    openPetLesson(target, text, nextPage);

  }

  // =========================
  // 上方資訊與功能切換
  // =========================

  const titles = {

    shop: '精靈兌換商店',

    collection: '我的精靈',

    care: '精靈照顧區'

  };

  title.textContent = titles[target];

  root.innerHTML = `

    <div class="pet-v2-header">

      <span>✨ 藝術能量：${getScore()}</span>

      <span>
        🐾 已收集 ${getPets().length}
        / ${petCatalog.length}
      </span>

    </div>

    <div class="pet-v2-tabs">

      <button data-tab="shop"
        class="${target === 'shop' ? 'active' : ''}">
        商店
      </button>

      <button data-tab="collection"
        class="${target === 'collection' ? 'active' : ''}">
        我的精靈
      </button>

      <button data-tab="care"
        class="${target === 'care' ? 'active' : ''}">
        照顧區
      </button>

    </div>

    <div class="pet-v2-body"></div>

    <div class="pet-v2-message"
      role="status">
    </div>

  `;

  const body =
    root.querySelector('.pet-v2-body');

  root.querySelector('.pet-v2-message')
    .textContent = message;

  root.querySelectorAll('[data-tab]')
    .forEach(button => {

      button.onclick = () => {

        openPetLesson(
          button.dataset.tab
        );

      };

    });

  // =========================
  // 精靈商店
  // =========================

  if (target === 'shop') {

    body.innerHTML = `

      <p class="pet-v2-intro">
        選擇你喜歡的精靈，
        邀請牠成為你的冒險夥伴！
      </p>

      <div class="pet-v2-grid">

        ${petCatalog.map(pet => {

          const owned = getPets().some(
            item => item.id === pet.id
          );

          const affordable =
            getScore() >= pet.price;

          return `

            <div class="pet-v2-card
              ${owned ? 'owned' : ''}">

              <div class="pet-v2-avatar"
                style="background:${pet.color}">

                ${pet.emoji}

              </div>

              <h3>${pet.name}</h3>

              <p class="pet-v2-price">
                ✨ ${pet.price}
              </p>

              <button
                data-buy="${pet.id}"
                ${owned || !affordable
                  ? 'disabled'
                  : ''}>

                ${owned
                  ? '已擁有'
                  : affordable
                    ? '兌換精靈'
                    : '能量不足'}

              </button>

            </div>

          `;

        }).join('')}

      </div>

    `;

    body.querySelectorAll('[data-buy]')
      .forEach(button => {

        button.onclick = () => {

          const result =
            buyPet(button.dataset.buy);

          if (result === '兌換成功！') {

            playCorrect();

            refresh(
              '兌換成功！快到我的精靈幫牠取名字吧！'
            );

          } else {

            refresh(result);

          }

        };

      });

    return;

  }

  // =========================
  // 檢查是否擁有精靈
  // =========================

  const pets = getPets();

  if (!pets.length) {

    body.innerHTML = `

      <div class="pet-v2-empty">

        <div>🐾</div>

        <h3>這裡還沒有精靈</h3>

        <p>
          完成學習任務，
          就能使用藝術能量兌換精靈。
        </p>

        <button class="go-shop">
          前往精靈商店
        </button>

      </div>

    `;

    body.querySelector('.go-shop')
      .onclick = () => {

        openPetLesson('shop');

      };

    return;

  }

  page = Math.max(
    0,
    Math.min(page, pets.length - 1)
  );

  const pet = pets[page];

  const active =
    getActivePet()?.id === pet.id;

  // =========================
  // 精靈詳細卡片
  // =========================

  body.innerHTML = `

    <div class="pet-v2-detail">

      <div class="pet-v2-profile">

        <div class="pet-v2-big-avatar"
          style="background:${pet.color}">

          ${pet.emoji}

        </div>

        <h2 class="pet-v2-name"></h2>

        <p>${pet.name}</p>

        <span class="pet-v2-status">

          ${active
            ? '正在陪伴你探索'
            : '正在小屋休息'}

        </span>

      </div>

      <div class="pet-v2-actions"></div>

    </div>

    <div class="pet-v2-pagination">

      <button class="pet-prev"
        ${page === 0 ? 'disabled' : ''}>
        ◀
      </button>

      <span>
        ${page + 1} / ${pets.length}
      </span>

      <button class="pet-next"
        ${page === pets.length - 1
          ? 'disabled'
          : ''}>
        ▶
      </button>

    </div>

  `;

  body.querySelector('.pet-v2-name')
    .textContent = pet.nickname;

  body.querySelector('.pet-prev')
    .onclick = () => {

      refresh('', page - 1);

    };

  body.querySelector('.pet-next')
    .onclick = () => {

      refresh('', page + 1);

    };

  const actions =
    body.querySelector('.pet-v2-actions');

  // =========================
  // 我的精靈
  // =========================

  if (target === 'collection') {

    actions.innerHTML = `

      <h3>關於我的精靈</h3>

      <p>
        ${petDescriptions[pet.id] || ''}
      </p>

      <label for="pet-nickname">
        精靈的名字
      </label>

      <input
        id="pet-nickname"
        class="pet-v2-input"
        maxlength="12"
        placeholder="輸入新的名字"
      >

      <button class="rename-pet">
        確認命名
      </button>

      <button class="select-pet">

        ${active
          ? '讓精靈休息'
          : '讓精靈跟隨我'}

      </button>

      <p class="pet-v2-small">
        可以免費修改名字，
        最多輸入 12 個字元。
      </p>

    `;

    const input =
      actions.querySelector('.pet-v2-input');

    input.value = pet.nickname;

    function saveName() {

      const success =
        renamePet(pet.id, input.value);

      if (success) playCorrect();

      refresh(

        success

          ? '命名成功！'

          : '請輸入有效的名字。'

      );

    }

    actions.querySelector('.rename-pet')
      .onclick = saveName;

    input.addEventListener(
      'keydown',
      event => {

        if (
          event.key === 'Enter' &&
          !event.isComposing
        ) {

          event.preventDefault();
          saveName();

        }

      }
    );

    actions.querySelector('.select-pet')
      .onclick = () => {

        if (active) {

          hidePet();

          refresh('精靈回到小屋休息了。');

        } else {

          selectPet(pet.id);

          playCorrect();

          refresh('精靈準備好陪你探索了！');

        }

      };

  }

  // =========================
  // 精靈照顧區
  // =========================

  if (target === 'care') {

    const happiness = pet.happiness;

    let mood = '想要一點陪伴';

    let moodEmoji = '🥺';

    if (happiness >= 100) {

      mood = '超級開心！';
      moodEmoji = '🥰';

    } else if (happiness >= 70) {

      mood = '心情很好！';
      moodEmoji = '😊';

    } else if (happiness >= 50) {

      mood = '今天也很有精神';
      moodEmoji = '🙂';

    }

    actions.innerHTML = `

      <h3>精靈的心情</h3>

      <div class="pet-v2-mood">
        ${moodEmoji}
      </div>

      <p>${mood}</p>

      <div class="pet-v2-happiness">

        <span>開心度</span>

        <span>${happiness} / 100</span>

      </div>

      <div class="pet-v2-progress">

        <div style="width:${happiness}%"></div>

      </div>

      <button class="feed-pet"
        ${happiness >= 100 || getScore() < 5
          ? 'disabled'
          : ''}>

        ${happiness >= 100

          ? '已經非常開心了！'

          : getScore() < 5

            ? '藝術能量不足'

            : '🍎 餵食（✨ 5）'}

      </button>

      <p class="pet-v2-small">
        每次餵食增加 20 點開心度。
      </p>

    `;

    actions.querySelector('.feed-pet')
      .onclick = () => {

        const result = feedPet(pet.id);

        if (result.startsWith('餵食成功')) {

          playCorrect();

        }

        refresh(result);

      };

  }

}
