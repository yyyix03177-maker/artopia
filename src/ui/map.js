const locations = [

  {
    id: 'lobby',
    name: '中央大廳',
    icon: '🏰',
    x: 50,
    y: 50
  },

  {
    id: 'music',
    name: '音樂殿堂',
    icon: '🎹',
    x: 50,
    y: 16
  },

  {
    id: 'gallery',
    name: '藝術畫廊',
    icon: '🖼️',
    x: 17,
    y: 36
  },

  {
    id: 'color',
    name: '色彩實驗室',
    icon: '🎨',
    x: 83,
    y: 36
  },

  {
    id: 'quiz',
    name: '知識挑戰館',
    icon: '📚',
    x: 23,
    y: 82
  },

  {
    id: 'pet',
    name: '精靈小屋',
    icon: '🐾',
    x: 77,
    y: 82
  }

];

export function openMap(
  content,
  currentScene,
  onTravel
) {

  content.innerHTML = `
    <div class="adventure-menu">

      <p class="map-instruction">
        選擇想前往的展館，即可使用魔法傳送。
      </p>

      <div class="magic-map">

        <svg
          class="map-paths"
          viewBox="0 0 100 100"
          preserveAspectRatio="none">

          ${locations
            .filter(place => place.id !== 'lobby')
            .map(place => `
              <line
                x1="50"
                y1="50"
                x2="${place.x}"
                y2="${place.y}"
                stroke="#b99b6e"
                stroke-width="0.8"
                stroke-dasharray="2 2"
              />
            `).join('')}

        </svg>

        <div class="map-decoration map-star-one">
          ✦
        </div>

        <div class="map-decoration map-star-two">
          ✧
        </div>

        <div class="map-decoration map-star-three">
          ✦
        </div>

        ${locations.map(place => `

          <button
            class="map-location
              ${currentScene === place.id
                ? 'current-location' : ''}"
            data-destination="${place.id}"
            style="
              left:${place.x}%;
              top:${place.y}%;
            ">

            <span class="map-location-icon">
              ${place.icon}
            </span>

            <span class="map-location-name">
              ${place.name}
            </span>

            ${currentScene === place.id
              ? '<small>目前位置</small>'
              : ''}

          </button>

        `).join('')}

      </div>

      <p class="map-footer">
        ✦ 魔法傳送不消耗藝術能量 ✦
      </p>

    </div>
  `;

  content.querySelectorAll('[data-destination]')
    .forEach(button => {

      button.onclick = () => {

        onTravel(button.dataset.destination);

      };

    });

}