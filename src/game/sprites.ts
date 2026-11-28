/**
 * Procedural piece artwork. Each piece is painted once per size into an
 * offscreen canvas with layered gradients, bevels and specular highlights,
 * then blitted by the board renderer.
 */
import { BOMB, DISCO, LINE_H, LINE_V, type Special } from '../engine/match3';

type Ctx = CanvasRenderingContext2D;

export const PIECE_COLORS = [
  { light: '#fff6c4', mid: '#ffc934', dark: '#e07a00', edge: '#8a4100', glow: '#ffd75a' }, // star
  { light: '#ffc2ea', mid: '#ff3fae', dark: '#c40f78', edge: '#6e0442', glow: '#ff6fc4' }, // heart
  { light: '#5a5470', mid: '#211c30', dark: '#0c0a14', edge: '#000000', glow: '#ff4fb0' }, // vinyl
  { light: '#c8ecff', mid: '#3a9bff', dark: '#1748b8', edge: '#0a2266', glow: '#5ab8ff' }, // mic
  { light: '#e6c8ff', mid: '#a056ff', dark: '#5d1fc4', edge: '#2e0a6e', glow: '#b77bff' }, // pick
  { light: '#c4ffe6', mid: '#20d49a', dark: '#0a8a5e', edge: '#03402a', glow: '#3cf0b0' }, // headphones
];

function lin(c: Ctx, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  return g;
}
function rad(c: Ctx, x: number, y: number, r0: number, r1: number, stops: [number, string][], x1 = x, y1 = y) {
  const g = c.createRadialGradient(x, y, r0, x1, y1, r1);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  return g;
}

function starPath(c: Ctx, cx: number, cy: number, R: number, r: number, n = 5, rot = -Math.PI / 2) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * Math.PI) / n;
    const rr = i % 2 === 0 ? R : r;
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    if (i === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.closePath();
}

function heartPath(c: Ctx, cx: number, cy: number, s: number) {
  c.beginPath();
  c.moveTo(cx, cy + s * 0.42);
  c.bezierCurveTo(cx - s * 0.62, cy - s * 0.02, cx - s * 0.5, cy - s * 0.52, cx - s * 0.2, cy - s * 0.46);
  c.bezierCurveTo(cx - s * 0.08, cy - s * 0.44, cx, cy - s * 0.34, cx, cy - s * 0.26);
  c.bezierCurveTo(cx, cy - s * 0.34, cx + s * 0.08, cy - s * 0.44, cx + s * 0.2, cy - s * 0.46);
  c.bezierCurveTo(cx + s * 0.5, cy - s * 0.52, cx + s * 0.62, cy - s * 0.02, cx, cy + s * 0.42);
  c.closePath();
}

function pickPath(c: Ctx, cx: number, cy: number, s: number) {
  c.beginPath();
  c.moveTo(cx, cy + s * 0.46);
  c.bezierCurveTo(cx - s * 0.18, cy + s * 0.3, cx - s * 0.46, cy - s * 0.02, cx - s * 0.44, cy - s * 0.24);
  c.bezierCurveTo(cx - s * 0.42, cy - s * 0.44, cx - s * 0.2, cy - s * 0.46, cx, cy - s * 0.46);
  c.bezierCurveTo(cx + s * 0.2, cy - s * 0.46, cx + s * 0.42, cy - s * 0.44, cx + s * 0.44, cy - s * 0.24);
  c.bezierCurveTo(cx + s * 0.46, cy - s * 0.02, cx + s * 0.18, cy + s * 0.3, cx, cy + s * 0.46);
  c.closePath();
}

function bolt(c: Ctx, cx: number, cy: number, s: number) {
  c.beginPath();
  c.moveTo(cx + s * 0.08, cy - s * 0.3);
  c.lineTo(cx - s * 0.14, cy + s * 0.04);
  c.lineTo(cx + s * 0.0, cy + s * 0.04);
  c.lineTo(cx - s * 0.08, cy + s * 0.3);
  c.lineTo(cx + s * 0.16, cy - s * 0.06);
  c.lineTo(cx + s * 0.02, cy - s * 0.06);
  c.closePath();
}

