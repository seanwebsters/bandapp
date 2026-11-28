import { useEffect, type CSSProperties } from 'react';
import { setMusicEnabled, setSfx, sfx, unlockAudio } from './audio/audio';
import { Collection } from './screens/Collection';
import { Events } from './screens/Events';
import { LevelScreen } from './screens/Level';
import { LocationSheet } from './screens/Location';
import { Onboarding, RewardLayer } from './screens/Overlays';
import { Play } from './screens/Play';
import { Profile } from './screens/Profile';
import { FanPass, Shop } from './screens/Shop';
import { AlbumWorldScreen, BackstageRoom, DevPanel } from './screens/Spaces';
import { Vault } from './screens/Vault';
import { World } from './screens/World';
import { currentLevel, getState, useArtist, useGame } from './state/store';
import { I } from './ui/icons';
import { push, setTab, useNav, type Overlay, type Tab } from './ui/nav';

const TABS: { id: Tab; label: string; icon: keyof typeof I }[] = [
  { id: 'world', label: 'World', icon: 'world' },
  { id: 'play', label: 'Play', icon: 'play' },
  { id: 'collection', label: 'Collection', icon: 'collection' },
  { id: 'events', label: 'Events', icon: 'events' },
  { id: 'profile', label: 'Profile', icon: 'profile' },
];

/** Overlays that sit on top of the screen underneath rather than replacing it. */
const MODAL_KINDS = new Set<Overlay['kind']>(['location', 'dev']);

function renderOverlay(o: Overlay) {
  switch (o.kind) {
    case 'level': return <LevelScreen n={o.n} />;
    case 'shop': return <Shop section={o.section} />;
    case 'vault': return <Vault />;
    case 'backstage': return <BackstageRoom />;
    case 'album': return <AlbumWorldScreen index={o.index} />;
    case 'location': return <LocationSheet id={o.id} />;
    case 'pass': return <FanPass />;
    case 'dev': return <DevPanel />;
  }
}

export function App() {
  const artist = useArtist();
  const nav = useNav();
  const newItems = useGame((s) => s.newItems.length);
  const settings = useGame((s) => s.settings);

  useEffect(() => {
    setSfx(settings.sfx);
    setMusicEnabled(settings.music);
  }, [settings]);

  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener('pointerdown', unlock, { once: true });
    const key = (e: KeyboardEvent) => {
      // Hidden developer panel: Shift + D
      if (e.key === 'D' && e.shiftKey) push({ kind: 'dev' });
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  useEffect(() => {
    document.title = `${artist.name} — BandApp`;
  }, [artist]);

  const p = artist.palette;
  const vars = {
    '--night': p.night,
    '--deep': p.deep,
    '--surface': p.surface,
    '--primary': p.primary,
    '--primary-deep': p.primaryDeep,
    '--secondary': p.secondary,
    '--gold': p.gold,
    '--ink': p.ink,
    '--muted': p.muted,
    '--font-display': artist.typography.display,
    '--font-body': artist.typography.body,
    '--font-hand': artist.typography.hand,
  } as CSSProperties;

  // Keep body font var in sync for canvas text.
  useEffect(() => {
    Object.entries(vars).forEach(([k, v]) => document.body.style.setProperty(k, String(v)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [artist]);

  const stack = nav.stack;
  const lastFull = (() => {
    for (let k = stack.length - 1; k >= 0; k--) if (!MODAL_KINDS.has(stack[k].kind)) return k;
    return -1;
  })();

  return (
    <div className="app-frame" style={vars} key={artist.id}>
      <div className="app">
        <div className={`tab-layer ${lastFull >= 0 ? 'buried' : ''}`}>
          {nav.tab === 'world' && <World />}
          {nav.tab === 'play' && <Play />}
          {nav.tab === 'collection' && <Collection />}
          {nav.tab === 'events' && <Events />}
          {nav.tab === 'profile' && <Profile />}
          <nav className="tabbar">
            {TABS.map((t) => {
              const Icon = I[t.icon];
              const on = nav.tab === t.id;
              return (
                <button
                  key={t.id}
                  className={`tab ${on ? 'on' : ''} ${t.id === 'play' ? 'tab-play' : ''}`}
                  onClick={() => {
                    sfx.tap();
                    if (t.id === 'play' && nav.tab === 'play') push({ kind: 'level', n: currentLevel(getState()) });
                    else setTab(t.id);
                  }}
                >
                  <span className="tab-icon"><Icon size={24} /></span>
                  <span className="tab-label">{t.label}</span>
                  {t.id === 'collection' && newItems > 0 && <span className="tab-badge">{newItems}</span>}
                </button>
              );
            })}
          </nav>
        </div>
        {stack.map((o, k) => (
          <div key={o.uid} className={`overlay-layer ${k < lastFull ? 'buried' : ''} ${MODAL_KINDS.has(o.kind) ? 'modal-layer' : ''}`}>
            {renderOverlay(o)}
          </div>
        ))}
        <Onboarding />
        <RewardLayer />
      </div>
    </div>
  );
}
