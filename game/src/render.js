// Spiritfall Clash — everything drawn on the canvas: the dusk sky-temple stage,
// the Tremor Wave, and the two fighters. Kira is a lean fox-spirit with a huge tail;
// Boro is a hulking tortoise warden with a dome shell — silhouettes that never blur.
// All art is procedural canvas shapes in the fighters' own palettes; poses come from
// the fighter's state and move phase, so a wind-up, a strike and a recovery all read.

import { VIEW_WIDTH, VIEW_HEIGHT, FLOOR_Y, SKY } from './config.js';

const WHITE = {
  main: '#ffffff', shade: '#ffffff', light: '#ffffff',
  cloth: '#ffffff', clothShade: '#ffffff', skin: '#ffffff', accent: '#ffffff',
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// 0 while winding up (limb pulled back), 1 at full extension, easing back in recovery.
function attackExtension(f) {
  if (f.state !== 'attack' || !f.move) return 0;
  const m = f.move;
  const t = f.stateT;
  if (t < m.startup) return -0.35 * (t / m.startup);
  if (t < m.startup + m.active) return 1;
  const back = (t - m.startup - m.active) / Math.max(1, m.recovery);
  return Math.max(0, 1 - back);
}

export function drawStage(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  sky.addColorStop(0, SKY.top);
  sky.addColorStop(0.45, SKY.mid);
  sky.addColorStop(0.8, SKY.low);
  sky.addColorStop(1, SKY.horizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, FLOOR_Y);

  // Low sun and its halo.
  const sunX = 880, sunY = 470;
  const halo = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, 240);
  halo.addColorStop(0, 'rgba(255,217,160,0.55)');
  halo.addColorStop(1, 'rgba(255,217,160,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 260, sunY - 260, 520, 520);
  ctx.fillStyle = SKY.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 62, 0, Math.PI * 2);
  ctx.fill();

  // Two ridge lines for depth.
  ridge(ctx, 560, SKY.farRidge, [0, 120, 300, 470, 690, 900, 1080, 1280], [70, 150, 60, 130, 55, 120, 70, 110]);
  ridge(ctx, 610, SKY.nearRidge, [0, 200, 430, 660, 880, 1100, 1280], [40, 90, 35, 85, 40, 80, 45]);

  // Floating islets with stone lanterns, drifting almost imperceptibly.
  drawIslet(ctx, 180 + Math.sin(time * 0.00021) * 8, 210 + Math.sin(time * 0.0004) * 5);
  drawIslet(ctx, 1085 + Math.cos(time * 0.00017) * 9, 160 + Math.cos(time * 0.00033) * 6);
  drawIslet(ctx, 620 + Math.sin(time * 0.00013 + 2) * 6, 110 + Math.sin(time * 0.00027 + 1) * 4);

  // Temple floor: stone slabs, a glowing rune seam where the fighters stand.
  ctx.fillStyle = SKY.floorStone;
  ctx.fillRect(0, FLOOR_Y, VIEW_WIDTH, VIEW_HEIGHT - FLOOR_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 40; x < VIEW_WIDTH; x += 118) ctx.fillRect(x, FLOOR_Y + 34, 3, 98);
  ctx.fillRect(0, FLOOR_Y + 84, VIEW_WIDTH, 3);
  ctx.fillStyle = SKY.floorEdge;
  ctx.fillRect(0, FLOOR_Y, VIEW_WIDTH, 5);
  ctx.fillStyle = SKY.runeGlow;
  ctx.globalAlpha = 0.75 + Math.sin(time * 0.003) * 0.2;
  for (let x = 84; x < VIEW_WIDTH - 40; x += 92) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y + 16);
    ctx.lineTo(x + 12, FLOOR_Y + 24);
    ctx.lineTo(x, FLOOR_Y + 32);
    ctx.lineTo(x - 12, FLOOR_Y + 24);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function ridge(ctx, baseY, color, xs, heights) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  for (let i = 0; i < xs.length; i++) ctx.lineTo(xs[i], baseY - heights[i]);
  ctx.lineTo(VIEW_WIDTH, FLOOR_Y);
  ctx.closePath();
  ctx.fill();
}

