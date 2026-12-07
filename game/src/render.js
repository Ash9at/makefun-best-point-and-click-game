// The Lantern Keeper — render: everything the player sees, painted on canvas.
// One clear job: draw the study, the people in it, and every panel.

import { CANVAS_W, CANVAS_H, ITEMS, currentHotspots } from './state.js';
import { endingText } from './dialogue.js';

const SCENE_H = 600;
const STRIP_Y = 606;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawGame(ctx, state) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  if (state.scene === 'tower') {
    drawTowerRoom(ctx, state);
  } else {
    drawWall(ctx, state);
    drawWindow(ctx, state);
    drawPortrait(ctx, state);
    drawBookshelf(ctx, state);
    drawFireplace(ctx, state);
    drawRug(ctx, state);
    drawDesk(ctx, state);
    drawChest(ctx, state);
    drawCat(ctx, state);
    drawTowerDoor(ctx, state);
  }
  drawMaren(ctx, state);
  drawHotspotMarkers(ctx, state);
  if (state.lampLit && state.scene === 'study') drawLampGlow(ctx, state);
  if (state.ending !== 0) drawEnding(ctx, state);
  else if (state.dialogue) drawDialogue(ctx, state);
  drawInventoryStrip(ctx, state);
  if (state.journalOpen) drawJournal(ctx, state);
}

// The tower stairs door in the study's back wall, behind the desk.
function drawTowerDoor(ctx, state) {
  const x = 1060, y = 310, w = 150, h = 170;
  ctx.fillStyle = '#2a1c0e';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#3d2a16';
  ctx.fillRect(x + 10, y + 10, w - 20, h - 10);
  ctx.strokeStyle = '#1a1208';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x + 10, y + 10 + i * 40); ctx.lineTo(x + w - 10, y + 10 + i * 40); ctx.stroke();
  }
  // Stone steps climbing up inside the doorway.
  ctx.fillStyle = '#4a4642';
  for (let i = 0; i < 4; i++) ctx.fillRect(x + 16 + i * 8, y + h - 18 - i * 26, w - 32 - i * 16, 10);
  // Brass knob.
  ctx.fillStyle = '#d8a94e';
  ctx.beginPath(); ctx.arc(x + w - 24, y + h / 2, 6, 0, Math.PI * 2); ctx.fill();
  if (state.lensInstalled) {
    ctx.fillStyle = 'rgba(255,217,138,0.35)';
    ctx.fillRect(x + 10, y + 10, w - 20, h - 10);
  }
}

