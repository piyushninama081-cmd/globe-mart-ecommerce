import React from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';

function Home({ products, onAddToCart }) {
  const featured = products.slice(0, 3);

  return (
    <div className="page-container">
      <section className="hero-banner">
        <h1>Welcome to Ecomarce</h1>
        <p>Curated everyday essentials, electronics, and apparel delivered to your door.</p>
        <Link to="/shop" className="primary-btn">
          Browse All Products
        </Link>
      </section>

      <section>
        <div className="section-header">
          <h2>Featured Products</h2>
          <Link to="/shop">View all &rarr;</Link>
        </div>
        <div className="product-grid">
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;
