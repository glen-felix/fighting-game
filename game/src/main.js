// Spiritfall Clash — match flow and the frame loop.
// States: title → intro (ROUND n … FIGHT!) → fight → ko → roundEnd → intro … → matchEnd.
// Hitstop freezes the world but never the rendering; the round clock only runs in fight.

import { VIEW_WIDTH, VIEW_HEIGHT, ROUND_SECONDS, ROUNDS_TO_WIN, FRAMES_PER_SECOND } from './config.js';
import { Fighter } from './fighter.js';
import { readIntents, endInputFrame, menuKeyPressed, installKeyboard, virtualPad } from './input.js';
import { separateFighters, spawnProjectiles, resolveCombat } from './physics.js';
import { Effects } from './effects.js';
import { drawStage, drawShadow, drawFighter, drawProjectile } from './render.js';
import { drawHud, drawBanner, drawTitleScreen, drawWinnerScreen } from './ui.js';
import * as audio from './audio.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const p1 = new Fighter('kira', 380, 1);
const p2 = new Fighter('boro', 900, -1);
const fx = new Effects();

const match = {
  state: 'title',
  stateT: 0,
  round: 1,
  p1, p2,
  secondsLeft: ROUND_SECONDS,
  roundWinner: null,
  matchWinner: null,
  projectiles: [],
  koByTimeout: false,
};

function resetPositions() {
  p1.reset();
  p2.reset();
  match.projectiles = [];
  match.secondsLeft = ROUND_SECONDS;
  match.koByTimeout = false;
}

function startMatch() {
  audio.initAudio();
  p1.roundWins = 0;
  p2.roundWins = 0;
  match.round = 1;
  match.matchWinner = null;
  resetPositions();
  setState('intro');
}

function setState(state) {
  match.state = state;
  match.stateT = 0;
}

function endRound(winner, byTimeout) {
  match.roundWinner = winner;
  match.koByTimeout = byTimeout;
  winner.roundWins++;
  const loser = winner === p1 ? p2 : p1;
  if (!byTimeout) {
    loser.state = 'down';
  }
  winner.state = 'win';
  if (winner.roundWins >= ROUNDS_TO_WIN) match.matchWinner = winner;
  setState('ko');
  audio.soundKo();
}

function stepFight() {
  const intents = readIntents();
  p1.update(intents.p1, p2);
  p2.update(intents.p2, p1);
  separateFighters(p1, p2);
  const wavesBefore = match.projectiles.length;
  spawnProjectiles([p1, p2], match.projectiles);
  if (match.projectiles.length > wavesBefore) audio.soundWave();
  const { impacts, projectiles } = resolveCombat(p1, p2, match.projectiles);
  match.projectiles = projectiles;

  for (const impact of impacts) {
    const blocked = impact.kind === 'block';
    fx.burst(impact.point, blocked, impact.move.damage >= 11);
    fx.flash(impact.point, blocked);
    fx.applyImpact(impact.move, blocked);
    if (blocked) audio.soundBlock();
    else audio.soundHit(impact.move.damage >= 11);
  }

  match.secondsLeft -= 1 / FRAMES_PER_SECOND;
  if (p1.health <= 0 || p2.health <= 0) {
    endRound(p1.health > 0 ? p1 : p2, false);
  } else if (match.secondsLeft <= 0) {
    endRound(p1.health >= p2.health ? p1 : p2, true);
  }
}

function step() {
  match.stateT++;
  fx.update();

  switch (match.state) {
    case 'title':
      if (menuKeyPressed('Enter')) startMatch();
      break;
    case 'intro':
      if (match.stateT === 100) audio.soundBell();
      if (match.stateT >= 105) setState('fight');
      break;
    case 'fight':
      if (!fx.consumeHitstop()) stepFight();
      break;
    case 'ko':
      // Let the loser settle and the winner celebrate before moving on.
      p1.update({ block: false }, p2);
      p2.update({ block: false }, p1);
      if (match.stateT >= 150) {
        if (match.matchWinner) setState('matchEnd');
        else {
          match.round++;
          resetPositions();
          setState('intro');
        }
      }
      break;
    case 'matchEnd':
      p1.update({ block: false }, p2);
      p2.update({ block: false }, p1);
      if (menuKeyPressed('Enter')) startMatch();
      else if (menuKeyPressed('KeyT')) setState('title');
      break;
  }
  endInputFrame();
}

function render(time) {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const shake = fx.shakeOffset();
  ctx.save();
  ctx.translate(shake.x, shake.y);
  // A gentle camera zoom toward the temple floor so the fighters fill the frame.
  ctx.translate(VIEW_WIDTH / 2, VIEW_HEIGHT);
  ctx.scale(1.15, 1.15);
  ctx.translate(-VIEW_WIDTH / 2, -VIEW_HEIGHT);
  drawStage(ctx, time);
  for (const p of match.projectiles) drawProjectile(ctx, p);
  drawShadow(ctx, p1);
  drawShadow(ctx, p2);
  // The fighter further back (leftmost when overlapping) draws first.
  const order = p1.x <= p2.x ? [p1, p2] : [p2, p1];
  for (const f of order) drawFighter(ctx, f, time);
  fx.draw(ctx);
  ctx.restore();

  if (match.state !== 'title') drawHud(ctx, match);

  if (match.state === 'intro') {
    if (match.stateT < 62) drawBanner(ctx, `ROUND ${match.round}`, 'First to win 2 rounds');
    else drawBanner(ctx, 'FIGHT!', '');
  } else if (match.state === 'ko') {
    if (match.koByTimeout) drawBanner(ctx, 'TIME UP', `${match.roundWinner.name} takes the round`);
    else drawBanner(ctx, 'K.O.!', `${match.roundWinner.name} takes the round`);
  } else if (match.state === 'title') {
    drawTitleScreen(ctx, time);
  } else if (match.state === 'matchEnd') {
    drawWinnerScreen(ctx, match);
  }
}

// --- Boot: normal play runs on requestAnimationFrame; ?debug=1 hands the
// frame step to the caller so tests and screenshots can stage exact moments.
const params = new URLSearchParams(window.location.search);
const debugMode = params.has('debug');

installKeyboard();
window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyM') audio.toggleMute();
});

if (debugMode) {
  window.__spiritfall = {
    match, p1, p2, fx, virtualPad,
    step(frames = 1) {
      for (let i = 0; i < frames; i++) step();
      render(performance.now());
    },
    start: startMatch,
    render: () => render(performance.now()),
  };
  render(0);
} else {
  const loop = (time) => {
    step();
    render(time);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
