import React, { useState, useMemo } from 'react';
import Navbar from './Navbar';
import AppSidebar from './AppSidebar';
import ProductCard from './ProductCard';
import './Dashboard.css';

export default function Dashboard({
    user,
    onLogout,
    products = [],
    cart = [],
    cartCount = 0,
    wishlist = [],
    wishlistCount = 0,
    orders = [],
    onAddToCart,
    onUpdateCartQty,
    onToggleWishlist,
    onNavigate,
    currentPath = '/dashboard',
    searchQuery = '',
    onSearchChange,
}) {
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedSubCategory, setSelectedSubCategory] = useState('');
    const [selectedPromoTag, setSelectedPromoTag] = useState('');
    const [maxPrice, setMaxPrice] = useState(10000);

    // Extract unique categories dynamically from database products
    const categories = useMemo(() => {
        const unique = new Set(products.map((p) => p.category).filter(Boolean));
        return ['All', ...Array.from(unique)];
    }, [products]);

    // Compute product count per category for the left sidebar
    const categoryCounts = useMemo(() => {
        const counts = { All: products.length };
        products.forEach((p) => {
            if (p.category) {
                counts[p.category] = (counts[p.category] || 0) + 1;
            }
        });
        return counts;
    }, [products]);

    // Apply all active filters (category, subcategory, promo tag, max price, search)
    const filteredProducts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        return products.filter((p) => {
            const matchesCategory =
                selectedCategory === 'All' ||
                (p.category || '').toLowerCase() === selectedCategory.toLowerCase();

            const matchesSubCategory =
                !selectedSubCategory ||
                (p.subCategory || '').toLowerCase() === selectedSubCategory.toLowerCase();

            const matchesPromoTag =
                !selectedPromoTag ||
                (p.promoTag || '').toLowerCase() === selectedPromoTag.toLowerCase();

            const matchesPrice = Number(p.price || 0) <= Number(maxPrice);

            const matchesSearch =
                !q ||
                (p.title || '').toLowerCase().includes(q) ||
                (p.category || '').toLowerCase().includes(q) ||
                (p.subCategory || '').toLowerCase().includes(q) ||
                (p.description || '').toLowerCase().includes(q);

            return (
                matchesCategory &&
                matchesSubCategory &&
                matchesPromoTag &&
                matchesPrice &&
                matchesSearch
            );
        });
    }, [
        products,
        selectedCategory,
        selectedSubCategory,
        selectedPromoTag,
        maxPrice,
        searchQuery,
    ]);

    // Group products by category when viewing "All"
    const groupedByCategory = useMemo(() => {
        return filteredProducts.reduce((acc, product) => {
            const cat = product.category || 'Other';
            if (!acc[cat]) acc[cat] = [];
            acc[cat].push(product);
            return acc;
        }, {});
    }, [filteredProducts]);

    const handleSelectAll = () => {
        setSelectedCategory('All');
        setSelectedSubCategory('');
        setSelectedPromoTag('');
        setMaxPrice(10000);
        if (onSearchChange) onSearchChange('');
    };

    const handleCategoryClick = (cat) => {
        setSelectedCategory(cat);
        setSelectedSubCategory('');
    };

    const handleSubCategoryClick = (cat, sub) => {
        setSelectedCategory(cat);
        setSelectedSubCategory(sub);
    };

    const handleTogglePromoTag = (tag) => {
        setSelectedPromoTag((prev) => (prev === tag ? '' : tag));
    };

    const getCartQty = (productId) => {
        const found = cart.find((item) => String(item.id) === String(productId));
        return found ? Number(found.quantity || 1) : 0;
    };

    const isWishlisted = (productId) =>
        wishlist.some((item) => String(item.id) === String(productId));

    const hasActiveFilter =
        selectedCategory !== 'All' ||
        Boolean(selectedSubCategory) ||
        Boolean(selectedPromoTag) ||
        maxPrice < 10000 ||
        searchQuery.trim() !== '';

    return (
        <div className="dashboard-wrapper">
            <Navbar
                user={user}
                onLogout={onLogout}
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                searchQuery={searchQuery}
                onSearchChange={onSearchChange}
                onNavigate={onNavigate}
                currentPath={currentPath}
            />

            <div
                className={`dashboard-layout ${!isSidebarCollapsed ? 'sidebar-expanded' : ''}`}
            >
                <AppSidebar
                    currentPath={currentPath}
                    onNavigate={onNavigate}
                    isCollapsed={isSidebarCollapsed}
                    onToggleCollapse={() => setIsSidebarCollapsed((c) => !c)}
                    userOrdersCount={orders.length}
                    wishlistCount={wishlistCount}
                    cartCount={cartCount}
                    selectedCategory={selectedCategory}
                    selectedSubCategory={selectedSubCategory}
                    selectedPromoTag={selectedPromoTag}
                    maxPrice={maxPrice}
                    categoryCounts={categoryCounts}
                    onSearchChange={onSearchChange}
                    onSelectAllCategories={handleSelectAll}
                    onCategoryClick={handleCategoryClick}
                    onSubCategoryClick={handleSubCategoryClick}
                    onTogglePromoTag={handleTogglePromoTag}
                    onMaxPriceChange={setMaxPrice}
                />

                <main className="main-content">
                    <div className="content-header">
                        <div>
                            <h1>
                                {selectedCategory === 'All'
                                    ? 'All Products by Category'
                                    : selectedSubCategory
                                        ? `${selectedCategory} — ${selectedSubCategory}`
                                        : selectedCategory}
                            </h1>
                            <div className="results-meta">
                                Showing {filteredProducts.length} of {products.length} products
                            </div>
                        </div>

                        {hasActiveFilter && (
                            <button
                                type="button"
                                onClick={handleSelectAll}
                                style={{
                                    padding: '9px 16px',
                                    borderRadius: '10px',
                                    border: '1.5px solid #cbd5e1',
                                    background: '#ffffff',
                                    color: '#0f172a',
                                    fontSize: '13px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                }}
                            >
                                Clear All Filters
                            </button>
                        )}
                    </div>

                    {/* Category Filter Pills */}
                    <div
                        style={{
                            display: 'flex',
                            gap: '10px',
                            flexWrap: 'wrap',
                            marginBottom: '22px',
                        }}
                    >
                        {categories.map((cat) => {
                            const isActive =
                                selectedCategory === cat && !selectedSubCategory;
                            const count = categoryCounts[cat] ?? 0;

                            return (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => handleCategoryClick(cat)}
                                    style={{
                                        padding: '9px 16px',
                                        borderRadius: '999px',
                                        border: isActive ? 'none' : '1.5px solid #cbd5e1',
                                        background: isActive
                                            ? 'linear-gradient(135deg, #2563eb, #7c3aed)'
                                            : '#ffffff',
                                        color: isActive ? '#ffffff' : '#0f172a',
                                        fontSize: '13.5px',
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                        boxShadow: isActive
                                            ? '0 4px 12px rgba(37, 99, 235, 0.25)'
                                            : 'none',
                                    }}
                                >
                                    {cat} ({count})
                                </button>
                            );
                        })}
                    </div>

                    {filteredProducts.length === 0 ? (
                        <div className="empty-state">
                            <h3>No products found</h3>
                            <p>
                                No items match the current category, price, or search filters.
                            </p>
                            <button
                                type="button"
                                className="load-more-btn"
                                onClick={handleSelectAll}
                            >
                                Show All Products
                            </button>
                        </div>
                    ) : selectedCategory === 'All' && !selectedSubCategory ? (
                        /* Category-wise grouped sections when viewing All */
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '34px' }}>
                            {Object.entries(groupedByCategory).map(([categoryName, items]) => (
                                <section key={categoryName}>
                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            borderBottom: '2px solid #e2e8f0',
                                            paddingBottom: '8px',
                                            marginBottom: '16px',
                                        }}
                                    >
                                        <h2 style={{ margin: 0, fontSize: '20px', color: '#0f172a' }}>
                                            {categoryName}
                                            <span
                                                style={{
                                                    marginLeft: '10px',
                                                    fontSize: '13px',
                                                    fontWeight: 600,
                                                    color: '#64748b',
                                                }}
                                            >
                                                ({items.length} products)
                                            </span>
                                        </h2>
                                        <button
                                            type="button"
                                            onClick={() => handleCategoryClick(categoryName)}
                                            style={{
                                                background: 'transparent',
                                                border: 'none',
                                                color: '#2563eb',
                                                fontWeight: 700,
                                                fontSize: '13.5px',
                                                cursor: 'pointer',
                                            }}
                                        >
                                            View Only {categoryName} →
                                        </button>
                                    </div>

                                    <div
                                        style={{
                                            display: 'grid',
                                            gridTemplateColumns:
                                                'repeat(auto-fill, minmax(240px, 1fr))',
                                            gap: '18px',
                                        }}
                                    >
                                        {items.map((product) => (
                                            <ProductCard
                                                key={product.id}
                                                product={product}
                                                cartQty={getCartQty(product.id)}
                                                isWishlisted={isWishlisted(product.id)}
                                                onAddToCart={onAddToCart}
                                                onUpdateCartQty={onUpdateCartQty}
                                                onToggleWishlist={onToggleWishlist}
                                                onNavigate={onNavigate}
                                            />
                                        ))}
                                    </div>
                                </section>
                            ))}
                        </div>
                    ) : (
                        /* Single selected category (or subcategory) grid */
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                                gap: '18px',
                            }}
                        >
                            {filteredProducts.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    cartQty={getCartQty(product.id)}
                                    isWishlisted={isWishlisted(product.id)}
                                    onAddToCart={onAddToCart}
                                    onUpdateCartQty={onUpdateCartQty}
                                    onToggleWishlist={onToggleWishlist}
                                    onNavigate={onNavigate}
                                />
                            ))}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}