function gloss(c: Ctx, cx: number, cy: number, w: number, h: number, a = 0.55) {
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = lin(c, cx, cy - h, cx, cy + h, [[0, `rgba(255,255,255,${a})`], [1, 'rgba(255,255,255,0)']]);
  c.beginPath();
  c.ellipse(cx, cy, w, h, -0.35, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function shadow(c: Ctx, s: number) {
  c.shadowColor = 'rgba(10,0,30,0.55)';
  c.shadowBlur = s * 0.08;
  c.shadowOffsetY = s * 0.04;
}
function noShadow(c: Ctx) {
  c.shadowColor = 'transparent';
  c.shadowBlur = 0;
  c.shadowOffsetY = 0;
}

function drawStar(c: Ctx, s: number) {
  const p = PIECE_COLORS[0];
  const cx = s / 2;
  const cy = s * 0.53;
  c.lineJoin = 'round';
  shadow(c, s);
  starPath(c, cx, cy, s * 0.43, s * 0.21);
  c.lineWidth = s * 0.07;
  c.strokeStyle = p.edge;
  c.stroke();
  noShadow(c);
  c.fillStyle = lin(c, 0, s * 0.1, 0, s * 0.95, [[0, p.light], [0.45, p.mid], [1, p.dark]]);
  c.fill();
  c.lineWidth = s * 0.04;
  c.strokeStyle = p.dark;
  c.stroke();
  // Faceted bevel: lighter upper facets
  c.save();
  starPath(c, cx, cy, s * 0.43, s * 0.21);
  c.clip();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(cx + Math.cos(a) * s * 0.5, cy + Math.sin(a) * s * 0.5);
    c.lineTo(cx + Math.cos(a + Math.PI / 5) * s * 0.25, cy + Math.sin(a + Math.PI / 5) * s * 0.25);
    c.closePath();
    c.fillStyle = 'rgba(255,255,220,0.22)';
    c.fill();
  }
  c.restore();
  starPath(c, cx, cy, s * 0.16, s * 0.08);
  c.fillStyle = 'rgba(255,255,240,0.55)';
  c.fill();
  gloss(c, cx - s * 0.1, cy - s * 0.2, s * 0.2, s * 0.1, 0.7);
}

function drawHeart(c: Ctx, s: number) {
  const p = PIECE_COLORS[1];
  const cx = s / 2;
  const cy = s * 0.53;
  shadow(c, s);
  heartPath(c, cx, cy, s * 0.92);
  c.lineWidth = s * 0.07;
  c.strokeStyle = p.edge;
  c.lineJoin = 'round';
  c.stroke();
  noShadow(c);
  c.fillStyle = rad(c, cx - s * 0.12, cy - s * 0.2, s * 0.02, s * 0.55, [[0, p.light], [0.4, p.mid], [1, p.dark]]);
  c.fill();
  c.save();
  heartPath(c, cx, cy, s * 0.92);
  c.clip();
  c.fillStyle = 'rgba(120,0,60,0.35)';
  c.beginPath();
  c.ellipse(cx + s * 0.2, cy + s * 0.25, s * 0.35, s * 0.3, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
  c.fillStyle = 'rgba(255,255,255,0.85)';
  c.beginPath();
  c.ellipse(cx - s * 0.2, cy - s * 0.2, s * 0.09, s * 0.05, -0.7, 0, Math.PI * 2);
  c.fill();
  gloss(c, cx - s * 0.12, cy - s * 0.22, s * 0.22, s * 0.1, 0.45);
}

function drawVinyl(c: Ctx, s: number) {
  const cx = s / 2;
  const cy = s / 2;
  const R = s * 0.43;
  shadow(c, s);
  c.beginPath();
  c.arc(cx, cy, R, 0, Math.PI * 2);
  c.fillStyle = rad(c, cx - R * 0.3, cy - R * 0.3, 0, R * 1.2, [[0, '#3c3650'], [0.6, '#16121f'], [1, '#07060b']]);
  c.fill();
  noShadow(c);
  c.lineWidth = s * 0.012;
  for (let r = R * 0.95; r > R * 0.42; r -= s * 0.035) {
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,255,255,0.07)';
    c.stroke();
  }
  // Sheen wedges
  c.save();
  c.beginPath();
  c.arc(cx, cy, R, 0, Math.PI * 2);
  c.clip();
  for (const a0 of [-2.4, 0.74]) {
    c.beginPath();
    c.moveTo(cx, cy);
    c.arc(cx, cy, R, a0, a0 + 0.55);
    c.closePath();
    c.fillStyle = lin(c, cx, cy - R, cx, cy + R, [[0, 'rgba(255,220,255,0.28)'], [1, 'rgba(255,220,255,0.12)']]);
    c.fill();
  }
  c.restore();
  c.beginPath();
  c.arc(cx, cy, R, 0, Math.PI * 2);
  c.lineWidth = s * 0.03;
  c.strokeStyle = '#000';
  c.stroke();
  // Label
  c.beginPath();
  c.arc(cx, cy, R * 0.38, 0, Math.PI * 2);
  c.fillStyle = rad(c, cx - R * 0.1, cy - R * 0.1, 0, R * 0.4, [[0, '#ff9ad6'], [0.7, '#ff3fae'], [1, '#c40f78']]);
  c.fill();
  c.beginPath();
  c.arc(cx, cy, R * 0.28, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(255,255,255,0.35)';
  c.lineWidth = s * 0.01;
  c.stroke();
  c.beginPath();
  c.arc(cx, cy, R * 0.07, 0, Math.PI * 2);
  c.fillStyle = '#0c0a14';
  c.fill();
}

function drawMic(c: Ctx, s: number) {
  const p = PIECE_COLORS[3];
  c.save();
  c.translate(s / 2, s / 2);
  c.rotate(-0.62);
  // handle
  shadow(c, s);
  c.beginPath();
  c.moveTo(-s * 0.08, s * 0.05);
  c.lineTo(s * 0.08, s * 0.05);
  c.lineTo(s * 0.05, s * 0.46);
  c.quadraticCurveTo(0, s * 0.5, -s * 0.05, s * 0.46);
  c.closePath();
  c.fillStyle = lin(c, -s * 0.1, 0, s * 0.1, 0, [[0, '#6f7488'], [0.35, '#f0f2ff'], [0.6, '#a6abc2'], [1, '#4a4e60']]);
  c.fill();
  noShadow(c);
  // band
  c.beginPath();
  c.roundRect(-s * 0.13, -s * 0.0, s * 0.26, s * 0.09, s * 0.03);
  c.fillStyle = lin(c, -s * 0.13, 0, s * 0.13, 0, [[0, '#4a4e60'], [0.4, '#ffffff'], [1, '#5a5e72']]);
  c.fill();
  // head
  const hy = -s * 0.15;
  const hr = s * 0.21;
  c.beginPath();
  c.arc(0, hy, hr, 0, Math.PI * 2);
  c.fillStyle = rad(c, -hr * 0.35, hy - hr * 0.4, hr * 0.05, hr * 1.1, [[0, p.light], [0.45, p.mid], [1, p.dark]]);
  c.fill();
  c.lineWidth = s * 0.025;
  c.strokeStyle = p.edge;
  c.stroke();
  c.save();
  c.beginPath();
  c.arc(0, hy, hr, 0, Math.PI * 2);
  c.clip();
  c.strokeStyle = 'rgba(10,30,90,0.45)';
  c.lineWidth = s * 0.012;
  for (let k = -3; k <= 3; k++) {
    c.beginPath();
    c.moveTo(k * hr * 0.3 - hr, hy - hr);
    c.lineTo(k * hr * 0.3 + hr, hy + hr);
    c.stroke();
    c.beginPath();
    c.moveTo(k * hr * 0.3 + hr, hy - hr);
    c.lineTo(k * hr * 0.3 - hr, hy + hr);
    c.stroke();
  }
  c.restore();
  c.fillStyle = 'rgba(255,255,255,0.8)';
  c.beginPath();
  c.ellipse(-hr * 0.38, hy - hr * 0.42, hr * 0.28, hr * 0.14, -0.6, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function drawPick(c: Ctx, s: number, colors = PIECE_COLORS[4], withBolt = true) {
  const cx = s / 2;
  const cy = s / 2;
  shadow(c, s);
  pickPath(c, cx, cy, s * 0.9);
  c.lineWidth = s * 0.06;
  c.strokeStyle = colors.edge;
  c.lineJoin = 'round';
  c.stroke();
  noShadow(c);
  c.fillStyle = lin(c, s * 0.2, s * 0.1, s * 0.8, s * 0.9, [[0, colors.light], [0.45, colors.mid], [1, colors.dark]]);
  c.fill();
  c.save();
  pickPath(c, cx, cy, s * 0.9);
  c.clip();
  c.globalAlpha = 0.25;
  c.fillStyle = '#fff';
  c.beginPath();
  c.ellipse(cx - s * 0.18, cy - s * 0.12, s * 0.06, s * 0.3, 0.5, 0, Math.PI * 2);
  c.fill();
  c.restore();
  if (withBolt) {
    bolt(c, cx, cy + s * 0.02, s * 0.9);
    c.fillStyle = 'rgba(255,255,255,0.28)';
    c.fill();
    c.lineWidth = s * 0.015;
    c.strokeStyle = 'rgba(40,0,90,0.35)';
    c.stroke();
  }
  gloss(c, cx - s * 0.08, cy - s * 0.26, s * 0.24, s * 0.1, 0.6);
}

function drawHeadphones(c: Ctx, s: number) {
  const p = PIECE_COLORS[5];
  const cx = s / 2;
  const cy = s * 0.55;
  shadow(c, s);
  c.beginPath();
  c.arc(cx, cy, s * 0.31, Math.PI * 1.05, Math.PI * 1.95);
  c.lineWidth = s * 0.1;
  c.lineCap = 'round';
  c.strokeStyle = p.edge;
  c.stroke();
  noShadow(c);
  c.lineWidth = s * 0.065;
  c.strokeStyle = lin(c, 0, s * 0.15, 0, s * 0.5, [[0, p.light], [1, p.mid]]);
  c.stroke();
  for (const side of [-1, 1]) {
    const ex = cx + side * s * 0.28;
    const ey = cy + s * 0.04;
    shadow(c, s);
    c.beginPath();
    c.roundRect(ex - s * 0.11, ey - s * 0.16, s * 0.22, s * 0.32, s * 0.1);
    c.fillStyle = p.edge;
    c.fill();
    noShadow(c);
    c.beginPath();
    c.roundRect(ex - s * 0.09, ey - s * 0.14, s * 0.18, s * 0.28, s * 0.08);
    c.fillStyle = lin(c, ex - s * 0.1, ey - s * 0.15, ex + s * 0.1, ey + s * 0.15, [[0, p.light], [0.45, p.mid], [1, p.dark]]);
    c.fill();
    c.beginPath();
    c.ellipse(ex - side * s * 0.02, ey, s * 0.04, s * 0.09, 0, 0, Math.PI * 2);
    c.fillStyle = 'rgba(0,50,30,0.35)';
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)';
    c.beginPath();
    c.ellipse(ex - s * 0.03, ey - s * 0.08, s * 0.04, s * 0.025, -0.4, 0, Math.PI * 2);
    c.fill();
  }
}

const BASE = [drawStar, drawHeart, drawVinyl, drawMic, (c: Ctx, s: number) => drawPick(c, s), drawHeadphones];

function drawLine(c: Ctx, s: number, color: number, dir: 'h' | 'v') {
  const col = PIECE_COLORS[color] ?? PIECE_COLORS[4];
  const cx = s / 2;
  const cy = s / 2;
  // Glow halo
  c.fillStyle = rad(c, cx, cy, 0, s * 0.5, [[0, col.glow + 'aa'], [1, col.glow + '00']]);
  c.fillRect(0, 0, s, s);
  c.save();
  c.translate(cx, cy);
  if (dir === 'h') c.rotate(Math.PI / 2);
  c.translate(-cx, -cy);
  drawPick(c, s * 0.96, col, false);
  c.restore();
  // Big white bolt
  c.save();
  c.shadowColor = '#fff';
  c.shadowBlur = s * 0.12;
  bolt(c, cx, cy, s * 1.15);
  c.fillStyle = '#ffffff';
  c.fill();
  c.restore();
  bolt(c, cx, cy, s * 1.15);
  c.lineWidth = s * 0.02;
  c.strokeStyle = col.edge;
  c.stroke();
  // Direction chevrons
  c.fillStyle = '#ffffff';
  c.strokeStyle = col.edge;
  c.lineWidth = s * 0.015;
  for (const sgn of [-1, 1]) {
    c.beginPath();
    if (dir === 'h') {
      const x = cx + sgn * s * 0.44;
      c.moveTo(x, cy);
      c.lineTo(x - sgn * s * 0.1, cy - s * 0.08);
      c.lineTo(x - sgn * s * 0.1, cy + s * 0.08);
    } else {
      const y = cy + sgn * s * 0.44;
      c.moveTo(cx, y);
      c.lineTo(cx - s * 0.08, y - sgn * s * 0.1);
      c.lineTo(cx + s * 0.08, y - sgn * s * 0.1);
    }
    c.closePath();
    c.fill();
    c.stroke();
  }
}

function drawBomb(c: Ctx, s: number, color: number) {
  const col = PIECE_COLORS[color] ?? PIECE_COLORS[0];
  const cx = s / 2;
  const cy = s / 2;
  c.fillStyle = rad(c, cx, cy, 0, s * 0.52, [[0, col.glow + '88'], [1, col.glow + '00']]);
  c.fillRect(0, 0, s, s);
  shadow(c, s);
  c.beginPath();
  c.roundRect(s * 0.12, s * 0.08, s * 0.76, s * 0.84, s * 0.12);
  c.fillStyle = lin(c, 0, s * 0.08, 0, s * 0.92, [[0, '#4a3f66'], [0.5, '#221a36'], [1, '#100b1c']]);
  c.fill();
  noShadow(c);
  c.lineWidth = s * 0.045;
  c.strokeStyle = col.mid;
  c.stroke();
  // metal corners
  c.fillStyle = '#d8d2ea';
  for (const [x, y] of [[0.16, 0.12], [0.84, 0.12], [0.16, 0.88], [0.84, 0.88]]) {
    c.beginPath();
    c.arc(s * x, s * y, s * 0.035, 0, Math.PI * 2);
    c.fill();
  }
  // tweeter
  c.beginPath();
  c.arc(cx, s * 0.27, s * 0.08, 0, Math.PI * 2);
  c.fillStyle = rad(c, cx - s * 0.02, s * 0.25, 0, s * 0.09, [[0, '#ffffff'], [0.3, col.light], [1, '#1a1426']]);
  c.fill();
  // woofer
  const wy = s * 0.6;
  c.beginPath();
  c.arc(cx, wy, s * 0.24, 0, Math.PI * 2);
  c.fillStyle = '#0b0812';
  c.fill();
  c.beginPath();
  c.arc(cx, wy, s * 0.2, 0, Math.PI * 2);
  c.fillStyle = rad(c, cx - s * 0.05, wy - s * 0.05, 0, s * 0.22, [[0, col.light], [0.5, col.mid], [1, col.dark]]);
  c.fill();
  c.beginPath();
  c.arc(cx, wy, s * 0.08, 0, Math.PI * 2);
  c.fillStyle = rad(c, cx - s * 0.02, wy - s * 0.02, 0, s * 0.09, [[0, '#ffffff'], [1, col.dark]]);
  c.fill();
  gloss(c, cx - s * 0.1, s * 0.2, s * 0.25, s * 0.08, 0.3);
}

function drawDisco(c: Ctx, s: number) {
  const cx = s / 2;
  const cy = s / 2;
  const R = s * 0.42;
  c.fillStyle = rad(c, cx, cy, 0, s * 0.55, [[0, 'rgba(255,200,255,0.7)'], [1, 'rgba(255,120,255,0)']]);
  c.fillRect(0, 0, s, s);
  shadow(c, s);
  c.beginPath();
  c.arc(cx, cy, R, 0, Math.PI * 2);
  c.fillStyle = '#5a4a8a';
  c.fill();
  noShadow(c);
  c.save();
  c.beginPath();
  c.arc(cx, cy, R, 0, Math.PI * 2);
  c.clip();
  const rows = 9;
  for (let r = 0; r < rows; r++) {
    const lat0 = -Math.PI / 2 + (r * Math.PI) / rows;
    const lat1 = lat0 + Math.PI / rows;
    const y0 = cy + Math.sin(lat0) * R;
    const y1 = cy + Math.sin(lat1) * R;
    const wmid = Math.cos((lat0 + lat1) / 2) * R;
    const cols = Math.max(3, Math.round(wmid / (s * 0.05)));
    for (let k = 0; k < cols; k++) {
      const x0 = cx - wmid + (k * 2 * wmid) / cols;
      const x1 = x0 + (2 * wmid) / cols;
      const shade = 0.35 + 0.65 * Math.max(0, 1 - Math.hypot((x0 - cx + R * 0.35) / R, (y0 - cy + R * 0.4) / R));
      const hue = (k * 37 + r * 53) % 360;
      c.fillStyle = `hsl(${hue}, 60%, ${25 + shade * 60}%)`;
      c.fillRect(x0 + 0.6, y0 + 0.6, x1 - x0 - 1.2, y1 - y0 - 1.2);
    }
  }
  c.fillStyle = rad(c, cx - R * 0.35, cy - R * 0.4, 0, R * 1.3, [[0, 'rgba(255,255,255,0.5)'], [0.4, 'rgba(255,255,255,0.05)'], [1, 'rgba(30,0,60,0.5)']]);
  c.fillRect(0, 0, s, s);
  c.restore();
  c.beginPath();
  c.arc(cx, cy, R, 0, Math.PI * 2);
  c.lineWidth = s * 0.025;
  c.strokeStyle = '#2a1a4a';
  c.stroke();
  // sparkle
  c.fillStyle = '#fff';
  starPath(c, cx - R * 0.4, cy - R * 0.45, s * 0.1, s * 0.02, 4, 0);
  c.fill();
}

const cache = new Map<string, HTMLCanvasElement>();

export function sprite(color: number, special: Special, px: number): HTMLCanvasElement {
  const key = `${color}:${special}:${px}`;
  let cv = cache.get(key);
  if (cv) return cv;
  cv = document.createElement('canvas');
  cv.width = cv.height = px;
  const c = cv.getContext('2d')!;
  if (special === DISCO) drawDisco(c, px);
  else if (special === LINE_H) drawLine(c, px, color, 'h');
  else if (special === LINE_V) drawLine(c, px, color, 'v');
  else if (special === BOMB) drawBomb(c, px, color);
  else BASE[color]?.(c, px);
  cache.set(key, cv);
  return cv;
}

const urlCache = new Map<string, string>();
/** Data URL of a piece, for use in DOM UI (goals, shop, tutorials). */
export function spriteUrl(color: number, special: Special = 0, px = 96): string {
  const key = `${color}:${special}:${px}`;
  let u = urlCache.get(key);
  if (!u) {
    u = sprite(color, special, px).toDataURL();
    urlCache.set(key, u);
  }
  return u;
}
