// The Lantern Keeper — screenshot presets: ?shot=1..4 jumps the room to a
// moment worth showing. One clear job: set up each screenshot's scene.
// The game renders these states with its own code; nothing is composited.

import { giveItem, addJournal } from './state.js';

export function applyShot(state, n) {
  state.shotMode = n;
  if (n === 1) {
    // Cover: the study at night, Maren mid-greeting, hotspots pulsing.
    state.dialogue = {
      speaker: 'Maren, Keeper of Gull Rock',
      text: 'So. Another soul washed up on Gull Rock, on the worst night of the year. I am Maren, keeper of this light — a light that has gone dark. Help me wake it, and I will tell you why it sleeps.',
      options: null,
    };
  } else if (n === 2) {
    // Mid-game: chest open, chart found, oil spent lighting the lantern.
    state.lampLit = true;
    state.chestOpen = true;
    state.chartFound = true;
    giveItem(state, 'chart');
    addJournal(state, 'Unlocked the sea-chest with the brass key. Inside: a chart fragment of the reef, drawn in a familiar hand.');
    addJournal(state, 'Lit the desk lantern with the oil flask. The room woke up, one corner at a time.');
    state.marenX = 1080;
    state.marenTargetX = 1080;
    state.dialogue = {
      speaker: 'Maren, Keeper of Gull Rock',
      text: 'The chest gives up its chart at last. There is a log page somewhere in this room that completes it — check the desk drawer.',
      options: null,
    };
  } else if (n === 3) {
    // Late game: code known, safe open, the lens in hand, Maren remembering.
    state.lampLit = true;
    state.chestOpen = true;
    state.chartFound = true;
    state.logFound = true;
    state.codeKnown = true;
    state.safeOpen = true;
    state.lensFound = true;
    giveItem(state, 'chart');
    giveItem(state, 'logpage');
    giveItem(state, 'lens');
    addJournal(state, 'Unlocked the sea-chest with the brass key. Inside: a chart fragment of the reef.');
    addJournal(state, 'Found a torn log page in the desk drawer: “…the safe answers to the year the lamp first burned…”');
    addJournal(state, 'The chart and the log page together name the safe: 4 — 1 — 7.');
    addJournal(state, 'The safe behind the portrait opened on 4 — 1 — 7. Inside: a signal lens.');
    state.marenX = 620;
    state.marenTargetX = 620;
    state.dialogue = {
      speaker: 'Maren, Keeper of Gull Rock',
      text: 'A signal lens! My grandmother ground that glass herself. It belongs in the desk lantern — the lantern is the lamp in miniature, you see.',
      options: null,
    };
  } else if (n === 4) {
    // Ending: the lantern room at the top of the tower, the great lamp lit,
    // the beam rolling out across the black water.
    state.scene = 'tower';
    state.marenX = 420;
    state.marenTargetX = 420;
    state.lampLit = true;
    state.chestOpen = true;
    state.chartFound = true;
    state.logFound = true;
    state.codeKnown = true;
    state.safeOpen = true;
    state.lensFound = true;
    state.lensInstalled = true;
    state.ending = 1;
    giveItem(state, 'chart');
    giveItem(state, 'logpage');
    giveItem(state, 'lens');
    addJournal(state, 'Pulled the chain. The great lamp woke, and its beam rolled out across the black water.');
  }
}
