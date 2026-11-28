/**
 * TEST CONFIG — real-artist branding demo.
 *
 * Uses only factual information (band name, members, album and song titles,
 * years). No lyrics, recordings, photographs or quotes are included: every
 * slot that would carry licensed content is a clearly marked placeholder that
 * a CMS upload would fill (see VaultEntry.media { kind: 'url' }).
 *
 * Using a real artist's name and marks in a public release requires a licence
 * from the artist / label. Keep this build private until one is in place.
 */
import { events, quickItems } from './altArtists';
import { specialItem } from './helpers';
import type { AlbumWorld, ArtistConfig, VaultEntry } from './types';

const ID = 'bon-jovi';

const albums: AlbumWorld[] = [
  {
    cover: '/artists/bon-jovi/covers/slippery.svg',
    id: 'slippery', name: 'Slippery When Wet', year: 1986, tagline: 'The record that went everywhere.',
    story: 'The breakthrough era: arena-sized choruses, big hair and the album that took a band from New Jersey to the world.',
    palette: { sky: ['#1a0a24', '#c8186a'], ground: '#3a2a4a', groundSide: '#14081e', accent: '#ff2f8a', glow: '#ffd0e8', deep: '#0c0412' },
    motif: 'waves', architecture: 'barn', mechanic: 'collect', mechanicLabel: 'Collect the pieces to finish each demo.',
    tracks: ["Livin' on a Prayer", 'You Give Love a Bad Name', 'Wanted Dead or Alive', 'Never Say Goodbye', 'Let It Rock'],
    music: { bpm: 122, root: 52, scale: 'minor', progression: [0, 5, 6, 4], lead: 'sawtooth', pad: 'square' }, unlockStars: 0,
    items: quickItems(ID, 0, 'Slippery When Wet', ['Ripped Denim Stage Jacket', 'Slippery When Wet LP', 'Era Single 7"', 'Slippery When Wet Cover', 'Talk-Box Guitar', 'World Tour Poster', 'Soundcheck Photo', 'Tour Ticket Stub', 'Collector Test Pressing', 'Breakthrough Award']),
  },
  {
    cover: '/artists/bon-jovi/covers/new-jersey.svg',
    id: 'new-jersey', name: 'New Jersey', year: 1988, tagline: 'Home state. Stadium sound.',
    story: 'A love letter to home, written at full volume — the era of non-stop touring and sold-out stadiums.',
    palette: { sky: ['#0a0f2e', '#8a1a1a'], ground: '#2b2f5e', groundSide: '#15143a', accent: '#ff3a3a', glow: '#ffd27a', deep: '#07051a' },
    motif: 'skyline', architecture: 'city', mechanic: 'lights', mechanicLabel: 'Light every spotlight on the boardwalk.',
    tracks: ['Bad Medicine', 'Born to Be My Baby', "I'll Be There for You", 'Lay Your Hands on Me', 'Blood on Blood'],
    music: { bpm: 126, root: 57, scale: 'mixolydian', progression: [0, 6, 3, 0], lead: 'square', pad: 'sawtooth' }, unlockStars: 3,
    items: quickItems(ID, 1, 'New Jersey', ['Leather Fringe Jacket', 'New Jersey LP', 'Era Single 7"', 'New Jersey Cover', 'Double-Neck Guitar', 'Stadium Tour Poster', 'Backstage Photo', 'Stadium Pass', 'Collector Test Pressing', 'Platinum Disc']),
  },
  {
    cover: '/artists/bon-jovi/covers/keep-the-faith.svg',
    id: 'keep-the-faith', name: 'Keep the Faith', year: 1992, tagline: 'Reinvented, not replaced.',
    story: 'New decade, new sound: shorter hair, deeper songs and a record built on grit and heart.',
    palette: { sky: ['#2a0808', '#e0a070'], ground: '#6a8a5a', groundSide: '#4a2a1a', accent: '#c8203a', glow: '#fff0d8', deep: '#1a0404' },
    motif: 'flowers', architecture: 'festival', mechanic: 'cases', mechanicLabel: 'Break open the flight cases.',
    tracks: ['Keep the Faith', 'Bed of Roses', 'In These Arms', 'Dry County', "I'll Sleep When I'm Dead"],
    music: { bpm: 104, root: 55, scale: 'dorian', progression: [0, 3, 6, 4], lead: 'triangle', pad: 'sine' }, unlockStars: 5,
    items: quickItems(ID, 2, 'Keep the Faith', ['Faith Era Vest', 'Keep the Faith LP', 'Era Single 7"', 'Keep the Faith Cover', 'Grand Piano Keys', 'Festival Poster', 'Rehearsal Photo', 'Festival Wristband', 'Collector Test Pressing', 'Live Act Award']),
  },
  {
    cover: '/artists/bon-jovi/covers/crush.svg',
    id: 'crush', name: 'Crush', year: 2000, tagline: 'A new millennium anthem.',
    story: 'The comeback that crossed generations — a turn-of-the-century record built for singalongs.',
    palette: { sky: ['#03122e', '#2a8aff'], ground: '#bfd6f0', groundSide: '#2a4a7a', accent: '#3fa8ff', glow: '#e6f6ff', deep: '#020a1a' },
    motif: 'rays', architecture: 'goldarena', mechanic: 'mixed', mechanicLabel: 'Hit every target in the spotlight.',
    tracks: ["It's My Life", 'Thank You for Loving Me', "Say It Isn't So", 'Just Older', 'One Wild Night'],
    music: { bpm: 120, root: 60, scale: 'minor', progression: [0, 5, 2, 6], lead: 'sawtooth', pad: 'square' }, unlockStars: 7,
    items: quickItems(ID, 3, 'Crush', ['Chrome Stage Coat', 'Crush LP', 'Era Single 7"', 'Crush Cover', 'Silver Microphone', 'Arena Tour Poster', 'Arena Photo', 'Arena Ticket', 'Collector Test Pressing', 'Album of the Era']),
  },
  {
    cover: '/artists/bon-jovi/covers/have-a-nice-day.svg',
    id: 'have-a-nice-day', name: 'Have a Nice Day', year: 2005, tagline: 'Still standing.',
    story: 'Two decades in and louder than ever: an era of defiance, smiles and stadium encores.',
    palette: { sky: ['#05030f', '#4a1a6a'], ground: '#3a2e6e', groundSide: '#120b2e', accent: '#ffcf3a', glow: '#fff3c4', deep: '#05030f' },
    motif: 'eclipse', architecture: 'observatory', mechanic: 'cosmic', mechanicLabel: 'Master every twist of the final era.',
    tracks: ['Have a Nice Day', "Who Says You Can't Go Home", 'Welcome to Wherever You Are', 'Last Man Standing', 'Bells of Freedom'],
    music: { bpm: 112, root: 59, scale: 'major', progression: [0, 4, 5, 3], lead: 'triangle', pad: 'sawtooth' }, unlockStars: 9,
    items: quickItems(ID, 4, 'Have a Nice Day', ['Smiley Tour Jacket', 'Have a Nice Day LP', 'Era Single 7"', 'Have a Nice Day Cover', 'Signature Guitar', 'Tour Poster', 'Encore Photo', 'Tour Ticket', 'Collector Test Pressing', 'Icon Award']),
  },
];

