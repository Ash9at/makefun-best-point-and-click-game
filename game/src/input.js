// The Lantern Keeper — input: mouse, cursor, and Maren's walk.
// One clear job: turn pointer events into game actions.

import { ITEMS, currentHotspots } from './state.js';
import { clickHotspot, useItemOnHotspot, combineItems, chooseOption, resolveAction } from './puzzles.js';

const STRIP_Y = 606;

export function attachInput(canvas, state, labelEl) {
  const toCanvas = (e) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
      clientX: e.clientX,
      clientY: e.clientY,
    };
  };

  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(e);
    const hover = hoverTarget(state, p.x, p.y);
    if (hover) {
      labelEl.style.display = 'block';
      labelEl.style.left = `${p.clientX + 14}px`;
      labelEl.style.top = `${p.clientY + 10}px`;
      labelEl.textContent = hover;
      canvas.style.cursor = 'none';
    } else {
      labelEl.style.display = 'none';
      canvas.style.cursor = 'default';
    }
  });

  canvas.addEventListener('mouseleave', () => { labelEl.style.display = 'none'; });

  canvas.addEventListener('click', (e) => {
    const p = toCanvas(e);
    handleClick(state, p.x, p.y);
  });
}

// What the cursor says when it hovers a thing: the verb, so the player
// always knows what will answer back.
function hoverTarget(state, x, y) {
  if (state.ending !== 0) {
    if (x > 640 - 110 && x < 640 + 110 && y > 480 && y < 524) return 'Play again';
    return null;
  }
  if (state.journalOpen) return 'Close the log';
  if (y >= STRIP_Y) {
    const idx = state.inventory.findIndex((id, i) => x >= 130 + i * 150 && x <= 130 + i * 150 + 140);
    if (idx >= 0) return `Use ${ITEMS[state.inventory[idx]].name}`;
    if (x >= 1280 - 230 && x <= 1280 - 20) return "Open the Keeper's Log";
    return null;
  }
  if (state.dialogue && state.dialogue.options) {
    const hit = optionAt(state, x, y);
    if (hit) return hit.label;
  }
  const spot = hotspotAt(state, x, y);
  if (spot) {
    const verb = state.selectedItem ? `Use ${ITEMS[state.selectedItem].name} on ${spot.label}` : `${spot.verb} — ${spot.label}`;
    return verb;
  }
  return null;
}

function hotspotAt(state, x, y) {
  if (y > 600) return null;
  for (const h of currentHotspots(state)) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

function optionAt(state, x, y) {
  const d = state.dialogue;
  if (!d || !d.options) return null;
  const oy = 452 + 132 - 34;
  for (let i = 0; i < d.options.length; i++) {
    const bx = 60 + 20 + i * 340;
    if (x >= bx && x <= bx + 320 && y >= oy && y <= oy + 26) return d.options[i];
  }
  return null;
}

function handleClick(state, x, y) {
  // Ending screen: play again.
  if (state.ending !== 0) {
    if (x > 640 - 110 && x < 640 + 110 && y > 480 && y < 524) {
      window.__lanternReset();
    }
    return;
  }
  if (state.journalOpen) { state.journalOpen = false; return; }

  // Dialogue options (the final choice) take priority.
  if (state.dialogue && state.dialogue.options) {
    const opt = optionAt(state, x, y);
    if (opt) { chooseOption(state, opt.id); return; }
  }

  // Inventory strip.
  if (y >= STRIP_Y) {
    const idx = state.inventory.findIndex((id, i) => x >= 130 + i * 150 && x <= 130 + i * 150 + 140);
    if (idx >= 0) {
      const id = state.inventory[idx];
      if (state.selectedItem && state.selectedItem !== id) {
        combineItems(state, state.selectedItem, id);
        state.selectedItem = null;
      } else {
        state.selectedItem = state.selectedItem === id ? null : id;
      }
      return;
    }
    if (x >= 1280 - 230 && x <= 1280 - 20) { state.journalOpen = true; return; }
    return;
  }

  // A dialogue line is showing: any click advances past it.
  if (state.dialogue) { state.dialogue = null; return; }

  // Hotspots.
  const spot = hotspotAt(state, x, y);
  if (!spot) return;
  if (state.walking) return;
  if (state.selectedItem) useItemOnHotspot(state, state.selectedItem, spot.id);
  else clickHotspot(state, spot.id);
}

// Maren walks toward her target; the queued action resolves on arrival.
export function updateWalk(state, dt) {
  if (!state.walking) return;
  const speed = 260 * dt;
  const dx = state.marenTargetX - state.marenX;
  if (Math.abs(dx) <= speed) {
    state.marenX = state.marenTargetX;
    state.walking = false;
    resolveAction(state);
  } else {
    state.marenX += Math.sign(dx) * speed;
  }
}