// The lantern room: stone tower top, the great lamp, the storm on all sides.
function drawTowerRoom(ctx, state) {
  // Stone walls.
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, '#23272e');
  g.addColorStop(1, '#14161a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let y = 80; y < SCENE_H; y += 80) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CANVAS_W, y); ctx.stroke();
  }
  // Stone floor.
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(0, 540, CANVAS_W, 60);
  // Round storm windows on both sides.
  for (const wx of [60, 980]) {
    const wy = 60, wr = 120;
    const sky = ctx.createLinearGradient(wx, wy, wx, wy + 190);
    sky.addColorStop(0, '#0b1526');
    sky.addColorStop(1, '#1d3247');
    ctx.fillStyle = sky;
    ctx.beginPath(); ctx.arc(wx + wr, wy + 95, wr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8e4c8';
    ctx.beginPath(); ctx.arc(wx + wr + 40, wy + 55, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0a1a26';
    ctx.beginPath();
    ctx.moveTo(wx, wy + 140);
    for (let i = 0; i <= 8; i++) ctx.lineTo(wx + (i * 2 * wr) / 8, wy + 140 + Math.sin(i * 1.7 + state.t * 0.6) * 5);
    ctx.lineTo(wx + 2 * wr, wy + 190); ctx.lineTo(wx, wy + 190); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(180,200,220,0.45)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 18; i++) {
      const rx = wx + ((i * 41 + state.t * 90) % (2 * wr));
      const ry = wy + ((i * 53 + state.t * 260) % 190);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 14); ctx.stroke();
    }
    ctx.strokeStyle = '#4a4642';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(wx + wr, wy + 95, wr, 0, Math.PI * 2); ctx.stroke();
  }
  // The great lamp: brass base, glass dome, dark until lit.
  const cx = 640, baseY = 540;
  ctx.fillStyle = '#3d3222';
  ctx.fillRect(cx - 130, baseY - 14, 260, 14);
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(cx - 90, baseY - 60, 180, 46);
  const lit = state.ending === 1;
  const glass = ctx.createLinearGradient(cx, 180, cx, 420);
  if (lit) { glass.addColorStop(0, '#fff3c8'); glass.addColorStop(1, '#ffd98a'); }
  else { glass.addColorStop(0, '#2a3138'); glass.addColorStop(1, '#171c22'); }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(cx - 90, 420);
  ctx.quadraticCurveTo(cx - 110, 240, cx, 180);
  ctx.quadraticCurveTo(cx + 110, 240, cx + 90, 420);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 90, 420);
  ctx.quadraticCurveTo(cx - 110, 240, cx, 180);
  ctx.quadraticCurveTo(cx + 110, 240, cx + 90, 420);
  ctx.closePath(); ctx.stroke();
  // Lamp cap + chain.
  ctx.fillStyle = '#5d4517';
  ctx.fillRect(cx - 20, 160, 40, 24);
  ctx.strokeStyle = '#8a8a8a';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(860, 120); ctx.lineTo(860, 420); ctx.stroke();
  ctx.fillStyle = '#8a8a8a';
  ctx.beginPath(); ctx.arc(860, 430, 10, 0, Math.PI * 2); ctx.fill();
  // The beam, once the lamp is lit.
  if (lit) {
    const bg = ctx.createRadialGradient(cx, 300, 20, cx, 300, 480);
    bg.addColorStop(0, 'rgba(255,220,140,0.35)');
    bg.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
    ctx.fillStyle = 'rgba(255,220,140,0.22)';
    ctx.beginPath();
    ctx.moveTo(cx - 60, 300); ctx.lineTo(1280, 120); ctx.lineTo(1280, 420); ctx.lineTo(cx + 60, 320);
    ctx.closePath(); ctx.fill();
  }
  // Tower logbook on its stand.
  ctx.fillStyle = '#3d2a16';
  ctx.fillRect(950, 470, 200, 14);
  ctx.fillRect(1040, 484, 16, 56);
  ctx.fillStyle = '#e8dcc0';
  ctx.save(); ctx.translate(985, 448); ctx.rotate(-0.08); ctx.fillRect(0, 0, 130, 26); ctx.restore();
  // Stairs down, bottom left.
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(60, 470, 150, 110);
  ctx.fillStyle = '#4a4642';
  for (let i = 0; i < 4; i++) ctx.fillRect(66 + i * 6, 566 - i * 22, 138 - i * 12, 10);
}

function drawWall(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, '#2b1f16');
  g.addColorStop(1, '#1a120c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  // Wood planks.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 60; y < SCENE_H; y += 60) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CANVAS_W, y); ctx.stroke();
  }
  // Floor.
  const fg = ctx.createLinearGradient(0, 540, 0, SCENE_H);
  fg.addColorStop(0, '#3a2a1a');
  fg.addColorStop(1, '#241811');
  ctx.fillStyle = fg;
  ctx.fillRect(0, 540, CANVAS_W, 60);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  for (let x = 0; x < CANVAS_W; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, 540); ctx.lineTo(x - 20, SCENE_H); ctx.stroke();
  }
}

function drawWindow(ctx, state) {
  const { x, y, w, h } = { x: 60, y: 40, w: 240, h: 190 };
  // Night sky.
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#0b1526');
  sky.addColorStop(1, '#1d3247');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Moon.
  ctx.fillStyle = '#e8e4c8';
  ctx.beginPath(); ctx.arc(x + 180, y + 45, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(232,228,200,0.25)';
  ctx.beginPath(); ctx.arc(x + 180, y + 45, 34, 0, Math.PI * 2); ctx.fill();
  // Sea.
  ctx.fillStyle = '#0a1a26';
  ctx.beginPath();
  ctx.moveTo(x, y + 140);
  for (let i = 0; i <= 8; i++) ctx.lineTo(x + (i * w) / 8, y + 140 + Math.sin(i * 1.7 + state.t * 0.6) * 5);
  ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  // Rain streaks (animated).
  ctx.strokeStyle = 'rgba(180,200,220,0.45)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) {
    const rx = x + ((i * 37 + state.t * 90) % w);
    const ry = y + ((i * 53 + state.t * 260) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 14); ctx.stroke();
  }
  // Frame + crossbars.
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 10;
  ctx.strokeRect(x - 5, y - 5, w + 10, h + 10);
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
  // Sill.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(x - 12, y + h + 2, w + 24, 10);
}

