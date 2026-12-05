import type { Breed, CoatLength } from '../entities/Breed';
import { sizeBandOf, type SizeBand } from './breedSize';

/** Coat lengths plus `wire`, which the API stores as a coat *type*. */
export type CoatFilter = CoatLength | 'wire';
export const COAT_FILTERS: readonly CoatFilter[] = [
  'short',
  'medium',
  'long',
  'wire',
  'hairless',
];

export const SIZE_BANDS: readonly SizeBand[] = ['small', 'medium', 'large', 'giant'];

export const FILTER_TRAITS = [
  'goodWithChildren',
  'goodWithDogs',
  'goodWithStrangers',
] as const;
export type FilterTrait = (typeof FILTER_TRAITS)[number];

export type HypoallergenicFilter = 'any' | 'yes' | 'no';

export type BreedFilters = {
  query: string;
  /** Each list is OR within itself; categories combine with AND. Empty = no constraint. */
  groupIds: string[];
  sizeBands: SizeBand[];
  coats: CoatFilter[];
  hypoallergenic: HypoallergenicFilter;
  /** Minimum score 1-5 per trait; 0 = any. */
  traitMin: Record<FilterTrait, number>;
};

export const EMPTY_FILTERS: BreedFilters = {
  query: '',
  groupIds: [],
  sizeBands: [],
  coats: [],
  hypoallergenic: 'any',
  traitMin: { goodWithChildren: 0, goodWithDogs: 0, goodWithStrangers: 0 },
};

/** Case-insensitive match on name or any alternative name. */
export function matchesQuery(breed: Breed, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (q === '') {
    return true;
  }
  return (
    breed.name.toLowerCase().includes(q) ||
    breed.otherNames.some(n => n.toLowerCase().includes(q))
  );
}

const matchesCoat = (breed: Breed, coat: CoatFilter) =>
  coat === 'wire' ? breed.coat.type === 'wire' : breed.coat.length === coat;

/** Breeds missing the data a filter needs are excluded while that filter is active. */
export function matchesFilters(breed: Breed, f: BreedFilters): boolean {
  if (f.groupIds.length > 0 && !(breed.groupId && f.groupIds.includes(breed.groupId))) {
    return false;
  }
  if (f.sizeBands.length > 0) {
    const band = sizeBandOf(breed);
    if (band === null || !f.sizeBands.includes(band)) {
      return false;
    }
  }
  if (f.coats.length > 0 && !f.coats.some(c => matchesCoat(breed, c))) {
    return false;
  }
  if (f.hypoallergenic !== 'any' && breed.hypoallergenic !== (f.hypoallergenic === 'yes')) {
    return false;
  }
  for (const trait of FILTER_TRAITS) {
    const min = f.traitMin[trait];
    const score = breed.traits[trait];
    if (min > 0 && (score === null || score < min)) {
      return false;
    }
  }
  return matchesQuery(breed, f.query);
}

/** Number of active filter categories, excluding search and groups (shown in the story row). */
export function activeFilterCount(f: BreedFilters): number {
  return (
    (f.sizeBands.length > 0 ? 1 : 0) +
    (f.coats.length > 0 ? 1 : 0) +
    (f.hypoallergenic !== 'any' ? 1 : 0) +
    FILTER_TRAITS.filter(t => f.traitMin[t] > 0).length
  );
}
