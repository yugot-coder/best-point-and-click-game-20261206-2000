// Boot and the one loop: the world advances in real time, the storm clock ticks,
// and the renderer paints the scene every frame. The dialogue, inventory and win
// panel are DOM; the painted world is the canvas.
//
// ?shot=start|talk|use|win stages that scene instead of running the loop, paints
// it twice and sets window.__shotReady for a screenshot. ?seed is accepted and
// ignored: the scene is deterministic already.
import { createGameState, resetGame, selectItem, tickStorm } from './state.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { createUI } from './ui.js';
import { stageShot } from './shots.js';
import { sfx, startRain, unlockAudio } from './audio.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const state = createGameState();
const renderer = createRenderer(canvas);
// A handle for automated play-testing; the game never reads it itself.
window.__keeperGame = state;

const ui = createUI(state, {
  onSelectItem(item) {
    selectItem(state, item);
  },
  onDismiss() {
    state.dialogue = null;
    ui.render();
  },
  onRestart() {
    resetGame(state);
    ui.renderInventory();
    ui.announce('A fresh night. Talk to Bram, the keeper.');
    sfx.click();
  },
});

const input = createInput(canvas, state, {
  onHover(id) {
    // The tooltip follows the pointer; hover alone only changes the cursor.
    if (!id) ui.hideTooltip();
  },
  onPointer(p) {
    const rect = canvas.getBoundingClientRect();
    const id = input.hoverId;
    if (id) {
      ui.showTooltip(
        id,
        hotspotLabel(id),
        rect.left + (p.x / 1280) * rect.width,
        rect.top + (p.y / 720) * rect.height,
      );
    }
  },
  onAction() {
    ui.render();
  },
  onMiss() {
    // Clicking the scenery dismisses nothing, but wakes the audio on first touch.
    unlockAudio();
    startRain();
  },
  onDismiss() {
    state.dialogue = null;
    ui.render();
  },
  onSelectSlot(index) {
    const item = state.inventory[index];
    if (item) selectItem(state, item);
  },
  onRestart() {
    resetGame(state);
    ui.renderInventory();
  },
  onMute() {
    document.getElementById('mute-btn').click();
  },
});

function hotspotLabel(id) {
  return { lamp: 'Lamp Room', keeper: 'Bram the Keeper', oilcan: 'Oil Can', door: 'Storm Door' }[id] || id;
}

function runShot(name) {
  const scene = stageShot(name, state);
  ui.render();
  ui.finishDialogue();
  let painted = 0;
  function paint() {
    renderer.draw(state, scene.time, scene.hoverId);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();
  let thunderAt = 9;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    const t = now / 1000;
    tickStorm(state, dt);
    thunderAt -= dt;
    if (thunderAt <= 0) {
      thunderAt = 14 + Math.random() * 10;
      if (!state.won) sfx.thunder();
    }
    renderer.draw(state, t, input.hoverId);
    ui.render();
  }
  ui.announce(
    'The Lighthouse Keeper\u2019s Last Night. Talk to Bram, fetch the oil, and light the lamp before the storm.',
  );
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
