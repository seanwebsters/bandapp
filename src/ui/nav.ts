import { useSyncExternalStore } from 'react';
import type { LocationId } from '../artists/types';

export type Tab = 'world' | 'play' | 'collection' | 'events' | 'profile';
export type Overlay =
  | { kind: 'level'; n: number }
  | { kind: 'shop'; section?: 'coins' | 'boosters' | 'decor' | 'pass' }
  | { kind: 'vault' }
  | { kind: 'backstage' }
  | { kind: 'album'; index: number }
  | { kind: 'location'; id: LocationId }
  | { kind: 'pass' }
  | { kind: 'dev' };

export type Entry = Overlay & { uid: number };
interface NavState {
  tab: Tab;
  stack: Entry[];
}
let uid = 0;

let nav: NavState = { tab: 'world', stack: [] };
const ls = new Set<() => void>();
const emit = () => ls.forEach((l) => l());

export function useNav() {
  return useSyncExternalStore(
    (l) => {
      ls.add(l);
      return () => ls.delete(l);
    },
    () => nav,
  );
}

export function setTab(tab: Tab) {
  nav = { tab, stack: [] };
  emit();
}
export function push(o: Overlay) {
  nav = { ...nav, stack: [...nav.stack, { ...o, uid: ++uid }] };
  emit();
}
export function pop() {
  nav = { ...nav, stack: nav.stack.slice(0, -1) };
  emit();
}
export function replaceTop(o: Overlay) {
  nav = { ...nav, stack: [...nav.stack.slice(0, -1), { ...o, uid: ++uid }] };
  emit();
}
export function closeAll() {
  nav = { ...nav, stack: [] };
  emit();
}
