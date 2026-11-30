// Spiritfall Clash — the interface drawn over the fight: health bars, names,
// round pips and timer up top; the big centre banners (ROUND, FIGHT!, K.O.);
// and the title and winner screens with both players' controls.

import { VIEW_WIDTH, MAX_HEALTH, ROUNDS_TO_WIN, STAGES } from './config.js';
import { CONTROL_LABELS } from './input.js';
import { ROSTER, SELECT_STATS } from './moves.js';
import { Fighter } from './fighter.js';
import { drawFighter } from './render.js';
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

  bar(ctx, 48, 34, 470, 24, p1.health / MAX_HEALTH, p1.palette.light, false);
  bar(ctx, VIEW_WIDTH - 48 - 470, 34, 470, 24, p2.health / MAX_HEALTH, p2.palette.light, true);

  ctx.fillStyle = '#fff7ea';
  ctx.font = '700 25px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${p1.name} · ${p1.title}`, 48, 92);
  ctx.textAlign = 'right';
  ctx.fillText(`${p2.name} · ${p2.title}`, VIEW_WIDTH - 48, 92);

  pips(ctx, 56, 116, p1.roundWins, p1.palette.light, false);
  pips(ctx, VIEW_WIDTH - 56, 116, p2.roundWins, p2.palette.light, true);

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

// The combo counter: while one fighter strings hits together, their side of
// the screen counts them, big and slanted, shrinking as the string ages out.
export function drawCombo(ctx, match) {
  const combo = match.combo;
  if (!combo || !combo.side || combo.count < 2) return;
  const attacker = combo.side === 'p1' ? match.p1 : match.p2;
  const left = combo.side === 'p1';
  const pop = 1 + Math.min(0.12, Math.max(0, combo.t - 40) / 300);
  ctx.save();
  ctx.translate(left ? 185 : VIEW_WIDTH - 185, 316);
  ctx.rotate(left ? -0.07 : 0.07);
  ctx.scale(pop, pop);
  ctx.textAlign = 'center';
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(20,8,30,0.85)';
  const label = `${combo.count} HITS!`;
  ctx.strokeText(label, 0, 0);
  ctx.fillStyle = attacker.palette.light;
  ctx.fillText(label, 0, 0);
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillStyle = '#fff7ea';
  ctx.fillText(`${attacker.name} IS ON A TEAR`, 0, 32);
  ctx.restore();
}

// The parry call-out: when a fresh block turns a blow aside, the defender's
// side of the screen flashes it, big and cyan, where the combo counter sits.
export function drawParry(ctx, match) {
  const parry = match.parry;
  if (!parry || parry.t <= 0) return;
  const defender = parry.side === 'p1' ? match.p1 : match.p2;
  const left = parry.side === 'p1';
  const pop = 1 + Math.min(0.12, Math.max(0, parry.t - 30) / 300);
  ctx.save();
  ctx.translate(left ? 185 : VIEW_WIDTH - 185, 316);
  ctx.rotate(left ? -0.07 : 0.07);
  ctx.scale(pop, pop);
  ctx.textAlign = 'center';
  ctx.font = '900 60px system-ui, sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(10,30,36,0.85)';
  ctx.strokeText('PARRY!', 0, 0);
  ctx.fillStyle = '#aefcff';
  ctx.fillText('PARRY!', 0, 0);
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillStyle = '#fff7ea';
  ctx.fillText(`${defender.name} READ IT — NO DAMAGE`, 0, 32);
  ctx.restore();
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
  ctx.roundRect(x, y, 400, 252, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(heading, x + 200, y + 42);
  ctx.fillStyle = '#fff7ea';
  ctx.font = '600 20px system-ui, sans-serif';
  const rows = [
    ['Move', labels.move],
    ['Jump', labels.jump],
    ['Block / crouch', labels.block],
    ['Light attack', labels.light],
    ['Heavy attack', labels.heavy],
    ['Special', labels.special],
    ['Low sweep', labels.low],
    ['Air attack', labels.air],
  ];
  rows.forEach(([label, keys], i) => {
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 34, y + 80 + i * 23);
    ctx.textAlign = 'right';
    ctx.fillText(keys, x + 366, y + 80 + i * 23);
  });
}

