import { mapBreed, mapBreedPage } from '../data/mappers/breedMapper';
import { mapGroupList } from '../data/mappers/groupMapper';

const fullResource = {
  id: 'b1',
  type: 'breed',
  attributes: {
    name: 'Affenpinscher',
    description: 'Small and playful.',
    life: { max: 16, min: 14 },
    male_weight: { max: 6, min: 4 },
    female_weight: { max: 6, min: 4 },
    male_height: { max: 29, min: 23 },
    female_height: { max: 29, min: 23 },
    hypoallergenic: true,
    origin: {
      era: '17th century',
      region: 'Central Europe',
      country: 'Germany',
    },
    coat: { type: 'wire', colors: ['black', 'gray'], length: 'short' },
    traits: {
      energy: 3,
      barking: 3,
      drooling: 1,
      grooming: 3,
      shedding: 2,
      temperament: ['confident', 'curious'],
      trainability: 3,
      good_with_dogs: 3,
      exercise_minutes: 30,
      apartment_friendly: 5,
      good_with_children: 3,
      good_with_strangers: 2,
    },
    other_names: ['Monkey Terrier'],
    recognized_by: ['AKC', 'FCI'],
    images: [
      {
        id: 'i1',
        url: 'https://img/orig',
        thumb: 'https://img/thumb',
        medium: 'https://img/medium',
        large: 'https://img/large',
        attribution: {
          author: null,
          license: 'CC0',
          license_url: null,
          source: 'wikimedia_commons',
          source_url: 'https://commons.wikimedia.org/x',
        },
      },
    ],
  },
  relationships: { group: { data: { id: 'g1', type: 'group' } } },
};

test('maps a complete record to camelCase domain fields', () => {
  const breed = mapBreed(fullResource);
  expect(breed).toMatchObject({
    id: 'b1',
    name: 'Affenpinscher',
    groupId: 'g1',
    lifeSpanYears: { min: 14, max: 16 },
    hypoallergenic: true,
    coat: { type: 'wire', length: 'short', colors: ['black', 'gray'] },
    temperament: ['confident', 'curious'],
  });
  expect(breed?.traits.goodWithChildren).toBe(3);
  expect(breed?.traits.exerciseMinutes).toBe(30);
  expect(breed?.images[0].attribution).toEqual({
    author: null,
    license: 'CC0',
    licenseUrl: null,
    source: 'wikimedia_commons',
    sourceUrl: 'https://commons.wikimedia.org/x',
  });
});

test('tolerates the missing fields seen in the live data', () => {
  const breed = mapBreed({
    id: 'b2',
    attributes: {
      name: 'Sparse Dog',
      male_height: {},
      coat: {},
      traits: {},
      origin: { country: 'Nowhere' },
      images: [{ id: 'bad' }],
    },
  });
  expect(breed).toMatchObject({
    id: 'b2',
    groupId: null,
    maleHeightCm: null,
    coat: { type: null, length: null, colors: [] },
    temperament: [],
    origin: { era: null, region: null, country: 'Nowhere' },
    images: [],
  });
  expect(breed?.traits.energy).toBeNull();
});

test('swaps reversed ranges and rejects unknown coat lengths', () => {
  const breed = mapBreed({
    id: 'b3',
    attributes: {
      name: 'X',
      life: { min: 15, max: 10 },
      coat: { length: 'fluffy' },
    },
  });
  expect(breed?.lifeSpanYears).toEqual({ min: 10, max: 15 });
  expect(breed?.coat.length).toBeNull();
});

test('drops records without id or name and counts them', () => {
  const page = mapBreedPage({
    data: [fullResource, { id: 'no-name', attributes: {} }, 'garbage'],
    meta: { pagination: { records: 283 } },
  });
  expect(page?.breeds.map(b => b.id)).toEqual(['b1']);
  expect(page?.droppedCount).toBe(2);
  expect(page?.totalRecords).toBe(283);
});

test('returns null for payloads without a data array', () => {
  expect(mapBreedPage({ errors: [] })).toBeNull();
  expect(mapGroupList(null)).toBeNull();
});

test('maps groups with their breed ids', () => {
  expect(
    mapGroupList({
      data: [
        {
          id: 'g1',
          attributes: { name: 'Toy Group' },
          relationships: { breeds: { data: [{ id: 'b1' }, { id: 'b2' }] } },
        },
      ],
    }),
  ).toEqual([{ id: 'g1', name: 'Toy Group', breedIds: ['b1', 'b2'] }]);
});
