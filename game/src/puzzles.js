// The Lantern Keeper — puzzles: what happens when you click, use, or combine.
// One clear job: turn player actions into state changes, journal lines, dialogue.

import { giveItem, hasItem, addJournal } from './state.js';
import { talkToMaren, lookAt } from './dialogue.js';

// A click on a hotspot, with no item selected: walk there, then act.
export function clickHotspot(state, id) {
  const spot = state.hotspotsById[id];
  state.marenTargetX = spot.x + spot.w / 2;
  state.walking = true;
  state.pendingAction = { kind: 'hotspot', id };
  state.selectedItem = null;
}

// Use the selected inventory item on a hotspot.
export function useItemOnHotspot(state, itemId, hotspotId) {
  const spot = state.hotspotsById[hotspotId];
  state.marenTargetX = spot.x + spot.w / 2;
  state.walking = true;
  state.pendingAction = { kind: 'use', item: itemId, hotspot: hotspotId };
  state.selectedItem = null;
}

// Combine two inventory items (click one, then the other).
export function combineItems(state, a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'chart+logpage') {
    if (state.codeKnown) {
      state.dialogue = { speaker: 'Chart + Log', text: 'The chart and the log agree: 4 — 1 — 7. The safe behind the portrait will know those numbers.', options: null };
      return;
    }
    state.codeKnown = true;
    addJournal(state, 'The chart and the log page together name the safe: 4 — 1 — 7.');
    state.dialogue = { speaker: 'Chart + Log', text: 'You lay the chart beside the log page. The torn edges match — and the numbers line up: 4 — 1 — 7. The safe behind the portrait will know them.', options: null };
    return;
  }
  state.dialogue = { speaker: '', text: `The ${a} and the ${b} do not fit together. Some things are only themselves.`, options: null };
}

// Called when Maren finishes walking to a hotspot: the action resolves.
export function resolveAction(state) {
  const act = state.pendingAction;
  state.pendingAction = null;
  if (!act) return;
  if (act.kind === 'hotspot') resolveHotspot(state, act.id);
  else resolveUse(state, act.item, act.hotspot);
}

