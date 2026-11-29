// Spiritfall Clash — keyboard input for two players on one keyboard.
// Tracks which keys are physically down, turns them into per-player intents each frame,
// and remembers what was pressed this frame (edge) so attacks fire once per tap.
// A virtual pad sits beside the keyboard so tests and demos can drive a fighter too.

const KEYMAP = {
  p1: {
    left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
    light: 'KeyF', heavy: 'KeyG', special: 'KeyH',
  },
  p2: {
    left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
    light: 'KeyK', heavy: 'KeyL', special: 'Semicolon',
  },
};

const down = new Set();
const pressedThisFrame = new Set();

// Intents a script can hold down or tap, merged over the real keyboard every frame.
export const virtualPad = {
  p1: { held: {}, tapped: {} },
  p2: { held: {}, tapped: {} },
};

export function installKeyboard() {
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    down.add(event.code);
    pressedThisFrame.add(event.code);
    if (event.code.startsWith('Arrow')) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    down.delete(event.code);
  });
  window.addEventListener('blur', () => down.clear());
}

// Call once per frame, after intents are read, to clear the edge set.
export function endInputFrame() {
  pressedThisFrame.clear();
  virtualPad.p1.tapped = {};
  virtualPad.p2.tapped = {};
}

function readPad(player) {
  const map = KEYMAP[player];
  const virt = virtualPad[player];
  const held = (action) => down.has(map[action]) || virt.held[action] === true;
  const tapped = (action) => pressedThisFrame.has(map[action]) || virt.tapped[action] === true;
  return {
    left: held('left'),
    right: held('right'),
    jump: tapped('jump'),
    block: held('block'),
    light: tapped('light'),
    heavy: tapped('heavy'),
    special: tapped('special'),
  };
}

export function readIntents() {
  return { p1: readPad('p1'), p2: readPad('p2') };
}

// One-shot keys for menus: starting the match, rematch, muting.
export function menuKeyPressed(code) {
  return pressedThisFrame.has(code);
}

// One-shot taps for one player's pad, menus and the select screen included:
// true only on the frame the key (or virtual tap) first goes down.
export function padTapped(player, action) {
  return pressedThisFrame.has(KEYMAP[player][action]) || virtualPad[player].tapped[action] === true;
}

export const CONTROL_LABELS = {
  p1: { move: 'A / D', jump: 'W', block: 'S', light: 'F', heavy: 'G', special: 'H', low: 'S + F', air: 'jump, F' },
  p2: { move: '◀ / ▶', jump: '▲', block: '▼', light: 'K', heavy: 'L', special: ';', low: '▼ + K', air: 'jump, K' },
};
