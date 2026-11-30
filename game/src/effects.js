// Spiritfall Clash — moment-to-moment feel: impact sparks, drifting embers,
// the freeze frames of hitstop and the camera shake that sells a heavy blow.

export class Effects {
  constructor() {
    this.particles = [];
    this.hitstop = 0;
    this.shake = 0;
    this.embers = [];
    for (let i = 0; i < 42; i++) {
      this.embers.push({
        x: Math.random() * 1280,
        y: Math.random() * 800,
        speed: 0.2 + Math.random() * 0.6,
        drift: Math.random() * Math.PI * 2,
        size: 1 + Math.random() * 2.2,
      });
    }
  }

  // A burst of sparks where a blow landed; gold for a clean hit, pale blue for a block.
  burst(point, blocked, strong) {
    const count = strong ? 18 : 11;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * (strong ? 6 : 4);
      this.particles.push({
        x: point.x, y: point.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        life: 12 + Math.random() * 12,
        maxLife: 24,
        size: 2 + Math.random() * 3,
        color: blocked ? '#bfe3ff' : (Math.random() < 0.5 ? '#ffd166' : '#ff8c42'),
      });
    }
  }

  // A ring flash at the contact point, drawn for a few frames.
  flash(point, blocked) {
    this.particles.push({
      x: point.x, y: point.y, vx: 0, vy: 0,
      life: 5, maxLife: 5, size: 26, ring: true,
      color: blocked ? '#dcefff' : '#fff3c4',
    });
  }

  // A parry burst: fast cyan-white sparks and a bright ring where the blow
  // was turned aside — brighter and quicker than an ordinary block's sparks.
  parryBurst(point) {
    const colors = ['#aefcff', '#ffffff', '#5ee7e0'];
    for (let i = 0; i < 16; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 5.5;
      this.particles.push({
        x: point.x, y: point.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        life: 12 + Math.random() * 10,
        maxLife: 22,
        size: 2 + Math.random() * 3,
        color: colors[i % colors.length],
      });
    }
    this.particles.push({
      x: point.x, y: point.y, vx: 0, vy: 0,
      life: 6, maxLife: 6, size: 30, ring: true,
      color: '#aefcff',
    });
  }

  applyImpact(move, blocked) {
    this.hitstop = Math.max(this.hitstop, blocked ? 2 : move.hitstop);
    if (!blocked && move.shake > 0) this.shake = Math.max(this.shake, move.shake);
  }

  // Consume one frame of hitstop; returns true while the world should stay frozen.
  consumeHitstop() {
    if (this.hitstop > 0) {
      this.hitstop--;
      return true;
    }
    return false;
  }

  shakeOffset() {
    if (this.shake <= 0) return { x: 0, y: 0 };
    const m = this.shake;
    return {
      x: (Math.random() * 2 - 1) * m,
      y: (Math.random() * 2 - 1) * m * 0.7,
    };
  }

  update() {
    if (this.shake > 0) this.shake = Math.max(0, this.shake - 0.55);
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.25;
      p.life--;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const e of this.embers) {
      e.y -= e.speed;
      e.x += Math.sin(e.drift += 0.01) * 0.3;
      if (e.y < -6) {
        e.y = 806;
        e.x = Math.random() * 1280;
      }
    }
  }

  draw(ctx) {
    for (const e of this.embers) {
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#ffb35c';
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      if (p.ring) {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1.6 - alpha * 0.6), 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;
  }
}
