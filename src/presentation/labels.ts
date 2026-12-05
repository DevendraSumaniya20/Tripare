import type { TraitKey } from '../domain/entities/Breed';
import type { CoatFilter, FilterTrait } from '../domain/usecases/breedFilters';

export const TRAIT_LABELS: Record<TraitKey, string> = {
  energy: 'Energy',
  barking: 'Barking',
  drooling: 'Drooling',
  grooming: 'Grooming',
  shedding: 'Shedding',
  trainability: 'Trainability',
  goodWithDogs: 'Good with dogs',
  exerciseMinutes: 'Exercise',
  apartmentFriendly: 'Apartment friendly',
  goodWithChildren: 'Good with children',
  goodWithStrangers: 'Good with strangers',
};

export const FILTER_TRAIT_LABELS: Record<FilterTrait, string> = {
  goodWithChildren: 'Good with children',
  goodWithDogs: 'Good with dogs',
  goodWithStrangers: 'Good with strangers',
};

export const COAT_LABELS: Record<CoatFilter, string> = {
  short: 'Short',
  medium: 'Medium',
  long: 'Long',
  wire: 'Wire',
  hairless: 'Hairless',
};

/** "wikimedia_commons" -> "Wikimedia Commons". */
export const humanize = (value: string) =>
  value.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
