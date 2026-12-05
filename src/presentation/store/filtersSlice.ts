import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  EMPTY_FILTERS,
  type BreedFilters,
  type CoatFilter,
  type FilterTrait,
  type HypoallergenicFilter,
} from '../../domain/usecases/breedFilters';
import type { SizeBand } from '../../domain/usecases/breedSize';

const toggle = <T>(list: T[], value: T): T[] =>
  list.includes(value) ? list.filter(v => v !== value) : [...list, value];

const filtersSlice = createSlice({
  name: 'filters',
  initialState: EMPTY_FILTERS,
  reducers: {
    setQuery(state, action: PayloadAction<string>) {
      state.query = action.payload;
    },
    toggleGroup(state, action: PayloadAction<string>) {
      state.groupIds = toggle(state.groupIds, action.payload);
    },
    clearGroups(state) {
      state.groupIds = [];
    },
    toggleSizeBand(state, action: PayloadAction<SizeBand>) {
      state.sizeBands = toggle(state.sizeBands, action.payload);
    },
    toggleCoat(state, action: PayloadAction<CoatFilter>) {
      state.coats = toggle(state.coats, action.payload);
    },
    setHypoallergenic(state, action: PayloadAction<HypoallergenicFilter>) {
      state.hypoallergenic = action.payload;
    },
    setTraitMin(
      state,
      action: PayloadAction<{ trait: FilterTrait; min: number }>,
    ) {
      state.traitMin[action.payload.trait] = action.payload.min;
    },
    /** Resets the filter sheet's categories; keeps search and groups. */
    resetSheetFilters(state) {
      return { ...EMPTY_FILTERS, query: state.query, groupIds: state.groupIds };
    },
    resetAll(): BreedFilters {
      return EMPTY_FILTERS;
    },
  },
});

export const {
  setQuery,
  toggleGroup,
  clearGroups,
  toggleSizeBand,
  toggleCoat,
  setHypoallergenic,
  setTraitMin,
  resetSheetFilters,
  resetAll,
} = filtersSlice.actions;
export default filtersSlice.reducer;
