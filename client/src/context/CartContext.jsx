import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      setTotal(0);
      return;
    }
    setLoading(true);
    try {
      const res = await api.get('/cart');
      setItems(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch {
      setItems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, size, color, quantity = 1) => {
    const res = await api.post('/cart', {
      product_id: productId,
      size,
      color,
      quantity
    });
    setItems(res.data.items);
    setTotal(res.data.total);
    return res.data;
  };

  const updateQuantity = async (cartItemId, quantity) => {
    const res = await api.put(`/cart/${cartItemId}`, { quantity });
    setItems(res.data.items);
    setTotal(res.data.total);
  };

  const removeItem = async (cartItemId) => {
    const res = await api.delete(`/cart/${cartItemId}`);
    setItems(res.data.items);
    setTotal(res.data.total);
  };

  const clearCart = async () => {
    await api.delete('/cart');
    setItems([]);
    setTotal(0);
  };

  const itemCount = items.reduce((sum, it) => sum + it.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        total,
        itemCount,
        loading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
