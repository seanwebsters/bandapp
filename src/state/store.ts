import { useSyncExternalStore } from 'react';
import { allItems, getActiveArtistId, getArtist, setActiveArtistId } from '../artists';
import { ALBUM_COMPLETE_SLOT, DROP_ORDER } from '../artists/helpers';
import type { ArtistConfig, EventDef, ItemDef, LocationId, VaultEntry } from '../artists/types';
import { LEVELS_PER_ALBUM, TOTAL_LEVELS } from '../engine/levels';
import {
  ACHIEVEMENTS, BOOSTERS, type BoosterId, DECOR, fanLevelFromXp, LOCATIONS, PASS_FREE, PASS_PREMIUM,
  PASS_TIERS, PASS_XP_PER_TIER, type PassReward, QUESTS,
} from './content';

export const MAX_LIVES = 5;
export const LIFE_MS = 20 * 60 * 1000;

export interface Avatar {
  skin: number;
  hair: number;
  hairColor: number;
  outfit: number;
  frame: number;
}

export interface SaveState {
  version: 1;
  createdAt: number;
  lastDay: string;
  daysPlayed: number;
  streak: number;
  bestStreak: number;
  stars: number;
  starsEarned: number;
  coins: number;
  lives: number;
  livesAt: number;
  xp: number;
  levelStars: number[];
  plays: number;
  wins: number;
  totalScore: number;
  pieces: number[];
  specialsFired: number;
  bestCombo: number;
  locations: Record<LocationId, number>;
  albumsUnlocked: boolean[];
  items: Record<string, number>;
  newItems: string[];
  setsClaimed: number[];
  questsClaimed: string[];
  vaultOpened: string[];
  boosters: Record<BoosterId, number>;
  decor: Record<'wall' | 'sofa' | 'lights' | 'rug', string>;
  ownedDecor: string[];
  pass: { active: boolean; xp: number; free: number[]; premium: number[]; since: number };
  events: Record<string, { cycle: number; progress: number; claimed: boolean }>;
  profile: { name: string; avatar: Avatar; favourite: number };
  onboarding: number;
  settings: { sfx: boolean; music: boolean };
  stamps: string[];
  boughtLimited: boolean;
}

function today(t = Date.now()) {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function defaultState(): SaveState {
  return {
    version: 1,
    createdAt: Date.now(),
    lastDay: today(),
    daysPlayed: 1,
    streak: 1,
    bestStreak: 1,
    stars: 0,
    starsEarned: 0,
    coins: 500,
    lives: MAX_LIVES,
    livesAt: Date.now(),
    xp: 0,
    levelStars: new Array(TOTAL_LEVELS).fill(0),
    plays: 0,
    wins: 0,
    totalScore: 0,
    pieces: [0, 0, 0, 0, 0, 0],
    specialsFired: 0,
    bestCombo: 0,
    locations: { studio: 0, arena: 0, museum: 0, backstage: 0, vault: 0, festival: 0 },
    albumsUnlocked: [true, false, false, false, false],
    items: {},
    newItems: [],
    setsClaimed: [],
    questsClaimed: [],
    vaultOpened: [],
    boosters: { hammer: 1, row: 1, shuffle: 1, moves: 1 },
    decor: { wall: 'wall-velvet', sofa: 'sofa-pink', lights: 'lights-warm', rug: 'rug-star' },
    ownedDecor: DECOR.filter((d) => d.free).map((d) => d.id),
    pass: { active: false, xp: 0, free: [], premium: [], since: 0 },
    events: {},
    profile: { name: '', avatar: { skin: 1, hair: 0, hairColor: 2, outfit: 0, frame: 0 }, favourite: 0 },
    onboarding: 0,
    settings: { sfx: true, music: false },
    stamps: [],
    boughtLimited: false,
  };
}

// ------------------------------------------------------------------ the store

let artist: ArtistConfig = getArtist(getActiveArtistId());
let state: SaveState = load(artist.id);
const listeners = new Set<() => void>();
let saveTimer: number | undefined;

function key(id: string) {
  return `bandapp:save:${id}`;
}

function load(id: string): SaveState {
  const base = defaultState();
  try {
    const raw = localStorage.getItem(key(id));
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SaveState>;
      const merged = { ...base, ...parsed } as SaveState;
      merged.levelStars = [...(parsed.levelStars ?? []), ...base.levelStars].slice(0, TOTAL_LEVELS);
      merged.locations = { ...base.locations, ...(parsed.locations ?? {}) };
      merged.boosters = { ...base.boosters, ...(parsed.boosters ?? {}) };
      merged.decor = { ...base.decor, ...(parsed.decor ?? {}) };
      merged.settings = { ...base.settings, ...(parsed.settings ?? {}) };
      merged.profile = { ...base.profile, ...(parsed.profile ?? {}), avatar: { ...base.profile.avatar, ...(parsed.profile?.avatar ?? {}) } };
      return touchDay(merged);
    }
  } catch {
    /* corrupted or unavailable storage: start fresh */
  }
  return base;
}

