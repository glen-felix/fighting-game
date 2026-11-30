// Spiritfall Clash — match flow and the frame loop.
// States: title → select (both players pick a fighter) → intro (ROUND n … FIGHT!)
// → fight → ko → intro … → matchEnd. The title's C key toggles a CPU opponent
// for player 2. Hitstop freezes the world but never the rendering; the round
// clock only runs in fight.

import { VIEW_WIDTH, VIEW_HEIGHT, ROUND_SECONDS, ROUNDS_TO_WIN, FRAMES_PER_SECOND, STAGES } from './config.js';
import { Fighter } from './fighter.js';
import { ROSTER } from './moves.js';
import { readIntents, endInputFrame, menuKeyPressed, padTapped, installKeyboard, virtualPad } from './input.js';
import { separateFighters, spawnProjectiles, resolveCombat } from './physics.js';
import { Effects } from './effects.js';
import { CpuBrain } from './cpu.js';
import { drawStage, drawShadow, drawFighter, drawProjectile } from './render.js';
import { drawHud, drawCombo, drawParry, drawBanner, drawTitleScreen, drawSelectScreen, drawWinnerScreen, SELECT_CARDS } from './ui.js';
import * as audio from './audio.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

// The fighters are rebuilt at every character select; the boot pair lets the
// title screen idle with Kira and Boro on the temple stones.
let p1 = new Fighter('kira', 380, 1);
let p2 = new Fighter('boro', 900, -1);
const fx = new Effects();
const brain = new CpuBrain();

// One idle preview per roster fighter, standing on the select cards' floors.
// The left half of the row faces right, the right half faces left, toward centre.
const previews = SELECT_CARDS.map((card, i) => {
  const f = new Fighter(card.kind, card.x + card.w / 2, i * 2 >= ROSTER.length ? -1 : 1);
  f.y = card.floor;
  return f;
});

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
  cpuMode: false,
  select: null,
  previews,
  combo: { side: null, count: 0, t: 0 },
  stage: 'temple',
  frame: 0,
  parry: null,
  lastParry: null,
};

function buildFighters(kind1, kind2) {
  p1 = new Fighter(kind1, 380, 1);
  p2 = new Fighter(kind2, 900, -1);
  match.p1 = p1;
  match.p2 = p2;
}

function resetPositions() {
  p1.reset();
  p2.reset();
  match.projectiles = [];
  match.secondsLeft = ROUND_SECONDS;
  match.koByTimeout = false;
  match.combo = { side: null, count: 0, t: 0 };
  match.frame = 0;
  match.parry = null;
  match.lastParry = null;
  brain.reset();
}

function setState(state) {
  match.state = state;
  match.stateT = 0;
}

function enterSelect() {
  match.select = {
    p1Cursor: Math.max(0, ROSTER.indexOf(p1.kind)),
    p2Cursor: Math.max(0, ROSTER.indexOf(p2.kind)),
    p1Locked: false,
    p2Locked: false,
    cpuWaitT: 0,
    bothT: 0,
  };
  setState('select');
}

// Starting a match always goes through the select screen; the title's Enter
// key and the debug hook both land here.
function startMatch() {
  audio.initAudio();
  enterSelect();
}

function launchMatch() {
  const sel = match.select;
  buildFighters(ROSTER[sel.p1Cursor], ROSTER[sel.p2Cursor]);
  p1.roundWins = 0;
  p2.roundWins = 0;
  match.round = 1;
  match.matchWinner = null;
  resetPositions();
  setState('intro');
}

