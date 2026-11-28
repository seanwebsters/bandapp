import { useEffect, useMemo, useRef, useState } from 'react';
import { startAmbient } from '../audio/audio';
import { AlbumIsland, BUILDINGS } from '../art/buildings';
import { Glow, Lamp, Pine, Rock, shade, Sparkle, Tree } from '../art/iso';
import type { LocationId } from '../artists/types';
import { LOCATIONS } from '../state/content';
import { BackstageArt } from './Location';
import {
  activeQuests, claimQuest, currentLevel, getState, levelsCompleted, locationUnlocked, nextUnlockableAlbum, toast, useArtist, useGame,
} from '../state/store';
import { I, StarIcon } from '../ui/icons';
import { Btn, Logo, Progress, Resources } from '../ui/kit';
import { push } from '../ui/nav';

export const MAP_W = 1500;
export const MAP_H = 1800;

const LOC_POS: Record<LocationId, [number, number]> = {
  studio: [560, 1140],
  museum: [975, 1085],
  arena: [760, 830],
  backstage: [410, 930],
  vault: [1090, 860],
  festival: [800, 1270],
};
const ALBUM_POS: [number, number][] = [
  [230, 1440],
  [1290, 1470],
  [190, 640],
  [1310, 610],
  [750, 330],
];

let camera: { x: number; y: number; z: number } | null = null;

function seeded(n: number) {
  let s = n;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function islandPath(cx: number, cy: number, rx: number, ry: number, seed: number) {
  const r = seeded(seed);
  const n = 28;
  const ptsArr: [number, number][] = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const m = 1 + (r() - 0.5) * 0.09 + Math.sin(a * 3 + 1) * 0.04;
    ptsArr.push([cx + Math.cos(a) * rx * m, cy + Math.sin(a) * ry * m]);
  }
  let d = `M${ptsArr[0][0]},${ptsArr[0][1]}`;
  for (let k = 0; k < n; k++) {
    const p0 = ptsArr[k];
    const p1 = ptsArr[(k + 1) % n];
    const mx = (p0[0] + p1[0]) / 2;
    const my = (p0[1] + p1[1]) / 2;
    d += ` Q${p0[0]},${p0[1]} ${mx},${my}`;
  }
  return `${d} Z`;
}

const PATHS: [LocationId, LocationId][] = [
  ['studio', 'festival'],
  ['studio', 'backstage'],
  ['studio', 'museum'],
  ['museum', 'vault'],
  ['backstage', 'arena'],
  ['arena', 'vault'],
  ['festival', 'museum'],
  ['studio', 'arena'],
];

function curve(a: [number, number], b: [number, number], bend = 0.18) {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return `M${a[0]},${a[1] + 30} Q${mx - dy * bend},${my + dx * bend * 0.5 + 30} ${b[0]},${b[1] + 30}`;
}

