// The Lantern Keeper — dialogue: Maren remembers what you did.
// One clear job: pick the line Maren (or the room) says for each moment.

import { noteMaren } from './state.js';

function maren(state, text) {
  return { speaker: 'Maren, Keeper of Gull Rock', text, options: null };
}

// Maren's greeting / idle talk. She remembers: lines change with flags,
// and she calls back things you already tried.
export function talkToMaren(state) {
  if (state.ending !== 0) return maren(state, 'The lamp is lit, and the ships can see us. You did what forty years of keepers could not.');
  if (state.lensInstalled) {
    if (state.scene === 'tower') {
      return {
        speaker: 'Maren, Keeper of Gull Rock',
        text: 'There it stands — the great lamp, and the chain in your reach. Pull it, and the beam rolls out across the black water. Walk away, and the night keeps its secret. Your call, stranger.',
        options: [
          { label: 'Pull the chain — light the lamp', id: 'light-lamp' },
          { label: 'Walk away — let it rest', id: 'let-rest' },
        ],
      };
    }
    return maren(state, 'The lens is in. The tower stairs are behind the desk — climb them when you are ready, and the great lamp will be waiting at the top.');
  }
  if (state.lensFound) {
    if (noteMaren(state, 'lens')) return maren(state, 'A signal lens! My grandmother ground that glass herself. It belongs in the desk lantern — the lantern is the lamp in miniature, you see.');
    return maren(state, 'Fit the lens into the lantern, then. The lantern remembers how to shine; it only forgot the shape of the light.');
  }
  if (state.codeKnown) {
    if (noteMaren(state, 'code')) return maren(state, 'Four-one-seven. The year the first keeper drowned, and the year the lamp first burned. The safe will know those numbers.');
    return maren(state, 'The chart and the log agree, then. Four. One. Seven. Open the safe behind my portrait — gently. She hates being moved.');
  }
  if (state.chartFound && state.logFound) {
    return maren(state, 'A chart fragment and a torn log page… put them together in your hands, stranger. Numbers hide where the two meet.');
  }
  if (state.chartFound) {
    if (noteMaren(state, 'chart')) return maren(state, 'That chart shows the reef, not the shore. Whoever tore it wanted the safe kept shut. Look for the other half of the story — my husband kept a log in the desk.');
    return maren(state, 'The chest gives up its chart at last. There is a log page somewhere in this room that completes it — check the desk drawer.');
  }
  if (state.chestTriedLocked) {
    if (noteMaren(state, 'locked')) return maren(state, 'You rattled the chest already, I heard it. The brass key in your pocket was my husband’s — try that before you blame the lock.');
    return maren(state, 'The chest? It has not opened since my husband died. The key for it hangs — no. Look in your own pocket, stranger. You came with it.');
  }
  if (state.lampLit) {
    if (noteMaren(state, 'lamp')) return maren(state, 'Ah — the desk lantern burns again. Light changes a room the way rain changes a roof: suddenly you can hear what it was saying.');
    return maren(state, 'Good. A lit lantern means the room will tell you its secrets now. That chest by the door has been locked for years.');
  }
  if (state.catFed) {
    if (noteMaren(state, 'cat')) return maren(state, 'Bramble likes you. He only purrs for keepers and shipwrecked souls. You are one of those two things.');
    return maren(state, 'You fed my cat. Kindness is a key too, stranger. It opens doors brass cannot.');
  }
  if (noteMaren(state, 'greet')) {
    return maren(state, 'You are still here. Good. The storm will not wait, and neither will the ships out there. The great lamp is dark — and I am too old to climb the tower alone.');
  }
  return maren(state, 'So. Another soul washed up on Gull Rock, on the worst night of the year. I am Maren, keeper of this light — a light that has gone dark. Help me wake it, and I will tell you why it sleeps.');
}

// Flavor lines for look-at hotspots.
export function lookAt(state, id) {
  switch (id) {
    case 'window':
      return { speaker: 'The Storm Window', text: state.lampLit
        ? 'Rain hammers the glass, but the lantern’s glow holds the dark at the window’s edge. Somewhere out there, a ship is counting on a light it cannot see.'
        : 'Black water, black sky, and the white teeth of the waves. No lamp burns in the tower tonight — and every ship out there is sailing blind.', options: null };
    case 'portrait':
      if (state.safeOpen) return { speaker: 'The Old Portrait', text: 'Behind the portrait, the wall safe stands open and empty. The lens is gone — it is in your hands now, where it belongs.', options: null };
      if (state.codeKnown) return { speaker: 'The Old Portrait', text: 'The portrait swings aside on a hidden hinge. Behind it, a wall safe with three brass dials. The numbers are 4 — 1 — 7.', options: null };
      return { speaker: 'The Old Portrait', text: 'My husband, painted the year the lamp first burned. His eyes follow you around the room. There is something behind this portrait — I can feel the draft.', options: null };
    case 'fireplace':
      return { speaker: 'The Cold Fireplace', text: state.lampLit
        ? 'Cold ash, and a kettle that will never boil again. The lantern’s light is the only warmth this room has left.'
        : 'Cold ash. No fire has burned here since my husband died, and the room has been holding its breath ever since.', options: null };
    case 'cat':
      return { speaker: 'Bramble the Cat', text: state.catFed
        ? 'Bramble purrs, curled tight against your boot, and dreams of fish that never got away.'
        : 'Bramble watches you with one green eye. He has not eaten since morning. A cat this old does not beg — he simply waits, and judges.', options: null };
    case 'lantern':
      return { speaker: 'The Brass Lantern', text: state.lampLit
        ? 'The lantern burns steady and gold. Its light falls on the desk, the chart, the portrait — as if the room were waking up, one corner at a time.'
        : 'A brass lantern, cold and dark, its oil long since drunk dry. It smells of salt and old summers. It wants oil — and a reason to burn.', options: null };
    case 'drawer':
      return { speaker: 'The Desk Drawer', text: state.logFound
        ? 'The drawer hangs open, empty now but for a smell of pipe smoke and pencil shavings.'
        : 'The drawer sticks, then gives. Inside: a torn page from my husband’s log, folded four times and kept like a secret.', options: null };
    case 'chest':
      return { speaker: 'The Sea-Chest', text: state.chestOpen
        ? 'The chest yawns open. Salt, rope, and a chart fragment folded into the lid — the reef, drawn in a hand I know.'
        : 'A sea-chest, banded in iron, its lock green with salt. It has not opened since my husband died.', options: null };
    default:
      return { speaker: '', text: '', options: null };
  }
}

// Ending texts.
export function endingText(ending) {
  if (ending === 1) {
    return {
      title: 'THE LAMP IS LIT',
      body: 'The great lamp wakes. Its beam rolls out across the black water, and somewhere in the storm a ship turns toward the light. Maren laughs — the first laugh Gull Rock has heard in forty years — and Bramble, unimpressed, goes back to sleep.',
    };
  }
  return {
    title: 'THE NIGHT KEEPS ITS SECRET',
    body: 'You let the chain hang. The lamp stays dark, the ships sail on by their own stars, and Maren nods as if you had answered a question she asked long ago. Some lights, she says, are better left to the morning. Bramble agrees.',
  };
}
