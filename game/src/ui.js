// The DOM overlay around the canvas: title and objective bar, storm clock,
// dialogue box with a typewriter, the two-slot inventory strip, the win panel
// and the hover tooltip. The canvas paints the world; this file talks to the player.
import { ITEM_MATCHES, ITEM_OIL, objective } from './state.js';
import { isMuted, setMuted } from './audio.js';

const OIL_SVG =
  '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">' +
  '<rect x="10" y="14" width="24" height="26" rx="4" fill="#b03a2e"/>' +
  '<rect x="10" y="14" width="24" height="7" rx="3" fill="#d95f4b"/>' +
  '<path d="M34 20 L44 12 L44 19 L34 26 Z" fill="#b03a2e"/>' +
  '<path d="M20 14 a8 8 0 0 1 8 -8" stroke="#b03a2e" stroke-width="3" fill="none"/>' +
  '<rect x="14" y="22" width="4" height="14" fill="rgba(255,255,255,0.3)"/></svg>';

const MATCH_SVG =
  '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">' +
  '<rect x="8" y="24" width="32" height="16" rx="3" fill="#8a6536"/>' +
  '<rect x="8" y="24" width="32" height="5" rx="2" fill="#a67c44"/>' +
  '<rect x="14" y="8" width="3" height="20" rx="1.5" fill="#e8c98a" transform="rotate(18 15 18)"/>' +
  '<circle cx="19" cy="7" r="3.5" fill="#d95f4b"/>' +
  '<rect x="26" y="8" width="3" height="20" rx="1.5" fill="#e8c98a" transform="rotate(-14 27 18)"/>' +
  '<circle cx="23" cy="7" r="3.5" fill="#d95f4b"/></svg>';

const ITEM_META = {
  [ITEM_OIL]: { name: 'Oil Can', svg: OIL_SVG, hint: 'Pour it into the lamp' },
  [ITEM_MATCHES]: { name: 'Matches', svg: MATCH_SVG, hint: 'Strike it on the lamp' },
};

export function createUI(state, hooks) {
  const el = (id) => document.getElementById(id);
  const objectiveEl = el('objective');
  const stormEl = el('storm-clock');
  const dialogueEl = el('dialogue');
  const speakerEl = el('dialogue-speaker');
  const textEl = el('dialogue-text');
  const inventoryEl = el('inventory');
  const winEl = el('win-panel');
  const winStatsEl = el('win-stats');
  const tooltipEl = el('tooltip');
  const statusEl = el('status');
  const muteBtn = el('mute-btn');
  const restartBtn = el('restart-btn');
  const againBtn = el('play-again-btn');

  let typeTimer = null;
  let lastDialogue = null;
  let lastStep = -1;
  let lastSelected = undefined;

  function fmtClock(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function renderInventory() {
    inventoryEl.innerHTML = '';
    for (const item of [ITEM_OIL, ITEM_MATCHES]) {
      const slot = document.createElement('button');
      slot.className = 'slot';
      slot.type = 'button';
      const owned = state.inventory.includes(item);
      const meta = ITEM_META[item];
      slot.setAttribute('aria-label', owned ? `${meta.name} — ${meta.hint}` : 'Empty slot');
      if (owned) {
        slot.innerHTML = `${meta.svg}<span class="slot-name">${meta.name}</span>`;
        slot.classList.add('filled');
        if (state.selected === item) slot.classList.add('selected');
        slot.addEventListener('click', () => hooks.onSelectItem(item));
      } else {
        slot.innerHTML = '<span class="slot-empty">—</span>';
        slot.disabled = true;
      }
      inventoryEl.appendChild(slot);
    }
  }

  function typeDialogue(text) {
    if (typeTimer) clearInterval(typeTimer);
    textEl.textContent = '';
    let i = 0;
    typeTimer = setInterval(() => {
      i += 1;
      textEl.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(typeTimer);
        typeTimer = null;
      }
    }, 14);
  }

  function renderDialogue() {
    const d = state.dialogue;
    if (!d) {
      dialogueEl.classList.add('hidden');
      lastDialogue = null;
      return;
    }
    dialogueEl.classList.remove('hidden');
    speakerEl.textContent = d.speaker;
    if (lastDialogue !== d.text) {
      lastDialogue = d.text;
      typeDialogue(d.text);
      statusEl.textContent = `${d.speaker}: ${d.text}`;
    }
  }

  function renderWin() {
    if (state.won) {
      winEl.classList.remove('hidden');
      const secs = state.startedAt !== null && state.wonAt !== null
        ? Math.max(1, Math.round((state.wonAt - state.startedAt) / 1000))
        : 0;
      winStatsEl.textContent =
        `Lit in ${secs}s · ${state.clicks} clicks · The ships are safe.`;
    } else {
      winEl.classList.add('hidden');
    }
  }

  /** Re-render every frame-cheap bit that can change; called once a frame. */
  function render() {
    if (state.step !== lastStep || state.selected !== lastSelected) {
      lastStep = state.step;
      lastSelected = state.selected;
      objectiveEl.textContent = `◆ ${objective(state)}`;
      renderInventory();
    }
    stormEl.textContent = state.stormPeaked
      ? '⚡ Storm overhead'
      : `Storm in ${fmtClock(state.stormLeft)}`;
    renderDialogue();
    renderWin();
  }

  function showTooltip(id, label, x, y) {
    if (!id) {
      tooltipEl.classList.add('hidden');
      return;
    }
    tooltipEl.textContent = state.selected
      ? `Use ${ITEM_META[state.selected].name} on ${label}`
      : label;
    tooltipEl.classList.remove('hidden');
    tooltipEl.style.left = `${x + 14}px`;
    tooltipEl.style.top = `${y + 10}px`;
  }

  function hideTooltip() {
    tooltipEl.classList.add('hidden');
  }

  muteBtn.addEventListener('click', () => {
    const m = setMuted(!isMuted());
    muteBtn.textContent = m ? '🔇 Sound off' : '🔊 Sound on';
    muteBtn.setAttribute('aria-pressed', String(m));
  });
  restartBtn.addEventListener('click', () => hooks.onRestart());
  againBtn.addEventListener('click', () => hooks.onRestart());
  dialogueEl.addEventListener('click', () => {
    if (typeTimer) {
      clearInterval(typeTimer);
      typeTimer = null;
      textEl.textContent = state.dialogue.text;
    } else {
      // A finished line: tapping it puts the dialogue away.
      hooks.onDismiss();
    }
  });

  /** Finish the current line at once (used by staged screenshots). */
  function finishDialogue() {
    if (typeTimer) {
      clearInterval(typeTimer);
      typeTimer = null;
    }
    if (state.dialogue) textEl.textContent = state.dialogue.text;
  }

  return {
    render,
    showTooltip,
    hideTooltip,
    renderInventory,
    finishDialogue,
    announce(message) {
      statusEl.textContent = message;
    },
  };
}
