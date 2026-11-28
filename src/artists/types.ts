/**
 * White-label artist configuration.
 *
 * Everything that makes a BandApp build feel like a specific artist lives in an
 * ArtistConfig. The gameplay engine (src/engine), the platform state (src/state)
 * and the UI shell never reference a particular artist — they read the active
 * config. Adding a new artist means adding one config file and registering it.
 */

export type Category =
  | 'outfit'
  | 'vinyl'
  | 'artwork'
  | 'instrument'
  | 'poster'
  | 'award'
  | 'photo'
  | 'ticket';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface ItemDef {
  id: string;
  name: string;
  category: Category;
  rarity: Rarity;
  description: string;
  /** Album index the item belongs to (-1 for special editions). */
  album: number;
  special?: boolean;
  /** Deterministic art seed so the procedural art is stable. */
  seed: number;
}

export type AlbumMotif = 'sunrise' | 'skyline' | 'flowers' | 'rays' | 'eclipse' | 'waves' | 'mountain' | 'palms';
export type Architecture = 'barn' | 'city' | 'festival' | 'goldarena' | 'observatory';
export type Mechanic = 'collect' | 'lights' | 'cases' | 'mixed' | 'cosmic';

export interface AlbumPalette {
  /** Sky gradient (top, bottom). */
  sky: [string, string];
  ground: string;
  groundSide: string;
  accent: string;
  glow: string;
  deep: string;
}

export interface MusicSpec {
  bpm: number;
  /** MIDI root note. */
  root: number;
  scale: 'major' | 'minor' | 'dorian' | 'lydian' | 'mixolydian';
  /** Chord degrees (0-based scale steps). */
  progression: number[];
  lead: OscillatorType;
  pad: OscillatorType;
  swing?: number;
}

export interface AlbumWorld {
  id: string;
  name: string;
  year: number;
  tagline: string;
  story: string;
  palette: AlbumPalette;
  motif: AlbumMotif;
  architecture: Architecture;
  mechanic: Mechanic;
  /** Short description of the album's level twist. */
  mechanicLabel: string;
  tracks: string[];
  music: MusicSpec;
  items: ItemDef[];
  /** Star cost to unlock this world on the map (0 for the first). */
  unlockStars: number;
  /** Optional licensed cover artwork (URL). Falls back to procedural art. */
  cover?: string;
}

export interface Member {
  name: string;
  role: string;
  /** Avatar tint for the procedural portrait. */
  tint: string;
}

export interface EventDef {
  id: string;
  kind: 'anniversary' | 'tour' | 'tournament' | 'drop' | 'community' | 'festival';
  title: string;
  subtitle: string;
  /** Metric the event tracks. */
  metric: 'levels' | 'stars' | 'pieces' | 'specials' | 'score' | 'community';
  /** Piece colour tracked when metric is pieces. */
  color?: number;
  target: number;
  /** Length of the event cycle, hours. */
  durationHours: number;
  /** Phase offset in hours so events rotate on different schedules. */
  offsetHours: number;
  reward: { coins?: number; item?: string; boosters?: number; stars?: number };
  accent: string;
}

export type VaultKind = 'photo' | 'diary' | 'lyrics' | 'message' | 'audio' | 'merch';

export interface VaultEntry {
  id: string;
  kind: VaultKind;
  title: string;
  /** Plain text body (diary, lyrics, message). */
  body?: string;
  /** Album index this content belongs to. */
  album: number;
  unlock: { type: 'level' | 'stars' | 'collection' | 'fanLevel'; value: number };
  /**
   * Media source. 'procedural' content is generated in-app; a future CMS can
   * supply { kind: 'url', src } for real photos, audio and video uploads.
   */
  media?: { kind: 'procedural'; seed: number } | { kind: 'url'; src: string; mime: string };
}

export interface MerchDef {
  id: string;
  name: string;
  kind: 'wallpaper' | 'sticker' | 'poster';
  album: number;
}

export interface ArtistConfig {
  id: string;
  name: string;
  /** Short line under the logo. */
  strapline: string;
  genre: string;
  bio: string;
  members: Member[];
  /** Global UI palette. */
  palette: {
    night: string;
    deep: string;
    surface: string;
    primary: string;
    primaryDeep: string;
    secondary: string;
    gold: string;
    ink: string;
    muted: string;
  };
  typography: {
    display: string;
    body: string;
    hand: string;
    logoWeight: number;
    logoTracking: string;
    logoCase: 'upper' | 'lower' | 'none';
  };
  /** Names of the six match pieces (same engine, re-skinnable labels). */
  pieceNames: [string, string, string, string, string, string];
  world: {
    title: string;
    groundTop: string;
    groundTop2: string;
    groundSide: string;
    path: string;
    blossom: [string, string, string];
    mist: string;
    sky: [string, string, string];
    locationNames: Record<LocationId, string>;
  };
  heroHair: 'long' | 'short' | 'bun' | 'curly';
  albums: AlbumWorld[];
  specialItems: ItemDef[];
  events: EventDef[];
  vault: VaultEntry[];
  merch: MerchDef[];
  /** Fictional rival fans for the demonstration leaderboard. */
  rivals: { name: string; city: string; tint: string }[];
  fanPassName: string;
  currencyName: string;
  /**
   * Optional licensed visual assets (URLs, e.g. /artists/<id>/logo.png).
   * Anything missing falls back to the procedural artwork.
   */
  assets?: {
    logo?: string;
    /** Band / performer photo used in the level header. */
    hero?: string;
    /** Full-bleed background for the welcome screen. */
    splash?: string;
  };
}

export type LocationId = 'studio' | 'arena' | 'museum' | 'backstage' | 'vault' | 'festival';
