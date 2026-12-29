import React, { useState, useMemo } from 'react';
import Navbar from './Navbar';
import AppSidebar from './AppSidebar';
import UpiQrPaymentBox from './UpiQrPaymentBox';
import { getPhotoForSubCategory } from '../data/products';
import './Dashboard.css';

export default function CartPage({
    user,
    onLogout,
    cart = [],
    cartCount = 0,
    wishlistCount = 0,
    ordersCount = 0,
    categoryCounts = {},
    onUpdateCartQty,
    onRemoveFromCart,
    onClearCart,
    onPlaceOrder,
    onNavigate,
    currentPath = '/cart',
    searchQuery = '',
    onSearchChange,
}) {
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
    const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
    const [paymentMethod, setPaymentMethod] = useState('COD');
    const [upiStatus, setUpiStatus] = useState('Pending Verification');
    const [utrNumber, setUtrNumber] = useState('');
    const [promoCode, setPromoCode] = useState('');
    const [discountApplied, setDiscountApplied] = useState(0);
    const [promoMsg, setPromoMsg] = useState('');
    const [checkoutError, setCheckoutError] = useState('');

    const subtotal = useMemo(
        () =>
            cart.reduce(
                (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
                0
            ),
        [cart]
    );

    const deliveryFee = subtotal > 0 && subtotal < 999 ? 49 : 0;
    const totalAmount = Math.max(0, subtotal - discountApplied + deliveryFee);

    const handleApplyPromo = (e) => {
        e.preventDefault();
        const code = promoCode.trim().toUpperCase();
        if (!code) {
            setPromoMsg('Enter a promo code first.');
            return;
        }
        if (code === 'GLOBE10') {
            const off = Math.round(subtotal * 0.1);
            setDiscountApplied(off);
            setPromoMsg(`Code GLOBE10 applied! You saved ₹${off.toLocaleString()}.`);
        } else if (code === 'WELCOME200' && subtotal >= 1000) {
            setDiscountApplied(200);
            setPromoMsg('Code WELCOME200 applied! You saved ₹200.');
        } else {
            setDiscountApplied(0);
            setPromoMsg('Invalid code or minimum order not met. Try GLOBE10.');
        }
    };

    const handleCheckout = () => {
        setCheckoutError('');
        if (cart.length === 0) {
            setCheckoutError('Your cart is empty. Add products before placing an order.');
            return;
        }
        if (!deliveryAddress.trim()) {
            setCheckoutError('Please enter a delivery address to place your order.');
            return;
        }

        const newOrder = {
            id: `GM-${Date.now().toString().slice(-6)}`,
            date: new Date().toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            }),
            items: cart.map((item) => ({ ...item })),
            subtotal,
            discount: discountApplied,
            deliveryFee,
            total: totalAmount,
            address: deliveryAddress.trim(),
            paymentMethod,
            paymentStatus:
                paymentMethod === 'UPI' ? upiStatus : 'Cash on Delivery',
            utrNumber: paymentMethod === 'UPI' ? utrNumber.trim() : '',
            status: 'Confirmed',
        };

        if (typeof onPlaceOrder === 'function') {
            onPlaceOrder(newOrder);
        }
    };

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

            <div className={`dashboard-layout ${!isSidebarCollapsed ? 'sidebar-expanded' : ''}`}>
                <AppSidebar
                    currentPath={currentPath}
                    onNavigate={onNavigate}
                    isCollapsed={isSidebarCollapsed}
                    onToggleCollapse={() => setIsSidebarCollapsed((c) => !c)}
                    userOrdersCount={ordersCount}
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
                            <h1>My Shopping Cart</h1>
                            <div className="results-meta">
                                {cartCount} {cartCount === 1 ? 'item' : 'items'} in your cart
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                            {cart.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => onClearCart && onClearCart()}
                                    style={{
                                        padding: '10px 16px',
                                        background: '#fee2e2',
                                        color: '#dc2626',
                                        border: '1px solid #fca5a5',
                                        borderRadius: '10px',
                                        fontSize: '13.5px',
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                    }}
                                >
                                    Clear Cart
                                </button>
                            )}
                            <button
                                type="button"
                                className="back-shop-btn"
                                onClick={() => onNavigate && onNavigate('/dashboard')}
                            >
                                ← Continue Shopping
                            </button>
                        </div>
                    </div>

                    {cart.length === 0 ? (
                        <div className="empty-state">
                            <h3>Your cart is empty</h3>
                            <p>Looks like you haven&apos;t added any products yet.</p>
                            <button
                                type="button"
                                className="load-more-btn"
                                onClick={() => onNavigate && onNavigate('/dashboard')}
                            >
                                Browse Products
                            </button>
                        </div>
                    ) : (
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                                gap: '22px',
                                alignItems: 'start',
                            }}
                        >
                            {/* Left Column: Cart Items */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                {cart.map((item) => {
                                    const title = item.title || item.name || 'Product';
                                    const qty = Number(item.quantity || 1);
                                    const unitPrice = Number(item.price || 0);
                                    const lineTotal = unitPrice * qty;
                                    const fallbackImg = getPhotoForSubCategory(item.subCategory, item.id || 0);

                                    return (
                                        <div
                                            key={item.id}
                                            style={{
                                                background: '#ffffff',
                                                borderRadius: '16px',
                                                padding: '16px',
                                                border: '1px solid #e2e8f0',
                                                boxShadow: '0 6px 18px rgba(15, 23, 42, 0.05)',
                                                display: 'flex',
                                                gap: '16px',
                                                alignItems: 'center',
                                                flexWrap: 'wrap',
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
                                                onClick={() => onNavigate && onNavigate(`/product/${item.id}`)}
                                                style={{
                                                    width: '92px',
                                                    height: '92px',
                                                    objectFit: 'cover',
                                                    borderRadius: '12px',
                                                    cursor: 'pointer',
                                                    flexShrink: 0,
                                                    backgroundColor: '#f1f5f9',
                                                }}
                                            />

                                            <div style={{ flex: 1, minWidth: '170px' }}>
                                                <div
                                                    style={{
                                                        fontSize: '11px',
                                                        fontWeight: 700,
                                                        color: '#6366f1',
                                                        textTransform: 'uppercase',
                                                        marginBottom: '4px',
                                                    }}
                                                >
                                                    {item.category}
                                                    {item.subCategory ? ` • ${item.subCategory}` : ''}
                                                </div>
                                                <h3
                                                    onClick={() => onNavigate && onNavigate(`/product/${item.id}`)}
                                                    style={{
                                                        margin: '0 0 6px',
                                                        fontSize: '15.5px',
                                                        color: '#0f172a',
                                                        cursor: 'pointer',
                                                    }}
                                                >
                                                    {title}
                                                </h3>
                                                <div style={{ fontSize: '14px', fontWeight: 700, color: '#2563eb' }}>
                                                    ₹{unitPrice.toLocaleString()} each
                                                </div>
                                            </div>

                                            <div
                                                style={{
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'flex-end',
                                                    gap: '10px',
                                                }}
                                            >
                                                <div style={{ fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>
                                                    ₹{lineTotal.toLocaleString()}
                                                </div>

                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <div className="quantity-controls">
                                                        <button
                                                            type="button"
                                                            className="qty-btn"
                                                            aria-label="Decrease quantity"
                                                            onClick={() =>
                                                                onUpdateCartQty && onUpdateCartQty(item.id, qty - 1)
                                                            }
                                                        >
                                                            −
                                                        </button>
                                                        <span className="qty-value">{qty}</span>
                                                        <button
                                                            type="button"
                                                            className="qty-btn"
                                                            aria-label="Increase quantity"
                                                            onClick={() =>
                                                                onUpdateCartQty && onUpdateCartQty(item.id, qty + 1)
                                                            }
                                                        >
                                                            +
                                                        </button>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => onRemoveFromCart && onRemoveFromCart(item.id)}
                                                        aria-label="Remove item"
                                                        style={{
                                                            padding: '6px 10px',
                                                            borderRadius: '8px',
                                                            border: '1px solid #fecaca',
                                                            background: '#fef2f2',
                                                            color: '#dc2626',
                                                            fontSize: '12px',
                                                            fontWeight: 700,
                                                            cursor: 'pointer',
                                                        }}
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Right Column: Order Summary */}
                            <div
                                style={{
                                    background: '#ffffff',
                                    borderRadius: '16px',
                                    padding: '22px',
                                    border: '1px solid #e2e8f0',
                                    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)',
                                }}
                            >
                                <h2 style={{ margin: '0 0 16px', fontSize: '18px', color: '#0f172a' }}>
                                    Order Summary
                                </h2>

                                <div
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '10px',
                                        fontSize: '14px',
                                        color: '#334155',
                                        borderBottom: '1px solid #e2e8f0',
                                        paddingBottom: '14px',
                                        marginBottom: '14px',
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span>Subtotal ({cartCount} items)</span>
                                        <strong>₹{subtotal.toLocaleString()}</strong>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span>Delivery Fee</span>
                                        <strong>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</strong>
                                    </div>
                                    {discountApplied > 0 && (
                                        <div
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                color: '#16a34a',
                                            }}
                                        >
                                            <span>Promo Discount</span>
                                            <strong>−₹{discountApplied.toLocaleString()}</strong>
                                        </div>
                                    )}
                                </div>

                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        fontSize: '18px',
                                        fontWeight: 800,
                                        color: '#0f172a',
                                        marginBottom: '18px',
                                    }}
                                >
                                    <span>Total</span>
                                    <span>₹{totalAmount.toLocaleString()}</span>
                                </div>

                                {/* Promo Code */}
                                <form
                                    onSubmit={handleApplyPromo}
                                    style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}
                                >
                                    <input
                                        type="text"
                                        value={promoCode}
                                        onChange={(e) => setPromoCode(e.target.value)}
                                        placeholder="Promo code (e.g. GLOBE10)"
                                        style={{
                                            flex: 1,
                                            padding: '9px 12px',
                                            borderRadius: '9px',
                                            border: '1.5px solid #cbd5e1',
                                            fontSize: '13px',
                                        }}
                                    />
                                    <button
                                        type="submit"
                                        style={{
                                            padding: '9px 14px',
                                            borderRadius: '9px',
                                            border: 'none',
                                            background: '#0f172a',
                                            color: '#ffffff',
                                            fontWeight: 700,
                                            fontSize: '13px',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        Apply
                                    </button>
                                </form>
                                {promoMsg && (
                                    <div
                                        style={{
                                            fontSize: '12px',
                                            color: discountApplied > 0 ? '#16a34a' : '#dc2626',
                                            fontWeight: 600,
                                            marginBottom: '14px',
                                        }}
                                    >
                                        {promoMsg}
                                    </div>
                                )}

                                {/* Delivery Address */}
                                <div style={{ marginTop: '14px', marginBottom: '14px' }}>
                                    <label
                                        htmlFor="cart-address"
                                        style={{
                                            display: 'block',
                                            fontSize: '13px',
                                            fontWeight: 700,
                                            marginBottom: '6px',
                                            color: '#0f172a',
                                        }}
                                    >
                                        Delivery Address
                                    </label>
                                    <textarea
                                        id="cart-address"
                                        rows="2"
                                        value={deliveryAddress}
                                        onChange={(e) => setDeliveryAddress(e.target.value)}
                                        placeholder="House/Flat No, Street, City, State, PIN"
                                        style={{
                                            width: '100%',
                                            padding: '10px 12px',
                                            borderRadius: '10px',
                                            border: '1.5px solid #cbd5e1',
                                            fontSize: '13.5px',
                                            fontFamily: 'inherit',
                                        }}
                                    />
                                </div>

                                {/* Payment Method */}
                                <div style={{ marginBottom: '14px' }}>
                                    <div
                                        style={{
                                            fontSize: '13px',
                                            fontWeight: 700,
                                            marginBottom: '8px',
                                            color: '#0f172a',
                                        }}
                                    >
                                        Payment Method
                                    </div>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod('COD')}
                                            style={{
                                                flex: 1,
                                                padding: '10px',
                                                borderRadius: '10px',
                                                border:
                                                    paymentMethod === 'COD'
                                                        ? '2px solid #2563eb'
                                                        : '1.5px solid #cbd5e1',
                                                background: paymentMethod === 'COD' ? '#eff6ff' : '#ffffff',
                                                color: '#0f172a',
                                                fontWeight: 700,
                                                fontSize: '13px',
                                                cursor: 'pointer',
                                            }}
                                        >
                                            Cash on Delivery
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod('UPI')}
                                            style={{
                                                flex: 1,
                                                padding: '10px',
                                                borderRadius: '10px',
                                                border:
                                                    paymentMethod === 'UPI'
                                                        ? '2px solid #2563eb'
                                                        : '1.5px solid #cbd5e1',
                                                background: paymentMethod === 'UPI' ? '#eff6ff' : '#ffffff',
                                                color: '#0f172a',
                                                fontWeight: 700,
                                                fontSize: '13px',
                                                cursor: 'pointer',
                                            }}
                                        >
                                            UPI / QR Pay
                                        </button>
                                    </div>

                                    {paymentMethod === 'UPI' && (
                                        <UpiQrPaymentBox
                                            amount={totalAmount}
                                            orderRef={`GM-${cartCount}`}
                                            paymentStatus={upiStatus}
                                            utrNumber={utrNumber}
                                            onStatusChange={setUpiStatus}
                                            onUtrChange={setUtrNumber}
                                        />
                                    )}
                                </div>

                                {checkoutError && (
                                    <div
                                        role="alert"
                                        style={{
                                            background: '#fee2e2',
                                            color: '#991b1b',
                                            padding: '10px 12px',
                                            borderRadius: '9px',
                                            fontSize: '13px',
                                            fontWeight: 600,
                                            marginBottom: '12px',
                                        }}
                                    >
                                        {checkoutError}
                                    </div>
                                )}

                                <button
                                    type="button"
                                    onClick={handleCheckout}
                                    style={{
                                        width: '100%',
                                        padding: '13px 16px',
                                        borderRadius: '12px',
                                        border: 'none',
                                        background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                                        color: '#ffffff',
                                        fontSize: '15px',
                                        fontWeight: 800,
                                        cursor: 'pointer',
                                    }}
                                >
                                    Place Order • ₹{totalAmount.toLocaleString()}
                                </button>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}