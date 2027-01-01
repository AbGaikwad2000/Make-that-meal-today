import { createSlice } from '@reduxjs/toolkit';

const categoryFilterSlice = createSlice({
  name: 'categoryFilter',
  initialState: { selectedCategoryIds: [], selectedCategoryNames: {} },
  reducers: {
    toggleCategory(state, action) {
      const categoryId = typeof action.payload === 'string' ? action.payload : action.payload.id;
      const categoryName = typeof action.payload === 'string' ? '' : action.payload.name;
      const selectedIndex = state.selectedCategoryIds.indexOf(categoryId);

      if (selectedIndex === -1) {
        state.selectedCategoryIds.push(categoryId);
        if (categoryName) state.selectedCategoryNames[categoryId] = categoryName;
      } else {
        state.selectedCategoryIds.splice(selectedIndex, 1);
        delete state.selectedCategoryNames[categoryId];
      }
    },
    clearCategories(state) {
      state.selectedCategoryIds = [];
      state.selectedCategoryNames = {};
    },
  },
});

export const { toggleCategory, clearCategories } = categoryFilterSlice.actions;
export default categoryFilterSlice.reducer;