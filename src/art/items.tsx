/**
 * Procedural collectible artwork: album covers, outfits, records, instruments,
 * posters, awards, photographs and tickets — all generated from the item seed
 * and its album palette.
 */
import type { AlbumMotif, AlbumPalette, AlbumWorld, ItemDef } from '../artists/types';
import { SafeImg } from '../ui/SafeImg';
import { shade } from './iso';

function rnd(seed: number) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function CoverArt({ cover, ...rest }: { cover?: string; motif: AlbumMotif; p: AlbumPalette; title?: string; seed?: number; size?: number }) {
  const size = rest.size ?? 120;
  return <SafeImg src={cover} alt={rest.title ?? ''} style={{ width: size, height: size, objectFit: 'cover', display: 'block' }} fallback={<CoverSvg {...rest} />} />;
}

function CoverSvg({ motif, p, title, seed = 1, size = 120 }: { motif: AlbumMotif; p: AlbumPalette; title?: string; seed?: number; size?: number }) {
  const id = `cv${motif}${seed}`;
  const r = rnd(seed);
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ display: 'block' }}>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sky[0]} />
          <stop offset="1" stopColor={p.sky[1]} />
        </linearGradient>
        <radialGradient id={`${id}g`}>
          <stop offset="0" stopColor={p.glow} />
          <stop offset="1" stopColor={p.glow} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#${id}s)`} />
      {motif === 'sunrise' && (
        <g>
          <circle cx="50" cy="62" r="40" fill={`url(#${id}g)`} />
          <circle cx="50" cy="64" r="18" fill={p.glow} />
          {Array.from({ length: 9 }).map((_, k) => (
            <line key={k} x1="50" y1="64" x2={50 + Math.cos(Math.PI + (k * Math.PI) / 8) * 48} y2={64 + Math.sin(Math.PI + (k * Math.PI) / 8) * 48} stroke={p.glow} strokeWidth="1" opacity=".5" />
          ))}
          <path d="M0,70 Q25,58 50,68 T100,64 L100,100 L0,100 Z" fill={p.ground} />
          <path d="M0,80 Q30,70 60,80 T100,78 L100,100 L0,100 Z" fill={shade(p.ground, -0.25)} />
        </g>
      )}
      {motif === 'skyline' && (
        <g>
          {Array.from({ length: 30 }).map((_, k) => <circle key={k} cx={r() * 100} cy={r() * 45} r={r() * 0.8 + 0.2} fill="#fff" opacity={r()} />)}
          <circle cx="72" cy="22" r="9" fill={p.glow} opacity=".9" />
          {Array.from({ length: 11 }).map((_, k) => {
            const h = 25 + r() * 45;
            return (
              <g key={k}>
                <rect x={k * 9.2 - 2} y={100 - h} width="9" height={h} fill={shade(p.deep, 0.15 + (k % 3) * 0.06)} />
                {Array.from({ length: Math.floor(h / 7) }).map((_, q) => (
                  <rect key={q} x={k * 9.2} y={100 - h + 3 + q * 7} width="2" height="2.4" fill={r() > 0.55 ? p.glow : p.accent} opacity={r() > 0.4 ? 0.9 : 0.15} />
                ))}
              </g>
            );
          })}
          <rect x="0" y="92" width="100" height="8" fill={p.accent} opacity=".25" />
        </g>
      )}
      {motif === 'flowers' && (
        <g>
          <circle cx="50" cy="45" r="34" fill={`url(#${id}g)`} />
          <path d="M50,72 C20,50 28,24 50,38 C72,24 80,50 50,72 Z" fill={p.accent} />
          {Array.from({ length: 16 }).map((_, k) => {
            const x = r() * 100;
            const y = 62 + r() * 36;
            const c = [p.accent, p.glow, '#fff'][k % 3];
            return (
              <g key={k} transform={`translate(${x},${y})`}>
                {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-3" rx="2" ry="3.4" fill={c} transform={`rotate(${a})`} />)}
                <circle r="1.4" fill={p.deep} />
              </g>
            );
          })}
        </g>
      )}
      {motif === 'rays' && (
        <g>
          {Array.from({ length: 18 }).map((_, k) => (
            <polygon key={k} points={`50,55 ${50 + Math.cos((k * Math.PI) / 9) * 80},${55 + Math.sin((k * Math.PI) / 9) * 80} ${50 + Math.cos((k * Math.PI) / 9 + 0.09) * 80},${55 + Math.sin((k * Math.PI) / 9 + 0.09) * 80}`} fill={p.glow} opacity=".35" />
          ))}
          <circle cx="50" cy="55" r="26" fill={`url(#${id}g)`} />
          <path d="M38,40 h24 v6 a12,12 0 0 1 -24,0 z M46,58 h8 v8 h6 v4 h-20 v-4 h6 z" fill={p.accent} stroke={shade(p.accent, -0.4)} strokeWidth=".6" />
        </g>
      )}
      {motif === 'eclipse' && (
        <g>
          {Array.from({ length: 50 }).map((_, k) => <circle key={k} cx={r() * 100} cy={r() * 100} r={r() * 0.7 + 0.15} fill="#fff" opacity={r() * 0.9} />)}
          <circle cx="50" cy="46" r="36" fill={`url(#${id}g)`} opacity=".8" />
          <circle cx="50" cy="46" r="19" fill={p.glow} />
          <circle cx="52" cy="45" r="18.5" fill="#000" />
          <ellipse cx="50" cy="46" rx="34" ry="6" fill="none" stroke={p.accent} strokeWidth=".7" opacity=".7" transform="rotate(-18 50 46)" />
        </g>
      )}
      {motif === 'waves' && (
        <g>
          <circle cx="30" cy="30" r="10" fill={p.glow} opacity=".9" />
          {[0, 1, 2, 3, 4].map((k) => (
            <path key={k} d={`M0,${55 + k * 10} Q12,${50 + k * 10} 25,${55 + k * 10} T50,${55 + k * 10} T75,${55 + k * 10} T100,${55 + k * 10} L100,100 L0,100 Z`} fill={shade(p.deep, 0.1 + k * 0.08)} opacity=".9" />
          ))}
          <path d="M70,58 l3,-18 l3,18 z M73,40 l0,-4" stroke="#fff" fill="#fff" strokeWidth=".6" />
        </g>
      )}
      {motif === 'mountain' && (
        <g>
          <circle cx="66" cy="28" r="8" fill={p.glow} />
          <path d="M0,80 L28,34 L46,58 L64,30 L100,78 L100,100 L0,100 Z" fill={shade(p.groundSide, 0.1)} />
          <path d="M28,34 L22,44 L30,42 L34,46 Z M64,30 L57,41 L66,38 L71,42 Z" fill="#fff" />
          {Array.from({ length: 12 }).map((_, k) => <polygon key={k} points={`${k * 9},96 ${k * 9 + 4},${80 - r() * 6} ${k * 9 + 8},96`} fill={p.ground} />)}
        </g>
      )}
      {motif === 'palms' && (
        <g>
          <circle cx="50" cy="60" r="22" fill={p.glow} />
          {[0, 1, 2, 3].map((k) => <rect key={k} x="20" y={58 + k * 5} width="60" height="1.8" fill={p.sky[0]} />)}
          <rect y="78" width="100" height="22" fill={p.deep} />
          {[18, 80].map((x, k) => (
            <g key={k} transform={`translate(${x},80)`}>
              <path d={`M0,0 Q${k ? -4 : 4},-20 ${k ? -2 : 2},-36`} stroke="#140818" strokeWidth="2.4" fill="none" />
              {[-60, -20, 20, 60, 100, 140].map((a) => <path key={a} d="M0,0 q10,-4 18,4" stroke="#140818" strokeWidth="2" fill="none" transform={`translate(${k ? -2 : 2},-36) rotate(${a})`} />)}
            </g>
          ))}
        </g>
      )}
      {title && (
        <text x="50" y="92" textAnchor="middle" fontSize="7.5" fontWeight="800" letterSpacing="1.4" fill="#fff" opacity=".92" style={{ textTransform: 'uppercase' }}>
          {title}
        </text>
      )}
      <rect width="100" height="100" fill="url(#coverSheen)" opacity=".2" />
    </svg>
  );
}

