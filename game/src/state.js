// The Lantern Keeper — game state: flags, inventory, journal, dialogue.
// One clear job: hold everything the rest of the game reads and mutates.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// Hotspot geometry in canvas coordinates (scene area is y 0..600).
export const HOTSPOTS = [
  { id: 'window',   label: 'Storm Window',  x: 60,  y: 40,  w: 240, h: 190, verb: 'Look' },
  { id: 'portrait', label: 'Old Portrait',  x: 560, y: 50,  w: 130, h: 150, verb: 'Look' },
  { id: 'maren',    label: 'Maren',         x: 420, y: 250, w: 110, h: 290, verb: 'Talk' },
  { id: 'fireplace',label: 'Cold Fireplace',x: 60,  y: 380, w: 200, h: 210, verb: 'Look' },
  { id: 'lantern',  label: 'Brass Lantern', x: 880, y: 330, w: 90,  h: 110, verb: 'Use' },
  { id: 'drawer',   label: 'Desk Drawer',   x: 700, y: 400, w: 140, h: 80,  verb: 'Open' },
  { id: 'chest',    label: 'Sea-Chest',     x: 980, y: 480, w: 200, h: 110, verb: 'Open' },
  { id: 'cat',      label: 'Bramble the Cat', x: 630, y: 360, w: 120, h: 80, verb: 'Pet' },
  { id: 'stairs',   label: 'Tower Stairs',    x: 1060, y: 310, w: 150, h: 170, verb: 'Climb' },
];

// The lantern room at the top of the tower: a second painted scene.
export const TOWER_HOTSPOTS = [
  { id: 'great-lamp', label: 'The Great Lamp', x: 520, y: 170, w: 240, h: 260, verb: 'Light' },
  { id: 'chain',      label: 'Lamp Chain',     x: 830, y: 120, w: 60,  h: 300, verb: 'Pull' },
  { id: 'storm',      label: 'Storm Window',   x: 60,  y: 60,  w: 240, h: 190, verb: 'Look' },
  { id: 'logbook',    label: 'Tower Logbook',  x: 950, y: 470, w: 200, h: 110, verb: 'Read' },
  { id: 'stairs-down',label: 'Stairs Down',   x: 60,  y: 470, w: 150, h: 110, verb: 'Climb' },
];

// Hotspots of the scene the player is in right now.
export function currentHotspots(state) {
  return state.scene === 'tower' ? TOWER_HOTSPOTS : HOTSPOTS;
}

export const ITEMS = {
  key:    { id: 'key',    name: 'Brass Key',      color: '#d8a94e', glyph: 'K' },
  oil:    { id: 'oil',    name: 'Oil Flask',      color: '#7fb069', glyph: 'O' },
  chart:  { id: 'chart',  name: 'Chart Fragment', color: '#e8dcc0', glyph: 'C' },
  logpage:{ id: 'logpage',name: 'Torn Log Page',  color: '#c9b48a', glyph: 'L' },
  lens:   { id: 'lens',   name: 'Signal Lens',    color: '#8fd3e8', glyph: 'S' },
};

export function createState() {
  return {
    // Which painted scene the player is in: 'study' or 'tower'.
    scene: 'study',
    // Puzzle flags.
    lampLit: false,
    chestOpen: false,
    chartFound: false,
    logFound: false,
    codeKnown: false,
    safeOpen: false,
    lensFound: false,
    lensInstalled: false,
    catFed: false,
    chestTriedLocked: false,
    // Maren's memory: what she has already commented on.
    marenNoted: new Set(),
    // Ending: 0 = none, 1 = lamp lit, 2 = let it rest.
    ending: 0,
    // Inventory: item ids in strip order.
    inventory: ['key', 'oil'],
    selectedItem: null,
    // Maren's position (she walks to the hotspot you click).
    marenX: 475,
    marenTargetX: 475,
    walking: false,
    pendingAction: null,
    // Dialogue box: { speaker, text, options: [{label, id}] | null }.
    dialogue: null,
    // Journal entries, in discovery order.
    journal: [
      'Night falls on Gull Rock. The great lamp is dark, and the storm is coming in.',
    ],
    journalOpen: false,
    // Ambient animation clock.
    t: 0,
    rainSeed: 7,
    // Screenshot mode (set from ?shot=): forces a scene state for renders.
    shotMode: 0,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function addJournal(state, line) {
  state.journal.push(line);
}

export function noteMaren(state, key) {
  const first = !state.marenNoted.has(key);
  state.marenNoted.add(key);
  return first;
}
