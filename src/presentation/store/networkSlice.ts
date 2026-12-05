import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type NetworkState = {
  isOnline: boolean;
  /** Metered connection (cellular, hotspot): skip optional downloads like image prefetch. */
  isExpensive: boolean;
};

const initialState: NetworkState = { isOnline: true, isExpensive: false };

const networkSlice = createSlice({
  name: 'network',
  initialState,
  reducers: {
    setOnline(state, action: PayloadAction<boolean>) {
      state.isOnline = action.payload;
    },
    setExpensive(state, action: PayloadAction<boolean>) {
      state.isExpensive = action.payload;
    },
  },
});

export const { setOnline, setExpensive } = networkSlice.actions;
export default networkSlice.reducer;
