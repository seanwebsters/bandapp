import { useState } from 'react';
import { ItemArt } from '../art/items';
import { Avatar } from '../art/people';
import type { EventDef } from '../artists/types';
import { claimEvent, eventCycle, eventState, useArtist, useGame } from '../state/store';
import { CoinIcon, I, StarIcon } from '../ui/icons';
import { Btn, fmt, fmtTime, Progress, Resources, useNow } from '../ui/kit';
import { push } from '../ui/nav';
import { useAlbumOf } from './Collection';

const KIND_LABEL: Record<EventDef['kind'], string> = {
  anniversary: 'Anniversary',
  tour: 'Tour challenge',
  tournament: 'Tournament',
  drop: 'Limited drop',
  community: 'Community milestone',
  festival: 'Seasonal festival',
};

function EventArt({ e }: { e: EventDef }) {
  return (
    <svg viewBox="0 0 120 80" className="event-art">
      <defs>
        <radialGradient id={`ea${e.id}`} cx=".5" cy=".9" r=".9">
          <stop offset="0" stopColor={e.accent} stopOpacity=".9" />
          <stop offset="1" stopColor={e.accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="120" height="80" fill={`url(#ea${e.id})`} />
      {e.kind === 'tournament' && <path d="M45,14h30v12a15,15 0 0 1 -30,0z M56,40h8v12h8v6h-24v-6h8z" fill="#ffcf5a" stroke="#8a5a00" />}
      {e.kind === 'anniversary' && (
        <g>
          <text x="60" y="52" textAnchor="middle" fontSize="40" fontWeight="900" fill="#fff" opacity=".95">10</text>
          {[20, 40, 80, 100].map((x, k) => <circle key={k} cx={x} cy={18 + (k % 2) * 10} r="3" fill={k % 2 ? '#ffcf5a' : '#ff4fb0'} />)}
        </g>
      )}
      {e.kind === 'tour' && (
        <g>
          <path d="M10,60 Q40,20 60,44 T110,24" stroke="#fff" strokeWidth="3" strokeDasharray="4 5" fill="none" />
          {[[10, 60], [60, 44], [110, 24]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r="5" fill={e.accent} stroke="#fff" strokeWidth="2" />)}
        </g>
      )}
      {e.kind === 'drop' && <g transform="translate(60 40)"><rect x="-18" y="-14" width="36" height="30" rx="4" fill="#ff4fb0" /><rect x="-20" y="-20" width="40" height="10" rx="3" fill="#ffcf5a" /><rect x="-3" y="-20" width="6" height="36" fill="#fff" opacity=".85" /></g>}
      {e.kind === 'community' && (
        <g>
          {Array.from({ length: 14 }).map((_, k) => (
            <path key={k} transform={`translate(${12 + (k % 7) * 16},${26 + Math.floor(k / 7) * 22}) scale(.5)`} d="M0,10 C-12,2 -10,-8 -4,-8 C-1,-8 0,-6 0,-4 C0,-6 1,-8 4,-8 C10,-8 12,2 0,10Z" fill={k % 3 ? '#ff6fa8' : '#fff'} />
          ))}
        </g>
      )}
      {e.kind === 'festival' && (
        <g>
          {[30, 60, 90].map((x, k) => <polygon key={k} points={`${x},18 ${x - 16},60 ${x + 16},60`} fill={['#ff4fb0', '#ffcf5a', '#8f5bff'][k]} />)}
          <path d="M0,24 Q60,40 120,24" stroke="#fff" strokeOpacity=".6" fill="none" />
        </g>
      )}
    </svg>
  );
}

export function Events() {
  const artist = useArtist();
  const s = useGame((x) => x);
  const now = useNow(1000);
  const [tab, setTab] = useState<'live' | 'board'>('live');
  const albumOf = useAlbumOf();
  const events = [...artist.events].sort((a, b) => eventCycle(a, now).endsAt - eventCycle(b, now).endsAt);
  const featured = events.find((e) => e.kind === 'tournament') ?? events[0];

  return (
    <div className="events-screen">
      <div className="tab-top">
        <Resources onShop={() => push({ kind: 'shop' })} />
      </div>
      <div className="screen-title-row">
        <div>
          <div className="eyebrow">{artist.world.locationNames.festival}</div>
          <h1>Live events</h1>
        </div>
        <div className="live-dot">LIVE</div>
      </div>
      <div className="seg wide">
        <button className={tab === 'live' ? 'on' : ''} onClick={() => setTab('live')}>Events</button>
        <button className={tab === 'board' ? 'on' : ''} onClick={() => setTab('board')}>Leaderboard</button>
      </div>

      {tab === 'live' && (
        <div className="event-list">
          {events.map((e) => {
            const st = eventState(s, e, now);
            const item = e.reward.item ? artist.specialItems.find((i) => i.id === e.reward.item) : undefined;
            return (
              <div key={e.id} className={`event-card k-${e.kind}`} style={{ ['--ev' as string]: e.accent }}>
                <div className="event-top">
                  <EventArt e={e} />
                  <div className="event-meta">
                    <span className="event-kind">{KIND_LABEL[e.kind]}</span>
                    <span className="event-timer"><I.clock size={14} /> {fmtTime(st.endsAt - now)}</span>
                  </div>
                </div>
                <h3>{e.title}</h3>
                <p className="muted small">{e.subtitle}</p>
                <Progress value={st.progress} max={e.target} tone="gold" label={`${fmt(st.progress)} / ${fmt(e.target)}`} />
                <div className="event-bottom">
                  <div className="event-rewards">
                    {item && <span className="ev-item"><ItemArt item={item} album={albumOf(item)} size={40} /></span>}
                    {e.reward.coins && <span><CoinIcon size={18} /> {fmt(e.reward.coins)}</span>}
                    {e.reward.stars && <span><StarIcon size={18} /> {e.reward.stars}</span>}
                    {e.reward.boosters && <span><I.sparkle size={16} /> {e.reward.boosters} boosters</span>}
                  </div>
                  {st.claimed ? (
                    <span className="claimed">Claimed</span>
                  ) : st.done ? (
                    <Btn size="sm" tone="gold" onClick={() => claimEvent(e)}>Claim</Btn>
                  ) : (
                    <Btn size="sm" tone="pink" onClick={() => push({ kind: 'level', n: Math.max(1, s.levelStars.findIndex((x) => x === 0) + 1 || 40) })}>Play</Btn>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'board' && <Leaderboard e={featured} now={now} />}
    </div>
  );
}

function Leaderboard({ e, now }: { e: EventDef; now: number }) {
  const artist = useArtist();
  const s = useGame((x) => x);
  const st = eventState(s, e, now);
  const { cycle, frac } = eventCycle(e, now);
  const rows = artist.rivals.map((r, k) => {
    const base = ((cycle * 31 + k * 97) % 100) / 100;
    const score = Math.round(e.target * (0.25 + base * 1.1) * Math.pow(Math.min(1, frac + 0.05), 0.7));
    return { name: r.name, city: r.city, tint: r.tint, score, you: false, k };
  });
  rows.push({ name: s.profile.name || 'You', city: 'Your city', tint: '#ffffff', score: st.progress, you: true, k: 99 });
  rows.sort((a, b) => b.score - a.score);
  return (
    <div className="leaderboard">
      <div className="lb-head">
        <I.trophy size={22} />
        <div>
          <strong>{e.title}</strong>
          <div className="muted small">Ends in {fmtTime(st.endsAt - now)} · Demo leaderboard with fictional fans</div>
        </div>
      </div>
      {rows.map((r, i) => (
        <div key={r.name + r.k} className={`lb-row ${r.you ? 'you' : ''} ${i < 3 ? `top${i}` : ''}`}>
          <span className="lb-rank">{i + 1}</span>
          <span className="lb-av">
            {r.you ? <Avatar a={s.profile.avatar} size={36} ring={false} /> : <span className="lb-init" style={{ background: r.tint }}>{r.name[0].toUpperCase()}</span>}
          </span>
          <span className="lb-name">
            {r.name}
            <small>{r.city}</small>
          </span>
          <span className="lb-score">{fmt(r.score)}</span>
        </div>
      ))}
    </div>
  );
}
