import { openDB, type DBSchema } from 'idb';
import type { Entry, Profile } from '../types';
import { defaultProfile } from './targets';

interface Schema extends DBSchema {
  entries: { key: string; value: Entry; indexes: { 'by-date': string } };
}

const dbPromise = openDB<Schema>('caloriemeters', 1, {
  upgrade(db) {
    const s = db.createObjectStore('entries', { keyPath: 'id' });
    s.createIndex('by-date', 'date');
  },
});

export async function addEntries(entries: Entry[]) {
  const db = await dbPromise;
  const tx = db.transaction('entries', 'readwrite');
  await Promise.all([...entries.map((e) => tx.store.put(e)), tx.done]);
}

export async function deleteEntry(id: string) {
  await (await dbPromise).delete('entries', id);
}

export async function entriesForDate(date: string): Promise<Entry[]> {
  const list = await (await dbPromise).getAllFromIndex('entries', 'by-date', date);
  return list.sort((a, b) => a.ts - b.ts);
}

export async function entriesInRange(from: string, to: string): Promise<Entry[]> {
  const range = IDBKeyRange.bound(from, to);
  return (await dbPromise).getAllFromIndex('entries', 'by-date', range);
}

const PROFILE_KEY = 'caloriemeters.profile';

export function loadProfile(): Profile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) return JSON.parse(raw) as Profile;
  } catch {
    /* abaikan data rusak */
  }
  return defaultProfile();
}

export function saveProfile(p: Profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
}
