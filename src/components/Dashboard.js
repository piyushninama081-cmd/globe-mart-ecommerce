import React, { useState, useMemo, useEffect } from 'react';
import Navbar from './Navbar';
import AppSidebar from './AppSidebar';
import ProductCard from './ProductCard';
import { products as fallbackProducts } from '../data/products';
import './Dashboard.css';

export default function Dashboard({
    user,
    onLogout,
    products: propProducts,
    cart = [],
    cartCount = 0,
    wishlist = [],
    wishlistCount = 0,
    orders = [],
    onAddToCart,
    onUpdateCartQty,
    onToggleWishlist,
    onUpdateProfile,
    onNavigate,
    currentPath = '/dashboard',
    searchQuery: externalSearchQuery,
    onSearchChange: externalOnSearchChange,
}) {
    const allProducts =
        Array.isArray(propProducts) && propProducts.length > 0
            ? propProducts
            : fallbackProducts;

    const highestProductPrice = useMemo(() => {
        const maxVal = allProducts.reduce(
            (acc, p) => Math.max(acc, Number(p.price) || 0),
            60000
        );
        return Math.max(60000, Math.ceil(maxVal / 1000) * 1000);
    }, [allProducts]);

    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedSubCategory, setSelectedSubCategory] = useState('All');
    const [selectedPromos, setSelectedPromos] = useState([]);
    const [maxPrice, setMaxPrice] = useState(null);
    const [sortBy, setSortBy] = useState('featured');

    const activeMaxPrice = maxPrice === null ? highestProductPrice : maxPrice;

    const [localSearchQuery, setLocalSearchQuery] = useState('');
    const activeSearchQuery =
        externalSearchQuery !== undefined ? externalSearchQuery : localSearchQuery;

    const handleSearchChange = (value) => {
        setLocalSearchQuery(value);
        if (typeof externalOnSearchChange === 'function') {
            externalOnSearchChange(value);
        }
    };

    const [editName, setEditName] = useState(user?.name || '');
    const [editAddress, setEditAddress] = useState(user?.address || '');
    const [editAvatar, setEditAvatar] = useState(user?.avatar || '');
    const [profileSavedMsg, setProfileSavedMsg] = useState('');

    useEffect(() => {
        setEditName(user?.name || '');
        setEditAddress(user?.address || '');
        setEditAvatar(user?.avatar || '');
    }, [user]);

    const categoryCounts = useMemo(() => {
        const counts = {};
        allProducts.forEach((p) => {
            if (p.category) {
                counts[p.category] = (counts[p.category] || 0) + 1;
            }
        });
        return counts;
    }, [allProducts]);

    const hasActiveFilters = useMemo(() => {
        return (
            Boolean((activeSearchQuery || '').trim()) ||
            selectedCategory !== 'All' ||
            selectedSubCategory !== 'All' ||
            selectedPromos.length > 0 ||
            (maxPrice !== null && Number(maxPrice) < highestProductPrice)
        );
    }, [
        activeSearchQuery,
        selectedCategory,
        selectedSubCategory,
        selectedPromos,
        maxPrice,
        highestProductPrice,
    ]);

    const filteredProducts = useMemo(() => {
        const q = (activeSearchQuery || '').trim().toLowerCase();

        const list = !hasActiveFilters
            ? allProducts
            : allProducts.filter((product) => {
                if (selectedCategory !== 'All' && product.category !== selectedCategory) {
                    return false;
                }
                if (
                    selectedSubCategory !== 'All' &&
                    product.subCategory !== selectedSubCategory
                ) {
                    return false;
                }
                if (
                    selectedPromos.length > 0 &&
                    !selectedPromos.includes(product.promoTag)
                ) {
                    return false;
                }
                if (
                    maxPrice !== null &&
                    Number(product.price || 0) > Number(maxPrice)
                ) {
                    return false;
                }
                if (q) {
                    const haystack = [
                        product.title,
                        product.name,
                        product.category,
                        product.subCategory,
                        product.promoTag,
                        product.description,
                    ]
                        .filter(Boolean)
                        .join(' ')
                        .toLowerCase();

                    if (!haystack.includes(q)) {
                        return false;
                    }
                }
                return true;
            });

        if (sortBy === 'price-asc') {
            return [...list].sort((a, b) => Number(a.price) - Number(b.price));
        }
        if (sortBy === 'price-desc') {
            return [...list].sort((a, b) => Number(b.price) - Number(a.price));
        }
        if (sortBy === 'rating') {
            return [...list].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
        }
        return list;
    }, [
        allProducts,
        hasActiveFilters,
        selectedCategory,
        selectedSubCategory,
        selectedPromos,
        maxPrice,
        activeSearchQuery,
        sortBy,
    ]);

    const handleCategoryClick = (category) => {
        if (selectedCategory === category) {
            setSelectedCategory('All');
            setSelectedSubCategory('All');
        } else {
            setSelectedCategory(category);
            setSelectedSubCategory('All');
        }
    };

    const handleSubCategoryClick = (sub) => {
        setSelectedSubCategory((prev) => (prev === sub ? 'All' : sub));
    };

    const handleSelectAllCategories = () => {
        setSelectedCategory('All');
        setSelectedSubCategory('All');
    };

    const handleTogglePromoTag = (tag) => {
        setSelectedPromos((prev) =>
            prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
        );
    };

    const handleResetFilters = () => {
        setSelectedCategory('All');
        setSelectedSubCategory('All');
        setSelectedPromos([]);
        setMaxPrice(null);
        setSortBy('featured');
        handleSearchChange('');
    };

    const getCartQuantity = (productId) => {
        const found = cart.find((item) => String(item.id) === String(productId));
        return found ? found.quantity || 1 : 0;
    };

    const isWishlisted = (productId) =>
        wishlist.some((item) => String(item.id) === String(productId));

    const handleSaveProfile = (e) => {
        e.preventDefault();
        if (typeof onUpdateProfile === 'function') {
            onUpdateProfile({
                name: editName.trim() || user?.name || 'User',
                address: editAddress.trim(),
                avatar: editAvatar.trim(),
            });
        }
        setProfileSavedMsg('Profile updated successfully!');
        setTimeout(() => {
            setProfileSavedMsg('');
            onNavigate('/profile');
        }, 900);
    };

    const renderWishlistView = () => (
        <>
            <div className="content-header">
                <div>
                    <h1>My Wishlist</h1>
                    <div className="results-meta">
                        {wishlist.length} saved {wishlist.length === 1 ? 'item' : 'items'}
                    </div>
                </div>
                <button
                    type="button"
                    className="back-shop-btn"
                    onClick={() => onNavigate('/dashboard')}
                >
                    ← Back to Shopping
                </button>
            </div>

            {wishlist.length === 0 ? (
                <div className="empty-state">
                    <h3>Your wishlist is empty</h3>
                    <p>Tap the heart icon on any product to save it for later.</p>
                    <button
                        type="button"
                        className="load-more-btn"
                        onClick={() => onNavigate('/dashboard')}
                    >
                        Browse Products
                    </button>
                </div>
            ) : (
                <div className="product-grid">
                    {wishlist.map((product) => (
                        <ProductCard
                            key={product.id}
                            product={product}
                            cartQty={getCartQuantity(product.id)}
                            isWishlisted={true}
                            onAddToCart={onAddToCart}
                            onUpdateCartQty={onUpdateCartQty}
                            onToggleWishlist={onToggleWishlist}
                            onNavigate={onNavigate}
                        />
                    ))}
                </div>
            )}
        </>
    );

    const renderOrdersView = () => (
        <>
            <div className="content-header">
                <div>
                    <h1>My Orders</h1>
                    <div className="results-meta">
                        {orders.length} {orders.length === 1 ? 'order' : 'orders'} placed
                    </div>
                </div>
                <button
                    type="button"
                    className="back-shop-btn"
                    onClick={() => onNavigate('/dashboard')}
                >
                    ← Continue Shopping
                </button>
            </div>

            {orders.length === 0 ? (
                <div className="empty-state">
                    <h3>No orders yet</h3>
                    <p>Items you purchase from your cart will appear here.</p>
                    <button
                        type="button"
                        className="load-more-btn"
                        onClick={() => onNavigate('/dashboard')}
                    >
                        Start Shopping
                    </button>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {orders.map((order, idx) => (
                        <div
                            key={order.id || idx}
                            style={{
                                background: '#ffffff',
                                borderRadius: '16px',
                                padding: '20px',
                                border: '1px solid #e2e8f0',
                                boxShadow: '0 6px 18px rgba(15, 23, 42, 0.05)',
                            }}
                        >
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    flexWrap: 'wrap',
                                    gap: '10px',
                                    borderBottom: '1px solid #f1f5f9',
                                    paddingBottom: '12px',
                                    marginBottom: '12px',
                                }}
                            >
                                <div>
                                    <strong>Order #{order.id || `GM-${1000 + idx}`}</strong>
                                    <div style={{ fontSize: '12.5px', color: '#64748b' }}>
                                        {order.date || new Date().toLocaleDateString()}
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontWeight: 800, color: '#2563eb' }}>
                                        ₹{Number(order.total || 0).toLocaleString()}
                                    </div>
                                    <span
                                        style={{
                                            display: 'inline-block',
                                            marginTop: '4px',
                                            padding: '3px 10px',
                                            borderRadius: '999px',
                                            fontSize: '11.5px',
                                            fontWeight: 700,
                                            background: '#dcfce7',
                                            color: '#166534',
                                        }}
                                    >
                                        {order.status || 'Confirmed'}
                                    </span>
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {(order.items || []).map((item, i) => (
                                    <div
                                        key={i}
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            fontSize: '13.5px',
                                            color: '#334155',
                                        }}
                                    >
                                        <span>
                                            {item.title || item.name} × {item.quantity || 1}
                                        </span>
                                        <strong>
                                            ₹{(Number(item.price || 0) * (item.quantity || 1)).toLocaleString()}
                                        </strong>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </>
    );

    const renderProfileView = () => (
        <>
            <div className="content-header">
                <div>
                    <h1>My Profile</h1>
                    <div className="results-meta">Manage your Globe Mart account details</div>
                </div>
                <button
                    type="button"
                    className="load-more-btn"
                    onClick={() => onNavigate('/profile/edit')}
                >
                    ✏️ Edit Profile
                </button>
            </div>

            <div
                style={{
                    background: '#ffffff',
                    borderRadius: '16px',
                    padding: '28px',
                    maxWidth: '560px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.05)',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                    <div
                        style={{
                            width: '64px',
                            height: '64px',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '26px',
                            fontWeight: 800,
                        }}
                    >
                        {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <div>
                        <h2 style={{ margin: '0 0 4px', fontSize: '20px' }}>{user?.name || 'Member'}</h2>
                        <div style={{ fontSize: '13.5px', color: '#64748b' }}>
                            {sessionStorage.getItem('currentUserEmail') || 'Member Account'}
                        </div>
                    </div>
                </div>

                <div style={{ fontSize: '14px', color: '#334155', lineHeight: 1.7 }}>
                    <div>
                        <strong>Role:</strong> {user?.role === 'admin' ? 'Administrator' : 'Customer'}
                    </div>
                    <div>
                        <strong>Default Delivery Address:</strong>{' '}
                        {user?.address || 'No address saved yet'}
                    </div>
                    <div>
                        <strong>Total Orders:</strong> {orders.length}
                    </div>
                    <div>
                        <strong>Wishlist Items:</strong> {wishlist.length}
                    </div>
                </div>
            </div>
        </>
    );

    const renderEditProfileView = () => (
        <>
            <div className="content-header">
                <div>
                    <h1>Edit Profile</h1>
                    <div className="results-meta">Update your display name and delivery address</div>
                </div>
                <button
                    type="button"
                    className="back-shop-btn"
                    onClick={() => onNavigate('/profile')}
                >
                    ← Back to Profile
                </button>
            </div>

            <form
                onSubmit={handleSaveProfile}
                style={{
                    background: '#ffffff',
                    borderRadius: '16px',
                    padding: '28px',
                    maxWidth: '520px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.05)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                }}
            >
                {profileSavedMsg && (
                    <div
                        style={{
                            background: '#dcfce7',
                            color: '#166534',
                            padding: '10px 14px',
                            borderRadius: '10px',
                            fontWeight: 600,
                            fontSize: '13.5px',
                        }}
                    >
                        {profileSavedMsg}
                    </div>
                )}

                <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>
                        Full Name
                    </label>
                    <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '11px 14px',
                            borderRadius: '10px',
                            border: '1.5px solid #cbd5e1',
                            fontSize: '14px',
                        }}
                    />
                </div>

                <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>
                        Delivery Address
                    </label>
                    <textarea
                        rows="3"
                        value={editAddress}
                        onChange={(e) => setEditAddress(e.target.value)}
                        placeholder="House/Flat No, Street, City, State, PIN"
                        style={{
                            width: '100%',
                            padding: '11px 14px',
                            borderRadius: '10px',
                            border: '1.5px solid #cbd5e1',
                            fontSize: '14px',
                            fontFamily: 'inherit',
                        }}
                    />
                </div>

                <button type="submit" className="load-more-btn" style={{ alignSelf: 'flex-start' }}>
                    Save Changes
                </button>
            </form>
        </>
    );

    const renderCatalogView = () => {
        return (
            <>
                <div className="content-header">
                    <div>
                        <h1>
                            {activeSearchQuery.trim()
                                ? `Search results for "${activeSearchQuery.trim()}"`
                                : selectedCategory === 'All'
                                    ? 'All Products'
                                    : selectedSubCategory !== 'All'
                                        ? `${selectedCategory} › ${selectedSubCategory}`
                                        : selectedCategory}
                        </h1>
                        <div className="results-meta">
                            Showing {filteredProducts.length} of {allProducts.length}{' '}
                            {allProducts.length === 1 ? 'product' : 'products'}
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                className="back-shop-btn"
                                onClick={handleResetFilters}
                            >
                                Reset Filters
                            </button>
                        )}

                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            aria-label="Sort products"
                            style={{
                                padding: '10px 14px',
                                borderRadius: '10px',
                                border: '1.5px solid #cbd5e1',
                                background: '#ffffff',
                                fontSize: '13.5px',
                                fontWeight: 600,
                                color: '#0f172a',
                                cursor: 'pointer',
                            }}
                        >
                            <option value="featured">Sort: Featured</option>
                            <option value="price-asc">Price: Low to High</option>
                            <option value="price-desc">Price: High to Low</option>
                            <option value="rating">Top Rated</option>
                        </select>
                    </div>
                </div>

                {filteredProducts.length === 0 ? (
                    <div className="empty-state">
                        <h3>No matching products found</h3>
                        <p>
                            We couldn&apos;t find any products matching
                            {activeSearchQuery.trim() ? ` "${activeSearchQuery.trim()}"` : ' your selected filters'}.
                        </p>
                        <button
                            type="button"
                            className="load-more-btn"
                            onClick={handleResetFilters}
                        >
                            Show All Products
                        </button>
                    </div>
                ) : (
                    <div className="product-grid">
                        {filteredProducts.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                cartQty={getCartQuantity(product.id)}
                                isWishlisted={isWishlisted(product.id)}
                                onAddToCart={onAddToCart}
                                onUpdateCartQty={onUpdateCartQty}
                                onToggleWishlist={onToggleWishlist}
                                onNavigate={onNavigate}
                            />
                        ))}
                    </div>
                )}
            </>
        );
    };

    return (
        <div className="dashboard-wrapper">
            <Navbar
                user={user}
                onLogout={onLogout}
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                searchQuery={activeSearchQuery}
                onSearchChange={handleSearchChange}
                onNavigate={onNavigate}
                currentPath={currentPath}
            />

            <div className={`dashboard-layout ${!isSidebarCollapsed ? 'sidebar-expanded' : ''}`}>
                <AppSidebar
                    currentPath={currentPath}
                    onNavigate={onNavigate}
                    isCollapsed={isSidebarCollapsed}
                    onToggleCollapse={() => setIsSidebarCollapsed((c) => !c)}
                    userOrdersCount={orders.length}
                    wishlistCount={wishlistCount}
                    cartCount={cartCount}
                    totalProductsCount={allProducts.length}
                    categoryCounts={categoryCounts}
                    selectedCategory={selectedCategory}
                    selectedSubCategory={selectedSubCategory}
                    selectedPromos={selectedPromos}
                    searchQuery={activeSearchQuery}
                    maxPrice={activeMaxPrice}
                    onCategoryClick={handleCategoryClick}
                    onSubCategoryClick={handleSubCategoryClick}
                    onSelectAllCategories={handleSelectAllCategories}
                    onTogglePromoTag={handleTogglePromoTag}
                    onSearchChange={handleSearchChange}
                    onMaxPriceChange={(val) => setMaxPrice(val)}
                    onResetFilters={handleResetFilters}
                />

                <main className="main-content">
                    {currentPath === '/wishlist'
                        ? renderWishlistView()
                        : currentPath.startsWith('/orders')
                            ? renderOrdersView()
                            : currentPath === '/profile/edit'
                                ? renderEditProfileView()
                                : currentPath === '/profile'
                                    ? renderProfileView()
                                    : renderCatalogView()}
                </main>
            </div>
        </div>
    );
}