function resolveHotspot(state, id) {
  switch (id) {
    case 'maren':
      state.dialogue = talkToMaren(state);
      return;
    case 'lantern':
      state.dialogue = lookAt(state, 'lantern');
      return;
    case 'chest':
      if (state.chestOpen) { state.dialogue = lookAt(state, 'chest'); return; }
      state.chestTriedLocked = true;
      addJournal(state, 'The sea-chest is locked. The lock is green with salt, but the keyhole is clean — used, not rusted shut.');
      state.dialogue = { speaker: 'The Sea-Chest', text: 'Locked. The keyhole is clean and well-oiled — someone has kept this lock ready. Maren is watching you. Ask her.', options: null };
      return;
    case 'drawer':
      // Bramble guards the desk: he only moves for someone kind.
      if (!state.catFed) {
        addJournal(state, 'Bramble is curled asleep on the desk drawer. He will not move for a stranger.');
        state.dialogue = { speaker: 'Bramble the Cat', text: 'Bramble is curled asleep across the drawer, one paw over the handle. He opens a single green eye, looks you up and down — and goes back to sleep. Maren chuckles: “He only moves for someone kind.”', options: null };
        return;
      }
      if (!state.logFound) {
        state.logFound = true;
        giveItem(state, 'logpage');
        addJournal(state, 'Found a torn log page in the desk drawer: “…the safe answers to the year the lamp first burned…”');
        state.dialogue = { speaker: 'The Desk Drawer', text: 'Inside the drawer: a torn page from the keeper’s log, folded four times. It reads: “…the safe answers to the year the lamp first burned…”', options: null };
        return;
      }
      state.dialogue = lookAt(state, 'drawer');
      return;
    case 'portrait':
      if (state.codeKnown && !state.safeOpen) {
        state.safeOpen = true;
        giveItem(state, 'lens');
        state.lensFound = true;
        addJournal(state, 'The safe behind the portrait opened on 4 — 1 — 7. Inside: a signal lens, ground by Maren’s grandmother.');
        state.dialogue = { speaker: 'The Old Portrait', text: 'The portrait swings aside. The safe opens on 4 — 1 — 7, and inside, wrapped in oilcloth, is a signal lens — glass ground by Maren’s grandmother, still perfect.', options: null };
        return;
      }
      state.dialogue = lookAt(state, 'portrait');
      return;
    case 'stairs':
      if (!state.lensInstalled) {
        state.dialogue = { speaker: 'The Tower Stairs', text: state.lampLit
          ? 'The stairs climb into the dark tower. The great lamp up there is cold and blind — it needs the signal lens before it can wake. Maren shakes her head: “Not until the lens is in the lantern.”'
          : 'The stairs climb into the dark tower. You cannot see the first step, let alone the top. Light the desk lantern first — a keeper never climbs blind.', options: null };
        return;
      }
      state.scene = 'tower';
      state.marenX = 640;
      state.marenTargetX = 640;
      addJournal(state, 'Climbed the tower stairs to the lantern room. The great lamp stands cold above the storm.');
      state.dialogue = { speaker: 'The Lantern Room', text: 'The tower room smells of oil and salt. The great lamp stands in the middle of the glass, dark and patient, its chain hanging still. Below, the storm chews at the rocks. This is where the light is decided.', options: null };
      return;
    case 'stairs-down':
      state.scene = 'study';
      state.marenX = 1135;
      state.marenTargetX = 1135;
      state.dialogue = { speaker: 'The Study', text: 'Back down the stairs, into the warm dark of the study. Bramble does not look up. The room waits.', options: null };
      return;
    case 'great-lamp':
    case 'chain':
      if (!state.lensInstalled) {
        state.dialogue = { speaker: 'The Great Lamp', text: 'The great lamp is cold iron and dark glass. Without the signal lens it is only a very expensive lantern. The lens is down in the study — fit it into the desk lantern first.', options: null };
        return;
      }
      state.dialogue = {
        speaker: 'The Great Lamp',
        text: 'The lens is in. The chain hangs within reach, and through the glass the storm is waiting for an answer. Pull it, and the beam rolls out across the black water. Walk away, and the night keeps its secret.',
        options: [
          { label: 'Pull the chain — light the lamp', id: 'light-lamp' },
          { label: 'Walk away — let it rest', id: 'let-rest' },
        ],
      };
      return;
    case 'storm':
      state.dialogue = { speaker: 'The Storm Window', text: 'Through the tower glass: black water, white waves, and — there — a ship’s light, small and stubborn, holding its course toward a lamp that is not yet lit.', options: null };
      return;
    case 'logbook':
      addJournal(state, 'Read the tower logbook: forty years of keepers, and every one of them wrote the same last line — “the light is the promise.”');
      state.dialogue = { speaker: 'The Tower Logbook', text: 'The logbook’s last page, in Maren’s hand: “Forty years I kept this light. The light is the promise. Whoever reads this — keep it.”', options: null };
      return;
    case 'cat':
      if (!state.catFed) {
        state.catFed = true;
        addJournal(state, 'Fed Bramble the cat. He purred, and Maren smiled for the first time tonight.');
        state.dialogue = { speaker: 'Bramble the Cat', text: 'You offer the last of your dried fish. Bramble eats, purrs, and butts his head against your hand — and Maren, watching, smiles for the first time tonight.', options: null };
        return;
      }
      state.dialogue = lookAt(state, 'cat');
      return;
    default:
      state.dialogue = lookAt(state, id);
  }
}

