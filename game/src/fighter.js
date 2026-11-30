// Spiritfall Clash — a fighter: position, health and a small state machine.
// States: idle, walk, air, attack, hitstun, blockstun, stagger, down, win.
// The fighter knows how to start a move, advance its phases and take a hit;
// world-level questions (did the blow connect?) live in physics.js.

import { FLOOR_Y, GRAVITY, MAX_HEALTH, PARRY_WINDOW, PARRY_STAGGER } from './config.js';
import { MOVES, FIGHTER_STATS, chipDamage } from './moves.js';

export const FIGHTERS = {
  kira: {
    id: 'kira',
    name: 'KIRA',
    title: 'the Ember Vixen',
    palette: {
      main: '#f2762e', shade: '#c24e1d', light: '#ffb35c',
      cloth: '#7a1f3d', clothShade: '#57142c', skin: '#ffd9b0', accent: '#ffe9a8',
    },
  },
  boro: {
    id: 'boro',
    name: 'BORO',
    title: 'the Basalt Warden',
    palette: {
      main: '#3f8f7a', shade: '#2a6355', light: '#7fc9ae',
      cloth: '#31435f', clothShade: '#22304a', skin: '#cfe3d4', accent: '#ffd166',
    },
  },
  vesper: {
    id: 'vesper',
    name: 'VESPER',
    title: 'the Dusk Herald',
    palette: {
      main: '#7a5fd0', shade: '#543f96', light: '#d8c2ff',
      cloth: '#2e2a5e', clothShade: '#1f1c42', skin: '#f2e6ff', accent: '#8be9e0',
    },
  },
  sable: {
    id: 'sable',
    name: 'SABLE',
    title: 'the Thorn Duelist',
    palette: {
      main: '#2fb3a3', shade: '#1d7a6e', light: '#a8ecdf',
      cloth: '#f2f5f0', clothShade: '#c9d4cc', skin: '#ffe3c8', accent: '#d9f7f0',
    },
  },
};

export class Fighter {
  constructor(kind, x, facing) {
    const def = FIGHTERS[kind];
    const stats = FIGHTER_STATS[kind];
    this.kind = kind;
    this.name = def.name;
    this.title = def.title;
    this.palette = def.palette;
    this.width = stats.width;
    this.height = stats.height;
    this.walkSpeed = stats.walkSpeed;
    this.jumpVelocity = stats.jumpVelocity;
    this.homeX = x;
    this.homeFacing = facing;
    this.reset();
  }

  reset() {
    this.x = this.homeX;
    this.y = FLOOR_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = this.homeFacing;
    this.health = MAX_HEALTH;
    this.roundWins = this.roundWins ?? 0;
    this.state = 'idle';
    this.stateT = 0;
    this.move = null;
    this.moveHasHit = false;
    this.projectileSpawned = false;
    this.flashT = 0;
    this.blocking = false;
    this.blockAge = 0;
    this.walkPhase = 0;
  }

  get grounded() {
    return this.y >= FLOOR_Y;
  }

  get busy() {
    return this.state === 'attack' || this.state === 'hitstun' || this.state === 'blockstun' || this.state === 'stagger';
  }

  get canAct() {
    return this.state === 'idle' || this.state === 'walk';
  }

  // The rectangle another fighter's attack must touch.
  hurtbox() {
    const crouchShrink = this.state === 'down' ? this.height * 0.45 : 0;
    return {
      left: this.x - this.width / 2,
      right: this.x + this.width / 2,
      top: this.y - this.height + crouchShrink,
      bottom: this.y,
    };
  }

  // The rectangle this fighter's current move threatens, or null outside its active frames.
  activeHitbox() {
    if (this.state !== 'attack' || !this.move) return null;
    const m = this.move;
    if (m.projectile) return null;
    const t = this.stateT;
    if (t < m.startup || t >= m.startup + m.active) return null;
    const front = this.x + this.facing * (this.width / 2);
    return {
      left: Math.min(front, front + this.facing * m.reach),
      right: Math.max(front, front + this.facing * m.reach),
      top: this.y - m.height - 34,
      bottom: this.y - 20,
    };
  }

  // Where a landed blow should spark: the near edge of this fighter, at move height.
  contactPoint(move, attackerFacing) {
    return {
      x: this.x - attackerFacing * (this.width / 2),
      y: this.y - (move ? move.height + 26 : this.height * 0.6),
    };
  }

  startMove(moveId) {
    this.move = MOVES[this.kind][moveId];
    this.state = 'attack';
    this.stateT = 0;
    this.moveHasHit = false;
    this.projectileSpawned = false;
    this.vx = 0;
  }

