// All screen drawing: HUD with big counters, the twin panels with found
// markers, the Echo Blink overlay, magnifier lens, level map and results.
import { PANEL_W, PANEL_H, SCENES, buildLevel } from './scenes.js';
import { paintPanel } from './art.js';
import { formatTime, remaining, isUnlocked } from './game.js';
import { isMuted } from './audio.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const LEFT = { x: 24, y: 104 };
export const RIGHT = { x: 656, y: 104 };

let buttons = [];
export function currentButtons() {
  return buttons;
}

const panelCanvas = document.createElement('canvas');
panelCanvas.width = PANEL_W;
panelCanvas.height = PANEL_H;
const panelCtx = panelCanvas.getContext('2d');

const previewCache = new Map();
function levelPreview(index) {
  if (!previewCache.has(index)) {
    const c = document.createElement('canvas');
    c.width = PANEL_W;
    c.height = PANEL_H;
    paintPanel(c.getContext('2d'), buildLevel(index), 'left', 1.25);
    previewCache.set(index, c);
  }
  return previewCache.get(index);
}

function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function heart(ctx, x, y, s, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-16, -4, -9, -16, 0, -7);
  ctx.bezierCurveTo(9, -16, 16, -4, 0, 10);
  ctx.fillStyle = filled ? '#ff4757' : 'rgba(255,255,255,0.22)';
  ctx.fill();
  ctx.restore();
}

function star(ctx, x, y, r, filled) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? '#ffd93d' : 'rgba(255,255,255,0.25)';
  ctx.fill();
}

function drawButton(ctx, id, x, y, w, h, label, accent) {
  rr(ctx, x, y, w, h, 12, accent);
  rr(ctx, x, y, w, h - 5, 12, 'rgba(255,255,255,0.16)');
  text(ctx, label, x + w / 2, y + h / 2 + 1, 19, '#ffffff');
  buttons.push({ id, x, y, w, h });
}