function touchDay(s: SaveState): SaveState {
  const t = today();
  if (s.lastDay === t) return s;
  const y = today(Date.now() - 86400000);
  const streak = s.lastDay === y ? s.streak + 1 : 1;
  return { ...s, lastDay: t, daysPlayed: s.daysPlayed + 1, streak, bestStreak: Math.max(s.bestStreak, streak) };
}

function persist() {
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    try {
      localStorage.setItem(key(artist.id), JSON.stringify(state));
    } catch {
      /* quota or private mode */
    }
  }, 150);
}

function emit() {
  listeners.forEach((l) => l());
}

export function getState() {
  return state;
}
export function getArtistConfig() {
  return artist;
}

export function setState(fn: (s: SaveState) => SaveState) {
  state = fn(state);
  persist();
  emit();
}

export function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useGame<T>(sel: (s: SaveState) => T): T {
  return useSyncExternalStore(subscribe, () => sel(state), () => sel(state));
}

export function useArtist(): ArtistConfig {
  return useSyncExternalStore(subscribe, () => artist, () => artist);
}

export function switchArtist(id: string) {
  try {
    localStorage.setItem(key(artist.id), JSON.stringify(state));
  } catch {
    /* ignore */
  }
  setActiveArtistId(id);
  artist = getArtist(id);
  state = load(id);
  emit();
}

export function resetProgress() {
  state = defaultState();
  persist();
  emit();
}

// ------------------------------------------------------------- celebrations

export type Reward =
  | { kind: 'item'; item: ItemDef; duplicate?: boolean }
  | { kind: 'quest'; title: string; reward: { coins?: number; xp?: number; stars?: number } }
  | { kind: 'levelup'; level: number }
  | { kind: 'toast'; text: string; tone?: 'gold' | 'pink' | 'plain' };

const rewardListeners = new Set<(r: Reward) => void>();
export function onReward(fn: (r: Reward) => void) {
  rewardListeners.add(fn);
  return () => {
    rewardListeners.delete(fn);
  };
}
export function celebrate(r: Reward) {
  rewardListeners.forEach((l) => l(r));
}
export function toast(text: string, tone: 'gold' | 'pink' | 'plain' = 'plain') {
  celebrate({ kind: 'toast', text, tone });
}

// ------------------------------------------------------------------ selectors

export function livesNow(s: SaveState, now = Date.now()) {
  if (s.lives >= MAX_LIVES) return { lives: s.lives, nextIn: 0 };
  const gained = Math.floor((now - s.livesAt) / LIFE_MS);
  const lives = Math.min(MAX_LIVES, s.lives + gained);
  const nextIn = lives >= MAX_LIVES ? 0 : LIFE_MS - ((now - s.livesAt) % LIFE_MS);
  return { lives, nextIn };
}

export function levelsCompleted(s: SaveState) {
  return s.levelStars.filter((x) => x > 0).length;
}

/** Highest level number the player may start. */
export function currentLevel(s: SaveState) {
  for (let n = 1; n <= TOTAL_LEVELS; n++) {
    if (s.levelStars[n - 1] === 0) return n;
  }
  return TOTAL_LEVELS;
}

