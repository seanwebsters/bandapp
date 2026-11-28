import { useState } from 'react';
import { sfx } from '../audio/audio';
import { Backstage, BUILDINGS } from '../art/buildings';
import type { LocationId } from '../artists/types';
import { DECOR, LOCATIONS } from '../state/content';
import { buildTask, getState, toast, useArtist, useGame } from '../state/store';
import { I, StarIcon } from '../ui/icons';
import { Btn, Modal } from '../ui/kit';
import { pop, push, replaceTop, setTab } from '../ui/nav';

export function BackstageArt({ stage }: { stage: number }) {
  const decor = useGame((s) => s.decor);
  const find = (id: string) => DECOR.find((d) => d.id === id);
  return <Backstage stage={stage} wall={find(decor.wall)?.color} sofa={find(decor.sofa)?.color} lights={find(decor.lights)?.color} />;
}

function Art({ id, stage }: { id: LocationId; stage: number }) {
  const B = BUILDINGS[id];
  return (
    <svg viewBox="-190 -215 380 270" className="loc-art">
      <defs>
        <linearGradient id="ledgrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff4fd8" />
          <stop offset=".5" stopColor="#8f5bff" />
          <stop offset="1" stopColor="#4fd1ff" />
        </linearGradient>
        <radialGradient id="locFloor">
          <stop offset="0" stopColor="#4a8a5a" />
          <stop offset="1" stopColor="#2a4a3a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={20} rx={250} ry={110} fill="url(#locFloor)" />
      {id === 'backstage' ? <BackstageArt stage={stage} /> : <B stage={stage} />}
    </svg>
  );
}

export function LocationSheet({ id }: { id: LocationId }) {
  const artist = useArtist();
  const def = LOCATIONS.find((l) => l.id === id)!;
  const stage = useGame((s) => s.locations[id]);
  const stars = useGame((s) => s.stars);
  const [preview, setPreview] = useState<'now' | 'next'>('now');
  const [burst, setBurst] = useState(0);
  const next = def.tasks[stage];
  const done = !next;
  const shown = preview === 'next' && next ? stage + 1 : stage;

  const build = () => {
    if (!next) return;
    if (getState().stars < next.cost) {
      toast(`You need ${next.cost - getState().stars} more star${next.cost - getState().stars > 1 ? 's' : ''} — play a level!`, 'pink');
      return;
    }
    if (buildTask(id)) {
      sfx.build();
      setPreview('now');
      setBurst((b) => b + 1);
      toast(`${next.name} — complete!`, 'gold');
    }
  };

  const enter = () => {
    if (def.opens === 'collection') {
      pop();
      setTab('collection');
    } else if (def.opens === 'events') {
      pop();
      setTab('events');
    } else if (def.opens === 'vault') replaceTop({ kind: 'vault' });
    else if (def.opens === 'backstage') replaceTop({ kind: 'backstage' });
  };

  return (
    <Modal onClose={pop} className="sheet location-sheet">
      <div className="loc-head">
        <div className="eyebrow">{artist.name} · World</div>
        <h2>{artist.world.locationNames[id]}</h2>
        <p className="muted">{def.blurb}</p>
      </div>
      <div className={`loc-stage ${burst ? 'built' : ''}`} key={burst}>
        <Art id={id} stage={shown} />
        {burst > 0 && (
          <div className="build-burst">
            {Array.from({ length: 14 }).map((_, k) => (
              <i key={k} style={{ ['--a' as string]: `${k * 25.7}deg`, ['--d' as string]: `${k * 0.02}s` }} />
            ))}
          </div>
        )}
        {next && (
          <div className="seg">
            <button className={preview === 'now' ? 'on' : ''} onClick={() => setPreview('now')}>Now</button>
            <button className={preview === 'next' ? 'on' : ''} onClick={() => setPreview('next')}>After</button>
          </div>
        )}
      </div>
      <div className="stage-dots">
        {def.tasks.map((_, k) => (
          <span key={k} className={k < stage ? 'on' : ''} />
        ))}
      </div>
      <div className="task-list">
        {def.tasks.map((t, k) => (
          <div key={k} className={`task ${k < stage ? 'done' : k === stage ? 'current' : 'later'}`}>
            <span className="task-check">{k < stage ? <I.check size={14} /> : k + 1}</span>
            <span className="task-name">{t.name}</span>
            <span className="task-cost">
              {k < stage ? 'Done' : (
                <>
                  <StarIcon size={18} /> {t.cost}
                </>
              )}
            </span>
          </div>
        ))}
      </div>
      <div className="sheet-actions">
        {!done && (
          <Btn tone={stars >= next.cost ? 'gold' : 'purple'} size="lg" wide onClick={build}>
            <StarIcon size={22} /> {next.cost} · {next.name}
          </Btn>
        )}
        {done && <div className="complete-banner">Fully restored</div>}
        {def.opens && stage > 0 && (
          <Btn tone="pink" size="lg" wide onClick={enter}>
            Enter {artist.world.locationNames[id]}
          </Btn>
        )}
        {stars < (next?.cost ?? 0) && (
          <Btn tone="green" wide onClick={() => replaceTop({ kind: 'level', n: currentLevelSafe() })}>
            Play to earn stars
          </Btn>
        )}
      </div>
    </Modal>
  );
}

function currentLevelSafe() {
  const s = getState();
  const i = s.levelStars.findIndex((x) => x === 0);
  return i < 0 ? s.levelStars.length : i + 1;
}

export { push };
