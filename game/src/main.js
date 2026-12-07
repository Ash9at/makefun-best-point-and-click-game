// The Lantern Keeper — bootstrap: build the state, wire input, run the loop.
// One clear job: start the game and keep it ticking.

import { createState, HOTSPOTS, TOWER_HOTSPOTS } from './state.js';
import { drawGame } from './render.js';
import { attachInput, updateWalk } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const label = document.getElementById('cursor-label');
const ctx = canvas.getContext('2d');

const state = createState();
state.hotspotsById = Object.fromEntries([...HOTSPOTS, ...TOWER_HOTSPOTS].map((h) => [h.id, h]));

// Reset (used by the "Play again" button on the ending screen).
// Mutates the same object in place: the input handlers close over this
// object, so reassigning it would leave them pointing at stale state.
window.__lanternReset = () => {
  const fresh = createState();
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, fresh);
  state.hotspotsById = Object.fromEntries([...HOTSPOTS, ...TOWER_HOTSPOTS].map((h) => [h.id, h]));
  const params = new URLSearchParams(window.location.search);
  const shot = Number(params.get('shot') || 0);
  if (shot >= 1 && shot <= 4) applyShot(state, shot);
};

attachInput(canvas, state, label);

const params = new URLSearchParams(window.location.search);
const shot = Number(params.get('shot') || 0);
if (shot >= 1 && shot <= 4) applyShot(state, shot);

// Expose the live state for play-testing and screenshots.
window.__lanternState = () => state;

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  state.t += dt;
  updateWalk(state, dt);
  drawGame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
