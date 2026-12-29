const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();
const db = require('./db');

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(helmet());
app.use(
    cors({
        origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
    })
);
app.use(express.json());

function formatProductRow(row) {
    return {
        id: row.id,
        title: row.title,
        category: row.category,
        subCategory: row.sub_category,
        price: Number(row.price),
        originalPrice: row.original_price ? Number(row.original_price) : null,
        stock: Number(row.stock),
        rating: Number(row.rating || 4.5),
        promoTag: row.promo_tag || '',
        color: row.color || '2563eb',
        image: row.image,
        description: row.description || '',
    };
}

// Health check
app.get('/api/health', async (req, res) => {
    try {
        const result = await db.query(
            'SELECT NOW() AS server_time, current_database() AS db_name'
        );
        res.json({
            status: 'connected',
            database: result.rows[0].db_name,
            serverTime: result.rows[0].server_time,
        });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
});

// ==================== PRODUCTS ====================
app.get('/api/products', async (req, res) => {
    try {
        const search = (req.query.search || '').trim();
        const category = (req.query.category || '').trim();

        const conditions = [];
        const params = [];

        if (category && category !== 'All') {
            params.push(category);
            conditions.push(`category = $${params.length}`);
        }
        if (search) {
            params.push(`%${search}%`);
            conditions.push(
                `(title ILIKE $${params.length} OR category ILIKE $${params.length} OR sub_category ILIKE $${params.length} OR description ILIKE $${params.length})`
            );
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        const result = await db.query(
            `SELECT * FROM products ${whereClause} ORDER BY category ASC, id ASC`,
            params
        );
        return res.json(result.rows.map(formatProductRow));
    } catch (err) {
        console.error('GET /api/products error:', err.message);
        return res.status(500).json({ error: 'Failed to load products' });
    }
});

// ==================== CART (DATABASE) ====================
// Get user's cart items with full product details
app.get('/api/cart', async (req, res) => {
    try {
        const email = (req.query.email || 'customer@globemart.local').trim();
        const result = await db.query(
            `SELECT c.id AS cart_id, c.quantity, p.*
       FROM cart_items c
       JOIN products p ON p.id = c.product_id
       WHERE c.user_email = $1
       ORDER BY c.created_at DESC`,
            [email]
        );

        const items = result.rows.map((row) => ({
            ...formatProductRow(row),
            cartId: row.cart_id,
            quantity: Number(row.quantity),
        }));

        return res.json(items);
    } catch (err) {
        console.error('GET /api/cart error:', err.message);
        return res.status(500).json({ error: 'Failed to load cart' });
    }
});

// Add or increment product in cart
app.post('/api/cart', async (req, res) => {
    try {
        const {
            userEmail = 'customer@globemart.local',
            productId,
            quantity = 1,
        } = req.body;

        if (!productId) {
            return res.status(400).json({ error: 'productId is required' });
        }

        await db.query(
            `INSERT INTO cart_items (user_email, product_id, quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_email, product_id)
       DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity`,
            [userEmail, Number(productId), Math.max(1, Number(quantity))]
        );

        const updated = await db.query(
            `SELECT c.id AS cart_id, c.quantity, p.*
       FROM cart_items c
       JOIN products p ON p.id = c.product_id
       WHERE c.user_email = $1
       ORDER BY c.created_at DESC`,
            [userEmail]
        );

        return res.status(201).json(
            updated.rows.map((row) => ({
                ...formatProductRow(row),
                cartId: row.cart_id,
                quantity: Number(row.quantity),
            }))
        );
    } catch (err) {
        console.error('POST /api/cart error:', err.message);
        return res.status(500).json({ error: 'Failed to add item to cart' });
    }
});

// Update quantity of an item in cart
app.put('/api/cart/:productId', async (req, res) => {
    try {
        const { productId } = req.params;
        const { userEmail = 'customer@globemart.local', quantity } = req.body;
        const qty = Number(quantity);

        if (qty <= 0) {
            await db.query(
                'DELETE FROM cart_items WHERE user_email = $1 AND product_id = $2',
                [userEmail, Number(productId)]
            );
        } else {
            await db.query(
                'UPDATE cart_items SET quantity = $1 WHERE user_email = $2 AND product_id = $3',
                [qty, userEmail, Number(productId)]
            );
        }

        return res.json({ success: true });
    } catch (err) {
        console.error('PUT /api/cart error:', err.message);
        return res.status(500).json({ error: 'Failed to update cart quantity' });
    }
});

// Remove single item from cart
app.delete('/api/cart/:productId', async (req, res) => {
    try {
        const { productId } = req.params;
        const userEmail = (req.query.email || 'customer@globemart.local').trim();
        await db.query(
            'DELETE FROM cart_items WHERE user_email = $1 AND product_id = $2',
            [userEmail, Number(productId)]
        );
        return res.json({ success: true });
    } catch (err) {
        console.error('DELETE /api/cart error:', err.message);
        return res.status(500).json({ error: 'Failed to remove item from cart' });
    }
});

// Clear entire cart for user
app.delete('/api/cart', async (req, res) => {
    try {
        const userEmail = (req.query.email || 'customer@globemart.local').trim();
        await db.query('DELETE FROM cart_items WHERE user_email = $1', [userEmail]);
        return res.json({ success: true });
    } catch (err) {
        console.error('DELETE /api/cart error:', err.message);
        return res.status(500).json({ error: 'Failed to clear cart' });
    }
});

// ==================== ORDERS (DATABASE) ====================
// Get all orders for user
app.get('/api/orders', async (req, res) => {
    try {
        const email = (req.query.email || '').trim();
        const result = email
            ? await db.query(
                'SELECT * FROM orders WHERE customer_email = $1 ORDER BY created_at DESC',
                [email]
            )
            : await db.query('SELECT * FROM orders ORDER BY created_at DESC');

        const orders = result.rows.map((row) => ({
            id: row.order_code,
            customerName: row.customer_name,
            customerEmail: row.customer_email,
            total: Number(row.total),
            status: row.status,
            items: Array.isArray(row.items) ? row.items : [],
            date: new Date(row.created_at).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            }),
        }));

        return res.json(orders);
    } catch (err) {
        console.error('GET /api/orders error:', err.message);
        return res.status(500).json({ error: 'Failed to load orders' });
    }
});

// Place new order & clear user's cart in PostgreSQL
app.post('/api/orders', async (req, res) => {
    try {
        const { id, customerName, customerEmail, total, status, items } = req.body;
        const orderCode = id || `GM-${Date.now()}`;
        const email = customerEmail || 'customer@globemart.local';

        const result = await db.query(
            `INSERT INTO orders (order_code, customer_name, customer_email, total, status, items)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb)
       RETURNING *`,
            [
                orderCode,
                customerName || 'Customer',
                email,
                Number(total || 0),
                status || 'Confirmed',
                JSON.stringify(items || []),
            ]
        );

        // Clear cart in database after order is placed
        await db.query('DELETE FROM cart_items WHERE user_email = $1', [email]);

        const row = result.rows[0];
        return res.status(201).json({
            id: row.order_code,
            customerName: row.customer_name,
            customerEmail: row.customer_email,
            total: Number(row.total),
            status: row.status,
            items: row.items,
            date: new Date(row.created_at).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            }),
        });
    } catch (err) {
        console.error('POST /api/orders error:', err.message);
        return res.status(500).json({ error: 'Failed to save order' });
    }
});

app.listen(PORT, () => {
    console.log(`Globe Mart API running on http://localhost:${PORT}`);
});