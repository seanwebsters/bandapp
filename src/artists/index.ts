import { auroraKings, soleil } from './altArtists';
import type { ArtistConfig, ItemDef } from './types';
import { bonJovi } from './bonJovi';
import { velvetSky } from './velvetSky';

export const ARTISTS: ArtistConfig[] = [velvetSky, auroraKings, soleil, bonJovi];

const ACTIVE_KEY = 'bandapp:artist';

export function getActiveArtistId(): string {
  try {
    // ?artist=<id> picks a build directly (handy for demos), and is remembered.
    const q = new URLSearchParams(window.location.search).get('artist');
    if (q && ARTISTS.some((a) => a.id === q)) {
      localStorage.setItem(ACTIVE_KEY, q);
      return q;
    }
    const id = localStorage.getItem(ACTIVE_KEY);
    if (id && ARTISTS.some((a) => a.id === id)) return id;
  } catch {
    /* storage unavailable */
  }
  return velvetSky.id;
}

export function setActiveArtistId(id: string) {
  try {
    localStorage.setItem(ACTIVE_KEY, id);
  } catch {
    /* ignore */
  }
}

export function getArtist(id: string): ArtistConfig {
  return ARTISTS.find((a) => a.id === id) ?? velvetSky;
}

export function allItems(artist: ArtistConfig): ItemDef[] {
  return [...artist.albums.flatMap((a) => a.items), ...artist.specialItems];
}

export type { ArtistConfig };
