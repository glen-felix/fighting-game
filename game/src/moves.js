// Spiritfall Clash — move tables. Every attack is data: how long it winds up (startup),
// how long its hitbox lives (active), how long the attacker is stuck afterwards (recovery),
// how far it reaches, what it costs the defender, and how hard it feels (hitstop / shake).
// Each fighter carries five moves: a light and a heavy on the ground, a signature special,
// a low sweep thrown from a crouch (block + light), and an air attack thrown mid-jump.
// Kira is fast and short-ranged; Boro is slow, long-ranged and hits like a landslide;
// Vesper fights from spear range and zones with a flying Gale Crescent;
// Sable is a fencer whose rapier tip is the longest light poke in the game.
// That is the match-up web: Kira must slip inside, Boro must keep her at range,
// Vesper must keep both of them at the end of her glaive, and Sable wins the
// fencing duel at her rapier's tip — if she can hold her nerve at mid range.

export const MOVES = {
  kira: {
    light: {
      id: 'light', name: 'Ember Jab',
      startup: 4, active: 3, recovery: 8,
      reach: 52, height: 62, damage: 5,
      hitstun: 11, blockstun: 7, knockback: 3.2,
      hitstop: 3, shake: 0, lunge: 0,
    },
    heavy: {
      id: 'heavy', name: 'Tail Cyclone',
      startup: 10, active: 5, recovery: 16,
      reach: 82, height: 74, damage: 11,
      hitstun: 17, blockstun: 11, knockback: 7,
      hitstop: 6, shake: 3, lunge: 1.2,
    },
    special: {
      id: 'special', name: 'Foxfire Rush',
      startup: 8, active: 7, recovery: 19,
      reach: 58, height: 66, damage: 13,
      hitstun: 19, blockstun: 12, knockback: 9,
      hitstop: 7, shake: 4, lunge: 7.5,
    },
    low: {
      id: 'low', name: 'Tail Sweep',
      startup: 7, active: 4, recovery: 14,
      reach: 78, height: 16, damage: 7,
      hitstun: 12, blockstun: 8, knockback: 4.5,
      hitstop: 4, shake: 1, lunge: 0.5,
    },
    air: {
      id: 'air', name: 'Ember Dive', air: true,
      startup: 4, active: 6, recovery: 10,
      reach: 54, height: 52, damage: 9,
      hitstun: 14, blockstun: 9, knockback: 5,
      hitstop: 5, shake: 2, lunge: 0,
      diveX: 4.2, diveY: 2.2,
    },
  },
  boro: {
    light: {
      id: 'light', name: 'Stone Chop',
      startup: 6, active: 3, recovery: 10,
      reach: 58, height: 70, damage: 6,
      hitstun: 12, blockstun: 8, knockback: 4,
      hitstop: 3, shake: 0, lunge: 0,
    },
    heavy: {
      id: 'heavy', name: 'Basalt Slam',
      startup: 14, active: 5, recovery: 22,
      reach: 96, height: 84, damage: 15,
      hitstun: 21, blockstun: 13, knockback: 11,
      hitstop: 8, shake: 6, lunge: 0.8,
    },
    special: {
      id: 'special', name: 'Tremor Wave',
      startup: 16, active: 0, recovery: 26,
      reach: 0, height: 0, damage: 10,
      hitstun: 16, blockstun: 12, knockback: 6,
      hitstop: 5, shake: 3, lunge: 0,
      projectile: { kind: 'wave', speed: 5.6, width: 74, height: 46, life: 190, altitude: 0, groundOnly: true },
    },
    low: {
      id: 'low', name: 'Basalt Sweep',
      startup: 10, active: 4, recovery: 18,
      reach: 88, height: 18, damage: 10,
      hitstun: 15, blockstun: 10, knockback: 6.5,
      hitstop: 5, shake: 3, lunge: 0.6,
    },
    air: {
      id: 'air', name: 'Meteor Drop', air: true,
      startup: 5, active: 7, recovery: 14,
      reach: 62, height: 60, damage: 12,
      hitstun: 17, blockstun: 11, knockback: 7,
      hitstop: 7, shake: 6, lunge: 0,
      diveX: 0.8, diveY: 5.2,
    },
  },
  vesper: {
    light: {
      id: 'light', name: 'Spear Flick',
      startup: 5, active: 3, recovery: 9,
      reach: 76, height: 64, damage: 5,
      hitstun: 11, blockstun: 7, knockback: 3.4,
      hitstop: 3, shake: 0, lunge: 0.6,
    },
    heavy: {
      id: 'heavy', name: 'Halberd Arc',
      startup: 12, active: 5, recovery: 19,
      reach: 98, height: 88, damage: 13,
      hitstun: 19, blockstun: 12, knockback: 8.5,
      hitstop: 7, shake: 4, lunge: 1.0,
    },
    special: {
      id: 'special', name: 'Gale Crescent',
      startup: 13, active: 0, recovery: 22,
      reach: 0, height: 0, damage: 9,
      hitstun: 15, blockstun: 11, knockback: 5.5,
      hitstop: 5, shake: 2, lunge: 0,
      projectile: { kind: 'bolt', speed: 7.2, width: 56, height: 34, life: 150, altitude: 82, groundOnly: false },
    },
    low: {
      id: 'low', name: 'Sweeping Glaive',
      startup: 8, active: 4, recovery: 15,
      reach: 84, height: 16, damage: 8,
      hitstun: 13, blockstun: 9, knockback: 5,
      hitstop: 4, shake: 1, lunge: 0.8,
    },
    air: {
      id: 'air', name: 'Sky Pierce', air: true,
      startup: 4, active: 6, recovery: 10,
      reach: 64, height: 56, damage: 9,
      hitstun: 14, blockstun: 9, knockback: 5.5,
      hitstop: 5, shake: 2, lunge: 0,
      diveX: 3.4, diveY: 1.6,
    },
  },
  sable: {
    light: {
      id: 'light', name: 'Rapier Thrust',
      startup: 4, active: 3, recovery: 8,
      reach: 88, height: 62, damage: 5,
      hitstun: 11, blockstun: 7, knockback: 3.4,
      hitstop: 3, shake: 0, lunge: 1.0,
    },
    heavy: {
      id: 'heavy', name: 'Twin Thrust',
      startup: 11, active: 5, recovery: 19,
      reach: 92, height: 70, damage: 12,
      hitstun: 18, blockstun: 12, knockback: 7.5,
      hitstop: 6, shake: 3, lunge: 1.4,
    },
    special: {
      id: 'special', name: 'Dashing Lunge',
      startup: 7, active: 6, recovery: 20,
      reach: 60, height: 64, damage: 12,
      hitstun: 18, blockstun: 12, knockback: 8,
      hitstop: 6, shake: 3, lunge: 9.5,
    },
    low: {
      id: 'low', name: 'Thorn Sweep',
      startup: 7, active: 4, recovery: 14,
      reach: 80, height: 16, damage: 7,
      hitstun: 12, blockstun: 8, knockback: 4.5,
      hitstop: 4, shake: 1, lunge: 0.6,
    },
    air: {
      id: 'air', name: 'Diving Stab', air: true,
      startup: 4, active: 6, recovery: 11,
      reach: 58, height: 54, damage: 9,
      hitstun: 14, blockstun: 9, knockback: 5,
      hitstop: 5, shake: 2, lunge: 0,
      diveX: 4.6, diveY: 2.8,
    },
  },
};

