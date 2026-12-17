// Game state and rules: timer, lives, combo scoring, hints, the signature
// Echo Blink overlay, stars and level unlocks across the 18 postcards.
import { SCENES, buildLevel } from './scenes.js';
import * as sfx from './audio.js';

export const SAVE_KEY = 'blink-and-spot-progress-v1';

export function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.stars)) return { stars: parsed.stars.slice(0, SCENES.length), best: parsed.best || 0 };
    }
  } catch (err) { /* private mode: play without saving */ }
  return { stars: new Array(SCENES.length).fill(0), best: 0 };
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch (err) { /* storage unavailable: progress lives for the session */ }
}

export function createGame() {
  return {
    screen: 'map',
    progress: loadProgress(),
    level: null,
    found: 0,
    lives: 3,
    hints: 3,
    blinks: 3,
    score: 0,
    combo: 0,
    comboTimer: 0,
    timeLeft: 0,
    elapsed: 0,
    message: '',
    messageTimer: 0,
    hintDiff: null,
    hintTimer: 0,
    blinkTimer: 0,
    wrongMark: null,
    lastFind: null,
    starsEarned: 0,
    timeBonus: 0,
    paused: false,
    tickedSecond: -1,
  };
}

export function isUnlocked(game, index) {
  return index === 0 || game.progress.stars[index - 1] > 0 || game.progress.stars[index] > 0;
}

export function startLevel(game, index) {
  game.level = buildLevel(index);
  game.screen = 'play';
  game.found = 0;
  game.lives = 3;
  game.hints = 3;
  game.blinks = 3;
  game.score = 0;
  game.combo = 0;
  game.comboTimer = 0;
  game.timeLeft = game.level.scene.time;
  game.elapsed = 0;
  game.hintDiff = null;
  game.hintTimer = 0;
  game.blinkTimer = 0;
  game.wrongMark = null;
  game.lastFind = null;
  game.paused = false;
  game.tickedSecond = -1;
  setMessage(game, `Find ${game.level.diffs.length} differences in ${game.level.scene.name}!`);
}

export function setMessage(game, text) {
  game.message = text;
  game.messageTimer = 3.2;
}

export function remaining(game) {
  return game.level ? game.level.diffs.length - game.found : 0;
}

export function clickPanel(game, side, x, y) {
  if (game.screen !== 'play' || game.paused || !game.level) return 'ignored';
  const hit = game.level.diffs.find(
    (d) => !d.found && Math.hypot(d.x - x, d.y - y) <= d.r,
  );
  if (hit) {
    hit.found = true;
    game.found += 1;
    game.combo = game.comboTimer > 0 ? game.combo + 1 : 1;
    game.comboTimer = 6;
    const gained = 100 * game.combo;
    game.score += gained;
    game.lastFind = { x: hit.x, y: hit.y, gained, timer: 1.1 };
    if (game.hintDiff === hit) game.hintTimer = 0;
    sfx.playFind(game.combo);
    if (remaining(game) === 0) {
      winLevel(game);
    } else {
      setMessage(game, game.combo > 1 ? `Combo x${game.combo}! +${gained}` : `Found it! ${remaining(game)} to go.`);
    }
    return 'found';
  }
  const already = game.level.diffs.some(
    (d) => d.found && Math.hypot(d.x - x, d.y - y) <= d.r,
  );
  if (already) {
    setMessage(game, 'Already found that one.');
    return 'already';
  }
  game.lives -= 1;
  game.combo = 0;
  game.comboTimer = 0;
  game.timeLeft = Math.max(0, game.timeLeft - 5);
  game.wrongMark = { side, x, y, timer: 0.8 };
  sfx.playWrong();
  if (game.lives <= 0) {
    loseLevel(game, 'Out of hearts!');
  } else {
    setMessage(game, `Not a difference. -5s, ${game.lives} ${game.lives === 1 ? 'heart' : 'hearts'} left.`);
  }
  return 'wrong';
}

export function useHint(game) {
  if (game.screen !== 'play' || game.paused || !game.level) return false;
  if (game.hints <= 0) {
    setMessage(game, 'No hints left — try an Echo Blink (B).');
    return false;
  }
  const open = game.level.diffs.filter((d) => !d.found);
  if (!open.length) return false;
  game.hints -= 1;
  game.score = Math.max(0, game.score - 150);
  game.hintDiff = open[Math.floor(Math.random() * open.length)];
  game.hintTimer = 2.4;
  sfx.playHint();
  setMessage(game, 'Hint ring shown. -150 points.');
  return true;
}

export function useBlink(game) {
  if (game.screen !== 'play' || game.paused || !game.level) return false;
  if (game.blinkTimer > 0) return false;
  if (game.blinks <= 0) {
    setMessage(game, 'No Echo Blinks left this postcard.');
    return false;
  }
  game.blinks -= 1;
  game.blinkTimer = 1.6;
  sfx.playBlink();
  setMessage(game, 'Echo Blink! Watch what flickers.');
  return true;
}

function winLevel(game) {
  game.timeBonus = Math.round(game.timeLeft) * 10;
  game.score += game.timeBonus;
  const clean = game.lives === 3 && game.hints === 3;
  game.starsEarned = clean ? 3 : game.lives >= 2 ? 2 : 1;
  const index = game.level.index;
  if (game.starsEarned > game.progress.stars[index]) game.progress.stars[index] = game.starsEarned;
  if (game.score > game.progress.best) game.progress.best = game.score;
  saveProgress(game.progress);
  game.screen = 'win';
  sfx.playWin();
}

function loseLevel(game, reason) {
  game.screen = 'lose';
  setMessage(game, reason);
  sfx.playLose();
}

export function tickGame(game, dt) {
  if (game.messageTimer > 0) game.messageTimer -= dt;
  if (game.hintTimer > 0) game.hintTimer -= dt;
  if (game.blinkTimer > 0) game.blinkTimer -= dt;
  if (game.wrongMark && (game.wrongMark.timer -= dt) <= 0) game.wrongMark = null;
  if (game.lastFind && (game.lastFind.timer -= dt) <= 0) game.lastFind = null;
  if (game.screen !== 'play' || game.paused) return;
  game.elapsed += dt;
  game.timeLeft -= dt;
  if (game.comboTimer > 0) {
    game.comboTimer -= dt;
    if (game.comboTimer <= 0) game.combo = 0;
  }
  const whole = Math.ceil(game.timeLeft);
  if (whole <= 10 && whole > 0 && whole !== game.tickedSecond) {
    game.tickedSecond = whole;
    sfx.playTick();
  }
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    loseLevel(game, 'Time up!');
  }
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
