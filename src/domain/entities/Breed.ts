export type Range = { min: number; max: number };

/** Coat lengths seen in the API. `wire` is a coat *type*, not a length. */
export type CoatLength = 'short' | 'medium' | 'long' | 'hairless';

export const TRAIT_KEYS = [
  'energy',
  'barking',
  'drooling',
  'grooming',
  'shedding',
  'trainability',
  'goodWithDogs',
  'exerciseMinutes',
  'apartmentFriendly',
  'goodWithChildren',
  'goodWithStrangers',
] as const;

export type TraitKey = (typeof TRAIT_KEYS)[number];

/** Scores are 1-5, except exerciseMinutes. null when the API omits it. */
export type BreedTraits = Record<TraitKey, number | null>;

export type ImageAttribution = {
  author: string | null;
  license: string | null;
  licenseUrl: string | null;
  source: string | null;
  sourceUrl: string | null;
};

export type BreedImage = {
  id: string;
  thumb: string;
  medium: string;
  large: string;
  original: string | null;
  attribution: ImageAttribution;
};

export type Breed = {
  id: string;
  name: string;
  description: string | null;
  groupId: string | null;
  lifeSpanYears: Range | null;
  maleWeightKg: Range | null;
  femaleWeightKg: Range | null;
  maleHeightCm: Range | null;
  femaleHeightCm: Range | null;
  hypoallergenic: boolean | null;
  origin: { era: string | null; region: string | null; country: string | null };
  coat: { type: string | null; length: CoatLength | null; colors: string[] };
  traits: BreedTraits;
  temperament: string[];
  otherNames: string[];
  recognizedBy: string[];
  images: BreedImage[];
};