export function drawTitleScreen(ctx, time, cpuMode) {
  ctx.fillStyle = 'rgba(16,7,30,0.45)';
  ctx.fillRect(0, 0, VIEW_WIDTH, 800);
  ctx.textAlign = 'center';
  const grad = ctx.createLinearGradient(0, 96, 0, 226);
  grad.addColorStop(0, '#fff3c4');
  grad.addColorStop(0.6, '#ffb35c');
  grad.addColorStop(1, '#e85d3d');
  ctx.fillStyle = grad;
  ctx.font = '900 92px system-ui, sans-serif';
  ctx.fillText('SPIRITFALL', VIEW_WIDTH / 2, 190);
  ctx.fillStyle = '#7fc9ae';
  ctx.fillText('CLASH', VIEW_WIDTH / 2, 282);
  ctx.fillStyle = '#fff7ea';
  ctx.font = '600 23px system-ui, sans-serif';
  ctx.fillText('Four guardian spirits. Two arenas. First to win 2 rounds.', VIEW_WIDTH / 2, 326);
  ctx.font = '700 21px system-ui, sans-serif';
  ctx.fillStyle = '#d8c2ff';
  ctx.fillText('KIRA the Ember Vixen  ·  SABLE the Thorn Duelist  ·  VESPER the Dusk Herald  ·  BORO the Basalt Warden', VIEW_WIDTH / 2, 358);

  controlsCard(ctx, 130, 384, 'PLAYER 1', CONTROL_LABELS.p1, '#ffb35c');
  controlsCard(ctx, 750, 384, 'PLAYER 2', CONTROL_LABELS.p2, '#7fc9ae');

  const pulse = 0.72 + Math.sin(time * 0.005) * 0.28;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff7ea';
  ctx.font = '800 29px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER — CHOOSE YOUR FIGHTERS', VIEW_WIDTH / 2, 692);
  ctx.globalAlpha = 1;
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,247,234,0.78)';
  ctx.fillText(`C — mode: ${cpuMode ? '1 PLAYER vs CPU' : '2 PLAYERS, ONE KEYBOARD'}      ·      M mutes the sound`, VIEW_WIDTH / 2, 726);
  ctx.fillText('Block right as a blow lands to parry it — no damage, attacker staggers', VIEW_WIDTH / 2, 752);
}

// The character-select cards: one per roster fighter, in ROSTER order.
// main.js stands a preview fighter on each card's floor line.
export const SELECT_CARDS = ROSTER.map((kind, i) => ({
  kind, x: 60 + i * 300, y: 190, w: 280, h: 470, floor: 508,
}));

function statBar(ctx, x, y, label, value, color) {
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,247,234,0.85)';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y + 5);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(x + 52, y - 6, 170, 12);
  ctx.fillStyle = color;
  ctx.fillRect(x + 52, y - 6, 170 * (value / 10), 12);
  ctx.fillStyle = '#fff7ea';
  ctx.fillText(String(value), x + 232, y + 5);
}

