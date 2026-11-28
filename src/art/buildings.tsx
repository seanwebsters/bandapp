/**
 * World locations as staged isometric illustrations. Each building renders
 * differently for every completed upgrade task, so progress is visible.
 * Local origin (0,0) is the centre of the building's footprint on the ground.
 */
import type { AlbumWorld, Architecture } from '../artists/types';
import { Box, Cyl, Dome, Gable, Glow, P, pts, Pyramid, Rock, shade, Sparkle, Tile, WinL, WinR } from './iso';

const LIT = '#ffd98a';
const DARK_WIN = '#2a2140';

function Slab({ w, d, color = '#bfb3d6' }: { w: number; d: number; color?: string }) {
  return <Box i={-w / 2} j={-d / 2} w={w} d={d} h={5} color={color} top={shade(color, 0.18)} />;
}

function Scaffold({ i, j, h }: { i: number; j: number; h: number }) {
  const a = P(i, j, 0);
  const b = P(i, j, h);
  const c = P(i + 1.2, j, 0);
  const d = P(i + 1.2, j, h);
  return (
    <g stroke="#c9a06a" strokeWidth={2.2} strokeLinecap="round">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <line x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} />
      <line x1={a[0]} y1={a[1] - h * 0.5} x2={c[0]} y2={c[1] - h * 0.5} />
      <line x1={b[0]} y1={b[1]} x2={d[0]} y2={d[1]} />
      <line x1={a[0]} y1={a[1]} x2={d[0]} y2={d[1]} strokeWidth={1.4} />
    </g>
  );
}

function Crate({ i, j, s = 0.35 }: { i: number; j: number; s?: number }) {
  return <Box i={i} j={j} w={s} d={s} h={s * 34} color="#b9824a" />;
}

function NeonText({ x, y, text, color, size = 13 }: { x: number; y: number; text: string; color: string; size?: number }) {
  return (
    <g className="neon">
      <rect x={x - text.length * size * 0.36 - 7} y={y - size * 0.85} width={text.length * size * 0.72 + 14} height={size * 1.45} rx={size * 0.5} fill="#160a2c" stroke={color} strokeWidth={2} />
      <text x={x} y={y + size * 0.18} textAnchor="middle" fontSize={size} fontWeight={800} letterSpacing={1.5} fill="#fff" stroke={color} strokeWidth={0.6} style={{ paintOrder: 'stroke' }}>
        {text}
      </text>
      <Glow x={x} y={y} r={text.length * size * 0.55} color={color} opacity={0.45} />
    </g>
  );
}

function Beam({ x, y, len, angle, color, className }: { x: number; y: number; len: number; angle: number; color: string; className?: string }) {
  const id = `beam${color.replace('#', '')}`;
  return (
    <g className={className} transform={`translate(${x},${y}) rotate(${angle})`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0.75} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={`-3,0 3,0 ${len * 0.22},${len} ${-len * 0.22},${len}`} fill={`url(#${id})`} />
    </g>
  );
}

