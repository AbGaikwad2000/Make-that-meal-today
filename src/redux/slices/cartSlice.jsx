import { createSlice } from '@reduxjs/toolkit';

export const CART_STORAGE_KEY = 'ecom-cart-v1';

export function getCartStorageKey(userId) {
  return `${CART_STORAGE_KEY}:${userId || 'guest'}`;
}

function normalizeCartItem(item) {
  if (!item) return null;

  const product = item.product && typeof item.product === 'object'
    ? item.product
    : item;

  const id = product.id;
  if (typeof id !== 'string' || !id) return null;

  const basePrice = Number(product.basePrice ?? product.finalPrice ?? product.price ?? 0);
  const unitServing = Math.max(1, Math.floor(Number(product.unitServing ?? product.serving ?? item.unitServing ?? item.serving ?? 2) || 2));
  const quantity = Math.max(1, Math.floor(Number(item.quantity ?? item.qty ?? 1) || 1));
  const serving = unitServing * quantity;
  const perServingPrice = Number(product.perServingPrice) > 0
    ? Number(product.perServingPrice)
    : basePrice / 2;

  return {
    id,
    productName: product.productName || 'Dish',
    image: product.image || '',
    price: Number(product.price || basePrice),
    discountPrice: product.discountPrice == null ? null : Number(product.discountPrice),
    basePrice,
    perServingPrice,
    baseServing: Number(product.baseServing || 2),
    category: product.category || '',
    type: product.type || 'Veg',
    makeTime: product.makeTime || '',
    available: product.available !== false,
    unitServing,
    serving,
    quantity,
  };
}

export function loadCart(userId = null) {
  if (typeof window === 'undefined') return { ownerId: userId, items: [] };

  try {
    window.localStorage.removeItem(CART_STORAGE_KEY);
    const savedCart = JSON.parse(window.localStorage.getItem(getCartStorageKey(userId)) || 'null');
    if (!Array.isArray(savedCart)) return { ownerId: userId, items: [] };

    return {
      ownerId: userId,
      items: savedCart.map(normalizeCartItem).filter(Boolean),
    };
  } catch (error) {
    console.error('Unable to load the saved cart from local storage.', error);
    return { ownerId: userId, items: [] };
  }
}

const cartSlice = createSlice({
  name: 'cart',
  initialState: loadCart,
  reducers: {
    setCartOwner(state, action) {
      const { ownerId, items, guestItems = [] } = action.payload;
      state.ownerId = ownerId;
      state.items = items;

      for (const guestItem of guestItems) {
        const existingItem = state.items.find((item) =>
          item.id === guestItem.id && item.unitServing === guestItem.unitServing
        );

        if (existingItem) {
          existingItem.quantity += guestItem.quantity;
          existingItem.serving = existingItem.unitServing * existingItem.quantity;
        } else {
          state.items.push(guestItem);
        }
      }
    },
    addToCart(state, action) {
      const product = normalizeCartItem(action.payload);
      if (!product) return;

      const existingItem = state.items.find((item) =>
        item.id === product.id && item.unitServing === product.unitServing
      );

      if (existingItem) {
        existingItem.quantity += 1;
        existingItem.serving = existingItem.unitServing * existingItem.quantity;
      } else {
        state.items.push(product);
      }
    },
    updateCartQuantity(state, action) {
      const { productId, unitServing = 2, quantity } = action.payload;
      const item = state.items.find((cartItem) =>
        cartItem.id === productId && Number(cartItem.unitServing) === Number(unitServing)
      );

      if (item) {
        const parsedQuantity = Math.floor(Number(quantity));
        item.quantity = Number.isFinite(parsedQuantity)
          ? Math.max(1, parsedQuantity)
          : 1;
        item.serving = item.unitServing * item.quantity;
      }
    },
    removeFromCart(state, action) {
      const payload = typeof action.payload === 'object'
        ? action.payload
        : { productId: action.payload };
      const productId = payload.productId || payload.id;
      const hasServing = payload.serving != null;

      state.items = state.items.filter((item) =>
        item.id !== productId ||
        (hasServing && Number(item.unitServing) !== Number(payload.serving))
      );
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const {
  addToCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  setCartOwner,
} = cartSlice.actions;
export default cartSlice.reducer;