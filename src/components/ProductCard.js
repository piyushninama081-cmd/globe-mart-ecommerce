import React, { useState } from 'react';
import './ProductCard.css';

export default function ProductCard({
  product,
  addToCart,
  isWishlisted = false,
  onToggleWishlist,
  onOpenProduct,
}) {
  const [justAdded, setJustAdded] = useState(false);

  const stock = Number(product.stock ?? 0);
  const isOutOfStock = stock <= 0;
  const hasDiscount =
    product.originalPrice && Number(product.originalPrice) > Number(product.price);
  const discountPct = hasDiscount
    ? Math.round(
      ((Number(product.originalPrice) - Number(product.price)) /
        Number(product.originalPrice)) *
      100
    )
    : 0;

  const handleAdd = () => {
    if (isOutOfStock || !addToCart) return;
    const ok = addToCart(product);
    if (ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1100);
    }
  };

  return (
    <article className="product-card">
      <div
        className="product-card-media"
        onClick={() => onOpenProduct && onOpenProduct(product.id)}
      >
        <img
          src={product.image}
          alt={product.title}
          className="product-card-img"
        />
        {product.promoTag && (
          <span className="product-promo-badge">{product.promoTag}</span>
        )}
        {onToggleWishlist && (
          <button
            type="button"
            className={`wishlist-heart-btn ${isWishlisted ? 'active' : ''}`}
            aria-label={
              isWishlisted
                ? `Remove ${product.title} from wishlist`
                : `Add ${product.title} to wishlist`
            }
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
          >
            {isWishlisted ? '❤️' : '🤍'}
          </button>
        )}
      </div>

      <div className="product-card-body">
        <div className="product-card-meta-top">
          <span className="product-card-category">
            {product.subCategory || product.category}
          </span>
          <span className="product-card-rating">
            ★ {Number(product.rating || 4.5).toFixed(1)}
          </span>
        </div>

        <h3
          className="product-card-title"
          onClick={() => onOpenProduct && onOpenProduct(product.id)}
        >
          {product.title}
        </h3>

        <p className="product-card-desc">{product.description}</p>

        <div className="product-card-price-row">
          <div className="product-price-group">
            <span className="product-price-current">
              ₹{Number(product.price).toLocaleString()}
            </span>
            {hasDiscount && (
              <>
                <span className="product-price-original">
                  ₹{Number(product.originalPrice).toLocaleString()}
                </span>
                <span className="product-discount-pill">{discountPct}% off</span>
              </>
            )}
          </div>

          <span className={`product-stock-tag ${isOutOfStock ? 'out' : ''}`}>
            {isOutOfStock ? 'Out of stock' : `${stock} in stock`}
          </span>
        </div>

        <div className="product-card-actions">
          <button
            type="button"
            disabled={isOutOfStock}
            className={`add-to-cart-btn ${justAdded ? 'added' : ''}`}
            onClick={handleAdd}
          >
            {isOutOfStock
              ? 'Sold Out'
              : justAdded
                ? '✓ Added'
                : '+ Add to Cart'}
          </button>
          {onOpenProduct && (
            <button
              type="button"
              className="view-detail-btn"
              onClick={() => onOpenProduct(product.id)}
            >
              Details
            </button>
          )}
        </div>
      </div>
    </article>
  );
}