// ------------------------------------------------------------------ STUDIO
export function Studio({ stage }: { stage: number }) {
  const wall = '#f1dcc9';
  const roof = '#6a3fa8';
  return (
    <g>
      <Slab w={3.6} d={3.2} color={stage >= 1 ? '#c9bde0' : '#8f84a8'} />
      {stage === 0 && (
        <g>
          <Box i={-1.3} j={-1.1} w={0.25} d={2.2} h={26} z={5} color="#c8a99a" />
          <Box i={-1.3} j={-1.1} w={1.6} d={0.25} h={36} z={5} color="#c8a99a" />
          <Box i={-0.2} j={-1.1} w={0.5} d={0.25} h={14} z={5} color="#b59586" />
          <Scaffold i={0.2} j={0.9} h={46} />
          <Rock x={10} y={20} s={1.2} color="#9a8aa8" />
          <Rock x={-24} y={30} color="#857597" />
          <Rock x={30} y={6} s={0.8} color="#a998b8" />
          <Crate i={0.9} j={-0.4} />
          <polygon points={pts([P(-0.4, 0.1, 5), P(0.9, 0.1, 5), P(0.7, 0.9, 18), P(-0.6, 0.9, 12)])} fill="#d8548f" opacity={0.85} stroke="#7a1f50" strokeWidth={0.8} />
        </g>
      )}
      {stage === 1 && (
        <g>
          <Box i={-1.3} j={-1.1} w={2.6} d={2.2} h={8} z={5} color="#d9cbe6" />
          <Box i={-1.3} j={-1.1} w={0.2} d={2.2} h={18} z={13} color={wall} />
          <Box i={-1.3} j={-1.1} w={2.6} d={0.2} h={18} z={13} color={wall} />
          <Scaffold i={0.4} j={1.0} h={40} />
          <Crate i={1.1} j={-0.6} />
          <Crate i={1.1} j={-0.2} s={0.3} />
          <Box i={-0.9} j={1.25} w={0.8} d={0.25} h={8} color="#b05a4a" />
        </g>
      )}
      {stage >= 2 && (
        <g>
          <Box i={-1.3} j={-1.1} w={2.6} d={2.2} h={58} z={5} color={wall} left="#f6e4d4" right="#d6bca8" />
          {/* brick quoins */}
          {[0, 1, 2, 3, 4].map((k) => (
            <polygon key={k} points={pts([P(1.3, 1.1, 10 + k * 11), P(1.3, 0.92, 10 + k * 11), P(1.3, 0.92, 15 + k * 11), P(1.3, 1.1, 15 + k * 11)])} fill="#c98f7a" />
          ))}
          {/* door */}
          <WinL i={-1.3} j={1.1} u={0.25} v={5} w={0.5} h={30} fill={stage >= 3 ? '#7a3f2a' : '#4a2a20'} />
          <WinL i={-1.3} j={1.1} u={0.32} v={36} w={0.36} h={5} fill={stage >= 3 ? LIT : DARK_WIN} />
          {/* front windows */}
          {[1.0, 1.75].map((u) => (
            <WinL key={u} i={-1.3} j={1.1} u={u} v={22} w={0.5} h={20} fill={stage >= 3 ? LIT : DARK_WIN} glow={stage >= 3 ? '#ffb347' : undefined} />
          ))}
          {/* side studio window with mixing desk */}
          <WinR i={1.3} j={-1.1} u={0.3} v={18} w={1.5} h={26} fill={stage >= 3 ? '#ffcf7a' : DARK_WIN} glow={stage >= 3 ? '#ff9a3c' : undefined} />
          {stage >= 3 && (
            <g>
              <polygon points={pts([P(1.3, -0.6, 22), P(1.3, 0.2, 22), P(1.3, 0.2, 28), P(1.3, -0.6, 30)])} fill="#4a2a5a" />
              {[0, 1, 2, 3, 4, 5].map((k) => (
                <circle key={k} cx={P(1.3, -0.55 + k * 0.13, 27)[0]} cy={P(1.3, -0.55 + k * 0.13, 27)[1]} r={1.1} fill={k % 2 ? '#ff4fb0' : '#4fd1ff'} />
              ))}
              <Glow x={P(1.3, -0.3, 30)[0] + 10} y={P(1.3, -0.3, 30)[1]} r={50} color="#ffb347" opacity={0.35} />
            </g>
          )}
          <Gable i={-1.3} j={-1.1} w={2.6} d={2.2} z={63} rh={30} color={roof} />
          {/* chimney */}
          <Box i={0.6} j={-0.6} w={0.3} d={0.3} h={30} z={70} color="#a8705e" />
        </g>
      )}
      {stage >= 4 && (
        <g>
          <NeonText x={P(0, 1.1, 82)[0] - 4} y={P(0, 1.1, 82)[1] + 2} text="STUDIO" color="#ff4fd8" size={12} />
          <line x1={P(-0.7, 0, 100)[0]} y1={P(-0.7, 0, 100)[1]} x2={P(-0.7, 0, 128)[0]} y2={P(-0.7, 0, 128)[1]} stroke="#cfc6e6" strokeWidth={2} />
          <circle cx={P(-0.7, 0, 129)[0]} cy={P(-0.7, 0, 129)[1]} r={3} fill="#ff4f6f" className="blink" />
        </g>
      )}
      {stage >= 5 && (
        <g>
          <Box i={1.4} j={0.1} w={0.9} d={1} h={40} z={5} color="#3a2a5a" />
          <WinL i={1.4} j={1.1} u={0.12} v={12} w={0.66} h={24} fill="#ff7ad8" glow="#ff4fd8" />
          <WinR i={2.3} j={0.1} u={0.15} v={12} w={0.7} h={24} fill="#d86bff" glow="#b04fff" />
          <Box i={1.35} j={0.05} w={1} d={1.1} h={4} z={45} color="#2a1f44" />
          <Glow x={P(2, 1, 30)[0]} y={P(2, 1, 30)[1]} r={60} color="#ff4fd8" opacity={0.4} />
          <Beam x={P(-1.2, 1.4, 0)[0]} y={P(-1.2, 1.4, 0)[1]} len={120} angle={170} color="#ffd27a" className="sway" />
          <Beam x={P(1.4, 1.4, 0)[0]} y={P(1.4, 1.4, 0)[1]} len={120} angle={190} color="#ff8ad8" className="sway2" />
          <Sparkle x={P(1.8, 0.5, 70)[0]} y={P(1.8, 0.5, 70)[1]} className="twinkle" />
        </g>
      )}
    </g>
  );
}

