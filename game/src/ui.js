// Spiritfall Clash — the interface drawn over the fight: health bars, names,
// round pips and timer up top; the big centre banners (ROUND, FIGHT!, K.O.);
// and the title and winner screens with both players' controls.

import { VIEW_WIDTH, MAX_HEALTH, ROUNDS_TO_WIN } from './config.js';
import { CONTROL_LABELS } from './input.js';
import { isMuted } from './audio.js';

function bar(ctx, x, y, w, h, frac, color, flip) {
  ctx.fillStyle = 'rgba(12,6,24,0.72)';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = '#3a2b52';
  ctx.fillRect(x, y, w, h);
  const fillW = Math.max(0, w * frac);
  ctx.fillStyle = frac > 0.3 ? color : '#e33f4e';
  if (flip) ctx.fillRect(x + (w - fillW), y, fillW, h);
  else ctx.fillRect(x, y, fillW, h);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  if (flip) ctx.fillRect(x + (w - fillW), y, fillW, 4);
  else ctx.fillRect(x, y, fillW, 4);
}

function pips(ctx, x, y, wins, color, flip) {
  for (let i = 0; i < ROUNDS_TO_WIN; i++) {
    const cx = flip ? x - i * 26 : x + i * 26;
    ctx.beginPath();
    ctx.arc(cx, y, 8, 0, Math.PI * 2);
    if (i < wins) {
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}

export function drawHud(ctx, match) {
  const { p1, p2, secondsLeft } = match;
  ctx.textBaseline = 'alphabetic';

  bar(ctx, 48, 34, 470, 24, p1.health / MAX_HEALTH, '#ffb35c', false);
  bar(ctx, VIEW_WIDTH - 48 - 470, 34, 470, 24, p2.health / MAX_HEALTH, '#7fc9ae', true);

  ctx.fillStyle = '#fff7ea';
  ctx.font = '700 25px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${p1.name} · ${p1.title}`, 48, 92);
  ctx.textAlign = 'right';
  ctx.fillText(`${p2.name} · ${p2.title}`, VIEW_WIDTH - 48, 92);

  pips(ctx, 56, 116, p1.roundWins, '#ffb35c', false);
  pips(ctx, VIEW_WIDTH - 56, 116, p2.roundWins, '#7fc9ae', true);

  // Timer medallion.
  ctx.fillStyle = 'rgba(12,6,24,0.78)';
  ctx.beginPath();
  ctx.arc(VIEW_WIDTH / 2, 58, 37, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffb35c';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = secondsLeft <= 10 ? '#ff6b6b' : '#fff7ea';
  ctx.font = '800 38px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(secondsLeft))), VIEW_WIDTH / 2, 72);

  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,247,234,0.75)';
  ctx.fillText(`ROUND ${match.round}`, VIEW_WIDTH / 2, 122);
  if (isMuted()) ctx.fillText('MUTED (M)', VIEW_WIDTH / 2, 146);
}

export function drawBanner(ctx, text, sub, scale = 1) {
  ctx.save();
  ctx.translate(VIEW_WIDTH / 2, 330);
  ctx.scale(scale, scale);
  ctx.textAlign = 'center';
  ctx.font = '900 118px system-ui, sans-serif';
  ctx.lineWidth = 14;
  ctx.strokeStyle = 'rgba(20,8,30,0.85)';
  ctx.strokeText(text, 0, 0);
  const grad = ctx.createLinearGradient(0, -90, 0, 10);
  grad.addColorStop(0, '#fff3c4');
  grad.addColorStop(0.55, '#ffb35c');
  grad.addColorStop(1, '#f2762e');
  ctx.fillStyle = grad;
  ctx.fillText(text, 0, 0);
  if (sub) {
    ctx.font = '700 30px system-ui, sans-serif';
    ctx.fillStyle = '#fff7ea';
    ctx.strokeStyle = 'rgba(20,8,30,0.7)';
    ctx.lineWidth = 6;
    ctx.strokeText(sub, 0, 52);
    ctx.fillText(sub, 0, 52);
  }
  ctx.restore();
}

function controlsCard(ctx, x, y, heading, labels, color) {
  ctx.fillStyle = 'rgba(16,8,32,0.78)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, 400, 216, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(heading, x + 200, y + 42);
  ctx.fillStyle = '#fff7ea';
  ctx.font = '600 21px system-ui, sans-serif';
  const rows = [
    ['Move', labels.move],
    ['Jump', labels.jump],
    ['Block', labels.block],
    ['Light attack', labels.light],
    ['Heavy attack', labels.heavy],
    ['Special', labels.special],
  ];
  rows.forEach(([label, keys], i) => {
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 34, y + 82 + i * 24);
    ctx.textAlign = 'right';
    ctx.fillText(keys, x + 366, y + 82 + i * 24);
  });
}

export function drawTitleScreen(ctx, time) {
  ctx.fillStyle = 'rgba(16,7,30,0.45)';
  ctx.fillRect(0, 0, VIEW_WIDTH, 800);
  ctx.textAlign = 'center';
  const grad = ctx.createLinearGradient(0, 120, 0, 250);
  grad.addColorStop(0, '#fff3c4');
  grad.addColorStop(0.6, '#ffb35c');
  grad.addColorStop(1, '#e85d3d');
  ctx.fillStyle = grad;
  ctx.font = '900 96px system-ui, sans-serif';
  ctx.fillText('SPIRITFALL', VIEW_WIDTH / 2, 218);
  ctx.fillStyle = '#7fc9ae';
  ctx.fillText('CLASH', VIEW_WIDTH / 2, 312);
  ctx.fillStyle = '#fff7ea';
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillText('Two guardian spirits. One sky-temple. First to win 2 rounds.', VIEW_WIDTH / 2, 362);

  controlsCard(ctx, 130, 408, 'PLAYER 1 · KIRA', CONTROL_LABELS.p1, '#ffb35c');
  controlsCard(ctx, 750, 408, 'PLAYER 2 · BORO', CONTROL_LABELS.p2, '#7fc9ae');

  const pulse = 0.72 + Math.sin(time * 0.005) * 0.28;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff7ea';
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER TO FIGHT', VIEW_WIDTH / 2, 706);
  ctx.globalAlpha = 1;
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,247,234,0.7)';
  ctx.fillText('Block chips damage instead of taking it · M mutes the sound', VIEW_WIDTH / 2, 742);
}

export function drawWinnerScreen(ctx, match) {
  const winner = match.matchWinner;
  ctx.fillStyle = 'rgba(16,7,30,0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, 800);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3c4';
  ctx.font = '900 84px system-ui, sans-serif';
  ctx.fillText(`${winner.name} WINS`, VIEW_WIDTH / 2, 300);
  ctx.fillStyle = '#fff7ea';
  ctx.font = '600 27px system-ui, sans-serif';
  ctx.fillText(`${winner.name} ${winner.title} takes the temple, ${match.p1.roundWins} — ${match.p2.roundWins}.`, VIEW_WIDTH / 2, 356);
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText('ENTER — rematch      T — back to title', VIEW_WIDTH / 2, 690);
}
