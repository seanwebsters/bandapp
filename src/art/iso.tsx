/**
 * Isometric SVG primitives. 1 tile = 64×32 px. (i, j) are ground axes, z is
 * height in px. +i runs down-right, +j runs down-left on screen.
 */
import type { ReactNode } from 'react';

export const TW = 32; // half tile width
export const TH = 16; // half tile height

export function P(i: number, j: number, z = 0): [number, number] {
  return [(i - j) * TW, (i + j) * TH - z];
}

export function pts(list: [number, number][]) {
  return list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

export function shade(hex: string, amt: number) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  if (amt >= 0) {
    r += (255 - r) * amt;
    g += (255 - g) * amt;
    b += (255 - b) * amt;
  } else {
    r *= 1 + amt;
    g *= 1 + amt;
    b *= 1 + amt;
  }
  return `#${[r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
}

export interface BoxProps {
  i: number;
  j: number;
  w: number;
  d: number;
  h: number;
  z?: number;
  color: string;
  top?: string;
  left?: string;
  right?: string;
  stroke?: string;
  opacity?: number;
  children?: ReactNode;
}

/** Solid box with shaded faces. */
export function Box({ i, j, w, d, h, z = 0, color, top, left, right, stroke, opacity }: BoxProps) {
  const t = [P(i, j, z + h), P(i + w, j, z + h), P(i + w, j + d, z + h), P(i, j + d, z + h)];
  const l = [P(i, j + d, z), P(i + w, j + d, z), P(i + w, j + d, z + h), P(i, j + d, z + h)];
  const r = [P(i + w, j, z), P(i + w, j + d, z), P(i + w, j + d, z + h), P(i + w, j, z + h)];
  const sk = stroke ?? shade(color, -0.55);
  return (
    <g opacity={opacity} strokeLinejoin="round">
      <polygon points={pts(l)} fill={left ?? shade(color, -0.12)} stroke={sk} strokeWidth={0.8} />
      <polygon points={pts(r)} fill={right ?? shade(color, -0.34)} stroke={sk} strokeWidth={0.8} />
      <polygon points={pts(t)} fill={top ?? shade(color, 0.12)} stroke={sk} strokeWidth={0.8} />
    </g>
  );
}

/** A rectangle drawn on the front-left (+j) face of a box. */
export function WinL({ i, j, u, v, w, h, fill, stroke, glow }: { i: number; j: number; u: number; v: number; w: number; h: number; fill: string; stroke?: string; glow?: string }) {
  const p = [P(i + u, j, v), P(i + u + w, j, v), P(i + u + w, j, v + h), P(i + u, j, v + h)];
  return (
    <g>
      {glow && <polygon points={pts(p)} fill={glow} stroke={glow} strokeWidth={7} strokeLinejoin="round" opacity={0.35} />}
      <polygon points={pts(p)} fill={fill} stroke={stroke ?? 'rgba(0,0,0,.35)'} strokeWidth={0.8} />
    </g>
  );
}

/** A rectangle drawn on the front-right (+i) face. */
export function WinR({ i, j, u, v, w, h, fill, stroke, glow }: { i: number; j: number; u: number; v: number; w: number; h: number; fill: string; stroke?: string; glow?: string }) {
  const p = [P(i, j + u, v), P(i, j + u + w, v), P(i, j + u + w, v + h), P(i, j + u, v + h)];
  return (
    <g>
      {glow && <polygon points={pts(p)} fill={glow} stroke={glow} strokeWidth={7} strokeLinejoin="round" opacity={0.35} />}
      <polygon points={pts(p)} fill={fill} stroke={stroke ?? 'rgba(0,0,0,.35)'} strokeWidth={0.8} />
    </g>
  );
}

/** Gable roof running along i, ridge at the middle of d. */
export function Gable({ i, j, w, d, z, rh, color, over = 0.12 }: { i: number; j: number; w: number; d: number; z: number; rh: number; color: string; over?: number }) {
  const i0 = i - over;
  const i1 = i + w + over;
  const j0 = j - over;
  const j1 = j + d + over;
  const jm = j + d / 2;
  const back = [P(i0, j0, z), P(i1, j0, z), P(i1, jm, z + rh), P(i0, jm, z + rh)];
  const front = [P(i0, j1, z), P(i1, j1, z), P(i1, jm, z + rh), P(i0, jm, z + rh)];
  const gable = [P(i + w, j, z), P(i + w, j + d, z), P(i + w, jm, z + rh)];
  return (
    <g strokeLinejoin="round" stroke={shade(color, -0.6)} strokeWidth={0.8}>
      <polygon points={pts(back)} fill={shade(color, 0.15)} />
      <polygon points={pts(gable)} fill={shade(color, -0.2)} />
      <polygon points={pts(front)} fill={color} />
      <polyline points={pts([P(i0, jm, z + rh), P(i1, jm, z + rh)])} stroke={shade(color, 0.45)} strokeWidth={1.6} fill="none" />
    </g>
  );
}

/** Four-sided pyramid roof. */
export function Pyramid({ i, j, w, d, z, rh, color }: { i: number; j: number; w: number; d: number; z: number; rh: number; color: string }) {
  const apex = P(i + w / 2, j + d / 2, z + rh);
  return (
    <g strokeLinejoin="round" stroke={shade(color, -0.6)} strokeWidth={0.8}>
      <polygon points={pts([P(i, j, z), P(i + w, j, z), apex])} fill={shade(color, 0.2)} />
      <polygon points={pts([P(i, j, z), P(i, j + d, z), apex])} fill={shade(color, 0.05)} />
      <polygon points={pts([P(i, j + d, z), P(i + w, j + d, z), apex])} fill={color} />
      <polygon points={pts([P(i + w, j, z), P(i + w, j + d, z), apex])} fill={shade(color, -0.25)} />
    </g>
  );
}

/** Cylinder standing on the ground (axis vertical). */
export function Cyl({ i, j, r, h, z = 0, color, top }: { i: number; j: number; r: number; h: number; z?: number; color: string; top?: string }) {
  const [cx, cy] = P(i, j, z);
  const rx = r * TW * 1.414;
  const ry = r * TH * 1.414;
  const id = `cyl${Math.round(cx)}_${Math.round(cy)}_${Math.round(h)}`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor={shade(color, 0.1)} />
          <stop offset="0.55" stopColor={shade(color, -0.15)} />
          <stop offset="1" stopColor={shade(color, -0.45)} />
        </linearGradient>
      </defs>
      <path d={`M${cx - rx},${cy} L${cx - rx},${cy - h} A${rx},${ry} 0 0 0 ${cx + rx},${cy - h} L${cx + rx},${cy} A${rx},${ry} 0 0 1 ${cx - rx},${cy} Z`} fill={`url(#${id})`} stroke={shade(color, -0.6)} strokeWidth={0.8} />
      <ellipse cx={cx} cy={cy - h} rx={rx} ry={ry} fill={top ?? shade(color, 0.2)} stroke={shade(color, -0.5)} strokeWidth={0.8} />
    </g>
  );
}