const placeholder = (what: string) =>
  `[Placeholder — licensed ${what} goes here]\n\nThis slot is wired up and unlocks through gameplay. In a licensed build, the label uploads the real ${what} through the content manager and it appears here automatically.`;

const vault: VaultEntry[] = [
  { id: 'v-msg-welcome', kind: 'message', album: 0, title: 'Artist welcome message', unlock: { type: 'level', value: 2 }, body: placeholder('video or written message from the band') },
  { id: 'v-photo-1', kind: 'photo', album: 0, title: 'Behind the scenes, 1986', unlock: { type: 'level', value: 3 }, media: { kind: 'url', src: '/artists/bon-jovi/photos/photo-1.svg', mime: 'image/svg+xml' } },
  { id: 'v-audio-0', kind: 'audio', album: 0, title: 'Slippery When Wet era — synth demo', unlock: { type: 'level', value: 5 }, media: { kind: 'procedural', seed: 0 } },
  { id: 'v-lyrics-0', kind: 'lyrics', album: 0, title: 'Handwritten lyric sheet', unlock: { type: 'level', value: 8 }, body: placeholder('handwritten lyric scan') },
  { id: 'v-merch-0', kind: 'merch', album: 0, title: 'Slippery When Wet wallpaper', unlock: { type: 'level', value: 6 }, media: { kind: 'procedural', seed: 0 } },
  { id: 'v-diary-1', kind: 'diary', album: 1, title: 'Tour diary', unlock: { type: 'stars', value: 8 }, body: placeholder('tour diary') },
  { id: 'v-audio-1', kind: 'audio', album: 1, title: 'New Jersey era — synth demo', unlock: { type: 'level', value: 13 }, media: { kind: 'procedural', seed: 1 } },
  { id: 'v-photo-2', kind: 'photo', album: 2, title: 'On the road', unlock: { type: 'level', value: 18 }, media: { kind: 'url', src: '/artists/bon-jovi/photos/photo-2.svg', mime: 'image/svg+xml' } },
  { id: 'v-audio-2', kind: 'audio', album: 2, title: 'Keep the Faith era — synth demo', unlock: { type: 'level', value: 21 }, media: { kind: 'procedural', seed: 2 } },
  { id: 'v-audio-3', kind: 'audio', album: 3, title: 'Crush era — synth demo', unlock: { type: 'level', value: 29 }, media: { kind: 'procedural', seed: 3 } },
  { id: 'v-audio-4', kind: 'audio', album: 4, title: 'Have a Nice Day era — synth demo', unlock: { type: 'fanLevel', value: 12 }, media: { kind: 'procedural', seed: 4 } },
];

