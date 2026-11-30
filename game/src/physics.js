// Spiritfall Clash — the world step: keep fighters inside the stage and out of each
// other, spawn projectiles (Boro's ground Tremor Wave, Vesper's flying Gale Crescent),
// and decide when a blow connects.
// Returns a list of impact events so main.js can answer with hitstop, shake and sound.

import { STAGE_LEFT, STAGE_RIGHT, FLOOR_Y } from './config.js';

function boxesOverlap(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function clampToStage(fighter) {
  const half = fighter.width / 2;
  fighter.x = Math.max(STAGE_LEFT + half, Math.min(STAGE_RIGHT - half, fighter.x));
}

// Bodies may not share space: push them apart evenly, or push the lighter one
// when the other is against a wall.
export function separateFighters(a, b) {
  const minGap = (a.width + b.width) / 2 + 4;
  const dx = b.x - a.x;
  if (Math.abs(dx) >= minGap) return;
  if (!a.grounded || !b.grounded) return;
  const push = (minGap - Math.abs(dx)) / 2;
  const dir = dx >= 0 ? 1 : -1;
  a.x -= dir * push;
  b.x += dir * push;
  clampToStage(a);
  clampToStage(b);
  // If a wall stopped one of them, give the whole overlap to the other.
  const still = Math.abs(b.x - a.x);
  if (still < minGap) {
    if (dir > 0) b.x = a.x + minGap; else b.x = a.x - minGap;
    clampToStage(b);
  }
}

export function spawnProjectiles(fighters, projectiles) {
  for (const f of fighters) {
    if (f.state !== 'attack' || !f.move || !f.move.projectile || f.projectileSpawned) continue;
    if (f.stateT >= f.move.startup) {
      f.projectileSpawned = true;
      const spec = f.move.projectile;
      projectiles.push({
        owner: f,
        move: f.move,
        kind: spec.kind,
        x: f.x + f.facing * (f.width / 2 + spec.width / 2 - 6),
        dir: f.facing,
        speed: spec.speed,
        width: spec.width,
        height: spec.height,
        altitude: spec.altitude,
        groundOnly: spec.groundOnly,
        life: spec.life,
        hasHit: false,
      });
    }
  }
}

function projectileBox(p) {
  return {
    left: p.x - p.width / 2,
    right: p.x + p.width / 2,
    top: FLOOR_Y - p.altitude - p.height,
    bottom: FLOOR_Y - p.altitude,
  };
}

// One frame of combat resolution. Mutates fighters/projectiles; returns impacts:
// { kind: 'hit'|'block'|'parry'|'ko', attacker, defender, move, point }
export function resolveCombat(p1, p2, projectiles) {
  const impacts = [];
  const pairs = [
    [p1, p2],
    [p2, p1],
  ];

  for (const [attacker, defender] of pairs) {
    if (defender.state === 'down') continue;
    const hitbox = attacker.activeHitbox();
    if (hitbox && !attacker.moveHasHit && boxesOverlap(hitbox, defender.hurtbox())) {
      attacker.moveHasHit = true;
      const kind = defender.takeHit(attacker.move, attacker);
      impacts.push({
        kind, attacker, defender, move: attacker.move,
        point: defender.contactPoint(attacker.move, attacker.facing),
      });
    }
  }

  for (const p of projectiles) {
    p.x += p.dir * p.speed;
    p.life--;
    const target = p.owner === p1 ? p2 : p1;
    if (!p.hasHit && target.state !== 'down') {
      const box = projectileBox(p);
      const hurt = target.hurtbox();
      // A ground wave rolls along the floor: a defender whose feet have left
      // the ground clears it. A flying bolt crosses at chest height and
      // cannot be jumped — it must be blocked or walked away from.
      const cleared = p.groundOnly && target.y < FLOOR_Y - p.height + 14;
      if (!cleared && boxesOverlap(box, hurt)) {
        p.hasHit = true;
        p.life = 0;
        const kind = target.takeHit(p.move, p.owner, { projectile: true });
        impacts.push({
          kind, attacker: p.owner, defender: target, move: p.move,
          point: target.contactPoint(p.move, p.dir),
        });
      }
    }
    if (p.x < STAGE_LEFT - 60 || p.x > STAGE_RIGHT + 60) p.life = 0;
  }

  return { impacts, projectiles: projectiles.filter((p) => p.life > 0) };
}
