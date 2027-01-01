import { createSlice } from '@reduxjs/toolkit';

const searchFilterSlice = createSlice({
  name: 'searchFilter',
  initialState: { searchTerm: '' },
  reducers: {
    setSearchTerm(state, action) {
      state.searchTerm = action.payload.trim();
    },
  },
});

export const { setSearchTerm } = searchFilterSlice.actions;
export default searchFilterSlice.reducer;
