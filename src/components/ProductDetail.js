import React, { useState, useMemo } from 'react';
import ProductCard from './ProductCard';

export default function ProductDetail({
    product,
    allProducts = [],
    reviews = [],
    userName = 'User',
    userEmail = '',
    isWishlisted = false,
    onToggleWishlist,
    onAddToCart,
    onAddReview,
    onOpenProduct,
    onBackToShop,
}) {
    const [qty, setQty] = useState(1);
    const [addedBanner, setAddedBanner] = useState(false);

    const [ratingInput, setRatingInput] = useState(5);
    const [commentInput, setCommentInput] = useState('');
    const [reviewError, setReviewError] = useState('');
    const [reviewSuccess, setReviewSuccess] = useState('');

    const stock = Number(product?.stock ?? 0);
    const isOutOfStock = stock <= 0;

    const relatedProducts = useMemo(() => {
        if (!product) return [];
        return allProducts
            .filter((p) => p.id !== product.id && p.category === product.category)
            .slice(0, 4);
    }, [allProducts, product]);

    if (!product) {
        return (
            <div style={{ maxWidth: '760px', margin: '24px auto', textAlign: 'left', width: '100%' }}>
                <div className="empty-state">
                    <h3>Product not found</h3>
                    <p>This product may have been removed from the catalog.</p>
                    <button
                        type="button"
                        className="load-more-btn"
                        onClick={onBackToShop}
                        style={{ marginTop: '14px' }}
                    >
                        ← Back to Catalog
                    </button>
                </div>
            </div>
        );
    }

    const hasDiscount =
        product.originalPrice && Number(product.originalPrice) > Number(product.price);
    const discountPct = hasDiscount
        ? Math.round(
            ((Number(product.originalPrice) - Number(product.price)) /
                Number(product.originalPrice)) *
            100
        )
        : 0;

    const handleAddSelectedQty = () => {
        if (isOutOfStock || !onAddToCart) return;
        let addedAny = false;
        for (let i = 0; i < qty; i += 1) {
            if (onAddToCart(product)) {
                addedAny = true;
            }
        }
        if (addedAny) {
            setAddedBanner(true);
            setTimeout(() => setAddedBanner(false), 1800);
        }
    };

    const handleReviewSubmit = (e) => {
        e.preventDefault();
        setReviewError('');
        setReviewSuccess('');

        if (!commentInput.trim()) {
            setReviewError('Please write a short review before submitting.');
            return;
        }

        onAddReview(product.id, {
            id: `rev-${Date.now()}`,
            userName: userName || 'Verified Shopper',
            userEmail,
            rating: Number(ratingInput),
            comment: commentInput.trim(),
            date: new Date().toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
            }),
        });

        setCommentInput('');
        setRatingInput(5);
        setReviewSuccess('Thank you! Your review has been published.');
    };

    return (
        <div style={{ maxWidth: '1120px', margin: '12px auto 40px', textAlign: 'left', width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', gap: '12px', flexWrap: 'wrap' }}>
                <button type="button" className="back-shop-btn" onClick={onBackToShop}>
                    ← Back to Products
                </button>
                <span style={{ fontSize: '13px', color: '#64748b' }}>
                    {product.category} / <strong>{product.subCategory || 'General'}</strong>
                </span>
            </div>

            {/* Main Product Hero Card */}
            <div
                style={{
                    background: '#ffffff',
                    borderRadius: '18px',
                    padding: '24px',
                    boxShadow: '0 8px 26px rgba(15, 23, 42, 0.06)',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '28px',
                    marginBottom: '26px',
                }}
            >
                <div style={{ position: 'relative', borderRadius: '14px', overflow: 'hidden', background: '#f8fafc', minHeight: '280px' }}>
                    <img
                        src={product.image}
                        alt={product.title}
                        style={{ width: '100%', height: '100%', maxHeight: '380px', objectFit: 'cover', display: 'block' }}
                    />
                    {product.promoTag && (
                        <span className="product-promo-badge">{product.promoTag}</span>
                    )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
                            <span className="product-card-rating">
                                ★ {Number(product.rating || 4.5).toFixed(1)} ({reviews.length} reviews)
                            </span>
                            <span className={`product-stock-tag ${isOutOfStock ? 'out' : ''}`}>
                                {isOutOfStock ? 'Out of Stock' : `${stock} units available`}
                            </span>
                        </div>

                        <h1 style={{ margin: '0 0 10px', fontSize: '26px', color: '#0f172a', lineHeight: 1.25 }}>
                            {product.title}
                        </h1>

                        <p style={{ margin: '0 0 18px', fontSize: '15px', color: '#475569', lineHeight: 1.6 }}>
                            {product.description}
                        </p>

                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '28px', fontWeight: 800, color: '#0f172a' }}>
                                ₹{Number(product.price).toLocaleString()}
                            </span>
                            {hasDiscount && (
                                <>
                                    <span style={{ fontSize: '16px', color: '#94a3b8', textDecoration: 'line-through' }}>
                                        ₹{Number(product.originalPrice).toLocaleString()}
                                    </span>
                                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#16a34a', background: '#dcfce7', padding: '3px 9px', borderRadius: '999px' }}>
                                        Save {discountPct}%
                                    </span>
                                </>
                            )}
                        </div>
                    </div>

                    <div>
                        {addedBanner && (
                            <div
                                role="status"
                                style={{
                                    background: '#dcfce7',
                                    color: '#166534',
                                    border: '1px solid #86efac',
                                    padding: '9px 12px',
                                    borderRadius: '9px',
                                    fontSize: '13.5px',
                                    fontWeight: 600,
                                    marginBottom: '12px',
                                }}
                            >
                                ✓ Added {qty} × {product.title} to your cart!
                            </div>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                            {!isOutOfStock && (
                                <div className="quantity-controls">
                                    <button
                                        type="button"
                                        className="qty-btn"
                                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                                    >
                                        -
                                    </button>
                                    <span className="qty-value">{qty}</span>
                                    <button
                                        type="button"
                                        className="qty-btn"
                                        onClick={() => setQty((q) => Math.min(stock, q + 1))}
                                    >
                                        +
                                    </button>
                                </div>
                            )}

                            <button
                                type="button"
                                disabled={isOutOfStock}
                                onClick={handleAddSelectedQty}
                                style={{
                                    flex: 1,
                                    minWidth: '180px',
                                    padding: '12px 20px',
                                    background: isOutOfStock
                                        ? '#cbd5e1'
                                        : 'linear-gradient(135deg, #2563eb, #7c3aed)',
                                    color: isOutOfStock ? '#475569' : '#ffffff',
                                    border: 'none',
                                    borderRadius: '11px',
                                    fontSize: '15px',
                                    fontWeight: 700,
                                    cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                                }}
                            >
                                {isOutOfStock ? 'Currently Out of Stock' : 'Add to Cart'}
                            </button>

                            <button
                                type="button"
                                onClick={() => onToggleWishlist && onToggleWishlist(product.id)}
                                style={{
                                    padding: '12px 16px',
                                    borderRadius: '11px',
                                    border: '1.5px solid #cbd5e1',
                                    background: isWishlisted ? '#fff1f2' : '#ffffff',
                                    color: isWishlisted ? '#be123c' : '#334155',
                                    fontSize: '14px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                }}
                            >
                                {isWishlisted ? '❤️ Saved' : '🤍 Save to Wishlist'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Customer Reviews Section */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '24px',
                    marginBottom: '28px',
                    alignItems: 'start',
                }}
            >
                <form
                    onSubmit={handleReviewSubmit}
                    style={{
                        background: '#ffffff',
                        borderRadius: '16px',
                        padding: '22px',
                        boxShadow: '0 6px 20px rgba(15, 23, 42, 0.05)',
                        borderTop: '4px solid #7c3aed',
                    }}
                >
                    <h2 style={{ margin: '0 0 12px', fontSize: '18px', color: '#0f172a' }}>
                        Write a Customer Review
                    </h2>

                    {reviewError && (
                        <div role="alert" style={{ background: '#fee2e2', color: '#b91c1c', padding: '8px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, marginBottom: '10px' }}>
                            {reviewError}
                        </div>
                    )}

                    {reviewSuccess && (
                        <div role="status" style={{ background: '#dcfce7', color: '#166534', padding: '8px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, marginBottom: '10px' }}>
                            {reviewSuccess}
                        </div>
                    )}

                    <div style={{ marginBottom: '12px' }}>
                        <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                            Your Rating
                        </label>
                        <div style={{ display: 'flex', gap: '6px' }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRatingInput(star)}
                                    style={{
                                        padding: '6px 12px',
                                        borderRadius: '8px',
                                        border: ratingInput === star ? '1.5px solid #2563eb' : '1px solid #cbd5e1',
                                        background: ratingInput === star ? '#eff6ff' : '#f8fafc',
                                        color: ratingInput >= star ? '#d97706' : '#64748b',
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                    }}
                                >
                                    {star} ★
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={{ marginBottom: '14px' }}>
                        <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                            Review Comment
                        </label>
                        <textarea
                            rows={3}
                            value={commentInput}
                            onChange={(e) => setCommentInput(e.target.value)}
                            placeholder="Share your experience with quality, fit, or delivery..."
                            style={{
                                width: '100%',
                                boxSizing: 'border-box',
                                padding: '10px 12px',
                                borderRadius: '9px',
                                border: '1.5px solid #cbd5e1',
                                fontSize: '13.5px',
                                fontFamily: 'inherit',
                                resize: 'vertical',
                            }}
                        />
                    </div>

                    <button
                        type="submit"
                        style={{
                            width: '100%',
                            padding: '10px 16px',
                            background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '10px',
                            fontSize: '14px',
                            fontWeight: 700,
                            cursor: 'pointer',
                        }}
                    >
                        Submit Review
                    </button>
                </form>

                <div
                    style={{
                        background: '#ffffff',
                        borderRadius: '16px',
                        padding: '22px',
                        boxShadow: '0 6px 20px rgba(15, 23, 42, 0.05)',
                    }}
                >
                    <h2 style={{ margin: '0 0 14px', fontSize: '18px', color: '#0f172a' }}>
                        Verified Reviews ({reviews.length})
                    </h2>

                    {reviews.length === 0 ? (
                        <p style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>
                            No reviews yet. Be the first to review this product!
                        </p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {reviews.map((rev) => (
                                <div
                                    key={rev.id}
                                    style={{
                                        padding: '12px 14px',
                                        borderRadius: '11px',
                                        background: '#f8fafc',
                                        border: '1px solid #e2e8f0',
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                        <strong style={{ fontSize: '14px', color: '#0f172a' }}>{rev.userName}</strong>
                                        <span style={{ fontSize: '12px', color: '#64748b' }}>{rev.date}</span>
                                    </div>
                                    <div style={{ color: '#d97706', fontSize: '13px', fontWeight: 700, marginBottom: '4px' }}>
                                        {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                                    </div>
                                    <p style={{ margin: 0, fontSize: '13.5px', color: '#334155', lineHeight: 1.45 }}>
                                        {rev.comment}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Related Products */}
            {relatedProducts.length > 0 && (
                <div>
                    <h2 style={{ margin: '0 0 14px', fontSize: '20px', color: '#0f172a' }}>
                        Related in {product.category}
                    </h2>
                    <div className="product-grid">
                        {relatedProducts.map((rel) => (
                            <ProductCard
                                key={rel.id}
                                product={rel}
                                addToCart={onAddToCart}
                                onOpenProduct={onOpenProduct}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}