function drawBackground(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#1b2450');
  g.addColorStop(1, '#12172f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (let i = 0; i < 40; i++) {
    const x = (i * 173 + 41) % VIEW_W;
    const y = (i * 97 + 23) % VIEW_H;
    ctx.beginPath();
    ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${0.05 + 0.04 * Math.sin(t * 2 + i)})`;
    ctx.fill();
  }
}

function drawHud(ctx, game) {
  const scene = game.level.scene;
  text(ctx, 'BLINK & SPOT', 28, 30, 27, '#ffd93d', 'left');
  text(ctx, `Postcard ${game.level.index + 1}/18 · ${scene.name} — ${scene.place}`, 28, 62, 19, '#cfd8ff', 'left', 'normal');

  rr(ctx, 452, 12, 376, 80, 16, 'rgba(255,255,255,0.09)');
  text(ctx, `FOUND ${game.found} / ${game.level.diffs.length}`, 640, 38, 40, '#ffffff');
  text(ctx, `${remaining(game)} still hiding`, 640, 72, 19, '#8ef0b3');

  const urgent = game.timeLeft <= 15 && game.screen === 'play';
  text(ctx, formatTime(game.timeLeft), 1010, 36, 42, urgent ? '#ff6b6b' : '#ffffff');
  text(ctx, 'TIME', 1010, 70, 15, '#93a5d8');
  text(ctx, String(game.score).padStart(5, '0'), 1176, 36, 36, '#ffd93d');
  text(ctx, game.combo > 1 ? `SCORE · COMBO x${game.combo}` : 'SCORE', 1176, 70, 15, '#93a5d8');
  for (let i = 0; i < 3; i++) heart(ctx, 862 + i * 32, 42, 1.2, i < game.lives);
}

function drawPanelFrame(ctx, origin, label, accent) {
  rr(ctx, origin.x - 6, origin.y - 6, PANEL_W + 12, PANEL_H + 12, 18, accent);
  rr(ctx, origin.x - 6, origin.y - 6, PANEL_W + 12, 34, 16, 'rgba(0,0,0,0.18)');
  text(ctx, label, origin.x + PANEL_W / 2, origin.y + 11, 17, '#ffffff');
}

function drawMarkers(ctx, game, origin, t) {
  for (const d of game.level.diffs) {
    if (!d.found) continue;
    const pulse = 1 + Math.sin(t * 5 + d.id) * 0.05;
    ctx.beginPath();
    ctx.arc(origin.x + d.x, origin.y + d.y, 34 * pulse, 0, Math.PI * 2);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#2ee66b';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(origin.x + d.x, origin.y + d.y, 40 * pulse, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(origin.x + d.x + 27, origin.y + d.y - 27, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#2ee66b';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(origin.x + d.x + 20, origin.y + d.y - 27);
    ctx.lineTo(origin.x + d.x + 25, origin.y + d.y - 21);
    ctx.lineTo(origin.x + d.x + 34, origin.y + d.y - 33);
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  }
  if (game.hintTimer > 0 && game.hintDiff && !game.hintDiff.found) {
    const d = game.hintDiff;
    const r = 30 + Math.sin(t * 8) * 12;
    ctx.beginPath();
    ctx.arc(origin.x + d.x, origin.y + d.y, r, 0, Math.PI * 2);
    ctx.lineWidth = 5;
    ctx.setLineDash([10, 8]);
    ctx.strokeStyle = '#ffd93d';
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawPlay(ctx, game, view, t) {
  drawHud(ctx, game);

  paintPanel(panelCtx, game.level, 'left', t);
  drawPanelFrame(ctx, LEFT, 'ORIGINAL POSTCARD', '#ffb703');
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(LEFT.x, LEFT.y + 22, PANEL_W, PANEL_H - 22, 12);
  ctx.clip();
  ctx.drawImage(panelCanvas, LEFT.x, LEFT.y);
  if (game.blinkTimer > 0) {
    paintPanel(panelCtx, game.level, 'right', t);
    const flicker = Math.sin(t * 26) > 0 ? 0.62 : 0.18;
    ctx.globalAlpha = flicker;
    ctx.drawImage(panelCanvas, LEFT.x, LEFT.y);
    ctx.globalAlpha = 1;
    rr(ctx, LEFT.x + 150, LEFT.y + 34, 300, 42, 21, 'rgba(20,26,51,0.82)');
    text(ctx, 'ECHO BLINK!', LEFT.x + 300, LEFT.y + 56, 26, '#ffd93d');
  }
  ctx.restore();

  paintPanel(panelCtx, game.level, 'right', t);
  drawPanelFrame(ctx, RIGHT, 'TWIN POSTCARD — SPOT THE CHANGES', '#06d6a0');
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(RIGHT.x, RIGHT.y + 22, PANEL_W, PANEL_H - 22, 12);
  ctx.clip();
  ctx.drawImage(panelCanvas, RIGHT.x, RIGHT.y);
  ctx.restore();

  drawMarkers(ctx, game, LEFT, t);
  drawMarkers(ctx, game, RIGHT, t);

  if (game.wrongMark) {
    const origin = game.wrongMark.side === 'left' ? LEFT : RIGHT;
    const x = origin.x + game.wrongMark.x;
    const y = origin.y + game.wrongMark.y;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ff4757';
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 16);
    ctx.lineTo(x + 16, y + 16);
    ctx.moveTo(x + 16, y - 16);
    ctx.lineTo(x - 16, y + 16);
    ctx.stroke();
  }
  if (game.lastFind) {
    text(ctx, `+${game.lastFind.gained}`, LEFT.x + game.lastFind.x, LEFT.y + game.lastFind.y - 52 - (1.1 - game.lastFind.timer) * 26, 30, '#8ef0b3');
    text(ctx, `+${game.lastFind.gained}`, RIGHT.x + game.lastFind.x, RIGHT.y + game.lastFind.y - 52 - (1.1 - game.lastFind.timer) * 26, 30, '#8ef0b3');
  }

  if (view.lensOn && view.mouse.inside && game.screen === 'play') {
    const origin = view.mouse.side === 'left' ? LEFT : RIGHT;
    const lx = view.mouse.x;
    const ly = view.mouse.y;
    paintPanel(panelCtx, game.level, view.mouse.side, t);
    ctx.save();
    ctx.beginPath();
    ctx.arc(lx, ly, 86, 0, Math.PI * 2);
    ctx.clip();
    const zoom = 1.9;
    ctx.drawImage(
      panelCanvas,
      (lx - origin.x) - 86 / zoom, (ly - origin.y) - 86 / zoom, 172 / zoom, 172 / zoom,
      lx - 86, ly - 86, 172, 172,
    );
    ctx.restore();
    ctx.beginPath();
    ctx.arc(lx, ly, 86, 0, Math.PI * 2);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#ffd93d';
    ctx.stroke();
    line2(ctx, lx + 62, ly + 62, lx + 104, ly + 104, 13, '#8a6a2f');
  }

  if (view.crosshair.active && game.screen === 'play') {
    const origin = view.crosshair.side === 'left' ? LEFT : RIGHT;
    const x = origin.x + view.crosshair.x;
    const y = origin.y + view.crosshair.y;
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    line2(ctx, x - 36, y, x - 12, y, 4, '#ffffff');
    line2(ctx, x + 12, y, x + 36, y, 4, '#ffffff');
    line2(ctx, x, y - 36, x, y - 12, 4, '#ffffff');
    line2(ctx, x, y + 12, x, y + 36, 4, '#ffffff');
  }

  // Bottom bar: progress pips, message, action buttons.
  const total = game.level.diffs.length;
  for (let i = 0; i < total; i++) {
    ctx.beginPath();
    ctx.arc(44 + i * 30, 706, 11, 0, Math.PI * 2);
    ctx.fillStyle = i < game.found ? '#2ee66b' : 'rgba(255,255,255,0.22)';
    ctx.fill();
    if (i < game.found) text(ctx, '✓', 44 + i * 30, 707, 14, '#0d3319');
  }
  if (game.messageTimer > 0) text(ctx, game.message, 640, 706, 22, '#ffffff');
  else text(ctx, 'Click a difference on either postcard · B = Echo Blink · H = hint · M = lens', 640, 706, 18, '#93a5d8', 'center', 'normal');

  drawButton(ctx, 'hint', 24, 732, 196, 52, `HINT (${game.hints})  H`, '#7b4b94');
  drawButton(ctx, 'blink', 236, 732, 252, 52, `ECHO BLINK (${game.blinks})  B`, '#e84393');
  drawButton(ctx, 'restart', 504, 732, 196, 52, 'RESTART  R', '#2e86ab');
  drawButton(ctx, 'map', 716, 732, 196, 52, 'POSTCARDS  Esc', '#3e7d4e');
  drawButton(ctx, 'pause', 928, 732, 152, 52, game.paused ? 'RESUME  P' : 'PAUSE  P', '#5b6b7d');
  drawButton(ctx, 'sound', 1096, 732, 160, 52, isMuted() ? 'SOUND OFF' : 'SOUND ON', '#5b6b7d');

  if (game.paused && game.screen === 'play') {
    ctx.fillStyle = 'rgba(10,14,34,0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    text(ctx, 'PAUSED', 640, 360, 64, '#ffffff');
    text(ctx, 'Press P or tap Resume to keep hunting.', 640, 420, 24, '#cfd8ff', 'center', 'normal');
  }
}

function line2(ctx, x1, y1, x2, y2, width, stroke) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function drawMap(ctx, game, t) {
  text(ctx, 'BLINK & SPOT', 640, 52, 58, '#ffd93d');
  text(ctx, 'Twin Postcards · 18 scenes · find every difference before time runs out', 640, 98, 23, '#cfd8ff', 'center', 'normal');
  text(ctx, 'Signature move: ECHO BLINK (B) flashes the twin over the original — whatever flickers is a difference!', 640, 130, 20, '#8ef0b3', 'center', 'normal');
  const totalStars = game.progress.stars.reduce((a, b) => a + b, 0);
  text(ctx, `★ ${totalStars} / 54 stars    Best postcard score ${game.progress.best}`, 640, 162, 21, '#ffffff');

  for (let i = 0; i < SCENES.length; i++) {
    const col = i % 6;
    const row = Math.floor(i / 6);
    const x = 34 + col * 205;
    const y = 188 + row * 196;
    const unlocked = isUnlocked(game, i);
    rr(ctx, x, y, 190, 182, 14, unlocked ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.04)');
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 8, y + 8, 174, 104, 10);
    ctx.clip();
    ctx.drawImage(levelPreview(i), x + 8, y + 8, 174, 104);
    if (!unlocked) {
      ctx.fillStyle = 'rgba(10,14,34,0.66)';
      ctx.fillRect(x + 8, y + 8, 174, 104);
    }
    ctx.restore();
    text(ctx, `${i + 1}. ${SCENES[i].name}`, x + 95, y + 130, 17, unlocked ? '#ffffff' : '#7c8ab5');
    text(ctx, `${SCENES[i].diffs} differences · ${formatTime(SCENES[i].time)}`, x + 95, y + 152, 14, '#93a5d8', 'center', 'normal');
    if (unlocked) {
      for (let s = 0; s < 3; s++) star(ctx, x + 67 + s * 28, y + 170, 10, s < game.progress.stars[i]);
      buttons.push({ id: `level:${i}`, x, y, w: 190, h: 182 });
    } else {
      text(ctx, 'LOCKED', x + 95, y + 170, 14, '#7c8ab5');
    }
  }
  text(ctx, 'Mouse: click differences, lens follows you (M toggles) · Keyboard: arrows + Enter, Tab swaps postcard, H hint, B blink', 640, 782, 17, '#93a5d8', 'center', 'normal');
  void t;
}

function drawResult(ctx, game, view, t) {
  drawPlay(ctx, game, view, t);
  ctx.fillStyle = 'rgba(10,14,34,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const won = game.screen === 'win';
  rr(ctx, 340, 196, 600, 408, 24, '#232c5c');
  rr(ctx, 340, 196, 600, 408, 24, 'rgba(255,255,255,0.04)');
  text(ctx, won ? 'POSTCARD COMPLETE!' : 'OUT OF TIME', 640, 252, 44, won ? '#8ef0b3' : '#ff8f8f');
  text(ctx, `${game.level.scene.name} — ${game.level.scene.place}`, 640, 292, 22, '#cfd8ff', 'center', 'normal');
  if (won) {
    for (let s = 0; s < 3; s++) star(ctx, 560 + s * 80, 352, 34, s < game.starsEarned);
    text(ctx, `Found ${game.found}/${game.level.diffs.length} · Time bonus +${game.timeBonus}`, 640, 404, 24, '#ffffff');
    text(ctx, `Score ${game.score} · Hearts left ${game.lives} · Hints left ${game.hints}`, 640, 440, 22, '#cfd8ff', 'center', 'normal');
  } else {
    text(ctx, game.message || 'The differences win this round.', 640, 352, 26, '#ffffff');
    text(ctx, `You found ${game.found} of ${game.level.diffs.length}. The rings show your finds.`, 640, 396, 22, '#cfd8ff', 'center', 'normal');
    text(ctx, 'Tip: save an Echo Blink for the last few — flicker gives them away.', 640, 434, 20, '#8ef0b3', 'center', 'normal');
  }
  buttons = buttons.filter((b) => !['hint', 'blink', 'restart', 'map', 'pause', 'sound'].includes(b.id));
  if (won && game.level.index < SCENES.length - 1) {
    drawButton(ctx, 'next', 392, 492, 220, 58, 'NEXT POSTCARD →', '#27ae60');
  }
  drawButton(ctx, 'replay', won && game.level.index < SCENES.length - 1 ? 632 : 452, 492, 176, 58, 'REPLAY  R', '#2e86ab');
  drawButton(ctx, 'map', won && game.level.index < SCENES.length - 1 ? 828 : 648, 492, 176, 58, 'POSTCARDS', '#7b4b94');
}

export function drawGame(ctx, game, view, t) {
  buttons = [];
  drawBackground(ctx, t);
  if (game.screen === 'map') drawMap(ctx, game, t);
  else if (game.screen === 'win' || game.screen === 'lose') drawResult(ctx, game, view, t);
  else drawPlay(ctx, game, view, t);
}
