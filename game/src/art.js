// Hand-drawn canvas art: layered backdrops and a big cast of chunky props.
// Both panels paint from the same code; only the planted differences vary.
import { PANEL_W, PANEL_H } from './scenes.js';
import { mulberry32 } from './rng.js';

const DETAIL_COLORS = ['#ffd166', '#06d6a0', '#ef476f', '#118ab2'];

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, width, stroke) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function flag(ctx, x, y, detail, flipSide) {
  line(ctx, x, y, x, y - 26, 3, '#5b4636');
  tri(ctx, x, y - 26, x + (flipSide ? -20 : 20), y - 20, x, y - 13, DETAIL_COLORS[detail % 4]);
}

function windows(ctx, x, y, cols, rows, detail, lit) {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const on = (r * cols + c + detail) % 3 !== 0;
      rr(ctx, x + c * 17, y + r * 19, 11, 13, 2, on ? lit : '#33506b');
    }
  }
}

function paintBackdrop(ctx, scene, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, scene.sky[0]);
  sky.addColorStop(1, scene.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  if (scene.sun === 'sun') {
    circle(ctx, 528, 66, 34, '#fff3b0');
    circle(ctx, 528, 66, 26, '#ffd93d');
  } else if (scene.sun === 'moon') {
    circle(ctx, 528, 62, 26, '#fdf6d8');
    circle(ctx, 540, 54, 22, scene.sky[0]);
  }

  const rng = mulberry32(scene.seed * 7 + 13);
  ctx.fillStyle = scene.hill;
  if (scene.backdrop === 'mountains') {
    for (let i = 0; i < 5; i++) {
      const x = i * 140 - 40;
      const h = 150 + rng() * 90;
      tri(ctx, x, 340, x + 90, 340 - h, x + 180, 340, scene.hill);
      tri(ctx, x + 68, 340 - h + 34, x + 90, 340 - h, x + 112, 340 - h + 34, '#ffffff');
    }
  } else if (scene.backdrop === 'city' || scene.backdrop === 'fair') {
    for (let i = 0; i < 9; i++) {
      const w = 58 + rng() * 34;
      const h = 120 + rng() * 150;
      rr(ctx, i * 70 - 12, 345 - h, w, h, 4, scene.hill);
      windows(ctx, i * 70 - 2, 345 - h + 14, 3, Math.floor(h / 26), i % 4, '#ffe9a3');
    }
  } else if (scene.backdrop === 'forest') {
    for (let i = 0; i < 14; i++) {
      const x = i * 46 + rng() * 16;
      const h = 110 + rng() * 110;
      tri(ctx, x - 30, 345, x, 345 - h, x + 30, 345, scene.hill);
      tri(ctx, x - 22, 345 - h * 0.45, x, 345 - h * 1.12, x + 22, 345 - h * 0.45, scene.hill);
    }
  } else if (scene.backdrop === 'space') {
    for (let i = 0; i < 70; i++) {
      circle(ctx, rng() * PANEL_W, rng() * 320, rng() * 2 + 0.7, '#ffffff');
    }
    circle(ctx, 96, 250, 44, '#8e6cc8');
    ctx.beginPath();
    ctx.ellipse(96, 250, 74, 16, -0.35, 0, Math.PI * 2);
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#d9c7ff';
    ctx.stroke();
  } else if (scene.backdrop === 'reef') {
    for (let i = 0; i < 26; i++) {
      const x = rng() * PANEL_W;
      const y = (rng() * 330 + t * 14 * (0.4 + rng())) % 340;
      ctx.beginPath();
      ctx.arc(x, y, 2 + rng() * 4, 0, Math.PI * 2);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.stroke();
    }
    for (let i = 0; i < 8; i++) {
      const x = i * 82 + 20;
      line(ctx, x, 345, x + Math.sin(t * 2 + i) * 8, 285, 7, '#1d8a6e');
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(0, 345);
    for (let x = 0; x <= PANEL_W; x += 60) ctx.lineTo(x, 300 + Math.sin(x * 0.02 + scene.seed) * 26);
    ctx.lineTo(PANEL_W, 345);
    ctx.closePath();
    ctx.fill();
  }

  const ground = ctx.createLinearGradient(0, 330, 0, PANEL_H);
  ground.addColorStop(0, scene.ground);
  ground.addColorStop(1, scene.groundDark);
  ctx.fillStyle = ground;
  ctx.fillRect(0, 338, PANEL_W, PANEL_H - 338);

  if (scene.backdrop === 'sea' || scene.backdrop === 'reef') {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      const y = 372 + i * 22;
      const off = Math.sin(t * 1.6 + i * 1.7) * 14;
      ctx.beginPath();
      ctx.moveTo(18 + off, y);
      ctx.quadraticCurveTo(90 + off, y - 8, 165 + off, y);
      ctx.quadraticCurveTo(240 + off, y + 8, 315 + off, y);
      ctx.quadraticCurveTo(390 + off, y - 8, 465 + off, y);
      ctx.stroke();
    }
  }
  if (scene.sun === 'moon') {
    const starRng = mulberry32(scene.seed * 3 + 5);
    for (let i = 0; i < 46; i++) {
      circle(ctx, starRng() * PANEL_W, starRng() * 250, starRng() * 1.9 + 0.8, 'rgba(255,255,255,0.85)');
    }
  }
  if (scene.backdrop === 'fair' || scene.backdrop === 'city') {
    for (let strand = 0; strand < 2; strand++) {
      const y0 = 196 + strand * 64;
      ctx.beginPath();
      ctx.moveTo(0, y0);
      ctx.quadraticCurveTo(300, y0 + 54, 600, y0 - 6);
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.stroke();
      for (let i = 0; i < 13; i++) {
        const u = (i + 0.5) / 13;
        const x = u * 600;
        const y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * (y0 + 54) + u * u * (y0 - 6);
        tri(ctx, x - 9, y, x + 9, y, x, y + 19, DETAIL_COLORS[(i + strand) % 4]);
      }
    }
  }
  if (scene.backdrop === 'dunes') {
    ctx.strokeStyle = 'rgba(160,105,40,0.45)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 385 + i * 30);
      ctx.quadraticCurveTo(300, 360 + i * 30, 600, 392 + i * 30);
      ctx.stroke();
    }
  }
}

