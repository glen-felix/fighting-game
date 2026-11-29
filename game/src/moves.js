// Spiritfall Clash — move tables. Every attack is data: how long it winds up (startup),
// how long its hitbox lives (active), how long the attacker is stuck afterwards (recovery),
// how far it reaches, what it costs the defender, and how hard it feels (hitstop / shake).
// Kira is fast and short-ranged; Boro is slow, long-ranged and hits like a landslide.
// That contrast is the match-up: Kira must slip inside, Boro must keep her at range.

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
      projectile: { speed: 5.6, width: 74, height: 46, life: 190 },
    },
  },
};

// Body stats per fighter: size of the hurtbox, walk speed and jump feel.
export const FIGHTER_STATS = {
  kira: { width: 54, height: 148, walkSpeed: 3.5, jumpVelocity: -14.4 },
  boro: { width: 78, height: 168, walkSpeed: 2.5, jumpVelocity: -12.6 },
};

// Blocking turns a hit into chip damage: a tenth of the blow, rounded up, never lethal below 1 HP.
export function chipDamage(damage) {
  return Math.max(1, Math.ceil(damage * 0.1));
}
