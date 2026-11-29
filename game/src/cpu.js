// Spiritfall Clash — the CPU brain for the single-player toggle.
// One small state machine that thinks a few times a second: walk into range,
// strike with the move whose reach fits the distance, sometimes block when the
// opponent winds up, and jump in when the opponent camps at range.
// It returns the same intent shape input.js builds for a human pad, so the
// fighter cannot tell the difference.

import { MOVES } from './moves.js';

const NEUTRAL = { left: false, right: false, jump: false, block: false, light: false, heavy: false, special: false };

export class CpuBrain {
  constructor() {
    this.reset();
  }

  reset() {
    this.decideT = 0;    // frames until the next decision
    this.walkDir = 0;    // -1, 0 or 1: the direction held between decisions
    this.blockT = 0;     // frames left of a decided block
    this.airTapT = -1;   // frames until the jump-in's air attack tap (-1: none)
  }

  think(me, foe) {
    const intent = { ...NEUTRAL };
    if (me.busy || me.state === 'down' || me.state === 'win') return intent;

    const dist = Math.abs(foe.x - me.x);
    const toward = foe.x >= me.x ? 1 : -1;
    const myMoves = MOVES[me.kind];

    // Airborne after a jump-in: throw the air attack as the foe comes into reach.
    if (!me.grounded) {
      if (this.airTapT > 0) this.airTapT--;
      if (this.airTapT === 0 || dist < 120) {
        intent.light = true;
        this.airTapT = -1;
      }
      intent.right = toward > 0;
      intent.left = toward < 0;
      return intent;
    }

    // A decided block runs its course; the foe's wind-up is the tell.
    if (this.blockT > 0) {
      this.blockT--;
      intent.block = true;
      return intent;
    }
    const foeWindingUp = foe.state === 'attack' && foe.move && !foe.move.projectile
      && foe.stateT < foe.move.startup && dist < foe.move.reach + foe.width;
    if (foeWindingUp && Math.random() < 0.55) {
      this.blockT = 9;
      intent.block = true;
      return intent;
    }

    if (this.decideT > 0) {
      this.decideT--;
      intent.right = this.walkDir > 0;
      intent.left = this.walkDir < 0;
      return intent;
    }
    this.decideT = 8 + Math.floor(Math.random() * 8);

    // In reach of something: strike, weighted toward the fast move.
    const inLight = dist < myMoves.light.reach + foe.width * 0.7;
    const inHeavy = dist < myMoves.heavy.reach + foe.width * 0.7;
    if (inLight || inHeavy) {
      const roll = Math.random();
      if (inLight && roll < 0.5) intent.light = true;
      else if (roll < 0.78) intent.heavy = true;
      else intent.special = true;
      this.walkDir = 0;
      // Now and then, back off after striking instead of mashing again.
      if (Math.random() < 0.25) this.walkDir = -toward;
      return intent;
    }

    // Out of reach: mostly walk in; sometimes jump in, or zone with the special.
    const roll = Math.random();
    if (roll < 0.16) {
      intent.jump = true;
      intent.right = toward > 0;
      intent.left = toward < 0;
      this.airTapT = 9;
      this.walkDir = 0;
    } else if (roll < 0.3 && myMoves.special.projectile) {
      intent.special = true;
      this.walkDir = 0;
    } else {
      this.walkDir = toward;
      intent.right = toward > 0;
      intent.left = toward < 0;
    }
    return intent;
  }
}
