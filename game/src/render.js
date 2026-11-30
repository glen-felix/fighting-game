// Spiritfall Clash — everything drawn on the canvas: the two stages (the dusk
// sky-temple and the rain shrine), the projectiles, and the four fighters.
// Kira is a lean fox-spirit with a huge tail; Boro is a hulking tortoise warden
// with a dome shell; Vesper is a tall herald whose glaive and crescent halo read
// from across the stage; Sable is a slim fencer in white and teal whose rapier
// is a bright line forever lunging — silhouettes that never blur.
// All art is procedural canvas shapes in the fighters' own palettes; poses come from
// the fighter's state and move phase, so a wind-up, a strike and a recovery all read.

import { VIEW_WIDTH, VIEW_HEIGHT, FLOOR_Y, SKY, SHRINE } from './config.js';

const WHITE = {
  main: '#ffffff', shade: '#ffffff', light: '#ffffff',
  cloth: '#ffffff', clothShade: '#ffffff', skin: '#ffffff', accent: '#ffffff',
};

// The parry-stagger ghost: a punished attacker drawn again in cyan-white.
const PARRY_TINT = {
  main: '#c9fbff', shade: '#c9fbff', light: '#c9fbff',
  cloth: '#c9fbff', clothShade: '#c9fbff', skin: '#c9fbff', accent: '#c9fbff',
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

export function drawStage(ctx, time, stageId = 'temple') {
  if (stageId === 'shrine') return drawRainShrine(ctx, time);
  return drawSkyTemple(ctx, time);
}

function drawSkyTemple(ctx, time) {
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

// The second arena: a mountain shrine in blue-teal dusk rain. Same floor line
// and slab rhythm as the temple, so the fight reads identically — but the
// palette, the pale moon, the shrine silhouette and the rain set it apart.
function drawRainShrine(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  sky.addColorStop(0, SHRINE.top);
  sky.addColorStop(0.45, SHRINE.mid);
  sky.addColorStop(0.8, SHRINE.low);
  sky.addColorStop(1, SHRINE.horizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, FLOOR_Y);

  // Pale moon and its halo, with one thin cloud band across it.
  const moonX = 300, moonY = 150;
  const halo = ctx.createRadialGradient(moonX, moonY, 16, moonX, moonY, 200);
  halo.addColorStop(0, 'rgba(210,240,255,0.38)');
  halo.addColorStop(1, 'rgba(210,240,255,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(moonX - 210, moonY - 210, 420, 420);
  ctx.fillStyle = SHRINE.moon;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = SHRINE.top;
  ctx.globalAlpha = 0.35;
  ctx.fillRect(moonX - 62, moonY - 8, 124, 10);
  ctx.globalAlpha = 1;

  // Two ridge lines for depth, in the shrine's darker blues.
  ridge(ctx, 570, SHRINE.farRidge, [0, 120, 300, 470, 690, 900, 1080, 1280], [70, 150, 60, 130, 55, 120, 70, 110]);
  ridge(ctx, 620, SHRINE.nearRidge, [0, 200, 430, 660, 880, 1100, 1280], [40, 90, 35, 85, 40, 80, 45]);

  // The shrine itself, silhouetted behind the fighters at centre stage.
  drawShrine(ctx, 640, FLOOR_Y, time);

  // Wet stone floor: slabs, puddle sheen, a cyan rune seam.
  ctx.fillStyle = SHRINE.floorStone;
  ctx.fillRect(0, FLOOR_Y, VIEW_WIDTH, VIEW_HEIGHT - FLOOR_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let x = 40; x < VIEW_WIDTH; x += 118) ctx.fillRect(x, FLOOR_Y + 34, 3, 98);
  ctx.fillRect(0, FLOOR_Y + 84, VIEW_WIDTH, 3);
  ctx.fillStyle = 'rgba(210,240,255,0.09)';
  for (const [px, pw] of [[210, 150], [620, 190], [1020, 130]]) {
    ctx.beginPath();
    ctx.ellipse(px, FLOOR_Y + 52, pw, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = SHRINE.floorEdge;
  ctx.fillRect(0, FLOOR_Y, VIEW_WIDTH, 5);
  ctx.fillStyle = SHRINE.runeGlow;
  ctx.globalAlpha = 0.6 + Math.sin(time * 0.003) * 0.18;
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

  // Rain: slanted streaks cycling down the whole view, each on its own loop.
  ctx.strokeStyle = 'rgba(190,230,255,0.32)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = ((i * 149) % (VIEW_WIDTH + 60)) - 30;
    const y = ((i * 83 + time * 0.85) % (FLOOR_Y + 60)) - 30;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 17);
  }
  ctx.stroke();
}

// A small mountain shrine in silhouette: two pillars, a double-curved roof,
// a glowing cyan lantern at its heart and stone lanterns flanking the steps.
function drawShrine(ctx, cx, baseY, time) {
  ctx.fillStyle = '#0a1e2c';
  ctx.fillRect(cx - 64, baseY - 118, 14, 118);
  ctx.fillRect(cx + 50, baseY - 118, 14, 118);
  // Roof: a wide curve with a smaller cap above it.
  ctx.beginPath();
  ctx.moveTo(cx - 106, baseY - 130);
  ctx.quadraticCurveTo(cx, baseY - 166, cx + 106, baseY - 130);
  ctx.lineTo(cx + 88, baseY - 116);
  ctx.quadraticCurveTo(cx, baseY - 142, cx - 88, baseY - 116);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 52, baseY - 152);
  ctx.quadraticCurveTo(cx, baseY - 176, cx + 52, baseY - 152);
  ctx.lineTo(cx + 40, baseY - 144);
  ctx.quadraticCurveTo(cx, baseY - 160, cx - 40, baseY - 144);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - 70, baseY - 116, 140, 10);
  // Inner sanctum and its steps.
  ctx.fillRect(cx - 34, baseY - 106, 68, 74);
  ctx.fillRect(cx - 52, baseY - 32, 104, 10);
  ctx.fillRect(cx - 66, baseY - 22, 132, 10);
  ctx.fillRect(cx - 80, baseY - 12, 160, 12);
  // The lantern at the shrine's heart, breathing gently.
  const glowR = 26 + Math.sin(time * 0.004) * 5;
  const glow = ctx.createRadialGradient(cx, baseY - 68, 4, cx, baseY - 68, glowR + 22);
  glow.addColorStop(0, 'rgba(139,233,224,0.5)');
  glow.addColorStop(1, 'rgba(139,233,224,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - glowR - 24, baseY - 68 - glowR - 24, (glowR + 24) * 2, (glowR + 24) * 2);
  ctx.fillStyle = '#8be9e0';
  ctx.fillRect(cx - 6, baseY - 76, 12, 16);
  // Stone lanterns flanking the steps, lit the same cyan.
  for (const lx of [cx - 150, cx + 150]) {
    ctx.fillStyle = '#0a1e2c';
    ctx.fillRect(lx - 5, baseY - 44, 10, 44);
    ctx.fillRect(lx - 13, baseY - 58, 26, 8);
    ctx.beginPath();
    ctx.moveTo(lx - 16, baseY - 58);
    ctx.lineTo(lx + 16, baseY - 58);
    ctx.lineTo(lx, baseY - 70);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8be9e0';
    ctx.fillRect(lx - 7, baseY - 50, 14, 9);
  }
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
  if (p.kind === 'bolt') return drawGaleCrescent(ctx, p);
  return drawTremorWave(ctx, p);
}

// Vesper's Gale Crescent: a spinning crescent of wind at chest height, cyan
// rim around a violet core, with a short trail of wisps behind it.
function drawGaleCrescent(ctx, p) {
  ctx.save();
  ctx.translate(p.x, FLOOR_Y - p.altitude - p.height / 2);
  ctx.scale(p.dir, 1);
  ctx.rotate(Math.sin(p.x * 0.05) * 0.35);
  // Trail wisps.
  ctx.strokeStyle = 'rgba(139,233,224,0.4)';
  ctx.lineWidth = 3;
  for (const off of [-12, 0, 12]) {
    ctx.beginPath();
    ctx.moveTo(-p.width * 0.4, off * 0.5);
    ctx.quadraticCurveTo(-p.width * 0.8, off * 0.7, -p.width * 1.05, off * 0.4);
    ctx.stroke();
  }
  // Crescent body: a fat moon, opening facing the direction of travel.
  ctx.fillStyle = '#7a5fd0';
  ctx.beginPath();
  ctx.arc(0, 0, p.height * 0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a4d';
  ctx.beginPath();
  ctx.arc(p.height * 0.34, 0, p.height * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8be9e0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, p.height * 0.62, Math.PI * 0.25, Math.PI * 1.75);
  ctx.stroke();
  ctx.restore();
}

function drawTremorWave(ctx, p) {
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
  if (f.state === 'stagger') {
    // Parry stagger: the punished attacker ghosted in flashing cyan-white.
    ctx.globalAlpha = 0.38 + 0.25 * Math.sin(time * 0.04);
    drawPose(ctx, f, PARRY_TINT, time);
    ctx.globalAlpha = 1;
  }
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
  else if (f.kind === 'vesper') drawVesper(ctx, f, P, time);
  else if (f.kind === 'sable') drawSable(ctx, f, P, time);
  else drawBoro(ctx, f, P, time);
}

// --- Kira, the Ember Vixen: slim, ears up, one enormous tail. ---

function drawKira(ctx, f, P, time) {
  const ext = attackExtension(f);
  const moveId = f.state === 'attack' && f.move ? f.move.id : null;
  const bob = f.state === 'walk' ? Math.sin(f.walkPhase * 6) * 2.4 : Math.sin(time * 0.005) * 1.4;
  const lean = f.state === 'hitstun' || f.state === 'stagger' ? -0.16 : moveId === 'special' ? 0.22 : moveId === 'air' ? 0.34 : 0;
  ctx.translate(0, bob + (moveId === 'low' ? 13 : 0));
  ctx.rotate(lean);

  // Tail: the Cyclone swings it overhead, the Sweep drags it along the stones,
  // and the Dive streams it out behind her like a banner.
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
  } else if (moveId === 'low') {
    const reach = 26 + ext * 50;
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(-8, -34);
    ctx.quadraticCurveTo(8, -12, reach, -10);
    ctx.stroke();
    ctx.fillStyle = P.light;
    ctx.beginPath();
    ctx.arc(reach + 4, -10, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (moveId === 'air') {
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(-10, -62);
    ctx.quadraticCurveTo(-44, -66, -58, -96);
    ctx.stroke();
    ctx.fillStyle = P.light;
    ctx.beginPath();
    ctx.arc(-58, -98, 8.5, 0, Math.PI * 2);
    ctx.fill();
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

  // Legs: planted in a wide crouch for the Sweep, one kicked out for the Dive.
  const stride = f.state === 'walk' ? Math.sin(f.walkPhase * 6) * 11 : 0;
  if (moveId === 'air') {
    limb(ctx, -6, -58, -22, -34, 10, P.clothShade);
    limb(ctx, -22, -34, -34, -16, 9, P.clothShade);
    limb(ctx, 7, -58, 24 + ext * 12, -38, 10, P.cloth);
    limb(ctx, 24 + ext * 12, -38, 40 + ext * 14, -30, 9, P.cloth);
    ctx.fillStyle = P.light;
    ctx.beginPath();
    ctx.arc(43 + ext * 14, -29, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (moveId === 'low') {
    limb(ctx, -6, -58, -18, -30, 10, P.clothShade);
    limb(ctx, -18, -30, -22, -4, 9, P.clothShade);
    limb(ctx, 7, -58, 20, -32, 10, P.cloth);
    limb(ctx, 20, -32, 30, -6, 9, P.cloth);
  } else {
    limb(ctx, -6, -58, -9 + stride, -26, 10, P.clothShade);
    limb(ctx, -9 + stride, -26, -11 + stride, -2, 9, P.clothShade);
    limb(ctx, 7, -58, 10 - stride, -26, 10, P.cloth);
    limb(ctx, 10 - stride, -26, 13 - stride, -2, 9, P.cloth);
  }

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

  // Front arm: the jab, swept back during the Dive, or thrown back during the Foxfire Rush.
  if (moveId === 'light') {
    limb(ctx, 8, -106, 20 + ext * 34, -100, 9, P.skin);
    ctx.fillStyle = P.light;
    ctx.beginPath();
    ctx.arc(24 + ext * 34, -100, 6.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (moveId === 'air') {
    limb(ctx, 8, -106, -18, -98, 9, P.skin);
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
  const lean = f.state === 'hitstun' || f.state === 'stagger' ? -0.1 : moveId === 'heavy' ? 0.1 * Math.max(0, ext) : moveId === 'air' ? 0.14 : 0;
  ctx.translate(0, bob + (moveId === 'low' ? 10 : 0));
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

  // Legs: short and thick, stomp raised during the Tremor Wave wind-up,
  // tucked up for the Meteor Drop, front leg slid out for the Basalt Sweep.
  const stride = f.state === 'walk' ? Math.sin(f.walkPhase * 5) * 7 : 0;
  if (moveId === 'air') {
    limb(ctx, -12, -46, -20, -22, 15, P.clothShade);
    limb(ctx, 16, -46, 24, -24, 15, P.clothShade);
  } else if (moveId === 'low') {
    limb(ctx, -12, -46, -18, -4, 15, P.clothShade);
    limb(ctx, 16, -46, 36 + ext * 16, -10, 15, P.clothShade);
  } else {
    limb(ctx, -12, -46, -15 + stride, -4, 15, P.clothShade);
    if (moveId === 'special' && ext < 0) {
      limb(ctx, 16, -46, 24, -52, 15, P.clothShade);
    } else {
      limb(ctx, 16, -46, 19 - stride, -4, 15, P.clothShade);
    }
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

  // Front arm: chop, slam, raised for the stomp, swept low, or both fists
  // dropped under the shell for the Meteor Drop.
  if (moveId === 'light') {
    limb(ctx, 16, -110, 30 + ext * 22, -86 + ext * 18, 15, P.main);
    ctx.fillStyle = P.shade;
    ctx.beginPath();
    ctx.arc(34 + ext * 22, -82 + ext * 18, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (moveId === 'low') {
    limb(ctx, 16, -104, 32 + ext * 42, -22 + ext * 8, 16, P.main);
    ctx.fillStyle = P.shade;
    ctx.beginPath();
    ctx.arc(38 + ext * 42, -18 + ext * 8, 10, 0, Math.PI * 2);
    ctx.fill();
  } else if (moveId === 'air') {
    limb(ctx, 16, -110, 28, -56, 16, P.main);
    ctx.fillStyle = P.shade;
    ctx.beginPath();
    ctx.arc(29, -50, 10, 0, Math.PI * 2);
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

// --- Vesper, the Dusk Herald: tall and lean, a crescent halo, a long glaive. ---

// The glaive's butt and tip for the current pose; the blade rides at the tip.
function glaivePose(moveId, ext) {
  switch (moveId) {
    case 'light': // Spear Flick: a level thrust that grows with the extension.
      return { butt: [-14, -98], tip: [34 + ext * 48, -100] };
    case 'heavy': { // Halberd Arc: raised high in the wind-up, chopped down at full reach.
      const t = Math.min(1, Math.max(0, (ext + 0.35) / 1.35));
      return {
        butt: [6 - 8 * t, -70 - 14 * t],
        tip: [-6 + 64 * t, -172 + 138 * t],
      };
    }
    case 'special': // Gale Crescent: glaive lifted and pointed, the free hand casts.
      return { butt: [-8, -64], tip: [40, -128] };
    case 'low': // Sweeping Glaive: the blade drags along the stones.
      return { butt: [-16, -56], tip: [30 + ext * 54, -12] };
    case 'air': // Sky Pierce: body and glaive on one diving line.
      return { butt: [-12, -84], tip: [46 + ext * 22, -44] };
    case 'win': // Planted beside her like a banner pole.
      return { butt: [18, -4], tip: [18, -166] };
    default: // Carried diagonally, ready.
      return { butt: [0, -52], tip: [30, -158] };
  }
}

function drawVesper(ctx, f, P, time) {
  const ext = attackExtension(f);
  const moveId = f.state === 'attack' && f.move ? f.move.id : null;
  const bob = f.state === 'walk' ? Math.sin(f.walkPhase * 6) * 2 : Math.sin(time * 0.0045) * 1.3;
  const lean = f.state === 'hitstun' || f.state === 'stagger' ? -0.13 : moveId === 'air' ? 0.3 : moveId === 'heavy' ? 0.08 * Math.max(0, ext) : 0;
  ctx.translate(0, bob + (moveId === 'low' ? 15 : 0));
  ctx.rotate(lean);
  const g = glaivePose(f.state === 'win' ? 'win' : moveId, ext);

  // Crescent halo turning slowly behind the head.
  ctx.strokeStyle = P.accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -148, 21, time * 0.0012, time * 0.0012 + Math.PI * 1.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -148, 21, time * 0.0012 + Math.PI * 1.75, time * 0.0012 + Math.PI * 1.95);
  ctx.stroke();

  // War-banner cloak flowing off the back shoulder.
  ctx.fillStyle = P.clothShade;
  ctx.beginPath();
  ctx.moveTo(-8, -118);
  ctx.quadraticCurveTo(-34 - Math.sin(time * 0.005) * 4, -70, -26, -8);
  ctx.lineTo(-10, -10);
  ctx.quadraticCurveTo(-14, -60, -2, -104);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.accent;
  ctx.beginPath();
  ctx.arc(-24, -22 - Math.sin(time * 0.005) * 2, 3.4, 0, Math.PI * 2);
  ctx.fill();

  // Legs: long and slim, trailing in the air, planted wide for the Sweep.
  const stride = f.state === 'walk' ? Math.sin(f.walkPhase * 6) * 9 : 0;
  if (moveId === 'air') {
    limb(ctx, -5, -62, -20, -36, 9, P.clothShade);
    limb(ctx, -20, -36, -30, -14, 8, P.clothShade);
    limb(ctx, 6, -62, -2, -34, 9, P.cloth);
    limb(ctx, -2, -34, -8, -12, 8, P.cloth);
  } else if (moveId === 'low') {
    limb(ctx, -5, -62, -18, -32, 9, P.clothShade);
    limb(ctx, -18, -32, -20, -4, 8, P.clothShade);
    limb(ctx, 6, -62, 20, -34, 9, P.cloth);
    limb(ctx, 20, -34, 30, -6, 8, P.cloth);
  } else {
    limb(ctx, -5, -62, -8 + stride, -30, 9, P.clothShade);
    limb(ctx, -8 + stride, -30, -9 + stride, -2, 8, P.clothShade);
    limb(ctx, 6, -62, 9 - stride, -30, 9, P.cloth);
    limb(ctx, 9 - stride, -30, 11 - stride, -2, 8, P.cloth);
  }

  // Coat: a long herald's tabard over a violet tunic, cyan sash.
  ctx.fillStyle = P.cloth;
  roundRect(ctx, -15, -124, 32, 78, 10);
  ctx.fill();
  ctx.fillStyle = P.main;
  ctx.beginPath();
  ctx.moveTo(-15, -124);
  ctx.lineTo(17, -124);
  ctx.lineTo(10, -78);
  ctx.lineTo(-8, -78);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.accent;
  ctx.beginPath();
  ctx.moveTo(-15, -84);
  ctx.lineTo(17, -96);
  ctx.lineTo(17, -84);
  ctx.lineTo(-15, -72);
  ctx.closePath();
  ctx.fill();

  // Rear arm.
  if (moveId === 'special') {
    limb(ctx, -6, -112, -24, -88, 8, P.shade);
  } else if (f.state === 'win') {
    limb(ctx, -6, -112, -18, -140, 8, P.shade);
  } else {
    limb(ctx, -6, -112, -16, -84, 8, P.shade);
  }

  // Head: pale face, violet crest feather sweeping back.
  ctx.fillStyle = P.skin;
  ctx.beginPath();
  ctx.arc(4, -137, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.main;
  ctx.beginPath();
  ctx.moveTo(-8, -144);
  ctx.quadraticCurveTo(2, -156, 15, -146);
  ctx.quadraticCurveTo(6, -140, -2, -139);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.accent;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-2, -150);
  ctx.quadraticCurveTo(-14, -168, -26, -170);
  ctx.stroke();
  ctx.fillStyle = '#2c2140';
  ctx.beginPath();
  ctx.arc(11, -138, 2.4, 0, Math.PI * 2);
  ctx.fill();

  // The glaive: dark pole, crescent blade at the tip.
  limb(ctx, g.butt[0], g.butt[1], g.tip[0], g.tip[1], 5, P.clothShade);
  const dx = g.tip[0] - g.butt[0];
  const dy = g.tip[1] - g.butt[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  ctx.fillStyle = P.accent;
  ctx.beginPath();
  ctx.moveTo(g.tip[0] + ux * 20, g.tip[1] + uy * 20);
  ctx.quadraticCurveTo(
    g.tip[0] + ux * 6 - uy * 13, g.tip[1] + uy * 6 + ux * 13,
    g.tip[0] - ux * 8, g.tip[1] - uy * 8,
  );
  ctx.quadraticCurveTo(
    g.tip[0] + ux * 4 + uy * 6, g.tip[1] + uy * 4 - ux * 6,
    g.tip[0] + ux * 20, g.tip[1] + uy * 20,
  );
  ctx.fill();

  // Front arm: on the grip — except while casting, when it throws the
  // Crescent's glow out toward the foe instead.
  if (moveId === 'special') {
    limb(ctx, 8, -110, 30, -102, 8, P.main);
    ctx.fillStyle = 'rgba(139,233,224,0.8)';
    ctx.beginPath();
    ctx.arc(38, -102, 6 + Math.sin(time * 0.02) * 1.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const gripX = g.butt[0] + dx * 0.42;
    const gripY = g.butt[1] + dy * 0.42;
    limb(ctx, 8, -110, gripX, gripY, 8, P.main);
  }
}

// --- Sable, the Thorn Duelist: slim and upright, a white cape, a bright rapier. ---

// The rapier's grip and tip for the current pose; the blade is one bright line.
function rapierPose(moveId, ext) {
  switch (moveId) {
    case 'light': // Rapier Thrust: a level poke that grows with the extension.
      return { butt: [8, -102], tip: [38 + ext * 54, -104] };
    case 'heavy': { // Twin Thrust: high guard in the wind-up, snapped level at the strike.
      const t = Math.min(1, Math.max(0, (ext + 0.35) / 1.35));
      return {
        butt: [10 - 4 * t, -98 - 2 * t],
        tip: [-4 + 78 * t, -128 + 22 * t],
      };
    }
    case 'special': // Dashing Lunge: body and blade on one long forward line.
      return { butt: [2, -100], tip: [50 + ext * 34, -100] };
    case 'low': // Thorn Sweep: the blade drags low across the stones.
      return { butt: [10, -92], tip: [36 + ext * 48, -16] };
    case 'air': // Diving Stab: blade leading the plunge, down and forward.
      return { butt: [6, -92], tip: [48 + ext * 22, -38] };
    case 'win': // Raised in salute, point to the sky.
      return { butt: [16, -86], tip: [16, -172] };
    default: // Held in a high, ready guard.
      return { butt: [8, -94], tip: [36, -146] };
  }
}

function drawSable(ctx, f, P, time) {
  const ext = attackExtension(f);
  const moveId = f.state === 'attack' && f.move ? f.move.id : null;
  const bob = f.state === 'walk' ? Math.sin(f.walkPhase * 6) * 2.2 : Math.sin(time * 0.005) * 1.2;
  const lean = f.state === 'hitstun' || f.state === 'stagger' ? -0.15
    : moveId === 'special' ? 0.3
    : moveId === 'air' ? 0.36
    : moveId === 'light' ? 0.1 * Math.max(0, ext)
    : 0;
  ctx.translate(0, bob + (moveId === 'low' ? 13 : 0));
  ctx.rotate(lean);
  const r = rapierPose(f.state === 'win' ? 'win' : moveId, ext);

  // Cape: white outside, teal lining, streaming behind her shoulders.
  ctx.fillStyle = P.clothShade;
  ctx.beginPath();
  ctx.moveTo(-6, -116);
  ctx.quadraticCurveTo(-36 - Math.sin(time * 0.005) * 4, -72, -30, -6);
  ctx.lineTo(-12, -8);
  ctx.quadraticCurveTo(-16, -62, -2, -102);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.main;
  ctx.beginPath();
  ctx.moveTo(-6, -110);
  ctx.quadraticCurveTo(-26 - Math.sin(time * 0.005) * 3, -70, -22, -14);
  ctx.lineTo(-11, -14);
  ctx.quadraticCurveTo(-13, -60, -3, -98);
  ctx.closePath();
  ctx.fill();

  // Legs: a fencer's stance — split wide in the Lunge, trailing in the air,
  // planted for the Sweep.
  const stride = f.state === 'walk' ? Math.sin(f.walkPhase * 6) * 10 : 0;
  if (moveId === 'special') {
    limb(ctx, -5, -58, -26, -32, 9, P.clothShade);
    limb(ctx, -26, -32, -42, -8, 8, P.clothShade);
    limb(ctx, 6, -58, 28, -32, 9, P.cloth);
    limb(ctx, 28, -32, 46, -8, 8, P.cloth);
  } else if (moveId === 'air') {
    limb(ctx, -5, -58, -18, -34, 9, P.clothShade);
    limb(ctx, -18, -34, -28, -14, 8, P.clothShade);
    limb(ctx, 6, -58, 16, -36, 9, P.cloth);
    limb(ctx, 16, -36, 28, -20, 8, P.cloth);
  } else if (moveId === 'low') {
    limb(ctx, -5, -58, -17, -30, 9, P.clothShade);
    limb(ctx, -17, -30, -20, -4, 8, P.clothShade);
    limb(ctx, 6, -58, 19, -32, 9, P.cloth);
    limb(ctx, 19, -32, 29, -6, 8, P.cloth);
  } else {
    limb(ctx, -5, -58, -8 + stride, -28, 9, P.clothShade);
    limb(ctx, -8 + stride, -28, -10 + stride, -2, 8, P.clothShade);
    limb(ctx, 6, -58, 9 - stride, -28, 9, P.cloth);
    limb(ctx, 9 - stride, -28, 12 - stride, -2, 8, P.cloth);
  }

  // Torso: a white duelist's doublet with a teal sash and a pale brooch.
  ctx.fillStyle = P.cloth;
  roundRect(ctx, -14, -120, 30, 64, 10);
  ctx.fill();
  ctx.fillStyle = P.main;
  ctx.beginPath();
  ctx.moveTo(-14, -94);
  ctx.lineTo(16, -106);
  ctx.lineTo(16, -90);
  ctx.lineTo(-14, -78);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.accent;
  ctx.beginPath();
  ctx.arc(2, -112, 4, 0, Math.PI * 2);
  ctx.fill();

  // Rear arm: thrown out behind her, the fencer's counterpoise.
  limb(ctx, -4, -108, -24, -100, 8, P.shade);

  // Head: composed face, teal hair swept back, one pale feather.
  ctx.fillStyle = P.skin;
  ctx.beginPath();
  ctx.arc(4, -133, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.shade;
  ctx.beginPath();
  ctx.moveTo(-10, -136);
  ctx.quadraticCurveTo(-6, -150, 8, -149);
  ctx.quadraticCurveTo(18, -148, 17, -138);
  ctx.quadraticCurveTo(8, -143, -2, -141);
  ctx.quadraticCurveTo(-8, -140, -10, -136);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-8, -142);
  ctx.quadraticCurveTo(-20, -138, -24, -126);
  ctx.quadraticCurveTo(-14, -128, -7, -132);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -148);
  ctx.quadraticCurveTo(-6, -164, -16, -168);
  ctx.stroke();
  ctx.fillStyle = '#26343a';
  ctx.beginPath();
  ctx.arc(11, -134, 2.4, 0, Math.PI * 2);
  ctx.fill();

  // The rapier: one slim bright blade, a pale basket guard at the grip.
  limb(ctx, r.butt[0], r.butt[1], r.tip[0], r.tip[1], 3, P.light);
  ctx.fillStyle = P.accent;
  ctx.beginPath();
  ctx.arc(r.butt[0], r.butt[1], 5, 0, Math.PI * 2);
  ctx.fill();
  if (ext > 0.8 && f.state === 'attack') {
    // A glint at the tip while the blade is fully extended.
    ctx.fillStyle = P.accent;
    ctx.beginPath();
    ctx.arc(r.tip[0] + 4, r.tip[1], 3.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Front arm: from the shoulder to a grip just behind the guard.
  const gripX = r.butt[0] + (r.tip[0] - r.butt[0]) * 0.08 - 4;
  const gripY = r.butt[1] + (r.tip[1] - r.butt[1]) * 0.08;
  limb(ctx, 7, -108, gripX, gripY, 8, P.main);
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
  } else if (f.kind === 'vesper') {
    // Fallen herald: coat spread on the stones, halo dimmed, glaive beside her.
    ctx.strokeStyle = P.accent;
    ctx.lineWidth = 3.4;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.arc(40, -26, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = P.cloth;
    ctx.beginPath();
    ctx.ellipse(-8, -13, 48, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.main;
    roundRect(ctx, -26, -24, 38, 15, 7);
    ctx.fill();
    ctx.fillStyle = P.skin;
    ctx.beginPath();
    ctx.arc(36, -11, 11.5, 0, Math.PI * 2);
    ctx.fill();
    limb(ctx, 6, -14, 40, -30, 7, P.main);
    limb(ctx, -30, -10, -58, -4, 4, P.clothShade);
    limb(ctx, -58, -4, -84, 2, 4, P.clothShade);
    ctx.fillStyle = P.accent;
    ctx.beginPath();
    ctx.arc(-88, 2, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.kind === 'sable') {
    // Fallen duelist: cape spread on the stones, rapier beside her hand.
    ctx.fillStyle = P.clothShade;
    ctx.beginPath();
    ctx.ellipse(-12, -10, 50, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.cloth;
    roundRect(ctx, -24, -24, 38, 15, 7);
    ctx.fill();
    ctx.fillStyle = P.main;
    ctx.beginPath();
    ctx.arc(-4, -16, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.skin;
    ctx.beginPath();
    ctx.arc(34, -11, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.shade;
    ctx.beginPath();
    ctx.arc(32, -16, 9, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
    limb(ctx, 2, -12, -34, -6, 3, P.light);
    ctx.fillStyle = P.accent;
    ctx.beginPath();
    ctx.arc(-30, -7, 4, 0, Math.PI * 2);
    ctx.fill();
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
