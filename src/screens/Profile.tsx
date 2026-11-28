import { useRef, useState } from 'react';
import { setMusicEnabled, setSfx, startAmbient } from '../audio/audio';
import { CoverArt } from '../art/items';
import { Avatar, FRAMES, HAIR_COLORS, HAIRSTYLES, OUTFITS, SKINS } from '../art/people';
import { allItems } from '../artists';
import { fanLevelFromXp, rankForLevel, rankIndex, RANKS, xpForLevel } from '../state/content';
import {
  achievementsEarned, collectionPct, levelsCompleted, setProfile, setSettings, useArtist, useGame, type Avatar as AvatarT,
} from '../state/store';
import { I } from '../ui/icons';
import { Btn, Modal, Progress, Resources } from '../ui/kit';
import { push } from '../ui/nav';

export function Profile() {
  const artist = useArtist();
  const s = useGame((x) => x);
  const [editing, setEditing] = useState(false);
  const taps = useRef(0);
  const lvl = fanLevelFromXp(s.xp);
  const rank = rankForLevel(lvl);
  const ri = rankIndex(lvl);
  const xp0 = xpForLevel(lvl);
  const xp1 = xpForLevel(lvl + 1);
  const ach = achievementsEarned(s, artist);
  const fav = artist.albums[s.profile.favourite] ?? artist.albums[0];
  const stampDefs = [
    ...artist.albums.map((a, k) => ({ id: `album-${k}`, label: a.name, sub: `${a.year} tour`, color: a.palette.accent, motif: a })),
    ...artist.events.slice(0, 4).map((e) => ({ id: `event-${e.id}`, label: e.title.split(':')[0].slice(0, 16), sub: 'Event', color: e.accent, motif: null })),
  ];
  const owned = allItems(artist).filter((i) => s.items[i.id]).length;

  return (
    <div className="profile-screen">
      <div className="tab-top">
        <Resources onShop={() => push({ kind: 'shop' })} />
      </div>
      <div className={`passport rank-${ri}`}>
        <div className="passport-band">
          <span>FAN PASSPORT</span>
          <span>{artist.name}</span>
        </div>
        <div className="passport-main">
          <button className="passport-photo" onClick={() => setEditing(true)} aria-label="Edit avatar">
            <Avatar a={s.profile.avatar} size={104} />
            <span className="edit-chip">Edit</span>
          </button>
          <div className="passport-id">
            <div className="field-label">Name</div>
            <input
              className="name-input"
              value={s.profile.name}
              placeholder="Your fan name"
              maxLength={18}
              onChange={(e) => setProfile({ name: e.target.value })}
            />
            <div className="field-label">Rank</div>
            <div className="rank-name">{rank}</div>
            <div className="field-label">Fan level {lvl}</div>
            <Progress value={s.xp - xp0} max={xp1 - xp0} tone="gold" label={`${s.xp - xp0} / ${xp1 - xp0} XP`} />
          </div>
        </div>
        <div className="rank-track">
          {RANKS.map((r, k) => (
            <div key={r} className={`rank-step ${k <= ri ? 'on' : ''}`}>
              <span className="rank-gem" />
              <small>{r}</small>
            </div>
          ))}
        </div>
        <div className="mrz">P&lt;{artist.id.toUpperCase().replace(/-/g, '<')}&lt;&lt;{(s.profile.name || 'FAN').toUpperCase().replace(/\s/g, '<')}&lt;&lt;&lt;{String(s.createdAt).slice(-8)}</div>
      </div>

      <div className="stat-grid">
        <div className="stat"><strong>{s.streak}</strong><span>Day streak</span></div>
        <div className="stat"><strong>{s.daysPlayed}</strong><span>Days played</span></div>
        <div className="stat"><strong>{levelsCompleted(s)}</strong><span>Levels</span></div>
        <div className="stat"><strong>{collectionPct(s, artist)}%</strong><span>Collection</span></div>
        <div className="stat"><strong>{s.starsEarned}</strong><span>Stars earned</span></div>
        <div className="stat"><strong>{owned}</strong><span>Items</span></div>
      </div>

      <section className="card">
        <h3>Favourite album</h3>
        <div className="fav-row">
          {artist.albums.map((a, k) => (
            <button key={a.id} className={`fav ${s.profile.favourite === k ? 'on' : ''}`} onClick={() => setProfile({ favourite: k })}>
              <CoverArt cover={a.cover} motif={a.motif} p={a.palette} seed={k + 1} size={58} />
            </button>
          ))}
        </div>
        <div className="muted small">{fav.name} — {fav.tagline}</div>
      </section>

      <section className="card">
        <h3>Concert stamps</h3>
        <div className="stamps">
          {stampDefs.map((st, k) => {
            const got = s.stamps.includes(st.id);
            return (
              <div key={st.id} className={`stamp ${got ? 'got' : ''}`} style={{ ['--st' as string]: st.color, transform: `rotate(${((k * 37) % 17) - 8}deg)` }}>
                <span className="stamp-ring">
                  <span className="stamp-label">{got ? st.label : '?'}</span>
                  <span className="stamp-sub">{got ? st.sub : 'Locked'}</span>
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card">
        <h3>Achievements <span className="muted small">{ach.filter((a) => a.earned).length}/{ach.length}</span></h3>
        <div className="ach-list">
          {ach.map((a) => (
            <div key={a.id} className={`ach ${a.earned ? 'on' : ''}`}>
              <span className="ach-medal">{a.earned ? <I.trophy size={18} /> : <I.lock size={16} />}</span>
              <span>
                <strong>{a.title}</strong>
                <small>{a.desc}</small>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="card settings">
        <h3>Settings</h3>
        <label className="toggle">
          <span><I.sound size={18} /> Sound effects</span>
          <input type="checkbox" checked={s.settings.sfx} onChange={(e) => { setSettings({ sfx: e.target.checked }); setSfx(e.target.checked); }} />
        </label>
        <label className="toggle">
          <span><I.music size={18} /> Music</span>
          <input
            type="checkbox"
            checked={s.settings.music}
            onChange={(e) => {
              setSettings({ music: e.target.checked });
              setMusicEnabled(e.target.checked);
              if (e.target.checked) startAmbient(artist.albums[0].music);
            }}
          />
        </label>
        <Btn tone="ghost" wide onClick={() => push({ kind: 'pass' })}>{artist.fanPassName}</Btn>
      </section>

      <div
        className="version"
        onClick={() => {
          taps.current++;
          if (taps.current >= 5) {
            taps.current = 0;
            push({ kind: 'dev' });
          }
        }}
      >
        BandApp platform v1.0 · {artist.name} edition
      </div>
      {editing && <AvatarEditor onClose={() => setEditing(false)} />}
    </div>
  );
}

function AvatarEditor({ onClose }: { onClose: () => void }) {
  const a = useGame((s) => s.profile.avatar);
  const set = (p: Partial<AvatarT>) => setProfile({ avatar: { ...a, ...p } });
  const Row = ({ label, colors, value, k }: { label: string; colors: string[]; value: number; k: keyof AvatarT }) => (
    <div className="av-row">
      <div className="field-label">{label}</div>
      <div className="swatches">
        {colors.map((c, i) => (
          <button key={i} className={`swatch ${value === i ? 'on' : ''}`} style={{ background: c }} onClick={() => set({ [k]: i } as Partial<AvatarT>)} />
        ))}
      </div>
    </div>
  );
  return (
    <Modal onClose={onClose} title="Your avatar" className="avatar-modal">
      <div className="av-preview">
        <Avatar a={a} size={140} />
      </div>
      <div className="av-row">
        <div className="field-label">Hair</div>
        <div className="chip-row wrap">
          {HAIRSTYLES.map((h, i) => (
            <button key={h} className={`chip ${a.hair === i ? 'on' : ''}`} onClick={() => set({ hair: i })}>{h}</button>
          ))}
        </div>
      </div>
      <Row label="Skin" colors={SKINS} value={a.skin} k="skin" />
      <Row label="Hair colour" colors={HAIR_COLORS} value={a.hairColor} k="hairColor" />
      <Row label="Outfit" colors={OUTFITS} value={a.outfit} k="outfit" />
      <Row label="Frame" colors={FRAMES} value={a.frame} k="frame" />
      <Btn tone="pink" wide onClick={onClose}>Done</Btn>
    </Modal>
  );
}
