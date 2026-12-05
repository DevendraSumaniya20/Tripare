import { mapBreed } from '../data/mappers/breedMapper';
import type { Breed } from '../domain/entities/Breed';
import type { Group } from '../domain/entities/Group';
import { buildBreedListItems } from '../domain/usecases/breedList';
import {
  EMPTY_FILTERS,
  activeFilterCount,
  matchesFilters,
  matchesQuery,
  type BreedFilters,
} from '../domain/usecases/breedFilters';
import { sizeBandOf } from '../domain/usecases/breedSize';
import { formatRelativeTime } from '../core/utils/time';

const make = (
  id: string,
  name: string,
  groupId: string | null,
  attrs: Record<string, unknown> = {},
): Breed => {
  const breed = mapBreed({
    id,
    attributes: { name, ...attrs },
    relationships: groupId ? { group: { data: { id: groupId } } } : {},
  });
  if (!breed) {
    throw new Error('fixture failed to map');
  }
  return breed;
};

const groups: Group[] = [
  { id: 'g-toy', name: 'Toy Group', breedIds: [] },
  { id: 'g-herd', name: 'Herding Group', breedIds: [] },
];

const breeds = [
  make('1', 'Affenpinscher', 'g-toy', { other_names: ['Monkey Terrier'] }),
  make('2', 'Border Collie', 'g-herd'),
  make('3', 'Chihuahua', 'g-toy'),
  make('4', 'Mystery Dog', null),
];

describe('buildBreedListItems', () => {
  test('sections by group name with header counts', () => {
    const items = buildBreedListItems(breeds, groups, EMPTY_FILTERS);
    expect(
      items.map(i =>
        i.type === 'header' ? `# ${i.title} ${i.count}` : i.breed.name,
      ),
    ).toEqual([
      '# Herding Group 1',
      'Border Collie',
      '# Other 1',
      'Mystery Dog',
      '# Toy Group 2',
      'Affenpinscher',
      'Chihuahua',
    ]);
  });

  test('filters by selected groups and search together', () => {
    const items = buildBreedListItems(breeds, groups, {
      ...EMPTY_FILTERS,
      query: 'chi',
      groupIds: ['g-toy'],
    });
    expect(items.filter(i => i.type === 'breed').map(i => i.key)).toEqual([
      '3',
    ]);
  });

  test('returns no items when nothing matches', () => {
    expect(
      buildBreedListItems(breeds, groups, { ...EMPTY_FILTERS, query: 'zzz' }),
    ).toEqual([]);
  });
});

test('matchesQuery checks other names, case-insensitively', () => {
  expect(matchesQuery(breeds[0], '  monkey ')).toBe(true);
  expect(matchesQuery(breeds[1], 'COLLIE')).toBe(true);
  expect(matchesQuery(breeds[1], 'terrier')).toBe(false);
});

test('sizeBandOf buckets by average weight and handles missing data', () => {
  const w = (min: number, max: number) => ({
    male_weight: { min, max },
    female_weight: { min, max },
  });
  expect(sizeBandOf(make('a', 'A', null, w(2, 4)))).toBe('small');
  expect(sizeBandOf(make('b', 'B', null, w(15, 20)))).toBe('medium');
  expect(sizeBandOf(make('c', 'C', null, w(30, 40)))).toBe('large');
  expect(sizeBandOf(make('d', 'D', null, w(50, 80)))).toBe('giant');
  expect(sizeBandOf(make('e', 'E', null))).toBeNull();
});

test('formatRelativeTime', () => {
  const now = 10 * 24 * 3_600_000;
  expect(formatRelativeTime(now - 10_000, now)).toBe('just now');
  expect(formatRelativeTime(now - 60_000, now)).toBe('1 minute ago');
  expect(formatRelativeTime(now - 2 * 3_600_000, now)).toBe('2 hours ago');
  expect(formatRelativeTime(now - 3 * 24 * 3_600_000, now)).toBe('3 days ago');
});

describe('matchesFilters', () => {
  const lab = make('lab', 'Labrador', 'g-sport', {
    male_weight: { min: 29, max: 36 },
    female_weight: { min: 25, max: 32 },
    hypoallergenic: false,
    coat: { type: 'double', length: 'short' },
    traits: {
      good_with_children: 5,
      good_with_dogs: 5,
      good_with_strangers: 5,
    },
  });
  const schnauzer = make('sch', 'Miniature Schnauzer', 'g-terrier', {
    male_weight: { min: 5, max: 8 },
    female_weight: { min: 5, max: 8 },
    hypoallergenic: true,
    coat: { type: 'wire', length: 'medium' },
    traits: {
      good_with_children: 3,
      good_with_dogs: 3,
      good_with_strangers: 3,
    },
  });
  const sparse = make('x', 'Sparse', null);
  const with_ = (patch: Partial<BreedFilters>) => ({
    ...EMPTY_FILTERS,
    ...patch,
  });
  const pick = (f: BreedFilters) =>
    [lab, schnauzer, sparse].filter(b => matchesFilters(b, f)).map(b => b.id);

  test('no filters keeps everything', () => {
    expect(pick(EMPTY_FILTERS)).toEqual(['lab', 'sch', 'x']);
  });

  test('size is OR within the category and excludes unknown sizes', () => {
    expect(pick(with_({ sizeBands: ['small'] }))).toEqual(['sch']);
    expect(pick(with_({ sizeBands: ['small', 'large'] }))).toEqual([
      'lab',
      'sch',
    ]);
  });

  test('wire matches coat type, other coats match length', () => {
    expect(pick(with_({ coats: ['wire'] }))).toEqual(['sch']);
    expect(pick(with_({ coats: ['short'] }))).toEqual(['lab']);
  });

  test('hypoallergenic yes/no excludes unknown', () => {
    expect(pick(with_({ hypoallergenic: 'yes' }))).toEqual(['sch']);
    expect(pick(with_({ hypoallergenic: 'no' }))).toEqual(['lab']);
  });

  test('trait minimums combine with AND across categories', () => {
    const f = with_({
      traitMin: { ...EMPTY_FILTERS.traitMin, goodWithChildren: 4 },
    });
    expect(pick(f)).toEqual(['lab']);
    expect(pick({ ...f, hypoallergenic: 'yes' })).toEqual([]);
    expect(
      activeFilterCount({ ...f, hypoallergenic: 'yes', groupIds: ['g'] }),
    ).toBe(2);
  });
});
