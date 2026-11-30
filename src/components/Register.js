import React, { useState } from 'react';
import './Login.css';

export default function Register({ onSwitchToLogin }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [address, setAddress] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleRegister = (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!name.trim() || !email.trim() || !password) {
            setError('Please fill in your name, email, and password.');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        const normalizedEmail = email.trim().toLowerCase();

        try {
            const existingUsers =
                JSON.parse(localStorage.getItem('storeRegisteredUsers')) || [];
            if (
                normalizedEmail === 'piyush@gmail.com' ||
                existingUsers.some((u) => u.email.toLowerCase() === normalizedEmail)
            ) {
                setError('An account with this email already exists. Please sign in.');
                return;
            }

            const nextUsers = [
                ...existingUsers,
                {
                    name: name.trim(),
                    email: normalizedEmail,
                    password,
                    address: address.trim(),
                    avatar: '',
                },
            ];
            localStorage.setItem('storeRegisteredUsers', JSON.stringify(nextUsers));
            setSuccess('Account created! Redirecting to Sign In...');
            setTimeout(() => {
                if (onSwitchToLogin) onSwitchToLogin();
            }, 900);
        } catch {
            setError('Unable to save account in browser storage.');
        }
    };

    return (
        <div className="login-page">
            <div className="login-bg-grid" aria-hidden="true" />
            <div className="login-orb login-orb-1" aria-hidden="true" />
            <div className="login-orb login-orb-2" aria-hidden="true" />

            <div className="login-brand-header">
                <div className="login-brand-logo">
                    <span className="login-brand-icon" aria-hidden="true">🛍️</span>
                    <span>Globe Mart</span>
                </div>
            </div>

            <form className="login-card" onSubmit={handleRegister} noValidate>
                <span className="login-card-badge">Create New Account</span>
                <h1 className="login-title">Register</h1>
                <p className="login-sub">
                    Join Globe Mart to track orders, save wishlist items, and unlock promo codes.
                </p>

                {error && (
                    <div className="login-error" role="alert">
                        <span>{error}</span>
                    </div>
                )}

                {success && (
                    <div
                        role="status"
                        style={{
                            background: '#dcfce7',
                            color: '#166534',
                            border: '1px solid #86efac',
                            padding: '11px 14px',
                            borderRadius: '12px',
                            fontSize: '13.5px',
                            fontWeight: 600,
                            marginBottom: '14px',
                        }}
                    >
                        {success}
                    </div>
                )}

                <div className="field-group">
                    <label htmlFor="reg-name">Full Name</label>
                    <div className="input-wrapper">
                        <span className="input-icon" aria-hidden="true">👤</span>
                        <input
                            id="reg-name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your full name"
                        />
                    </div>
                </div>

                <div className="field-group">
                    <label htmlFor="reg-email">Email Address</label>
                    <div className="input-wrapper">
                        <span className="input-icon" aria-hidden="true">@</span>
                        <input
                            id="reg-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                        />
                    </div>
                </div>

                <div className="field-group">
                    <label htmlFor="reg-password">Password</label>
                    <div className="input-wrapper">
                        <span className="input-icon" aria-hidden="true">🔒</span>
                        <input
                            id="reg-password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Create a password (min 6 chars)"
                        />
                    </div>
                </div>

                <div className="field-group">
                    <label htmlFor="reg-address">Delivery Address (Optional)</label>
                    <div className="input-wrapper">
                        <span className="input-icon" aria-hidden="true">📍</span>
                        <input
                            id="reg-address"
                            type="text"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="City, State, PIN Code"
                        />
                    </div>
                </div>

                <button type="submit" className="login-btn">
                    Create Account
                </button>

                <div className="login-divider">
                    <span>Already have an account?</span>
                </div>

                <button
                    type="button"
                    className="register-switch-btn"
                    onClick={onSwitchToLogin}
                >
                    Back to Sign In
                </button>
            </form>
        </div>
    );
}