/** Dome (half ellipsoid) sitting at height z. */
export function Dome({ i, j, r, z, color, glint = true }: { i: number; j: number; r: number; z: number; color: string; glint?: boolean }) {
  const [cx, cy] = P(i, j, z);
  const rx = r * TW * 1.414;
  const ry = r * TH * 1.414;
  const id = `dome${Math.round(cx)}_${Math.round(cy)}`;
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.35" cy="0.3" r="0.9">
          <stop offset="0" stopColor={shade(color, 0.6)} />
          <stop offset="0.45" stopColor={color} />
          <stop offset="1" stopColor={shade(color, -0.5)} />
        </radialGradient>
      </defs>
      <path d={`M${cx - rx},${cy} A${rx},${rx * 0.95} 0 0 1 ${cx + rx},${cy} A${rx},${ry} 0 0 1 ${cx - rx},${cy} Z`} fill={`url(#${id})`} stroke={shade(color, -0.6)} strokeWidth={0.8} />
      {glint && <ellipse cx={cx - rx * 0.35} cy={cy - rx * 0.55} rx={rx * 0.18} ry={rx * 0.08} fill="#fff" opacity={0.55} transform={`rotate(-30 ${cx - rx * 0.35} ${cy - rx * 0.55})`} />}
    </g>
  );
}