export function levelPlayable(s: SaveState, n: number) {
  const album = Math.floor((n - 1) / LEVELS_PER_ALBUM);
  if (!s.albumsUnlocked[album]) return false;
  return n === 1 || s.levelStars[n - 2] > 0 || s.levelStars[n - 1] > 0;
}

export function albumComplete(s: SaveState, album: number) {
  for (let k = 0; k < LEVELS_PER_ALBUM; k++) if (s.levelStars[album * LEVELS_PER_ALBUM + k] === 0) return false;
  return true;
}

/** The next album that can be unlocked right now (previous one complete). */
export function nextUnlockableAlbum(s: SaveState) {
  for (let a = 1; a < s.albumsUnlocked.length; a++) {
    if (!s.albumsUnlocked[a]) return albumComplete(s, a - 1) ? a : -1;
  }
  return -1;
}

export function locationUnlocked(s: SaveState, id: LocationId) {
  const def = LOCATIONS.find((l) => l.id === id)!;
  return levelsCompleted(s) >= def.unlockLevel;
}

export function ownedCount(s: SaveState, a: ArtistConfig) {
  return allItems(a).filter((i) => s.items[i.id]).length;
}

export function collectionPct(s: SaveState, a: ArtistConfig) {
  const all = allItems(a);
  return Math.round((ownedCount(s, a) / all.length) * 100);
}

export function fanLevel(s: SaveState) {
  return fanLevelFromXp(s.xp);
}

export function vaultUnlocked(s: SaveState, a: ArtistConfig, v: VaultEntry) {
  switch (v.unlock.type) {
    case 'level':
      return levelsCompleted(s) >= v.unlock.value;
    case 'stars':
      return s.starsEarned >= v.unlock.value;
    case 'collection':
      return collectionPct(s, a) >= v.unlock.value;
    case 'fanLevel':
      return fanLevel(s) >= v.unlock.value;
  }
}

export function vaultRequirement(v: VaultEntry) {
  switch (v.unlock.type) {
    case 'level':
      return `Complete ${v.unlock.value} levels`;
    case 'stars':
      return `Earn ${v.unlock.value} stars`;
    case 'collection':
      return `${v.unlock.value}% collection`;
    case 'fanLevel':
      return `Fan level ${v.unlock.value}`;
  }
}

export function questProgress(s: SaveState, a: ArtistConfig, id: string): [number, number] {
  const items = allItems(a);
  const owned = items.filter((i) => s.items[i.id]);
  switch (id) {
    case 'q-studio': return [Math.min(1, s.locations.studio), 1];
    case 'q-levels5': return [Math.min(5, levelsCompleted(s)), 5];
    case 'q-vinyl3': return [Math.min(3, owned.filter((i) => i.category === 'vinyl').length), 3];
    case 'q-museum': return [Math.min(1, s.locations.museum), 1];
    case 'q-stage': return [Math.min(1, s.locations.arena), 1];
    case 'q-album': return [s.albumsUnlocked[1] ? 1 : 0, 1];
    case 'q-studio-full': return [s.locations.studio, LOCATIONS[0].tasks.length];
    case 'q-backstage': return [Math.min(1, s.locations.backstage), 1];
    case 'q-items12': return [Math.min(12, owned.length), 12];
    case 'q-specials': return [Math.min(50, s.specialsFired), 50];
    case 'q-3stars': return [Math.min(8, s.levelStars.filter((x) => x === 3).length), 8];
    case 'q-set': return [a.albums.some((al) => al.items.every((i) => s.items[i.id])) ? 1 : 0, 1];
    case 'q-levels20': return [Math.min(20, levelsCompleted(s)), 20];
    case 'q-arena': return [s.locations.arena, LOCATIONS.find((l) => l.id === 'arena')!.tasks.length];
    case 'q-final': return [s.albumsUnlocked[4] ? 1 : 0, 1];
  }
  return [0, 1];
}

