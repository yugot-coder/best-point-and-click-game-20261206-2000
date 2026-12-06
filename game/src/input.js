// Mouse, touch and keyboard input over the canvas: hit-tests the hotspots in
// stage coordinates, drives the hover cursor and tooltip, and forwards clicks
// to the state machine. Keyboard: Tab cycles hotspots, Enter activates, 1/2 arm
// inventory items, Esc closes dialogue, R restarts, M mutes.
import { FIELD, HOTSPOTS } from './config.js';
import { clickHotspot } from './state.js';
import { sfx, unlockAudio, startRain } from './audio.js';

export function hitHotspot(x, y) {
  for (const [id, h] of Object.entries(HOTSPOTS)) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return id;
  }
  return null;
}

export function createInput(canvas, state, hooks) {
  const order = Object.keys(HOTSPOTS);
  let hoverId = null;
  let focusIndex = -1;

  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  function setHover(id) {
    if (hoverId === id) return;
    hoverId = id;
    canvas.style.cursor = id ? 'pointer' : 'default';
    hooks.onHover(id);
  }

  function activate(id) {
    unlockAudio();
    startRain();
    clickHotspot(state, id);
    hooks.onAction(id);
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toStage(event);
    setHover(hitHotspot(p.x, p.y));
    hooks.onPointer(p);
  });

  canvas.addEventListener('pointerleave', () => setHover(null));

  canvas.addEventListener('pointerdown', (event) => {
    const p = toStage(event);
    const id = hitHotspot(p.x, p.y);
    if (id) {
      activate(id);
    } else {
      hooks.onMiss(p);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      focusIndex = (focusIndex + 1) % order.length;
      setHover(order[focusIndex]);
      hooks.onHover(order[focusIndex]);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      const id = focusIndex >= 0 ? order[focusIndex] : hoverId;
      if (id) {
        event.preventDefault();
        activate(id);
      }
      return;
    }
    if (event.key === 'Escape') {
      hooks.onDismiss();
      return;
    }
    if (event.key === '1' || event.key === '2') {
      hooks.onSelectSlot(Number(event.key) - 1);
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      hooks.onRestart();
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      hooks.onMute();
    }
  });

  return {
    get hoverId() {
      return hoverId;
    },
    setHover,
    activate,
    focusHotspot(index) {
      focusIndex = index;
      setHover(order[focusIndex]);
      hooks.onHover(order[focusIndex]);
    },
  };
}

export { sfx };