// ------------------------------------------------------------------- ARENA
export function Arena({ stage }: { stage: number }) {
  const crowd = ['#ff4fb0', '#ffd27a', '#4fd1ff', '#b77bff', '#ffffff', '#3cf0b0'];
  return (
    <g>
      <ellipse cx={0} cy={6} rx={190} ry={96} fill={stage >= 1 ? '#3a2a6a' : '#3f6a4a'} stroke={stage >= 1 ? '#8a6ad6' : '#2e5a3a'} strokeWidth={3} />
      <ellipse cx={0} cy={4} rx={176} ry={88} fill={stage >= 1 ? '#2c1f55' : '#4b7a55'} />
      {stage === 0 && (
        <g>
          {[[-2, -1.5], [2, -1.5], [-2, 1.5], [2, 1.5]].map(([i, j], k) => {
            const [x, y] = P(i, j);
            return <g key={k}><line x1={x} y1={y} x2={x} y2={y - 16} stroke="#e8d6a0" strokeWidth={2.5} /><polygon points={`${x},${y - 16} ${x + 9},${y - 13} ${x},${y - 10}`} fill="#ff4fb0" /></g>;
          })}
          <polyline points={pts([P(-2, -1.5), P(2, -1.5), P(2, 1.5), P(-2, 1.5), P(-2, -1.5)])} fill="none" stroke="#e8d6a0" strokeDasharray="5 5" strokeWidth={1.5} />
          <Crate i={-0.4} j={-0.3} s={0.5} />
          <Crate i={0.2} j={-0.2} s={0.4} />
          <Rock x={60} y={30} />
        </g>
      )}
      {stage >= 3 && (
        <g>
          {[0, 1, 2, 3].map((k) => (
            <Box key={k} i={-2.6 + k * 0.05} j={-3.1 - k * 0.32} w={4.6} d={0.32} h={8 + k * 9} color="#4a3a7a" />
          ))}
          {Array.from({ length: 46 }).map((_, k) => {
            const row = k % 4;
            const col = Math.floor(k / 4);
            const [x, y] = P(-2.4 + col * 0.4, -3.0 - row * 0.32, 12 + row * 9);
            return <circle key={k} cx={x} cy={y - 2} r={2.6} fill={crowd[(k * 7) % crowd.length]} className={k % 5 === 0 ? 'bob' : undefined} />;
          })}
        </g>
      )}
      {stage >= 1 && (
        <g>
          <Box i={-2.4} j={-1.6} w={1.3} d={3.2} h={18} color="#2a1a4a" top="#5a3a9a" />
          <polygon points={pts([P(-1.1, -1.6, 18), P(-1.1, 1.6, 18), P(-0.9, 1.6, 2), P(-0.9, -1.6, 2)])} fill="#1a1030" />
          {/* stage steps */}
          <Box i={-1.1} j={-0.3} w={0.3} d={0.6} h={9} color="#3a2a5a" />
        </g>
      )}
      {stage >= 4 && (
        <g>
          {[-2.3, 1.7].map((j) => (
            <g key={j}>
              <Box i={-2.5} j={j} w={0.2} d={0.6} h={4} z={20} color="#1a1030" />
              <polygon points={pts([P(-2.3, j, 26), P(-2.3, j + 0.6, 26), P(-2.3, j + 0.6, 78), P(-2.3, j, 78)])} fill="url(#ledgrad)" stroke="#0a0618" strokeWidth={2} className="led" />
            </g>
          ))}
        </g>
      )}
      {stage >= 2 && (
        <g>
          {[-1.6, 1.6].map((j) => (
            <line key={j} x1={P(-2.3, j, 18)[0]} y1={P(-2.3, j, 18)[1]} x2={P(-2.3, j, 92)[0]} y2={P(-2.3, j, 92)[1]} stroke="#9a90b8" strokeWidth={3} />
          ))}
          <polyline points={pts([P(-2.3, -1.6, 92), P(-2.3, 1.6, 92)])} stroke="#b8aed6" strokeWidth={4} fill="none" />
          <polyline points={pts([P(-2.3, -1.6, 86), P(-2.3, 1.6, 86)])} stroke="#7a70a0" strokeWidth={2} fill="none" strokeDasharray="4 3" />
          {[-1.2, -0.4, 0.4, 1.2].map((j, k) => {
            const [x, y] = P(-2.3, j, 88);
            return (
              <g key={j}>
                <Beam x={x} y={y} len={95} angle={-48 + k * 6} color={['#ff4fd8', '#4fd1ff', '#ffd27a', '#b77bff'][k]} className={k % 2 ? 'sway' : 'sway2'} />
                <circle cx={x} cy={y} r={3.5} fill="#fff" />
              </g>
            );
          })}
        </g>
      )}
      {stage >= 1 && (
        <g>
          {/* performer silhouette on stage */}
          <g transform={`translate(${P(-1.8, 0, 18)[0]},${P(-1.8, 0, 18)[1]})`}>
            <Glow x={0} y={-10} r={30} color="#ff9ad6" opacity={0.6} />
            <path d="M-3,0 L-2,-10 L-5,-18 Q0,-24 5,-18 L2,-10 L3,0 Z" fill="#120822" />
            <circle cx={0} cy={-22} r={3.6} fill="#120822" />
          </g>
        </g>
      )}
      {stage >= 5 && (
        <g>
          {[-1.4, 1.4].map((j) => {
            const [x, y] = P(-1.1, j, 18);
            return (
              <g key={j} transform={`translate(${x},${y})`}>
                <path className="flame" d="M0,0 C-8,-12 -4,-22 0,-34 C4,-22 8,-12 0,0 Z" fill="#ffb347" />
                <path className="flame2" d="M0,0 C-4,-8 -2,-14 0,-22 C2,-14 4,-8 0,0 Z" fill="#fff3b0" />
                <Glow x={0} y={-16} r={28} color="#ff7a3c" opacity={0.6} />
              </g>
            );
          })}
        </g>
      )}
      {stage >= 6 && (
        <g>
          <path d={`M${P(-2.8, -2.4)[0]},${P(-2.8, -2.4)[1] - 20} Q0,-200 ${P(2.6, 2.2)[0]},${P(2.6, 2.2)[1] - 20}`} fill="none" stroke="#e8e0ff" strokeWidth={5} />
          <path d={`M${P(-2.8, 2.2)[0]},${P(-2.8, 2.2)[1] - 10} Q0,-170 ${P(2.6, -2.4)[0]},${P(2.6, -2.4)[1] - 20}`} fill="none" stroke="#e8e0ff" strokeWidth={5} />
          <Beam x={-40} y={-150} len={170} angle={160} color="#b77bff" className="sway" />
          <Beam x={40} y={-150} len={170} angle={200} color="#ff4fd8" className="sway2" />
          <Sparkle x={0} y={-176} s={1.5} className="twinkle" />
        </g>
      )}
      {stage >= 3 && (
        <g>
          {[0, 1].map((k) => (
            <Box key={k} i={1.6 + k * 0.32} j={-1.6} w={0.32} d={3.2} h={6 + k * 7} color="#4a3a7a" />
          ))}
          {Array.from({ length: 16 }).map((_, k) => {
            const [x, y] = P(1.7 + (k % 2) * 0.32, -1.4 + Math.floor(k / 2) * 0.4, 10 + (k % 2) * 7);
            return <circle key={k} cx={x} cy={y - 2} r={2.6} fill={crowd[(k * 5) % crowd.length]} className={k % 4 === 0 ? 'bob' : undefined} />;
          })}
        </g>
      )}
    </g>
  );
}