// Body stats per fighter: size of the hurtbox, walk speed and jump feel.
export const FIGHTER_STATS = {
  kira: { width: 54, height: 148, walkSpeed: 3.5, jumpVelocity: -14.4 },
  boro: { width: 78, height: 168, walkSpeed: 2.5, jumpVelocity: -12.6 },
  vesper: { width: 58, height: 160, walkSpeed: 3.0, jumpVelocity: -13.6 },
  sable: { width: 50, height: 156, walkSpeed: 3.2, jumpVelocity: -13.9 },
};

// The roster, in the order the character-select screen shows it:
// rusher, fencer, zoner, wall.
export const ROSTER = ['kira', 'sable', 'vesper', 'boro'];

// One-line stat hints for the select screen, scored 1–10 from the tables above.
export const SELECT_STATS = {
  kira: { speed: 9, reach: 4, power: 5, style: 'Rushdown — wins up close' },
  vesper: { speed: 6, reach: 9, power: 6, style: 'Zoner — owns spear range' },
  boro: { speed: 4, reach: 8, power: 9, style: 'Heavy wall — one hit hurts' },
  sable: { speed: 7, reach: 8, power: 5, style: 'Fencer — wins at rapier tip' },
};

// Blocking turns a hit into chip damage: a tenth of the blow, rounded up, never lethal below 1 HP.
export function chipDamage(damage) {
  return Math.max(1, Math.ceil(damage * 0.1));
}
