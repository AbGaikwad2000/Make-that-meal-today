import { createSlice } from '@reduxjs/toolkit';

const brandFilterSlice = createSlice({
  name: 'brandFilter',
  initialState: { selectedBrandIds: [] },
  reducers: {
    toggleBrand(state, action) {
      const brandId = action.payload;
      const selectedIndex = state.selectedBrandIds.indexOf(brandId);

      if (selectedIndex === -1) {
        state.selectedBrandIds.push(brandId);
      } else {
        state.selectedBrandIds.splice(selectedIndex, 1);
      }
    },
    clearBrands(state) {
      state.selectedBrandIds = [];
    },
  },
});

export const { toggleBrand, clearBrands } = brandFilterSlice.actions;
export default brandFilterSlice.reducer;