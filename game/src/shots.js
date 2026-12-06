// The screenshot scenes behind ?shot=start|talk|use|win. Each one plays the real
// puzzle forward from a fresh state with the game's own handlers, then freezes at
// a fixed clock, so the frame is what a real play-through looks like and the same
// shot always gives the same frame.
import { clickHotspot, createGameState, selectItem } from './state.js';

export const SHOT_TIME = { start: 1.2, talk: 1.2, use: 2.0, win: 3.0 };

/**
 * Set `state` to the named scene and return the fixed clock, the hotspot to
 * highlight, and whether the win panel should show. Any other name is start.
 */
export function stageShot(name, state) {
  const fresh = createGameState();
  Object.keys(fresh).forEach((k) => {
    state[k] = fresh[k];
  });
  if (name === 'talk') {
    clickHotspot(state, 'keeper');
    clickHotspot(state, 'oilcan');
    clickHotspot(state, 'keeper');
    return { time: SHOT_TIME.talk, hoverId: 'keeper' };
  }
  if (name === 'use') {
    clickHotspot(state, 'keeper');
    clickHotspot(state, 'oilcan');
    clickHotspot(state, 'keeper');
    selectItem(state, 'oil');
    clickHotspot(state, 'lamp');
    selectItem(state, 'matches');
    return { time: SHOT_TIME.use, hoverId: 'lamp' };
  }
  if (name === 'win') {
    clickHotspot(state, 'keeper');
    clickHotspot(state, 'oilcan');
    clickHotspot(state, 'keeper');
    selectItem(state, 'oil');
    clickHotspot(state, 'lamp');
    selectItem(state, 'matches');
    clickHotspot(state, 'lamp');
    state.beamAngle = 0.6;
    state.startedAt = 0;
    state.wonAt = 47000;
    state.clicks = 7;
    return { time: SHOT_TIME.win, hoverId: null };
  }
  clickHotspot(state, 'keeper');
  return { time: SHOT_TIME.start, hoverId: 'oilcan' };
}
