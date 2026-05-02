import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { cartAPI } from '../api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated, isCustomer } = useAuth();
  const [cart, setCart]       = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated || !isCustomer) return;
    setLoading(true);
    try {
      const { data } = await cartAPI.getCart();
      setCart(data);
    } catch (err) {
      console.error('Cart fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, isCustomer]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = useCallback(async (menuItemId, restaurantId, quantity = 1) => {
    const { data } = await cartAPI.addItem({ menuItemId, restaurantId, quantity });
    setCart(data);
    return data;
  }, []);

  const updateQuantity = useCallback(async (menuItemId, restaurantId, quantity) => {
    const { data } = await cartAPI.addItem({ menuItemId, restaurantId, quantity });
    setCart(data);
    return data;
  }, []);

  const removeFromCart = useCallback(async (menuItemId, restaurantId) => {
    const { data } = await cartAPI.addItem({ menuItemId, restaurantId, quantity: 0 });
    setCart(data);
    return data;
  }, []);

  const clearCart = useCallback(async () => {
    await cartAPI.clearCart();
    setCart(null);
  }, []);

  const itemCount   = cart?.itemCount ?? 0;
  const cartTotal   = cart?.total ?? 0;
  const restaurantId = cart?.restaurantId ?? null;

  const getItemQuantity = (menuItemId) => {
    if (!cart?.items) return 0;
    const item = cart.items.find(i => i.menuItemId === menuItemId);
    return item ? item.quantity : 0;
  };

  return (
    <CartContext.Provider value={{
      cart, loading, itemCount, cartTotal, restaurantId,
      fetchCart, addToCart, updateQuantity, removeFromCart, clearCart, getItemQuantity
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
