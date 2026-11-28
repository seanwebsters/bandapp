import { makeItems, specialItem } from './helpers';
import type { AlbumWorld, ArtistConfig, EventDef, VaultEntry } from './types';

/** Fills a 10-slot album collection from short names using per-artist phrasing. */
export function quickItems(artistId: string, album: number, albumName: string, names: string[]) {
  const blurbs = [
    `Stage outfit from the ${albumName} era.`,
    `${albumName} on collector's vinyl.`,
    `Lead single from ${albumName}.`,
    `Original ${albumName} cover artwork.`,
    `An instrument heard all over ${albumName}.`,
    `Tour poster from the ${albumName} run.`,
    `Behind the scenes during ${albumName}.`,
    `A ticket stub from the ${albumName} tour.`,
    `Rare ${albumName} test pressing.`,
    `The award that defined ${albumName}.`,
  ];
  return makeItems(artistId, album, names.map((n, i) => [n, blurbs[i]] as [string, string]));
}

export function events(id: string, a: string[], accents: string[]): EventDef[] {
  return [
    { id: 'anniv', kind: 'anniversary', title: `${a[0]} Anniversary`, subtitle: 'Clear levels to celebrate the record that started it all.', metric: 'levels', target: 10, durationHours: 72, offsetHours: 0, reward: { item: `${id}-se-anniv`, coins: 500 }, accent: accents[0] },
    { id: 'tour', kind: 'tour', title: `${a[1]} Tour Challenge`, subtitle: 'Collect 400 vinyl records on the road.', metric: 'pieces', color: 2, target: 400, durationHours: 48, offsetHours: 20, reward: { coins: 800, boosters: 2 }, accent: accents[1] },
    { id: 'tournament', kind: 'tournament', title: 'Weekend Tournament', subtitle: 'Score big — top fans take the gold.', metric: 'score', target: 250000, durationHours: 60, offsetHours: 36, reward: { coins: 1200, stars: 3 }, accent: accents[2] },
    { id: 'drop', kind: 'drop', title: 'Limited Drop', subtitle: 'Earn stars to unlock a limited collectible.', metric: 'stars', target: 12, durationHours: 24, offsetHours: 8, reward: { coins: 300, boosters: 3 }, accent: accents[3] },
    { id: 'community', kind: 'community', title: 'Global Fan Milestone', subtitle: 'Every fan counts. Hit the milestone together.', metric: 'community', target: 10000000, durationHours: 168, offsetHours: 0, reward: { coins: 1000, stars: 2 }, accent: accents[0] },
    { id: 'festival', kind: 'festival', title: `${a[2]} Festival`, subtitle: 'Fire off 60 power-ups across the festival.', metric: 'specials', target: 60, durationHours: 96, offsetHours: 50, reward: { coins: 900, boosters: 4 }, accent: accents[1] },
  ];
}

function vault(albums: string[], frontperson: string, lyric: string): VaultEntry[] {
  return [
    { id: 'v-msg-welcome', kind: 'message', album: 0, title: `A note from ${frontperson}`, unlock: { type: 'level', value: 2 }, body: `Welcome in. This world is built from every song we ever made together — the late nights, the long drives and the loudest crowds. Thank you for being here.\n\n— ${frontperson}` },
    { id: 'v-photo-1', kind: 'photo', album: 0, title: 'First rehearsal', unlock: { type: 'level', value: 3 }, media: { kind: 'procedural', seed: 12 } },
    { id: 'v-audio-0', kind: 'audio', album: 0, title: `${albums[0]} (demo preview)`, unlock: { type: 'level', value: 5 }, media: { kind: 'procedural', seed: 0 } },
    { id: 'v-lyrics-0', kind: 'lyrics', album: 0, title: 'Notebook page', unlock: { type: 'level', value: 8 }, body: lyric },
    { id: 'v-merch-0', kind: 'merch', album: 0, title: `${albums[0]} wallpaper`, unlock: { type: 'level', value: 6 }, media: { kind: 'procedural', seed: 0 } },
    { id: 'v-audio-1', kind: 'audio', album: 1, title: `${albums[1]} (preview)`, unlock: { type: 'level', value: 13 }, media: { kind: 'procedural', seed: 1 } },
    { id: 'v-photo-2', kind: 'photo', album: 2, title: 'On the road', unlock: { type: 'level', value: 18 }, media: { kind: 'procedural', seed: 31 } },
    { id: 'v-audio-2', kind: 'audio', album: 2, title: `${albums[2]} (preview)`, unlock: { type: 'level', value: 21 }, media: { kind: 'procedural', seed: 2 } },
    { id: 'v-audio-3', kind: 'audio', album: 3, title: `${albums[3]} (preview)`, unlock: { type: 'level', value: 29 }, media: { kind: 'procedural', seed: 3 } },
    { id: 'v-audio-4', kind: 'audio', album: 4, title: `${albums[4]} (unreleased preview)`, unlock: { type: 'fanLevel', value: 12 }, media: { kind: 'procedural', seed: 4 } },
  ];
}

