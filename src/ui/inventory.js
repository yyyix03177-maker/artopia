import {
  getInventory,
  getInventoryScore
} from '../systems/inventoryManager.js';

export function openInventory(content) {

  let category = 'all';
  let selected = null;
  let page = 0;

  const pageSize = 12;

  const categories = [
    ['all', '全部'],
    ['collectible', '收藏品'],
    ['pet', '精靈'],
    ['artwork', '作品']
  ];

  function render() {

    const inventory = getInventory();

    const items = inventory.filter(item =>
      category === 'all' ||
      item.category === category
    );

    const totalPages = Math.max(
      1, Math.ceil(items.length / pageSize)
    );

    page = Math.min(page, totalPages - 1);

    const visible = items.slice(
      page * pageSize,
      (page + 1) * pageSize
    );

    content.innerHTML = `
      <div class="adventure-menu">

        <div class="inventory-energy">
          ✨ 藝術能量：${getInventoryScore()}
          <span>收藏 ${inventory.length} 件</span>
        </div>

        <div class="inventory-tabs">

          ${categories.map(([id, name]) => `
            <button
              data-category="${id}"
              class="${category === id
                ? 'adventure-active' : ''}">
              ${name}
            </button>
          `).join('')}

        </div>

        <div class="inventory-layout">

          <div class="inventory-grid">

            ${Array.from(
              { length: pageSize },
              (_, i) => {

                const item = visible[i];

                if (!item) {

                  return `
                    <div class="inventory-slot empty-slot">
                      <span>＋</span>
                    </div>
                  `;

                }

                return `
                  <button
                    class="inventory-slot
                    ${selected?.id === item.id
                      ? 'selected-slot' : ''}"
                    data-item="${i}">

                    <span class="inventory-icon"></span>
                    <small class="inventory-name"></small>

                  </button>
                `;

              }
            ).join('')}

          </div>

          <div class="inventory-detail">

            <div id="inventory-preview"></div>

            <h3 id="inventory-item-name">
              我的收藏
            </h3>

            <p id="inventory-description">
              點選背包中的物品查看詳細資訊。
            </p>

          </div>

        </div>

        <div class="inventory-pagination">

          <button id="inventory-prev"
            ${page === 0 ? 'disabled' : ''}>
            ◀
          </button>

          <span>${page + 1} / ${totalPages}</span>

          <button id="inventory-next"
            ${page >= totalPages - 1
              ? 'disabled' : ''}>
            ▶
          </button>

        </div>

      </div>
    `;

    content.querySelectorAll('[data-item]')
      .forEach(button => {

        const item =
          visible[Number(button.dataset.item)];

        button.querySelector('.inventory-icon')
          .textContent = item.icon;

        button.querySelector('.inventory-name')
          .textContent = item.name;

        button.onclick = () => {

          selected = item;
          render();

        };

      });

    content.querySelectorAll('[data-category]')
      .forEach(button => {

        button.onclick = () => {

          category = button.dataset.category;

          selected = null;
          page = 0;

          render();

        };

      });

    content.querySelector('#inventory-prev')
      .onclick = () => {

        if (page > 0) {

          page--;
          selected = null;
          render();

        }

      };

    content.querySelector('#inventory-next')
      .onclick = () => {

        if (page < totalPages - 1) {

          page++;
          selected = null;
          render();

        }

      };

    const preview =
      content.querySelector('#inventory-preview');

    if (selected) {

      content.querySelector('#inventory-item-name')
        .textContent = selected.name;

      content.querySelector('#inventory-description')
        .textContent = selected.description;

      if (selected.image) {

        const image = document.createElement('img');

        image.src = selected.image;
        image.alt = selected.name;

        preview.appendChild(image);

      } else {

        preview.textContent = selected.icon;

      }

    } else {

      preview.textContent = '🎒';

    }

  }

  render();

}