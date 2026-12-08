import React, { useState } from 'react';
import { loginUserInDb } from '../api';
import './Login.css';

const VALID_EMAIL = 'piyush@gmail.com';
const VALID_PASSWORD = 'Piyush@123';
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin@123';

export default function Login({ onLogin, onSwitchToRegister }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email.trim() || !password) {
            setError('Enter your email/username and password.');
            return;
        }

        const trimmedInput = email.trim().toLowerCase();

        if (
            (trimmedInput === ADMIN_USERNAME || trimmedInput === `${ADMIN_USERNAME}@gmail.com`) &&
            password === ADMIN_PASSWORD
        ) {
            setError('');
            sessionStorage.setItem('currentUserEmail', 'admin@globemart.local');
            sessionStorage.setItem('currentUserRole', 'admin');
            onLogin({
                name: 'Admin',
                email: 'admin@globemart.local',
                role: 'admin',
                address: '',
                avatar: '',
            });
            return;
        }

        if (trimmedInput === VALID_EMAIL && password === VALID_PASSWORD) {
            setError('');
            sessionStorage.setItem('currentUserEmail', trimmedInput);
            sessionStorage.setItem('currentUserRole', 'user');
            onLogin({
                name: 'Piyush',
                email: trimmedInput,
                role: 'user',
                address: '',
                avatar: '',
            });
            return;
        }

        // PostgreSQL ડેટાબેઝમાંથી રજિસ્ટર્ડ યુઝર લોગિન ચેક કરો
        try {
            setLoading(true);
            setError('');
            const dbUser = await loginUserInDb({
                email: trimmedInput,
                password,
            });

            sessionStorage.setItem('currentUserEmail', dbUser.email);
            sessionStorage.setItem('currentUserRole', dbUser.role || 'user');
            onLogin({
                name: dbUser.full_name,
                email: dbUser.email,
                role: dbUser.role || 'user',
                address: '',
                avatar: '',
            });
        } catch (err) {
            setError(err.message || 'Email/username or password is incorrect. Try again.');
            setPassword('');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-bg-grid" aria-hidden="true" />
            <div className="login-orb login-orb-1" aria-hidden="true" />
            <div className="login-orb login-orb-2" aria-hidden="true" />
            <div className="login-orb login-orb-3" aria-hidden="true" />

            <div className="login-brand-header">
                <div className="login-brand-logo">
                    <span className="login-brand-icon" aria-hidden="true">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                            <line x1="3" y1="6" x2="21" y2="6" />
                            <path d="M16 10a4 4 0 0 1-8 0" />
                        </svg>
                    </span>
                    <span>Globe Mart</span>
                </div>
                <svg className="login-brand-smile" viewBox="0 0 120 18" fill="none" aria-hidden="true">
                    <path d="M8 4C38 16 82 16 112 4" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
                    <path d="M104 2L113 4L108 12" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </div>

            <form className="login-card" onSubmit={handleSubmit} noValidate>
                <span className="login-card-badge">Secure Member &amp; Admin Access</span>
                <h1 className="login-title">Sign in</h1>
                <p className="login-sub">
                    Access your orders, wishlist, personalized deals, or admin panel.
                </p>

                {error && (
                    <div className="login-error" role="alert">
                        <span>{error}</span>
                    </div>
                )}

                <div className="field-group">
                    <label htmlFor="email">Email or Username</label>
                    <div className="input-wrapper">
                        <span className="input-icon" aria-hidden="true">@</span>
                        <input
                            id="email"
                            type="text"
                            autoComplete="username"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="piyush@gmail.com or admin"
                        />
                    </div>
                </div>

                <div className="field-group">
                    <label htmlFor="password">Password</label>
                    <div className="input-wrapper password-row">
                        <span className="input-icon" aria-hidden="true">🔒</span>
                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                        />
                        <button
                            type="button"
                            className="toggle"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            onClick={() => setShowPassword((s) => !s)}
                        >
                            {showPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>
                </div>

                <button type="submit" className="login-btn" disabled={loading}>
                    <span>{loading ? 'Signing in...' : 'Sign in'}</span>
                </button>

                <p className="login-terms">
                    By continuing, you agree to Globe Mart&apos;s Conditions of Use and Privacy Notice.
                </p>

                <div className="login-divider">
                    <span>New to Globe Mart?</span>
                </div>

                <button
                    type="button"
                    className="register-switch-btn"
                    onClick={onSwitchToRegister}
                >
                    Create your Globe Mart account
                </button>
            </form>
        </div>
    );
}