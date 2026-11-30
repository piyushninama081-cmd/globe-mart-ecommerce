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
import './App.css';

const STORAGE_KEYS = {
  USER: 'globeMartCurrentUser',
  PRODUCTS: 'globeMartProducts',
  PRODUCTS_SEED_VERSION: 'globeMartProductsSeedV400RealPhotos',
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

function ensureRealProductPhotos(list) {
  if (!Array.isArray(list)) return initialSeedProducts;
  return list.map((item, idx) => {
    if (
      !item.image ||
      (typeof item.image === 'string' && item.image.startsWith('data:image/svg+xml'))
    ) {
      return {
        ...item,
        image: getPhotoForSubCategory(item.subCategory, idx),
      };
    }
    return item;
  });
}

export default function App() {
  const [user, setUser] = useState(() => readStorage(STORAGE_KEYS.USER, null));
  const [authMode, setAuthMode] = useState('login');
  const [currentPath, setCurrentPath] = useState(() => {
    const path = window.location.pathname;
    return path && path !== '/' ? path : '/dashboard';
  });

  const [products, setProducts] = useState(() => {
    const seedApplied = localStorage.getItem(STORAGE_KEYS.PRODUCTS_SEED_VERSION);
    if (!seedApplied) {
      try {
        localStorage.setItem(STORAGE_KEYS.PRODUCTS_SEED_VERSION, 'true');
        localStorage.setItem(
          STORAGE_KEYS.PRODUCTS,
          JSON.stringify(initialSeedProducts)
        );
      } catch {
        // ignore storage quota errors
      }
      return initialSeedProducts;
    }
    const saved = readStorage(STORAGE_KEYS.PRODUCTS, null);
    return Array.isArray(saved) && saved.length > 0
      ? ensureRealProductPhotos(saved)
      : initialSeedProducts;
  });

  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.CART, []));
  const [wishlist, setWishlist] = useState(() => readStorage(STORAGE_KEYS.WISHLIST, []));
  const [orders, setOrders] = useState(() => readStorage(STORAGE_KEYS.ORDERS, []));
  const [searchQuery, setSearchQuery] = useState('');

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
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    } catch {
      // ignore storage errors
    }
  }, [products]);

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

  const handlePlaceOrder = (newOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    navigate('/orders');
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
        user={user}
        onLogout={handleLogout}
        products={products}
        setProducts={setProducts}
        orders={orders}
        setOrders={setOrders}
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