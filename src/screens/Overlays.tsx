import { useEffect, useState } from 'react';
import { sfx, unlockAudio } from '../audio/audio';
import { ItemArt } from '../art/items';
import { Avatar } from '../art/people';
import type { ItemDef } from '../artists/types';
import { rankForLevel } from '../state/content';
import { onReward, setOnboarding, setProfile, useArtist, useGame, type Reward } from '../state/store';
import { CoinIcon, I, StarIcon } from '../ui/icons';
import { Btn, CATEGORY_LABEL, Logo, Modal, RARITY_LABEL } from '../ui/kit';
import { push, setTab, useNav } from '../ui/nav';
import { useAlbumOf } from './Collection';
import { SafeImg } from '../ui/SafeImg';

// ------------------------------------------------------------ Reward layer
export function RewardLayer() {
  const [queue, setQueue] = useState<Reward[]>([]);
  const [toasts, setToasts] = useState<{ id: number; text: string; tone: string }[]>([]);
  useEffect(
    () =>
      onReward((r) => {
        if (r.kind === 'toast') {
          const id = Math.random();
          setToasts((t) => [...t.slice(-2), { id, text: r.text, tone: r.tone ?? 'plain' }]);
          setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
          return;
        }
        setQueue((q) => [...q, r]);
      }),
    [],
  );
  const cur = queue[0];
  const next = () => setQueue((q) => q.slice(1));
  return (
    <>
      <div className="toasts">
        {toasts.map((t) => (
          <div key={t.id} className={`toast tone-${t.tone}`}>{t.text}</div>
        ))}
      </div>
      {cur?.kind === 'item' && <ItemReveal key={Math.random()} item={cur.item} duplicate={cur.duplicate} onDone={next} />}
      {cur?.kind === 'quest' && (
        <Modal onClose={next} className="quest-modal">
          <div className="quest-burst"><I.trophy size={54} /></div>
          <div className="eyebrow">Achievement unlocked</div>
          <h2>{cur.title}</h2>
          <div className="win-rewards">
            {cur.reward.coins ? <div className="rw"><CoinIcon size={28} /> +{cur.reward.coins}</div> : null}
            {cur.reward.stars ? <div className="rw"><StarIcon size={28} /> +{cur.reward.stars}</div> : null}
            {cur.reward.xp ? <div className="rw"><span className="xp-chip">XP</span> +{cur.reward.xp}</div> : null}
          </div>
          <Btn tone="gold" wide onClick={next}>Brilliant</Btn>
        </Modal>
      )}
      {cur?.kind === 'levelup' && <LevelUp level={cur.level} onDone={next} />}
    </>
  );
}

function LevelUp({ level, onDone }: { level: number; onDone: () => void }) {
  const avatar = useGame((s) => s.profile.avatar);
  useEffect(() => sfx.win(), []);
  return (
    <Modal onClose={onDone} className="levelup-modal">
      <div className="lu-ring"><Avatar a={avatar} size={110} /></div>
      <div className="eyebrow">Fan level up</div>
      <h2>Level {level}</h2>
      <div className="rank-name">{rankForLevel(level)}</div>
      <Btn tone="gold" wide onClick={onDone}>Keep playing</Btn>
    </Modal>
  );
}

function ItemReveal({ item, duplicate, onDone }: { item: ItemDef; duplicate?: boolean; onDone: () => void }) {
  const albumOf = useAlbumOf();
  const [flipped, setFlipped] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => {
      setFlipped(true);
      sfx.reveal();
    }, 700);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className={`reveal r-${item.rarity}`} onClick={() => flipped && onDone()}>
      <div className="reveal-rays" />
      <div className="reveal-sparks">
        {Array.from({ length: 18 }).map((_, k) => <i key={k} style={{ ['--a' as string]: `${k * 20}deg`, ['--d' as string]: `${(k % 6) * 0.05}s` }} />)}
      </div>
      <div className="reveal-label">{duplicate ? 'Duplicate · +100 coins' : 'New collectible!'}</div>
      <div className={`flip-card ${flipped ? 'flipped' : ''}`}>
        <div className="flip-back">
          <span className="flip-logo"><StarIcon size={60} /></span>
        </div>
        <div className={`flip-front r-${item.rarity}`}>
          <span className={`rarity-tag r-${item.rarity}`}>{item.special ? 'Special Edition' : RARITY_LABEL[item.rarity]}</span>
          <ItemArt item={item} album={albumOf(item)} size={170} />
          <strong>{item.name}</strong>
          <small>{CATEGORY_LABEL[item.category]}</small>
        </div>
      </div>
      {flipped && <div className="reveal-desc">{item.description}</div>}
      {flipped && <div className="tap-hint">Tap to continue</div>}
    </div>
  );
}