// ------------------------------------------------------------------ MUSEUM
export function Museum({ stage }: { stage: number }) {
  const marble = '#efe8fa';
  const gold = '#ffcf5a';
  return (
    <g>
      <Slab w={4} d={3.4} color="#cdc3e6" />
      {stage === 0 && (
        <g>
          {[[-1.2, 1.2, 40], [-0.4, 1.2, 22], [0.4, 1.2, 50], [1.2, 1.2, 14]].map(([i, j, h], k) => (
            <Cyl key={k} i={i} j={j} r={0.14} h={h} z={5} color="#d8d0ea" />
          ))}
          <g transform={`translate(${P(0.6, 0, 6)[0]},${P(0.6, 0, 6)[1]}) rotate(-62)`}>
            <rect x={-6} y={-36} width={12} height={36} rx={4} fill="#cfc6e6" stroke="#7a6a9a" strokeWidth={0.8} />
          </g>
          <Rock x={-40} y={10} color="#b8aed0" />
          <Rock x={30} y={-14} s={0.8} color="#b8aed0" />
          <Crate i={-1.6} j={-1} />
        </g>
      )}
      {stage >= 1 && (
        <g>
          {stage >= 2 && (
            <g>
              <Box i={-1.8} j={0.4} w={1.4} d={1.2} h={40} z={5} color={marble} />
              {[0.15, 0.6].map((u) => (
                <WinL key={u} i={-1.8} j={1.6} u={u} v={10} w={0.38} h={22} fill="#ffb3e6" glow="#ff4fb0" />
              ))}
              {[0.2, 0.62].map((u) => (
                <g key={u}>
                  <circle cx={P(-1.8 + u + 0.19, 1.6, 25)[0]} cy={P(-1.8 + u + 0.19, 1.6, 25)[1]} r={2.5} fill="#3a1a4a" />
                  <path d={`M${P(-1.8 + u + 0.19, 1.6, 22)[0] - 4},${P(-1.8 + u + 0.19, 1.6, 12)[1]} l4,-10 l4,10 z`} fill="#3a1a4a" />
                </g>
              ))}
              <Box i={-1.85} j={0.35} w={1.5} d={1.3} h={4} z={45} color={gold} />
            </g>
          )}
          <Box i={-1} j={-1.2} w={2} d={2} h={64} z={5} color={marble} />
          <Box i={-1.1} j={0.8} w={2.2} d={0.5} h={4} z={5} color="#ddd4ee" />
          <Box i={-1.1} j={1.05} w={2.2} d={0.3} h={2} z={5} color="#e6def4" />
          {[-0.85, -0.3, 0.25, 0.8].map((i) => (
            <Cyl key={i} i={i + 0.05} j={1.05} r={0.1} h={50} z={9} color="#f6f0ff" />
          ))}
          <Box i={-1.1} j={0.85} w={2.2} d={0.45} h={6} z={59} color={marble} />
          <polygon points={pts([P(-1.1, 1.3, 65), P(1.1, 1.3, 65), P(0, 1.3, 84)])} fill="#f8f4ff" stroke="#8a7aaa" strokeWidth={0.8} />
          <polygon points={pts([P(-0.7, 1.3, 68), P(0.7, 1.3, 68), P(0, 1.3, 79)])} fill={gold} opacity={0.85} />
          <WinR i={1} j={-1.2} u={0.4} v={20} w={0.5} h={28} fill={LIT} glow="#ffcf5a" />
          <WinR i={1} j={-1.2} u={1.1} v={20} w={0.5} h={28} fill={LIT} glow="#ffcf5a" />
          <WinL i={-1} j={0.8} u={0.75} v={9} w={0.5} h={26} fill="#ffe3a0" />
        </g>
      )}
      {stage >= 3 && (
        <g>
          <Box i={1.1} j={-1.6} w={1.1} d={1.6} h={44} z={5} color={marble} />
          {[0.3, 0.95].map((u, k) => {
            const [x, y] = P(2.2, -1.6 + u + 0.25, 28);
            return (
              <g key={k}>
                <ellipse cx={x} cy={y} rx={9} ry={11} fill="#14101e" stroke={gold} strokeWidth={1.5} />
                <ellipse cx={x} cy={y} rx={3.5} ry={4.3} fill="#ff4fb0" />
              </g>
            );
          })}
          <Box i={1.05} j={-1.65} w={1.2} d={1.7} h={4} z={49} color={gold} />
        </g>
      )}
      {stage >= 4 && (
        <g>
          <Cyl i={0} j={-0.2} r={0.62} h={12} z={69} color={marble} />
          <Dome i={0} j={-0.2} r={0.62} z={81} color={gold} />
          <line x1={P(0, -0.2, 81)[0]} y1={P(0, -0.2, 81)[1] - 52} x2={P(0, -0.2, 81)[0]} y2={P(0, -0.2, 81)[1] - 74} stroke="#fff" strokeWidth={1.6} />
          <polygon className="flag" points={`${P(0, -0.2, 81)[0]},${P(0, -0.2, 81)[1] - 74} ${P(0, -0.2, 81)[0] + 14},${P(0, -0.2, 81)[1] - 70} ${P(0, -0.2, 81)[0]},${P(0, -0.2, 81)[1] - 66}`} fill="#ff4fb0" />
          <Glow x={P(0, -0.2, 100)[0]} y={P(0, -0.2, 100)[1]} r={70} color="#ffcf5a" opacity={0.3} />
          <Sparkle x={P(0, -0.2, 81)[0] - 14} y={P(0, -0.2, 81)[1] - 40} className="twinkle" />
        </g>
      )}
    </g>
  );
}

