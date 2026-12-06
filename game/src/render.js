// The renderer: owns the canvas, scales the fixed 1280x720 stage to the window
// (letterboxed, never stretched), and hands each frame to the painter.
import { FIELD } from './config.js';
import { drawScene } from './paint.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(FIELD.width * dpr);
    canvas.height = Math.round(FIELD.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Letterbox the stage into the window: never stretched, always centred.
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    const w = Math.floor(FIELD.width * scale);
    const h = Math.floor(FIELD.height * scale);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    canvas.style.left = `${Math.floor((window.innerWidth - w) / 2)}px`;
    canvas.style.top = `${Math.floor((window.innerHeight - h) / 2)}px`;
  }

  resize();
  window.addEventListener('resize', resize);

  return {
    /** Paint `state` at clock `time`, highlighting `hoverId`'s hotspot. */
    draw(state, time, hoverId = null) {
      drawScene(ctx, state, time, hoverId);
    },
  };
}