export function activeQuests(s: SaveState, a: ArtistConfig, n = 3) {
  return QUESTS.filter((q) => !s.questsClaimed.includes(q.id))
    .slice(0, n)
    .map((q) => {
      const [have, need] = questProgress(s, a, q.id);
      return { ...q, have, need, done: have >= need };
    });
}

export function achievementsEarned(s: SaveState, a: ArtistConfig) {
  const items = allItems(a).filter((i) => s.items[i.id]);
  const buildTasks = Object.values(s.locations).reduce((x, y) => x + y, 0);
  const flags: Record<string, boolean> = {
    'a-first': s.wins > 0,
    'a-combo': s.bestCombo >= 4,
    'a-disco': s.specialsFired >= 10,
    'a-perfect': s.levelStars.filter((x) => x === 3).length >= 5,
    'a-builder': buildTasks >= 10,
    'a-collector': items.length >= 20,
    'a-legend': items.some((i) => i.rarity === 'legendary'),
    'a-streak': s.bestStreak >= 3,
    'a-albums': s.albumsUnlocked.filter(Boolean).length >= 3,
    'a-vault': s.vaultOpened.length >= 5,
  };
  return ACHIEVEMENTS.map((x) => ({ ...x, earned: !!flags[x.id] }));
}

// ---------------------------------------------------------------- events

export function eventCycle(e: EventDef, now = Date.now()) {
  const hours = now / 3600000 + e.offsetHours;
  const cycle = Math.floor(hours / e.durationHours);
  const endsAt = ((cycle + 1) * e.durationHours - e.offsetHours) * 3600000;
  const startedAt = endsAt - e.durationHours * 3600000;
  return { cycle, endsAt, startedAt, frac: (now - startedAt) / (endsAt - startedAt) };
}

export function eventState(s: SaveState, e: EventDef, now = Date.now()) {
  const { cycle, endsAt, frac } = eventCycle(e, now);
  const rec = s.events[e.id];
  const fresh = !rec || rec.cycle !== cycle;
  let progress = fresh ? 0 : rec.progress;
  if (e.metric === 'community') {
    // Simulated global milestone: the community moves even when you don't.
    progress = Math.round(e.target * (0.55 + 0.5 * frac)) + (fresh ? 0 : rec.progress) * 37;
  }
  return { cycle, endsAt, progress: Math.min(progress, e.target), claimed: fresh ? false : rec.claimed, done: progress >= e.target };
}

function bumpEvents(s: SaveState, a: ArtistConfig, delta: { levels?: number; stars?: number; pieces?: number[]; specials?: number; score?: number }) {
  const events = { ...s.events };
  for (const e of a.events) {
    const { cycle } = eventCycle(e);
    const rec = events[e.id] && events[e.id].cycle === cycle ? { ...events[e.id] } : { cycle, progress: 0, claimed: false };
    let add = 0;
    switch (e.metric) {
      case 'levels': add = delta.levels ?? 0; break;
      case 'stars': add = delta.stars ?? 0; break;
      case 'pieces': add = delta.pieces?.[e.color ?? 0] ?? 0; break;
      case 'specials': add = delta.specials ?? 0; break;
      case 'score': add = delta.score ?? 0; break;
      case 'community': add = delta.pieces?.[1] ?? 0; break;
    }
    rec.progress += add;
    events[e.id] = rec;
  }
  return events;
}

// ------------------------------------------------------------------ actions

function grantItem(s: SaveState, item: ItemDef): SaveState {
  const dup = !!s.items[item.id];
  celebrate({ kind: 'item', item, duplicate: dup });
  return {
    ...s,
    items: { ...s.items, [item.id]: (s.items[item.id] ?? 0) + 1 },
    newItems: dup ? s.newItems : [...s.newItems, item.id],
    coins: s.coins + (dup ? 100 : 0),
  };
}

function addXp(s: SaveState, xp: number): SaveState {
  const before = fanLevelFromXp(s.xp);
  const after = fanLevelFromXp(s.xp + xp);
  if (after > before) setTimeout(() => celebrate({ kind: 'levelup', level: after }), 50);
  return { ...s, xp: s.xp + xp, pass: { ...s.pass, xp: s.pass.xp + Math.round(xp * 0.8) } };
}

