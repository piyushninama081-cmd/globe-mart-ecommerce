import React, { useState } from 'react';
import { addProductToDb } from '../api';

function Admin({ products = [], onAddProduct, onDeleteProduct }) {
    const [formData, setFormData] = useState({
        title: '',
        category: 'Electronics & Gadgets',
        sub_category: '',
        price: '',
        original_price: '',
        stock: '10',
        promo_tag: 'New Arrival',
        image: '',
        description: '',
    });
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSaveProduct = async (e) => {
        e.preventDefault();
        setMessage('');

        if (!formData.title || !formData.price) {
            setMessage('Please enter product title and price.');
            return;
        }

        try {
            setSaving(true);
            if (typeof onAddProduct === 'function') {
                await onAddProduct(formData);
            } else {
                await addProductToDb(formData);
            }

            setMessage('Product added to database successfully!');
            setFormData({
                title: '',
                category: 'Electronics & Gadgets',
                sub_category: '',
                price: '',
                original_price: '',
                stock: '10',
                promo_tag: 'New Arrival',
                image: '',
                description: '',
            });
        } catch (err) {
            setMessage(err.message || 'Failed to save product.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="page-container" style={{ padding: '1.5rem' }}>
            <h1>Admin Panel — Add New Product</h1>

            {message && (
                <div
                    style={{
                        padding: '0.75rem 1rem',
                        marginBottom: '1rem',
                        borderRadius: '8px',
                        backgroundColor: '#e0f2fe',
                        color: '#0369a1',
                        fontWeight: 500,
                    }}
                >
                    {message}
                </div>
            )}

            <form
                onSubmit={handleSaveProduct}
                style={{
                    display: 'grid',
                    gap: '1rem',
                    maxWidth: '600px',
                    background: '#fff',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
                }}
            >
                <input
                    type="text"
                    name="title"
                    placeholder="Product Title *"
                    value={formData.title}
                    onChange={handleChange}
                    required
                />

                <select name="category" value={formData.category} onChange={handleChange}>
                    <option value="Electronics & Gadgets">Electronics & Gadgets</option>
                    <option value="Footwear & Accessories">Footwear & Accessories</option>
                    <option value="Men's Wear">Men's Wear</option>
                    <option value="Women's Wear">Women's Wear</option>
                    <option value="Home & Kitchen">Home & Kitchen</option>
                </select>

                <input
                    type="text"
                    name="sub_category"
                    placeholder="Sub Category (e.g., Audio, Shirts)"
                    value={formData.sub_category}
                    onChange={handleChange}
                />

                <input
                    type="number"
                    name="price"
                    placeholder="Price (₹) *"
                    value={formData.price}
                    onChange={handleChange}
                    required
                />

                <input
                    type="number"
                    name="original_price"
                    placeholder="Original Price (₹)"
                    value={formData.original_price}
                    onChange={handleChange}
                />

                <input
                    type="number"
                    name="stock"
                    placeholder="Stock Quantity"
                    value={formData.stock}
                    onChange={handleChange}
                />

                <input
                    type="text"
                    name="promo_tag"
                    placeholder="Promo Tag (e.g., Best Seller, New Arrival)"
                    value={formData.promo_tag}
                    onChange={handleChange}
                />

                <input
                    type="url"
                    name="image"
                    placeholder="Product Image URL (https://...)"
                    value={formData.image}
                    onChange={handleChange}
                />

                <textarea
                    name="description"
                    placeholder="Product Description"
                    rows="3"
                    value={formData.description}
                    onChange={handleChange}
                />

                <button type="submit" disabled={saving} style={{ padding: '0.75rem', cursor: 'pointer' }}>
                    {saving ? 'Saving to Database...' : 'Save Product'}
                </button>
            </form>

            <h2 style={{ marginTop: '2rem' }}>Database Products ({products.length})</h2>
            <div style={{ display: 'grid', gap: '0.75rem', marginTop: '1rem' }}>
                {products.map((p) => (
                    <div
                        key={p.id}
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '0.75rem 1rem',
                            background: '#fff',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                        }}
                    >
                        <div>
                            <strong>{p.title}</strong> — ₹{p.price} ({p.category})
                        </div>
                        {typeof onDeleteProduct === 'function' && (
                            <button
                                type="button"
                                onClick={() => onDeleteProduct(p.id)}
                                style={{ color: '#dc2626', cursor: 'pointer' }}
                            >
                                Delete
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Admin;