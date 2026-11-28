import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { sfx } from '../audio/audio';
import { livesNow, MAX_LIVES, useArtist, useGame } from '../state/store';
import { CoinIcon, HeartIcon, I, StarIcon } from './icons';
import { SafeImg } from './SafeImg';

export function Btn({
  children, onClick, tone = 'pink', size = 'md', disabled, className = '', style, wide,
}: { children: ReactNode; onClick?: () => void; tone?: 'pink' | 'gold' | 'purple' | 'green' | 'ghost' | 'dark'; size?: 'sm' | 'md' | 'lg'; disabled?: boolean; className?: string; style?: CSSProperties; wide?: boolean }) {
  return (
    <button
      className={`btn btn-${tone} btn-${size} ${wide ? 'btn-wide' : ''} ${className}`}
      style={style}
      disabled={disabled}
      onClick={() => {
        if (disabled) return;
        sfx.tap();
        onClick?.();
      }}
    >
      {children}
    </button>
  );
}

export function IconBtn({ children, onClick, label, className = '' }: { children: ReactNode; onClick?: () => void; label: string; className?: string }) {
  return (
    <button className={`icon-btn ${className}`} aria-label={label} onClick={() => { sfx.tap(); onClick?.(); }}>
      {children}
    </button>
  );
}

export function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

export function fmtTime(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export function fmt(n: number) {
  return n.toLocaleString('en-GB');
}

/** Animated number that eases towards its value. */
export function Count({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (shown === value) return;
    let raf = 0;
    const from = shown;
    const t0 = performance.now();
    const tick = () => {
      const u = Math.min(1, (performance.now() - t0) / 600);
      setShown(Math.round(from + (value - from) * (1 - Math.pow(1 - u, 3))));
      if (u < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <>{fmt(shown)}</>;
}

export function Pill({ icon, children, onPlus, className = '' }: { icon: ReactNode; children: ReactNode; onPlus?: () => void; className?: string }) {
  return (
    <div className={`pill ${className}`}>
      <span className="pill-icon">{icon}</span>
      <span className="pill-val">{children}</span>
      {onPlus && (
        <button className="pill-plus" aria-label="Get more" onClick={() => { sfx.tap(); onPlus(); }}>
          <I.plus size={13} />
        </button>
      )}
    </div>
  );
}

export function Resources({ onShop, compact }: { onShop: () => void; compact?: boolean }) {
  const stars = useGame((s) => s.stars);
  const coins = useGame((s) => s.coins);
  const livesRaw = useGame((s) => s.lives);
  const livesAt = useGame((s) => s.livesAt);
  const now = useNow(1000);
  const { lives, nextIn } = livesNow({ lives: livesRaw, livesAt } as never, now);
  return (
    <div className={`resources ${compact ? 'compact' : ''}`}>
      <Pill icon={<StarIcon size={24} />} className="pill-star">
        <Count value={stars} />
      </Pill>
      <Pill icon={<HeartIcon size={26}>{lives}</HeartIcon>} onPlus={onShop} className="pill-life">
        {lives >= MAX_LIVES ? 'Full' : fmtTime(nextIn)}
      </Pill>
      <Pill icon={<CoinIcon size={24} />} onPlus={onShop} className="pill-coin">
        <Count value={coins} />
      </Pill>
    </div>
  );
}

export function Modal({ children, onClose, className = '', title, noClose }: { children: ReactNode; onClose?: () => void; className?: string; title?: ReactNode; noClose?: boolean }) {
  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && !noClose && onClose?.()}>
      <div className={`modal ${className}`}>
        {title && <div className="modal-title">{title}</div>}
        {onClose && !noClose && (
          <button className="modal-x" aria-label="Close" onClick={() => { sfx.tap(); onClose(); }}>
            <I.close size={18} />
          </button>
        )}
        {children}
      </div>
    </div>
  );
}

export function Progress({ value, max, tone = 'pink', label }: { value: number; max: number; tone?: 'pink' | 'gold' | 'green' | 'blue'; label?: ReactNode }) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div className={`progress progress-${tone}`}>
      <div className="progress-fill" style={{ width: `${pct}%` }} />
      {label !== undefined && <div className="progress-label">{label}</div>}
    </div>
  );
}

export function Logo({ size = 1 }: { size?: number }) {
  const a = useArtist();
  const name = a.typography.logoCase === 'upper' ? a.name.toUpperCase() : a.name;
  const text = (
    <div className="artist-logo" style={{ fontSize: `${size * 1.6}rem`, fontWeight: a.typography.logoWeight, letterSpacing: a.typography.logoTracking }}>
      {name}
    </div>
  );
  return <SafeImg key={a.id} src={a.assets?.logo} alt={a.name} className="artist-logo-img" style={{ height: `${size * 2.4}rem` }} fallback={text} />;
}

export function ScreenHeader({ title, sub, onBack, right }: { title: ReactNode; sub?: ReactNode; onBack?: () => void; right?: ReactNode }) {
  return (
    <div className="screen-header">
      {onBack && (
        <IconBtn label="Back" onClick={onBack} className="back-btn">
          <I.back size={20} />
        </IconBtn>
      )}
      <div className="screen-header-text">
        <h1>{title}</h1>
        {sub && <div className="screen-sub">{sub}</div>}
      </div>
      {right}
    </div>
  );
}

export const RARITY_LABEL = { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' } as const;
export const CATEGORY_LABEL = {
  outfit: 'Stage outfits',
  vinyl: 'Vinyl records',
  artwork: 'Album artwork',
  instrument: 'Instruments',
  poster: 'Tour posters',
  award: 'Awards',
  photo: 'Backstage photos',
  ticket: 'Concert tickets',
} as const;
