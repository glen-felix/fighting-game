// Spiritfall Clash — shared constants: stage geometry, match rules and the palette.
// Every other module reads its numbers from here so the game stays tunable in one place.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;

// The temple floor the fighters stand on, and the walls they cannot cross.
export const FLOOR_Y = 668;
export const STAGE_LEFT = 70;
export const STAGE_RIGHT = 1210;

// Physics, in pixels per frame at 60 fps.
export const GRAVITY = 0.72;
export const JUMP_VELOCITY = -13.8;

// Match rules.
export const MAX_HEALTH = 100;
export const ROUND_SECONDS = 60;
export const ROUNDS_TO_WIN = 2;
export const FRAMES_PER_SECOND = 60;

// Colours of the dusk sky-temple stage. Fighters use their own palettes (fighters.js)
// in hot amber and deep teal so they always read against this muted backdrop.
export const SKY = {
  top: '#241a4d',
  mid: '#6e2f5c',
  low: '#c85a54',
  horizon: '#eda06a',
  sun: '#ffd9a0',
  farRidge: '#3a2560',
  nearRidge: '#2a1a48',
  floorStone: '#4a3566',
  floorEdge: '#8a6bb8',
  runeGlow: '#ffb35c',
};

// The two arenas, in the order the select screen's S key cycles through them.
export const STAGES = [
  { id: 'temple', name: 'Sky Temple' },
  { id: 'shrine', name: 'Rain Shrine' },
];

// Colours of the rain shrine: blue-teal dusk, a pale moon, cyan lantern light.
export const SHRINE = {
  top: '#0d2438',
  mid: '#17455c',
  low: '#2a6b7a',
  horizon: '#7fb5ad',
  moon: '#dff6ff',
  farRidge: '#12303f',
  nearRidge: '#0b2233',
  floorStone: '#274b57',
  floorEdge: '#57b8a6',
  runeGlow: '#8be9e0',
};

// Parry: a block begun within this many frames of a blow landing turns the
// blow aside entirely — no damage, no chip — and the attacker staggers,
// unable to act, for this many frames.
export const PARRY_WINDOW = 6;
export const PARRY_STAGGER = 18;
