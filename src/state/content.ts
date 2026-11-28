/**
 * Platform-level game design data: shared by every artist build.
 * Names here are generic; artist-specific labels come from ArtistConfig.
 */
import type { LocationId } from '../artists/types';

export interface LocationTask {
  name: string;
  cost: number;
}

export interface LocationDef {
  id: LocationId;
  /** Level that must be completed before the location can be built. */
  unlockLevel: number;
  blurb: string;
  tasks: LocationTask[];
  /** Screen opened by the location (if any) once it is built. */
  opens?: 'collection' | 'vault' | 'events' | 'backstage';
}

export const LOCATIONS: LocationDef[] = [
  {
    id: 'studio',
    unlockLevel: 0,
    blurb: 'Where every song begins. Bring the old recording studio back to life.',
    tasks: [
      { name: 'Clear the rubble', cost: 1 },
      { name: 'Raise the walls & roof', cost: 1 },
      { name: 'Install the mixing desk', cost: 2 },
      { name: 'Hang the neon sign', cost: 2 },
      { name: 'Light the vocal booth', cost: 3 },
    ],
  },
  {
    id: 'museum',
    unlockLevel: 3,
    blurb: 'A home for every outfit, record and award you collect.',
    opens: 'collection',
    tasks: [
      { name: 'Restore the grand entrance', cost: 2 },
      { name: 'Build the outfit gallery', cost: 3 },
      { name: 'Open the records hall', cost: 4 },
      { name: 'Install the golden dome', cost: 5 },
    ],
  },
  {
    id: 'arena',
    unlockLevel: 5,
    blurb: 'From an empty field to a stadium. Build the stage of your dreams.',
    tasks: [
      { name: 'Restore the main stage', cost: 2 },
      { name: 'Raise the lighting rig', cost: 3 },
      { name: 'Build the stands', cost: 3 },
      { name: 'Install the LED screens', cost: 4 },
      { name: 'Add the pyrotechnics', cost: 4 },
      { name: 'Open the roof to the sky', cost: 5 },
    ],
  },
  {
    id: 'backstage',
    unlockLevel: 8,
    blurb: 'Your personal fan space. Decorate it your way.',
    opens: 'backstage',
    tasks: [
      { name: 'Clear out the green room', cost: 2 },
      { name: 'Fit the mirror lights', cost: 3 },
      { name: 'Add the velvet sofa', cost: 3 },
      { name: 'Hang the gold records', cost: 4 },
    ],
  },
  {
    id: 'vault',
    unlockLevel: 10,
    blurb: 'Exclusive content, locked away. Only true fans get in.',
    opens: 'vault',
    tasks: [
      { name: 'Crack open the vault door', cost: 3 },
      { name: 'Light the archive', cost: 4 },
      { name: 'Polish the golden door', cost: 5 },
    ],
  },
  {
    id: 'festival',
    unlockLevel: 14,
    blurb: 'Seasonal events, tournaments and limited drops.',
    opens: 'events',
    tasks: [
      { name: 'Pitch the festival tents', cost: 3 },
      { name: 'Build the ferris wheel', cost: 4 },
      { name: 'String the festoon lights', cost: 5 },
    ],
  },
];

export const RANKS = ['New Listener', 'Rising Fan', 'Superfan', 'Backstage Insider', 'Icon'] as const;

export function xpForLevel(level: number) {
  // Cumulative XP needed to reach `level` (level 1 = 0).
  return 60 * (level - 1) * level;
}

export function fanLevelFromXp(xp: number) {
  let l = 1;
  while (xpForLevel(l + 1) <= xp) l++;
  return l;
}

export function rankForLevel(level: number) {
  return RANKS[Math.min(RANKS.length - 1, Math.floor((level - 1) / 4))];
}

export function rankIndex(level: number) {
  return Math.min(RANKS.length - 1, Math.floor((level - 1) / 4));
}

export type BoosterId = 'hammer' | 'row' | 'shuffle' | 'moves';

export const BOOSTERS: { id: BoosterId; name: string; desc: string; price: number }[] = [
  { id: 'hammer', name: 'Drumstick', desc: 'Smash any single tile.', price: 300 },
  { id: 'row', name: 'Lightning Strike', desc: 'Clear an entire row.', price: 450 },
  { id: 'shuffle', name: 'Remix', desc: 'Shuffle the board.', price: 200 },
  { id: 'moves', name: 'Encore', desc: '+5 moves.', price: 600 },
];

export const COIN_PACKS = [
  { id: 'c1', coins: 1200, price: '£1.99', tag: '' },
  { id: 'c2', coins: 6500, price: '£7.99', tag: 'Popular' },
  { id: 'c3', coins: 15000, price: '£14.99', tag: 'Best value' },
];

export interface DecorDef {
  id: string;
  slot: 'wall' | 'sofa' | 'lights' | 'rug';
  name: string;
  color: string;
  color2: string;
  price: number;
  /** Earned for free from backstage tasks. */
  free?: boolean;
}

