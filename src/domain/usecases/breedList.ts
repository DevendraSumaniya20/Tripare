import type { Breed } from '../entities/Breed';
import type { Group } from '../entities/Group';

export type BreedListFilters = {
  query: string;
  /** Empty means all groups. */
  groupIds: readonly string[];
};

export type BreedListItem =
  | { type: 'header'; key: string; title: string; count: number }
  | { type: 'breed'; key: string; breed: Breed };

export const UNGROUPED_TITLE = 'Other';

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

/**
 * Filters breeds and flattens them into header + breed items, one section per
 * group (sorted by group name), breeds keeping their incoming order.
 */
export function buildBreedListItems(
  breeds: readonly Breed[],
  groups: readonly Group[],
  filters: BreedListFilters,
): BreedListItem[] {
  const groupNames = new Map(groups.map(g => [g.id, g.name]));
  const selected = new Set(filters.groupIds);
  const sections = new Map<string, Breed[]>();

  for (const breed of breeds) {
    const groupId = breed.groupId ?? '';
    if (selected.size > 0 && !selected.has(groupId)) {
      continue;
    }
    if (!matchesQuery(breed, filters.query)) {
      continue;
    }
    const bucket = sections.get(groupId);
    if (bucket) {
      bucket.push(breed);
    } else {
      sections.set(groupId, [breed]);
    }
  }

  const titleOf = (groupId: string) => groupNames.get(groupId) ?? UNGROUPED_TITLE;
  const orderedIds = [...sections.keys()].sort((a, b) =>
    titleOf(a).localeCompare(titleOf(b)),
  );

  return orderedIds.flatMap(groupId => {
    const members = sections.get(groupId) ?? [];
    return [
      {
        type: 'header' as const,
        key: `header-${groupId}`,
        title: titleOf(groupId),
        count: members.length,
      },
      ...members.map(breed => ({ type: 'breed' as const, key: breed.id, breed })),
    ];
  });
}
