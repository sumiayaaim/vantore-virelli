import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const readCart = () => {
  try {
    return JSON.parse(localStorage.getItem('vv_cart')) || [];
  } catch {
    return [];
  }
};

const localLine = (product, quantity, id = null) => ({
  id: id || `local-${product.id}`,
  quantity,
  available: product.in_stock && product.stock_quantity >= quantity,
  unit_price: product.effective_price,
  line_total: (Number(product.effective_price) * quantity).toFixed(2),
  product,
});

export function CartProvider({ children }) {
  const { user, token, isCustomer } = useAuth();
  const [items, setItems] = useState(readCart);
  const [loading, setLoading] = useState(false);

  const usesServerCart = Boolean(isCustomer && token);

  const persist = useCallback((nextItems) => {
    setItems(nextItems);
    localStorage.setItem('vv_cart', JSON.stringify(nextItems));
  }, []);

  const refreshCart = useCallback(async () => {
    if (!usesServerCart) return;
    setLoading(true);
    try {
      const response = await apiRequest('/cart', { token });
      setItems(response.data.items);
    } finally {
      setLoading(false);
    }
  }, [token, usesServerCart]);

  useEffect(() => { refreshCart().catch(() => null); }, [refreshCart, user?.id]);

  const addItem = useCallback(async (product, quantity = 1) => {
    if (usesServerCart) {
      const response = await apiRequest('/cart/items', {
        method: 'POST', body: JSON.stringify({ product_id: product.id, quantity }), token,
      });
      setItems(response.data.items);
      return;
    }
    const existing = items.find((item) => item.product.id === product.id);
    const nextQuantity = Math.min((existing?.quantity || 0) + quantity, product.stock_quantity, 99);
    const next = existing
      ? items.map((item) => item.product.id === product.id ? localLine(product, nextQuantity, item.id) : item)
      : [...items, localLine(product, nextQuantity)];
    persist(next);
  }, [items, persist, token, usesServerCart]);

  const updateItem = useCallback(async (item, quantity) => {
    if (quantity < 1) return;
    if (usesServerCart) {
      const response = await apiRequest(`/cart/items/${item.id}`, { method: 'PATCH', body: JSON.stringify({ quantity }), token });
      setItems(response.data.items);
      return;
    }
    persist(items.map((line) => line.id === item.id ? localLine(line.product, Math.min(quantity, line.product.stock_quantity, 99), line.id) : line));
  }, [items, persist, token, usesServerCart]);

  const removeItem = useCallback(async (item) => {
    if (usesServerCart) {
      const response = await apiRequest(`/cart/items/${item.id}`, { method: 'DELETE', token });
      setItems(response.data.items);
      return;
    }
    persist(items.filter((line) => line.id !== item.id));
  }, [items, persist, token, usesServerCart]);

  const clearCart = useCallback(() => persist([]), [persist]);
  const itemCount = items.reduce((sum, item) => sum + (item.available ? item.quantity : 0), 0);
  const subtotal = items.reduce((sum, item) => sum + (item.available ? Number(item.line_total) : 0), 0);

  const value = useMemo(() => ({
    items, itemCount, subtotal, loading, usesServerCart, refreshCart, addItem, updateItem, removeItem, clearCart,
  }), [items, itemCount, subtotal, loading, usesServerCart, refreshCart, addItem, updateItem, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider.');
  return context;
}
