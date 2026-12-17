// Mouse and keyboard controls: click either postcard, steer a crosshair
// with the arrows, and fire hints / Echo Blinks from keys or buttons.
import { LEFT, RIGHT, VIEW_W, VIEW_H, currentButtons } from './render.js';
import { PANEL_W, PANEL_H } from './scenes.js';
import { clickPanel, useHint, useBlink, startLevel } from './game.js';
import { clamp } from './rng.js';
import * as sfx from './audio.js';

export function createView() {
  return {
    mouse: { x: 0, y: 0, inside: false, side: 'left' },
    crosshair: { active: false, side: 'left', x: PANEL_W / 2, y: PANEL_H / 2 },
    lensOn: true,
  };
}

function toCanvas(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function panelAt(x, y) {
  for (const [side, origin] of [['left', LEFT], ['right', RIGHT]]) {
    if (x >= origin.x && x <= origin.x + PANEL_W && y >= origin.y + 22 && y <= origin.y + PANEL_H) {
      return { side, x: x - origin.x, y: y - origin.y };
    }
  }
  return null;
}

export function pressButton(game, view, id) {
  sfx.playClick();
  if (id.startsWith('level:')) {
    startLevel(game, Number(id.slice(6)));
  } else if (id === 'hint') useHint(game);
  else if (id === 'blink') useBlink(game);
  else if (id === 'restart' || id === 'replay') {
    if (game.level) startLevel(game, game.level.index);
  } else if (id === 'next') {
    if (game.level) startLevel(game, Math.min(game.level.index + 1, 17));
  } else if (id === 'map') {
    game.screen = 'map';
    game.paused = false;
  } else if (id === 'pause') {
    game.paused = !game.paused;
  } else if (id === 'sound') {
    sfx.setMuted(!sfx.isMuted());
  }
  void view;
}

export function bindInput(canvas, game, view) {
  canvas.addEventListener('pointermove', (event) => {
    const p = toCanvas(canvas, event);
    view.mouse.x = p.x;
    view.mouse.y = p.y;
    const panel = panelAt(p.x, p.y);
    view.mouse.inside = Boolean(panel);
    if (panel) view.mouse.side = panel.side;
  });
  canvas.addEventListener('pointerleave', () => {
    view.mouse.inside = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toCanvas(canvas, event);
    const button = currentButtons().find(
      (b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h,
    );
    if (button) {
      pressButton(game, view, button.id);
      return;
    }
    const panel = panelAt(p.x, p.y);
    if (panel) {
      view.crosshair.active = false;
      clickPanel(game, panel.side, panel.x, panel.y);
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const step = event.shiftKey ? 34 : 16;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    if (key === 'escape') {
      game.screen = 'map';
      game.paused = false;
    } else if (key === 'h') useHint(game);
    else if (key === 'b' || key === ' ') useBlink(game);
    else if (key === 'm') view.lensOn = !view.lensOn;
    else if (key === 'p') game.paused = !game.paused;
    else if (key === 'r') {
      if (game.level && game.screen !== 'map') startLevel(game, game.level.index);
    } else if (key === 'tab') {
      event.preventDefault();
      view.crosshair.active = true;
      view.crosshair.side = view.crosshair.side === 'left' ? 'right' : 'left';
    } else if (key.startsWith('arrow')) {
      view.crosshair.active = true;
      if (key === 'arrowleft') view.crosshair.x -= step;
      if (key === 'arrowright') view.crosshair.x += step;
      if (key === 'arrowup') view.crosshair.y -= step;
      if (key === 'arrowdown') view.crosshair.y += step;
      view.crosshair.x = clamp(view.crosshair.x, 10, PANEL_W - 10);
      view.crosshair.y = clamp(view.crosshair.y, 30, PANEL_H - 10);
    } else if (key === 'enter') {
      if (game.screen === 'play') {
        clickPanel(game, view.crosshair.side, view.crosshair.x, view.crosshair.y);
      } else if (game.screen === 'win' && game.level && game.level.index < 17) {
        startLevel(game, game.level.index + 1);
      }
    }
  });
}
