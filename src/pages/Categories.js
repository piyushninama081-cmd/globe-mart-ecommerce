import React from 'react';
import ProductCard from '../components/ProductCard';

function Categories({ products, onAddToCart }) {
  const grouped = products.reduce((acc, product) => {
    if (!acc[product.category]) {
      acc[product.category] = [];
    }
    acc[product.category].push(product);
    return acc;
  }, {});

  return (
    <div className="page-container">
      <h1>Shop by Category</h1>
      {Object.entries(grouped).map(([category, items]) => (
        <section key={category} className="category-section">
          <h2>{category}</h2>
          <div className="product-grid">
            {items.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default Categories;
