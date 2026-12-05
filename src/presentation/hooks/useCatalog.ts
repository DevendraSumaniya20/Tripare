import { useMemo } from 'react';
import {
  breedSelectors,
  groupSelectors,
  useGetBreedsQuery,
  useGetGroupsQuery,
} from '../../data/remote/dogApi';

/** Breeds and groups from the cache as sorted arrays, plus the raw queries for status and refetch. */
export function useCatalog() {
  const breedsQuery = useGetBreedsQuery();
  const groupsQuery = useGetGroupsQuery();
  const breeds = useMemo(
    () =>
      breedsQuery.data ? breedSelectors.selectAll(breedsQuery.data.breeds) : [],
    [breedsQuery.data],
  );
  const groups = useMemo(
    () => (groupsQuery.data ? groupSelectors.selectAll(groupsQuery.data) : []),
    [groupsQuery.data],
  );
  return { breeds, groups, breedsQuery, groupsQuery };
}
