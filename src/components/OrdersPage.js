import React, { useState } from 'react';
import Navbar from './Navbar';
import AppSidebar from './AppSidebar';
import { getPhotoForSubCategory } from '../data/products';
import './Dashboard.css';

export default function OrdersPage({
    user,
    onLogout,
    orders = [],
    cartCount = 0,
    wishlistCount = 0,
    categoryCounts = {},
    onNavigate,
    currentPath = '/orders',
    searchQuery = '',
    onSearchChange,
}) {
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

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
                    categoryCounts={categoryCounts}
                    onSearchChange={onSearchChange}
                    onSelectAllCategories={() => onNavigate && onNavigate('/dashboard')}
                    onCategoryClick={() => onNavigate && onNavigate('/dashboard')}
                    onSubCategoryClick={() => onNavigate && onNavigate('/dashboard')}
                    onTogglePromoTag={() => onNavigate && onNavigate('/dashboard')}
                    onMaxPriceChange={() => onNavigate && onNavigate('/dashboard')}
                />

                <main className="main-content">
                    <div className="content-header">
                        <div>
                            <h1>My Orders</h1>
                            <div className="results-meta">
                                {orders.length} {orders.length === 1 ? 'order' : 'orders'} loaded from PostgreSQL
                            </div>
                        </div>
                        <button
                            type="button"
                            className="back-shop-btn"
                            onClick={() => onNavigate && onNavigate('/dashboard')}
                        >
                            ← Continue Shopping
                        </button>
                    </div>

                    {orders.length === 0 ? (
                        <div className="empty-state">
                            <h3>No orders yet</h3>
                            <p>Once you place an order from your cart, it will appear here.</p>
                            <button
                                type="button"
                                className="load-more-btn"
                                onClick={() => onNavigate && onNavigate('/dashboard')}
                            >
                                Start Shopping
                            </button>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {orders.map((order) => (
                                <div
                                    key={order.id}
                                    style={{
                                        background: '#ffffff',
                                        borderRadius: '16px',
                                        padding: '20px',
                                        border: '1px solid #e2e8f0',
                                        boxShadow: '0 6px 18px rgba(15, 23, 42, 0.05)',
                                    }}
                                >
                                    {/* Order Header */}
                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            flexWrap: 'wrap',
                                            gap: '12px',
                                            paddingBottom: '14px',
                                            borderBottom: '1px solid #e2e8f0',
                                            marginBottom: '14px',
                                        }}
                                    >
                                        <div>
                                            <div style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>
                                                Order #{order.id}
                                            </div>
                                            <div style={{ fontSize: '13px', color: '#64748b', marginTop: '2px' }}>
                                                Placed on {order.date || 'Today'}
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <span
                                                style={{
                                                    padding: '5px 12px',
                                                    borderRadius: '999px',
                                                    background: '#dcfce7',
                                                    color: '#166534',
                                                    fontSize: '12.5px',
                                                    fontWeight: 700,
                                                }}
                                            >
                                                {order.status || 'Confirmed'}
                                            </span>
                                            <div style={{ fontSize: '17px', fontWeight: 800, color: '#2563eb' }}>
                                                ₹{Number(order.total || 0).toLocaleString()}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Ordered Items List */}
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        {(order.items || []).map((item, idx) => {
                                            const title = item.title || item.name || 'Product';
                                            const qty = Number(item.quantity || 1);
                                            const price = Number(item.price || 0);
                                            const fallbackImg = getPhotoForSubCategory(item.subCategory, idx);

                                            return (
                                                <div
                                                    key={`${order.id}-${item.id || idx}`}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '14px',
                                                        padding: '10px',
                                                        borderRadius: '12px',
                                                        background: '#f8fafc',
                                                    }}
                                                >
                                                    <img
                                                        src={item.image || fallbackImg}
                                                        alt={title}
                                                        onError={(e) => {
                                                            if (e.currentTarget.src !== fallbackImg) {
                                                                e.currentTarget.src = fallbackImg;
                                                            }
                                                        }}
                                                        style={{
                                                            width: '64px',
                                                            height: '64px',
                                                            objectFit: 'cover',
                                                            borderRadius: '10px',
                                                            flexShrink: 0,
                                                            background: '#e2e8f0',
                                                        }}
                                                    />
                                                    <div style={{ flex: 1, minWidth: '160px' }}>
                                                        <div
                                                            style={{
                                                                fontSize: '14.5px',
                                                                fontWeight: 700,
                                                                color: '#0f172a',
                                                            }}
                                                        >
                                                            {title}
                                                        </div>
                                                        <div style={{ fontSize: '12.5px', color: '#64748b' }}>
                                                            Qty: {qty} × ₹{price.toLocaleString()}
                                                        </div>
                                                    </div>
                                                    <div
                                                        style={{
                                                            fontSize: '15px',
                                                            fontWeight: 700,
                                                            color: '#0f172a',
                                                        }}
                                                    >
                                                        ₹{(qty * price).toLocaleString()}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}