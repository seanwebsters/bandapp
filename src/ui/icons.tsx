import type { CSSProperties } from 'react';

type P = { size?: number; className?: string; style?: CSSProperties };

function S({ size = 22, className, style, children, sw = 2 }: P & { children: React.ReactNode; sw?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} style={style} fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

export const I = {
  world: (p: P) => (
    <S {...p}>
      <path d="M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3z" />
      <path d="M9 4v13M15 7v13" />
    </S>
  ),
  play: (p: P) => (
    <S {...p}>
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="8" rx="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" />
      <path d="M17 13.5l1.2 2.5 2.7.4-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.4z" />
    </S>
  ),
  collection: (p: P) => (
    <S {...p}>
      <rect x="7" y="3" width="13" height="17" rx="2" transform="rotate(8 13 11)" />
      <rect x="4" y="4" width="13" height="17" rx="2" />
      <path d="M10.5 9l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.2-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z" />
    </S>
  ),
  events: (p: P) => (
    <S {...p}>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M3 10h18M8 3v4M16 3v4" />
      <path d="M12 12.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z" />
    </S>
  ),
  profile: (p: P) => (
    <S {...p}>
      <rect x="4" y="3" width="16" height="18" rx="3" />
      <circle cx="12" cy="10" r="3" />
      <path d="M7.5 17.5c1-2.3 2.6-3.3 4.5-3.3s3.5 1 4.5 3.3" />
    </S>
  ),
  shop: (p: P) => (
    <S {...p}>
      <path d="M5 8h14l-1.2 12H6.2z" />
      <path d="M9 8V6a3 3 0 016 0v2" />
    </S>
  ),
  plus: (p: P) => (
    <S {...p} sw={3}>
      <path d="M12 6v12M6 12h12" />
    </S>
  ),
  close: (p: P) => (
    <S {...p} sw={2.6}>
      <path d="M6 6l12 12M18 6L6 18" />
    </S>
  ),
  check: (p: P) => (
    <S {...p} sw={3}>
      <path d="M5 12.5l4.5 4.5L19 7" />
    </S>
  ),
  lock: (p: P) => (
    <S {...p}>
      <rect x="5" y="10" width="14" height="11" rx="2.5" />
      <path d="M8 10V7a4 4 0 018 0v3" />
    </S>
  ),
  gear: (p: P) => (
    <S {...p}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
    </S>
  ),
  pause: (p: P) => (
    <S {...p} sw={3}>
      <path d="M9 6v12M15 6v12" />
    </S>
  ),
  triangle: (p: P) => (
    <svg viewBox="0 0 24 24" width={p.size ?? 22} height={p.size ?? 22} className={p.className} style={p.style}>
      <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
    </svg>
  ),
  stop: (p: P) => (
    <svg viewBox="0 0 24 24" width={p.size ?? 22} height={p.size ?? 22} className={p.className} style={p.style}>
      <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" />
    </svg>
  ),
  gift: (p: P) => (
    <S {...p}>
      <rect x="3" y="9" width="18" height="12" rx="2" />
      <path d="M3 13h18M12 9v12" />
      <path d="M12 9c-2-4-6-4-6-1.5S10 9 12 9zM12 9c2-4 6-4 6-1.5S14 9 12 9z" />
    </S>
  ),
  trophy: (p: P) => (
    <S {...p}>
      <path d="M7 4h10v5a5 5 0 01-10 0z" />
      <path d="M7 6H4a3 3 0 003 4M17 6h3a3 3 0 01-3 4M12 14v4M8 21h8M9 18h6" />
    </S>
  ),
  clock: (p: P) => (
    <S {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </S>
  ),
  sound: (p: P) => (
    <S {...p}>
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11" />
    </S>
  ),
  mute: (p: P) => (
    <S {...p}>
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path d="M17 9l5 6M22 9l-5 6" />
    </S>
  ),
  music: (p: P) => (
    <S {...p}>
      <path d="M9 18V5l11-2v13" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="17.5" cy="16" r="2.5" />
    </S>
  ),
  chevron: (p: P) => (
    <S {...p} sw={2.6}>
      <path d="M9 5l7 7-7 7" />
    </S>
  ),
  back: (p: P) => (
    <S {...p} sw={2.6}>
      <path d="M15 5l-7 7 7 7" />
    </S>
  ),
  hammer: (p: P) => (
    <S {...p}>
      <path d="M5 19L15 9" />
      <path d="M12 4l6 6 2-2-6-6z" />
      <path d="M4 20l1.5-1.5" />
    </S>
  ),
  bolt: (p: P) => (
    <svg viewBox="0 0 24 24" width={p.size ?? 22} height={p.size ?? 22} className={p.className} style={p.style}>
      <path d="M13.5 2L5 13.5h6l-1.5 8.5L18 10h-6z" fill="currentColor" />
    </svg>
  ),
  shuffle: (p: P) => (
    <S {...p}>
      <path d="M3 7h3.5c4 0 6 10 10 10H21M3 17h3.5c1.6 0 2.8-1.5 3.9-3.4M13.6 10.4C14.7 8.5 15.9 7 17.5 7H21" />
      <path d="M18 4l3 3-3 3M18 14l3 3-3 3" />
    </S>
  ),
  encore: (p: P) => (
    <S {...p}>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
      <circle cx="12" cy="12" r="3" />
    </S>
  ),
  users: (p: P) => (
    <S {...p}>
      <circle cx="9" cy="8" r="3" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M3 20c.8-3.5 3-5 6-5s5.2 1.5 6 5M15 15c3 0 5 1.3 6 4" />
    </S>
  ),
  vault: (p: P) => (
    <S {...p}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="12" cy="12" r="4" />
      <path d="M12 8v1M12 15v1M8 12h1M15 12h1" />
    </S>
  ),
  download: (p: P) => (
    <S {...p}>
      <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
    </S>
  ),
  sparkle: (p: P) => (
    <svg viewBox="0 0 24 24" width={p.size ?? 22} height={p.size ?? 22} className={p.className} style={p.style}>
      <path d="M12 2l2 7.5 7.5 2.5-7.5 2.5-2 7.5-2-7.5L2.5 12 10 9.5z" fill="currentColor" />
    </svg>
  ),
  crown: (p: P) => (
    <S {...p}>
      <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" />
    </S>
  ),
  ticket: (p: P) => (
    <S {...p}>
      <path d="M3 8a2 2 0 002-2h14a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 00-2 2H5a2 2 0 00-2-2v-2a2 2 0 000-4z" />
      <path d="M14 6v12" strokeDasharray="2 2" />
    </S>
  ),
};

/** Dimensional currency icons. */
export function StarIcon({ size = 26 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} style={{ display: 'block', filter: 'drop-shadow(0 2px 2px rgba(0,0,0,.35))' }}>
      <defs>
        <linearGradient id="starIc" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6c4" />
          <stop offset=".5" stopColor="#ffc934" />
          <stop offset="1" stopColor="#e07a00" />
        </linearGradient>
      </defs>
      <path d="M16 2.5l4 8.6 9.3 1.1-6.9 6.4 1.9 9.2L16 23.2l-8.3 4.6 1.9-9.2-6.9-6.4 9.3-1.1z" fill="url(#starIc)" stroke="#8a4100" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M16 6l2.6 5.6-2.6 3-2.6-3z" fill="#fff" opacity=".55" />
    </svg>
  );
}

export function CoinIcon({ size = 26 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} style={{ display: 'block', filter: 'drop-shadow(0 2px 2px rgba(0,0,0,.35))' }}>
      <defs>
        <linearGradient id="coinIc" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset=".5" stopColor="#ffcf3a" />
          <stop offset="1" stopColor="#c4800a" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="13" fill="url(#coinIc)" stroke="#8a5300" strokeWidth="1.6" />
      <circle cx="16" cy="16" r="9.5" fill="none" stroke="#a86a00" strokeWidth="1.2" opacity=".7" />
      <path d="M13.5 10.5v8.2a2.3 2.3 0 11-1.4-2.1M13.5 10.5l6.5-1.5v8a2.3 2.3 0 11-1.4-2.1" fill="none" stroke="#7a4700" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function HeartIcon({ size = 26, children }: { size?: number; children?: React.ReactNode }) {
  return (
    <span style={{ position: 'relative', display: 'inline-grid', placeItems: 'center', width: size, height: size }}>
      <svg viewBox="0 0 32 32" width={size} height={size} style={{ display: 'block', position: 'absolute', inset: 0, filter: 'drop-shadow(0 2px 2px rgba(0,0,0,.35))' }}>
        <defs>
          <radialGradient id="heartIc" cx=".35" cy=".3">
            <stop offset="0" stopColor="#ffc2ea" />
            <stop offset=".45" stopColor="#ff3fae" />
            <stop offset="1" stopColor="#b00a6a" />
          </radialGradient>
        </defs>
        <path d="M16 28C6 21 2.5 15.5 3.2 10.5 4 5.5 9.8 3.4 13.3 6.5L16 9l2.7-2.5c3.5-3.1 9.3-1 10.1 4 .7 5-2.8 10.5-12.8 17.5z" fill="url(#heartIc)" stroke="#6e0442" strokeWidth="1.6" />
        <ellipse cx="10" cy="10" rx="3" ry="1.6" fill="#fff" opacity=".7" transform="rotate(-35 10 10)" />
      </svg>
      <span style={{ position: 'relative', fontWeight: 900, fontSize: size * 0.42, color: '#fff', textShadow: '0 1px 2px rgba(80,0,40,.8)', marginTop: -2 }}>{children}</span>
    </span>
  );
}
