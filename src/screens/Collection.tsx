import { useEffect, useState } from 'react';
import { ItemArt } from '../art/items';
import { allItems } from '../artists';
import type { Category, ItemDef } from '../artists/types';
import { claimSet, collectionPct, markItemsSeen, useArtist, useGame } from '../state/store';
import { CoinIcon, StarIcon } from '../ui/icons';
import { Btn, CATEGORY_LABEL, Modal, Progress, RARITY_LABEL, Resources } from '../ui/kit';
import { push } from '../ui/nav';

const CATS = Object.keys(CATEGORY_LABEL) as Category[];

export function useAlbumOf() {
  const artist = useArtist();
  return (item: ItemDef) => (item.album >= 0 ? artist.albums[item.album] : { ...artist.albums[3], name: 'Special Edition', palette: { ...artist.albums[3].palette, accent: '#ffcf5a', glow: '#fff3c4' } });
}

export function Cabinet({ item, owned, isNew, onClick }: { item: ItemDef; owned: boolean; isNew?: boolean; onClick: () => void }) {
  const albumOf = useAlbumOf();
  return (
    <button className={`cabinet r-${item.rarity} ${owned ? 'owned' : 'missing'} ${item.special ? 'special' : ''}`} onClick={onClick}>
      <span className="cabinet-glass">
        <span className="cabinet-light" />
        <ItemArt item={item} album={albumOf(item)} size={92} locked={!owned} />
        <span className="cabinet-plinth" />
      </span>
      <span className="cabinet-name">{owned ? item.name : '???'}</span>
      <span className={`rarity-tag r-${item.rarity}`}>{RARITY_LABEL[item.rarity]}</span>
      {isNew && <span className="new-tag">NEW</span>}
    </button>
  );
}

export function ItemDetail({ item, onClose }: { item: ItemDef; onClose: () => void }) {
  const owned = useGame((s) => !!s.items[item.id]);
  const albumOf = useAlbumOf();
  const album = albumOf(item);
  return (
    <Modal onClose={onClose} className={`item-detail r-${item.rarity}`}>
      <div className="detail-stage">
        <div className="detail-rays" />
        <div className="detail-art">
          <ItemArt item={item} album={album} size={220} locked={!owned} />
        </div>
      </div>
      <span className={`rarity-tag big r-${item.rarity}`}>{item.special ? 'Special Edition · ' : ''}{RARITY_LABEL[item.rarity]}</span>
      <h2>{owned ? item.name : 'Undiscovered'}</h2>
      <div className="eyebrow">{album.name} · {CATEGORY_LABEL[item.category]}</div>
      <p className="muted">{owned ? item.description : item.special ? 'A limited special edition. Find it in events, the Fan Pass or the shop.' : `Clear levels in the ${album.name} world to discover this item.`}</p>
    </Modal>
  );
}

export function Collection() {
  const artist = useArtist();
  const items = useGame((s) => s.items);
  const newItems = useGame((s) => s.newItems);
  const setsClaimed = useGame((s) => s.setsClaimed);
  const s = useGame((x) => x);
  const [mode, setMode] = useState<'sets' | 'cats'>('sets');
  const [cat, setCat] = useState<Category>('outfit');
  const [open, setOpen] = useState<ItemDef | null>(null);
  const [fresh] = useState(newItems);
  const all = allItems(artist);
  const pct = collectionPct(s, artist);

  useEffect(() => {
    const t = setTimeout(markItemsSeen, 1500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="collection-screen">
      <div className="tab-top">
        <Resources onShop={() => push({ kind: 'shop' })} />
      </div>
      <div className="museum-hero">
        <div>
          <div className="eyebrow">{artist.world.locationNames.museum}</div>
          <h1>The Collection</h1>
          <div className="muted small">{all.filter((i) => items[i.id]).length} of {all.length} collected</div>
        </div>
        <div className="ring" style={{ ['--p' as string]: pct }}>
          <span>{pct}%</span>
        </div>
      </div>
      <div className="seg wide">
        <button className={mode === 'sets' ? 'on' : ''} onClick={() => setMode('sets')}>Album sets</button>
        <button className={mode === 'cats' ? 'on' : ''} onClick={() => setMode('cats')}>Categories</button>
      </div>

      {mode === 'cats' && (
        <div className="chip-row">
          {CATS.map((c) => (
            <button key={c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>
              {CATEGORY_LABEL[c]}
            </button>
          ))}
        </div>
      )}

      <div className="collection-body">
        {mode === 'sets' &&
          artist.albums.map((al, a) => {
            const owned = al.items.filter((i) => items[i.id]).length;
            const complete = owned === al.items.length;
            const claimed = setsClaimed.includes(a);
            return (
              <section key={al.id} className="set" style={{ ['--set-accent' as string]: al.palette.accent, ['--set-glow' as string]: al.palette.glow }}>
                <div className="set-head">
                  <div>
                    <h3>{al.name}</h3>
                    <div className="muted small">{al.year} · {owned}/{al.items.length}</div>
                  </div>
                  {complete && !claimed ? (
                    <Btn size="sm" tone="gold" onClick={() => claimSet(a)}>Claim set reward</Btn>
                  ) : (
                    <div className="set-reward">
                      {claimed ? 'Claimed' : (
                        <>
                          <StarIcon size={16} />3 <CoinIcon size={16} />1,500
                        </>
                      )}
                    </div>
                  )}
                </div>
                <Progress value={owned} max={al.items.length} tone="gold" />
                <div className="cabinet-grid">
                  {al.items.map((it) => (
                    <Cabinet key={it.id} item={it} owned={!!items[it.id]} isNew={fresh.includes(it.id)} onClick={() => setOpen(it)} />
                  ))}
                </div>
              </section>
            );
          })}
        {mode === 'sets' && (
          <section className="set special-set">
            <div className="set-head">
              <div>
                <h3>Special Editions</h3>
                <div className="muted small">Events · Fan Pass · Limited drops</div>
              </div>
            </div>
            <div className="cabinet-grid">
              {artist.specialItems.map((it) => (
                <Cabinet key={it.id} item={it} owned={!!items[it.id]} isNew={fresh.includes(it.id)} onClick={() => setOpen(it)} />
              ))}
            </div>
          </section>
        )}
        {mode === 'cats' && (
          <section className="set">
            <div className="cabinet-grid">
              {all.filter((i) => i.category === cat).map((it) => (
                <Cabinet key={it.id} item={it} owned={!!items[it.id]} isNew={fresh.includes(it.id)} onClick={() => setOpen(it)} />
              ))}
            </div>
          </section>
        )}
      </div>
      {open && <ItemDetail item={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
