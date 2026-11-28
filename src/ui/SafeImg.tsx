import { useState, type CSSProperties, type ReactNode } from 'react';

/** Sources that failed to load once, so fallbacks render immediately next time. */
const failed = new Set<string>();

/**
 * Shows a licensed artist asset when it exists, otherwise the procedural
 * fallback. This keeps the app free of broken images while real artwork
 * is being sourced and uploaded.
 */
export function SafeImg({ src, alt = '', className, style, fallback }: { src?: string; alt?: string; className?: string; style?: CSSProperties; fallback: ReactNode }) {
  const [bad, setBad] = useState(() => !src || failed.has(src));
  if (!src || bad) return <>{fallback}</>;
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      draggable={false}
      onError={() => {
        failed.add(src);
        setBad(true);
      }}
    />
  );
}
