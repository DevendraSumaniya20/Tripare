import { useEffect, useState } from 'react';
import { loadBreeds, loadGroups } from '../../data/local/catalogStorage';
import { breedsAdapter, dogApi, groupsAdapter } from '../../data/remote/dogApi';
import { useAppDispatch, useAppSelector } from '../../presentation/store';

/**
 * Offline-first sync:
 * 1. Seeds the RTK Query cache from AsyncStorage before any screen mounts (instant, works offline).
 * 2. Refetches from the network once hydrated and every time the connection comes back.
 * Saving happens inside the queries (see dogApi), so every successful sync is persisted.
 * Returns false until the cache is seeded.
 */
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
              breeds: breedsAdapter.setAll(breedsAdapter.getInitialState(), storedBreeds.breeds),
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
              groupsAdapter.setAll(groupsAdapter.getInitialState(), storedGroups.groups),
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
    const breeds = dispatch(dogApi.endpoints.getBreeds.initiate(undefined, { forceRefetch: true }));
    const groups = dispatch(dogApi.endpoints.getGroups.initiate(undefined, { forceRefetch: true }));
    return () => {
      breeds.unsubscribe();
      groups.unsubscribe();
    };
  }, [hydrated, isOnline, dispatch]);

  return hydrated;
}