function resolveUse(state, item, hotspot) {
  // Oil on the lantern: the first light.
  if (item === 'oil' && hotspot === 'lantern') {
    if (state.lampLit) { state.dialogue = { speaker: 'The Brass Lantern', text: 'The lantern already burns. Oil would only drown the flame.', options: null }; return; }
    state.lampLit = true;
    addJournal(state, 'Lit the desk lantern with the oil flask. The room woke up, one corner at a time.');
    state.dialogue = { speaker: 'The Brass Lantern', text: 'Oil, a match, a held breath — and the lantern catches. Gold light spills across the desk, and the room seems to lean in, listening.', options: null };
    return;
  }
  // Key on the chest: the chart.
  if (item === 'key' && hotspot === 'chest') {
    if (state.chestOpen) { state.dialogue = { speaker: 'The Sea-Chest', text: 'The chest is already open. The key has done its work.', options: null }; return; }
    state.chestOpen = true;
    state.chartFound = true;
    giveItem(state, 'chart');
    addJournal(state, 'Unlocked the sea-chest with the brass key. Inside: a chart fragment of the reef, drawn in a familiar hand.');
    state.dialogue = { speaker: 'The Sea-Chest', text: 'The brass key turns like it never forgot the way. Inside the chest: a chart fragment, folded into the lid — the reef, drawn in a hand Maren knows at a glance.', options: null };
    return;
  }
  // Lens on the lantern: the final piece.
  if (item === 'lens' && hotspot === 'lantern') {
    if (!state.lampLit) { state.dialogue = { speaker: 'The Brass Lantern', text: 'The lens fits — but the lantern is dark. Light it first, with oil, and the lens will know what to do.', options: null }; return; }
    if (state.lensInstalled) { state.dialogue = { speaker: 'The Brass Lantern', text: 'The lens is already seated. One pull of the chain, and the great lamp wakes.', options: null }; return; }
    state.lensInstalled = true;
    addJournal(state, 'Fitted the signal lens into the lantern. The light sharpens into a single bright point — the lamp in miniature, ready. The tower stairs stand open now.');
    state.dialogue = { speaker: 'The Brass Lantern', text: 'The lens seats with a soft click, and the lantern’s light sharpens into a single bright point. Maren steps close. “The tower stairs are open now,” she says. “Climb them, and the great lamp will be waiting at the top.”', options: null };
    return;
  }
  // Wrong combinations: the room answers, and Maren remembers.
  const wrong = {
    'key+lantern': 'The key does not fit the lantern. Brass on brass, and nothing turns.',
    'key+drawer': 'The drawer is not locked — it only sticks. No key needed, only patience.',
    'key+portrait': 'You hold the key up to the portrait. My husband, painted, does not object — but the frame has no keyhole.',
    'oil+chest': 'Oil on the chest’s lock? It is already oiled. Someone has kept this lock ready for years.',
    'oil+drawer': 'The drawer does not need oil. It needs a reason to open — and you have one.',
    'oil+cat': 'Bramble sniffs the flask and sneezes. Oil is not food, and he would like you to know it.',
    'chart+lantern': 'You hold the chart to the lantern light. The reef is there, but no numbers — the chart is only half the story.',
    'logpage+lantern': 'The log page by lantern light: “…the safe answers to the year the lamp first burned…” — a hint, not an answer.',
    'lens+chest': 'The lens does not belong in the chest. It belongs in the light.',
    'lens+portrait': 'You hold the lens up to the portrait. For a moment his painted eyes seem to follow the glass — then nothing.',
  };
  const line = wrong[`${item}+${hotspot}`] || `The ${item} does nothing here. The room waits.`;
  state.dialogue = { speaker: '', text: line, options: null };
}

// Dialogue option chosen (the final choice, or any future branching).
export function chooseOption(state, optionId) {
  if (optionId === 'light-lamp') {
    state.ending = 1;
    addJournal(state, 'Pulled the chain. The great lamp woke, and its beam rolled out across the black water.');
  } else if (optionId === 'let-rest') {
    state.ending = 2;
    addJournal(state, 'Let the chain hang. The lamp stayed dark, and the night kept its secret.');
  }
  state.dialogue = null;
}
