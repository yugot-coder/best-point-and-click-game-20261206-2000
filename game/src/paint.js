// The painted scene: one stormy night at the lighthouse, drawn fresh every frame
// on a 1280x720 canvas. No images, no assets — every hill, wave and roofline is code.
import { FIELD, HOTSPOTS, PALETTE } from './config.js';

/** Small deterministic PRNG so the rain and waves look the same in every screenshot. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RAIN_COUNT = 130;
const rainSeed = mulberry32(20261206);
const rainDrops = Array.from({ length: RAIN_COUNT }, () => ({
  x: rainSeed() * FIELD.width,
  y: rainSeed() * FIELD.height,
  len: 10 + rainSeed() * 14,
  speed: 520 + rainSeed() * 260,
}));

const waveSeed = mulberry32(77);
const waves = Array.from({ length: 9 }, (_, i) => ({
  y: 478 + i * 20,
  phase: waveSeed() * Math.PI * 2,
  amp: 3 + waveSeed() * 4,
  x0: waveSeed() * 300,
}));

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function sky(ctx, time, peaked) {
  const g = ctx.createLinearGradient(0, 0, 0, 470);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, 472);

  // The moon, half-swallowed by cloud.
  const moon = ctx.createRadialGradient(1050, 110, 8, 1050, 110, 120);
  moon.addColorStop(0, 'rgba(240, 232, 200, 0.85)');
  moon.addColorStop(0.35, 'rgba(220, 210, 180, 0.28)');
  moon.addColorStop(1, 'rgba(220, 210, 180, 0)');
  ctx.fillStyle = moon;
  ctx.fillRect(920, 0, 260, 240);
  ctx.fillStyle = '#e9e2c8';
  ellipse(ctx, 1050, 110, 34, 34);
  ctx.fillStyle = 'rgba(180, 170, 140, 0.5)';
  ellipse(ctx, 1038, 100, 7, 7);
  ellipse(ctx, 1062, 122, 5, 5);

  // Storm clouds, layered and slow.
  ctx.fillStyle = 'rgba(16, 20, 38, 0.85)';
  for (let i = 0; i < 7; i += 1) {
    const cx = 120 + i * 190 + Math.sin(time * 0.05 + i) * 12;
    const cy = 60 + (i % 3) * 42;
    ellipse(ctx, cx, cy, 150, 34);
    ellipse(ctx, cx + 80, cy + 14, 120, 28);
  }
  ctx.fillStyle = 'rgba(38, 44, 70, 0.7)';
  for (let i = 0; i < 6; i += 1) {
    const cx = 60 + i * 220 + Math.cos(time * 0.04 + i * 2) * 10;
    ellipse(ctx, cx, 150 + (i % 2) * 36, 130, 26);
  }

  // Lightning: a brief flash every so often, harder once the storm peaks.
  const cycle = peaked ? 7 : 16;
  const phase = time % cycle;
  if (phase < 0.22) {
    const alpha = phase < 0.11 ? 0.5 - phase * 2 : (phase - 0.11) * 2;
    ctx.fillStyle = `rgba(210, 220, 255, ${Math.max(0, alpha * 0.35)})`;
    ctx.fillRect(0, 0, FIELD.width, 472);
    drawBolt(ctx, 300, 40);
  }
}

function drawBolt(ctx, x, y) {
  ctx.strokeStyle = 'rgba(235, 240, 255, 0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - 18, y + 60);
  ctx.lineTo(x + 6, y + 60);
  ctx.lineTo(x - 14, y + 130);
  ctx.lineTo(x + 10, y + 130);
  ctx.lineTo(x - 4, y + 200);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(235, 240, 255, 0.25)';
  ctx.lineWidth = 9;
  ctx.stroke();
}

function sea(ctx, time, lit) {
  const g = ctx.createLinearGradient(0, 460, 0, 660);
  g.addColorStop(0, PALETTE.seaTop);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 460, FIELD.width, 200);

  // A little ship out on the water, waiting for the light.
  ctx.fillStyle = '#0a1220';
  ctx.beginPath();
  ctx.moveTo(150, 448);
  ctx.lineTo(232, 448);
  ctx.lineTo(216, 462);
  ctx.lineTo(166, 462);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(188, 414, 4, 36);
  ctx.beginPath();
  ctx.moveTo(192, 414);
  ctx.lineTo(192, 440);
  ctx.lineTo(214, 440);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = lit ? '#ffe9a8' : '#5a6a7a';
  ellipse(ctx, 190, 420, 3, 3);

  // Rolling wave lines with foam.
  ctx.strokeStyle = 'rgba(191, 227, 232, 0.35)';
  ctx.lineWidth = 2;
  for (const w of waves) {
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 16) {
      const y = w.y + Math.sin(x / 90 + w.phase + time * 0.9) * w.amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Foam flecks near the rocks.
  ctx.fillStyle = 'rgba(191, 227, 232, 0.5)';
  for (let i = 0; i < 14; i += 1) {
    const fx = 420 + ((i * 67) % 440) + Math.sin(time * 1.3 + i) * 6;
    const fy = 640 + ((i * 29) % 18);
    ellipse(ctx, fx, fy, 5 + (i % 3), 2);
  }
}

function rocks(ctx) {
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 668);
  ctx.lineTo(120, 640);
  ctx.lineTo(260, 656);
  ctx.lineTo(380, 628);
  ctx.lineTo(520, 646);
  ctx.lineTo(640, 632);
  ctx.lineTo(780, 650);
  ctx.lineTo(920, 630);
  ctx.lineTo(1060, 652);
  ctx.lineTo(1180, 636);
  ctx.lineTo(1280, 656);
  ctx.lineTo(1280, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.rockHi;
  ctx.beginPath();
  ctx.moveTo(120, 640);
  ctx.lineTo(260, 656);
  ctx.lineTo(380, 628);
  ctx.lineTo(300, 668);
  ctx.lineTo(180, 664);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(920, 630);
  ctx.lineTo(1060, 652);
  ctx.lineTo(1180, 636);
  ctx.lineTo(1080, 668);
  ctx.lineTo(980, 664);
  ctx.closePath();
  ctx.fill();
  // Grass tufts on the rock.
  ctx.strokeStyle = '#4a5a3a';
  ctx.lineWidth = 2;
  for (const [gx, gy] of [[210, 648], [330, 640], [980, 644], [1120, 646]]) {
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 5, gy - 12);
    ctx.moveTo(gx + 3, gy);
    ctx.lineTo(gx + 4, gy - 14);
    ctx.moveTo(gx + 7, gy);
    ctx.lineTo(gx + 11, gy - 10);
    ctx.stroke();
  }
}

function lighthouse(ctx, state, time) {
  const cx = 650;
  // Tower: tapered, white with two red bands.
  ctx.fillStyle = PALETTE.tower;
  ctx.beginPath();
  ctx.moveTo(cx - 52, 650);
  ctx.lineTo(cx - 38, 212);
  ctx.lineTo(cx + 38, 212);
  ctx.lineTo(cx + 52, 650);
  ctx.closePath();
  ctx.fill();
  // Shading on the tower's right edge.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  ctx.beginPath();
  ctx.moveTo(cx + 20, 212);
  ctx.lineTo(cx + 38, 212);
  ctx.lineTo(cx + 52, 650);
  ctx.lineTo(cx + 30, 650);
  ctx.closePath();
  ctx.fill();
  // Red bands.
  ctx.fillStyle = PALETTE.towerBand;
  ctx.fillRect(cx - 47, 330, 94, 42);
  ctx.fillRect(cx - 50, 470, 100, 42);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fillRect(cx - 47, 330, 94, 6);
  ctx.fillRect(cx - 50, 470, 100, 6);

  // The storm door, arched, with a brass handle.
  ctx.fillStyle = '#3d2f1e';
  ctx.beginPath();
  ctx.moveTo(cx - 25, 650);
  ctx.lineTo(cx - 25, 585);
  ctx.arc(cx, 585, 25, Math.PI, 0);
  ctx.lineTo(cx + 25, 650);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6e5636';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, 565);
  ctx.lineTo(cx, 650);
  ctx.stroke();
  ctx.fillStyle = '#d9a521';
  ellipse(ctx, cx + 14, 612, 4, 4);

  // Gallery platform and railing.
  ctx.fillStyle = '#2c2f38';
  ctx.fillRect(cx - 62, 204, 124, 12);
  ctx.strokeStyle = '#3d4252';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 58, 204);
  ctx.lineTo(cx - 58, 178);
  ctx.lineTo(cx + 58, 178);
  ctx.lineTo(cx + 58, 204);
  ctx.stroke();
  ctx.lineWidth = 2;
  for (let x = cx - 44; x <= cx + 44; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, 178);
    ctx.lineTo(x, 204);
    ctx.stroke();
  }

  // Lamp room: glass panes, frame, and the lamp itself.
  const lit = state.lampLit;
  const primed = state.lampPrimed;
  ctx.fillStyle = '#1c1f28';
  ctx.fillRect(cx - 38, 128, 76, 52);
  const glass = lit ? PALETTE.lampHot : primed ? PALETTE.lampAmber : PALETTE.lampGlass;
  ctx.fillStyle = glass;
  for (let i = 0; i < 3; i += 1) {
    ctx.fillRect(cx - 32 + i * 24, 134, 18, 40);
  }
  if (lit || primed) {
    const glow = ctx.createRadialGradient(cx, 154, 4, cx, 154, 120);
    glow.addColorStop(0, lit ? 'rgba(255, 240, 190, 0.75)' : 'rgba(255, 179, 71, 0.4)');
    glow.addColorStop(1, 'rgba(255, 200, 100, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 120, 34, 240, 240);
  }
  // The lamp's heart: a bright core when lit.
  if (lit) {
    ctx.fillStyle = '#fffbe8';
    ellipse(ctx, cx, 154, 9, 12);
  } else if (primed) {
    ctx.fillStyle = 'rgba(255, 179, 71, 0.9)';
    ellipse(ctx, cx, 160, 6, 8);
  }
  // Roof cap and finial.
  ctx.fillStyle = PALETTE.towerBand;
  ctx.beginPath();
  ctx.moveTo(cx - 46, 128);
  ctx.lineTo(cx, 96);
  ctx.lineTo(cx + 46, 128);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9a521';
  ellipse(ctx, cx, 94, 4, 5);

  // The sweeping beam, once the lamp burns.
  if (lit) {
    const a = state.beamAngle;
    for (const dir of [a, a + Math.PI]) {
      const bx = cx + Math.cos(dir) * 420;
      const by = 154 + Math.sin(dir) * 130;
      const grad = ctx.createLinearGradient(cx, 154, bx, by);
      grad.addColorStop(0, 'rgba(255, 224, 150, 0.55)');
      grad.addColorStop(1, 'rgba(255, 224, 150, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx, 146);
      ctx.lineTo(bx + Math.sin(dir) * 26, by + Math.cos(dir) * 26);
      ctx.lineTo(bx - Math.sin(dir) * 26, by - Math.cos(dir) * 26);
      ctx.closePath();
      ctx.fill();
    }
    // Light spilled on the sea.
    const seaGlow = ctx.createRadialGradient(cx, 560, 10, cx, 560, 260);
    seaGlow.addColorStop(0, 'rgba(255, 220, 140, 0.22)');
    seaGlow.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = seaGlow;
    ctx.fillRect(cx - 260, 460, 520, 200);
  }
}

function keeper(ctx, state, time) {
  const x = 490;
  const bob = Math.sin(time * 1.4) * 1.5;
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ellipse(ctx, x, 652, 46, 8);
  // Legs and boots.
  ctx.fillStyle = '#2e2a24';
  ctx.fillRect(x - 16, 600, 13, 48);
  ctx.fillRect(x + 4, 600, 13, 48);
  ctx.fillStyle = '#1c1813';
  ctx.fillRect(x - 19, 642, 18, 8);
  ctx.fillRect(x + 3, 642, 18, 8);
  // Oilskin coat.
  ctx.fillStyle = PALETTE.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(x - 26, 606);
  ctx.lineTo(x - 20, 516);
  ctx.quadraticCurveTo(x, 500, x + 20, 516);
  ctx.lineTo(x + 26, 606);
  ctx.quadraticCurveTo(x, 616, x - 26, 606);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.beginPath();
  ctx.moveTo(x + 8, 510);
  ctx.lineTo(x + 20, 516);
  ctx.lineTo(x + 26, 606);
  ctx.lineTo(x + 12, 606);
  ctx.closePath();
  ctx.fill();
  // Coat buttons.
  ctx.fillStyle = '#5a4318';
  for (const by of [536, 556, 576]) ellipse(ctx, x, by, 2.5, 2.5);
  // Arms: one raised in greeting, one holding a lantern.
  ctx.strokeStyle = PALETTE.keeperCoat;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 16, 528);
  ctx.lineTo(x - 40, 500 + bob);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 16, 528);
  ctx.lineTo(x + 34, 566);
  ctx.stroke();
  // Lantern in the right hand, warm and swinging.
  const lx = x + 36 + Math.sin(time * 0.9) * 3;
  const ly = 576 + Math.sin(time * 0.9) * 2;
  const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 46);
  lg.addColorStop(0, 'rgba(255, 190, 90, 0.5)');
  lg.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = lg;
  ctx.fillRect(lx - 46, ly - 46, 92, 92);
  ctx.fillStyle = '#2c2f38';
  rr(ctx, lx - 7, ly - 12, 14, 24, 3);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  rr(ctx, lx - 4, ly - 7, 8, 14, 2);
  ctx.fill();
  // Head, beard and sou'wester hat.
  ctx.fillStyle = PALETTE.keeperSkin;
  ellipse(ctx, x, 486 + bob, 17, 19);
  ctx.fillStyle = PALETTE.keeperBeard;
  ctx.beginPath();
  ctx.moveTo(x - 15, 490 + bob);
  ctx.quadraticCurveTo(x, 522 + bob, x + 15, 490 + bob);
  ctx.quadraticCurveTo(x + 10, 506 + bob, x, 508 + bob);
  ctx.quadraticCurveTo(x - 10, 506 + bob, x - 15, 490 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1813';
  ellipse(ctx, x - 6, 482 + bob, 2, 2.5);
  ellipse(ctx, x + 6, 482 + bob, 2, 2.5);
  ctx.fillStyle = PALETTE.keeperHat;
  ctx.beginPath();
  ctx.moveTo(x - 26, 478 + bob);
  ctx.quadraticCurveTo(x, 452 + bob, x + 26, 478 + bob);
  ctx.quadraticCurveTo(x, 466 + bob, x - 26, 478 + bob);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, x, 470 + bob, 24, 5);
  // A speech wisp above him while he talks.
  if (state.dialogue && state.dialogue.speaker === 'Bram') {
    ctx.fillStyle = 'rgba(242, 234, 216, 0.9)';
    ellipse(ctx, x + 30, 436 + Math.sin(time * 2) * 3, 4, 4);
    ellipse(ctx, x + 42, 424 + Math.sin(time * 2) * 3, 6, 6);
    ellipse(ctx, x + 56, 410 + Math.sin(time * 2) * 3, 8, 8);
  }
}

function crateAndOil(ctx, state, time) {
  const cx = 826;
  const cy = 650;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ellipse(ctx, cx, cy + 2, 52, 7);
  // Crate.
  ctx.fillStyle = PALETTE.crate;
  ctx.fillRect(cx - 42, cy - 58, 84, 58);
  ctx.fillStyle = PALETTE.crateHi;
  ctx.fillRect(cx - 42, cy - 58, 84, 8);
  ctx.strokeStyle = '#4a3418';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 42, cy - 58, 84, 58);
  ctx.beginPath();
  ctx.moveTo(cx - 42, cy - 58);
  ctx.lineTo(cx + 42, cy);
  ctx.moveTo(cx + 42, cy - 58);
  ctx.lineTo(cx - 42, cy);
  ctx.stroke();
  // The oil can, still on the crate until it is taken.
  if (!state.inventory.includes('oil')) {
    const bob = Math.sin(time * 2.2) * 1.5;
    ctx.fillStyle = PALETTE.oilCan;
    rr(ctx, cx - 16, cy - 96 + bob, 34, 38, 5);
    ctx.fill();
    ctx.fillStyle = PALETTE.oilCanHi;
    rr(ctx, cx - 16, cy - 96 + bob, 34, 10, 5);
    ctx.fill();
    // Spout and handle.
    ctx.fillStyle = PALETTE.oilCan;
    ctx.beginPath();
    ctx.moveTo(cx + 16, cy - 88 + bob);
    ctx.lineTo(cx + 30, cy - 100 + bob);
    ctx.lineTo(cx + 30, cy - 92 + bob);
    ctx.lineTo(cx + 16, cy - 78 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.oilCan;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx + 1, cy - 98 + bob, 9, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(cx - 12, cy - 92 + bob, 5, 28);
  }
}

function rain(ctx, time, peaked) {
  ctx.strokeStyle = peaked ? 'rgba(190, 210, 235, 0.34)' : 'rgba(190, 210, 235, 0.2)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (const d of rainDrops) {
    const y = (d.y + time * d.speed) % FIELD.height;
    const x = d.x + (y / FIELD.height) * 40;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + d.len);
  }
  ctx.stroke();
}

function hotspotMarkers(ctx, state, time, hoverId) {
  const pulse = 0.5 + Math.sin(time * 3) * 0.5;
  for (const [id, h] of Object.entries(HOTSPOTS)) {
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const r = Math.max(h.w, h.h) / 2 + 8 + pulse * 5;
    const active = state.selected && id === 'lamp';
    const hovered = hoverId === id;
    ctx.strokeStyle = active
      ? `rgba(255, 207, 92, ${0.85})`
      : hovered
        ? 'rgba(255, 255, 255, 0.95)'
        : `rgba(255, 240, 200, ${0.45 + pulse * 0.3})`;
    ctx.lineWidth = hovered || active ? 3 : 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Label chip.
    ctx.font = `600 13px ${'"system-ui", sans-serif'}`;
    const w = ctx.measureText(h.label).width + 18;
    const lx = Math.max(6, Math.min(FIELD.width - w - 6, cx - w / 2));
    const ly = Math.max(6, h.y - 30);
    ctx.fillStyle = 'rgba(10, 14, 26, 0.78)';
    rr(ctx, lx, ly, w, 22, 11);
    ctx.fill();
    ctx.strokeStyle = hovered ? '#ffcf5c' : 'rgba(160, 170, 195, 0.7)';
    ctx.lineWidth = 1;
    rr(ctx, lx, ly, w, 22, 11);
    ctx.stroke();
    ctx.fillStyle = hovered ? '#ffcf5c' : '#f2ead8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.label, lx + w / 2, ly + 11.5);
    // A small hand-cursor dot at the hotspot's heart.
    ctx.fillStyle = hovered ? '#ffcf5c' : 'rgba(255, 240, 200, 0.85)';
    ellipse(ctx, cx, cy, 3, 3);
  }
}

function vignette(ctx) {
  const g = ctx.createRadialGradient(640, 360, 300, 640, 360, 780);
  g.addColorStop(0, 'rgba(0, 0, 0, 0)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

/** Paint the whole scene for `state` at `time` seconds. */
export function drawScene(ctx, state, time, hoverId = null) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  sky(ctx, time, state.stormPeaked);
  sea(ctx, time, state.lampLit);
  rocks(ctx);
  lighthouse(ctx, state, time);
  keeper(ctx, state, time);
  crateAndOil(ctx, state, time);
  rain(ctx, time, state.stormPeaked);
  hotspotMarkers(ctx, state, time, hoverId);
  vignette(ctx);
}