// ---------------------------------------------------------------- AURORA KINGS
const AK = 'aurora-kings';
const akAlbums: AlbumWorld[] = [
  {
    id: 'northern-line', name: 'Northern Line', year: 2014, tagline: 'Songs from the edge of the map.',
    story: 'Four friends, a fishing village and a harbour hall with terrible acoustics. The debut that sounded like cold air and warm hands.',
    palette: { sky: ['#0d3b4f', '#6fc3c8'], ground: '#7fb08a', groundSide: '#3d4b5c', accent: '#ff8a3d', glow: '#ffe1b0', deep: '#09202b' },
    motif: 'waves', architecture: 'barn', mechanic: 'collect', mechanicLabel: 'Collect the pieces to finish each demo.',
    tracks: ['Harbour Lights', 'Northern Line', 'Salt', 'Lantern', 'Tidewater'],
    music: { bpm: 104, root: 57, scale: 'mixolydian', progression: [0, 3, 6, 3], lead: 'square', pad: 'triangle' }, unlockStars: 0,
    items: quickItems(AK, 0, 'Northern Line', ['Fisherman Knit', 'Northern Line LP', 'Harbour Lights 7"', 'Northern Line Cover', 'Harbour Hall Banjo', 'Harbour Hall Poster', 'Boathouse Photo', 'Harbour Hall Ticket', 'Tidewater Acetate', 'Debut of the Year']),
  },
  {
    id: 'timber', name: 'Timber', year: 2016, tagline: 'Built by hand.',
    story: 'Recorded in a log cabin in the mountains, snowed in for a month.',
    palette: { sky: ['#1b2b44', '#e0a96d'], ground: '#4f7a4f', groundSide: '#4a3424', accent: '#ffb347', glow: '#fff0c8', deep: '#1a120a' },
    motif: 'mountain', architecture: 'city', mechanic: 'lights', mechanicLabel: 'Light every lantern on the mountain.',
    tracks: ['Woodsmoke', 'Avalanche Heart', 'Timberline', 'Cabin Fever', 'Pines'],
    music: { bpm: 92, root: 55, scale: 'major', progression: [0, 5, 3, 4], lead: 'triangle', pad: 'sine' }, unlockStars: 3,
    items: quickItems(AK, 1, 'Timber', ['Plaid Stage Coat', 'Timber LP', 'Woodsmoke 7"', 'Timber Cover', 'Cabin Mandolin', 'Mountain Tour Poster', 'Snowed In Photo', 'Lodge Ticket', 'Pines Test Pressing', 'Gold Record']),
  },
  {
    id: 'harbour', name: 'Harbour Fire', year: 2019, tagline: 'Light it up from the water.',
    story: 'A record made for festival fields — bonfires on the beach and crowds singing back every word.',
    palette: { sky: ['#ff6a3d', '#ffd08a'], ground: '#8ac27a', groundSide: '#5c3a2a', accent: '#ff4f3d', glow: '#fff1a0', deep: '#3a1208' },
    motif: 'palms', architecture: 'festival', mechanic: 'cases', mechanicLabel: 'Break open the cargo crates.',
    tracks: ['Bonfire', 'Harbour Fire', 'Flares', 'Shoreline', 'Embers'],
    music: { bpm: 116, root: 62, scale: 'major', progression: [0, 4, 5, 3], lead: 'sawtooth', pad: 'square' }, unlockStars: 5,
    items: quickItems(AK, 2, 'Harbour Fire', ['Ember Leather Jacket', 'Harbour Fire LP', 'Bonfire 7"', 'Harbour Fire Cover', 'Flare Drum', 'Beach Tour Poster', 'Bonfire Photo', 'Festival Wristband', 'Embers Test Pressing', 'Best Live Band']),
  },
  {
    id: 'frostfire', name: 'Frostfire', year: 2022, tagline: 'Ice in the veins, fire in the chest.',
    story: 'Arena rock forged in glass and ice. Their biggest, brightest, coldest record.',
    palette: { sky: ['#0b1a3a', '#6fe0ff'], ground: '#bfe6f0', groundSide: '#3a5a7a', accent: '#ff6b3d', glow: '#e6fbff', deep: '#04101f' },
    motif: 'rays', architecture: 'goldarena', mechanic: 'mixed', mechanicLabel: 'Hit every target on the ice.',
    tracks: ['Frostfire', 'Glass Crown', 'Whiteout', 'Thaw', 'Glacier'],
    music: { bpm: 124, root: 52, scale: 'minor', progression: [0, 5, 6, 4], lead: 'sawtooth', pad: 'sawtooth' }, unlockStars: 7,
    items: quickItems(AK, 3, 'Frostfire', ['Glass Armour', 'Frostfire LP', 'Glass Crown 7"', 'Frostfire Cover', 'Ice Guitar', 'Arena Poster', 'Whiteout Photo', 'Arena Ticket', 'Glacier Test Pressing', 'Album of the Year']),
  },
  {
    id: 'polaris', name: 'Polaris', year: 2025, tagline: 'Follow the one that stays.',
    story: 'Recorded under the aurora at the top of the world.',
    palette: { sky: ['#020a14', '#0f4a4a'], ground: '#244d5c', groundSide: '#0b1a24', accent: '#5fffc8', glow: '#e0fff4', deep: '#01060a' },
    motif: 'eclipse', architecture: 'observatory', mechanic: 'cosmic', mechanicLabel: 'Master every twist under the aurora.',
    tracks: ['Polaris', 'True North', 'Aurora', 'Midnight Sun', 'Compass'],
    music: { bpm: 88, root: 54, scale: 'dorian', progression: [0, 3, 4, 3], lead: 'sine', pad: 'triangle' }, unlockStars: 9,
    items: quickItems(AK, 4, 'Polaris', ['Aurora Cloak', 'Polaris LP', 'True North 7"', 'Polaris Cover', 'Northern Synth', 'Aurora Poster', 'Midnight Sun Photo', 'Polaris Ticket', 'Compass Test Pressing', 'Icon Award']),
  },
];

