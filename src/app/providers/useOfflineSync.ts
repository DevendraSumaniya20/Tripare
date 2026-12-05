import { useEffect, useState } from 'react';
import { loadBreeds, loadGroups } from '../../data/local/catalogStorage';
import { breedsAdapter, dogApi, groupsAdapter } from '../../data/remote/dogApi';
import { useAppDispatch, useAppSelector } from '../../presentation/store';

// Seeds the cache from disk before any screen mounts, then syncs on start and on every reconnect.
// Saving happens inside the queries (dogApi), so every successful sync is persisted.
export function useOfflineSync(): boolean {
  const dispatch = useAppDispatch();
  const isOnline = useAppSelector(state => state.network.isOnline);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([loadBreeds(), loadGroups()])
      .then(async ([storedBreeds, storedGroups]) => {
        if (!active) {
          return;
        }
        if (storedBreeds) {
          await dispatch(
            dogApi.util.upsertQueryData('getBreeds', undefined, {
              breeds: breedsAdapter.setAll(
                breedsAdapter.getInitialState(),
                storedBreeds.breeds,
              ),
              failedPages: [],
              fetchedAt: storedBreeds.savedAt,
            }),
          );
        }
        if (storedGroups) {
          await dispatch(
            dogApi.util.upsertQueryData(
              'getGroups',
              undefined,
              groupsAdapter.setAll(
                groupsAdapter.getInitialState(),
                storedGroups.groups,
              ),
            ),
          );
        }
      })
      // Unreadable storage just means a cold start from the network.
      .catch(() => undefined)
      .finally(() => active && setHydrated(true));
    return () => {
      active = false;
    };
  }, [dispatch]);

  // Background sync: on start and whenever we go from offline to online.
  useEffect(() => {
    if (!hydrated || !isOnline) {
      return;
    }
    // Skipped automatically by RTK Query if a screen already started the same request.
    const breeds = dispatch(
      dogApi.endpoints.getBreeds.initiate(undefined, { forceRefetch: true }),
    );
    const groups = dispatch(
      dogApi.endpoints.getGroups.initiate(undefined, { forceRefetch: true }),
    );
    return () => {
      breeds.unsubscribe();
      groups.unsubscribe();
    };
  }, [hydrated, isOnline, dispatch]);

  return hydrated;
}