export const DECOR: DecorDef[] = [
  { id: 'wall-velvet', slot: 'wall', name: 'Velvet Plum', color: '#3b1a5c', color2: '#5a2a85', price: 0, free: true },
  { id: 'wall-midnight', slot: 'wall', name: 'Midnight Tile', color: '#121a3d', color2: '#26346b', price: 800 },
  { id: 'wall-rose', slot: 'wall', name: 'Rose Gold Damask', color: '#5c2a3d', color2: '#a8566f', price: 1200 },
  { id: 'wall-gold', slot: 'wall', name: 'Gilded Panels', color: '#4a3112', color2: '#9a6d25', price: 2000 },
  { id: 'sofa-pink', slot: 'sofa', name: 'Pink Velvet Sofa', color: '#ff4fb0', color2: '#b51c7a', price: 0, free: true },
  { id: 'sofa-emerald', slot: 'sofa', name: 'Emerald Chesterfield', color: '#1fae7a', color2: '#0d6b4a', price: 900 },
  { id: 'sofa-cream', slot: 'sofa', name: 'Cream Bouclé', color: '#f2e6d8', color2: '#bfae98', price: 1400 },
  { id: 'lights-warm', slot: 'lights', name: 'Warm Bulbs', color: '#ffd27a', color2: '#ff9a3c', price: 0, free: true },
  { id: 'lights-neon', slot: 'lights', name: 'Neon Pink', color: '#ff4fd8', color2: '#8f5bff', price: 700 },
  { id: 'lights-ice', slot: 'lights', name: 'Ice Blue', color: '#7fe8ff', color2: '#3f8cff', price: 700 },
  { id: 'rug-star', slot: 'rug', name: 'Star Rug', color: '#ffcf5a', color2: '#2a1863', price: 0, free: true },
  { id: 'rug-zebra', slot: 'rug', name: 'Stage Zebra', color: '#f4f4f4', color2: '#1a1a1a', price: 600 },
  { id: 'rug-vinyl', slot: 'rug', name: 'Vinyl Rug', color: '#1a1424', color2: '#ff4fb0', price: 900 },
];

/** Fan Pass track: 12 tiers, each needs PASS_XP_PER_TIER. */
export const PASS_TIERS = 12;
export const PASS_XP_PER_TIER = 100;
export interface PassReward {
  coins?: number;
  booster?: BoosterId;
  stars?: number;
  item?: 'pass';
  decor?: string;
}
export const PASS_FREE: PassReward[] = [
  { coins: 100 }, { booster: 'shuffle' }, { coins: 150 }, { booster: 'hammer' }, { coins: 200 }, { stars: 1 },
  { coins: 250 }, { booster: 'row' }, { coins: 300 }, { booster: 'moves' }, { coins: 400 }, { stars: 2 },
];
export const PASS_PREMIUM: PassReward[] = [
  { coins: 400 }, { decor: 'lights-neon' }, { booster: 'moves' }, { coins: 600 }, { decor: 'wall-midnight' }, { stars: 2 },
  { booster: 'row' }, { coins: 800 }, { decor: 'sofa-emerald' }, { stars: 3 }, { coins: 1200 }, { item: 'pass' },
];

export interface QuestDef {
  id: string;
  title: string;
  reward: { coins?: number; xp?: number; stars?: number };
}

export const QUESTS: QuestDef[] = [
  { id: 'q-studio', title: 'Build your first recording studio', reward: { coins: 100, xp: 40 } },
  { id: 'q-levels5', title: 'Complete five levels', reward: { coins: 150, xp: 50 } },
  { id: 'q-vinyl3', title: 'Collect three vinyl records', reward: { coins: 200, xp: 60 } },
  { id: 'q-museum', title: 'Open the museum doors', reward: { coins: 200, xp: 60 } },
  { id: 'q-stage', title: 'Restore the main stage', reward: { coins: 250, xp: 80 } },
  { id: 'q-album', title: 'Unlock your first album collection', reward: { coins: 300, xp: 100, stars: 1 } },
  { id: 'q-studio-full', title: 'Fully restore the studio', reward: { coins: 300, xp: 100 } },
  { id: 'q-backstage', title: 'Decorate your backstage room', reward: { coins: 250, xp: 80 } },
  { id: 'q-items12', title: 'Collect 12 collectibles', reward: { coins: 300, xp: 100 } },
  { id: 'q-specials', title: 'Fire 50 power-ups', reward: { coins: 300, xp: 100 } },
  { id: 'q-3stars', title: 'Earn three stars on eight levels', reward: { coins: 400, xp: 120, stars: 1 } },
  { id: 'q-set', title: 'Complete a full album set', reward: { coins: 500, xp: 150, stars: 2 } },
  { id: 'q-levels20', title: 'Complete twenty levels', reward: { coins: 500, xp: 150 } },
  { id: 'q-arena', title: 'Build the complete arena', reward: { coins: 600, xp: 200, stars: 2 } },
  { id: 'q-final', title: 'Reach the final album world', reward: { coins: 800, xp: 250, stars: 2 } },
];

export const ACHIEVEMENTS: { id: string; title: string; desc: string }[] = [
  { id: 'a-first', title: 'Opening Act', desc: 'Win your first level' },
  { id: 'a-combo', title: 'Chain Reaction', desc: 'Hit a 5x cascade combo' },
  { id: 'a-disco', title: 'Disco Fever', desc: 'Fire 10 power-ups' },
  { id: 'a-perfect', title: 'Standing Ovation', desc: 'Earn 3 stars on 5 levels' },
  { id: 'a-builder', title: 'Master Builder', desc: 'Complete 10 build tasks' },
  { id: 'a-collector', title: 'Curator', desc: 'Collect 20 items' },
  { id: 'a-legend', title: 'Legendary Find', desc: 'Own a Legendary collectible' },
  { id: 'a-streak', title: 'Devoted', desc: 'Play 3 days in a row' },
  { id: 'a-albums', title: 'World Tour', desc: 'Unlock 3 album worlds' },
  { id: 'a-vault', title: 'Insider', desc: 'Open 5 vault entries' },
];