export const auroraKings: ArtistConfig = {
  id: AK,
  name: 'AURORA KINGS',
  strapline: 'Louder than the northern lights.',
  genre: 'Anthemic indie rock',
  bio: 'From a fishing village to the world’s biggest festival stages, AURORA KINGS make sea-shanty-sized choruses for the arena age.',
  members: [
    { name: 'Erik Solberg', role: 'Vocals & guitar', tint: '#ff8a3d' },
    { name: 'Maren Holt', role: 'Bass', tint: '#5fffc8' },
    { name: 'Idris Lowe', role: 'Drums', tint: '#6fc3ff' },
    { name: 'Sol Andersen', role: 'Keys', tint: '#ffd08a' },
  ],
  palette: { night: '#04121a', deep: '#0b2733', surface: '#12404d', primary: '#ff7a3d', primaryDeep: '#c4471a', secondary: '#2fc6b4', gold: '#ffd27a', ink: '#f4fbff', muted: '#9cc4cc' },
  typography: { display: "'Outfit Variable', 'Outfit', system-ui, sans-serif", body: "'Outfit Variable', 'Outfit', system-ui, sans-serif", hand: "'Caveat', cursive", logoWeight: 900, logoTracking: '0.06em', logoCase: 'upper' },
  pieceNames: ['Gold Star', 'Ember Heart', 'Vinyl', 'Microphone', 'Guitar Pick', 'Headphones'],
  world: {
    title: 'Kingsharbour',
    groundTop: '#5f9a78', groundTop2: '#4c8466', groundSide: '#2b3d4c', path: '#e8d8c0',
    blossom: ['#ffb86b', '#ff8a3d', '#ffe0a0'], mist: '#2fc6b4', sky: ['#020c14', '#0b3a44', '#1f7a6a'],
    locationNames: { studio: 'The Boathouse Studio', arena: 'The Harbour Arena', museum: 'The Lighthouse Museum', backstage: 'The Green Room', vault: 'The Sea Vault', festival: 'The Fjord Festival' },
  },
  heroHair: 'short',
  fanPassName: 'Kings Pass',
  currencyName: 'Coins',
  albums: akAlbums,
  specialItems: [
    specialItem(AK, 'anniv', 'Northern Line Anniversary Box', 'vinyl', 'Anniversary event exclusive.', 911),
    specialItem(AK, 'pass', 'Kings Pass Parka', 'outfit', 'Fan Pass exclusive.', 912),
    specialItem(AK, 'shop', 'Founders Harbour Ticket', 'ticket', 'Limited-edition drop.', 913),
  ],
  events: events(AK, ['Northern Line', 'Timber', 'Harbour Fire'], ['#ff8a3d', '#2fc6b4', '#ffd27a', '#ff6b3d']),
  vault: vault(['Northern Line', 'Timber', 'Harbour Fire', 'Frostfire', 'Polaris'], 'Erik', "salt on the window\nsalt on the sail\nevery light in the harbour\nis a promise we kept\n\nsing it back to the sea\nsing it back to me"),
  merch: [{ id: 'm-wall-0', name: 'Northern Line wallpaper', kind: 'wallpaper', album: 0 }],
  rivals: [
    { name: 'fjordfan', city: 'Bergen', tint: '#2fc6b4' }, { name: 'harbour_hazel', city: 'Cork', tint: '#ff8a3d' },
    { name: 'KingsKai', city: 'Auckland', tint: '#ffd27a' }, { name: 'emberella', city: 'Leeds', tint: '#ff6b3d' },
    { name: 'truenorth_tess', city: 'Vancouver', tint: '#5fffc8' }, { name: 'tidewater.t', city: 'Hamburg', tint: '#6fc3ff' },
    { name: 'pines_pablo', city: 'Bilbao', tint: '#7fb08a' }, { name: 'glacier_gwen', city: 'Reykjavík', tint: '#bfe6f0' },
    { name: 'bonfire_ben', city: 'Brighton', tint: '#ffb347' }, { name: 'aurora.ana', city: 'Helsinki', tint: '#5fffc8' },
    { name: 'saltsailor', city: 'Halifax', tint: '#9cc4cc' }, { name: 'compass_cai', city: 'Cape Town', tint: '#ff8a3d' },
  ],
};

