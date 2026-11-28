import { useEffect, useRef, useState } from 'react';
import { playPreview, sfx, type Playback } from '../audio/audio';
import { AlbumIsland } from '../art/buildings';
import { CoverArt, ItemArt } from '../art/items';
import { Avatar } from '../art/people';
import { ARTISTS } from '../artists';
import { LEVELS } from '../engine/levels';
import { DECOR, LOCATIONS } from '../state/content';
import {
  albumComplete, buyDecor, devGrant, devUnlockAll, getState, levelPlayable, nextUnlockableAlbum, resetProgress, switchArtist, toast, unlockAlbum, useArtist, useGame,
} from '../state/store';
import { CoinIcon, I, StarIcon } from '../ui/icons';
import { Btn, Modal, Progress, ScreenHeader } from '../ui/kit';
import { closeAll, pop, push, setTab } from '../ui/nav';

// ---------------------------------------------------------------- Backstage
export function BackstageRoom() {
  const s = useGame((x) => x);
  const artist = useArtist();
  const stage = s.locations.backstage;
  const get = (slot: 'wall' | 'sofa' | 'lights' | 'rug') => DECOR.find((d) => d.id === s.decor[slot])!;
  const wall = get('wall');
  const sofa = get('sofa');
  const lights = get('lights');
  const rug = get('rug');
  const golds = artist.albums.filter((_, k) => albumComplete(s, k)).length;
  const fav = artist.albums[s.profile.favourite];
  return (
    <div className="overlay-screen backstage-screen">
      <ScreenHeader title={artist.world.locationNames.backstage} sub="Your personal fan space" onBack={pop} />
      <div className="room" style={{ ['--wall' as string]: wall.color, ['--wall2' as string]: wall.color2, ['--sofa' as string]: sofa.color, ['--sofa2' as string]: sofa.color2, ['--light' as string]: lights.color, ['--rug' as string]: rug.color, ['--rug2' as string]: rug.color2 }}>
        <div className="room-wall">
          {stage >= 2 && (
            <div className="mirror">
              {Array.from({ length: 14 }).map((_, k) => <i key={k} className="bulb" style={{ animationDelay: `${k * 0.15}s` }} />)}
              <div className="mirror-glass"><Avatar a={s.profile.avatar} size={80} ring={false} /></div>
            </div>
          )}
          <div className="room-poster">
            <CoverArt cover={fav.cover} motif={fav.motif} p={fav.palette} seed={2} size={86} title={fav.name} />
          </div>
          {stage >= 4 && (
            <div className="gold-discs">
              {Array.from({ length: Math.max(1, golds) }).map((_, k) => <span key={k} className="gold-disc" />)}
            </div>
          )}
          {stage < 1 && <div className="room-dust">Restore the green room on the map to start decorating.</div>}
        </div>
        <div className="room-floor">
          <div className="rug" />
          {stage >= 3 && <div className="sofa"><i /></div>}
          <div className="room-light" />
        </div>
      </div>
      <div className="decor-panel">
        {(['wall', 'sofa', 'lights', 'rug'] as const).map((slot) => (
          <div key={slot} className="decor-slot">
            <div className="field-label">{slot === 'wall' ? 'Wallpaper' : slot === 'sofa' ? 'Sofa' : slot === 'lights' ? 'Lighting' : 'Rug'}</div>
            <div className="decor-row">
              {DECOR.filter((d) => d.slot === slot).map((d) => {
                const owned = s.ownedDecor.includes(d.id);
                const on = s.decor[slot] === d.id;
                return (
                  <button
                    key={d.id}
                    className={`decor-opt ${on ? 'on' : ''} ${owned ? '' : 'locked'}`}
                    onClick={() => {
                      if (stage < 1) return toast('Restore the green room first');
                      if (owned) buyDecor(d.id);
                      else if (buyDecor(d.id)) { sfx.coin(); toast(`${d.name} unlocked`, 'gold'); }
                      else toast(`${d.name} costs ${d.price} coins`, 'pink');
                    }}
                  >
                    <span style={{ background: `linear-gradient(135deg, ${d.color}, ${d.color2})` }} />
                    <small>{owned ? d.name : <><CoinIcon size={12} /> {d.price}</>}</small>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// -------------------------------------------------------------- Album world
export function AlbumWorldScreen({ index }: { index: number }) {
  const artist = useArtist();
  const al = artist.albums[index];
  const s = useGame((x) => x);
  const open = s.albumsUnlocked[index];
  const levels = LEVELS.filter((l) => l.album === index);
  const cleared = levels.filter((l) => s.levelStars[l.n - 1] > 0).length;
  const owned = al.items.filter((i) => s.items[i.id]).length;
  const canUnlock = nextUnlockableAlbum(s) === index;
  const [pb, setPb] = useState<Playback | null>(null);
  const pbRef = useRef<Playback | null>(null);
  pbRef.current = pb;
  useEffect(() => () => pbRef.current?.stop(), []);
  const next = levels.find((l) => s.levelStars[l.n - 1] === 0) ?? levels[0];
  return (
    <div className="overlay-screen album-screen" style={{ background: `linear-gradient(180deg, ${al.palette.sky[0]} 0%, ${al.palette.sky[1]} 40%, ${al.palette.deep} 100%)` }}>
      <ScreenHeader title={al.name} sub={`${al.year} · ${al.tagline}`} onBack={pop} />
      <div className="album-hero">
        <svg viewBox="-200 -260 400 420" className="album-hero-art">
          <defs>
            <linearGradient id="coverSheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /></linearGradient>
          </defs>
          <AlbumIsland album={al} unlocked={open} index={index} />
        </svg>
      </div>
      <div className="album-body">
        <div className="album-card">
          <div className="album-cover"><CoverArt cover={al.cover} motif={al.motif} p={al.palette} seed={index + 1} size={110} title={al.name} /></div>
          <div className="grow">
            <p className="small">{al.story}</p>
            <button
              className="listen"
              onClick={() => {
                if (pb) { pb.stop(); setPb(null); return; }
                setPb(playPreview(al.music, 1, 8, () => setPb(null)));
              }}
            >
              {pb ? <I.stop size={16} /> : <I.triangle size={16} />} {pb ? 'Stop preview' : `Listen to the ${al.name} era preview`}
            </button>
          </div>
        </div>
        <div className="album-stats">
          <div><strong>{cleared}/{levels.length}</strong><span>Levels</span></div>
          <div><strong>{owned}/{al.items.length}</strong><span>Collectibles</span></div>
          <div><strong>{al.mechanic === 'collect' ? 'Collect' : al.mechanic === 'lights' ? 'Spotlights' : al.mechanic === 'cases' ? 'Flight cases' : al.mechanic === 'mixed' ? 'Mixed' : 'Cosmic'}</strong><span>Twist</span></div>
        </div>
        <Progress value={owned} max={al.items.length} tone="gold" label="Album collection" />
        <div className="album-items">
          {al.items.map((it) => (
            <span key={it.id} className={`mini-item r-${it.rarity}`}>
              <ItemArt item={it} album={al} size={54} locked={!s.items[it.id]} />
            </span>
          ))}
        </div>
        <div className="track-list">
          {al.tracks.map((t, k) => <span key={t}>{k + 1}. {t}</span>)}
        </div>
        {open ? (
          <Btn tone="green" size="lg" wide onClick={() => (levelPlayable(getState(), next.n) ? push({ kind: 'level', n: next.n }) : toast('Finish the previous level first'))}>
            Play level {next.n}
          </Btn>
        ) : canUnlock ? (
          <Btn tone="gold" size="lg" wide onClick={() => { if (unlockAlbum(index)) { sfx.reveal(); toast(`${al.name} unlocked!`, 'gold'); } else toast(`You need ${al.unlockStars} stars`, 'pink'); }}>
            <StarIcon size={22} /> {al.unlockStars} · Unlock {al.name}
          </Btn>
        ) : (
          <div className="locked-note"><I.lock size={18} /> Complete {artist.albums[index - 1]?.name} to reveal this world</div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Dev panel
export function DevPanel() {
  const artist = useArtist();
  return (
    <Modal onClose={pop} title="Developer panel" className="dev-panel">
      <p className="muted small">White-label demo: one engine, many artists. Each artist keeps its own save.</p>
      <div className="artist-switch">
        {ARTISTS.map((a) => (
          <button
            key={a.id}
            className={`artist-opt ${a.id === artist.id ? 'on' : ''}`}
            style={{ background: `linear-gradient(135deg, ${a.palette.deep}, ${a.palette.surface})`, borderColor: a.palette.primary }}
            onClick={() => {
              switchArtist(a.id);
              closeAll();
              setTab('world');
              toast(`Now playing: ${a.name}`, 'gold');
            }}
          >
            <span className="ao-name" style={{ fontWeight: a.typography.logoWeight, letterSpacing: a.typography.logoTracking, color: a.palette.ink }}>{a.name}</span>
            <span className="ao-genre" style={{ color: a.palette.gold }}>{a.genre}</span>
            <span className="ao-swatches">
              {[a.palette.primary, a.palette.secondary, a.palette.gold, ...a.albums.map((al) => al.palette.accent)].map((c, k) => <i key={k} style={{ background: c }} />)}
            </span>
          </button>
        ))}
      </div>
      <div className="dev-actions">
        <Btn tone="gold" size="sm" onClick={() => { devGrant(); toast('+30 stars, +10,000 coins, full lives', 'gold'); }}>Grant resources</Btn>
        <Btn tone="purple" size="sm" onClick={() => { devUnlockAll(); toast('Progress fast-forwarded', 'gold'); }}>Fast-forward progress</Btn>
        <Btn tone="ghost" size="sm" onClick={() => { if (confirm(`Reset all ${artist.name} progress?`)) { resetProgress(); closeAll(); setTab('world'); } }}>Reset this artist</Btn>
      </div>
      <div className="dev-config">
        <div className="field-label">Active config</div>
        <code>
          {artist.id} · {artist.albums.length} album worlds · {artist.albums.reduce((n, a) => n + a.items.length, 0) + artist.specialItems.length} collectibles · {artist.events.length} events · {artist.vault.length} vault entries · {LOCATIONS.length} locations
        </code>
      </div>
    </Modal>
  );
}
