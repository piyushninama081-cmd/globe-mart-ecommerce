import React, { useState, useEffect, useMemo } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import CartPage from './components/CartPage';
import ProductDetail from './components/ProductDetail';
import AdminPanel from './components/AdminPanel';
import {
  products as initialSeedProducts,
  getPhotoForSubCategory,
} from './data/products';
import {
  fetchProductsFromDb,
  addProductToDb,
  updateProductInDb,
  updateProductStockInDb,
  deleteProductFromDb,
  createOrderInDb,
} from './api';
import './App.css';

const STORAGE_KEYS = {
  USER: 'globeMartCurrentUser',
  CART: 'globeMartCart',
  WISHLIST: 'globeMartWishlist',
  ORDERS: 'globeMartOrders',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function normalizeProduct(item, idx = 0) {
  const subCat = item.subCategory || item.sub_category || 'General';
  const validImage =
    item.image &&
      !(typeof item.image === 'string' && item.image.startsWith('data:image/svg+xml'))
      ? item.image
      : getPhotoForSubCategory(subCat, idx);

  return {
    ...item,
    title: item.title || 'Untitled Product',
    subCategory: subCat,
    sub_category: subCat,
    price: Number(item.price || 0),
    originalPrice: item.originalPrice ?? item.original_price ?? undefined,
    original_price: item.original_price ?? item.originalPrice ?? undefined,
    promoTag: item.promoTag || item.promo_tag || 'Best Seller',
    promo_tag: item.promo_tag || item.promoTag || 'Best Seller',
    stock: Number(item.stock ?? 0),
    rating: Number(item.rating ?? 4.5),
    image: validImage,
  };
}

export default function App() {
  const [user, setUser] = useState(() => readStorage(STORAGE_KEYS.USER, null));
  const [authMode, setAuthMode] = useState('login');
  const [currentPath, setCurrentPath] = useState(() => {
    const path = window.location.pathname;
    return path && path !== '/' ? path : '/dashboard';
  });

  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.CART, []));
  const [wishlist, setWishlist] = useState(() => readStorage(STORAGE_KEYS.WISHLIST, []));
  const [orders, setOrders] = useState(() => readStorage(STORAGE_KEYS.ORDERS, []));
  const [searchQuery, setSearchQuery] = useState('');

  // PostgreSQL ડેટાબેઝમાંથી બધા પ્રોડક્ટ્સ લોડ કરો
  const loadProductsFromDatabase = async () => {
    try {
      const dbList = await fetchProductsFromDb();
      if (Array.isArray(dbList) && dbList.length > 0) {
        setProducts(dbList.map((item, idx) => normalizeProduct(item, idx)));
      } else {
        setProducts(initialSeedProducts);
      }
    } catch (err) {
      console.error('Failed to load products from database:', err);
      setProducts(initialSeedProducts);
    }
  };

  useEffect(() => {
    loadProductsFromDatabase();
  }, []);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
    } catch {
      // ignore storage errors
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
    } catch {
      // ignore storage errors
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  useEffect(() => {
    const handlePopState = () => {
      const next = window.location.pathname;
      setCurrentPath(next && next !== '/' ? next : '/dashboard');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path) => {
    const target = path || '/dashboard';
    setCurrentPath(target);
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
  };

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    loadProductsFromDatabase();
    if (loggedInUser?.role === 'admin') {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setAuthMode('login');
    setSearchQuery('');
    sessionStorage.removeItem('currentUserEmail');
    sessionStorage.removeItem('currentUserRole');
    navigate('/login');
  };

  // Admin: નવો પ્રોડક્ટ PostgreSQL ડેટાબેઝમાં ઉમેરો
  const handleAddProduct = async (newProductData) => {
    const saved = await addProductToDb(newProductData);
    const normalized = normalizeProduct(saved, 0);
    setProducts((prev) => [normalized, ...prev]);
    return normalized;
  };

  // Admin: પ્રોડક્ટ PostgreSQL ડેટાબેઝમાં અપડેટ કરો
  const handleUpdateProduct = async (updatedData) => {
    const saved = await updateProductInDb(updatedData);
    const normalized = normalizeProduct(saved, 0);
    setProducts((prev) =>
      prev.map((item) => (String(item.id) === String(normalized.id) ? normalized : item))
    );
    return normalized;
  };

  // Admin: સ્ટોક ક્વોન્ટિટી PostgreSQL ડેટાબેઝમાં અપડેટ કરો
  const handleUpdateStock = async (productId, nextStock) => {
    setProducts((prev) =>
      prev.map((item) =>
        String(item.id) === String(productId) ? { ...item, stock: nextStock } : item
      )
    );
    try {
      await updateProductStockInDb(productId, nextStock);
    } catch (err) {
      console.error('Failed to update stock in DB:', err);
    }
  };

  // Admin: પ્રોડક્ટ PostgreSQL ડેટાબેઝમાંથી ડિલીટ કરો
  const handleDeleteProduct = async (productId) => {
    await deleteProductFromDb(productId);
    setProducts((prev) => prev.filter((item) => String(item.id) !== String(productId)));
  };

  const handleAddToCart = (product, qty = 1) => {
    if (!product) return;
    setCart((prev) => {
      const existing = prev.find((item) => String(item.id) === String(product.id));
      if (existing) {
        return prev.map((item) =>
          String(item.id) === String(product.id)
            ? { ...item, quantity: (item.quantity || 1) + qty }
            : item
        );
      }
      return [...prev, { ...product, quantity: qty }];
    });
  };

  const handleUpdateCartQty = (productId, newQty) => {
    if (newQty <= 0) {
      setCart((prev) => prev.filter((item) => String(item.id) !== String(productId)));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        String(item.id) === String(productId) ? { ...item, quantity: newQty } : item
      )
    );
  };

  const handleRemoveFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => String(item.id) !== String(productId)));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handlePlaceOrder = async (newOrder) => {
    try {
      await createOrderInDb({
        customer_name: user?.name || 'Customer',
        customer_email:
          user?.email || sessionStorage.getItem('currentUserEmail') || 'customer@globemart.local',
        total: Number(newOrder.totalAmount || newOrder.total || 0),
        items: newOrder.items || cart,
      });
    } catch (err) {
      console.error('Order DB save warning:', err);
    }
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    navigate('/orders');
  };

  const handleToggleWishlist = (product) => {
    if (!product) return;
    setWishlist((prev) => {
      const exists = prev.some((item) => String(item.id) === String(product.id));
      if (exists) {
        return prev.filter((item) => String(item.id) !== String(product.id));
      }
      return [...prev, product];
    });
  };

  const handleUpdateProfile = (updatedFields) => {
    setUser((prev) => (prev ? { ...prev, ...updatedFields } : prev));
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + (item.quantity || 1), 0),
    [cart]
  );

  if (!user) {
    if (authMode === 'register') {
      return <Register onSwitchToLogin={() => setAuthMode('login')} />;
    }
    return (
      <Login
        onLogin={handleLogin}
        onSwitchToRegister={() => setAuthMode('register')}
      />
    );
  }

  if (user.role === 'admin' || currentPath === '/admin') {
    return (
      <AdminPanel
        userName={user.name}
        userAvatar={user.avatar}
        products={products}
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        onDeleteProduct={handleDeleteProduct}
        onUpdateStock={handleUpdateStock}
        onLogout={handleLogout}
        onNavigate={navigate}
      />
    );
  }

  if (currentPath.startsWith('/product/')) {
    const productId = currentPath.replace('/product/', '');
    const selectedProduct =
      products.find((p) => String(p.id) === String(productId)) || products[0];

    return (
      <ProductDetail
        product={selectedProduct}
        user={user}
        onLogout={handleLogout}
        cart={cart}
        cartCount={cartCount}
        wishlist={wishlist}
        wishlistCount={wishlist.length}
        onAddToCart={handleAddToCart}
        onUpdateCartQty={handleUpdateCartQty}
        onToggleWishlist={handleToggleWishlist}
        onNavigate={navigate}
        currentPath={currentPath}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
    );
  }

  if (currentPath === '/cart') {
    return (
      <CartPage
        user={user}
        onLogout={handleLogout}
        cart={cart}
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        ordersCount={orders.length}
        onUpdateCartQty={handleUpdateCartQty}
        onRemoveFromCart={handleRemoveFromCart}
        onClearCart={handleClearCart}
        onPlaceOrder={handlePlaceOrder}
        onNavigate={navigate}
        currentPath={currentPath}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
    );
  }

  return (
    <Dashboard
      user={user}
      onLogout={handleLogout}
      products={products}
      cart={cart}
      cartCount={cartCount}
      wishlist={wishlist}
      wishlistCount={wishlist.length}
      orders={orders}
      onAddToCart={handleAddToCart}
      onUpdateCartQty={handleUpdateCartQty}
      onToggleWishlist={handleToggleWishlist}
      onUpdateProfile={handleUpdateProfile}
      onNavigate={navigate}
      currentPath={currentPath}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    />
  );
}