export function ItemArt({ item, album, size = 120, locked = false }: { item: ItemDef; album: AlbumWorld; size?: number; locked?: boolean }) {
  const p = album.palette;
  const r = rnd(item.seed);
  const v = item.seed % 4;
  const accent = item.special ? '#ffcf5a' : p.accent;
  const glow = item.special ? '#fff3c4' : p.glow;
  const style = locked ? { filter: 'brightness(0) saturate(0)', opacity: 0.55 } : undefined;
  if (item.category === 'artwork') {
    return (
      <div style={{ ...style, width: size * 0.82, height: size * 0.82, margin: `${size * 0.09}px auto`, boxShadow: '0 8px 24px rgba(0,0,0,.45)', borderRadius: 4, overflow: 'hidden' }}>
        <CoverArt cover={album.cover} motif={album.motif} p={p} title={album.name} seed={item.seed} size={size * 0.82} />
      </div>
    );
  }
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ display: 'block', ...style }}>
      <defs>
        <linearGradient id={`gold${item.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset=".45" stopColor="#ffcf5a" />
          <stop offset="1" stopColor="#b87a10" />
        </linearGradient>
        <linearGradient id={`acc${item.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shade(accent, 0.45)} />
          <stop offset=".5" stopColor={accent} />
          <stop offset="1" stopColor={shade(accent, -0.45)} />
        </linearGradient>
        <radialGradient id={`vin${item.id}`} cx=".35" cy=".35">
          <stop offset="0" stopColor="#4a4360" />
          <stop offset=".6" stopColor="#15111e" />
          <stop offset="1" stopColor="#050408" />
        </radialGradient>
      </defs>
      {item.category === 'outfit' && (
        <g>
          <line x1="50" y1="88" x2="50" y2="70" stroke="#8a7aa8" strokeWidth="2" />
          <ellipse cx="50" cy="90" rx="14" ry="3" fill="#5a4a7a" />
          <circle cx="50" cy="15" r="5" fill="#d8d0ea" />
          {v % 2 === 0 ? (
            <path d="M38,22 Q50,18 62,22 L60,44 L74,78 Q50,86 26,78 L40,44 Z" fill={`url(#acc${item.id})`} stroke={shade(accent, -0.6)} strokeWidth=".8" />
          ) : (
            <path d="M34,22 Q50,17 66,22 L70,56 L62,58 L60,40 L58,74 L42,74 L40,40 L38,58 L30,56 Z" fill={`url(#acc${item.id})`} stroke={shade(accent, -0.6)} strokeWidth=".8" />
          )}
          <path d="M44,22 L50,34 L56,22" fill="none" stroke={glow} strokeWidth="1.2" />
          {Array.from({ length: 26 }).map((_, k) => <circle key={k} cx={34 + r() * 32} cy={26 + r() * 50} r={r() * 0.9 + 0.3} fill="#fff" opacity={r() * 0.9} />)}
        </g>
      )}
      {item.category === 'vinyl' && (
        <g>
          {v === 3 || item.rarity === 'common' ? null : <rect x="8" y="14" width="62" height="62" rx="2" fill={p.deep} stroke={accent} strokeWidth="1" />}
          <g transform={item.rarity === 'common' ? 'translate(50 50)' : 'translate(58 54)'}>
            <circle r={item.rarity === 'common' ? 30 : 34} fill={item.rarity === 'epic' ? `url(#acc${item.id})` : `url(#vin${item.id})`} />
            {Array.from({ length: 8 }).map((_, k) => <circle key={k} r={30 - k * 2.6} fill="none" stroke="#fff" strokeOpacity=".07" strokeWidth=".6" />)}
            {item.rarity === 'epic' && Array.from({ length: 12 }).map((_, k) => <circle key={k} cx={(r() - 0.5) * 50} cy={(r() - 0.5) * 50} r={r() * 3 + 1} fill={glow} opacity=".55" />)}
            <path d="M0,0 L-30,-12 A32,32 0 0 1 -12,-30 Z" fill="#fff" opacity=".1" />
            <circle r={item.rarity === 'common' ? 11 : 11} fill={glow} />
            <circle r="7" fill="none" stroke={accent} strokeWidth=".8" />
            <circle r={item.rarity === 'common' ? 3.5 : 1.6} fill="#0a0812" />
          </g>
        </g>
      )}
      {item.category === 'instrument' && (
        <g>
          {v === 0 && (
            <g transform="rotate(-30 50 50)">
              <rect x="47" y="6" width="6" height="44" rx="1" fill="#6a4030" />
              <rect x="45" y="2" width="10" height="9" rx="2" fill="#3a2018" />
              <path d="M50,46 C30,44 28,64 36,70 C26,80 36,96 50,94 C64,96 74,80 64,70 C72,64 70,44 50,46 Z" fill={`url(#acc${item.id})`} stroke={shade(accent, -0.6)} />
              <circle cx="50" cy="66" r="6" fill="#140a1a" />
              <rect x="43" y="80" width="14" height="3" fill="#2a1a14" />
              {[47, 49, 51, 53].map((x) => <line key={x} x1={x} y1="8" x2={x} y2="82" stroke="#eee" strokeWidth=".3" />)}
            </g>
          )}
          {v === 1 && (
            <g>
              <rect x="10" y="38" width="80" height="30" rx="4" fill="#1a1626" stroke={accent} strokeWidth="1.5" />
              {Array.from({ length: 14 }).map((_, k) => <rect key={k} x={13 + k * 5.3} y="50" width="4.6" height="16" rx=".8" fill="#f4f0fa" />)}
              {Array.from({ length: 9 }).map((_, k) => (k % 7 === 2 || k % 7 === 6 ? null : <rect key={k} x={16.5 + k * 5.3 * 1.5} y="50" width="3" height="10" fill="#0a0812" />))}
              {[20, 32, 44, 56, 68, 80].map((x) => <circle key={x} cx={x} cy="44" r="2.2" fill={glow} />)}
            </g>
          )}
          {v === 2 && (
            <g>
              <rect x="47" y="48" width="6" height="42" rx="3" fill="url(#gold${item.id})" />
              <circle cx="50" cy="32" r="18" fill={`url(#acc${item.id})`} stroke={shade(accent, -0.5)} />
              {Array.from({ length: 6 }).map((_, k) => <line key={k} x1={36 + k * 5.6} y1="18" x2={36 + k * 5.6} y2="46" stroke="#000" strokeOpacity=".25" />)}
              <rect x="42" y="48" width="16" height="5" rx="2" fill="#d8d0ea" />
            </g>
          )}
          {v === 3 && (
            <g>
              <circle cx="50" cy="50" r="30" fill="#e8d6b8" stroke="#8a6a3a" strokeWidth="4" />
              {Array.from({ length: 8 }).map((_, k) => {
                const a = (k / 8) * Math.PI * 2;
                return <ellipse key={k} cx={50 + Math.cos(a) * 31} cy={50 + Math.sin(a) * 31} rx="4" ry="2" fill="url(#gold${item.id})" transform={`rotate(${(a * 180) / Math.PI + 90} ${50 + Math.cos(a) * 31} ${50 + Math.sin(a) * 31})`} />;
              })}
              {[0, 1, 2].map((k) => <path key={k} d={`M${70 + k * 4},${70 + k * 3} q6,10 -2,20`} stroke={[accent, glow, '#fff'][k]} strokeWidth="2" fill="none" />)}
            </g>
          )}
        </g>
      )}
      {item.category === 'poster' && (
        <g>
          <rect x="18" y="6" width="64" height="88" rx="2" fill={p.deep} stroke="#fff" strokeOpacity=".2" />
          <foreignObject x="22" y="10" width="56" height="56">
            <CoverArt cover={album.cover} motif={album.motif} p={p} seed={item.seed + 3} size={56} />
          </foreignObject>
          <text x="50" y="76" textAnchor="middle" fontSize="7" fontWeight="900" letterSpacing="1" fill={glow}>{album.name.toUpperCase()}</text>
          <text x="50" y="85" textAnchor="middle" fontSize="4.5" fontWeight="600" letterSpacing="1.5" fill="#fff" opacity=".8">WORLD TOUR · {album.year}</text>
          <circle cx="50" cy="8" r="1.6" fill="#c8c0d8" />
        </g>
      )}
      {item.category === 'award' && (
        <g>
          {v % 2 === 0 ? (
            <g>
              <path d="M30,14 h40 v14 a20,20 0 0 1 -40,0 z" fill={`url(#gold${item.id})`} stroke="#8a5a00" />
              <path d="M30,18 q-12,0 -10,10 q2,8 12,8 M70,18 q12,0 10,10 q-2,8 -12,8" fill="none" stroke="#e0a830" strokeWidth="3" />
              <rect x="45" y="48" width="10" height="16" fill={`url(#gold${item.id})`} />
              <rect x="32" y="64" width="36" height="8" rx="1" fill={`url(#gold${item.id})`} stroke="#8a5a00" />
              <rect x="28" y="72" width="44" height="16" rx="2" fill="#1a1426" stroke="#ffcf5a" strokeWidth=".8" />
              <text x="50" y="83" textAnchor="middle" fontSize="5" fill="#ffcf5a" fontWeight="700">{album.year}</text>
              <path d="M44,22 l3,6 l6,1 l-4.5,4 l1,6 l-5.5,-3 l-5.5,3 l1,-6 l-4.5,-4 l6,-1 z" fill="#fff6d0" transform="translate(6 -2)" />
            </g>
          ) : (
            <g>
              <rect x="12" y="10" width="76" height="80" rx="3" fill="#120c1e" stroke={`url(#gold${item.id})`} strokeWidth="4" />
              <circle cx="50" cy="44" r="26" fill={v === 1 ? '#e8ecf6' : `url(#gold${item.id})`} />
              {Array.from({ length: 6 }).map((_, k) => <circle key={k} cx="50" cy="44" r={24 - k * 2.4} fill="none" stroke="#000" strokeOpacity=".12" />)}
              <circle cx="50" cy="44" r="8" fill={accent} />
              <rect x="26" y="76" width="48" height="7" rx="1" fill="#2a2038" />
              <text x="50" y="81.5" textAnchor="middle" fontSize="4.5" fill="#fff" fontWeight="700">{album.name.toUpperCase()}</text>
            </g>
          )}
        </g>
      )}
      {item.category === 'photo' && (
        <g transform={`rotate(${(r() - 0.5) * 10} 50 50)`}>
          <rect x="14" y="8" width="72" height="84" rx="1.5" fill="#f8f4ee" />
          <rect x="19" y="13" width="62" height="58" fill={p.sky[0]} />
          <rect x="19" y="13" width="62" height="58" fill={p.glow} opacity=".25" />
          <circle cx={30 + r() * 40} cy="30" r="10" fill={p.glow} opacity=".6" />
          {[0, 1, 2, 3].map((k) => (
            <g key={k} transform={`translate(${28 + k * 14},${71})`}>
              <circle cx="0" cy={-26 - (k % 2) * 3} r="4" fill="#120a1e" />
              <path d={`M-6,0 L-5,${-20 - (k % 2) * 3} Q0,${-24 - (k % 2) * 3} 5,${-20 - (k % 2) * 3} L6,0 Z`} fill="#120a1e" />
            </g>
          ))}
          <text x="50" y="84" textAnchor="middle" fontSize="6" fill="#4a3a5a" fontFamily="var(--font-hand)">{album.name.toLowerCase()} '{String(album.year).slice(2)}</text>
        </g>
      )}
      {item.category === 'ticket' && (
        <g transform="rotate(-8 50 50)">
          <path d="M8,30 h84 v12 a6,6 0 0 0 0,16 v12 h-84 v-12 a6,6 0 0 0 0,-16 z" fill={item.special ? `url(#gold${item.id})` : `url(#acc${item.id})`} stroke={shade(accent, -0.6)} />
          <line x1="70" y1="30" x2="70" y2="70" stroke="#fff" strokeDasharray="2 2" strokeOpacity=".7" />
          <text x="38" y="45" textAnchor="middle" fontSize="7" fontWeight="900" fill="#fff">{album.name.toUpperCase()}</text>
          <text x="38" y="54" textAnchor="middle" fontSize="4.5" fill="#fff" opacity=".85" letterSpacing="1">ADMIT ONE · {album.year}</text>
          <text x="38" y="63" textAnchor="middle" fontSize="4" fill="#fff" opacity=".7">ROW {String.fromCharCode(65 + (item.seed % 8))} · SEAT {item.seed % 40}</text>
          <text x="81" y="53" textAnchor="middle" fontSize="6" fontWeight="800" fill="#fff" transform="rotate(-90 81 50)">No.{100 + (item.seed % 900)}</text>
        </g>
      )}
    </svg>
  );
}
