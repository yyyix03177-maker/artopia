
export function createMobileControls({
  keys,
  canMove,
  onLook
}) {

  const isMobile =
    matchMedia('(pointer: coarse)').matches ||
    navigator.maxTouchPoints > 0;

  if (!isMobile) return;

  // =========================
  // 手機操作介面
  // =========================

  const root = document.createElement('div');

  root.id = 'mobile-controls';

  root.innerHTML = `
    <div id="mobile-joystick">
      <span class="joy-up">▲</span>
      <span class="joy-down">▼</span>
      <span class="joy-left">◀</span>
      <span class="joy-right">▶</span>
      <div id="joystick-knob"></div>
    </div>

    <div id="mobile-actions">

      <button id="mobile-front">
        <strong>C</strong>
        <span>正面</span>
      </button>

      <button id="mobile-view">
        <strong>V</strong>
        <span>視角</span>
      </button>

      <button id="mobile-interact">
        <strong>E</strong>
        <span>互動</span>
      </button>

    </div>

    <div id="mobile-look-hint">
      滑動畫面轉向
    </div>
  `;

  document.body.appendChild(root);

  // =========================
  // 固定三顆按鈕的位置
  // =========================

  const actions =
    root.querySelector('#mobile-actions');

  actions.style.setProperty(
    'display', 'grid', 'important'
  );

  actions.style.setProperty(
    'grid-template-columns',
    'repeat(2, 56px)',
    'important'
  );

  actions.style.setProperty(
    'grid-template-rows',
    'repeat(2, 56px)',
    'important'
  );

  actions.style.setProperty(
    'gap', '8px', 'important'
  );

  actions.querySelectorAll('button')
    .forEach(button => {

      button.style.setProperty(
        'position', 'static', 'important'
      );

      button.style.setProperty(
        'transform', 'none', 'important'
      );

      button.style.setProperty(
        'margin', '0', 'important'
      );

    });

  root.querySelector('#mobile-front')
    .style.setProperty(
      'grid-area', '1 / 1', 'important'
    );

  root.querySelector('#mobile-view')
    .style.setProperty(
      'grid-area', '1 / 2', 'important'
    );

  const interactButton =
    root.querySelector('#mobile-interact');

  interactButton.style.setProperty(
    'grid-area',
    '2 / 1 / 3 / 3',
    'important'
  );

  interactButton.style.setProperty(
    'justify-self', 'center', 'important'
  );

  // =========================
  // 虛擬搖桿
  // =========================

  const joystick =
    root.querySelector('#mobile-joystick');

  const knob =
    root.querySelector('#joystick-knob');

  let joystickPointer = null;

  // 模擬鍵盤操作

  function sendKey(code) {

    const key = code === 'Escape'
      ? 'Escape'
      : code.replace('Key', '').toLowerCase();

    window.dispatchEvent(
      new KeyboardEvent('keydown', {
        code,
        key,
        bubbles: true
      })
    );

    window.dispatchEvent(
      new KeyboardEvent('keyup', {
        code,
        key,
        bubbles: true
      })
    );

  }

  function moveJoystick(event) {

    if (!canMove()) return;

    const rect =
      joystick.getBoundingClientRect();

    const centerX =
      rect.left + rect.width / 2;

    const centerY =
      rect.top + rect.height / 2;

    let dx = event.clientX - centerX;
    let dy = event.clientY - centerY;

    const maxDistance = rect.width * 0.32;

    const distance = Math.hypot(dx, dy);

    if (distance > maxDistance) {

      dx = dx / distance * maxDistance;
      dy = dy / distance * maxDistance;

    }

    knob.style.transform =
      `translate(${dx}px, ${dy}px)`;

    const threshold = maxDistance * 0.2;

    keys.KeyW = dy < -threshold;
    keys.KeyS = dy > threshold;
    keys.KeyA = dx < -threshold;
    keys.KeyD = dx > threshold;

  }

  function stopJoystick() {

    joystickPointer = null;

    keys.KeyW = false;
    keys.KeyS = false;
    keys.KeyA = false;
    keys.KeyD = false;

    knob.style.transform =
      'translate(0px, 0px)';

  }

  joystick.addEventListener(
    'pointerdown',
    event => {

      if (!canMove()) return;
      if (joystickPointer !== null) return;

      event.preventDefault();

      joystickPointer = event.pointerId;

      joystick.setPointerCapture(
        event.pointerId
      );

      moveJoystick(event);

    }
  );

  joystick.addEventListener(
    'pointermove',
    event => {

      if (
        event.pointerId === joystickPointer
      ) {

        moveJoystick(event);

      }

    }
  );

  function endJoystick(event) {

    if (event.pointerId === joystickPointer) {

      stopJoystick();

    }

  }

  joystick.addEventListener(
    'pointerup', endJoystick
  );

  joystick.addEventListener(
    'pointercancel', endJoystick
  );

  joystick.addEventListener(
    'lostpointercapture', endJoystick
  );

  // =========================
  // 互動按鈕
  // =========================

  root.querySelector('#mobile-interact')
    .addEventListener('click', () => {

      sendKey('KeyE');

    });

  // 切換第一及第三人稱

  root.querySelector('#mobile-view')
    .addEventListener('click', () => {

      sendKey('KeyV');

    });

  // 查看角色正面

  root.querySelector('#mobile-front')
    .addEventListener('click', () => {

      sendKey('KeyC');

    });

  // =========================
  // 手指滑動畫面轉向
  // =========================

  let lookPointer = null;

  let lastX = 0;
  let lastY = 0;

  document.addEventListener(
    'pointerdown',
    event => {

      if (event.pointerType === 'mouse') return;

      if (!canMove()) return;

      if (lookPointer !== null) return;

      if (
        !(event.target instanceof HTMLCanvasElement)
      ) return;

      if (
        event.clientX < innerWidth * 0.35
      ) return;

      lookPointer = event.pointerId;

      lastX = event.clientX;
      lastY = event.clientY;

      event.target.setPointerCapture(
        event.pointerId
      );

    }
  );

  document.addEventListener(
    'pointermove',
    event => {

      if (event.pointerId !== lookPointer) {

        return;

      }

      if (!canMove()) {

        lookPointer = null;
        return;

      }

      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;

      onLook(dx, dy);

      lastX = event.clientX;
      lastY = event.clientY;

    }
  );

  function endLook(event) {

    if (event.pointerId === lookPointer) {

      lookPointer = null;

    }

  }

  document.addEventListener(
    'pointerup', endLook
  );

  document.addEventListener(
    'pointercancel', endLook
  );

  document.addEventListener(
    'lostpointercapture', endLook
  );

  // =========================
  // 避免切換畫面後持續移動
  // =========================

  function resetControls() {

    stopJoystick();

    lookPointer = null;

  }

  window.addEventListener(
    'blur', resetControls
  );

  document.addEventListener(
    'visibilitychange', resetControls
  );

  function visible(element) {

    return element &&
      getComputedStyle(element).display !== 'none' &&
      getComputedStyle(element).visibility !== 'hidden';

  }

  // =========================
  // 自動隱藏及顯示操作介面
  // =========================

  function updateVisibility() {

    const panel =
      document.getElementById('game-panel');

    const start =
      document.getElementById('start-screen');

    const story =
      document.querySelector('.story-overlay');

    const ending =
      document.querySelector('.ending-overlay');

    const hidden =
      visible(panel) ||
      visible(start) ||
      visible(story) ||
      visible(ending);

    root.style.display =
      hidden ? 'none' : 'block';

    if (hidden || !canMove()) {

      resetControls();

    }

    requestAnimationFrame(updateVisibility);

  }

  updateVisibility();

}
