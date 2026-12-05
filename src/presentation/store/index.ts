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
      getDefaultMiddleware().concat(dogApi.middleware),
  });

export const store = makeStore();

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
