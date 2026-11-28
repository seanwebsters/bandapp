import { useEffect, useRef, useState } from 'react';
import { playPreview, type Playback } from '../audio/audio';
import { CoverArt } from '../art/items';
import type { AlbumWorld, VaultEntry } from '../artists/types';
import { openVault, vaultRequirement, vaultUnlocked, useArtist, useGame, toast } from '../state/store';
import { I } from '../ui/icons';
import { Btn, Modal, ScreenHeader } from '../ui/kit';
import { SafeImg } from '../ui/SafeImg';
import { pop } from '../ui/nav';

const seedOf = (v: VaultEntry) => (v.media?.kind === 'procedural' ? v.media.seed : 1);
const urlOf = (v: VaultEntry) => (v.media?.kind === 'url' ? v.media.src : undefined);

const KIND: Record<VaultEntry['kind'], string> = {
  photo: 'Behind the scenes',
  diary: 'Studio diary',
  lyrics: 'Handwritten lyrics',
  message: 'Artist message',
  audio: 'Music preview',
  merch: 'Digital merch',
};

function PhotoArt({ album, seed, src }: { album: AlbumWorld; seed: number; src?: string }) {
  if (src) return <SafeImg src={src} className="vault-photo" fallback={<PhotoArt album={album} seed={seed} />} />;
  const p = album.palette;
  return (
    <svg viewBox="0 0 160 110" className="vault-photo">
      <rect width="160" height="110" fill={p.sky[0]} />
      <rect width="160" height="110" fill={p.glow} opacity=".2" />
      <circle cx={30 + (seed * 17) % 100} cy="30" r="22" fill={p.glow} opacity=".5" />
      {[0, 1, 2, 3].map((k) => (
        <g key={k} transform={`translate(${32 + k * 32},110)`}>
          <circle cx="0" cy={-52 - (k % 2) * 6} r="8" fill="#0c0618" />
          <path d={`M-13,0 L-11,${-40 - (k % 2) * 6} Q0,${-48 - (k % 2) * 6} 11,${-40 - (k % 2) * 6} L13,0 Z`} fill="#0c0618" />
        </g>
      ))}
      <rect x="0" y="96" width="160" height="14" fill={p.deep} opacity=".7" />
    </svg>
  );
}

