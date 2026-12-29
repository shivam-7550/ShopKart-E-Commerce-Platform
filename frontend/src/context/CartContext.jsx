import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

const EMPTY_CART = {
  items: [],
  totalItems: 0,
  mrpTotal: 0,
  discountTotal: 0,
  subtotal: 0,
  deliveryCharge: 0,
  totalAmount: 0,
  totalSavings: 0,
};

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.get('/cart');
      setCart(data);
    } catch {
      // ignore silently
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    if (!isAuthenticated) {
      showToast('Please login to add items to your cart.', 'info');
      return false;
    }
    try {
      const { data } = await api.post('/cart/items', { productId, quantity });
      setCart(data);
      showToast('Added to cart!', 'success');
      return true;
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
      return false;
    }
  };

  const updateQuantity = async (cartItemId, quantity) => {
    try {
      const { data } = await api.put(`/cart/items/${cartItemId}`, { quantity });
      setCart(data);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const removeItem = async (cartItemId) => {
    try {
      const { data } = await api.delete(`/cart/items/${cartItemId}`);
      setCart(data);
      showToast('Removed from cart', 'info');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const resetCartState = () => setCart(EMPTY_CART);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        resetCartState,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