function rematch() {
  p1.roundWins = 0;
  p2.roundWins = 0;
  match.round = 1;
  match.matchWinner = null;
  resetPositions();
  setState('intro');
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

function stepSelect() {
  const sel = match.select;
  if (menuKeyPressed('KeyT')) {
    setState('title');
    return;
  }
  // Either player may flip the arena before the match; the choice is kept
  // for the whole match, rematches included.
  if (menuKeyPressed('KeyS')) {
    const idx = STAGES.findIndex((s) => s.id === match.stage);
    match.stage = STAGES[(idx + 1) % STAGES.length].id;
  }
  if (sel.bothT > 0) {
    sel.bothT++;
    if (sel.bothT > 40) launchMatch();
    return;
  }
  if (!sel.p1Locked) {
    if (padTapped('p1', 'left')) sel.p1Cursor = (sel.p1Cursor + ROSTER.length - 1) % ROSTER.length;
    if (padTapped('p1', 'right')) sel.p1Cursor = (sel.p1Cursor + 1) % ROSTER.length;
    if (padTapped('p1', 'light')) sel.p1Locked = true;
  }
  if (match.cpuMode) {
    // The CPU answers a locked player 1 with a different fighter of its own.
    if (sel.p1Locked && !sel.p2Locked) {
      sel.cpuWaitT++;
      if (sel.cpuWaitT > 20) {
        const others = ROSTER.map((kind, i) => i).filter((i) => i !== sel.p1Cursor);
        sel.p2Cursor = others[Math.floor(Math.random() * others.length)];
        sel.p2Locked = true;
      }
    }
  } else if (!sel.p2Locked) {
    if (padTapped('p2', 'left')) sel.p2Cursor = (sel.p2Cursor + ROSTER.length - 1) % ROSTER.length;
    if (padTapped('p2', 'right')) sel.p2Cursor = (sel.p2Cursor + 1) % ROSTER.length;
    if (padTapped('p2', 'light')) sel.p2Locked = true;
  }
  if (sel.p1Locked && sel.p2Locked) sel.bothT = 1;
}

function stepFight() {
  match.frame++;
  const intents = readIntents();
  if (match.cpuMode) intents.p2 = brain.think(p2, p1);
  p1.update(intents.p1, p2);
  p2.update(intents.p2, p1);
  separateFighters(p1, p2);
  const wavesBefore = match.projectiles.length;
  spawnProjectiles([p1, p2], match.projectiles);
  if (match.projectiles.length > wavesBefore) audio.soundWave();
  const { impacts, projectiles } = resolveCombat(p1, p2, match.projectiles);
  match.projectiles = projectiles;

  for (const impact of impacts) {
    if (impact.kind === 'parry') {
      // A parry answers itself: a cyan burst and a beat of hitstop, the
      // attacker's combo string broken, and the PARRY! call-out raised.
      const atkSide = impact.attacker === p1 ? 'p1' : 'p2';
      const defSide = atkSide === 'p1' ? 'p2' : 'p1';
      fx.parryBurst(impact.point);
      fx.applyImpact(impact.move, true);
      audio.soundParry();
      if (match.combo.side === atkSide) match.combo = { side: null, count: 0, t: 0 };
      match.parry = { side: defSide, t: 45 };
      match.lastParry = { frame: match.frame, side: defSide };
      continue;
    }
    const blocked = impact.kind === 'block';
    fx.burst(impact.point, blocked, impact.move.damage >= 11);
    fx.flash(impact.point, blocked);
    fx.applyImpact(impact.move, blocked);
    if (blocked) audio.soundBlock();
    else audio.soundHit(impact.move.damage >= 11);
    if (!blocked) {
      // Combo bookkeeping: clean hits extend the attacker's string; being
      // hit clean ends yours. Blocked hits neither build nor break a string.
      const atkSide = impact.attacker === p1 ? 'p1' : 'p2';
      const defSide = atkSide === 'p1' ? 'p2' : 'p1';
      if (match.combo.side === defSide) match.combo = { side: null, count: 0, t: 0 };
      if (match.combo.side === atkSide) match.combo.count++;
      else match.combo = { side: atkSide, count: 1, t: 0 };
      match.combo.t = 55;
    }
  }
  if (match.combo.t > 0) {
    match.combo.t--;
    if (match.combo.t === 0) match.combo = { side: null, count: 0, t: 0 };
  }
  if (match.parry && match.parry.t > 0) match.parry.t--;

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
      if (menuKeyPressed('KeyC')) match.cpuMode = !match.cpuMode;
      if (menuKeyPressed('Enter')) startMatch();
      break;
    case 'select':
      stepSelect();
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
      if (menuKeyPressed('Enter')) rematch();
      else if (menuKeyPressed('KeyC')) enterSelect();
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
  drawStage(ctx, time, match.stage);
  if (match.state !== 'select') {
    for (const p of match.projectiles) drawProjectile(ctx, p);
    drawShadow(ctx, p1);
    drawShadow(ctx, p2);
    // The fighter further back (leftmost when overlapping) draws first.
    const order = p1.x <= p2.x ? [p1, p2] : [p2, p1];
    for (const f of order) drawFighter(ctx, f, time);
    fx.draw(ctx);
  }
  ctx.restore();

  if (match.state === 'title') {
    drawTitleScreen(ctx, time, match.cpuMode);
    return;
  }
  if (match.state === 'select') {
    drawSelectScreen(ctx, match, time, (i) => drawFighter(ctx, previews[i], time));
    return;
  }
  drawHud(ctx, match);

  if (match.state === 'intro') {
    if (match.stateT < 62) drawBanner(ctx, `ROUND ${match.round}`, `${p1.name} vs ${p2.name} — first to win ${ROUNDS_TO_WIN} rounds`);
    else drawBanner(ctx, 'FIGHT!', '');
  } else if (match.state === 'fight') {
    drawCombo(ctx, match);
    drawParry(ctx, match);
  } else if (match.state === 'ko') {
    if (match.koByTimeout) drawBanner(ctx, 'TIME UP', `${match.roundWinner.name} takes the round`);
    else drawBanner(ctx, 'K.O.!', `${match.roundWinner.name} takes the round`);
  } else if (match.state === 'matchEnd') {
    drawWinnerScreen(ctx, match, time);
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
    match, fx, virtualPad,
    get p1() { return p1; },
    get p2() { return p2; },
    get stage() { return match.stage; },
    get rosterSize() { return ROSTER.length; },
    get lastParry() { return match.lastParry; },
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