function drawIslet(ctx, x, y) {
  ctx.fillStyle = '#33235c';
  ctx.beginPath();
  ctx.moveTo(x - 74, y);
  ctx.lineTo(x + 74, y);
  ctx.lineTo(x + 26, y + 34);
  ctx.lineTo(x, y + 52);
  ctx.lineTo(x - 30, y + 32);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a3566';
  ctx.fillRect(x - 74, y - 6, 148, 8);
  // Stone lantern.
  ctx.fillStyle = '#5d478a';
  ctx.fillRect(x - 5, y - 34, 10, 28);
  ctx.fillStyle = '#ffb35c';
  ctx.fillRect(x - 9, y - 44, 18, 12);
  ctx.fillStyle = '#5d478a';
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 44);
  ctx.lineTo(x + 14, y - 44);
  ctx.lineTo(x, y - 56);
  ctx.closePath();
  ctx.fill();
}

export function drawShadow(ctx, f) {
  const airHeight = Math.max(0, FLOOR_Y - f.y);
  const scale = Math.max(0.45, 1 - airHeight / 420);
  ctx.fillStyle = 'rgba(20,8,30,0.35)';
  ctx.beginPath();
  ctx.ellipse(f.x, FLOOR_Y + 14, (f.width * 0.95) * scale, 10 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawProjectile(ctx, p) {
  ctx.save();
  ctx.translate(p.x, FLOOR_Y);
  // Rolling mound of cracked stone and dust.
  ctx.fillStyle = 'rgba(160,130,110,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, -6, p.width * 0.75, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b5138';
  ctx.beginPath();
  ctx.moveTo(-p.width / 2, 0);
  ctx.quadraticCurveTo(-p.width * 0.2, -p.height, p.width * 0.18, -p.height * 0.92);
  ctx.quadraticCurveTo(p.width / 2, -p.height * 0.5, p.width / 2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6a48';
  ctx.beginPath();
  ctx.moveTo(-p.width * 0.28, 0);
  ctx.quadraticCurveTo(-p.width * 0.08, -p.height * 0.66, p.width * 0.2, -p.height * 0.6);
  ctx.quadraticCurveTo(p.width * 0.3, -p.height * 0.3, p.width * 0.26, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3d2c1c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -6);
  ctx.lineTo(2, -22);
  ctx.lineTo(-4, -34);
  ctx.stroke();
  ctx.restore();
}

function drawBlockShield(ctx, f) {
  if (!(f.blocking || f.state === 'blockstun')) return;
  const cx = f.x + f.facing * (f.width / 2 + 16);
  const cy = f.y - f.height * 0.55;
  ctx.save();
  ctx.globalAlpha = 0.5 + (f.state === 'blockstun' ? 0.25 : 0);
  ctx.fillStyle = '#9fd4ff';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 20, f.height * 0.44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = '#e8f6ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 20, f.height * 0.44, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawFighter(ctx, f, time) {
  drawBlockShield(ctx, f);
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing, 1);
  drawPose(ctx, f, f.palette, time);
  if (f.flashT > 0) {
    // Hit flash: the same pose ghosted in white over the colours, never instead of them.
    ctx.globalAlpha = 0.55;
    drawPose(ctx, f, WHITE, time);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawPose(ctx, f, P, time) {
  if (f.state === 'down') drawDownPose(ctx, f, P);
  else if (f.kind === 'kira') drawKira(ctx, f, P, time);
  else drawBoro(ctx, f, P, time);
}

// --- Kira, the Ember Vixen: slim, ears up, one enormous tail. ---

function drawKira(ctx, f, P, time) {
  const ext = attackExtension(f);
  const moveId = f.state === 'attack' && f.move ? f.move.id : null;
  const bob = f.state === 'walk' ? Math.sin(f.walkPhase * 6) * 2.4 : Math.sin(time * 0.005) * 1.4;
  const lean = f.state === 'hitstun' ? -0.16 : moveId === 'special' ? 0.22 : 0;
  ctx.translate(0, bob);
  ctx.rotate(lean);

  // Tail: normally curled behind; the Cyclone swings it overhead to the front.
  ctx.strokeStyle = P.main;
  ctx.lineCap = 'round';
  if (moveId === 'heavy') {
    const reach = 30 + ext * 52;
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(-8, -66);
    ctx.quadraticCurveTo(6, -128, reach, -104);
    ctx.stroke();
    ctx.strokeStyle = P.light;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(reach - 12, -108);
    ctx.lineTo(reach + 4, -102);
    ctx.stroke();
  } else {
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(-10, -58);
    ctx.quadraticCurveTo(-46, -44, -40, -96 - Math.sin(time * 0.004) * 5);
    ctx.stroke();
    ctx.fillStyle = P.light;
    ctx.beginPath();
    ctx.arc(-40, -98 - Math.sin(time * 0.004) * 5, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Legs.
  const stride = f.state === 'walk' ? Math.sin(f.walkPhase * 6) * 11 : 0;
  limb(ctx, -6, -58, -9 + stride, -26, 10, P.clothShade);
  limb(ctx, -9 + stride, -26, -11 + stride, -2, 9, P.clothShade);
  limb(ctx, 7, -58, 10 - stride, -26, 10, P.cloth);
  limb(ctx, 10 - stride, -26, 13 - stride, -2, 9, P.cloth);

  // Torso: wrap tunic with a sash.
  ctx.fillStyle = P.cloth;
  roundRect(ctx, -17, -118, 34, 62, 11);
  ctx.fill();
  ctx.fillStyle = P.main;
  ctx.beginPath();
  ctx.moveTo(-17, -92);
  ctx.lineTo(17, -104);
  ctx.lineTo(17, -88);
  ctx.lineTo(-17, -76);
  ctx.closePath();
  ctx.fill();

  // Rear arm.
  limb(ctx, -4, -108, -20, -84, 9, P.shade);

  // Head: muzzle, ears, tuft.
  ctx.fillStyle = P.skin;
  ctx.beginPath();
  ctx.arc(5, -131, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.main;
  ctx.beginPath();
  ctx.moveTo(-6, -142);
  ctx.lineTo(-10, -164);
  ctx.lineTo(3, -148);
  ctx.closePath();
  ctx.moveTo(10, -144);
  ctx.lineTo(16, -165);
  ctx.lineTo(19, -143);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.light;
  ctx.beginPath();
  ctx.arc(5, -148, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#40222e';
  ctx.beginPath();
  ctx.arc(13, -132, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(16, -124);
  ctx.lineTo(23, -121);
  ctx.lineTo(16, -118);
  ctx.closePath();
  ctx.fill();

  // Scarf flowing behind the neck.
  ctx.fillStyle = P.accent;
  ctx.beginPath();
  ctx.moveTo(-8, -116);
  ctx.quadraticCurveTo(-30, -108 + Math.sin(time * 0.006) * 3, -38, -94);
  ctx.lineTo(-24, -92);
  ctx.quadraticCurveTo(-16, -102, -6, -104);
  ctx.closePath();
  ctx.fill();

  // Front arm: the jab, or thrown back during the Foxfire Rush.
  if (moveId === 'light') {
    limb(ctx, 8, -106, 20 + ext * 34, -100, 9, P.skin);
    ctx.fillStyle = P.light;
    ctx.beginPath();
    ctx.arc(24 + ext * 34, -100, 6.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (moveId === 'special') {
    limb(ctx, 8, -106, -16, -92, 9, P.skin);
    // Flame trail off the heels while she rushes.
    ctx.fillStyle = 'rgba(255,140,50,0.75)';
    ctx.beginPath();
    ctx.moveTo(-14, -20);
    ctx.lineTo(-52 - ext * 22, -34);
    ctx.lineTo(-14, -48);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,209,102,0.85)';
    ctx.beginPath();
    ctx.moveTo(-14, -27);
    ctx.lineTo(-38 - ext * 16, -34);
    ctx.lineTo(-14, -41);
    ctx.closePath();
    ctx.fill();
  } else if (f.state === 'win') {
    limb(ctx, 8, -106, 20, -136, 9, P.skin);
  } else {
    limb(ctx, 8, -106, 22, -86, 9, P.skin);
  }
}

// --- Boro, the Basalt Warden: dome shell, tree-trunk arms, small stern head. ---

function drawBoro(ctx, f, P, time) {
  const ext = attackExtension(f);
  const moveId = f.state === 'attack' && f.move ? f.move.id : null;
  const bob = f.state === 'walk' ? Math.abs(Math.sin(f.walkPhase * 5)) * 2 : Math.sin(time * 0.0035) * 1.1;
  const lean = f.state === 'hitstun' ? -0.1 : moveId === 'heavy' ? 0.1 * Math.max(0, ext) : 0;
  ctx.translate(0, bob);
  ctx.rotate(lean);

  // Shell dome behind everything.
  ctx.fillStyle = P.shade;
  ctx.beginPath();
  ctx.arc(-16, -92, 54, Math.PI * 0.95, Math.PI * 1.95);
  ctx.quadraticCurveTo(-16, -30, 34, -40);
  ctx.lineTo(34, -58);
  ctx.quadraticCurveTo(-30, -52, -66, -66);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.clothShade;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-16, -92, 42, Math.PI * 1.05, Math.PI * 1.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-16, -92, 30, Math.PI * 1.1, Math.PI * 1.55);
  ctx.stroke();

  // Legs: short and thick, stomp raised during the Tremor Wave wind-up.
  const stride = f.state === 'walk' ? Math.sin(f.walkPhase * 5) * 7 : 0;
  limb(ctx, -12, -46, -15 + stride, -4, 15, P.clothShade);
  if (moveId === 'special' && ext < 0) {
    limb(ctx, 16, -46, 24, -52, 15, P.clothShade);
  } else {
    limb(ctx, 16, -46, 19 - stride, -4, 15, P.clothShade);
  }

  // Torso: broad chest plate.
  ctx.fillStyle = P.main;
  roundRect(ctx, -26, -124, 56, 80, 14);
  ctx.fill();
  ctx.fillStyle = P.light;
  roundRect(ctx, -14, -112, 34, 46, 10);
  ctx.fill();
  ctx.fillStyle = P.accent;
  ctx.beginPath();
  ctx.arc(3, -88, 6, 0, Math.PI * 2);
  ctx.fill();

  // Rear arm.
  limb(ctx, -12, -112, -28, -78, 14, P.shade);

  // Head: low brow, one horn, jaw set.
  ctx.fillStyle = P.skin;
  ctx.beginPath();
  ctx.arc(12, -138, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.shade;
  roundRect(ctx, -2, -150, 30, 9, 4);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-2, -148);
  ctx.lineTo(-10, -162);
  ctx.lineTo(4, -154);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22302a';
  ctx.beginPath();
  ctx.arc(19, -137, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#22302a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(16, -126);
  ctx.lineTo(26, -126);
  ctx.stroke();

  // Front arm: chop, slam, or raised for the stomp.
  if (moveId === 'light') {
    limb(ctx, 16, -110, 30 + ext * 22, -86 + ext * 18, 15, P.main);
    ctx.fillStyle = P.shade;
    ctx.beginPath();
    ctx.arc(34 + ext * 22, -82 + ext * 18, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (moveId === 'heavy') {
    limb(ctx, 16, -110, 34 + ext * 58, -96 + ext * 26, 17, P.main);
    limb(ctx, 10, -104, 28 + ext * 52, -84 + ext * 24, 15, P.shade);
    ctx.fillStyle = P.shade;
    ctx.beginPath();
    ctx.arc(40 + ext * 58, -92 + ext * 28, 11, 0, Math.PI * 2);
    ctx.fill();
  } else if (moveId === 'special') {
    limb(ctx, 16, -110, 30, -142, 15, P.main);
    limb(ctx, -12, -112, -26, -140, 14, P.shade);
  } else if (f.state === 'win') {
    limb(ctx, 16, -110, 26, -146, 15, P.main);
  } else {
    limb(ctx, 16, -110, 30, -80, 15, P.main);
  }
}

// Knocked out: lying flat on the temple stones, stars implied by the stillness.
function drawDownPose(ctx, f, P) {
  ctx.translate(0, -6);
  if (f.kind === 'kira') {
    ctx.fillStyle = P.main;
    ctx.beginPath();
    ctx.ellipse(-6, -16, 46, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.cloth;
    roundRect(ctx, -30, -30, 40, 20, 8);
    ctx.fill();
    ctx.fillStyle = P.skin;
    ctx.beginPath();
    ctx.arc(38, -14, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.main;
    ctx.beginPath();
    ctx.moveTo(30, -24);
    ctx.lineTo(26, -40);
    ctx.lineTo(38, -28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = P.main;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(-44, -14);
    ctx.quadraticCurveTo(-70, -6, -62, -26);
    ctx.stroke();
  } else {
    ctx.fillStyle = P.shade;
    ctx.beginPath();
    ctx.ellipse(-4, -20, 56, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.main;
    roundRect(ctx, 8, -26, 36, 18, 8);
    ctx.fill();
    ctx.fillStyle = P.skin;
    ctx.beginPath();
    ctx.arc(52, -10, 12, 0, Math.PI * 2);
    ctx.fill();
    limb(ctx, 20, -18, 44, -34, 12, P.main);
  }
}
