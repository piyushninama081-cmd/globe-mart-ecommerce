import fs from 'fs';
import { products } from './src/data/products.js';

const escapeSql = (val) => {
  if (val === null || val === undefined) return 'NULL';
  return `'${String(val).replace(/'/g, "''")}'`;
};

const lines = [
  'TRUNCATE TABLE products RESTART IDENTITY CASCADE;',
  '',
];

for (const p of products) {
  const title = p.title || 'Product';
  const category = p.category || 'General';
  const subCategory = p.subCategory || 'General';
  const price = Number(p.price || 0);
  const originalPrice = p.originalPrice ? Number(p.originalPrice) : 'NULL';
  const stock = Number(p.stock || 0);
  const rating = Number(p.rating || 4.5);
  const promoTag = p.promoTag || '';
  const color = p.color || '2563eb';
  const image = p.image || '';
  const description = p.description || '';

  lines.push(
    `INSERT INTO products (title, category, sub_category, price, original_price, stock, rating, promo_tag, color, image, description) VALUES (` +
      `${escapeSql(title)}, ${escapeSql(category)}, ${escapeSql(subCategory)}, ${price}, ${originalPrice}, ${stock}, ${rating}, ${escapeSql(promoTag)}, ${escapeSql(color)}, ${escapeSql(image)}, ${escapeSql(description)}` +
      `);`
  );
}

lines.push('');
lines.push('SELECT COUNT(*) AS total_products FROM products;');

fs.writeFileSync('seed_exact_products.sql', lines.join('\n'), 'utf8');
console.log(`Done! Exported ${products.length} exact products to seed_exact_products.sql`);