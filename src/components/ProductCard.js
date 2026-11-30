import React from 'react';
import { makeProductImage } from '../data/products';

export default function ProductCard({
  product,
  cartQty = 0,
  isWishlisted = false,
  onAddToCart,
  onUpdateCartQty,
  onToggleWishlist,
  onNavigate,
}) {
  if (!product) return null;

  const title = product.title || product.name || 'Product';
  const fallbackSrc = makeProductImage(
    title,
    product.subCategory || product.category || 'Globe Mart',
    product.color || '2563eb'
  );

  const imageSrc = product.image || fallbackSrc;

  const price = Number(product.price || 0);
  const originalPrice = Number(product.originalPrice || 0);
  const discountPct =
    originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  return (
    <article
      style={{
        background: '#ffffff',
        borderRadius: '16px',
        border: '1px solid rgba(99, 102, 241, 0.14)',
        boxShadow: '0 8px 22px rgba(15, 23, 42, 0.06)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      }}
    >
      <div>
        <div
          onClick={() => onNavigate && onNavigate(`/product/${product.id}`)}
          style={{
            position: 'relative',
            width: '100%',
            height: '185px',
            backgroundColor: '#0f172a',
            cursor: 'pointer',
            overflow: 'hidden',
          }}
        >
          <img
            src={imageSrc}
            alt={title}
            loading="lazy"
            onError={(e) => {
              if (e.currentTarget.src !== fallbackSrc) {
                e.currentTarget.src = fallbackSrc;
              }
            }}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />

          {product.promoTag && (
            <span
              style={{
                position: 'absolute',
                top: '10px',
                left: '10px',
                padding: '4px 10px',
                borderRadius: '999px',
                fontSize: '11px',
                fontWeight: 700,
                background: 'rgba(15, 23, 42, 0.85)',
                color: '#ffffff',
              }}
            >
              {product.promoTag}
            </span>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onToggleWishlist) onToggleWishlist(product);
            }}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              border: 'none',
              background: '#ffffff',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.16)',
              cursor: 'pointer',
              fontSize: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {isWishlisted ? '❤️' : '🤍'}
          </button>
        </div>

        <div style={{ padding: '14px 16px 8px' }}>
          <div
            style={{
              fontSize: '11.5px',
              fontWeight: 700,
              color: '#6366f1',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              marginBottom: '4px',
            }}
          >
            {product.category}
            {product.subCategory ? ` • ${product.subCategory}` : ''}
          </div>

          <h3
            onClick={() => onNavigate && onNavigate(`/product/${product.id}`)}
            style={{
              margin: '0 0 6px',
              fontSize: '15px',
              fontWeight: 700,
              color: '#0f172a',
              lineHeight: 1.35,
              cursor: 'pointer',
            }}
          >
            {title}
          </h3>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px',
              fontSize: '12.5px',
              color: '#475569',
            }}
          >
            <span
              style={{
                background: '#fef3c7',
                color: '#92400e',
                fontWeight: 700,
                padding: '2px 7px',
                borderRadius: '6px',
              }}
            >
              ★ {product.rating || 4.5}
            </span>
            <span>
              {Number(product.stock) > 0
                ? `${product.stock} in stock`
                : 'Out of stock'}
            </span>
          </div>
        </div>
      </div>

      <div style={{ padding: '0 16px 16px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: '8px',
            marginBottom: '12px',
          }}
        >
          <span style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
            ₹{price.toLocaleString()}
          </span>
          {originalPrice > price && (
            <>
              <span
                style={{
                  fontSize: '13px',
                  color: '#94a3b8',
                  textDecoration: 'line-through',
                }}
              >
                ₹{originalPrice.toLocaleString()}
              </span>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#16a34a',
                }}
              >
                {discountPct}% OFF
              </span>
            </>
          )}
        </div>

        {cartQty > 0 ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
            }}
          >
            <div className="quantity-controls">
              <button
                type="button"
                className="qty-btn"
                onClick={() => onUpdateCartQty && onUpdateCartQty(product.id, cartQty - 1)}
              >
                −
              </button>
              <span className="qty-value">{cartQty}</span>
              <button
                type="button"
                className="qty-btn"
                onClick={() => onUpdateCartQty && onUpdateCartQty(product.id, cartQty + 1)}
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/cart')}
              style={{
                padding: '8px 12px',
                borderRadius: '9px',
                border: '1.5px solid #2563eb',
                background: '#eff6ff',
                color: '#2563eb',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Go to Cart
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={Number(product.stock) <= 0}
            onClick={() => onAddToCart && onAddToCart(product, 1)}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: '11px',
              border: 'none',
              background:
                Number(product.stock) > 0
                  ? 'linear-gradient(135deg, #2563eb, #7c3aed)'
                  : '#cbd5e1',
              color: '#ffffff',
              fontSize: '13.5px',
              fontWeight: 700,
              cursor: Number(product.stock) > 0 ? 'pointer' : 'not-allowed',
            }}
          >
            {Number(product.stock) > 0 ? '🛒 Add to Cart' : 'Out of Stock'}
          </button>
        )}
      </div>
    </article>
  );
}