  // Apply a connected blow. Returns 'hit', 'block', 'parry' or 'ko' so physics
  // can add feel. A melee blow met by a block begun within PARRY_WINDOW frames
  // is parried: no damage, no chip, and the attacker staggers, helpless, for
  // PARRY_STAGGER frames. Projectiles cannot be parried — their owner stands
  // too far away to punish — so they fall through to the ordinary block.
  takeHit(move, attacker, options = {}) {
    const dir = attacker.facing;
    if (!options.projectile && this.blocking && this.grounded && this.state !== 'attack'
      && this.blockAge <= PARRY_WINDOW) {
      attacker.state = 'stagger';
      attacker.stateT = 0;
      attacker.stunFor = PARRY_STAGGER;
      attacker.move = null;
      attacker.vx = -dir * 2.4;
      this.vx = dir * 1.2;
      return 'parry';
    }
    if (this.blocking && this.grounded && this.state !== 'attack') {
      this.health = Math.max(1, this.health - chipDamage(move.damage));
      this.state = 'blockstun';
      this.stateT = 0;
      this.stunFor = move.blockstun;
      this.vx = dir * move.knockback * 0.45;
      return 'block';
    }
    this.health = Math.max(0, this.health - move.damage);
    this.flashT = 4;
    this.vx = dir * move.knockback;
    if (!this.grounded) this.vy = Math.min(this.vy, -3);
    if (this.health <= 0) {
      this.state = 'down';
      this.stateT = 0;
      this.vx = dir * (move.knockback + 3);
      return 'ko';
    }
    this.state = 'hitstun';
    this.stateT = 0;
    this.stunFor = move.hitstun;
    return 'hit';
  }

  // Advance one frame. Intents come from input.js; opponent position sets facing.
  update(intent, opponent) {
    this.stateT++;
    if (this.flashT > 0) this.flashT--;

    if (this.state === 'down' || this.state === 'win') {
      this.applyGravityAndFriction();
      return;
    }

    if (this.grounded && this.canAct) {
      this.facing = opponent.x >= this.x ? 1 : -1;
    }
    // Block age: 0 on the frame the block begins, +1 for each frame it is
    // held. takeHit reads it to tell a fresh, parrying block from a held one.
    const wasBlocking = this.blocking;
    this.blocking = Boolean(intent.block) && this.grounded && this.canAct;
    this.blockAge = this.blocking ? (wasBlocking ? this.blockAge + 1 : 0) : 0;

    if (this.state === 'hitstun' || this.state === 'blockstun' || this.state === 'stagger') {
      if (this.stateT >= (this.stunFor ?? 10)) this.state = 'idle';
      this.applyGravityAndFriction();
      return;
    }

    if (this.state === 'attack') {
      const m = this.move;
      // Lunge moves carry the fighter forward through their active frames.
      if (m.lunge > 0 && this.stateT >= m.startup - 2 && this.stateT < m.startup + m.active) {
        this.x += this.facing * m.lunge;
      }
      // Air attacks dive: forward and down through their active frames, so a
      // jump-in carries the attacker onto the defender instead of past them.
      if (m.air && !this.grounded && this.stateT >= m.startup && this.stateT < m.startup + m.active) {
        this.x += this.facing * (m.diveX ?? 0);
        this.y += m.diveY ?? 0;
      }
      this.applyGravityAndFriction();
      // Touching down ends an air attack's active frames: the recovery plays
      // out on the ground, so a whiffed dive is punishable like any whiff.
      if (m.air && this.grounded && this.stateT < m.startup + m.active) {
        this.stateT = m.startup + m.active;
      }
      if (this.stateT >= m.startup + m.active + m.recovery) {
        this.state = 'idle';
        this.move = null;
      }
      return;
    }

    // Airborne and free: an attack tap throws the air move; the stick still drifts.
    if (!this.grounded) {
      if (intent.light || intent.heavy) return this.startMove('air');
      if (intent.left || intent.right) {
        const dir = intent.right ? 1 : -1;
        this.x += dir * this.walkSpeed * 0.45;
      }
      this.applyGravityAndFriction();
      if (this.grounded && this.state === 'air') this.state = 'idle';
      return;
    }

    // Free to act on the ground: a crouching tap (block held) throws the low
    // sweep; plain taps throw light, heavy and special, in that order.
    if (intent.light && intent.block) return this.startMove('low');
    if (intent.light) return this.startMove('light');
    if (intent.heavy) return this.startMove('heavy');
    if (intent.special) return this.startMove('special');

    if (intent.jump) {
      this.vy = this.jumpVelocity;
      this.y += this.vy;
      this.state = 'air';
    } else if (intent.left || intent.right) {
      const dir = intent.right ? 1 : -1;
      if (!this.blocking) {
        this.x += dir * this.walkSpeed;
        this.state = 'walk';
        this.walkPhase += 0.22;
      }
    } else {
      this.state = 'idle';
    }
    this.applyGravityAndFriction();
    if (this.grounded && this.state === 'air') this.state = 'idle';
  }

  applyGravityAndFriction() {
    if (!this.grounded || this.vy < 0) {
      this.vy += GRAVITY;
      this.y += this.vy;
      if (this.y >= FLOOR_Y) {
        this.y = FLOOR_Y;
        this.vy = 0;
      }
    }
    if (this.grounded) {
      this.x += this.vx;
      this.vx *= 0.62;
      if (Math.abs(this.vx) < 0.08) this.vx = 0;
    }
  }
}
