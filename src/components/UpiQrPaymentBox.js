import React from 'react';

const MERCHANT_UPI_ID = 'ninamamanish45@okicici';
const MERCHANT_NAME = 'Globe Mart';

export default function UpiQrPaymentBox({
    amount = 0,
    orderRef = '',
    paymentStatus = 'Pending Verification',
    utrNumber = '',
    onStatusChange,
    onUtrChange,
}) {
    const numericAmount = Math.max(0, Number(amount) || 0).toFixed(2);
    const upiDeepLink = `upi://pay?pa=${encodeURIComponent(
        MERCHANT_UPI_ID
    )}&pn=${encodeURIComponent(MERCHANT_NAME)}&am=${numericAmount}&cu=INR&tn=${encodeURIComponent(
        orderRef || 'Globe Mart Order'
    )}`;

    const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
        upiDeepLink
    )}`;

    return (
        <div
            style={{
                marginTop: '12px',
                padding: '14px',
                borderRadius: '12px',
                background: '#f8fafc',
                border: '1.5px solid #cbd5e1',
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <strong style={{ fontSize: '13.5px', color: '#0f172a' }}>Scan &amp; Pay via UPI</strong>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#2563eb' }}>
                    ₹{Number(amount).toLocaleString()}
                </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: '#ffffff', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '12px' }}>
                <img
                    src={qrImageUrl}
                    alt={`UPI QR Code for ₹${numericAmount}`}
                    style={{ width: '164px', height: '164px', display: 'block', marginBottom: '8px' }}
                />
                <div style={{ fontSize: '12px', color: '#475569', textAlign: 'center' }}>
                    UPI ID: <strong>{MERCHANT_UPI_ID}</strong>
                </div>
                <a
                    href={upiDeepLink}
                    style={{
                        marginTop: '6px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        color: '#2563eb',
                        textDecoration: 'none',
                    }}
                >
                    Open in UPI App →
                </a>
            </div>

            <div style={{ marginBottom: '10px' }}>
                <label
                    htmlFor="upi-utr-input"
                    style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}
                >
                    12-Digit UTR / Transaction Ref (Optional)
                </label>
                <input
                    id="upi-utr-input"
                    type="text"
                    value={utrNumber}
                    onChange={(e) => onUtrChange && onUtrChange(e.target.value)}
                    placeholder="e.g. 432918273645"
                    style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: '1.5px solid #cbd5e1',
                        fontSize: '13px',
                    }}
                />
            </div>

            <div>
                <label
                    htmlFor="upi-status-select"
                    style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}
                >
                    Payment Confirmation Status
                </label>
                <select
                    id="upi-status-select"
                    value={paymentStatus}
                    onChange={(e) => onStatusChange && onStatusChange(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: '1.5px solid #cbd5e1',
                        fontSize: '13px',
                        fontWeight: 600,
                        background: '#ffffff',
                    }}
                >
                    <option value="Pending Verification">Pending Verification</option>
                    <option value="Paid - Confirmed">Paid - Confirmed</option>
                </select>
            </div>
        </div>
    );
}