const PAINTERS = {
  cloud(ctx, p, t) {
    const drift = Math.sin(t * 0.35 + p.seed) * 7;
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    for (const [dx, dy, r] of [[-30, 6, 21], [0, -6, 28], [32, 6, 22], [4, 12, 24]]) {
      ctx.beginPath();
      ctx.arc(dx + drift, dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    circle(ctx, -8 + drift, 2, 3, '#33506b');
    circle(ctx, 10 + drift, 2, 3, '#33506b');
    ctx.beginPath();
    ctx.arc(1 + drift, 7, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#33506b';
    ctx.stroke();
    flag(ctx, 34 + drift, -12, p.detail, false);
  },
  bird(ctx, p, t) {
    const flap = Math.sin(t * 9 + p.seed) * 9;
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 15, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    circle(ctx, 20, -10, 11, p.color);
    tri(ctx, 29, -12, 43, -7, 29, -3, '#f39c12');
    circle(ctx, 23, -13, 2.6, '#1c2733');
    ctx.beginPath();
    ctx.ellipse(-4, -6 - flap * 0.4, 17, 7, -0.5 - flap * 0.02, 0, Math.PI * 2);
    ctx.fillStyle = p.color2;
    ctx.fill();
    tri(ctx, -22, 0, -40, -9, -38, 7, p.color2);
    circle(ctx, 2, 5, 5, DETAIL_COLORS[p.detail % 4]);
  },
  eagle(ctx, p, t) {
    PAINTERS.bird(ctx, { ...p, color: '#7a4a21', color2: '#54320f' }, t);
    circle(ctx, 20, -10, 11, '#ffffff');
    circle(ctx, 23, -13, 2.6, '#1c2733');
  },
  balloon(ctx, p, t) {
    const bob = Math.sin(t * 1.3 + p.seed) * 5;
    ctx.save();
    ctx.translate(0, bob);
    ctx.beginPath();
    ctx.ellipse(0, -18, 31, 37, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -18, 31, 37, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = p.color2;
    ctx.fillRect(-11, -56, 22, 78);
    ctx.fillStyle = DETAIL_COLORS[p.detail % 4];
    ctx.fillRect(-31, -24, 62, 9);
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(0, -18, 31, 37, 0, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(20,26,51,0.25)';
    ctx.stroke();
    line(ctx, -14, 14, -9, 34, 2, '#5b4636');
    line(ctx, 14, 14, 9, 34, 2, '#5b4636');
    rr(ctx, -13, 34, 26, 17, 3, '#a9713f');
    ctx.restore();
  },
  kite(ctx, p, t) {
    const sway = Math.sin(t * 2 + p.seed) * 8;
    ctx.save();
    ctx.translate(sway, 0);
    tri(ctx, 0, -36, 26, -4, 0, 34, p.color);
    tri(ctx, 0, -36, -26, -4, 0, 34, p.color2);
    circle(ctx, 0, -6, 7, DETAIL_COLORS[p.detail % 4]);
    ctx.beginPath();
    ctx.moveTo(0, 34);
    ctx.quadraticCurveTo(-16, 58, 4, 82);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#33506b';
    ctx.stroke();
    for (let i = 0; i < 3; i++) tri(ctx, -6 + i * 5, 48 + i * 13, 8 + i * 4, 54 + i * 13, -4 + i * 5, 60 + i * 13, DETAIL_COLORS[(p.detail + i) % 4]);
    ctx.restore();
  },
  star(ctx, p, t) {
    const tw = 1 + Math.sin(t * 3 + p.seed) * 0.14;
    ctx.save();
    ctx.scale(tw, tw);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 11 : 26;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = p.detail % 2 ? '#ffe066' : '#fff3b0';
    ctx.fill();
    circle(ctx, -5, -2, 2.6, '#7a5b12');
    circle(ctx, 6, -2, 2.6, '#7a5b12');
    ctx.restore();
  },
  planet(ctx, p) {
    circle(ctx, 0, 0, 30, p.color);
    circle(ctx, -11, -9, 8, p.color2);
    circle(ctx, 13, 11, 6, p.color2);
    circle(ctx, 8, -16, 4.5, DETAIL_COLORS[p.detail % 4]);
    ctx.beginPath();
    ctx.ellipse(0, 4, 50, 13, -0.28, 0, Math.PI * 2);
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#ffd166';
    ctx.stroke();
  },
  moonface(ctx, p) {
    circle(ctx, 0, 0, 30, '#fdf6d8');
    circle(ctx, 13, -9, 25, 'rgba(90,70,160,0.0)');
    circle(ctx, -9, -6, 6, '#e8dcc0');
    circle(ctx, 4, 13, 4.5, '#e8dcc0');
    circle(ctx, -13, 2, 3, '#5b4636');
    ctx.beginPath();
    ctx.arc(-6, 6, 8, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#5b4636';
    ctx.stroke();
    flag(ctx, 18, -22, p.detail, false);
  },
  sunface(ctx, p, t) {
    ctx.save();
    ctx.rotate(Math.sin(t * 0.6 + p.seed) * 0.06);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      tri(ctx, Math.cos(a - 0.16) * 30, Math.sin(a - 0.16) * 30, Math.cos(a) * 46, Math.sin(a) * 46, Math.cos(a + 0.16) * 30, Math.sin(a + 0.16) * 30, '#ffb703');
    }
    circle(ctx, 0, 0, 30, '#ffd93d');
    circle(ctx, -10, -5, 3.4, '#7a5b12');
    circle(ctx, 10, -5, 3.4, '#7a5b12');
    ctx.beginPath();
    ctx.arc(0, 3, 12, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = '#7a5b12';
    ctx.stroke();
    circle(ctx, 0, -30, 6, DETAIL_COLORS[p.detail % 4]);
    ctx.restore();
  },
  fish(ctx, p, t) {
    const swim = Math.sin(t * 2.4 + p.seed) * 8;
    ctx.save();
    ctx.translate(swim, Math.sin(t * 3 + p.seed) * 4);
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 16, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    tri(ctx, -26, 0, -46, -15, -46, 15, p.color2);
    tri(ctx, -2, -13, 10, -26, 14, -10, p.color2);
    circle(ctx, 17, -4, 3.4, '#12303f');
    for (let i = 0; i < 3; i++) line(ctx, 4 - i * 10, -12, 4 - i * 10, 12, 4, DETAIL_COLORS[(p.detail + i) % 4]);
    ctx.restore();
  },
  turtle(ctx, p, t) {
    const swim = Math.sin(t * 1.6 + p.seed) * 7;
    ctx.save();
    ctx.translate(swim, 0);
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 21, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#2a9d6e';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -3, 24, 15, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    circle(ctx, 0, -4, 8, DETAIL_COLORS[p.detail % 4]);
    circle(ctx, 38, -6, 10, '#57b98a');
    circle(ctx, 41, -9, 2.6, '#12303f');
    ctx.beginPath();
    ctx.ellipse(-18, 17, 13, 6, 0.6, 0, Math.PI * 2);
    ctx.fillStyle = '#57b98a';
    ctx.fill();
    ctx.restore();
  },
  rocket(ctx, p, t) {
    const bob = Math.sin(t * 2 + p.seed) * 4;
    ctx.save();
    ctx.translate(0, bob - 34);
    ctx.beginPath();
    ctx.ellipse(0, -18, 19, 42, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#eef2f7';
    ctx.fill();
    tri(ctx, -17, 6, -36, 34, -13, 30, p.color);
    tri(ctx, 17, 6, 36, 34, 13, 30, p.color);
    circle(ctx, 0, -26, 10, '#7fd4ff');
    circle(ctx, 0, -26, 10, 'rgba(255,255,255,0)');
    ctx.beginPath();
    ctx.arc(0, -26, 10, 0, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = p.color2;
    ctx.stroke();
    tri(ctx, -10, 30, 0, 58 + Math.sin(t * 11 + p.seed) * 6, 10, 30, '#ffb703');
    circle(ctx, 0, 2, 6, DETAIL_COLORS[p.detail % 4]);
    ctx.restore();
  },
  house(ctx, p) {
    rr(ctx, -34, -58, 68, 58, 4, p.color2);
    tri(ctx, -44, -56, 0, -96, 44, -56, p.color);
    rr(ctx, 16, -92, 13, 26, 2, '#8a6a4f');
    rr(ctx, -10, -34, 20, 34, 8, '#6b4a2f');
    circle(ctx, 5, -17, 2.6, '#ffd166');
    windows(ctx, -28, -50, 2, 1, p.detail, '#ffe9a3');
    windows(ctx, 13, -50, 1, 1, p.detail + 1, '#ffe9a3');
    flag(ctx, 0, -94, p.detail, false);
  },
  bakery(ctx, p) {
    PAINTERS.house(ctx, p);
    for (let i = 0; i < 6; i++) rr(ctx, -38 + i * 13, -52, 13, 13, 2, i % 2 ? '#ffffff' : p.color);
    circle(ctx, 0, -70, 13, '#f4c078');
    ctx.beginPath();
    ctx.arc(0, -70, 13, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#c98d45';
    ctx.stroke();
  },
  barn(ctx, p) {
    rr(ctx, -40, -64, 80, 64, 4, p.color);
    tri(ctx, -48, -62, 0, -102, 48, -62, '#7a4a21');
    rr(ctx, -17, -42, 34, 42, 3, '#ffffff');
    line(ctx, -17, -42, 17, 0, 4, p.color);
    line(ctx, 17, -42, -17, 0, 4, p.color);
    circle(ctx, 0, -76, 10, '#ffffff');
    circle(ctx, 0, -76, 6, DETAIL_COLORS[p.detail % 4]);
    flag(ctx, 30, -66, p.detail, false);
  },
  tower(ctx, p) {
    rr(ctx, -26, -118, 52, 118, 5, p.color2);
    rr(ctx, -32, -130, 64, 16, 4, p.color);
    windows(ctx, -18, -104, 3, 4, p.detail, '#ffe9a3');
    rr(ctx, -9, -26, 18, 26, 7, '#33506b');
    flag(ctx, 0, -128, p.detail, false);
  },
  clocktower(ctx, p) {
    rr(ctx, -24, -128, 48, 128, 5, p.color2);
    tri(ctx, -34, -126, 0, -168, 34, -126, p.color);
    circle(ctx, 0, -102, 19, '#fff8e6');
    ctx.beginPath();
    ctx.arc(0, -102, 19, 0, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#5b4636';
    ctx.stroke();
    const hour = (p.detail * 3 + 2) % 12;
    line(ctx, 0, -102, Math.sin(hour * 0.52) * 10, -102 - Math.cos(hour * 0.52) * 10, 4, '#33506b');
    line(ctx, 0, -102, 12, -108, 3, '#e74c3c');
    windows(ctx, -14, -72, 2, 2, p.detail, '#ffe9a3');
    rr(ctx, -9, -28, 18, 28, 8, '#6b4a2f');
  },
  lighthouse(ctx, p) {
    for (let i = 0; i < 4; i++) {
      const w = 30 - i * 3;
      rr(ctx, -w / 2, -30 - i * 26, w, 27, 3, i % 2 ? '#ffffff' : p.color);
    }
    rr(ctx, -13, -146, 26, 18, 3, '#33506b');
    circle(ctx, 0, -137, 7, '#ffe066');
    tri(ctx, -18, -146, 0, -164, 18, -146, p.color2);
    rr(ctx, -8, -26, 16, 26, 7, '#33506b');
    flag(ctx, 16, -128, p.detail, false);
  },
  windmill(ctx, p, t) {
    tri(ctx, -30, 0, -14, -104, 14, -104, p.color2);
    tri(ctx, 30, 0, 14, -104, -14, -104, p.color2);
    rr(ctx, -10, -30, 20, 30, 8, '#6b4a2f');
    ctx.save();
    ctx.translate(0, -112);
    ctx.rotate(t * 0.5 + p.seed);
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2);
      rr(ctx, -5, -52, 15, 46, 5, i === p.detail % 4 ? DETAIL_COLORS[p.detail % 4] : '#ffffff');
      ctx.restore();
    }
    ctx.restore();
    circle(ctx, 0, -112, 8, p.color);
  },
  ferris(ctx, p, t) {
    line(ctx, -34, 0, 0, -86, 7, '#8a93b8');
    line(ctx, 34, 0, 0, -86, 7, '#8a93b8');
    ctx.save();
    ctx.translate(0, -96);
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#ffd166';
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = t * 0.22 + (i * Math.PI) / 4 + p.seed;
      const x = Math.cos(a) * 62;
      const y = Math.sin(a) * 62;
      line(ctx, 0, 0, x, y, 3, 'rgba(255,209,102,0.75)');
      rr(ctx, x - 11, y - 2, 22, 18, 6, i === p.detail % 8 ? '#ffffff' : DETAIL_COLORS[i % 4]);
    }
    circle(ctx, 0, 0, 10, p.color);
    ctx.restore();
  },
  tree(ctx, p) {
    rr(ctx, -6, -44, 12, 44, 5, '#7a4a21');
    circle(ctx, 0, -78, 36, p.color);
    circle(ctx, -28, -56, 25, p.color);
    circle(ctx, 28, -56, 25, p.color2);
    const rng = mulberry32(p.seed);
    for (let i = 0; i < 7; i++) circle(ctx, (rng() - 0.5) * 62, -92 + rng() * 48, 5, i === p.detail ? '#ffffff' : DETAIL_COLORS[i % 4]);
  },
  cherry(ctx, p) {
    rr(ctx, -6, -46, 12, 46, 5, '#6b4a2f');
    circle(ctx, 0, -82, 38, '#f7a8c4');
    circle(ctx, -30, -58, 26, '#f9c2d8');
    circle(ctx, 30, -58, 26, p.color);
    const rng = mulberry32(p.seed);
    for (let i = 0; i < 9; i++) circle(ctx, (rng() - 0.5) * 70, -100 + rng() * 54, 4.5, i === p.detail * 2 ? '#e84393' : '#ffffff');
  },
  pine(ctx, p) {
    rr(ctx, -5, -26, 10, 26, 4, '#6b4a2f');
    tri(ctx, -34, -22, 0, -78, 34, -22, p.color);
    tri(ctx, -27, -56, 0, -104, 27, -56, p.color);
    tri(ctx, -19, -86, 0, -128, 19, -86, p.color2);
    circle(ctx, 0, -128, 6, DETAIL_COLORS[p.detail % 4]);
    circle(ctx, -14, -48, 4.5, '#ffd166');
    circle(ctx, 15, -70, 4.5, '#ef476f');
  },
  palm(ctx, p) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(8, -52, 22, -88);
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#8a6a4f';
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = -0.3 - i * 0.42;
      ctx.beginPath();
      ctx.moveTo(22, -88);
      ctx.quadraticCurveTo(22 + Math.cos(a) * 34, -88 + Math.sin(a) * 30 - 12, 22 + Math.cos(a) * 56, -88 + Math.sin(a) * 44 + 8);
      ctx.lineWidth = 7;
      ctx.strokeStyle = i === p.detail ? DETAIL_COLORS[p.detail % 4] : p.color;
      ctx.stroke();
    }
    circle(ctx, 16, -80, 7, '#7a4a21');
    circle(ctx, 28, -78, 6, '#96602c');
  },
  cactus(ctx, p) {
    rr(ctx, -13, -96, 26, 96, 13, p.color);
    rr(ctx, -34, -70, 14, 38, 7, p.color);
    rr(ctx, -34, -40, 24, 13, 6, p.color);
    rr(ctx, 20, -82, 14, 42, 7, p.color2);
    rr(ctx, 10, -48, 24, 13, 6, p.color2);
    circle(ctx, -5, -72, 3, '#123524');
    circle(ctx, 6, -72, 3, '#123524');
    circle(ctx, 0, -102, 8, DETAIL_COLORS[p.detail % 4]);
  },
  tent(ctx, p) {
    tri(ctx, -52, 0, 0, -74, 52, 0, p.color);
    tri(ctx, -20, 0, 0, -46, 20, 0, '#33506b');
    tri(ctx, -52, 0, 0, -74, -14, 0, p.color2);
    flag(ctx, 0, -72, p.detail, false);
    circle(ctx, 34, -8, 7, '#ffb703');
  },
  stall(ctx, p) {
    rr(ctx, -40, -46, 80, 46, 4, p.color2);
    for (let i = 0; i < 6; i++) rr(ctx, -46 + i * 16, -74, 16, 24, 5, i % 2 ? '#ffffff' : p.color);
    const rng = mulberry32(p.seed);
    for (let i = 0; i < 8; i++) circle(ctx, -30 + i * 9, -34 + (rng() - 0.5) * 8, 6, i === p.detail * 2 ? '#ffffff' : DETAIL_COLORS[i % 4]);
    rr(ctx, -44, -16, 88, 10, 3, '#8a6a4f');
  },
  boat(ctx, p, t) {
    const bob = Math.sin(t * 1.8 + p.seed) * 3;
    ctx.save();
    ctx.translate(0, bob);
    tri(ctx, -46, -14, 46, -14, 30, 12, p.color);
    tri(ctx, -46, -14, -30, 12, 30, 12, p.color);
    rr(ctx, -46, -20, 92, 9, 4, p.color2);
    line(ctx, 0, -18, 0, -92, 5, '#6b4a2f');
    tri(ctx, 3, -90, 3, -24, 40, -24, '#ffffff');
    tri(ctx, -3, -84, -3, -24, -32, -24, DETAIL_COLORS[p.detail % 4]);
    flag(ctx, 0, -90, p.detail, false);
    ctx.restore();
  },
  ship(ctx, p, t) {
    PAINTERS.boat(ctx, p, t);
    circle(ctx, 0, -52, 13, '#1c2733');
    circle(ctx, -5, -55, 3, '#ffffff');
    circle(ctx, 5, -55, 3, '#ffffff');
    line(ctx, -8, -42, 8, -62, 3.4, '#ffffff');
    line(ctx, 8, -42, -8, -62, 3.4, '#ffffff');
  },
  car(ctx, p) {
    rr(ctx, -48, -30, 96, 26, 10, p.color);
    rr(ctx, -30, -52, 56, 28, 10, p.color);
    rr(ctx, -24, -48, 20, 18, 4, '#bfe9ff');
    rr(ctx, 2, -48, 20, 18, 4, '#bfe9ff');
    circle(ctx, -30, -4, 13, '#22303f');
    circle(ctx, 30, -4, 13, '#22303f');
    circle(ctx, -30, -4, 6, '#cfd8e3');
    circle(ctx, 30, -4, 6, '#cfd8e3');
    circle(ctx, 44, -20, 5, '#ffe066');
    rr(ctx, -48, -24, 12, 8, 3, DETAIL_COLORS[p.detail % 4]);
  },
  cat(ctx, p, t) {
    const wag = Math.sin(t * 4 + p.seed) * 6;
    ctx.beginPath();
    ctx.ellipse(0, -18, 25, 19, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    circle(ctx, 22, -36, 16, p.color);
    tri(ctx, 10, -48, 14, -64, 22, -50, p.color);
    tri(ctx, 26, -50, 36, -62, 38, -44, p.color);
    circle(ctx, 18, -38, 2.8, '#1c2733');
    circle(ctx, 29, -38, 2.8, '#1c2733');
    tri(ctx, 22, -32, 27, -32, 24.5, -28, '#ef476f');
    ctx.beginPath();
    ctx.moveTo(-22, -24);
    ctx.quadraticCurveTo(-44, -30, -40 + wag, -56);
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.strokeStyle = p.color2;
    ctx.stroke();
    rr(ctx, 12, -24, 20, 7, 3, DETAIL_COLORS[p.detail % 4]);
    circle(ctx, 22, -15, 4, '#ffd166');
  },
  dog(ctx, p, t) {
    const wag = Math.sin(t * 7 + p.seed) * 7;
    ctx.beginPath();
    ctx.ellipse(0, -24, 30, 20, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    circle(ctx, 30, -42, 17, p.color);
    ctx.beginPath();
    ctx.ellipse(20, -52, 8, 15, 0.5, 0, Math.PI * 2);
    ctx.fillStyle = p.color2;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(42, -36, 11, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fff3e0';
    ctx.fill();
    circle(ctx, 50, -39, 4, '#1c2733');
    circle(ctx, 32, -46, 3, '#1c2733');
    line(ctx, -28, -32, -46, -52 + wag, 8, p.color2);
    rr(ctx, -22, -14, 10, 14, 4, p.color);
    rr(ctx, 14, -14, 10, 14, 4, p.color);
    circle(ctx, -6, -30, 8, DETAIL_COLORS[p.detail % 4]);
  },
  lamp(ctx, p) {
    line(ctx, 0, 0, 0, -92, 6, '#33506b');
    line(ctx, 0, -92, 24, -92, 6, '#33506b');
    circle(ctx, 28, -84, 13, '#ffe9a3');
    ctx.beginPath();
    ctx.arc(28, -84, 13, 0, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = p.color;
    ctx.stroke();
    circle(ctx, 28, -84, 5, DETAIL_COLORS[p.detail % 4]);
    rr(ctx, -12, -8, 24, 8, 3, '#33506b');
  },
  lantern(ctx, p, t) {
    const sway = Math.sin(t * 2 + p.seed) * 4;
    line(ctx, 0, -96, sway, -72, 3, '#5b4636');
    ctx.beginPath();
    ctx.ellipse(sway, -46, 22, 27, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(sway, -46, Math.abs(i) * 12 + 6, 27, 0, 0, Math.PI * 2);
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = 'rgba(90,40,20,0.45)';
      ctx.stroke();
    }
    rr(ctx, sway - 10, -76, 20, 7, 2, '#8a6a2f');
    rr(ctx, sway - 10, -22, 20, 7, 2, '#8a6a2f');
    circle(ctx, sway, -46, 7, DETAIL_COLORS[p.detail % 4]);
    line(ctx, 0, 0, 0, -96, 5, '#5b4636');
  },
  sign(ctx, p) {
    line(ctx, 0, 0, 0, -64, 7, '#6b4a2f');
    rr(ctx, -34, -96, 68, 38, 7, p.color);
    rr(ctx, -29, -91, 58, 28, 5, '#fff8e6');
    ctx.fillStyle = '#33506b';
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(p.detail + 2), 0, -76);
    tri(ctx, 34, -88, 48, -77, 34, -66, p.color2);
  },
  mushroom(ctx, p) {
    rr(ctx, -11, -34, 22, 34, 8, '#fff3e0');
    ctx.beginPath();
    ctx.arc(0, -32, 34, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
    circle(ctx, -16, -48, 6, '#ffffff');
    circle(ctx, 8, -58, 7, '#ffffff');
    circle(ctx, 20, -40, 5, DETAIL_COLORS[p.detail % 4]);
    circle(ctx, -4, -20, 2.6, '#5b4636');
    circle(ctx, 6, -20, 2.6, '#5b4636');
  },
  snowman(ctx, p) {
    circle(ctx, 0, -22, 26, '#ffffff');
    circle(ctx, 0, -62, 19, '#ffffff');
    rr(ctx, -15, -88, 30, 8, 3, '#22303f');
    rr(ctx, -10, -106, 20, 20, 3, '#22303f');
    circle(ctx, -6, -66, 2.8, '#22303f');
    circle(ctx, 7, -66, 2.8, '#22303f');
    tri(ctx, 0, -60, 20, -56, 0, -53, '#f39c12');
    rr(ctx, -16, -48, 32, 9, 4, DETAIL_COLORS[p.detail % 4]);
    line(ctx, -22, -34, -44, -52, 5, '#7a4a21');
    line(ctx, 22, -34, 44, -48, 5, '#7a4a21');
    circle(ctx, 0, -30, 3.4, p.color);
    circle(ctx, 0, -18, 3.4, p.color2);
  },
  umbrella(ctx, p) {
    line(ctx, 0, 0, 0, -66, 5, '#5b4636');
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, -96);
      ctx.arc(0, -62, 48, Math.PI + (i * Math.PI) / 6, Math.PI + ((i + 1) * Math.PI) / 6);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? '#ffffff' : p.color;
      if (i === p.detail) ctx.fillStyle = DETAIL_COLORS[p.detail % 4];
      ctx.fill();
    }
    circle(ctx, 0, -98, 5, p.color2);
  },
  bench(ctx, p) {
    rr(ctx, -44, -52, 88, 10, 4, p.color);
    rr(ctx, -44, -36, 88, 10, 4, p.color2);
    rr(ctx, -44, -18, 88, 10, 4, p.color);
    rr(ctx, -38, -18, 9, 18, 3, '#33506b');
    rr(ctx, 29, -18, 9, 18, 3, '#33506b');
    circle(ctx, 0, -58, 8, DETAIL_COLORS[p.detail % 4]);
  },
  coral(ctx, p) {
    ctx.lineCap = 'round';
    for (const [dx, h, w] of [[0, 76, 15], [-24, 52, 12], [24, 58, 12], [-12, 38, 10], [13, 42, 10]]) {
      line(ctx, dx * 0.4, 0, dx, -h, w, p.color);
      circle(ctx, dx, -h, w * 0.55, p.color2);
    }
    circle(ctx, 0, -80, 7, DETAIL_COLORS[p.detail % 4]);
  },
  shell(ctx, p) {
    ctx.beginPath();
    ctx.arc(0, -6, 34, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      const a = Math.PI + (i * Math.PI) / 4;
      line(ctx, 0, -6, Math.cos(a) * 32, -6 + Math.sin(a) * 32, 3.4, 'rgba(255,255,255,0.7)');
    }
    circle(ctx, 0, -24, 8, DETAIL_COLORS[p.detail % 4]);
  },
  starfish(ctx, p) {
    ctx.save();
    ctx.translate(0, -24);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 15 : 36;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
    circle(ctx, 0, 0, 7, DETAIL_COLORS[p.detail % 4]);
    circle(ctx, -14, -10, 3.4, '#ffffff');
    circle(ctx, 15, 8, 3.4, '#ffffff');
    ctx.restore();
  },
  anchor(ctx, p) {
    ctx.lineCap = 'round';
    line(ctx, 0, -78, 0, -8, 9, '#5b6b7d');
    line(ctx, -26, -62, 26, -62, 8, '#5b6b7d');
    ctx.beginPath();
    ctx.arc(0, -88, 11, 0, Math.PI * 2);
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#5b6b7d';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -34, 34, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.lineWidth = 9;
    ctx.stroke();
    tri(ctx, -38, -26, -24, -44, -16, -20, p.color);
    tri(ctx, 38, -26, 24, -44, 16, -20, DETAIL_COLORS[p.detail % 4]);
  },
  ruin(ctx, p) {
    rr(ctx, -42, -16, 84, 16, 3, '#b8a888');
    for (const x of [-32, -11, 11, 32]) rr(ctx, x - 7, -84, 14, 68, 3, '#cbbd9d');
    rr(ctx, -46, -100, 92, 17, 4, '#a8977a');
    tri(ctx, -46, -100, 0, -128, 46, -100, '#b8a888');
    circle(ctx, 0, -108, 8, DETAIL_COLORS[p.detail % 4]);
    line(ctx, -40, -84, -28, -40, 6, p.color);
    line(ctx, 40, -84, 30, -48, 6, p.color2);
  },
  dome(ctx, p) {
    ctx.beginPath();
    ctx.arc(0, 0, 48, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(170,225,255,0.85)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 48, Math.PI, 0);
    ctx.lineWidth = 5;
    ctx.strokeStyle = p.color;
    ctx.stroke();
    rr(ctx, -12, -30, 24, 30, 9, '#33506b');
    circle(ctx, -24, -26, 6, DETAIL_COLORS[p.detail % 4]);
    circle(ctx, 25, -34, 5, '#ffe9a3');
    flag(ctx, 0, -46, p.detail, false);
  },
  antenna(ctx, p, t) {
    line(ctx, -24, 0, 0, -104, 6, '#8a93b8');
    line(ctx, 24, 0, 0, -104, 6, '#8a93b8');
    line(ctx, -16, -40, 16, -40, 4, '#8a93b8');
    line(ctx, -10, -70, 10, -70, 4, '#8a93b8');
    ctx.beginPath();
    ctx.arc(14, -96, 24, -0.9, 1.2);
    ctx.lineWidth = 7;
    ctx.strokeStyle = p.color;
    ctx.stroke();
    const blink = Math.sin(t * 4 + p.seed) > 0 ? '#ff4757' : '#7a2432';
    circle(ctx, 0, -108, 7, blink);
    circle(ctx, 0, -58, 6, DETAIL_COLORS[p.detail % 4]);
  },
};

export function paintProp(ctx, prop, t) {
  if (prop.hidden) return;
  const painter = PAINTERS[prop.kind] || PAINTERS.sign;
  ctx.save();
  ctx.translate(prop.x, prop.y);
  const scale = prop.kind === 'ferris' || prop.kind === 'clocktower' ? prop.s * 0.84 : prop.s;
  ctx.scale(prop.flip ? -scale : scale, scale);
  ctx.fillStyle = 'rgba(20,26,51,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 42, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  painter(ctx, prop, t);
  ctx.restore();
}

export function paintPanel(ctx, level, side, t) {
  paintBackdrop(ctx, level.scene, t);
  for (const d of level.deco) {
    circle(ctx, d.x, d.y, d.r, d.color);
    circle(ctx, d.x, d.y, d.r * 0.45, '#fff8e6');
  }
  const props = side === 'left' ? level.left : level.right;
  const sorted = props.slice().sort((a, b) => a.y - b.y);
  for (const prop of sorted) paintProp(ctx, prop, t);
}
