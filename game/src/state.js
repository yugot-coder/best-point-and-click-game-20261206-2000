// The game's state and its puzzle rules. Every click in the game funnels through
// here, so the same logic drives both live play and the staged screenshots.
import { DIALOGUE, STEPS, STORM_SECONDS } from './config.js';
import { sfx } from './audio.js';

export const ITEM_OIL = 'oil';
export const ITEM_MATCHES = 'matches';

export function createGameState() {
  return {
    step: 0, // index into STEPS; 5 means won
    inventory: [], // ITEM_OIL and/or ITEM_MATCHES, in pickup order
    selected: null, // the inventory item armed for use, or null
    lampPrimed: false,
    lampLit: false,
    won: false,
    dialogue: null, // { speaker, text } or null
    toast: null,
    clicks: 0,
    startedAt: null,
    wonAt: null,
    stormLeft: STORM_SECONDS,
    stormPeaked: false,
    beamAngle: 0,
  };
}

function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

function hasItem(state, item) {
  return state.inventory.includes(item);
}

function advance(state, step) {
  state.step = Math.max(state.step, step);
}

/** Talking to Bram: his lines track the puzzle, and he hands over the matches at step 2. */
export function talkToKeeper(state) {
  sfx.talk();
  if (state.won) {
    say(state, 'Bram', DIALOGUE.win);
    return;
  }
  if (state.step === 0) {
    say(state, 'Bram', DIALOGUE.intro);
    advance(state, 1);
  } else if (state.step === 1) {
    // With the oil in hand, Bram hands over the matches in the same beat.
    if (hasItem(state, ITEM_OIL)) {
      if (!hasItem(state, ITEM_MATCHES)) {
        state.inventory.push(ITEM_MATCHES);
        sfx.pickup();
        say(state, 'Bram', DIALOGUE.takeMatches);
      } else {
        say(state, 'Bram', DIALOGUE.afterMatches);
      }
      advance(state, 3);
    } else {
      say(state, 'Bram', DIALOGUE.intro);
    }
  } else if (state.step === 2) {
    if (!hasItem(state, ITEM_MATCHES)) {
      state.inventory.push(ITEM_MATCHES);
      sfx.pickup();
      say(state, 'Bram', DIALOGUE.takeMatches);
      advance(state, 3);
    } else {
      say(state, 'Bram', DIALOGUE.afterMatches);
    }
  } else if (state.step === 3) {
    say(state, 'Bram', state.lampPrimed ? DIALOGUE.lampPrimed : DIALOGUE.afterMatches);
  } else if (state.step === 4) {
    say(state, 'Bram', DIALOGUE.lampPrimed);
  }
}

/** Picking up the oil can from the crate. */
export function takeOil(state) {
  if (state.won) return;
  if (hasItem(state, ITEM_OIL)) {
    say(state, 'You', DIALOGUE.alreadyOil);
    sfx.error();
    return;
  }
  state.inventory.push(ITEM_OIL);
  sfx.pickup();
  say(state, 'You', DIALOGUE.takeOil);
  advance(state, 2);
}

/** The storm door: flavour only, bolted shut. */
export function tryDoor(state) {
  if (state.won) return;
  sfx.error();
  say(state, 'You', DIALOGUE.doorLocked);
}

/**
 * Using the armed inventory item on a hotspot. `target` is a hotspot id.
 * Returns true when the click did something meaningful.
 */
export function useOn(state, target) {
  if (state.won) return false;
  const item = state.selected;
  if (target === 'lamp') {
    if (item === ITEM_OIL) {
      if (state.lampPrimed) {
        say(state, 'You', DIALOGUE.lampPrimed);
        return false;
      }
      state.lampPrimed = true;
      state.selected = null;
      sfx.pour();
      say(state, 'You', DIALOGUE.pourOil);
      advance(state, 4);
      return true;
    }
    if (item === ITEM_MATCHES) {
      if (!state.lampPrimed) {
        say(state, 'Bram', DIALOGUE.lampDry);
        sfx.error();
        return false;
      }
      state.lampLit = true;
      state.won = true;
      state.selected = null;
      state.wonAt = performance.now();
      sfx.strike();
      setTimeout(() => sfx.ignite(), 180);
      setTimeout(() => sfx.win(), 700);
      say(state, 'Bram', DIALOGUE.win);
      advance(state, 5);
      return true;
    }
    // No item armed: describe the lamp's state.
    say(
      state,
      'You',
      state.lampPrimed ? DIALOGUE.lampPrimed : 'The lamp room is dark and dry. It needs oil, then a flame.',
    );
    return false;
  }
  if (item && target !== 'lamp') {
    say(state, 'You', DIALOGUE.wrongUse);
    sfx.error();
    return false;
  }
  return false;
}

/** A plain click on a hotspot with no item armed. */
export function clickHotspot(state, id) {
  state.clicks += 1;
  if (state.startedAt === null) state.startedAt = performance.now();
  if (state.selected) {
    const used = useOn(state, id);
    if (used) state.selected = null;
    return;
  }
  if (id === 'keeper') talkToKeeper(state);
  else if (id === 'oilcan') takeOil(state);
  else if (id === 'door') tryDoor(state);
  else if (id === 'lamp') useOn(state, 'lamp');
}

/** Arm (or disarm) an inventory item for use. */
export function selectItem(state, item) {
  if (!hasItem(state, item)) return;
  state.selected = state.selected === item ? null : item;
  sfx.click();
}

/** The storm clock: flavour only, it peaks and stays peaked. */
export function tickStorm(state, dt) {
  if (state.stormLeft > 0) {
    state.stormLeft = Math.max(0, state.stormLeft - dt);
    if (state.stormLeft === 0) state.stormPeaked = true;
  }
  if (state.lampLit) state.beamAngle += dt * 0.55;
}

export function objective(state) {
  return STEPS[Math.min(state.step, STEPS.length - 1)];
}

export function resetGame(state) {
  const fresh = createGameState();
  Object.keys(fresh).forEach((k) => {
    state[k] = fresh[k];
  });
}