export interface LevelOutcome {
  level: number;
  won: boolean;
  stars: number;
  score: number;
  pieces: number[];
  specials: number;
  bestCombo: number;
  movesLeft: number;
}

export interface WinRewards {
  stars: number;
  coins: number;
  xp: number;
  item?: ItemDef;
  firstClear: boolean;
  albumComplete: boolean;
}

export function startLevel(): boolean {
  const { lives } = livesNow(state);
  if (lives <= 0) return false;
  setState((s) => ({ ...s, plays: s.plays + 1 }));
  return true;
}

export function finishLevel(o: LevelOutcome): WinRewards | null {
  const a = artist;
  let rewards: WinRewards | null = null;
  setState((s0) => {
    let s = { ...s0, pieces: s0.pieces.map((n, i) => n + o.pieces[i]), specialsFired: s0.specialsFired + o.specials, bestCombo: Math.max(s0.bestCombo, o.bestCombo), totalScore: s0.totalScore + o.score };
    if (!o.won) {
      const { lives } = livesNow(s);
      const full = lives >= MAX_LIVES;
      s = { ...s, lives: lives - 1, livesAt: full ? Date.now() : s.livesAt + Math.floor((Date.now() - s.livesAt) / LIFE_MS) * LIFE_MS };
      s.events = bumpEvents(s, a, { pieces: o.pieces, specials: o.specials, score: o.score });
      return s;
    }
    const prev = s.levelStars[o.level - 1];
    const firstClear = prev === 0;
    const starGain = firstClear ? o.stars : Math.max(1, o.stars - prev);
    const coins = 25 + o.movesLeft * 8 + o.stars * 10;
    const levelStars = [...s.levelStars];
    levelStars[o.level - 1] = Math.max(prev, o.stars);
    s = { ...s, levelStars, wins: s.wins + 1, stars: s.stars + starGain, starsEarned: s.starsEarned + starGain, coins: s.coins + coins };
    s = addXp(s, 40 + o.stars * 10);
    s.events = bumpEvents(s, a, { levels: 1, stars: starGain, pieces: o.pieces, specials: o.specials, score: o.score });

    const album = Math.floor((o.level - 1) / LEVELS_PER_ALBUM);
    const k = (o.level - 1) % LEVELS_PER_ALBUM;
    let item: ItemDef | undefined;
    if (firstClear) {
      const slot = DROP_ORDER[k];
      item = a.albums[album].items[slot];
    } else if (Math.random() < 0.22) {
      const pool = a.albums[album].items.filter((i) => i.rarity !== 'legendary');
      item = pool[Math.floor(Math.random() * pool.length)];
    }
    let completeNow = false;
    if (firstClear && albumComplete(s, album)) {
      completeNow = true;
      const award = a.albums[album].items[ALBUM_COMPLETE_SLOT];
      const stamp = `album-${album}`;
      if (!s.stamps.includes(stamp)) s = { ...s, stamps: [...s.stamps, stamp] };
      setTimeout(() => setState((x) => grantItem(x, award)), 1600);
    }
    rewards = { stars: starGain, coins, xp: 40 + o.stars * 10, item, firstClear, albumComplete: completeNow };
    return s;
  });
  if (rewards && (rewards as WinRewards).item) {
    const it = (rewards as WinRewards).item!;
    setTimeout(() => setState((x) => grantItem(x, it)), 900);
  }
  return rewards;
}

export function buyMovesWithCoins(price: number) {
  if (state.coins < price) return false;
  setState((s) => ({ ...s, coins: s.coins - price }));
  return true;
}

export function useBooster(id: BoosterId) {
  if (state.boosters[id] <= 0) return false;
  setState((s) => ({ ...s, boosters: { ...s.boosters, [id]: s.boosters[id] - 1 } }));
  return true;
}

export function buyBooster(id: BoosterId) {
  const b = BOOSTERS.find((x) => x.id === id)!;
  if (state.coins < b.price) return false;
  setState((s) => ({ ...s, coins: s.coins - b.price, boosters: { ...s.boosters, [id]: s.boosters[id] + 1 } }));
  return true;
}

