import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest, assetUrl } from '../api/client';
import { useAuth } from './AuthContext';

const StoreContext = createContext(null);

const normalizeProduct = (item) => ({ ...item, image: assetUrl(item.image) });

export function StoreProvider({ children }) {
  const { token, isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminLoading, setAdminLoading] = useState(false);
  const [catalogError, setCatalogError] = useState('');
  const [adminError, setAdminError] = useState('');

  const refreshCatalog = useCallback(async () => {
    setLoading(true);
    setCatalogError('');
    try {
      const [productResponse, categoryResponse] = await Promise.all([
        apiRequest('/products?per_page=24', { token: null }),
        apiRequest('/categories', { token: null }),
      ]);
      setProducts(productResponse.data.map(normalizeProduct));
      setCategories(categoryResponse.data);
    } catch (error) {
      setProducts([]);
      setCategories([]);
      setCatalogError(error.message || 'The catalogue API could not be reached.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refreshCatalog(); }, [refreshCatalog]);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin || !token) return;
    setAdminLoading(true);
    setAdminError('');
    try {
      const [productResponse, categoryResponse, orderResponse, customerResponse] = await Promise.all([
        apiRequest('/admin/products?per_page=100', { token }),
        apiRequest('/admin/categories', { token }),
        apiRequest('/admin/orders?per_page=100', { token }),
        apiRequest('/admin/customers?per_page=100', { token }),
      ]);
      setProducts(productResponse.data.map(normalizeProduct));
      setCategories(categoryResponse.data);
      setOrders(orderResponse.data);
      setCustomers(customerResponse.data);
    } catch (error) {
      setAdminError(error.message || 'Administration data could not be loaded.');
    } finally {
      setAdminLoading(false);
    }
  }, [isAdmin, token]);

  const getProduct = useCallback(
    (slugOrId) => products.find((item) => String(item.id) === String(slugOrId) || item.slug === slugOrId),
    [products],
  );

  const saveProduct = useCallback(async (form, existing = null) => {
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        body.append(key, typeof value === 'boolean' ? Number(value) : value);
      }
    });
    if (existing) body.append('_method', 'PUT');
    const response = await apiRequest(existing ? `/admin/products/${existing.id}` : '/admin/products', {
      method: 'POST', body, token,
    });
    const savedProduct = normalizeProduct(response.data);
    setProducts((current) => existing
      ? current.map((item) => item.id === savedProduct.id ? savedProduct : item)
      : [savedProduct, ...current]);
    return savedProduct;
  }, [token]);

  const deleteProduct = useCallback(async (item) => {
    await apiRequest(`/admin/products/${item.id}`, { method: 'DELETE', token });
    setProducts((current) => current.filter((productItem) => productItem.id !== item.id));
  }, [token]);

  const saveCategory = useCallback(async (form, existing = null) => {
    await apiRequest(existing ? `/admin/categories/${existing.id}` : '/admin/categories', {
      method: existing ? 'PATCH' : 'POST', body: JSON.stringify(form), token,
    });
    await loadAdminData();
  }, [loadAdminData, token]);

  const deleteCategory = useCallback(async (item) => {
    await apiRequest(`/admin/categories/${item.id}`, { method: 'DELETE', token });
    await loadAdminData();
  }, [loadAdminData, token]);

  const updateOrderStatus = useCallback(async (order, status) => {
    const response = await apiRequest(`/admin/orders/${order.id}/status`, {
      method: 'PATCH', body: JSON.stringify({ status }), token,
    });
    setOrders((current) => current.map((item) => item.id === order.id ? response.data : item));
    return response.data;
  }, [token]);

  const value = useMemo(() => ({
    products, categories, orders, customers, loading, adminLoading, catalogError, adminError,
    refreshCatalog, loadAdminData, getProduct, saveProduct, deleteProduct, saveCategory,
    deleteCategory, updateOrderStatus,
  }), [
    products, categories, orders, customers, loading, adminLoading, catalogError, adminError,
    refreshCatalog, loadAdminData, getProduct, saveProduct, deleteProduct, saveCategory,
    deleteCategory, updateOrderStatus,
  ]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function flattenCategories(categories, depth = 0) {
  return categories.flatMap((category) => [
    { ...category, depth },
    ...flattenCategories(category.children || [], depth + 1),
  ]);
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used inside StoreProvider.');
  return context;
}