function drawPortrait(ctx, state) {
  const { x, y, w, h } = { x: 560, y: 50, w: 130, h: 150 };
  // Gilt frame.
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
  ctx.fillStyle = '#5d4517';
  ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
  // Canvas: dusk sea behind a keeper.
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#31404f');
  g.addColorStop(1, '#1c2836');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  // Head + shoulders silhouette.
  ctx.fillStyle = '#0f141a';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 58, 26, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 18, y + h); ctx.quadraticCurveTo(x + w / 2, y + 88, x + w - 18, y + h); ctx.closePath(); ctx.fill();
  // Eyes that follow you.
  ctx.fillStyle = state.lampLit ? '#ffd98a' : '#c8b98a';
  ctx.beginPath(); ctx.arc(x + w / 2 - 10, y + 56, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + w / 2 + 10, y + 56, 2.5, 0, Math.PI * 2); ctx.fill();
  // Safe door behind the portrait once the code is known.
  if (state.codeKnown && !state.safeOpen) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
    ctx.fillStyle = '#6b6f75';
    ctx.fillRect(x + 20, y + 30, w - 40, h - 60);
    ctx.fillStyle = '#2c2f33';
    ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d8a94e';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('4 — 1 — 7', x + w / 2, y + h / 2 + 4);
  }
  if (state.safeOpen) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
    ctx.fillStyle = '#1a1c1e';
    ctx.fillRect(x + 20, y + 30, w - 40, h - 60);
    ctx.fillStyle = '#8fd3e8';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('EMPTY', x + w / 2, y + h - 22);
  }
}

function drawBookshelf(ctx, state) {
  const x = 1020, y = 60, w = 220, h = 240;
  ctx.fillStyle = '#3a2812';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#241806';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  const colors = ['#7a3b2e', '#3e5c3a', '#2e4a6b', '#8a6a2f', '#5d3a5a', '#6b3a2e'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = y + 14 + shelf * 74;
    let bx = x + 10;
    let i = 0;
    while (bx < x + w - 22) {
      const bw = 14 + ((i * 7 + shelf * 5) % 12);
      const bh = 52 + ((i * 11 + shelf * 3) % 10);
      ctx.fillStyle = colors[(i + shelf) % colors.length];
      ctx.fillRect(bx, sy + 60 - bh, bw, bh);
      bx += bw + 2;
      i++;
    }
    ctx.fillStyle = '#2a1c0c';
    ctx.fillRect(x + 6, sy + 60, w - 12, 8);
  }
}

function drawFireplace(ctx, state) {
  const { x, y, w, h } = { x: 60, y: 380, w: 200, h: 210 };
  ctx.fillStyle = '#3d3a36';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#17120e';
  rr(ctx, x + 30, y + 60, w - 60, h - 60, 40);
  ctx.fill();
  // Cold ash.
  ctx.fillStyle = '#4a4642';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h - 14, 55, 10, 0, 0, Math.PI * 2); ctx.fill();
  // Mantel + kettle sitting on it.
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(x - 8, y - 12, w + 16, 16);
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath(); ctx.arc(x + w / 2, y - 20, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x + w / 2 - 10, y - 22, 20, 6);
}