export function buildTask(id: LocationId): boolean {
  const def = LOCATIONS.find((l) => l.id === id)!;
  const done = state.locations[id];
  const task = def.tasks[done];
  if (!task || state.stars < task.cost || !locationUnlocked(state, id)) return false;
  setState((s) => addXp({ ...s, stars: s.stars - task.cost, locations: { ...s.locations, [id]: done + 1 } }, 25));
  return true;
}

export function unlockAlbum(album: number): boolean {
  const cost = artist.albums[album].unlockStars;
  if (state.stars < cost || nextUnlockableAlbum(state) !== album) return false;
  setState((s) => {
    const albumsUnlocked = [...s.albumsUnlocked];
    albumsUnlocked[album] = true;
    return addXp({ ...s, stars: s.stars - cost, albumsUnlocked }, 60);
  });
  return true;
}

export function claimQuest(id: string) {
  const q = QUESTS.find((x) => x.id === id)!;
  const [have, need] = questProgress(state, artist, id);
  if (have < need || state.questsClaimed.includes(id)) return;
  setState((s) => addXp({ ...s, questsClaimed: [...s.questsClaimed, id], coins: s.coins + (q.reward.coins ?? 0), stars: s.stars + (q.reward.stars ?? 0), starsEarned: s.starsEarned + (q.reward.stars ?? 0) }, q.reward.xp ?? 0));
  celebrate({ kind: 'quest', title: q.title, reward: q.reward });
}

export function claimSet(album: number) {
  const a = artist;
  if (state.setsClaimed.includes(album)) return;
  if (!a.albums[album].items.every((i) => state.items[i.id])) return;
  setState((s) => addXp({ ...s, setsClaimed: [...s.setsClaimed, album], coins: s.coins + 1500, stars: s.stars + 3, starsEarned: s.starsEarned + 3, stamps: s.stamps.includes(`set-${album}`) ? s.stamps : [...s.stamps, `set-${album}`] }, 200));
  celebrate({ kind: 'quest', title: `${a.albums[album].name} collection complete`, reward: { coins: 1500, stars: 3, xp: 200 } });
}

export function markItemsSeen() {
  if (state.newItems.length) setState((s) => ({ ...s, newItems: [] }));
}

export function openVault(id: string) {
  if (!state.vaultOpened.includes(id)) setState((s) => addXp({ ...s, vaultOpened: [...s.vaultOpened, id] }, 15));
}

export function claimEvent(e: EventDef) {
  const es = eventState(state, e);
  if (!es.done || es.claimed) return;
  setState((s0) => {
    let s = { ...s0, events: { ...s0.events, [e.id]: { cycle: es.cycle, progress: s0.events[e.id]?.progress ?? es.progress, claimed: true } } };
    s.coins += e.reward.coins ?? 0;
    s.stars += e.reward.stars ?? 0;
    s.starsEarned += e.reward.stars ?? 0;
    if (e.reward.boosters) {
      const b = { ...s.boosters };
      const ids: BoosterId[] = ['hammer', 'row', 'shuffle', 'moves'];
      for (let k = 0; k < e.reward.boosters; k++) b[ids[k % 4]]++;
      s.boosters = b;
    }
    const stamp = `event-${e.id}`;
    if (!s.stamps.includes(stamp)) s.stamps = [...s.stamps, stamp];
    s = addXp(s, 120);
    if (e.reward.item) {
      const it = allItems(artist).find((i) => i.id === e.reward.item);
      if (it) s = grantItem(s, it);
    }
    return s;
  });
  if (!e.reward.item) celebrate({ kind: 'quest', title: e.title, reward: { coins: e.reward.coins, stars: e.reward.stars, xp: 120 } });
}