// -------------------------------------------------------------- Onboarding
export function Onboarding() {
  const artist = useArtist();
  const step = useGame((s) => s.onboarding);
  const studio = useGame((s) => s.locations.studio);
  const name = useGame((s) => s.profile.name);
  const avatar = useGame((s) => s.profile.avatar);
  const nav = useNav();
  const [draft, setDraft] = useState(name);

  useEffect(() => {
    if (step === 4 && studio > 0) setOnboarding(5);
  }, [step, studio]);

  if (step >= 99) return null;

  if (step === 0) {
    return (
      <div className="splash" onClick={() => { unlockAudio(); sfx.reveal(); setOnboarding(1); }}>
        {artist.assets?.splash && <SafeImg src={artist.assets.splash} className="splash-photo" fallback={null} />}
        <div className="splash-crowd" />
        <div className="splash-beams"><i /><i /><i /><i /></div>
        <div className="splash-content">
          <div className="bandapp-mark">bandapp<span>.</span></div>
          <div className="splash-tag">PLAY YOUR FANDOM</div>
          <div className="splash-welcome">Welcome to the world of</div>
          <Logo size={1.5} />
          <div className="splash-strap">{artist.strapline}</div>
          <Btn tone="pink" size="lg">Enter the world</Btn>
        </div>
      </div>
    );
  }

  const free = nav.stack.length === 0;
  if (step >= 1 && step <= 3 && free && nav.tab === 'world') {
    return (
      <div className="coach">
        <div className="coach-card">
          <div className="eyebrow">Step 1 of 6</div>
          <h3>Explore your music universe</h3>
          <p>This is {artist.world.title} — it's a bit run-down. Drag to look around: the studio, the arena and five album worlds are all waiting.</p>
          <Btn tone="green" wide onClick={() => { setOnboarding(2); push({ kind: 'level', n: 1 }); }}>Play your first level</Btn>
        </div>
      </div>
    );
  }
  if (step === 4 && free && nav.tab === 'world') {
    return (
      <div className="coach">
        <div className="coach-card">
          <div className="eyebrow">Step 3 of 6</div>
          <h3>You earned stars!</h3>
          <p>Spend them to restore {artist.world.locationNames.studio}. Every upgrade transforms your world.</p>
          <Btn tone="gold" wide onClick={() => push({ kind: 'location', id: 'studio' })}><StarIcon size={20} /> Restore the studio</Btn>
        </div>
      </div>
    );
  }
  if (step === 5 && free) {
    return (
      <div className="coach">
        <div className="coach-card">
          <div className="eyebrow">Step 4 of 6</div>
          <h3>Your first collectible</h3>
          <p>Every level can drop rare items from {artist.name}'s history. Complete sets for big rewards.</p>
          <Btn tone="pink" wide onClick={() => { setTab('collection'); setOnboarding(6); }}>Open the collection</Btn>
        </div>
      </div>
    );
  }
  if (step === 6 && free) {
    return (
      <Modal noClose className="passport-gift">
        <div className="eyebrow">Step 5 of 6</div>
        <h2>Your Fan Passport</h2>
        <p className="muted">Your digital fan identity. It levels up, collects concert stamps and shows the world what kind of fan you are.</p>
        <div className="mini-passport">
          <Avatar a={avatar} size={84} />
          <div>
            <div className="field-label">Name</div>
            <input className="name-input" value={draft} placeholder="Your fan name" maxLength={18} onChange={(e) => setDraft(e.target.value)} autoFocus />
            <div className="rank-name">New Listener</div>
          </div>
        </div>
        <Btn
          tone="gold"
          size="lg"
          wide
          onClick={() => {
            setProfile({ name: draft.trim() || 'Superfan' });
            setOnboarding(99);
            setTab('profile');
            sfx.win();
          }}
        >
          Claim my passport
        </Btn>
      </Modal>
    );
  }
  return null;
}