// --------------------------------------------------------------- BACKSTAGE
export function Backstage({ stage, wall = '#3b1a5c', sofa = '#ff4fb0', lights = '#ffd27a' }: { stage: number; wall?: string; sofa?: string; lights?: string }) {
  const body = stage === 0 ? '#7a7088' : '#ece6f6';
  return (
    <g>
      <Slab w={3.4} d={2.8} color="#b8aed0" />
      {stage >= 3 && (
        <g>
          <Box i={-0.2} j={0.8} w={1.8} d={0.9} h={4} z={5} color="#8a5a3a" top="#a8724a" />
          <polygon points={pts([P(-0.2, 0.8, 52), P(1.6, 0.8, 52), P(1.6, 1.9, 40), P(-0.2, 1.9, 40)])} fill={sofa} opacity={0.92} stroke={shade(sofa, -0.5)} strokeWidth={0.8} />
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <polygon key={k} points={pts([P(-0.2 + k * 0.3, 1.9, 40), P(-0.05 + k * 0.3, 1.9, 40), P(-0.12 + k * 0.3, 1.9, 34)])} fill={k % 2 ? '#fff' : sofa} />
          ))}
          <Box i={0.2} j={1.1} w={1} d={0.4} h={8} z={9} color={sofa} />
          <Box i={0.2} j={1.1} w={1} d={0.12} h={16} z={9} color={shade(sofa, -0.1)} />
        </g>
      )}
      <Box i={-1.4} j={-1} w={2.6} d={1.6} h={46} z={6} color={body} left={stage === 0 ? '#857a96' : '#f6f2fc'} right={stage === 0 ? '#6a6078' : '#cfc6e0'} />
      {/* trailer roof and wheels */}
      <Box i={-1.45} j={-1.05} w={2.7} d={1.7} h={4} z={52} color={stage === 0 ? '#5a5068' : '#cfc6e0'} />
      {[-1, 0.6].map((i) => {
        const [x, y] = P(i, 0.6, 8);
        return <circle key={i} cx={x} cy={y} r={7} fill="#1a1424" stroke="#4a4058" strokeWidth={2} />;
      })}
      {stage === 0 ? (
        <g>
          {[0, 1, 2].map((k) => (
            <polygon key={k} points={pts([P(-1.1 + k * 0.8, 0.6, 18), P(-0.5 + k * 0.8, 0.6, 30), P(-0.45 + k * 0.8, 0.6, 26), P(-1.05 + k * 0.8, 0.6, 14)])} fill="#9a7a5a" stroke="#5a4030" strokeWidth={0.8} />
          ))}
          <Rock x={-50} y={16} color="#7a8a6a" />
        </g>
      ) : (
        <g>
          <WinL i={-1.4} j={0.6} u={0.2} v={6} w={0.5} h={30} fill={wall} />
          <polygon points={pts([P(-1.05, 0.6, 26), P(-0.85, 0.6, 28), P(-1.0, 0.6, 22)])} fill={stage >= 1 ? '#ffd27a' : '#555'} />
          <WinL i={-1.4} j={0.6} u={1.0} v={18} w={1.3} h={18} fill={stage >= 2 ? '#ffe9c4' : DARK_WIN} glow={stage >= 2 ? lights : undefined} />
          <WinR i={1.2} j={-1} u={0.3} v={18} w={1} h={18} fill={stage >= 2 ? '#ffe9c4' : DARK_WIN} glow={stage >= 2 ? lights : undefined} />
          {stage >= 2 &&
            Array.from({ length: 9 }).map((_, k) => {
              const [x, y] = P(-0.4 + k * 0.16, 0.6, 38);
              return <circle key={k} cx={x} cy={y} r={2} fill={lights} className={k % 3 === 0 ? 'blink' : undefined} />;
            })}
          <polygon points={pts([P(-1.3, 0.6, 44), P(1.1, 0.6, 44), P(1.1, 0.6, 40), P(-1.3, 0.6, 40)])} fill="#ff4fb0" opacity={0.85} />
        </g>
      )}
      {stage >= 4 && (
        <g>
          {[0.25, 0.85].map((u) => {
            const [x, y] = P(1.2, -1 + u + 0.2, 32);
            return (
              <g key={u}>
                <ellipse cx={x} cy={y} rx={8} ry={10} fill="#ffcf5a" stroke="#8a5a00" strokeWidth={1} />
                <ellipse cx={x} cy={y} rx={3} ry={3.6} fill="#fff4c8" />
              </g>
            );
          })}
          <path d={`M${P(-1.6, 1.6, 50)[0]},${P(-1.6, 1.6, 50)[1]} Q${P(0, 2.2, 40)[0]},${P(0, 2.2, 40)[1] + 10} ${P(1.6, 1.6, 50)[0]},${P(1.6, 1.6, 50)[1]}`} stroke="#3a2a4a" strokeWidth={1} fill="none" />
          {Array.from({ length: 8 }).map((_, k) => {
            const t = (k + 0.5) / 8;
            const x0 = P(-1.6, 1.6, 50)[0];
            const x1 = P(1.6, 1.6, 50)[0];
            const y0 = P(-1.6, 1.6, 50)[1];
            const cy = P(0, 2.2, 40)[1] + 10;
            const x = x0 + (x1 - x0) * t;
            const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y0;
            return <circle key={k} cx={x} cy={y + 2} r={2.4} fill={['#ff4fb0', '#ffd27a', '#4fd1ff'][k % 3]} className="blink" style={{ animationDelay: `${k * 0.2}s` }} />;
          })}
        </g>
      )}
    </g>
  );
}

