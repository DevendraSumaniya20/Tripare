import { createEntityAdapter, type EntityState } from '@reduxjs/toolkit';
import { createApi } from '@reduxjs/toolkit/query/react';
import type { Breed } from '../../domain/entities/Breed';
import type { Group } from '../../domain/entities/Group';
import { BREEDS_PAGE_SIZE } from '../../core/config/api';
import { mapBreedPage, mapBreedResponse } from '../mappers/breedMapper';
import { mapGroupList } from '../mappers/groupMapper';
import { loadBreeds, saveBreeds, saveGroups } from '../local/catalogStorage';
import { dogApiBaseQuery, invalidPayloadError } from './baseQuery';

export const breedsAdapter = createEntityAdapter<Breed>({
  sortComparer: (a, b) => a.name.localeCompare(b.name),
});

export const groupsAdapter = createEntityAdapter<Group>({
  sortComparer: (a, b) => a.name.localeCompare(b.name),
});

export const breedSelectors = breedsAdapter.getSelectors();
export const groupSelectors = groupsAdapter.getSelectors();

export type BreedCatalog = {
  breeds: EntityState<Breed, string>;
  /** Page numbers that failed after retries. Non-empty means the catalog is partial. */
  failedPages: number[];
  fetchedAt: number;
};

const breedsPageUrl = (page: number) =>
  `breeds?page[number]=${page}&page[size]=${BREEDS_PAGE_SIZE}`;

export const dogApi = createApi({
  reducerPath: 'dogApi',
  baseQuery: dogApiBaseQuery,
  tagTypes: ['Breed', 'Group'],
  endpoints: builder => ({
    /**
     * Fetches page 1 to learn the total, then the remaining pages in parallel,
     * and merges them into one normalized, name-sorted catalog.
     * Page 1 failing is an error; later pages failing yield a partial catalog.
     */
    getBreeds: builder.query<BreedCatalog, void>({
      async queryFn(_arg, _api, _extraOptions, baseQuery) {
        const first = await baseQuery(breedsPageUrl(1));
        if (first.error) {
          return { error: first.error };
        }
        const firstPage = mapBreedPage(first.data);
        if (firstPage === null) {
          return { error: invalidPayloadError('breeds page 1') };
        }

        const totalPages = Math.max(
          1,
          Math.ceil((firstPage.totalRecords ?? 0) / BREEDS_PAGE_SIZE),
        );
        const restPageNumbers = Array.from(
          { length: totalPages - 1 },
          (_, i) => i + 2,
        );
        const rest = await Promise.all(
          restPageNumbers.map(async page => {
            const result = await baseQuery(breedsPageUrl(page));
            return {
              page,
              parsed: result.error ? null : mapBreedPage(result.data),
            };
          }),
        );

        const failedPages = rest
          .filter(r => r.parsed === null)
          .map(r => r.page);
        const fresh = [
          ...firstPage.breeds,
          ...rest.flatMap(r => r.parsed?.breeds ?? []),
        ];
        // Partial sync: keep previously saved breeds the failed pages would have refreshed.
        const saved =
          failedPages.length > 0 ? await loadBreeds().catch(() => null) : null;
        // setAll/upsertMany dedupe by id, so a breed that shifts between pages is kept once.
        const breeds = breedsAdapter.upsertMany(
          breedsAdapter.setAll(
            breedsAdapter.getInitialState(),
            saved?.breeds ?? [],
          ),
          fresh,
        );
        const fetchedAt = Date.now();
        // Persisting is best effort: a failed write must not fail the sync.
        saveBreeds(breedSelectors.selectAll(breeds), fetchedAt).catch(
          () => undefined,
        );
        return { data: { breeds, failedPages, fetchedAt } };
      },
      providesTags: ['Breed'],
    }),

    /** Single breed, used to refresh a detail screen. Also patches the catalog cache. */
    getBreedById: builder.query<Breed, string>({
      async queryFn(id, _api, _extraOptions, baseQuery) {
        const result = await baseQuery(`breeds/${encodeURIComponent(id)}`);
        if (result.error) {
          return { error: result.error };
        }
        const breed = mapBreedResponse(result.data);
        return breed === null
          ? { error: invalidPayloadError(`breed ${id}`) }
          : { data: breed };
      },
      providesTags: (_result, _error, id) => [{ type: 'Breed', id }],
      async onQueryStarted(_id, { dispatch, queryFulfilled }) {
        try {
          const { data: breed } = await queryFulfilled;
          dispatch(
            dogApi.util.updateQueryData('getBreeds', undefined, draft => {
              breedsAdapter.upsertOne(draft.breeds, breed);
            }),
          );
        } catch {
          // The query's own error state already reports the failure.
        }
      },
    }),

    getGroups: builder.query<EntityState<Group, string>, void>({
      async queryFn(_arg, _api, _extraOptions, baseQuery) {
        const result = await baseQuery('groups');
        if (result.error) {
          return { error: result.error };
        }
        const groups = mapGroupList(result.data);
        if (groups === null) {
          return { error: invalidPayloadError('groups') };
        }
        saveGroups(groups).catch(() => undefined);
        return {
          data: groupsAdapter.setAll(groupsAdapter.getInitialState(), groups),
        };
      },
      providesTags: ['Group'],
    }),
  }),
});

export const { useGetBreedsQuery, useGetBreedByIdQuery, useGetGroupsQuery } =
  dogApi;
