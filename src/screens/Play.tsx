import { useEffect, useRef } from 'react';
import { CoverArt } from '../art/items';
import { LEVELS, LEVELS_PER_ALBUM } from '../engine/levels';
import { albumComplete, currentLevel, levelPlayable, nextUnlockableAlbum, toast, unlockAlbum, useArtist, useGame } from '../state/store';
import { I, StarIcon } from '../ui/icons';
import { Btn, Resources } from '../ui/kit';
import { push } from '../ui/nav';
import { sfx } from '../audio/audio';

export function Play() {
  const artist = useArtist();
  const s = useGame((x) => x);
  const cur = currentLevel(s);
  const scroller = useRef<HTMLDivElement>(null);
  const nextAlbum = nextUnlockableAlbum(s);

  useEffect(() => {
    const el = scroller.current?.querySelector(`[data-level="${cur}"]`) as HTMLElement | null;
    el?.scrollIntoView({ block: 'center' });
  }, [cur]);

  return (
    <div className="play-screen">
      <div className="tab-top">
        <Resources onShop={() => push({ kind: 'shop' })} />
      </div>
      <div className="level-path" ref={scroller}>
        {artist.albums.map((al, a) => {
          const open = s.albumsUnlocked[a];
          const levels = LEVELS.filter((l) => l.album === a);
          const done = albumComplete(s, a);
          return (
            <section key={al.id} className={`era ${open ? '' : 'locked'}`} style={{ background: `linear-gradient(180deg, ${al.palette.sky[0]}, ${al.palette.deep})` }}>
              <div className="era-head" onClick={() => push({ kind: 'album', index: a })}>
                <div className="era-cover">
                  <CoverArt cover={al.cover} motif={al.motif} p={al.palette} seed={a + 1} size={84} title={al.name} />
                </div>
                <div>
                  <div className="eyebrow" style={{ color: al.palette.glow }}>Era {a + 1} · {al.year}</div>
                  <h2>{al.name}</h2>
                  <div className="muted small">{al.mechanicLabel}</div>
                </div>
                {done && <span className="era-done"><I.check size={16} /></span>}
              </div>
              {!open && (
                <div className="era-lock">
                  <I.lock size={28} />
                  {nextAlbum === a ? (
                    <>
                      <div>Unlock the {al.name} world</div>
                      <Btn
                        tone="gold"
                        onClick={() => {
                          if (unlockAlbum(a)) {
                            sfx.reveal();
                            toast(`${al.name} unlocked!`, 'gold');
                          } else toast(`You need ${al.unlockStars} stars`, 'pink');
                        }}
                      >
                        <StarIcon size={20} /> {al.unlockStars} · Unlock
                      </Btn>
                    </>
                  ) : (
                    <div>Complete {artist.albums[a - 1]?.name} to unlock</div>
                  )}
                </div>
              )}
              <div className="nodes">
                {levels.map((l, k) => {
                  const stars = s.levelStars[l.n - 1];
                  const playable = levelPlayable(s, l.n);
                  const isCur = l.n === cur && playable;
                  const offset = Math.sin(k * 0.9) * 70;
                  return (
                    <button
                      key={l.n}
                      data-level={l.n}
                      className={`node ${stars ? 'cleared' : ''} ${isCur ? 'current' : ''} ${playable ? '' : 'locked'} ${(k + 1) % LEVELS_PER_ALBUM === 0 ? 'boss' : ''}`}
                      style={{ translate: `${offset}px 0`, ['--acc' as string]: al.palette.accent }}
                      onClick={() => (playable ? push({ kind: 'level', n: l.n }) : toast('Complete the previous level first'))}
                    >
                      <span className="node-num">{playable ? l.n : <I.lock size={18} />}</span>
                      {stars > 0 && (
                        <span className="node-stars">
                          {[0, 1, 2].map((q) => (
                            <span key={q} className={q < stars ? 'on' : ''}>
                              <StarIcon size={16} />
                            </span>
                          ))}
                        </span>
                      )}
                      {isCur && <span className="node-ring" />}
                    </button>
                  );
                }).reverse()}
              </div>
            </section>
          );
        }).reverse()}
      </div>
    </div>
  );
}
