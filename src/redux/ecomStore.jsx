import { configureStore } from '@reduxjs/toolkit';
import brandFilterReducer from './slices/brandFilter';
import cartReducer, { getCartStorageKey } from './slices/cartSlice';
import categoryFilterReducer from './slices/categoryFilter';
import searchFilterReducer from './slices/searchFilter';

export const ecomStore = configureStore({
  reducer: {
    brandFilter: brandFilterReducer,
    cart: cartReducer,
    categoryFilter: categoryFilterReducer,
    searchFilter: searchFilterReducer,
  },
  preloadedState: {
    cart: { ownerId: 'pending', items: [] },
  },
});

if (typeof window !== 'undefined') {
  let previousCart = ecomStore.getState().cart;

  ecomStore.subscribe(() => {
    const currentCart = ecomStore.getState().cart;
    if (currentCart === previousCart) return;

    previousCart = currentCart;
    if (currentCart.ownerId === 'pending') return;

    try {
      window.localStorage.setItem(
        getCartStorageKey(currentCart.ownerId),
        JSON.stringify(currentCart.items)
      );
    } catch (error) {
      console.error('Unable to save the cart to local storage.', error);
    }
  });
}