// ------------------------------------------------------------------- VAULT
export function Vault({ stage }: { stage: number }) {
  const stone = '#6a5a8a';
  const door = stage >= 3 ? '#ffcf5a' : '#8a8aa0';
  const [dx, dy] = P(-0.1, 1.0, 30);
  return (
    <g>
      <path d="M-120,30 Q-110,-60 -20,-80 Q60,-90 110,-30 Q130,10 100,40 Z" fill="#3e5a4a" stroke="#2a3a32" strokeWidth={2} />
      <path d="M-100,24 Q-90,-40 -20,-62 Q50,-70 92,-24 Z" fill="#4b6e58" opacity={0.8} />
      <Box i={-1.1} j={-0.8} w={2.2} d={1.8} h={62} z={0} color={stone} />
      <Box i={-1.2} j={-0.9} w={2.4} d={2} h={8} z={62} color={shade(stone, 0.15)} />
      <ellipse cx={dx} cy={dy} rx={24} ry={28} fill="#1a1426" />
      <ellipse cx={dx + (stage >= 1 ? -6 : 0)} cy={dy} rx={21} ry={25} fill={door} stroke={shade(door, -0.5)} strokeWidth={2} />
      {[0, 60, 120].map((a) => (
        <line key={a} x1={dx - 12} y1={dy} x2={dx + 12} y2={dy} stroke={shade(door, -0.45)} strokeWidth={2.5} transform={`rotate(${a} ${dx} ${dy})`} />
      ))}
      <circle cx={dx} cy={dy} r={5} fill={shade(door, 0.3)} stroke={shade(door, -0.5)} />
      {stage === 0 && (
        <g stroke="#b0a8c0" strokeWidth={3} strokeLinecap="round">
          <line x1={dx - 26} y1={dy - 24} x2={dx + 26} y2={dy + 24} strokeDasharray="5 3" />
          <line x1={dx + 26} y1={dy - 24} x2={dx - 26} y2={dy + 24} strokeDasharray="5 3" />
          <rect x={dx - 6} y={dy - 6} width={12} height={12} rx={2} fill="#8a8098" stroke="none" />
        </g>
      )}
      {stage >= 1 && <Glow x={dx + 18} y={dy} r={40} color="#ffe9a0" opacity={0.7} className="flicker" />}
      {stage >= 2 &&
        [0.2, 1.1].map((u) => <WinR key={u} i={1.1} j={-0.8} u={u} v={26} w={0.5} h={22} fill={LIT} glow="#ffcf5a" />)}
      {stage >= 3 && (
        <g>
          <Glow x={dx} y={dy} r={60} color="#ffcf5a" opacity={0.5} />
          <Sparkle x={dx - 20} y={dy - 30} className="twinkle" />
          <Sparkle x={dx + 22} y={dy - 10} s={0.7} className="twinkle" />
        </g>
      )}
    </g>
  );
}

