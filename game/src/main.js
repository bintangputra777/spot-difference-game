// Boot and main loop for Blink & Spot: Twin Postcards. Also hosts the
// deterministic screenshot scenes (?shot=cover|play|map|win) the maker used
// to capture the entry screenshots from the game's own code.
import { createGame, startLevel, tickGame } from './game.js';
import { drawGame } from './render.js';
import { createView, bindInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const fallback = document.getElementById('fallback');
if (fallback) fallback.remove();

const game = createGame();
const view = createView();
bindInput(canvas, game, view);

function stageShot(name) {
  if (name === 'map') {
    game.progress.stars = [3, 3, 2, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    game.progress.best = 4850;
    game.screen = 'map';
    return 2.0;
  }
  if (name === 'win') {
    startLevel(game, 6);
    for (const d of game.level.diffs) d.found = true;
    game.found = game.level.diffs.length;
    game.score = 3900;
    game.timeBonus = 950;
    game.score += game.timeBonus;
    game.starsEarned = 3;
    game.timeLeft = 95;
    game.screen = 'win';
    game.messageTimer = 0;
    return 2.0;
  }
  if (name === 'play') {
    startLevel(game, 12);
    game.level.diffs.slice(0, 3).forEach((d) => { d.found = true; });
    game.found = 3;
    game.score = 1650;
    game.combo = 2;
    game.comboTimer = 4;
    game.lives = 2;
    game.hints = 2;
    game.blinks = 2;
    game.timeLeft = 84;
    game.hintDiff = game.level.diffs[5];
    game.hintTimer = 2.0;
    game.message = 'Hint ring shown. -150 points.';
    game.messageTimer = 3;
    view.mouse = { x: 930, y: 430, inside: true, side: 'right' };
    return 2.0;
  }
  // cover: Night Fairground mid-hunt, four found, five still hiding.
  startLevel(game, 9);
  game.level.diffs.slice(0, 4).forEach((d) => { d.found = true; });
  game.found = 4;
  game.score = 2450;
  game.combo = 3;
  game.comboTimer = 5;
  game.timeLeft = 84;
  game.blinkTimer = 1.2;
  game.message = 'Echo Blink! Watch what flickers.';
  game.messageTimer = 3;
  return 2.3;
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
let shotTime = null;
if (shot) shotTime = stageShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (shotTime === null) {
    tickGame(game, dt);
    drawGame(ctx, game, view, now / 1000);
  } else {
    drawGame(ctx, game, view, shotTime);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