// ---------------------------------------------------------------------- SOLEIL
const SO = 'soleil';
const soAlbums: AlbumWorld[] = [
  {
    id: 'sol', name: 'Sol', year: 2017, tagline: 'Born under the sun.',
    story: 'Written on a rooftop in the old town, the debut that turned summer into a sound.',
    palette: { sky: ['#ff8a5c', '#ffe0a3'], ground: '#e0b77a', groundSide: '#8a4a2a', accent: '#ff5a5f', glow: '#fff3c0', deep: '#4a1a0a' },
    motif: 'sunrise', architecture: 'barn', mechanic: 'collect', mechanicLabel: 'Collect the pieces to finish each demo.',
    tracks: ['Sol', 'Calor', 'Piel Dorada', 'Siesta', 'Mediodía'],
    music: { bpm: 102, root: 62, scale: 'mixolydian', progression: [0, 6, 5, 4], lead: 'triangle', pad: 'sine', swing: 0.15 }, unlockStars: 0,
    items: quickItems(SO, 0, 'Sol', ['Sun Dress', 'Sol LP', 'Calor 7"', 'Sol Cover', 'Rooftop Cajón', 'Plaza Poster', 'Rooftop Photo', 'Plaza Ticket', 'Siesta Acetate', 'Breakthrough Award']),
  },
  {
    id: 'palma', name: 'Palma', year: 2019, tagline: 'Neon on the boardwalk.',
    story: 'Beach clubs and boardwalk neon — a record that never goes to bed.',
    palette: { sky: ['#1a0a3a', '#ff4f9a'], ground: '#3a2a6a', groundSide: '#1a0a2a', accent: '#2fffd8', glow: '#ff8ad8', deep: '#0a0418' },
    motif: 'palms', architecture: 'city', mechanic: 'lights', mechanicLabel: 'Light every sign on the boardwalk.',
    tracks: ['Palma', 'Neón', 'Boardwalk', 'Tres AM', 'Marea'],
    music: { bpm: 120, root: 57, scale: 'minor', progression: [0, 5, 6, 4], lead: 'sawtooth', pad: 'square', swing: 0.1 }, unlockStars: 3,
    items: quickItems(SO, 1, 'Palma', ['Neon Two-Piece', 'Palma LP', 'Neón 7"', 'Palma Cover', 'Boardwalk Congas', 'Beach Club Poster', 'Boardwalk Photo', 'Club Ticket', 'Marea Test Pressing', 'Platinum Disc']),
  },
  {
    id: 'carnaval', name: 'Carnaval', year: 2021, tagline: 'Every street is a stage.',
    story: 'Feathers, brass bands and a whole city dancing.',
    palette: { sky: ['#ff3d7f', '#ffd23d'], ground: '#4fc38a', groundSide: '#7a2a5a', accent: '#ffd23d', glow: '#fff6b0', deep: '#4a0a2a' },
    motif: 'flowers', architecture: 'festival', mechanic: 'cases', mechanicLabel: 'Break open the costume trunks.',
    tracks: ['Carnaval', 'Plumas', 'Batucada', 'Confeti', 'Desfile'],
    music: { bpm: 126, root: 64, scale: 'major', progression: [0, 3, 4, 0], lead: 'square', pad: 'triangle', swing: 0.18 }, unlockStars: 5,
    items: quickItems(SO, 2, 'Carnaval', ['Feather Headdress', 'Carnaval LP', 'Plumas 7"', 'Carnaval Cover', 'Parade Trumpet', 'Parade Poster', 'Street Party Photo', 'Parade Pass', 'Confeti Test Pressing', 'Best Live Act']),
  },
  {
    id: 'oro', name: 'Corona de Oro', year: 2023, tagline: 'Crowned in gold.',
    story: 'The stadium era — gold stages, award nights and a crowd of eighty thousand.',
    palette: { sky: ['#3a1408', '#e0a030'], ground: '#e8c27a', groundSide: '#7a4a1a', accent: '#ffd45a', glow: '#fff3c4', deep: '#2a1005' },
    motif: 'rays', architecture: 'goldarena', mechanic: 'mixed', mechanicLabel: 'Hit every target in the spotlight.',
    tracks: ['Oro', 'Reina', 'Estadio', 'Brillo', 'Corona'],
    music: { bpm: 98, root: 60, scale: 'lydian', progression: [0, 4, 5, 1], lead: 'triangle', pad: 'sawtooth' }, unlockStars: 7,
    items: quickItems(SO, 3, 'Corona de Oro', ['Golden Crown Gown', 'Corona de Oro LP', 'Reina 7"', 'Corona Cover', 'Gold Guitar', 'Stadium Poster', 'Award Night Photo', 'Stadium Ticket', 'Brillo Test Pressing', 'Album of the Year']),
  },
  {
    id: 'luna', name: 'Luna', year: 2026, tagline: 'The sun dreams of the moon.',
    story: 'A nocturnal, cosmic turn — recorded in a desert under the full moon.',
    palette: { sky: ['#05030f', '#2a1a5a'], ground: '#3a2a6e', groundSide: '#120b2e', accent: '#ffb3e0', glow: '#fff0f8', deep: '#05030f' },
    motif: 'eclipse', architecture: 'observatory', mechanic: 'cosmic', mechanicLabel: 'Master every twist under the moon.',
    tracks: ['Luna', 'Marea Alta', 'Desierto', 'Plata', 'Eclipse Total'],
    music: { bpm: 86, root: 58, scale: 'dorian', progression: [0, 3, 5, 4], lead: 'sine', pad: 'triangle' }, unlockStars: 9,
    items: quickItems(SO, 4, 'Luna', ['Moonlight Gown', 'Luna LP', 'Marea Alta 7"', 'Luna Cover', 'Silver Harp', 'Desert Poster', 'Full Moon Photo', 'Luna Ticket', 'Plata Test Pressing', 'Icon Award']),
  },
];

