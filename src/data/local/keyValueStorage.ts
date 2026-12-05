import { createAsyncStorage } from '@react-native-async-storage/async-storage';

const storage = createAsyncStorage('tripare');

export const StorageKeys = {
  catalogBreeds: 'catalog/breeds',
  catalogGroups: 'catalog/groups',
  themePreference: 'settings/themePreference',
} as const;

export type StorageKey = (typeof StorageKeys)[keyof typeof StorageKeys];

/** Reads a JSON value; returns null when missing, unparseable, or failing the guard. */
export async function readJson<T>(
  key: StorageKey,
  isValid: (value: unknown) => value is T,
): Promise<T | null> {
  const raw = await storage.getItem(key);
  if (raw === null) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : null;
  } catch {
    // Corrupt entry: treat as missing so the app falls back to a fresh fetch.
    return null;
  }
}

export function writeJson(key: StorageKey, value: unknown): Promise<void> {
  return storage.setItem(key, JSON.stringify(value));
}

export function removeItem(key: StorageKey): Promise<void> {
  return storage.removeItem(key);
}
