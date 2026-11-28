import { useState } from 'react';
import { sfx } from '../audio/audio';
import { ItemArt } from '../art/items';
import { LINE_V, DISCO, BOMB } from '../engine/match3';
import { spriteUrl } from '../game/sprites';
import { BOOSTERS, COIN_PACKS, DECOR, PASS_FREE, PASS_PREMIUM, PASS_TIERS, PASS_XP_PER_TIER } from '../state/content';
import {
  buyBooster, buyDecor, claimPass, livesNow, MAX_LIVES, passTier, refillLives, rewardLabel, simulatePurchase, toast, useArtist, useGame,
} from '../state/store';
import { CoinIcon, HeartIcon, I, StarIcon } from '../ui/icons';
import { Btn, fmt, Modal, Progress, Resources, ScreenHeader } from '../ui/kit';
import { pop } from '../ui/nav';
import { useAlbumOf } from './Collection';

const LIFE_PRICE = 700;

function Confirm({ title, price, onYes, onNo }: { title: string; price: string; onYes: () => void; onNo: () => void }) {
  return (
    <Modal onClose={onNo} title="Confirm purchase" className="small-modal">
      <p><strong>{title}</strong></p>
      <p className="muted small">Prototype: this purchase is simulated. No payment is taken and no card details are requested.</p>
      <Btn tone="green" size="lg" wide onClick={onYes}>Buy for {price} (simulated)</Btn>
      <Btn tone="ghost" wide onClick={onNo}>Cancel</Btn>
    </Modal>
  );
}

