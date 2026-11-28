import type { Avatar as AvatarT } from '../state/store';
import { shade } from './iso';

export const SKINS = ['#ffe0c8', '#f2c39e', '#d89a6e', '#a8683e', '#7a4a2a', '#4a2c1a'];
export const HAIR_COLORS = ['#1a1220', '#5a3420', '#c98a3a', '#f2d68a', '#ff6fb8', '#8f5bff', '#4fd1ff', '#e8e4f0'];
export const OUTFITS = ['#ff4fb0', '#8f5bff', '#ffcf5a', '#3cf0b0', '#4fd1ff', '#1a1426'];
export const FRAMES = ['#ffcf5a', '#ff4fb0', '#8f5bff', '#4fd1ff', '#ffffff'];
export const HAIRSTYLES = ['Long waves', 'Bob', 'Curls', 'Buzz', 'Space buns', 'Mohawk'];

export function Avatar({ a, size = 96, ring = true }: { a: AvatarT; size?: number; ring?: boolean }) {
  const skin = SKINS[a.skin % SKINS.length];
  const hair = HAIR_COLORS[a.hairColor % HAIR_COLORS.length];
  const fit = OUTFITS[a.outfit % OUTFITS.length];
  const frame = FRAMES[a.frame % FRAMES.length];
  const id = `av${a.skin}${a.hair}${a.hairColor}${a.outfit}${a.frame}`;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ display: 'block' }}>
      <defs>
        <radialGradient id={`${id}bg`} cx=".5" cy=".35">
          <stop offset="0" stopColor={shade(fit, 0.3)} />
          <stop offset="1" stopColor={shade(fit, -0.7)} />
        </radialGradient>
        <clipPath id={`${id}c`}>
          <circle cx="50" cy="50" r="44" />
        </clipPath>
      </defs>
      {ring && <circle cx="50" cy="50" r="49" fill={frame} />}
      {ring && <circle cx="50" cy="50" r="46" fill="#120a22" />}
      <circle cx="50" cy="50" r="44" fill={`url(#${id}bg)`} />
      <g clipPath={`url(#${id}c)`}>
        {(a.hair === 0 || a.hair === 2) && <path d={a.hair === 0 ? 'M26,44 Q22,86 30,100 L70,100 Q78,86 74,44 Z' : 'M22,40 Q16,70 30,82 L70,82 Q84,70 78,40 Z'} fill={hair} />}
        <path d="M20,100 Q22,74 50,72 Q78,74 80,100 Z" fill={fit} />
        <path d="M40,73 L50,86 L60,73" fill="none" stroke={shade(fit, 0.5)} strokeWidth="2" />
        <rect x="43" y="58" width="14" height="16" rx="6" fill={shade(skin, -0.12)} />
        <ellipse cx="50" cy="46" rx="17" ry="20" fill={skin} />
        <ellipse cx="43" cy="47" rx="2" ry="2.6" fill="#1a1220" />
        <ellipse cx="57" cy="47" rx="2" ry="2.6" fill="#1a1220" />
        <circle cx="43.6" cy="46.2" r=".7" fill="#fff" />
        <circle cx="57.6" cy="46.2" r=".7" fill="#fff" />
        <path d="M44,56 Q50,60 56,56" stroke="#a8405a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <ellipse cx="39" cy="53" rx="3" ry="1.6" fill="#ff7aa8" opacity=".35" />
        <ellipse cx="61" cy="53" rx="3" ry="1.6" fill="#ff7aa8" opacity=".35" />
        {a.hair === 0 && <path d="M32,44 Q32,22 50,22 Q70,22 68,46 Q60,32 46,34 Q38,36 32,44 Z" fill={hair} />}
        {a.hair === 1 && <path d="M30,52 Q28,22 50,22 Q72,22 70,52 L66,52 Q66,34 50,32 Q36,32 34,52 Z" fill={hair} />}
        {a.hair === 2 && Array.from({ length: 9 }).map((_, k) => <circle key={k} cx={32 + k * 4.5} cy={28 + Math.abs(k - 4) * 2.4} r="7" fill={hair} />)}
        {a.hair === 3 && <path d="M33,40 Q34,24 50,24 Q66,24 67,40 Q60,30 50,30 Q40,30 33,40 Z" fill={hair} opacity=".85" />}
        {a.hair === 4 && (
          <g fill={hair}>
            <circle cx="32" cy="26" r="9" />
            <circle cx="68" cy="26" r="9" />
            <path d="M33,42 Q34,24 50,24 Q66,24 67,42 Q58,32 50,33 Q42,32 33,42 Z" />
          </g>
        )}
        {a.hair === 5 && <path d="M44,40 L46,10 L50,4 L54,10 L56,40 Q50,34 44,40 Z" fill={hair} />}
      </g>
    </svg>
  );
}

/** Performer silhouette for the level header, back-lit by stage lights. */
export function Performer({ hair, color }: { hair: 'long' | 'short' | 'bun' | 'curly'; color: string }) {
  return (
    <svg viewBox="0 0 200 160" className="performer" preserveAspectRatio="xMidYMax meet">
      <defs>
        <radialGradient id="perfGlow" cx=".5" cy=".55" r=".6">
          <stop offset="0" stopColor={color} stopOpacity=".9" />
          <stop offset=".5" stopColor={color} stopOpacity=".25" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="86" rx="90" ry="70" fill="url(#perfGlow)" />
      <g fill="#0c0618">
        {hair === 'long' && <path d="M84,40 Q74,72 80,96 Q92,90 100,92 Q112,90 120,98 Q126,72 116,40 Z" />}
        {hair === 'curly' && Array.from({ length: 8 }).map((_, k) => <circle key={k} cx={84 + k * 4.6} cy={36 + Math.abs(k - 3.5) * 3} r="9" />)}
        {hair === 'bun' && <circle cx="100" cy="22" r="9" />}
        <ellipse cx="100" cy="42" rx="13" ry="15" />
        <path d="M94,54 L106,54 L108,64 L92,64 Z" />
        <path d="M70,160 Q72,96 84,72 Q100,62 116,72 Q128,96 130,160 Z" />
        {/* arm raised holding mic */}
        <path d="M84,74 Q66,64 64,46 L71,44 Q74,58 90,66 Z" />
        <path d="M116,74 Q132,88 128,112 L120,110 Q122,92 110,82 Z" />
        <rect x="62" y="32" width="6" height="16" rx="3" transform="rotate(-18 65 40)" />
        <circle cx="62" cy="31" r="5.5" />
        {hair === 'short' && <path d="M86,40 Q86,24 100,24 Q114,24 114,40 Q106,32 100,32 Q92,32 86,40 Z" />}
      </g>
      <circle cx="62" cy="31" r="5.5" fill="none" stroke={color} strokeWidth="1.2" opacity=".8" />
      <path d="M70,160 Q72,96 84,72 Q100,62 116,72" fill="none" stroke={color} strokeWidth="1.5" opacity=".65" />
    </svg>
  );
}
