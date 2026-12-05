import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { dogApi } from '../../data/remote/dogApi';
import filters from './filtersSlice';
import network from './networkSlice';
import settings from './settingsSlice';

export const makeStore = () =>
  configureStore({
    reducer: {
      network,
      filters,
      settings,
      [dogApi.reducerPath]: dogApi.reducer,
    },
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware({
        // Dev-only checks walk state and actions on every dispatch. The 283-breed RTK Query cache
        // (already immutable via Immer) and the sync action carrying it push them past their 32ms
        // budget, so skip the cache and allow more time for the catalog-sized actions.
        immutableCheck: { ignoredPaths: [dogApi.reducerPath], warnAfter: 128 },
        serializableCheck: {
          ignoredPaths: [dogApi.reducerPath],
          warnAfter: 128,
        },
      }).concat(dogApi.middleware),
  });

export const store = makeStore();

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
