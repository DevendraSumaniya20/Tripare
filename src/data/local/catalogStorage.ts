import type { Breed } from '../../domain/entities/Breed';
import type { Group } from '../../domain/entities/Group';
import { asString, isObject } from '../../core/utils/guards';
import { readJson, StorageKeys, writeJson } from './keyValueStorage';

/** Bump when the Breed/Group shape changes; older snapshots are then ignored and refetched. */
export const CATALOG_SCHEMA_VERSION = 1;

export type StoredBreeds = {
  version: number;
  savedAt: number;
  breeds: Breed[];
};
export type StoredGroups = { version: number; groups: Group[] };

// Light shape check: the payload was written by this app, so id + name per row is enough
// to catch truncation or an old schema without re-validating every field.
const hasIdAndName = (v: unknown) =>
  isObject(v) && asString(v.id) !== null && asString(v.name) !== null;

const isStoredBreeds = (v: unknown): v is StoredBreeds =>
  isObject(v) &&
  v.version === CATALOG_SCHEMA_VERSION &&
  typeof v.savedAt === 'number' &&
  Array.isArray(v.breeds) &&
  v.breeds.every(hasIdAndName);

const isStoredGroups = (v: unknown): v is StoredGroups =>
  isObject(v) &&
  v.version === CATALOG_SCHEMA_VERSION &&
  Array.isArray(v.groups) &&
  v.groups.every(hasIdAndName);

export const loadBreeds = () =>
  readJson(StorageKeys.catalogBreeds, isStoredBreeds);

export const saveBreeds = (breeds: Breed[], savedAt: number) =>
  writeJson(StorageKeys.catalogBreeds, {
    version: CATALOG_SCHEMA_VERSION,
    savedAt,
    breeds,
  } satisfies StoredBreeds);

export const loadGroups = () =>
  readJson(StorageKeys.catalogGroups, isStoredGroups);

export const saveGroups = (groups: Group[]) =>
  writeJson(StorageKeys.catalogGroups, {
    version: CATALOG_SCHEMA_VERSION,
    groups,
  } satisfies StoredGroups);
