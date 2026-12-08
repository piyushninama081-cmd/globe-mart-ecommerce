import React, { useState, useMemo } from 'react';
import Navbar from './Navbar';
import { CATEGORY_TREE, PROMO_TAGS, makeProductImage } from '../data/products';

const DEFAULT_SUBCATEGORIES = {
    "Men's Wear": ['Shirts', 'T-Shirts', 'Jeans'],
    "Women's Wear": ['Kurtis', 'Dresses', 'Tops'],
    "Kids' Wear": ['Sets', 'Frocks', 'Hoodies'],
    'Footwear & Accessories': ['Sneakers', 'Bags', 'Watches'],
    'Electronics & Gadgets': ['Audio', 'Wearables', 'Accessories'],
    'Home & Kitchen': ['Cookware', 'Decor', 'Storage'],
    'Grocery & Essentials': ['Staples', 'Beverages', 'Snacks'],
};

export default function AdminPanel({
    userName,
    userAvatar,
    products,
    onAddProduct,
    onUpdateProduct,
    onDeleteProduct,
    onResetCatalog,
    onUpdateStock,
    onLogout,
    onNavigate,
}) {
    const categories = Object.keys(CATEGORY_TREE);
    const initialCategory = categories[0] || "Men's Wear";
    const initialSubCategory =
        (CATEGORY_TREE[initialCategory] && CATEGORY_TREE[initialCategory][0]) ||
        (DEFAULT_SUBCATEGORIES[initialCategory] && DEFAULT_SUBCATEGORIES[initialCategory][0]) ||
        'General';

    const [activeTab, setActiveTab] = useState('inventory');

    // Add / Edit Product Form State
    const [editingProductId, setEditingProductId] = useState(null);
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState(initialCategory);
    const [subCategory, setSubCategory] = useState(initialSubCategory);
    const [price, setPrice] = useState('');
    const [originalPrice, setOriginalPrice] = useState('');
    const [stock, setStock] = useState('10');
    const [promoTag, setPromoTag] = useState(PROMO_TAGS[0] || 'Best Seller');
    const [description, setDescription] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Admin view of session orders
    const [allOrders, setAllOrders] = useState(() => {
        try {
            const saved = sessionStorage.getItem('storeOrders');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    const availableSubCategories = useMemo(() => {
        const fromTree = CATEGORY_TREE[category];
        if (Array.isArray(fromTree) && fromTree.length > 0) return fromTree;
        return DEFAULT_SUBCATEGORIES[category] || ['General'];
    }, [category]);

    const handleCategoryChange = (nextCat) => {
        setCategory(nextCat);
        const subs =
            (Array.isArray(CATEGORY_TREE[nextCat]) && CATEGORY_TREE[nextCat].length > 0
                ? CATEGORY_TREE[nextCat]
                : DEFAULT_SUBCATEGORIES[nextCat]) || ['General'];
        setSubCategory(subs[0]);
    };

    const resetForm = () => {
        setEditingProductId(null);
        setTitle('');
        setPrice('');
        setOriginalPrice('');
        setStock('10');
        setDescription('');
        setImageUrl('');
        setError('');
    };

    const startEditingProduct = (item) => {
        setEditingProductId(item.id);
        setTitle(item.title || '');
        setCategory(item.category || initialCategory);
        setSubCategory(item.subCategory || initialSubCategory);
        setPrice(String(item.price || ''));
        setOriginalPrice(item.originalPrice ? String(item.originalPrice) : '');
        setStock(String(item.stock ?? 0));
        setPromoTag(item.promoTag || PROMO_TAGS[0]);
        setDescription(item.description || '');
        setImageUrl(item.image && !item.image.startsWith('data:image/svg') ? item.image : '');
        setError('');
        setSuccess('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSaveProduct = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        const parsedPrice = Number(price);
        const parsedOriginal = originalPrice ? Number(originalPrice) : null;
        const parsedStock = Number(stock);

        if (!title.trim()) {
            setError('Please enter a product title.');
            return;
        }
        if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
            setError('Please enter a valid price greater than 0.');
            return;
        }
        if (!Number.isInteger(parsedStock) || parsedStock < 0) {
            setError('Stock quantity must be a whole number (0 or more).');
            return;
        }

        const finalImage =
            imageUrl.trim() ||
            makeProductImage(title.trim(), subCategory, '2563eb');

        try {
            setSaving(true);

            if (editingProductId) {
                await onUpdateProduct({
                    id: editingProductId,
                    title: title.trim(),
                    category,
                    subCategory,
                    price: parsedPrice,
                    originalPrice: parsedOriginal && parsedOriginal > parsedPrice ? parsedOriginal : undefined,
                    stock: parsedStock,
                    promoTag,
                    description:
                        description.trim() || `${title.trim()} in ${category} (${subCategory}).`,
                    image: finalImage,
                });
                setSuccess(`Updated "${title.trim()}" in database successfully.`);
                resetForm();
                return;
            }

            const newProduct = {
                title: title.trim(),
                category,
                subCategory,
                price: parsedPrice,
                originalPrice: parsedOriginal && parsedOriginal > parsedPrice ? parsedOriginal : undefined,
                stock: parsedStock,
                rating: 4.8,
                promoTag,
                description:
                    description.trim() || `${title.trim()} in ${category} (${subCategory}).`,
                image: finalImage,
            };

            await onAddProduct(newProduct);
            setSuccess(`Added "${newProduct.title}" to database with ${parsedStock} in stock.`);
            resetForm();
        } catch (err) {
            setError(err.message || 'Failed to save product to database.');
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateOrderStatus = (orderId, nextStatus) => {
        const updated = allOrders.map((ord) =>
            ord.id === orderId
                ? {
                    ...ord,
                    payment: {
                        ...(ord.payment || {}),
                        paymentStatus: nextStatus,
                    },
                }
                : ord
        );
        setAllOrders(updated);
        sessionStorage.setItem('storeOrders', JSON.stringify(updated));
    };

    const filteredInventory = useMemo(() => {
        const q = searchTerm.trim().toLowerCase();
        if (!q) return products;
        return products.filter(
            (p) =>
                p.title.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q) ||
                String(p.id).toLowerCase().includes(q)
        );
    }, [products, searchTerm]);

    return (
        <div className="dashboard-wrapper">
            <Navbar
                currentPath="/admin"
                isLoggedIn={true}
                userRole="admin"
                userName={userName || 'Admin'}
                userAvatar={userAvatar}
                cartCount={0}
                onNavigate={onNavigate}
                onLogout={onLogout}
            />

            <div style={{ maxWidth: '1180px', margin: '28px auto 48px', padding: '0 20px', textAlign: 'left', width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap', marginBottom: '22px' }}>
                    <div>
                        <h1 style={{ margin: '0 0 6px', fontSize: '26px', color: '#1b2433' }}>
                            Protected Admin Panel — Inventory &amp; Orders
                        </h1>
                        <p style={{ margin: 0, fontSize: '14px', color: '#5d6676' }}>
                            Add, edit, or delete catalog products, manage live stock quantities, and verify customer orders.
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button
                            type="button"
                            onClick={() => setActiveTab('inventory')}
                            style={{
                                padding: '9px 16px',
                                borderRadius: '10px',
                                border: 'none',
                                background: activeTab === 'inventory' ? 'linear-gradient(135deg, #2563eb, #7c3aed)' : '#ffffff',
                                color: activeTab === 'inventory' ? '#ffffff' : '#334155',
                                fontWeight: 700,
                                fontSize: '13.5px',
                                cursor: 'pointer',
                                boxShadow: '0 4px 12px rgba(15,23,42,0.06)',
                            }}
                        >
                            Inventory ({products.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('orders')}
                            style={{
                                padding: '9px 16px',
                                borderRadius: '10px',
                                border: 'none',
                                background: activeTab === 'orders' ? 'linear-gradient(135deg, #2563eb, #7c3aed)' : '#ffffff',
                                color: activeTab === 'orders' ? '#ffffff' : '#334155',
                                fontWeight: 700,
                                fontSize: '13.5px',
                                cursor: 'pointer',
                                boxShadow: '0 4px 12px rgba(15,23,42,0.06)',
                            }}
                        >
                            Customer Orders ({allOrders.length})
                        </button>
                    </div>
                </div>

                {activeTab === 'orders' ? (
                    <div
                        style={{
                            background: '#ffffff',
                            borderRadius: '16px',
                            padding: '22px',
                            boxShadow: '0 6px 24px rgba(15, 23, 42, 0.06)',
                            borderTop: '4px solid #2563eb',
                        }}
                    >
                        <h2 style={{ margin: '0 0 16px', fontSize: '19px', color: '#1b2433' }}>
                            All Customer Orders ({allOrders.length})
                        </h2>

                        {allOrders.length === 0 ? (
                            <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>
                                No orders placed in the current session yet.
                            </p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {allOrders.map((ord) => (
                                    <div
                                        key={ord.id}
                                        style={{
                                            padding: '14px 16px',
                                            borderRadius: '12px',
                                            background: '#f8fafc',
                                            border: '1px solid #e2e8f0',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            gap: '16px',
                                            flexWrap: 'wrap',
                                        }}
                                    >
                                        <div>
                                            <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>
                                                {ord.id} • {ord.userEmail}
                                            </div>
                                            <div style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>
                                                {ord.date} • {ord.items.reduce((s, i) => s + i.quantity, 0)} items • ₹{Number(ord.totalAmount).toLocaleString()}
                                            </div>
                                            {ord.payment?.utrNumber && (
                                                <div style={{ fontSize: '12px', color: '#2563eb', fontWeight: 600, marginTop: '2px' }}>
                                                    UTR Ref: {ord.payment.utrNumber}
                                                </div>
                                            )}
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <select
                                                value={ord.payment?.paymentStatus || 'Pending Verification'}
                                                onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                                                style={{
                                                    padding: '7px 10px',
                                                    borderRadius: '8px',
                                                    border: '1.5px solid #cbd5e1',
                                                    fontSize: '13px',
                                                    fontWeight: 700,
                                                    background: '#ffffff',
                                                }}
                                            >
                                                <option value="Pending Verification">Pending Verification</option>
                                                <option value="Paid - Confirmed">Paid - Confirmed</option>
                                                <option value="Shipped">Shipped</option>
                                                <option value="Delivered">Delivered</option>
                                                <option value="Not Paid / Failed">Not Paid / Failed</option>
                                            </select>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                            gap: '24px',
                            alignItems: 'start',
                        }}
                    >
                        {/* Add / Edit Product Form */}
                        <form
                            onSubmit={handleSaveProduct}
                            style={{
                                background: '#ffffff',
                                borderRadius: '16px',
                                padding: '22px',
                                boxShadow: '0 6px 24px rgba(15, 23, 42, 0.06)',
                                borderTop: editingProductId ? '4px solid #f59e0b' : '4px solid #2563eb',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                <h2 style={{ margin: 0, fontSize: '19px', color: '#1b2433' }}>
                                    {editingProductId ? 'Edit Product' : 'Add New Product'}
                                </h2>
                                {editingProductId && (
                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        style={{
                                            padding: '5px 10px',
                                            borderRadius: '7px',
                                            border: '1px solid #cbd5e1',
                                            background: '#f8fafc',
                                            fontSize: '12px',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        Cancel Edit
                                    </button>
                                )}
                            </div>

                            {error && (
                                <div
                                    role="alert"
                                    style={{
                                        background: '#fee2e2',
                                        color: '#b91c1c',
                                        border: '1px solid #fca5a5',
                                        padding: '10px 12px',
                                        borderRadius: '8px',
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        marginBottom: '14px',
                                    }}
                                >
                                    {error}
                                </div>
                            )}

                            {success && (
                                <div
                                    role="status"
                                    style={{
                                        background: '#dcfce7',
                                        color: '#166534',
                                        border: '1px solid #86efac',
                                        padding: '10px 12px',
                                        borderRadius: '8px',
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        marginBottom: '14px',
                                    }}
                                >
                                    {success}
                                </div>
                            )}

                            <div style={{ marginBottom: '12px' }}>
                                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                                    Product Title *
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. Wireless Noise-Cancelling Headphones"
                                    style={{ width: '100%', boxSizing: 'border-box', padding: '9px 12px', borderRadius: '9px', border: '1.5px solid #cbd5e1', fontSize: '14px' }}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                                        Category
                                    </label>
                                    <select
                                        value={category}
                                        onChange={(e) => handleCategoryChange(e.target.value)}
                                        style={{ width: '100%', boxSizing: 'border-box', padding: '9px 10px', borderRadius: '9px', border: '1.5px solid #cbd5e1', fontSize: '13.5px', background: '#fff' }}
                                    >
                                        {categories.map((cat) => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                                        Sub-Category
                                    </label>
                                    <select
                                        value={subCategory}
                                        onChange={(e) => setSubCategory(e.target.value)}
                                        style={{ width: '100%', boxSizing: 'border-box', padding: '9px 10px', borderRadius: '9px', border: '1.5px solid #cbd5e1', fontSize: '13.5px', background: '#fff' }}
                                    >
                                        {availableSubCategories.map((sub) => (
                                            <option key={sub} value={sub}>{sub}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                                        Sale Price (₹) *
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={price}
                                        onChange={(e) => setPrice(e.target.value)}
                                        placeholder="1499"
                                        style={{ width: '100%', boxSizing: 'border-box', padding: '9px 10px', borderRadius: '9px', border: '1.5px solid #cbd5e1', fontSize: '13.5px' }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                                        MRP (₹)
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={originalPrice}
                                        onChange={(e) => setOriginalPrice(e.target.value)}
                                        placeholder="1999"
                                        style={{ width: '100%', boxSizing: 'border-box', padding: '9px 10px', borderRadius: '9px', border: '1.5px solid #cbd5e1', fontSize: '13.5px' }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                                        Stock Qty *
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={stock}
                                        onChange={(e) => setStock(e.target.value)}
                                        placeholder="10"
                                        style={{ width: '100%', boxSizing: 'border-box', padding: '9px 10px', borderRadius: '9px', border: '1.5px solid #cbd5e1', fontSize: '13.5px' }}
                                    />
                                </div>
                            </div>

                            <div style={{ marginBottom: '12px' }}>
                                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                                    Promo Tag
                                </label>
                                <select
                                    value={promoTag}
                                    onChange={(e) => setPromoTag(e.target.value)}
                                    style={{ width: '100%', boxSizing: 'border-box', padding: '9px 10px', borderRadius: '9px', border: '1.5px solid #cbd5e1', fontSize: '13.5px', background: '#fff' }}
                                >
                                    {PROMO_TAGS.map((tag) => (
                                        <option key={tag} value={tag}>{tag}</option>
                                    ))}
                                </select>
                            </div>

                            <div style={{ marginBottom: '12px' }}>
                                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                                    Image URL (Optional — auto-generated if empty)
                                </label>
                                <input
                                    type="text"
                                    value={imageUrl}
                                    onChange={(e) => setImageUrl(e.target.value)}
                                    placeholder="https://..."
                                    style={{ width: '100%', boxSizing: 'border-box', padding: '9px 12px', borderRadius: '9px', border: '1.5px solid #cbd5e1', fontSize: '13.5px' }}
                                />
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                                    Description
                                </label>
                                <textarea
                                    rows={2}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Brief product details..."
                                    style={{ width: '100%', boxSizing: 'border-box', padding: '9px 12px', borderRadius: '9px', border: '1.5px solid #cbd5e1', fontSize: '13.5px', fontFamily: 'inherit', resize: 'vertical' }}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={saving}
                                style={{
                                    width: '100%',
                                    padding: '11px 18px',
                                    background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '10px',
                                    fontSize: '14.5px',
                                    fontWeight: 700,
                                    cursor: saving ? 'not-allowed' : 'pointer',
                                    opacity: saving ? 0.7 : 1,
                                }}
                            >
                                {saving
                                    ? 'Saving to Database...'
                                    : editingProductId
                                        ? 'Save Product Changes'
                                        : '+ Add Product to Store'}
                            </button>
                        </form>

                        {/* Live Stock Table */}
                        <div
                            style={{
                                background: '#ffffff',
                                borderRadius: '16px',
                                padding: '22px',
                                boxShadow: '0 6px 24px rgba(15, 23, 42, 0.06)',
                                borderTop: '4px solid #7c3aed',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
                                <h2 style={{ margin: 0, fontSize: '19px', color: '#1b2433' }}>
                                    Live Stock Inventory ({products.length})
                                </h2>
                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                    <input
                                        type="text"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        placeholder="Search inventory..."
                                        style={{ padding: '7px 12px', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '13px' }}
                                    />
                                    {onResetCatalog && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                onResetCatalog();
                                                resetForm();
                                                setSuccess('Catalog reset to default seed products.');
                                            }}
                                            style={{
                                                padding: '7px 10px',
                                                borderRadius: '8px',
                                                border: '1px solid #cbd5e1',
                                                background: '#f8fafc',
                                                color: '#334155',
                                                fontSize: '12px',
                                                fontWeight: 600,
                                                cursor: 'pointer',
                                            }}
                                        >
                                            Reset Default
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div style={{ maxHeight: '540px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {filteredInventory.map((item) => {
                                    const currentStock = Number(item.stock ?? 0);
                                    return (
                                        <div
                                            key={item.id}
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                gap: '10px',
                                                padding: '10px 12px',
                                                borderRadius: '10px',
                                                background: editingProductId === item.id ? '#eff6ff' : '#f8fafc',
                                                border: editingProductId === item.id ? '1.5px solid #2563eb' : '1px solid #e2e8f0',
                                                flexWrap: 'wrap',
                                            }}
                                        >
                                            <div style={{ minWidth: '160px', flex: 1 }}>
                                                <div style={{ fontSize: '14px', fontWeight: 700, color: '#1b2433', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    {item.title}
                                                </div>
                                                <div style={{ fontSize: '12px', color: '#64748b' }}>
                                                    {item.category} · ₹{Number(item.price).toLocaleString()}
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                                                <span
                                                    style={{
                                                        fontSize: '11.5px',
                                                        fontWeight: 700,
                                                        padding: '3px 8px',
                                                        borderRadius: '999px',
                                                        background: currentStock > 0 ? '#dcfce7' : '#fee2e2',
                                                        color: currentStock > 0 ? '#166534' : '#b91c1c',
                                                    }}
                                                >
                                                    {currentStock > 0 ? `${currentStock} left` : 'Out'}
                                                </span>

                                                <input
                                                    type="number"
                                                    min="0"
                                                    aria-label={`Stock for ${item.title}`}
                                                    value={currentStock}
                                                    onChange={(e) => {
                                                        const nextVal = Math.max(0, Math.floor(Number(e.target.value) || 0));
                                                        onUpdateStock(item.id, nextVal);
                                                    }}
                                                    style={{
                                                        width: '58px',
                                                        padding: '5px 6px',
                                                        borderRadius: '7px',
                                                        border: '1.5px solid #cbd5e1',
                                                        fontSize: '13px',
                                                        fontWeight: 700,
                                                        textAlign: 'center',
                                                    }}
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() => startEditingProduct(item)}
                                                    style={{
                                                        padding: '5px 9px',
                                                        borderRadius: '7px',
                                                        border: '1px solid #93c5fd',
                                                        background: '#eff6ff',
                                                        color: '#1d4ed8',
                                                        fontSize: '12px',
                                                        fontWeight: 600,
                                                        cursor: 'pointer',
                                                    }}
                                                >
                                                    Edit
                                                </button>

                                                {onDeleteProduct && (
                                                    <button
                                                        type="button"
                                                        onClick={async () => {
                                                            try {
                                                                if (editingProductId === item.id) resetForm();
                                                                await onDeleteProduct(item.id);
                                                                setSuccess(`Deleted "${item.title}" from database.`);
                                                            } catch (err) {
                                                                setError(err.message || 'Failed to delete product.');
                                                            }
                                                        }}
                                                        style={{
                                                            padding: '5px 9px',
                                                            borderRadius: '7px',
                                                            border: '1px solid #fca5a5',
                                                            background: '#fee2e2',
                                                            color: '#b91c1c',
                                                            fontSize: '12px',
                                                            fontWeight: 600,
                                                            cursor: 'pointer',
                                                        }}
                                                    >
                                                        Delete
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}