export function World() {
  const artist = useArtist();
  const s = useGame((x) => x);
  const wrap = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean; pinch?: number; z0?: number } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const moved = useRef(false);
  const [cam, setCam] = useState(() => camera ?? { x: 0, y: 0, z: 0 });
  const [questsOpen, setQuestsOpen] = useState(false);
  const w = artist.world;

  useEffect(() => {
    startAmbient(artist.albums[0].music);
  }, [artist]);

  // Initial camera: centred on the studio.
  useEffect(() => {
    if (camera || !wrap.current) return;
    const vw = wrap.current.clientWidth;
    const vh = wrap.current.clientHeight;
    const z = Math.max(0.5, Math.min(0.8, vw / 640));
    const c = clampCam({ x: vw / 2 - LOC_POS.studio[0] * z - 60 * z, y: vh * 0.55 - LOC_POS.studio[1] * z, z }, vw, vh);
    setCam(c);
  }, []);
  useEffect(() => {
    if (cam.z) camera = cam;
  }, [cam]);

  function clampCam(c: { x: number; y: number; z: number }, vw: number, vh: number) {
    const z = Math.max(0.36, Math.min(1.2, c.z));
    const minX = vw - MAP_W * z;
    const minY = vh - MAP_H * z;
    return { z, x: Math.min(0, Math.max(minX, c.x)), y: Math.min(80, Math.max(minY - 80, c.y)) };
  }

  const onDown = (e: React.PointerEvent) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    moved.current = false;
    if (pointers.current.size === 2) {
      const [p1, p2] = [...pointers.current.values()];
      drag.current = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2, cx: cam.x, cy: cam.y, moved: true, pinch: Math.hypot(p1.x - p2.x, p1.y - p2.y), z0: cam.z };
    } else {
      drag.current = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false };
    }
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current || !wrap.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const vw = wrap.current.clientWidth;
    const vh = wrap.current.clientHeight;
    const d = drag.current;
    if (d.pinch && pointers.current.size >= 2) {
      const [p1, p2] = [...pointers.current.values()];
      const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      const z = Math.max(0.36, Math.min(1.2, d.z0! * (dist / d.pinch)));
      const rect = wrap.current.getBoundingClientRect();
      const mx = d.x - rect.left;
      const my = d.y - rect.top;
      const wx = (mx - d.cx) / d.z0!;
      const wy = (my - d.cy) / d.z0!;
      setCam(clampCam({ z, x: mx - wx * z, y: my - wy * z }, vw, vh));
      moved.current = true;
      return;
    }
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 8) {
      d.moved = true;
      moved.current = true;
    }
    if (d.moved) setCam((c) => clampCam({ ...c, x: d.cx + dx, y: d.cy + dy }, vw, vh));
  };
  const onUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) drag.current = null;
    else if (pointers.current.size === 1) {
      const [p] = [...pointers.current.values()];
      drag.current = { x: p.x, y: p.y, cx: cam.x, cy: cam.y, moved: true };
    }
  };
  const onWheel = (e: React.WheelEvent) => {
    if (!wrap.current) return;
    const rect = wrap.current.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const z = Math.max(0.36, Math.min(1.2, cam.z * (e.deltaY < 0 ? 1.1 : 0.9)));
    const wx = (mx - cam.x) / cam.z;
    const wy = (my - cam.y) / cam.z;
    setCam(clampCam({ z, x: mx - wx * z, y: my - wy * z }, wrap.current.clientWidth, wrap.current.clientHeight));
  };

  const tapLocation = (id: LocationId) => {
    if (moved.current) return;
    const def = LOCATIONS.find((l) => l.id === id)!;
    if (!locationUnlocked(getState(), id)) {
      toast(`${w.locationNames[id]} unlocks after level ${def.unlockLevel}`, 'plain');
      return;
    }
    push({ kind: 'location', id });
  };
  const tapAlbum = (i: number) => {
    if (moved.current) return;
    push({ kind: 'album', index: i });
  };

  // Decorations (deterministic)
  const decor = useMemo(() => {
    const r = seeded(7);
    const trees: { x: number; y: number; s: number; k: number; pine: boolean }[] = [];
    let guard = 0;
    while (trees.length < 46 && guard++ < 2000) {
      const a = r() * Math.PI * 2;
      const rad = Math.sqrt(r());
      const x = 750 + Math.cos(a) * 560 * rad;
      const y = 990 + Math.sin(a) * 300 * rad;
      const near = Object.values(LOC_POS).some(([lx, ly]) => Math.hypot((x - lx) / 1, (y - ly - 10) * 1.8) < 190);
      if (near) continue;
      if (trees.some((t) => Math.hypot(t.x - x, (t.y - y) * 1.6) < 46)) continue;
      trees.push({ x, y, s: 0.85 + r() * 0.5, k: Math.floor(r() * 3), pine: r() < 0.22 });
    }
    const flowers = Array.from({ length: 160 }).map(() => {
      const a = r() * Math.PI * 2;
      const rad = Math.sqrt(r());
      return { x: 750 + Math.cos(a) * 570 * rad, y: 990 + Math.sin(a) * 305 * rad, c: Math.floor(r() * 3) };
    });
    const stars = Array.from({ length: 140 }).map(() => ({ x: r() * MAP_W, y: r() * MAP_H, r: r() * 1.6 + 0.3, o: r() * 0.8 + 0.2, d: r() * 4 }));
    return { trees, flowers, stars };
  }, []);

  const lvl = currentLevel(s);
  const quests = activeQuests(s, artist, 3);
  const nextAlbum = nextUnlockableAlbum(s);

  // Draw order by y.
  const drawables: { y: number; el: React.ReactNode }[] = [];
  decor.trees.forEach((t, k) =>
    drawables.push({ y: t.y, el: t.pine ? <Pine key={`t${k}`} x={t.x} y={t.y} s={t.s} color={shade(w.groundTop, -0.25)} /> : <Tree key={`t${k}`} x={t.x} y={t.y} s={t.s} colors={w.blossom} seed={t.k} /> }),
  );
  LOCATIONS.forEach((def) => {
    const [x, y] = LOC_POS[def.id];
    const unlocked = locationUnlocked(s, def.id);
    const stage = s.locations[def.id];
    const B = BUILDINGS[def.id];
    const next = def.tasks[stage];
    const canBuild = unlocked && next && s.stars >= next.cost;
    drawables.push({
      y,
      el: (
        <g key={def.id} transform={`translate(${x},${y})`} className={`loc ${unlocked ? '' : 'locked'}`} onClick={() => tapLocation(def.id)}>
          <ellipse cx={0} cy={0} rx={170} ry={95} fill="transparent" />
          <g style={unlocked ? undefined : { filter: 'saturate(0.2) brightness(0.6)' }}>
            {def.id === 'backstage' ? (
              <BackstageArt stage={stage} />
            ) : (
              <B stage={stage} />
            )}
          </g>
          {!unlocked && (
            <g>
              {[[-60, -40, 60], [30, -70, 70], [70, -20, 50]].map(([cx, cy, rr], k) => (
                <ellipse key={k} cx={cx} cy={cy} rx={rr} ry={rr * 0.55} fill="#d8ccf0" opacity={0.32} className="drift" style={{ animationDelay: `${k * -3}s` }} />
              ))}
            </g>
          )}
          <g transform="translate(0,-150)">
            <rect x={-105} y={-24} width={210} height={48} rx={24} fill="rgba(30,14,64,.86)" stroke="rgba(255,255,255,.4)" strokeWidth={2} />
            <text x={unlocked ? 0 : 12} y={8} textAnchor="middle" fontSize={24} fontWeight={700} fill="#fff">
              {w.locationNames[def.id]}
            </text>
            {!unlocked && (
              <g transform="translate(-88,-12) scale(1.3)">
                <rect x={0} y={7} width={16} height={12} rx={3} fill="#ffcf5a" />
                <path d="M3,8 V4 a5,5 0 0 1 10,0 V8" fill="none" stroke="#ffcf5a" strokeWidth={2.5} />
              </g>
            )}
          </g>
          {canBuild && (
            <g transform="translate(70,-170)" className="bounce">
              <circle r={22} fill="#ff4fb0" stroke="#fff" strokeWidth={3} />
              <path d="M0,-11 l3.2,6.8 7.4,.9 -5.5,5.1 1.5,7.3 -6.6,-3.7 -6.6,3.7 1.5,-7.3 -5.5,-5.1 7.4,-.9 z" fill="#ffd75a" />
            </g>
          )}
        </g>
      ),
    });
  });
  drawables.sort((a, b) => a.y - b.y);

  const islandD = islandPath(750, 990, 610, 330, 3);
  const z = cam.z || 0.5;

  return (
    <div className="world">
      <div
        className="map-viewport"
        ref={wrap}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onWheel={onWheel}
        style={{ background: `radial-gradient(ellipse at 50% 30%, ${w.sky[2]} 0%, ${w.sky[1]} 45%, ${w.sky[0]} 100%)` }}
      >
        <div ref={inner} className="map-inner" style={{ transform: `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${z})` }}>
          <svg width={MAP_W} height={MAP_H} viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="map-svg">
            <defs>
              <linearGradient id="ledgrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ff4fd8" />
                <stop offset=".5" stopColor="#8f5bff" />
                <stop offset="1" stopColor="#4fd1ff" />
              </linearGradient>
              <linearGradient id="coverSheen" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fff" />
                <stop offset=".5" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="grassG" cx=".5" cy=".45" r=".6">
                <stop offset="0" stopColor={shade(w.groundTop, 0.12)} />
                <stop offset=".7" stopColor={w.groundTop} />
                <stop offset="1" stopColor={w.groundTop2} />
              </radialGradient>
              <linearGradient id="cliffG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={shade(w.groundSide, 0.15)} />
                <stop offset="1" stopColor={shade(w.groundSide, -0.55)} />
              </linearGradient>
              <radialGradient id="mistG">
                <stop offset="0" stopColor={w.mist} stopOpacity=".55" />
                <stop offset="1" stopColor={w.mist} stopOpacity="0" />
              </radialGradient>
            </defs>
            {decor.stars.map((st, k) => (
              <circle key={k} cx={st.x} cy={st.y} r={st.r} fill="#fff" opacity={st.o} className={k % 4 === 0 ? 'twinkle' : undefined} style={{ animationDelay: `${st.d}s` }} />
            ))}
            <ellipse cx={750} cy={1050} rx={900} ry={560} fill="url(#mistG)" />
            {/* light bridges to album worlds */}
            {ALBUM_POS.map(([ax, ay], k) => {
              const open = s.albumsUnlocked[k];
              const [bx, by] = k === 4 ? LOC_POS.arena : k < 2 ? [k === 0 ? 420 : 1080, 1200] : [k === 2 ? 330 : 1170, 820];
              return (
                <path key={k} d={`M${bx},${by} Q${(ax + bx) / 2},${Math.min(ay, by) - 60} ${ax},${ay}`} fill="none" stroke={open ? artist.albums[k].palette.accent : '#8a7ab8'} strokeWidth={open ? 5 : 3} strokeDasharray={open ? '2 12' : '2 14'} strokeLinecap="round" opacity={open ? 0.9 : 0.35} className={open ? 'flow' : undefined} />
              );
            })}
            {ALBUM_POS.map(([ax, ay], k) => {
              const al = artist.albums[k];
              const open = s.albumsUnlocked[k];
              return (
                <g key={al.id} transform={`translate(${ax},${ay})`} onClick={() => tapAlbum(k)} className="loc">
                  <AlbumIsland album={al} unlocked={open} index={k} />
                  <g transform="translate(0,-175)">
                    <rect x={-118} y={-36} width={236} height={66} rx={22} fill="rgba(20,10,44,.85)" stroke={open ? al.palette.accent : 'rgba(255,255,255,.25)'} strokeWidth={2} />
                    <text x={0} y={-8} textAnchor="middle" fontSize={24} fontWeight={800} fill="#fff">{al.name}</text>
                    <text x={0} y={17} textAnchor="middle" fontSize={15} fontWeight={700} fill={open ? al.palette.glow : '#b9a8e6'} letterSpacing={1}>
                      {open ? `ALBUM WORLD · ${al.year}` : nextAlbum === k ? `UNLOCK · ★ ${al.unlockStars}` : 'LOCKED'}
                    </text>
                  </g>
                  {nextAlbum === k && (
                    <g transform="translate(96,-200)" className="bounce">
                      <circle r={18} fill="#ffcf5a" stroke="#fff" strokeWidth={3} />
                      <text y={6} textAnchor="middle" fontWeight={900} fontSize={18} fill="#5a2a00">!</text>
                    </g>
                  )}
                </g>
              );
            })}
            {/* main island */}
            <g transform="translate(0,70)">
              <path d={islandD} fill="url(#cliffG)" />
            </g>
            <path d={`M140,1000 Q160,1240 420,1380 Q750,1520 1080,1380 Q1340,1240 1360,1000`} fill="url(#cliffG)" opacity={0.9} />
            {[[380, 1360, 90], [700, 1440, 120], [1040, 1380, 80]].map(([x, y, h], k) => (
              <path key={k} d={`M${x - 50},${y} L${x},${y + h} L${x + 40},${y - 10} Z`} fill={shade(w.groundSide, -0.5)} />
            ))}
            <path d={islandD} fill="url(#grassG)" stroke={shade(w.groundTop2, -0.35)} strokeWidth={3} />
            <path d={islandPath(740, 975, 560, 290, 9)} fill={shade(w.groundTop, 0.06)} opacity={0.5} />
            {decor.flowers.map((f, k) => (
              <circle key={k} cx={f.x} cy={f.y} r={2.4} fill={w.blossom[f.c]} opacity={0.75} />
            ))}
            {/* paths */}
            {PATHS.map(([a, b], k) => (
              <g key={k}>
                <path d={curve(LOC_POS[a], LOC_POS[b])} stroke={shade(w.path, -0.35)} strokeWidth={34} fill="none" strokeLinecap="round" />
                <path d={curve(LOC_POS[a], LOC_POS[b])} stroke={w.path} strokeWidth={26} fill="none" strokeLinecap="round" />
                <path d={curve(LOC_POS[a], LOC_POS[b])} stroke="#fff" strokeOpacity={0.35} strokeWidth={3} strokeDasharray="1 18" fill="none" strokeLinecap="round" />
              </g>
            ))}
            {/* pond */}
            <ellipse cx={1180} cy={1080} rx={70} ry={30} fill="#3a2a8a" stroke={shade(w.groundTop2, -0.3)} strokeWidth={4} />
            <ellipse cx={1170} cy={1074} rx={40} ry={12} fill="#8f7bff" opacity={0.45} />
            <Glow x={1180} y={1080} r={90} color={w.mist} opacity={0.35} />
            {[[650, 1020], [860, 1180], [480, 1050], [1000, 950], [620, 920], [890, 980], [700, 1210]].map(([x, y], k) => <Lamp key={k} x={x} y={y} />)}
            {[[300, 1050], [1230, 930], [560, 1290], [1090, 1230]].map(([x, y], k) => <Rock key={k} x={x} y={y} s={1.4} />)}
            {drawables.map((d) => d.el)}
            <Sparkle x={760} y={600} s={1.2} className="twinkle" />
          </svg>
        </div>
      </div>

      <div className="world-top">
        <Resources onShop={() => push({ kind: 'shop' })} />
        <div className="world-title">
          <Logo size={0.8} />
          <div className="world-sub">{w.title}</div>
        </div>
      </div>

      <div className="world-side">
        <button className="side-btn" onClick={() => push({ kind: 'shop' })} aria-label="Shop">
          <I.shop size={24} />
          <span>Shop</span>
        </button>
        <button className="side-btn gold" onClick={() => push({ kind: 'pass' })} aria-label={artist.fanPassName}>
          <I.crown size={24} />
          <span>Pass</span>
        </button>
        {locationUnlocked(s, 'vault') && (
          <button className="side-btn" onClick={() => push({ kind: 'vault' })} aria-label="Vault">
            <I.vault size={24} />
            <span>Vault</span>
          </button>
        )}
      </div>

      <div className={`quest-card ${questsOpen ? 'open' : ''}`}>
        <button className="quest-head" onClick={() => setQuestsOpen((o) => !o)}>
          <span className="quest-badge">{quests.filter((q) => q.done).length || quests.length}</span>
          Quests
          <I.chevron size={14} style={{ transform: questsOpen ? 'rotate(90deg)' : 'rotate(-90deg)', transition: 'transform .2s' }} />
        </button>
        {(questsOpen ? quests : quests.slice(0, 1)).map((q) => (
          <div key={q.id} className={`quest ${q.done ? 'done' : ''}`}>
            <div className="quest-title">{q.title}</div>
            {q.done ? (
              <Btn size="sm" tone="gold" onClick={() => claimQuest(q.id)}>
                Claim
              </Btn>
            ) : (
              <Progress value={q.have} max={q.need} tone="pink" label={`${q.have}/${q.need}`} />
            )}
          </div>
        ))}
        {!quests.length && <div className="quest-title">All quests complete. Legend.</div>}
      </div>

      <div className="world-play">
        <Btn tone="green" size="lg" onClick={() => push({ kind: 'level', n: lvl })} className="play-cta">
          <span className="play-cta-small">{levelsCompleted(s) >= 40 ? 'Replay' : 'Play'}</span>
          <span>Level {lvl}</span>
        </Btn>
        <div className="star-hint">
          <StarIcon size={18} /> Spend stars to build the world
        </div>
      </div>
    </div>
  );
}
