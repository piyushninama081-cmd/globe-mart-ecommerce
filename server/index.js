const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000' }));
app.use(express.json());

app.get('/api/health', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW() AS server_time');
        res.json({ status: 'ok', dbTime: result.rows[0].server_time });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
});

app.get('/api/products', async (req, res) => {
    try {
        const result = await pool.query(`
      SELECT id, title, category, sub_category, price::float AS price,
             original_price::float AS original_price, stock,
             rating::float AS rating, promo_tag, color, image, description
      FROM products
      ORDER BY id ASC
    `);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to load products' });
    }
});

app.post('/api/products', async (req, res) => {
    const {
        title, category, sub_category, price, original_price = null,
        stock = 0, rating = 4.5, promo_tag = '', color = '2563eb', image, description = ''
    } = req.body;

    try {
        const result = await pool.query(
            `INSERT INTO products
       (title, category, sub_category, price, original_price, stock, rating, promo_tag, color, image, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
            [title, category, sub_category, price, original_price, stock, rating, promo_tag, color, image, description]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Failed to add product' });
    }
});

app.post('/api/orders', async (req, res) => {
    const { customer_name, customer_email, total, items } = req.body;
    const orderCode = `ORD-${Date.now()}`;
    try {
        const result = await pool.query(
            `INSERT INTO orders (order_code, customer_name, customer_email, total, items)
       VALUES ($1, $2, $3, $4, $5::jsonb)
       RETURNING *`,
            [orderCode, customer_name, customer_email, total, JSON.stringify(items)]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Failed to save order' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});