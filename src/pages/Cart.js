import React from 'react';
import { Link } from 'react-router-dom';

function Cart({ cart, onUpdateQuantity, onRemoveItem, onClearCart }) {
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (cart.length === 0) {
    return (
      <div className="page-container">
        <h1>Your Cart</h1>
        <p className="empty-state">Your shopping cart is currently empty.</p>
        <Link to="/shop" className="primary-btn">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="page-container narrow">
      <div className="section-header">
        <h1>Your Cart</h1>
        <button type="button" className="link-btn" onClick={onClearCart}>
          Clear Cart
        </button>
      </div>

      <div className="cart-list">
        {cart.map((item) => (
          <div key={item.id} className="cart-item">
            <div>
              <h3>{item.name}</h3>
              <p>${item.price.toFixed(2)} each</p>
            </div>
            <div className="cart-controls">
              <button
                type="button"
                onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              >
                -
              </button>
              <span>{item.quantity}</span>
              <button
                type="button"
                onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              >
                +
              </button>
              <button
                type="button"
                className="remove-btn"
                onClick={() => onRemoveItem(item.id)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <h2>Total: ${total.toFixed(2)}</h2>
        <button
          type="button"
          className="primary-btn"
          onClick={() => {
            alert('Order placed successfully!');
            onClearCart();
          }}
        >
          Checkout
        </button>
      </div>
    </div>
  );
}

export default Cart;
