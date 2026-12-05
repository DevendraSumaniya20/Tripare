import { mapBreed } from '../data/mappers/breedMapper';
import type { Breed } from '../domain/entities/Breed';
import type { Group } from '../domain/entities/Group';
import {
  buildBreedListItems,
  matchesQuery,
} from '../domain/usecases/breedList';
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
    const items = buildBreedListItems(breeds, groups, { query: '', groupIds: [] });
    expect(items.map(i => (i.type === 'header' ? `# ${i.title} ${i.count}` : i.breed.name))).toEqual([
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
      query: 'chi',
      groupIds: ['g-toy'],
    });
    expect(items.filter(i => i.type === 'breed').map(i => i.key)).toEqual(['3']);
  });

  test('returns no items when nothing matches', () => {
    expect(buildBreedListItems(breeds, groups, { query: 'zzz', groupIds: [] })).toEqual([]);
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
