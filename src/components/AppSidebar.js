import React, { useState } from 'react';
import { CATEGORY_TREE, PROMO_TAGS } from '../data/products';

export default function AppSidebar({
    currentPath = '/dashboard',
    onNavigate,
    isCollapsed = false,
    onToggleCollapse,
    userOrdersCount = 0,
    wishlistCount = 0,
    cartCount = 0,
    selectedCategory = 'All',
    selectedSubCategory = '',
    selectedPromoTag = '',
    maxPrice = 10000,
    categoryCounts = {},
    onSearchChange,
    onSelectAllCategories,
    onCategoryClick,
    onSubCategoryClick,
    onTogglePromoTag,
    onMaxPriceChange,
}) {
    const [expandedCategory, setExpandedCategory] = useState(null);

    const handleCategorySelect = (categoryName) => {
        setExpandedCategory((prev) =>
            prev === categoryName ? null : categoryName
        );
        if (onCategoryClick) {
            onCategoryClick(categoryName);
        }
        if (currentPath !== '/dashboard' && onNavigate) {
            onNavigate('/dashboard');
        }
    };

    const handleSubCategorySelect = (categoryName, subName) => {
        if (onSubCategoryClick) {
            onSubCategoryClick(categoryName, subName);
        }
        if (currentPath !== '/dashboard' && onNavigate) {
            onNavigate('/dashboard');
        }
    };

    const handleShowAll = () => {
        setExpandedCategory(null);
        if (onSelectAllCategories) {
            onSelectAllCategories();
        }
        if (onSearchChange) {
            onSearchChange('');
        }
        if (currentPath !== '/dashboard' && onNavigate) {
            onNavigate('/dashboard');
        }
    };

    return (
        <aside
            className={`app-sidebar ${isCollapsed ? 'collapsed' : 'expanded'}`}
            style={{
                width: isCollapsed ? '72px' : '270px',
                minWidth: isCollapsed ? '72px' : '270px',
                background: '#ffffff',
                borderRight: '1px solid #e2e8f0',
                padding: isCollapsed ? '14px 8px' : '18px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                transition: 'width 0.2s ease',
                overflowY: 'auto',
            }}
        >
            {/* Collapse Toggle */}
            <button
                type="button"
                onClick={onToggleCollapse}
                aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                style={{
                    alignSelf: isCollapsed ? 'center' : 'flex-end',
                    padding: '6px 10px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#f8fafc',
                    color: '#0f172a',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                }}
            >
                {isCollapsed ? '→' : '← Hide'}
            </button>

            {/* Quick Navigation */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {!isCollapsed && (
                    <div
                        style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#64748b',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            paddingLeft: '8px',
                            marginBottom: '2px',
                        }}
                    >
                        Navigation
                    </div>
                )}

                <button
                    type="button"
                    onClick={handleShowAll}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: isCollapsed ? 'center' : 'space-between',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: 'none',
                        background:
                            currentPath === '/dashboard' && selectedCategory === 'All'
                                ? 'linear-gradient(135deg, #2563eb, #7c3aed)'
                                : '#f8fafc',
                        color:
                            currentPath === '/dashboard' && selectedCategory === 'All'
                                ? '#ffffff'
                                : '#0f172a',
                        fontWeight: 700,
                        fontSize: '13.5px',
                        cursor: 'pointer',
                    }}
                >
                    <span>{isCollapsed ? 'All' : 'All Products'}</span>
                    {!isCollapsed && (
                        <span style={{ fontSize: '12px', opacity: 0.85 }}>
                            {categoryCounts.All ?? 0}
                        </span>
                    )}
                </button>

                <button
                    type="button"
                    onClick={() => onNavigate && onNavigate('/cart')}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: isCollapsed ? 'center' : 'space-between',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: 'none',
                        background: currentPath === '/cart' ? '#eff6ff' : 'transparent',
                        color: currentPath === '/cart' ? '#2563eb' : '#334155',
                        fontWeight: 600,
                        fontSize: '13.5px',
                        cursor: 'pointer',
                    }}
                >
                    <span>{isCollapsed ? '🛒' : '🛒 Cart'}</span>
                    {!isCollapsed && <span>{cartCount}</span>}
                </button>

                <button
                    type="button"
                    onClick={() => onNavigate && onNavigate('/wishlist')}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: isCollapsed ? 'center' : 'space-between',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: 'none',
                        background: currentPath === '/wishlist' ? '#fdf2f8' : 'transparent',
                        color: currentPath === '/wishlist' ? '#db2777' : '#334155',
                        fontWeight: 600,
                        fontSize: '13.5px',
                        cursor: 'pointer',
                    }}
                >
                    <span>{isCollapsed ? '❤️' : '❤️ Wishlist'}</span>
                    {!isCollapsed && <span>{wishlistCount}</span>}
                </button>

                <button
                    type="button"
                    onClick={() => onNavigate && onNavigate('/orders')}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: isCollapsed ? 'center' : 'space-between',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: 'none',
                        background: currentPath === '/orders' ? '#eff6ff' : 'transparent',
                        color: currentPath === '/orders' ? '#2563eb' : '#334155',
                        fontWeight: 600,
                        fontSize: '13.5px',
                        cursor: 'pointer',
                    }}
                >
                    <span>{isCollapsed ? '📦' : '📦 Orders'}</span>
                    {!isCollapsed && <span>{userOrdersCount}</span>}
                </button>
            </div>

            {/* Category Filter Section */}
            {!isCollapsed && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div
                        style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#64748b',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            paddingLeft: '8px',
                            marginBottom: '2px',
                        }}
                    >
                        Categories
                    </div>

                    {Object.entries(CATEGORY_TREE).map(([catName, subList]) => {
                        const isActive =
                            selectedCategory === catName && !selectedSubCategory;
                        const isExpanded =
                            expandedCategory === catName || selectedCategory === catName;
                        const count = categoryCounts[catName] ?? 0;

                        return (
                            <div key={catName}>
                                <button
                                    type="button"
                                    onClick={() => handleCategorySelect(catName)}
                                    style={{
                                        width: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '9px 12px',
                                        borderRadius: '10px',
                                        border: isActive
                                            ? '1.5px solid #2563eb'
                                            : '1px solid transparent',
                                        background: isActive ? '#eff6ff' : 'transparent',
                                        color: isActive ? '#1d4ed8' : '#0f172a',
                                        fontWeight: isActive ? 700 : 600,
                                        fontSize: '13.5px',
                                        textAlign: 'left',
                                        cursor: 'pointer',
                                    }}
                                >
                                    <span>{catName}</span>
                                    <span
                                        style={{
                                            fontSize: '11.5px',
                                            fontWeight: 700,
                                            color: isActive ? '#1d4ed8' : '#64748b',
                                            background: isActive ? '#dbeafe' : '#f1f5f9',
                                            padding: '2px 7px',
                                            borderRadius: '999px',
                                        }}
                                    >
                                        {count}
                                    </span>
                                </button>

                                {isExpanded && Array.isArray(subList) && subList.length > 0 && (
                                    <div
                                        style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '4px',
                                            paddingLeft: '18px',
                                            marginTop: '4px',
                                        }}
                                    >
                                        {subList.map((subName) => {
                                            const isSubActive =
                                                selectedCategory === catName &&
                                                selectedSubCategory === subName;

                                            return (
                                                <button
                                                    key={subName}
                                                    type="button"
                                                    onClick={() =>
                                                        handleSubCategorySelect(catName, subName)
                                                    }
                                                    style={{
                                                        width: '100%',
                                                        textAlign: 'left',
                                                        padding: '6px 10px',
                                                        borderRadius: '8px',
                                                        border: 'none',
                                                        background: isSubActive
                                                            ? '#dbeafe'
                                                            : 'transparent',
                                                        color: isSubActive ? '#1d4ed8' : '#475569',
                                                        fontWeight: isSubActive ? 700 : 500,
                                                        fontSize: '12.5px',
                                                        cursor: 'pointer',
                                                    }}
                                                >
                                                    • {subName}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Promo Tags Filter */}
            {!isCollapsed && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div
                        style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#64748b',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            paddingLeft: '8px',
                        }}
                    >
                        Deals & Tags
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', padding: '0 4px' }}>
                        {PROMO_TAGS.map((tag) => {
                            const active = selectedPromoTag === tag;
                            return (
                                <button
                                    key={tag}
                                    type="button"
                                    onClick={() => onTogglePromoTag && onTogglePromoTag(tag)}
                                    style={{
                                        padding: '5px 10px',
                                        borderRadius: '999px',
                                        border: active ? 'none' : '1px solid #cbd5e1',
                                        background: active ? '#0f172a' : '#f8fafc',
                                        color: active ? '#ffffff' : '#334155',
                                        fontSize: '11.5px',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                    }}
                                >
                                    {tag}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Max Price Filter */}
            {!isCollapsed && (
                <div style={{ padding: '0 6px' }}>
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '12px',
                            fontWeight: 700,
                            color: '#0f172a',
                            marginBottom: '6px',
                        }}
                    >
                        <span>Max Price</span>
                        <span>₹{Number(maxPrice).toLocaleString()}</span>
                    </div>
                    <input
                        type="range"
                        min="200"
                        max="10000"
                        step="100"
                        value={maxPrice}
                        onChange={(e) =>
                            onMaxPriceChange && onMaxPriceChange(Number(e.target.value))
                        }
                        style={{ width: '100%', cursor: 'pointer' }}
                    />
                </div>
            )}
        </aside>
    );
}