/** Simulated purchase (no real payment is ever taken). */
export function simulatePurchase(kind: 'coins' | 'pass' | 'limited', amount = 0) {
  setState((s0) => {
    let s = s0;
    if (kind === 'coins') s = { ...s, coins: s.coins + amount };
    if (kind === 'pass') s = { ...s, pass: { ...s.pass, active: true, since: Date.now() } };
    if (kind === 'limited') {
      const it = artist.specialItems.find((i) => i.id.endsWith('-se-shop'));
      s = { ...s, boughtLimited: true };
      if (it) s = grantItem(s, it);
    }
    return s;
  });
}

export function refillLives(price: number) {
  if (state.coins < price) return false;
  setState((s) => ({ ...s, coins: s.coins - price, lives: MAX_LIVES, livesAt: Date.now() }));
  return true;
}

export function buyDecor(id: string) {
  const d = DECOR.find((x) => x.id === id)!;
  if (state.ownedDecor.includes(id)) {
    setState((s) => ({ ...s, decor: { ...s.decor, [d.slot]: id } }));
    return true;
  }
  if (state.coins < d.price) return false;
  setState((s) => ({ ...s, coins: s.coins - d.price, ownedDecor: [...s.ownedDecor, id], decor: { ...s.decor, [d.slot]: id } }));
  return true;
}

export function passTier(s: SaveState) {
  return Math.min(PASS_TIERS, Math.floor(s.pass.xp / PASS_XP_PER_TIER));
}

export function claimPass(track: 'free' | 'premium', tier: number) {
  const s = state;
  if (tier >= passTier(s)) return;
  if (track === 'premium' && !s.pass.active) return;
  if ((track === 'free' ? s.pass.free : s.pass.premium).includes(tier)) return;
  const r: PassReward = (track === 'free' ? PASS_FREE : PASS_PREMIUM)[tier];
  setState((x0) => {
    let x = { ...x0, pass: { ...x0.pass, [track]: [...x0.pass[track], tier] } };
    if (r.coins) x.coins += r.coins;
    if (r.stars) { x.stars += r.stars; x.starsEarned += r.stars; }
    if (r.booster) x.boosters = { ...x.boosters, [r.booster]: x.boosters[r.booster] + 1 };
    if (r.decor && !x.ownedDecor.includes(r.decor)) x.ownedDecor = [...x.ownedDecor, r.decor];
    if (r.item) {
      const it = artist.specialItems.find((i) => i.id.endsWith('-se-pass'));
      if (it) x = grantItem(x, it);
    }
    return x;
  });
  if (!r.item) toast(rewardLabel(r), 'gold');
}

export function rewardLabel(r: PassReward) {
  if (r.coins) return `+${r.coins} coins`;
  if (r.stars) return `+${r.stars} stars`;
  if (r.booster) return BOOSTERS.find((b) => b.id === r.booster)!.name;
  if (r.decor) return DECOR.find((d) => d.id === r.decor)!.name;
  return 'Exclusive collectible';
}

export function setSettings(p: Partial<SaveState['settings']>) {
  setState((s) => ({ ...s, settings: { ...s.settings, ...p } }));
}

export function setProfile(p: Partial<SaveState['profile']>) {
  setState((s) => ({ ...s, profile: { ...s.profile, ...p } }));
}

export function setOnboarding(step: number) {
  setState((s) => ({ ...s, onboarding: step }));
}

/** Developer helper: grant resources for demos. */
export function devGrant() {
  setState((s) => ({ ...s, stars: s.stars + 30, starsEarned: s.starsEarned + 30, coins: s.coins + 10000, lives: MAX_LIVES, xp: s.xp + 1500 }));
}

export function devUnlockAll() {
  setState((s) => {
    const levelStars = s.levelStars.map((x) => Math.max(x, 2));
    const items: Record<string, number> = { ...s.items };
    artist.albums.forEach((al) => al.items.forEach((i, k) => { if (k % 3 !== 2) items[i.id] = 1; }));
    return { ...s, levelStars, albumsUnlocked: s.albumsUnlocked.map(() => true), items, onboarding: 99, locations: { studio: 5, arena: 4, museum: 3, backstage: 3, vault: 2, festival: 2 }, stars: s.stars + 20, starsEarned: s.starsEarned + 100, xp: Math.max(s.xp, 9000) };
  });
}