function drawRug(ctx) {
  ctx.fillStyle = '#5d2f26';
  ctx.beginPath(); ctx.ellipse(420, 585, 190, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a3a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(420, 585, 160, 20, 0, 0, Math.PI * 2); ctx.stroke();
}

function drawDesk(ctx, state) {
  // Desktop.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(620, 420, 620, 26);
  ctx.fillStyle = '#33220f';
  ctx.fillRect(620, 446, 620, 130);
  // Drawer front.
  ctx.fillStyle = '#5d4026';
  ctx.fillRect(700, 470, 140, 70);
  ctx.strokeStyle = '#2a1a0c';
  ctx.lineWidth = 2;
  ctx.strokeRect(700, 470, 140, 70);
  ctx.fillStyle = '#d8a94e';
  ctx.beginPath(); ctx.arc(770, 505, 7, 0, Math.PI * 2); ctx.fill();
  if (state.logFound) {
    ctx.fillStyle = '#1a120c';
    ctx.fillRect(706, 476, 128, 58);
  }
  // Papers + inkwell.
  ctx.fillStyle = '#e8dcc0';
  ctx.save(); ctx.translate(780, 428); ctx.rotate(-0.06); ctx.fillRect(0, 0, 70, 46); ctx.restore();
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(1000, 424, 26, 22);
  // Brass lantern on the desk.
  const lx = 880, ly = 330;
  ctx.fillStyle = '#1c1c1c';
  ctx.fillRect(lx + 30, ly - 14, 30, 14); // handle
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(lx + 10, ly, 70, 90); // body
  ctx.fillStyle = state.lampLit ? '#ffd98a' : '#3a3a3a';
  ctx.fillRect(lx + 22, ly + 14, 46, 56); // glass
  if (state.lensInstalled) {
    ctx.fillStyle = '#bfe8f5';
    ctx.beginPath(); ctx.arc(lx + 45, ly + 42, 14, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#5d4517';
  ctx.fillRect(lx, ly + 90, 90, 10); // base
}

function drawChest(ctx, state) {
  const { x, y, w, h } = { x: 980, y: 480, w: 200, h: 110 };
  ctx.fillStyle = '#4a2c14';
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  // Iron bands.
  ctx.fillStyle = '#2c2c2c';
  ctx.fillRect(x + 30, y, 14, h);
  ctx.fillRect(x + w - 44, y, 14, h);
  // Lock.
  ctx.fillStyle = state.chestOpen ? '#8a6a2f' : '#d8a94e';
  ctx.fillRect(x + w / 2 - 12, y + 8, 24, 20);
  if (state.chestOpen) {
    // Lid raised, chart glow inside.
    ctx.fillStyle = '#5d3a1a';
    ctx.save(); ctx.translate(x + 10, y); ctx.rotate(-0.3); ctx.fillRect(0, -34, w - 70, 34); ctx.restore();
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(x + 40, y + 30, 120, 40);
    ctx.strokeStyle = '#7a6a4a';
    ctx.beginPath(); ctx.moveTo(x + 50, y + 50); ctx.lineTo(x + 150, y + 44); ctx.stroke();
  }
}

function drawCat(ctx, state) {
  // Bramble sits on the desk's left end, tail curled around his paws.
  const x = 630, y = 360;
  const purr = state.catFed ? Math.sin(state.t * 6) * 1.5 : 0;
  ctx.fillStyle = '#2e2a28';
  // Sitting body.
  ctx.beginPath(); ctx.ellipse(x + 55, y + 52 + purr, 34, 26, 0, 0, Math.PI * 2); ctx.fill();
  // Chest upright.
  ctx.beginPath(); ctx.ellipse(x + 62, y + 30 + purr, 22, 26, 0, 0, Math.PI * 2); ctx.fill();
  // Head.
  ctx.beginPath(); ctx.arc(x + 66, y + 8 + purr, 19, 0, Math.PI * 2); ctx.fill();
  // Ears.
  ctx.beginPath(); ctx.moveTo(x + 52, y - 4); ctx.lineTo(x + 56, y - 18); ctx.lineTo(x + 64, y - 6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 70, y - 6); ctx.lineTo(x + 78, y - 18); ctx.lineTo(x + 82, y - 4); ctx.closePath(); ctx.fill();
  // One green eye.
  ctx.fillStyle = state.catFed ? '#7fb069' : '#9fc27f';
  ctx.beginPath(); ctx.arc(x + 72, y + 6 + purr, 3, 0, Math.PI * 2); ctx.fill();
  // Tail curled on the desk.
  ctx.strokeStyle = '#2e2a28';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(x + 22, y + 66, 14, Math.PI * 0.1, Math.PI * 1.3); ctx.stroke();
}

function drawMaren(ctx, state) {
  const baseX = state.marenX;
  const baseY = 540;
  const bob = state.walking ? Math.abs(Math.sin(state.t * 10)) * 4 : Math.sin(state.t * 1.2) * 1.5;
  const y = baseY - bob;
  // Cloak (silhouette that reads at a glance).
  const cloak = ctx.createLinearGradient(baseX - 55, y - 290, baseX + 55, y);
  cloak.addColorStop(0, '#3d2f4a');
  cloak.addColorStop(1, '#241a2e');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(baseX - 52, y);
  ctx.quadraticCurveTo(baseX - 58, y - 180, baseX - 26, y - 250);
  ctx.quadraticCurveTo(baseX, y - 292, baseX + 26, y - 250);
  ctx.quadraticCurveTo(baseX + 58, y - 180, baseX + 52, y);
  ctx.closePath(); ctx.fill();
  // Hood + shadowed face.
  ctx.fillStyle = '#2c2138';
  ctx.beginPath(); ctx.arc(baseX, y - 258, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0d0a12';
  ctx.beginPath(); ctx.arc(baseX, y - 252, 20, 0, Math.PI * 2); ctx.fill();
  // Eyes catch the lantern light when it burns.
  ctx.fillStyle = state.lampLit ? '#ffd98a' : '#8a7a5a';
  ctx.beginPath(); ctx.arc(baseX - 7, y - 254, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(baseX + 7, y - 254, 2.5, 0, Math.PI * 2); ctx.fill();
  // Lantern-light rim on the cloak edge.
  if (state.lampLit) {
    ctx.strokeStyle = 'rgba(255,217,138,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(baseX + 26, y - 250); ctx.quadraticCurveTo(baseX + 58, y - 180, baseX + 52, y); ctx.stroke();
  }
  // Walking legs hint.
  if (state.walking) {
    ctx.fillStyle = '#1c1424';
    ctx.fillRect(baseX - 30, y - 8, 14, 10);
    ctx.fillRect(baseX + 16, y - 8, 14, 10);
  }
}

function drawHotspotMarkers(ctx, state) {
  if (state.ending !== 0 || state.journalOpen) return;
  for (const h of currentHotspots(state)) {
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const pulse = 0.55 + 0.35 * Math.sin(state.t * 2.4 + cx * 0.01);
    ctx.strokeStyle = `rgba(255,217,138,${pulse})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 12 + Math.sin(state.t * 2.4) * 2, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = `rgba(255,217,138,${pulse})`;
    ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawLampGlow(ctx, state) {
  const strength = state.ending === 1 ? 1 : 0.55;
  const g = ctx.createRadialGradient(925, 375, 10, 925, 375, 520 * strength + 120);
  g.addColorStop(0, `rgba(255,205,110,${0.30 * strength})`);
  g.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  if (state.ending === 1) {
    // The great lamp's beam through the window.
    ctx.fillStyle = 'rgba(255,220,140,0.30)';
    ctx.beginPath();
    ctx.moveTo(180, 130); ctx.lineTo(1280, 40); ctx.lineTo(1280, 320); ctx.lineTo(180, 190);
    ctx.closePath(); ctx.fill();
  }
}

function drawDialogue(ctx, state) {
  const d = state.dialogue;
  const x = 60, y = 452, w = CANVAS_W - 120, h = 132;
  ctx.fillStyle = 'rgba(24,16,10,0.92)';
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 10); ctx.stroke();
  if (d.speaker) {
    ctx.fillStyle = '#d8a94e';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(d.speaker.toUpperCase(), x + 20, y + 26);
  }
  ctx.fillStyle = '#f0e6cf';
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, d.text, w - 40);
  lines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, x + 20, y + 54 + i * 24));
  if (d.options) {
    d.options.forEach((opt, i) => {
      const bx = x + 20 + i * 340;
      const by = y + h - 34;
      ctx.fillStyle = '#8a6a2f';
      rr(ctx, bx, by, 320, 26, 6); ctx.fill();
      ctx.fillStyle = '#1a120c';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(opt.label, bx + 160, by + 18);
    });
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = '#a89878';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue', x + w - 16, y + h - 10);
    ctx.textAlign = 'left';
  }
}

function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = '#14100b';
  ctx.fillRect(0, STRIP_Y, CANVAS_W, CANVAS_H - STRIP_Y);
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, STRIP_Y); ctx.lineTo(CANVAS_W, STRIP_Y); ctx.stroke();
  ctx.fillStyle = '#d8a94e';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 16, STRIP_Y + 22);
  state.inventory.forEach((id, i) => {
    const sx = 130 + i * 150;
    const sy = STRIP_Y + 12;
    const selected = state.selectedItem === id;
    ctx.fillStyle = selected ? '#5d4517' : '#241a10';
    rr(ctx, sx, sy, 140, 62, 8); ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98a' : '#6b543a';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, sx, sy, 140, 62, 8); ctx.stroke();
    drawItemGlyph(ctx, id, sx + 26, sy + 31);
    ctx.fillStyle = '#f0e6cf';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(ITEMS[id].name, sx + 52, sy + 36);
  });
  // Journal button.
  const jx = CANVAS_W - 230;
  ctx.fillStyle = state.journalOpen ? '#5d4517' : '#2a2118';
  rr(ctx, jx, STRIP_Y + 12, 210, 62, 8); ctx.fill();
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 1.5;
  rr(ctx, jx, STRIP_Y + 12, 210, 62, 8); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(`Keeper's Log (${state.journal.length})`, jx + 18, STRIP_Y + 48);
  // Title, right-aligned small.
  ctx.fillStyle = '#8a7a5a';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('THE LANTERN KEEPER — a point & click mystery', CANVAS_W - 16, STRIP_Y + 96);
  ctx.textAlign = 'left';
}

export function drawItemGlyph(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = ITEMS[id].color;
  ctx.strokeStyle = ITEMS[id].color;
  if (id === 'key') {
    ctx.beginPath(); ctx.arc(-6, 0, 9, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(18, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(12, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(18, 8); ctx.stroke();
  } else if (id === 'oil') {
    ctx.beginPath(); ctx.moveTo(-6, -14); ctx.lineTo(6, -14); ctx.lineTo(10, 0); ctx.lineTo(10, 12); ctx.lineTo(-10, 12); ctx.lineTo(-10, 0); ctx.closePath(); ctx.fill();
  } else if (id === 'chart') {
    ctx.fillRect(-12, -12, 24, 24);
    ctx.strokeStyle = '#7a6a4a';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-8, 4); ctx.lineTo(8, -2); ctx.stroke();
  } else if (id === 'logpage') {
    ctx.fillRect(-10, -13, 20, 26);
    ctx.strokeStyle = '#5a4a30';
    ctx.lineWidth = 1.5;
    for (let i = -6; i <= 6; i += 5) { ctx.beginPath(); ctx.moveTo(-6, i); ctx.lineTo(6, i); ctx.stroke(); }
  } else if (id === 'lens') {
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-4, -4, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawJournal(ctx, state) {
  ctx.fillStyle = 'rgba(10,8,5,0.85)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const x = 240, y = 70, w = 800, h = 560;
  ctx.fillStyle = '#e8dcc0';
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 12); ctx.stroke();
  ctx.fillStyle = '#2a1a0c';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('THE KEEPER’S LOG', x + 30, y + 44);
  ctx.font = '16px Georgia, serif';
  let cy = y + 84;
  state.journal.forEach((line, i) => {
    const lines = wrapText(ctx, `${i + 1}. ${line}`, w - 60);
    lines.forEach((ln) => { ctx.fillText(ln, x + 30, cy); cy += 24; });
    cy += 8;
    if (cy > y + h - 40) return;
  });
  ctx.fillStyle = '#8a6a2f';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('click anywhere to close the log', x + 30, y + h - 20);
}

function drawEnding(ctx, state) {
  const end = endingText(state.ending);
  ctx.fillStyle = 'rgba(8,6,4,0.78)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(end.title, CANVAS_W / 2, 240);
  ctx.fillStyle = '#f0e6cf';
  ctx.font = '19px Georgia, serif';
  const lines = wrapText(ctx, end.body, 860);
  lines.forEach((ln, i) => ctx.fillText(ln, CANVAS_W / 2, 300 + i * 30));
  ctx.fillStyle = '#8a6a2f';
  rr(ctx, CANVAS_W / 2 - 110, 480, 220, 44, 8); ctx.fill();
  ctx.fillStyle = '#1a120c';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('Play again', CANVAS_W / 2, 508);
  ctx.textAlign = 'left';
}
