import type { Category, ItemDef, Rarity } from './types';

/**
 * Every album collection follows the same 10-slot structure so that progression
 * rules (drops, quests, set rewards) work for any artist. Artists only supply
 * names and descriptions.
 */
export const SLOT_PATTERN: { category: Category; rarity: Rarity }[] = [
  { category: 'outfit', rarity: 'epic' },
  { category: 'vinyl', rarity: 'rare' },
  { category: 'vinyl', rarity: 'common' },
  { category: 'artwork', rarity: 'common' },
  { category: 'instrument', rarity: 'rare' },
  { category: 'poster', rarity: 'common' },
  { category: 'photo', rarity: 'common' },
  { category: 'ticket', rarity: 'common' },
  { category: 'vinyl', rarity: 'epic' },
  { category: 'award', rarity: 'legendary' },
];

/** Order in which first-time level clears in an album award collection slots. */
export const DROP_ORDER = [1, 3, 6, 2, 5, 7, 4, 0, 8];
/** Slot awarded for finishing every level in an album. */
export const ALBUM_COMPLETE_SLOT = 9;

export function makeItems(
  artistId: string,
  album: number,
  entries: [string, string][],
): ItemDef[] {
  return SLOT_PATTERN.map((slot, i) => {
    const [name, description] = entries[i] ?? [`Item ${i + 1}`, ''];
    return {
      id: `${artistId}-a${album}-${i}`,
      name,
      description,
      category: slot.category,
      rarity: slot.rarity,
      album,
      seed: (album + 1) * 97 + i * 13,
    };
  });
}

export function specialItem(
  artistId: string,
  key: string,
  name: string,
  category: Category,
  description: string,
  seed: number,
): ItemDef {
  return { id: `${artistId}-se-${key}`, name, category, rarity: 'legendary', description, album: -1, special: true, seed };
}
