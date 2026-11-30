import React, { useState, useRef, useEffect } from 'react';
import './Navbar.css';

export default function Navbar({
  user,
  onLogout,
  cartCount = 0,
  wishlistCount = 0,
  searchQuery = '',
  onSearchChange,
  setSearchQuery,
  onSearch,
  onNavigate,
  currentPath = '/dashboard',
  hideSearch = false,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchInput = (value) => {
    if (typeof onSearchChange === 'function') {
      onSearchChange(value);
    } else if (typeof setSearchQuery === 'function') {
      setSearchQuery(value);
    } else if (typeof onSearch === 'function') {
      onSearch(value);
    }
  };

  const navigateSafe = (path) => {
    if (typeof onNavigate === 'function') {
      onNavigate(path);
    }
  };

  const logoutSafe = () => {
    if (typeof onLogout === 'function') {
      onLogout();
    }
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <header className="top-navbar">
      <button
        type="button"
        className="brand-logo"
        onClick={() => {
          handleSearchInput('');
          navigateSafe(user?.role === 'admin' ? '/admin' : '/dashboard');
        }}
        title="Go to Home"
      >
        <span className="brand-icon" aria-hidden="true">🛍️</span>
        <span>Globe Mart</span>
      </button>

      {!hideSearch && (
        <div className="nav-search">
          <input
            type="text"
            placeholder="Search products, categories, or deals..."
            value={searchQuery || ''}
            onChange={(e) => {
              const nextValue = e.target.value;
              handleSearchInput(nextValue);
              if (currentPath !== '/dashboard') {
                navigateSafe('/dashboard');
              }
            }}
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-search"
              onClick={() => handleSearchInput('')}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>
      )}

      <div className="nav-actions">
        {user?.role !== 'admin' && (
          <>
            <button
              type="button"
              className={`nav-pill-btn ${currentPath === '/wishlist' ? 'active' : ''}`}
              onClick={() => navigateSafe('/wishlist')}
            >
              <span>❤️ Wishlist</span>
              {wishlistCount > 0 && <span className="nav-badge">{wishlistCount}</span>}
            </button>

            <button
              type="button"
              className={`nav-pill-btn ${currentPath === '/cart' ? 'active' : ''}`}
              onClick={() => navigateSafe('/cart')}
            >
              <span>🛒 Cart</span>
              {cartCount > 0 && <span className="nav-badge">{cartCount}</span>}
            </button>
          </>
        )}

        <div className="profile-menu-wrap" ref={dropdownRef}>
          <button
            type="button"
            className="profile-trigger"
            onClick={() => setDropdownOpen((o) => !o)}
          >
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="profile-avatar-img" />
            ) : (
              <span className="profile-avatar-fallback">{userInitial}</span>
            )}
            <span className="profile-name">{user?.name || 'User'}</span>
            <span className="profile-caret">▾</span>
          </button>

          {dropdownOpen && (
            <div className="profile-dropdown">
              {user?.role !== 'admin' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      navigateSafe('/profile');
                    }}
                  >
                    👤 My Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      navigateSafe('/orders');
                    }}
                  >
                    📦 My Orders
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      navigateSafe('/wishlist');
                    }}
                  >
                    ❤️ My Wishlist ({wishlistCount})
                  </button>
                </>
              )}
              <button
                type="button"
                className="logout-item"
                onClick={() => {
                  setDropdownOpen(false);
                  logoutSafe();
                }}
              >
                🚪 Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}