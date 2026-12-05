import { useEffect } from 'react';
import { Image } from 'react-native';
import { breedSelectors, dogApi } from '../../data/remote/dogApi';
import { prefetchAll } from '../../core/utils/prefetch';
import { useAppSelector } from '../../presentation/store';

const CONCURRENCY = 4;

// Prefetches each breed's first photo (medium) after a sync so the list has photos offline.
// Skipped on metered connections. Policy and cache limits: docs/DECISIONS.md › Image caching.
export function useImagePrefetch() {
  const fetchedAt = useAppSelector(
    state => dogApi.endpoints.getBreeds.select()(state).data?.fetchedAt,
  );
  const catalog = useAppSelector(
    state => dogApi.endpoints.getBreeds.select()(state).data,
  );
  const isOnline = useAppSelector(state => state.network.isOnline);
  const isExpensive = useAppSelector(state => state.network.isExpensive);

  useEffect(() => {
    if (!catalog || !isOnline || isExpensive) {
      return;
    }
    let cancelled = false;
    const urls = breedSelectors
      .selectAll(catalog.breeds)
      .flatMap(b => (b.images[0] ? [b.images[0].medium] : []));
    prefetchAll(
      urls,
      url => Image.prefetch(url),
      CONCURRENCY,
      () => cancelled,
    );
    return () => {
      cancelled = true;
    };
    // Re-run per sync (fetchedAt), not per catalog identity change from detail upserts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchedAt, isOnline, isExpensive]);
}