/** Flat diamond on the ground. */
export function Tile({ i, j, w, d, z = 0, fill, stroke, opacity }: { i: number; j: number; w: number; d: number; z?: number; fill: string; stroke?: string; opacity?: number }) {
  return <polygon points={pts([P(i, j, z), P(i + w, j, z), P(i + w, j + d, z), P(i, j + d, z)])} fill={fill} stroke={stroke} strokeWidth={stroke ? 1 : 0} opacity={opacity} />;
}

/** Soft radial glow halo. */
export function Glow({ x, y, r, color, opacity = 0.6, className }: { x: number; y: number; r: number; color: string; opacity?: number; className?: string }) {
  const id = `g${color.replace(/[^a-z0-9]/gi, '')}`;
  return (
    <g className={className}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor={color} stopOpacity={1} />
          <stop offset="0.35" stopColor={color} stopOpacity={0.45} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={x} cy={y} rx={r} ry={r * 0.75} fill={`url(#${id})`} opacity={opacity} />
    </g>
  );
}

/** Blossom tree. */
export function Tree({ x, y, s = 1, colors, seed = 0 }: { x: number; y: number; s?: number; colors: [string, string, string]; seed?: number }) {
  const c = colors[seed % 3];
  const c2 = colors[(seed + 1) % 3];
  const blobs: [number, number, number][] = [
    [0, -38, 20],
    [-14, -28, 15],
    [14, -30, 16],
    [-6, -50, 13],
    [9, -46, 12],
  ];
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={2} cy={2} rx={18} ry={7} fill="rgba(10,0,30,.35)" />
      <path d="M-3,0 L-2,-22 L-7,-30 M-2,-22 L3,-30 M-1,-14 L2,-18" stroke="#5a3a4a" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M-3,0 L-2,-24 L2,-24 L3,0 Z" fill="#6b4352" />
      {blobs.map(([bx, by, r], k) => (
        <g key={k}>
          <circle cx={bx} cy={by} r={r} fill={shade(k % 2 ? c2 : c, -0.25)} />
          <circle cx={bx - r * 0.18} cy={by - r * 0.2} r={r * 0.82} fill={k % 2 ? c2 : c} />
          <circle cx={bx - r * 0.35} cy={by - r * 0.4} r={r * 0.35} fill={shade(k % 2 ? c2 : c, 0.35)} opacity={0.8} />
        </g>
      ))}
    </g>
  );
}

/** Conifer for darker biomes. */
export function Pine({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={2} cy={2} rx={13} ry={5} fill="rgba(10,0,30,.35)" />
      <rect x={-2} y={-10} width={4} height={10} fill="#4a3036" />
      {[0, 1, 2].map((k) => (
        <g key={k}>
          <polygon points={`0,${-52 + k * 12} ${-14 + k * -2},${-20 + k * 8} ${14 + k * 2},${-20 + k * 8}`} fill={shade(color, -0.15 * k)} />
          <polygon points={`0,${-52 + k * 12} ${-14 + k * -2},${-20 + k * 8} 0,${-22 + k * 8}`} fill={shade(color, 0.18)} />
        </g>
      ))}
    </g>
  );
}

export function Lamp({ x, y, color = '#ffd27a' }: { x: number; y: number; color?: string }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <Glow x={0} y={-30} r={26} color={color} opacity={0.55} className="flicker" />
      <rect x={-1.5} y={-30} width={3} height={30} fill="#2a2038" />
      <circle cx={0} cy={-31} r={4.5} fill={color} />
      <circle cx={-1.2} cy={-32.5} r={1.6} fill="#fff" />
    </g>
  );
}

export function Rock({ x, y, s = 1, color = '#7a6a96' }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M-12,0 L-9,-8 L-2,-12 L8,-9 L12,-2 L8,2 L-6,3 Z" fill={color} stroke={shade(color, -0.5)} strokeWidth={0.8} />
      <path d="M-9,-8 L-2,-12 L8,-9 L0,-5 Z" fill={shade(color, 0.3)} />
    </g>
  );
}

export function Sparkle({ x, y, s = 1, color = '#fff', className }: { x: number; y: number; s?: number; color?: string; className?: string }) {
  return (
    <path
      className={className}
      transform={`translate(${x},${y}) scale(${s})`}
      d="M0,-8 L1.6,-1.6 L8,0 L1.6,1.6 L0,8 L-1.6,1.6 L-8,0 L-1.6,-1.6 Z"
      fill={color}
    />
  );
}