export function Shop({ section }: { section?: string }) {
  const artist = useArtist();
  const s = useGame((x) => x);
  const albumOf = useAlbumOf();
  const [confirm, setConfirm] = useState<null | { title: string; price: string; run: () => void }>(null);
  const { lives } = livesNow(s);
  const limited = artist.specialItems.find((i) => i.id.endsWith('-se-shop'))!;

  const coinBuy = (fn: () => boolean, ok: string) => {
    if (fn()) {
      sfx.coin();
      toast(ok, 'gold');
    } else toast('Not enough coins', 'pink');
  };

  return (
    <div className="overlay-screen shop-screen">
      <ScreenHeader title="Shop" sub="Everything here is optional — the game is fully playable for free." onBack={pop} />
      <Resources onShop={() => {}} compact />
      <div className="shop-body">
        <div className="shop-banner" onClick={() => setConfirm({ title: `${artist.fanPassName} — monthly`, price: '£4.99', run: () => simulatePurchase('pass') })}>
          <div className="banner-crown"><I.crown size={34} /></div>
          <div>
            <div className="eyebrow">Monthly</div>
            <h2>{artist.fanPassName}</h2>
            <div className="small">Premium reward track, exclusive cosmetics and a holographic special-edition jacket.</div>
          </div>
          <span className="banner-price">{s.pass.active ? 'Active' : '£4.99'}</span>
        </div>

        <section className={section === 'coins' ? 'focus' : ''}>
          <h3>Coins</h3>
          <div className="shop-grid three">
            {COIN_PACKS.map((p, k) => (
              <button key={p.id} className="shop-item" onClick={() => setConfirm({ title: `${fmt(p.coins)} coins`, price: p.price, run: () => { simulatePurchase('coins', p.coins); sfx.coin(); toast(`+${fmt(p.coins)} coins`, 'gold'); } })}>
                {p.tag && <span className="shop-tag">{p.tag}</span>}
                <span className="coin-stack">
                  {Array.from({ length: k + 2 }).map((_, q) => <span key={q} style={{ transform: `translate(${(q % 2) * 10 - 5}px, ${-q * 6}px)` }}><CoinIcon size={40} /></span>)}
                </span>
                <strong>{fmt(p.coins)}</strong>
                <span className="price">{p.price}</span>
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3>Lives</h3>
          <div className="shop-row">
            <HeartIcon size={44}>{lives}</HeartIcon>
            <div className="grow">
              <strong>Full refill</strong>
              <div className="muted small">Instantly refill to {MAX_LIVES} lives</div>
            </div>
            <Btn tone="gold" size="sm" disabled={lives >= MAX_LIVES} onClick={() => coinBuy(() => refillLives(LIFE_PRICE), 'Lives refilled')}>
              <CoinIcon size={18} /> {LIFE_PRICE}
            </Btn>
          </div>
        </section>

        <section className={section === 'boosters' ? 'focus' : ''}>
          <h3>Boosters</h3>
          <div className="shop-grid two">
            {BOOSTERS.map((b) => (
              <div key={b.id} className="shop-item booster-item">
                <span className="booster-orb">
                  {b.id === 'hammer' && <img src={spriteUrl(0, BOMB, 96)} alt="" />}
                  {b.id === 'row' && <img src={spriteUrl(4, LINE_V, 96)} alt="" />}
                  {b.id === 'shuffle' && <I.shuffle size={30} />}
                  {b.id === 'moves' && <img src={spriteUrl(-1, DISCO, 96)} alt="" />}
                </span>
                <strong>{b.name}</strong>
                <span className="muted small">{b.desc} · Owned {s.boosters[b.id]}</span>
                <Btn tone="gold" size="sm" onClick={() => coinBuy(() => buyBooster(b.id), `${b.name} added`)}>
                  <CoinIcon size={18} /> {b.price}
                </Btn>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3>Limited edition</h3>
          <div className="shop-row limited">
            <span className="limited-art"><ItemArt item={limited} album={albumOf(limited)} size={72} /></span>
            <div className="grow">
              <strong>{limited.name}</strong>
              <div className="muted small">{limited.description}</div>
            </div>
            {s.boughtLimited ? <span className="claimed">Owned</span> : (
              <Btn tone="pink" size="sm" onClick={() => setConfirm({ title: limited.name, price: '£2.99', run: () => simulatePurchase('limited') })}>£2.99</Btn>
            )}
          </div>
        </section>

        <section className={section === 'decor' ? 'focus' : ''}>
          <h3>Backstage decorations</h3>
          <div className="shop-grid three">
            {DECOR.filter((d) => !d.free).map((d) => {
              const owned = s.ownedDecor.includes(d.id);
              return (
                <button key={d.id} className="shop-item decor-item" onClick={() => (owned ? buyDecor(d.id) && toast(`${d.name} applied`, 'gold') : coinBuy(() => buyDecor(d.id), `${d.name} unlocked`))}>
                  <span className="decor-swatch" style={{ background: `linear-gradient(135deg, ${d.color}, ${d.color2})` }} />
                  <strong>{d.name}</strong>
                  <span className="price">{owned ? (s.decor[d.slot] === d.id ? 'Applied' : 'Apply') : <><CoinIcon size={16} /> {fmt(d.price)}</>}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
      {confirm && (
        <Confirm
          title={confirm.title}
          price={confirm.price}
          onNo={() => setConfirm(null)}
          onYes={() => {
            confirm.run();
            setConfirm(null);
          }}
        />
      )}
    </div>
  );
}

export function FanPass() {
  const artist = useArtist();
  const s = useGame((x) => x);
  const tier = passTier(s);
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="overlay-screen pass-screen">
      <ScreenHeader title={artist.fanPassName} sub="Earn pass XP from every level you play." onBack={pop} />
      <div className="pass-hero">
        <div className="pass-level">
          <span>Tier</span>
          <strong>{tier}</strong>
        </div>
        <div className="grow">
          <Progress value={s.pass.xp % PASS_XP_PER_TIER} max={PASS_XP_PER_TIER} tone="gold" label={tier >= PASS_TIERS ? 'Max tier' : `${s.pass.xp % PASS_XP_PER_TIER} / ${PASS_XP_PER_TIER} XP`} />
          <div className="muted small">Monthly challenges · exclusive cosmetics · special-edition collectible</div>
        </div>
        {!s.pass.active && <Btn tone="gold" size="sm" onClick={() => setConfirm(true)}>Unlock £4.99</Btn>}
      </div>
      <div className="pass-track">
        <div className="pass-cols"><span>Free</span><span /><span className="prem">Premium</span></div>
        {Array.from({ length: PASS_TIERS }).map((_, t) => {
          const reached = t < tier;
          const fr = PASS_FREE[t];
          const pr = PASS_PREMIUM[t];
          const fClaimed = s.pass.free.includes(t);
          const pClaimed = s.pass.premium.includes(t);
          return (
            <div key={t} className={`pass-row ${reached ? 'reached' : ''}`}>
              <button className={`pass-cell ${fClaimed ? 'claimed' : ''}`} disabled={!reached || fClaimed} onClick={() => claimPass('free', t)}>
                {fClaimed ? <I.check size={16} /> : rewardIcon(fr)} <span>{rewardLabel(fr)}</span>
              </button>
              <span className="pass-node">{t + 1}</span>
              <button className={`pass-cell prem ${pClaimed ? 'claimed' : ''} ${s.pass.active ? '' : 'locked'}`} disabled={!reached || pClaimed || !s.pass.active} onClick={() => claimPass('premium', t)}>
                {!s.pass.active ? <I.lock size={14} /> : pClaimed ? <I.check size={16} /> : rewardIcon(pr)} <span>{rewardLabel(pr)}</span>
              </button>
            </div>
          );
        })}
      </div>
      {confirm && (
        <Confirm title={`${artist.fanPassName} — 30 days`} price="£4.99" onNo={() => setConfirm(false)} onYes={() => { simulatePurchase('pass'); setConfirm(false); toast(`${artist.fanPassName} activated`, 'gold'); }} />
      )}
    </div>
  );
}

function rewardIcon(r: { coins?: number; stars?: number; booster?: string; decor?: string; item?: string }) {
  if (r.coins) return <CoinIcon size={20} />;
  if (r.stars) return <StarIcon size={20} />;
  if (r.item) return <I.sparkle size={18} />;
  if (r.decor) return <I.gift size={18} />;
  return <I.bolt size={18} />;
}