export function drawSelectScreen(ctx, match, time, drawPreview) {
  const sel = match.select;
  ctx.fillStyle = 'rgba(16,7,30,0.52)';
  ctx.fillRect(0, 0, VIEW_WIDTH, 800);
  ctx.textAlign = 'center';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.lineWidth = 9;
  ctx.strokeStyle = 'rgba(20,8,30,0.85)';
  ctx.strokeText('CHOOSE YOUR FIGHTER', VIEW_WIDTH / 2, 108);
  const grad = ctx.createLinearGradient(0, 60, 0, 112);
  grad.addColorStop(0, '#fff3c4');
  grad.addColorStop(1, '#f2762e');
  ctx.fillStyle = grad;
  ctx.fillText('CHOOSE YOUR FIGHTER', VIEW_WIDTH / 2, 108);
  ctx.font = '600 19px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,247,234,0.85)';
  ctx.fillText(match.cpuMode
    ? 'Player 1 picks a fighter — the CPU answers with one of its own.'
    : 'Both players pick. Mirror matches are allowed — the health bars keep you apart.', VIEW_WIDTH / 2, 142);

  for (const [i, card] of SELECT_CARDS.entries()) {
    const f = match.previews[i];
    const stats = SELECT_STATS[card.kind];
    ctx.fillStyle = 'rgba(14,7,28,0.82)';
    ctx.strokeStyle = 'rgba(255,247,234,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(card.x, card.y, card.w, card.h, 16);
    ctx.fill();
    ctx.stroke();
    // Card floor the preview stands on.
    ctx.fillStyle = 'rgba(255,179,92,0.5)';
    ctx.fillRect(card.x + 26, card.floor + 3, card.w - 52, 3);
    // The fighter herself, drawn by main.js between the card and its labels.
    if (drawPreview) drawPreview(i);

    ctx.fillStyle = f.palette.light;
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(stats.style, card.x + card.w / 2, card.y + 36);
    ctx.fillStyle = '#fff7ea';
    ctx.font = '900 31px system-ui, sans-serif';
    ctx.fillText(f.name, card.x + card.w / 2, card.y + 372);
    ctx.font = '600 17px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,247,234,0.8)';
    ctx.fillText(f.title, card.x + card.w / 2, card.y + 398);
    statBar(ctx, card.x + 34, card.y + 418, 'SPD', stats.speed, f.palette.light);
    statBar(ctx, card.x + 34, card.y + 440, 'RCH', stats.reach, f.palette.light);
    statBar(ctx, card.x + 34, card.y + 462, 'POW', stats.power, f.palette.light);

    // Cursors: player 1's frame hugs the card, player 2's sits one step out.
    const cursors = [
      { at: sel.p1Cursor, locked: sel.p1Locked, color: '#ffb35c', tag: 'P1', out: 7, tagX: card.x + 8 },
      { at: sel.p2Cursor, locked: sel.p2Locked, color: '#7fc9ae', tag: match.cpuMode ? 'CPU' : 'P2', out: 15, tagX: card.x + card.w - 8 },
    ];
    for (const c of cursors) {
      if (c.at !== i) continue;
      ctx.strokeStyle = c.color;
      ctx.lineWidth = c.locked ? 7 : 4;
      ctx.beginPath();
      ctx.roundRect(card.x - c.out, card.y - c.out, card.w + c.out * 2, card.h + c.out * 2, 18);
      ctx.stroke();
      ctx.fillStyle = c.color;
      ctx.font = '900 21px system-ui, sans-serif';
      ctx.textAlign = c.tag === 'P1' ? 'left' : 'right';
      ctx.fillText(c.locked ? `${c.tag} · READY` : c.tag, c.tagX + (c.tag === 'P1' ? 6 : -6), card.y - 16);
    }
    if ((sel.p1Locked && sel.p1Cursor === i) || (sel.p2Locked && sel.p2Cursor === i)) {
      ctx.save();
      ctx.translate(card.x + card.w / 2, card.y + 168);
      ctx.rotate(-0.1);
      ctx.font = '900 37px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 7;
      ctx.strokeStyle = 'rgba(20,8,30,0.8)';
      ctx.strokeText('READY!', 0, 0);
      ctx.fillStyle = '#fff3c4';
      ctx.fillText('READY!', 0, 0);
      ctx.restore();
    }
  }

  const stageName = (STAGES.find((s) => s.id === match.stage) || STAGES[0]).name;
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillStyle = '#8be9e0';
  ctx.textAlign = 'center';
  ctx.fillText(`STAGE: ${stageName.toUpperCase()} — press S to switch arena`, VIEW_WIDTH / 2, 688);
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillStyle = '#fff7ea';
  ctx.textAlign = 'center';
  ctx.fillText(match.cpuMode
    ? 'A / D — choose      F — lock in'
    : 'P1:  A / D — choose,  F — lock in        P2:  ◀ / ▶ — choose,  K — lock in', VIEW_WIDTH / 2, 716);
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,247,234,0.7)';
  ctx.fillText('Every fighter: light · heavy · special · low sweep (crouch + light) · air attack (jump, then strike)', VIEW_WIDTH / 2, 744);
}

let winnerPortrait = null;

export function drawWinnerScreen(ctx, match, time) {
  const winner = match.matchWinner;
  ctx.fillStyle = 'rgba(16,7,30,0.5)';
  ctx.fillRect(0, 0, VIEW_WIDTH, 800);
  // The winner, large, in their victory pose at the centre of the temple.
  if (!winnerPortrait || winnerPortrait.kind !== winner.kind) {
    winnerPortrait = new Fighter(winner.kind, VIEW_WIDTH / 2, 1);
  }
  winnerPortrait.state = 'win';
  winnerPortrait.y = 618;
  ctx.save();
  ctx.translate(VIEW_WIDTH / 2, 618);
  ctx.scale(1.85, 1.85);
  ctx.translate(-VIEW_WIDTH / 2, -618);
  drawFighter(ctx, winnerPortrait, time);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3c4';
  ctx.font = '900 86px system-ui, sans-serif';
  ctx.lineWidth = 12;
  ctx.strokeStyle = 'rgba(20,8,30,0.85)';
  const headline = `${winner.name} WINS`;
  ctx.strokeText(headline, VIEW_WIDTH / 2, 196);
  ctx.fillText(headline, VIEW_WIDTH / 2, 196);
  ctx.font = '600 26px system-ui, sans-serif';
  ctx.fillStyle = '#fff7ea';
  ctx.fillText(`${winner.name} ${winner.title} takes the temple, ${match.p1.roundWins} — ${match.p2.roundWins}.`, VIEW_WIDTH / 2, 244);

  const pulse = 0.72 + Math.sin(time * 0.005) * 0.28;
  ctx.globalAlpha = pulse;
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText('REMATCH? — PRESS ENTER', VIEW_WIDTH / 2, 700);
  ctx.globalAlpha = 1;
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,247,234,0.78)';
  ctx.fillText('C — change fighters      T — back to title', VIEW_WIDTH / 2, 734);
}
