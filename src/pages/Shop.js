import React, { useState } from 'react';
import ProductCard from '../components/ProductCard';

function Shop({ products, searchQuery, onClearSearch, onAddToCart }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', ...new Set(products.map((p) => p.category))];

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === 'All' || product.category === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="page-container">
      <div className="section-header">
        <h1>Shop</h1>
        {searchQuery && (
          <div className="search-filter-status">
            <span>
              Showing results for <strong>"{searchQuery}"</strong>
            </span>
            <button type="button" className="link-btn" onClick={onClearSearch}>
              Clear
            </button>
          </div>
        )}
      </div>

      <div className="category-pills">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={`pill-btn ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {filteredProducts.length === 0 ? (
        <p className="empty-state">No products matched your filter criteria.</p>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Shop;