/** Renders a phone wallpaper to a canvas and downloads it. */
function downloadWallpaper(album: AlbumWorld, artistName: string) {
  const c = document.createElement('canvas');
  c.width = 1170;
  c.height = 2532;
  const g = c.getContext('2d')!;
  const grd = g.createLinearGradient(0, 0, 0, c.height);
  grd.addColorStop(0, album.palette.sky[0]);
  grd.addColorStop(0.6, album.palette.sky[1]);
  grd.addColorStop(1, album.palette.deep);
  g.fillStyle = grd;
  g.fillRect(0, 0, c.width, c.height);
  for (let k = 0; k < 220; k++) {
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.8})`;
    g.beginPath();
    g.arc(Math.random() * c.width, Math.random() * c.height * 0.7, Math.random() * 3 + 0.5, 0, Math.PI * 2);
    g.fill();
  }
  const rg = g.createRadialGradient(585, 1300, 0, 585, 1300, 700);
  rg.addColorStop(0, album.palette.glow);
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg;
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = album.palette.glow;
  g.beginPath();
  g.arc(585, 1300, 260, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.font = '800 120px Outfit, sans-serif';
  g.fillText(artistName, 585, 2050);
  g.font = '500 64px Outfit, sans-serif';
  g.fillText(album.name.toUpperCase(), 585, 2160);
  const a = document.createElement('a');
  a.href = c.toDataURL('image/png');
  a.download = `${artistName}-${album.id}-wallpaper.png`.toLowerCase().replace(/\s+/g, '-');
  a.click();
}

function AudioPlayer({ album, seed, title }: { album: AlbumWorld; seed: number; title: string }) {
  const [pb, setPb] = useState<Playback | null>(null);
  const [t, setT] = useState(0);
  const raf = useRef(0);
  useEffect(() => () => {
    pb?.stop();
    cancelAnimationFrame(raf.current);
  }, [pb]);
  const toggle = () => {
    if (pb) {
      pb.stop();
      setPb(null);
      setT(0);
      return;
    }
    const p = playPreview(album.music, seed + 1, 8, () => {
      setPb(null);
      setT(0);
    });
    if (!p) return toast('Audio is not available in this browser');
    setPb(p);
    const t0 = performance.now();
    const tick = () => {
      setT(Math.min(1, (performance.now() - t0) / (p.duration * 1000)));
      raf.current = requestAnimationFrame(tick);
    };
    tick();
  };
  return (
    <div className="audio-player">
      <div className="ap-cover">
        <CoverArt cover={album.cover} motif={album.motif} p={album.palette} seed={seed + 9} size={86} />
        <span className={`ap-disc ${pb ? 'spinning' : ''}`} />
      </div>
      <div className="grow">
        <div className="ap-title">{title}</div>
        <div className="muted small">Original preview · synthesised in-app</div>
        <div className="ap-bar"><i style={{ width: `${t * 100}%` }} /></div>
        <div className="ap-eq">{Array.from({ length: 18 }).map((_, k) => <i key={k} className={pb ? 'on' : ''} style={{ animationDelay: `${k * 0.07}s` }} />)}</div>
      </div>
      <button className="ap-btn" onClick={toggle} aria-label={pb ? 'Stop' : 'Play'}>
        {pb ? <I.stop size={26} /> : <I.triangle size={28} />}
      </button>
    </div>
  );
}

export function Vault() {
  const artist = useArtist();
  const s = useGame((x) => x);
  const [open, setOpen] = useState<VaultEntry | null>(null);
  const unlockedCount = artist.vault.filter((v) => vaultUnlocked(s, artist, v)).length;

  const tap = (v: VaultEntry) => {
    if (!vaultUnlocked(s, artist, v)) {
      toast(`Locked — ${vaultRequirement(v)}`);
      return;
    }
    openVault(v.id);
    setOpen(v);
  };

  return (
    <div className="overlay-screen vault-screen">
      <ScreenHeader title={artist.world.locationNames.vault} sub={`${unlockedCount} of ${artist.vault.length} unlocked · exclusive content`} onBack={pop} />
      <div className="vault-door">
        <div className="vault-wheel" />
      </div>
      <div className="vault-grid">
        {artist.vault.map((v) => {
          const ok = vaultUnlocked(s, artist, v);
          const al = artist.albums[v.album];
          const seen = s.vaultOpened.includes(v.id);
          return (
            <button key={v.id} className={`vault-card ${ok ? 'open' : 'locked'} k-${v.kind}`} style={{ ['--va' as string]: al.palette.accent }} onClick={() => tap(v)}>
              <span className="vault-thumb">
                {v.kind === 'photo' && <PhotoArt album={al} seed={seedOf(v)} src={urlOf(v)} />}
                {v.kind === 'audio' && <CoverArt cover={al.cover} motif={al.motif} p={al.palette} seed={3} size={80} />}
                {v.kind === 'merch' && <CoverArt cover={al.cover} motif={al.motif} p={al.palette} seed={7} size={80} />}
                {(v.kind === 'diary' || v.kind === 'lyrics' || v.kind === 'message') && <span className="paper-thumb">{v.body?.slice(0, 60)}</span>}
                {!ok && <span className="vault-lock"><I.lock size={26} /></span>}
                {ok && !seen && <span className="new-tag">NEW</span>}
              </span>
              <span className="vault-kind">{KIND[v.kind]}</span>
              <strong>{v.title}</strong>
              {!ok && <small>{vaultRequirement(v)}</small>}
            </button>
          );
        })}
      </div>
      {open && (
        <Modal onClose={() => setOpen(null)} className={`vault-modal k-${open.kind}`}>
          <div className="eyebrow">{KIND[open.kind]} · {artist.albums[open.album].name}</div>
          <h2>{open.title}</h2>
          {open.kind === 'photo' && <PhotoArt album={artist.albums[open.album]} seed={seedOf(open)} src={urlOf(open)} />}
          {(open.kind === 'diary' || open.kind === 'message') && <div className="paper">{open.body}</div>}
          {open.kind === 'lyrics' && <div className="paper lined hand">{open.body}</div>}
          {open.kind === 'audio' && urlOf(open) && <audio className="vault-audio" controls src={urlOf(open)} />}
          {open.kind === 'audio' && !urlOf(open) && <AudioPlayer album={artist.albums[open.album]} title={open.title} seed={(open.media as { seed: number } | undefined)?.seed ?? 0} />}
          {open.kind === 'merch' && (
            <div className="merch">
              <div className="merch-phone">
                <CoverArt cover={artist.albums[open.album].cover} motif={artist.albums[open.album].motif} p={artist.albums[open.album].palette} seed={11} size={150} title={artist.name} />
              </div>
              <Btn tone="pink" wide onClick={() => downloadWallpaper(artist.albums[open.album], artist.name)}>
                <I.download size={18} /> Download wallpaper
              </Btn>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
