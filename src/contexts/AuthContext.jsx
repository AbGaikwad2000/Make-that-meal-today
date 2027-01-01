import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { useDispatch } from 'react-redux';
import { auth } from '../firebase/settings';
import { getCartStorageKey, loadCart, setCartOwner } from '../redux/slices/cartSlice';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => onAuthStateChanged(
    auth,
    (currentUser) => {
      const ownerId = currentUser?.uid || null;
      const cart = loadCart(ownerId);
      if (currentUser) {
        const guestCart = loadCart(null);
        dispatch(setCartOwner({ ...cart, guestItems: guestCart.items }));
        try {
          window.localStorage.removeItem(getCartStorageKey(null));
        } catch (error) {
          console.error('Unable to clear the guest cart after sign-in.', error);
        }
      } else {
        dispatch(setCartOwner(cart));
      }
      setUser(currentUser);
      setLoading(false);
    },
    (error) => {
      console.error('Unable to read the Firebase sign-in state.', error);
      dispatch(setCartOwner({ ownerId: null, items: [] }));
      setLoading(false);
    }
  ), [dispatch]);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
