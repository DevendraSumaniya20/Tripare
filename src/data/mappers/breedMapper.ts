import {
  TRAIT_KEYS,
  type Breed,
  type BreedImage,
  type BreedTraits,
  type CoatLength,
  type Range,
} from '../../domain/entities/Breed';
import {
  asArray,
  asNumber,
  asObject,
  asString,
  asStringArray,
  isObject,
} from '../../core/utils/guards';

const COAT_LENGTHS: readonly CoatLength[] = ['short', 'medium', 'long', 'hairless'];

const isCoatLength = (value: string | null): value is CoatLength =>
  value !== null && (COAT_LENGTHS as readonly string[]).includes(value);

/** Both bounds required; swapped if the source has them reversed. */
const toRange = (value: unknown): Range | null => {
  const o = asObject(value);
  const min = asNumber(o.min);
  const max = asNumber(o.max);
  if (min === null || max === null) {
    return null;
  }
  return min <= max ? { min, max } : { min: max, max: min };
};

const toSnakeCase = (key: string) =>
  key.replace(/[A-Z]/g, c => `_${c.toLowerCase()}`);

const toTraits = (value: unknown): BreedTraits => {
  const o = asObject(value);
  const traits = {} as BreedTraits;
  for (const key of TRAIT_KEYS) {
    traits[key] = asNumber(o[toSnakeCase(key)]);
  }
  return traits;
};

const toImage = (value: unknown): BreedImage | null => {
  const o = asObject(value);
  const id = asString(o.id);
  const thumb = asString(o.thumb);
  const medium = asString(o.medium);
  const large = asString(o.large);
  if (id === null || thumb === null || medium === null || large === null) {
    return null;
  }
  const a = asObject(o.attribution);
  return {
    id,
    thumb,
    medium,
    large,
    original: asString(o.url),
    attribution: {
      author: asString(a.author),
      license: asString(a.license),
      licenseUrl: asString(a.license_url),
      source: asString(a.source),
      sourceUrl: asString(a.source_url),
    },
  };
};

/** Maps one JSON:API breed resource. Returns null if id or name is missing. */
export function mapBreed(resource: unknown): Breed | null {
  if (!isObject(resource)) {
    return null;
  }
  const id = asString(resource.id);
  const attrs = asObject(resource.attributes);
  const name = asString(attrs.name);
  if (id === null || name === null) {
    return null;
  }

  const origin = asObject(attrs.origin);
  const coat = asObject(attrs.coat);
  const traits = asObject(attrs.traits);
  const coatLength = asString(coat.length);
  const group = asObject(asObject(asObject(resource.relationships).group).data);

  return {
    id,
    name,
    description: asString(attrs.description),
    groupId: asString(group.id),
    lifeSpanYears: toRange(attrs.life),
    maleWeightKg: toRange(attrs.male_weight),
    femaleWeightKg: toRange(attrs.female_weight),
    maleHeightCm: toRange(attrs.male_height),
    femaleHeightCm: toRange(attrs.female_height),
    hypoallergenic:
      typeof attrs.hypoallergenic === 'boolean' ? attrs.hypoallergenic : null,
    origin: {
      era: asString(origin.era),
      region: asString(origin.region),
      country: asString(origin.country),
    },
    coat: {
      type: asString(coat.type),
      length: isCoatLength(coatLength) ? coatLength : null,
      colors: asStringArray(coat.colors),
    },
    traits: toTraits(traits),
    temperament: asStringArray(traits.temperament),
    otherNames: asStringArray(attrs.other_names),
    recognizedBy: asStringArray(attrs.recognized_by),
    images: asArray(attrs.images).flatMap(img => {
      const image = toImage(img);
      return image === null ? [] : [image];
    }),
  };
}

export type BreedPage = {
  breeds: Breed[];
  /** Total records across all pages, from meta.pagination.records. */
  totalRecords: number | null;
  /** Resources dropped because they lacked an id or name. */
  droppedCount: number;
};

/** Parses a list response. Returns null if the payload has no `data` array. */
export function mapBreedPage(payload: unknown): BreedPage | null {
  const body = asObject(payload);
  if (!Array.isArray(body.data)) {
    return null;
  }
  const breeds = body.data.flatMap(item => {
    const breed = mapBreed(item);
    return breed === null ? [] : [breed];
  });
  const pagination = asObject(asObject(body.meta).pagination);
  return {
    breeds,
    totalRecords: asNumber(pagination.records),
    droppedCount: body.data.length - breeds.length,
  };
}

/** Parses a single-breed response (`{ data: resource }`). */
export function mapBreedResponse(payload: unknown): Breed | null {
  return mapBreed(asObject(payload).data);
}