// ---------------------------------------------------------------- FESTIVAL
export function Festival({ stage }: { stage: number }) {
  const tents: [number, number, string][] = [[-1.4, 0.6, '#ff4fb0'], [-0.2, 1.4, '#8f5bff'], [1.0, 0.8, '#ffcf5a']];
  return (
    <g>
      <ellipse cx={0} cy={10} rx={150} ry={74} fill="#4f8a5a" />
      {Array.from({ length: 30 }).map((_, k) => (
        <circle key={k} cx={Math.cos(k * 2.4) * (40 + (k * 13) % 90)} cy={10 + Math.sin(k * 2.4) * (20 + (k * 7) % 45)} r={2.2} fill={['#ffd1f0', '#fff', '#ffe066'][k % 3]} />
      ))}
      {stage === 0 && (
        <g>
          {[[-1, -0.5], [0.8, -0.8], [0, 1]].map(([i, j], k) => {
            const [x, y] = P(i, j);
            return <g key={k}><line x1={x} y1={y} x2={x} y2={y - 26} stroke="#e8d6a0" strokeWidth={2.5} /><polygon points={`${x},${y - 26} ${x + 14},${y - 21} ${x},${y - 16}`} fill={['#ff4fb0', '#ffcf5a', '#8f5bff'][k]} className="flag" /></g>;
          })}
          <Crate i={0.4} j={0.3} s={0.45} />
        </g>
      )}
      {stage >= 2 && (
        <g transform={`translate(${P(-1.4, -1.6, 0)[0]},${P(-1.4, -1.6, 0)[1]})`}>
          <line x1={-22} y1={0} x2={0} y2={-76} stroke="#d8d0ea" strokeWidth={3} />
          <line x1={22} y1={0} x2={0} y2={-76} stroke="#d8d0ea" strokeWidth={3} />
          <g className="spin" style={{ transformOrigin: '0px -76px' }}>
            <circle cx={0} cy={-76} r={58} fill="none" stroke="#f0e8ff" strokeWidth={3} />
            <circle cx={0} cy={-76} r={50} fill="none" stroke="#ff4fb0" strokeWidth={1.5} />
            {Array.from({ length: 10 }).map((_, k) => {
              const a = (k / 10) * Math.PI * 2;
              return (
                <g key={k}>
                  <line x1={0} y1={-76} x2={Math.cos(a) * 58} y2={-76 + Math.sin(a) * 58} stroke="#d8d0ea" strokeWidth={1.4} />
                  <circle cx={Math.cos(a) * 58} cy={-76 + Math.sin(a) * 58} r={3} fill="#ffd27a" />
                </g>
              );
            })}
          </g>
          {Array.from({ length: 10 }).map((_, k) => (
            <g key={k} className="spin-cabin" style={{ transformOrigin: '0px -76px', animationDelay: `-${k * 1.2}s` }}>
              <rect x={-6} y={-76 + 58 - 4} width={12} height={10} rx={3} fill={['#ff4fb0', '#8f5bff', '#4fd1ff', '#ffcf5a'][k % 4]} />
            </g>
          ))}
          <circle cx={0} cy={-76} r={6} fill="#fff" />
        </g>
      )}
      {stage >= 1 &&
        tents.map(([i, j, c], k) => (
          <g key={k}>
            <Pyramid i={i - 0.45} j={j - 0.45} w={0.9} d={0.9} z={0} rh={60} color={c} />
            {[0.2, 0.5, 0.8].map((t) => (
              <line key={t} x1={P(i - 0.45 + 0.9 * t, j + 0.45)[0]} y1={P(i - 0.45 + 0.9 * t, j + 0.45)[1]} x2={P(i, j, 60)[0]} y2={P(i, j, 60)[1]} stroke="#fff" strokeWidth={4} opacity={0.6} />
            ))}
            <polygon points={pts([P(i - 0.12, j + 0.45), P(i + 0.12, j + 0.45), P(i, j + 0.45, 22)])} fill="#2a1030" />
            <line x1={P(i, j, 60)[0]} y1={P(i, j, 60)[1]} x2={P(i, j, 60)[0]} y2={P(i, j, 60)[1] - 14} stroke="#fff" strokeWidth={1.5} />
            <polygon className="flag" points={`${P(i, j, 60)[0]},${P(i, j, 60)[1] - 14} ${P(i, j, 60)[0] + 10},${P(i, j, 60)[1] - 11} ${P(i, j, 60)[0]},${P(i, j, 60)[1] - 8}`} fill="#fff" />
          </g>
        ))}
      {stage >= 3 && (
        <g>
          {[[-2, 1.6, 0.8, 2.2], [-2, 1.6, -2.4, -0.2], [0.8, 2.2, 2.0, -0.6]].map(([i0, j0, i1, j1], k) => {
            const a = P(i0, j0, 50);
            const b = P(i1, j1, 50);
            const mx = (a[0] + b[0]) / 2;
            const my = (a[1] + b[1]) / 2 + 22;
            return (
              <g key={k}>
                <line x1={a[0]} y1={a[1]} x2={a[0]} y2={a[1] + 50} stroke="#4a3a5a" strokeWidth={2} />
                <line x1={b[0]} y1={b[1]} x2={b[0]} y2={b[1] + 50} stroke="#4a3a5a" strokeWidth={2} />
                <path d={`M${a[0]},${a[1]} Q${mx},${my} ${b[0]},${b[1]}`} fill="none" stroke="#2a1a3a" strokeWidth={1} />
                {Array.from({ length: 9 }).map((_, q) => {
                  const t = (q + 1) / 10;
                  const x = (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * mx + t * t * b[0];
                  const y = (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * my + t * t * b[1];
                  return <circle key={q} cx={x} cy={y + 2} r={2.6} fill={['#ffd27a', '#ff4fb0', '#4fd1ff'][q % 3]} className="blink" style={{ animationDelay: `${(q + k) * 0.17}s` }} />;
                })}
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
}

// ------------------------------------------------------------ ALBUM ISLANDS

export function FloatingIsland({ rx, ry, top, side, children, seed = 1 }: { rx: number; ry: number; top: string; side: string; children?: React.ReactNode; seed?: number }) {
  const id = `fi${seed}`;
  const bumps = Array.from({ length: 14 }).map((_, k) => {
    const a = (k / 14) * Math.PI * 2;
    const r = 1 + Math.sin(k * 3.1 + seed) * 0.06;
    return [Math.cos(a) * rx * r, Math.sin(a) * ry * r] as [number, number];
  });
  const d = `M${bumps.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L')} Z`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(side, 0.1)} />
          <stop offset="1" stopColor={shade(side, -0.6)} />
        </linearGradient>
      </defs>
      <path d={`M${-rx * 0.85},10 Q${-rx * 0.5},${ry * 2.2} 0,${ry * 3.1} Q${rx * 0.5},${ry * 2.2} ${rx * 0.85},10 Z`} fill={`url(#${id})`} />
      <path d={`M${-rx * 0.3},${ry * 2} L${-rx * 0.18},${ry * 3.6} L${-rx * 0.05},${ry * 2.4} Z`} fill={shade(side, -0.5)} />
      <path d={`M${rx * 0.25},${ry * 2.1} L${rx * 0.38},${ry * 3.2} L${rx * 0.45},${ry * 1.9} Z`} fill={shade(side, -0.45)} />
      <g transform="translate(0,14)">
        <path d={d} fill={shade(side, -0.2)} />
      </g>
      <path d={d} fill={top} stroke={shade(top, -0.35)} strokeWidth={1.5} />
      <path d={d} fill={shade(top, 0.15)} transform={`translate(${-rx * 0.08},${-ry * 0.1}) scale(0.8)`} opacity={0.6} />
      {children}
    </g>
  );
}

function Barn({ p }: { p: AlbumWorld['palette'] }) {
  return (
    <g>
      <Glow x={60} y={-110} r={60} color={p.glow} opacity={0.8} />
      <circle cx={60} cy={-110} r={20} fill={p.glow} />
      <Box i={-0.9} j={-0.6} w={1.6} d={1.2} h={44} color="#c8453a" />
      <Gable i={-0.9} j={-0.6} w={1.6} d={1.2} z={44} rh={26} color="#6b3b2a" />
      <WinL i={-0.9} j={0.6} u={0.55} v={0} w={0.5} h={28} fill="#f4e6c8" />
      <polyline points={pts([P(-0.35, 0.6, 0), P(0.15, 0.6, 28)])} stroke="#c8453a" strokeWidth={2} />
      <polyline points={pts([P(0.15, 0.6, 0), P(-0.35, 0.6, 28)])} stroke="#c8453a" strokeWidth={2} />
      <Cyl i={1.2} j={-0.6} r={0.3} h={62} color="#d8cfc0" />
      <Dome i={1.2} j={-0.6} r={0.3} z={62} color="#9aa0b0" />
      {[0, 1, 2].map((k) => <circle key={k} cx={-60 + k * 14} cy={30 + (k % 2) * 6} r={7} fill="#e8c86a" stroke="#a8863a" />)}
    </g>
  );
}

function City({ p }: { p: AlbumWorld['palette'] }) {
  const towers: [number, number, number][] = [[-1.2, -0.6, 90], [-0.3, -1.0, 130], [0.5, -0.4, 70], [-0.6, 0.4, 56], [0.9, -1.1, 100]];
  return (
    <g>
      {towers.map(([i, j, h], k) => (
        <g key={k}>
          <Box i={i} j={j} w={0.6} d={0.6} h={h} color={shade(p.ground, 0.1)} />
          {Array.from({ length: Math.floor(h / 14) }).map((_, r) =>
            [0.1, 0.35].map((u) => (
              <WinL key={`${r}-${u}`} i={i} j={j + 0.6} u={u} v={6 + r * 14} w={0.15} h={7} fill={(r + k) % 3 === 0 ? p.glow : (r + k) % 3 === 1 ? p.accent : '#2a2a50'} />
            )),
          )}
          {k === 1 && <NeonText x={P(i + 0.3, j + 0.3, h + 12)[0]} y={P(i + 0.3, j + 0.3, h + 12)[1]} text="LIVE" color={p.glow} size={10} />}
        </g>
      ))}
      <Glow x={0} y={-40} r={110} color={p.glow} opacity={0.3} />
    </g>
  );
}

function FestivalIsle({ p }: { p: AlbumWorld['palette'] }) {
  return (
    <g>
      {[[-0.8, -0.4, p.accent], [0.4, -0.6, p.glow], [0, 0.5, '#ffffff']].map(([i, j, c], k) => (
        <Pyramid key={k} i={(i as number) - 0.4} j={(j as number) - 0.4} w={0.8} d={0.8} z={0} rh={56} color={c as string} />
      ))}
      {Array.from({ length: 22 }).map((_, k) => (
        <circle key={k} cx={Math.cos(k * 1.9) * (40 + (k * 11) % 50)} cy={10 + Math.sin(k * 1.9) * (14 + (k * 5) % 22)} r={4} fill={[p.accent, p.glow, '#ffffff'][k % 3]} />
      ))}
      <path d="M-20,-70 C-32,-86 -8,-92 -20,-74 C-30,-60 -10,-58 -20,-70 Z" fill={p.accent} />
    </g>
  );
}

function GoldArena({ p }: { p: AlbumWorld['palette'] }) {
  return (
    <g>
      <Cyl i={0} j={0} r={1.2} h={40} color={p.accent} />
      {Array.from({ length: 10 }).map((_, k) => {
        const a = Math.PI * (0.05 + (k / 9) * 0.9);
        const [x, y] = [Math.cos(a) * 52, Math.sin(a) * 26 - 10];
        return <rect key={k} x={x - 3} y={y - 22} width={6} height={24} rx={2} fill={shade(p.accent, 0.4)} opacity={0.9} />;
      })}
      <Dome i={0} j={0} r={1.1} z={40} color={p.accent} />
      <Glow x={0} y={-80} r={90} color={p.glow} opacity={0.5} />
      <Sparkle x={-26} y={-90} className="twinkle" />
      <Sparkle x={30} y={-70} s={0.7} className="twinkle" />
    </g>
  );
}

function Observatory({ p }: { p: AlbumWorld['palette'] }) {
  return (
    <g>
      <g transform="translate(0,-150)">
        <circle cx={0} cy={0} r={30} fill="#000" />
        <circle cx={0} cy={0} r={31} fill="none" stroke={p.glow} strokeWidth={3} className="corona" />
        <Glow x={0} y={0} r={70} color={p.glow} opacity={0.55} />
      </g>
      <Cyl i={0} j={0} r={0.75} h={46} color={shade(p.ground, 0.3)} />
      <Dome i={0} j={0} r={0.75} z={46} color="#d8d4f0" />
      <polygon points={pts([P(-0.08, 0, 50), P(0.08, 0, 50), P(0.08, 0, 98), P(-0.08, 0, 98)])} fill="#140a2a" />
      <line x1={0} y1={-70} x2={26} y2={-108} stroke="#b8b0d8" strokeWidth={6} strokeLinecap="round" />
      {Array.from({ length: 8 }).map((_, k) => <Sparkle key={k} x={Math.cos(k * 1.3) * 90} y={-60 + Math.sin(k * 2.1) * 60} s={0.5} color={p.glow} className="twinkle" />)}
    </g>
  );
}

export function AlbumIsland({ album, unlocked, index }: { album: AlbumWorld; unlocked: boolean; index: number }) {
  const p = album.palette;
  const Arch: Record<Architecture, (props: { p: AlbumWorld['palette'] }) => React.ReactElement> = {
    barn: Barn,
    city: City,
    festival: FestivalIsle,
    goldarena: GoldArena,
    observatory: Observatory,
  };
  const A = Arch[album.architecture];
  return (
    <g className={unlocked ? 'float' : 'float slow'} style={{ animationDelay: `${index * -1.3}s` }}>
      <Glow x={0} y={0} r={170} color={p.accent} opacity={unlocked ? 0.25 : 0.08} />
      <g opacity={unlocked ? 1 : 0.55} style={unlocked ? undefined : { filter: 'saturate(0.25) brightness(0.55)' }}>
        <FloatingIsland rx={120} ry={56} top={p.ground} side={p.groundSide} seed={index + 3}>
          <A p={p} />
        </FloatingIsland>
      </g>
      {!unlocked && (
        <g>
          {[[-70, -10, 50], [10, -40, 64], [70, 0, 46], [-20, 20, 40]].map(([x, y, r], k) => (
            <ellipse key={k} cx={x} cy={y} rx={r} ry={r * 0.55} fill="#c8bce6" opacity={0.28} className="drift" style={{ animationDelay: `${k * -2}s` }} />
          ))}
        </g>
      )}
    </g>
  );
}

export const BUILDINGS = { studio: Studio, arena: Arena, museum: Museum, backstage: Backstage, vault: Vault, festival: Festival };

export function TileDecor({ fill }: { fill: string }) {
  return <Tile i={-0.5} j={-0.5} w={1} d={1} fill={fill} />;
}
