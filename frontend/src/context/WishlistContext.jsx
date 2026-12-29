import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [wishlistIds, setWishlistIds] = useState(new Set());

  const fetchIds = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlistIds(new Set());
      return;
    }
    try {
      const { data } = await api.get('/wishlist/ids');
      setWishlistIds(new Set(data));
    } catch {
      // ignore
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchIds();
  }, [fetchIds]);

  const isWishlisted = (productId) => wishlistIds.has(productId);

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) {
      showToast('Please login to save favorites to your wishlist.', 'info');
      return false;
    }
    try {
      const { data } = await api.post(`/wishlist/${productId}/toggle`);
      setWishlistIds((prev) => {
        const next = new Set(prev);
        if (data.wishlisted) next.add(productId);
        else next.delete(productId);
        return next;
      });
      showToast(data.wishlisted ? 'Added to your Wishlist' : 'Removed from Wishlist', data.wishlisted ? 'success' : 'info');
      return data.wishlisted;
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
      return false;
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlistIds, isWishlisted, toggleWishlist, fetchIds }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}