export const soleil: ArtistConfig = {
  id: SO,
  name: 'SOLEIL',
  strapline: 'Turn the whole world gold.',
  genre: 'Latin pop',
  bio: 'SOLEIL went from rooftop parties to stadium tours, mixing reggaeton rhythm, brass and sunshine into a global phenomenon.',
  members: [
    { name: 'Soleil', role: 'Vocals', tint: '#ff5a5f' },
    { name: 'Dani Cruz', role: 'Producer', tint: '#ffd23d' },
    { name: 'Mateo Rios', role: 'Percussion', tint: '#2fffd8' },
  ],
  palette: { night: '#1a0610', deep: '#3a0f22', surface: '#5a1a34', primary: '#ff5a5f', primaryDeep: '#c42a3a', secondary: '#ffb03d', gold: '#ffd45a', ink: '#fff8f2', muted: '#f0b8a8' },
  typography: { display: "'Outfit Variable', 'Outfit', system-ui, sans-serif", body: "'Outfit Variable', 'Outfit', system-ui, sans-serif", hand: "'Caveat', cursive", logoWeight: 300, logoTracking: '0.42em', logoCase: 'upper' },
  pieceNames: ['Sun Star', 'Coral Heart', 'Vinyl', 'Microphone', 'Guitar Pick', 'Headphones'],
  world: {
    title: 'Isla Soleil',
    groundTop: '#c9b06a', groundTop2: '#b89a58', groundSide: '#6a2a2a', path: '#fff0d8',
    blossom: ['#ff7a8a', '#ffb03d', '#ff4f9a'], mist: '#ff7a5a', sky: ['#1a0610', '#5a1a34', '#c44a3a'],
    locationNames: { studio: 'Casa Studio', arena: 'El Estadio', museum: 'El Museo', backstage: 'Camerino', vault: 'La Bóveda', festival: 'La Fiesta' },
  },
  heroHair: 'curly',
  fanPassName: 'Sol Pass',
  currencyName: 'Coins',
  albums: soAlbums,
  specialItems: [
    specialItem(SO, 'anniv', 'Sol Anniversary Box', 'vinyl', 'Anniversary event exclusive.', 921),
    specialItem(SO, 'pass', 'Sol Pass Sequin Jacket', 'outfit', 'Fan Pass exclusive.', 922),
    specialItem(SO, 'shop', 'Founders Golden Pass', 'ticket', 'Limited-edition drop.', 923),
  ],
  events: events(SO, ['Sol', 'Palma', 'Carnaval'], ['#ff5a5f', '#2fffd8', '#ffd45a', '#ffb03d']),
  vault: vault(['Sol', 'Palma', 'Carnaval', 'Corona de Oro', 'Luna'], 'Soleil', "golden skin, a city on fire\nwe danced till the streetlights gave in\nif the sun ever asks where I've been\ntell him I was with you\n\nmás calor, más calor\nturn the whole world gold"),
  merch: [{ id: 'm-wall-0', name: 'Sol wallpaper', kind: 'wallpaper', album: 0 }],
  rivals: [
    { name: 'solecito', city: 'Medellín', tint: '#ff5a5f' }, { name: 'palma_pau', city: 'Barcelona', tint: '#2fffd8' },
    { name: 'oro.olivia', city: 'Miami', tint: '#ffd45a' }, { name: 'reina_rosa', city: 'Mexico City', tint: '#ff4f9a' },
    { name: 'carnaval_caio', city: 'Rio', tint: '#ffd23d' }, { name: 'luna.lu', city: 'Buenos Aires', tint: '#ffb3e0' },
    { name: 'brillo_bea', city: 'Seville', tint: '#ffb03d' }, { name: 'marea_max', city: 'Lima', tint: '#6fd8ff' },
    { name: 'confeti_cami', city: 'San Juan', tint: '#4fc38a' }, { name: 'estadio_eli', city: 'Madrid', tint: '#ff7a5a' },
    { name: 'plata_pia', city: 'Santiago', tint: '#c8c8ff' }, { name: 'neon_nico', city: 'Los Angeles', tint: '#ff8ad8' },
  ],
};
