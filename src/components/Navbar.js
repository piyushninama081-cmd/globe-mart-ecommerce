import React, { useState, useEffect, useRef } from 'react';
import './Navbar.css';

const INACTIVITY_SECONDS = 60;
const INACTIVITY_MS = INACTIVITY_SECONDS * 1000;

export default function Navbar({
  user,
  onLogout,
  cartCount = 0,
  wishlistCount = 0,
  searchQuery = '',
  onSearchChange,
  onNavigate,
  currentPath = '/dashboard',
}) {
  const [secondsLeft, setSecondsLeft] = useState(INACTIVITY_SECONDS);
  // Single source of truth for BOTH the visible clock and the auto-logout trigger
  const deadlineRef = useRef(Date.now() + INACTIVITY_MS);
  const lastResetRef = useRef(0);
  const hasLoggedOutRef = useRef(false);

  useEffect(() => {
    hasLoggedOutRef.current = false;
    deadlineRef.current = Date.now() + INACTIVITY_MS;
    setSecondsLeft(INACTIVITY_SECONDS);

    const resetBothTimers = () => {
      if (hasLoggedOutRef.current) return;
      const now = Date.now();
      // Throttle rapid mousemove/scroll events slightly for smooth performance
      if (now - lastResetRef.current < 250) return;

      lastResetRef.current = now;
      deadlineRef.current = now + INACTIVITY_MS;
      setSecondsLeft(INACTIVITY_SECONDS);
    };

    const activityEvents = [
      'mousemove',
      'mousedown',
      'mouseup',
      'drag',
      'dragstart',
      'scroll',
      'wheel',
      'keydown',
      'keyup',
      'touchstart',
      'touchmove',
      'click',
      'pointermove',
    ];

    activityEvents.forEach((evt) => {
      window.addEventListener(evt, resetBothTimers, { passive: true, capture: true });
    });

    const intervalId = setInterval(() => {
      const remainingMs = deadlineRef.current - Date.now();
      const remainingSec = Math.max(0, Math.ceil(remainingMs / 1000));

      setSecondsLeft(remainingSec);

      if (remainingMs <= 0 && !hasLoggedOutRef.current) {
        hasLoggedOutRef.current = true;
        clearInterval(intervalId);
        if (onLogout) onLogout();
      }
    }, 1000);

    return () => {
      clearInterval(intervalId);
      activityEvents.forEach((evt) => {
        window.removeEventListener(evt, resetBothTimers, { capture: true });
      });
    };
  }, [onLogout]);

  const isWarning = secondsLeft <= 15;

  return (
    <header
      className="navbar"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        width: '100%',
        background: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        padding: '12px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        boxSizing: 'border-box',
        flexWrap: 'wrap',
      }}
    >
      {/* Brand Logo */}
      <button
        type="button"
        onClick={() => onNavigate && onNavigate('/dashboard')}
        style={{
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: 0,
        }}
      >
        <span
          style={{
            fontSize: '20px',
            fontWeight: 800,
            background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Globe Mart
        </span>
      </button>

      {/* Search Bar */}
      <div style={{ flex: 1, minWidth: '200px', maxWidth: '460px' }}>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
          placeholder="Search products, categories..."
          aria-label="Search products"
          style={{
            width: '100%',
            padding: '9px 14px',
            borderRadius: '10px',
            border: '1.5px solid #cbd5e1',
            fontSize: '13.5px',
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Right Actions + Synced Auto-Logout Timer */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div
          title="Both this countdown and the auto-logout reset to 60s on any activity"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '7px 12px',
            borderRadius: '999px',
            fontSize: '12.5px',
            fontWeight: 700,
            background: isWarning ? '#fee2e2' : '#eff6ff',
            color: isWarning ? '#b91c1c' : '#1d4ed8',
            border: isWarning ? '1px solid #fca5a5' : '1px solid #bfdbfe',
            fontVariantNumeric: 'tabular-nums',
            transition: 'all 0.2s ease',
          }}
        >
          <span role="img" aria-label="timer">
            ⏱
          </span>
          <span>Auto logout: {secondsLeft}s</span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate && onNavigate('/wishlist')}
          style={{
            padding: '8px 12px',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
            background: currentPath === '/wishlist' ? '#fdf2f8' : '#f8fafc',
            color: '#0f172a',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          ❤️ {wishlistCount}
        </button>

        <button
          type="button"
          onClick={() => onNavigate && onNavigate('/cart')}
          style={{
            padding: '8px 12px',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
            background: currentPath === '/cart' ? '#eff6ff' : '#f8fafc',
            color: '#0f172a',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          🛒 {cartCount}
        </button>

        <button
          type="button"
          onClick={() => onNavigate && onNavigate('/orders')}
          style={{
            padding: '8px 12px',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
            background: currentPath === '/orders' ? '#eff6ff' : '#f8fafc',
            color: '#0f172a',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          📦 Orders
        </button>

        {user?.name && (
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
            Hi, {user.name}
          </span>
        )}

        <button
          type="button"
          onClick={onLogout}
          style={{
            padding: '8px 14px',
            borderRadius: '10px',
            border: 'none',
            background: '#0f172a',
            color: '#ffffff',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Logout
        </button>
      </div>
    </header>
  );
}