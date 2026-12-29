import React, { useState, useEffect, useMemo } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import CartPage from './components/CartPage';
import OrdersPage from './components/OrdersPage';
import ProductDetail from './components/ProductDetail';
import AdminPanel from './components/AdminPanel';
import {
  products as initialSeedProducts,
  getPhotoForSubCategory,
} from './data/products';
import './App.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const STORAGE_KEYS = {
  USER: 'globeMartCurrentUser',
  PRODUCTS: 'globeMartProducts',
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
    const saved = readStorage(STORAGE_KEYS.PRODUCTS, null);
    return Array.isArray(saved) && saved.length > 0
      ? ensureRealProductPhotos(saved)
      : initialSeedProducts;
  });

  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.CART, []));
  const [wishlist, setWishlist] = useState(() => readStorage(STORAGE_KEYS.WISHLIST, []));
  const [orders, setOrders] = useState(() => readStorage(STORAGE_KEYS.ORDERS, []));
  const [searchQuery, setSearchQuery] = useState('');

  const userEmail =
    user?.email ||
    sessionStorage.getItem('currentUserEmail') ||
    'customer@globemart.local';

  // અહીં એક જ વાર બધા પેજ માટે categoryCounts ગણી લીધા છે
  const categoryCounts = useMemo(() => {
    const counts = { All: products.length };
    products.forEach((p) => {
      if (p.category) {
        counts[p.category] = (counts[p.category] || 0) + 1;
      }
    });
    return counts;
  }, [products]);

  // 1. Load products from PostgreSQL
  useEffect(() => {
    let isMounted = true;
    async function loadProducts() {
      try {
        const res = await fetch(`${API_BASE_URL}/products`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const dbProducts = await res.json();
        if (isMounted && Array.isArray(dbProducts) && dbProducts.length > 0) {
          setProducts(ensureRealProductPhotos(dbProducts));
        }
      } catch (err) {
        console.warn('Products API fallback:', err.message);
      }
    }
    loadProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Load Cart & Orders from PostgreSQL whenever user is logged in
  useEffect(() => {
    if (!user) return;
    let isMounted = true;

    async function loadCartAndOrders() {
      try {
        const [cartRes, ordersRes] = await Promise.all([
          fetch(`${API_BASE_URL}/cart?email=${encodeURIComponent(userEmail)}`),
          fetch(`${API_BASE_URL}/orders?email=${encodeURIComponent(userEmail)}`),
        ]);

        if (isMounted && cartRes.ok) {
          const dbCart = await cartRes.json();
          if (Array.isArray(dbCart)) setCart(dbCart);
        }

        if (isMounted && ordersRes.ok) {
          const dbOrders = await ordersRes.json();
          if (Array.isArray(dbOrders)) setOrders(dbOrders);
        }
      } catch (err) {
        console.warn('Cart/Orders API fallback:', err.message);
      }
    }

    loadCartAndOrders();
    return () => {
      isMounted = false;
    };
  }, [user, userEmail]);

  useEffect(() => {
    try {
      if (user) localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      else localStorage.removeItem(STORAGE_KEYS.USER);
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    } catch {
      // ignore
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {
      // ignore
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
    if (loggedInUser?.role === 'admin') navigate('/admin');
    else navigate('/dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setAuthMode('login');
    setSearchQuery('');
    sessionStorage.removeItem('currentUserEmail');
    sessionStorage.removeItem('currentUserRole');
    navigate('/login');
  };

  // Add to Cart (Database + Instant UI Update)
  const handleAddToCart = async (product, qty = 1) => {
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

    try {
      await fetch(`${API_BASE_URL}/cart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userEmail,
          productId: product.id,
          quantity: qty,
        }),
      });
    } catch (err) {
      console.warn('POST /api/cart failed:', err.message);
    }
  };

  // Update Cart Quantity (Database + UI)
  const handleUpdateCartQty = async (productId, newQty) => {
    if (newQty <= 0) {
      setCart((prev) => prev.filter((item) => String(item.id) !== String(productId)));
    } else {
      setCart((prev) =>
        prev.map((item) =>
          String(item.id) === String(productId) ? { ...item, quantity: newQty } : item
        )
      );
    }

    try {
      await fetch(`${API_BASE_URL}/cart/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userEmail, quantity: newQty }),
      });
    } catch (err) {
      console.warn('PUT /api/cart failed:', err.message);
    }
  };

  // Remove Item from Cart (Database + UI)
  const handleRemoveFromCart = async (productId) => {
    setCart((prev) => prev.filter((item) => String(item.id) !== String(productId)));

    try {
      await fetch(
        `${API_BASE_URL}/cart/${productId}?email=${encodeURIComponent(userEmail)}`,
        { method: 'DELETE' }
      );
    } catch (err) {
      console.warn('DELETE /api/cart/:id failed:', err.message);
    }
  };

  // Clear Entire Cart (Database + UI)
  const handleClearCart = async () => {
    setCart([]);

    try {
      await fetch(
        `${API_BASE_URL}/cart?email=${encodeURIComponent(userEmail)}`,
        { method: 'DELETE' }
      );
    } catch (err) {
      console.warn('DELETE /api/cart failed:', err.message);
    }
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

  // Place Order (Save to Database + Clear DB Cart)
  const handlePlaceOrder = async (newOrder) => {
    let savedOrder = newOrder;

    try {
      const res = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: newOrder.id,
          customerName: user?.name || 'Customer',
          customerEmail: userEmail,
          total: newOrder.total,
          status: newOrder.status || 'Confirmed',
          items: newOrder.items,
        }),
      });
      if (res.ok) {
        savedOrder = await res.json();
      }
    } catch (err) {
      console.warn('POST /api/orders failed:', err.message);
    }

    setOrders((prev) => [savedOrder, ...prev]);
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
        categoryCounts={categoryCounts}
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
        categoryCounts={categoryCounts}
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

  if (currentPath === '/orders') {
    return (
      <OrdersPage
        user={user}
        onLogout={handleLogout}
        orders={orders}
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        categoryCounts={categoryCounts}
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
      categoryCounts={categoryCounts}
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