export const bonJovi: ArtistConfig = {
  id: ID,
  name: 'BON JOVI',
  strapline: 'Test build · real-artist branding demo',
  genre: 'Arena rock',
  bio: 'Formed in 1983 in New Jersey, Bon Jovi became one of the biggest-selling rock bands in the world.',
  members: [
    { name: 'Jon Bon Jovi', role: 'Vocals', tint: '#ff3a3a' },
    { name: 'Richie Sambora', role: 'Guitar', tint: '#ffcf3a' },
    { name: 'David Bryan', role: 'Keyboards', tint: '#3fa8ff' },
    { name: 'Tico Torres', role: 'Drums', tint: '#e8e8f0' },
  ],
  palette: { night: '#05070f', deep: '#0c1a33', surface: '#17325e', primary: '#e8283a', primaryDeep: '#a8101e', secondary: '#3f6ad6', gold: '#ffd23a', ink: '#f6f8ff', muted: '#9fb2d6' },
  typography: { display: "'Outfit Variable', 'Outfit', system-ui, sans-serif", body: "'Outfit Variable', 'Outfit', system-ui, sans-serif", hand: "'Caveat', cursive", logoWeight: 900, logoTracking: '0.1em', logoCase: 'upper' },
  pieceNames: ['Gold Star', 'Red Heart', 'Vinyl', 'Microphone', 'Guitar Pick', 'Headphones'],
  world: {
    title: 'The Jersey Shore',
    groundTop: '#5a8a6a', groundTop2: '#467458', groundSide: '#22304c', path: '#e6e0d0',
    blossom: ['#ff5a6a', '#ffd23a', '#6aa8ff'], mist: '#3f6ad6', sky: ['#03050e', '#0c1a3a', '#2a3a7a'],
    locationNames: { studio: 'The Garage Studio', arena: 'The Stadium', museum: 'The Hall of Fame', backstage: 'The Tour Bus', vault: 'The Vault', festival: 'The Boardwalk' },
  },
  heroHair: 'long',
  // Licensed assets: drop files into public/artists/bon-jovi/ (see README there).
  assets: { logo: '/artists/bon-jovi/logo.svg', hero: '/artists/bon-jovi/hero.svg', splash: '/artists/bon-jovi/splash.svg' },
  fanPassName: 'Backstage Pass',
  currencyName: 'Coins',
  albums,
  specialItems: [
    specialItem(ID, 'anniv', 'Anniversary Box Set', 'vinyl', 'Anniversary event exclusive.', 931),
    specialItem(ID, 'pass', 'Backstage Pass Denim Jacket', 'outfit', 'Fan Pass exclusive.', 932),
    specialItem(ID, 'shop', 'Founders All-Access Ticket', 'ticket', 'Limited-edition drop.', 933),
  ],
  events: events(ID, ['Slippery When Wet', 'New Jersey', 'Keep the Faith'], ['#ff2f8a', '#ff3a3a', '#ffd23a', '#3fa8ff']),
  vault,
  merch: [{ id: 'm-wall-0', name: 'Slippery When Wet wallpaper', kind: 'wallpaper', album: 0 }],
  rivals: [
    { name: 'jerseygirl_88', city: 'Sayreville', tint: '#ff3a3a' }, { name: 'prayerlivin', city: 'Glasgow', tint: '#ffd23a' },
    { name: 'bedofroses', city: 'Melbourne', tint: '#ff5a6a' }, { name: 'wanted.dead', city: 'Dallas', tint: '#6aa8ff' },
    { name: 'badmedicine_bri', city: 'Toronto', tint: '#e8e8f0' }, { name: 'itsmylife_iz', city: 'Madrid', tint: '#3fa8ff' },
    { name: 'shorebound', city: 'Asbury Park', tint: '#ff2f8a' }, { name: 'stadium_stef', city: 'Munich', tint: '#ffcf3a' },
    { name: 'faithkeeper', city: 'Dublin', tint: '#c8203a' }, { name: 'lastmanstanding', city: 'Tokyo', tint: '#b59bff' },
    { name: 'blood.on.blood', city: 'São Paulo', tint: '#ff3a3a' }, { name: 'nicedaynat', city: 'Cardiff', tint: '#ffd23a' },
  ],
};
