export const CATEGORY_TREE = {
  "Men's Wear": ['Shirts', 'T-Shirts', 'Jeans'],
  "Women's Wear": ['Kurtis', 'Dresses', 'Tops'],
  "Kids' Wear": ['Sets', 'Frocks', 'Hoodies'],
  'Footwear & Accessories': ['Sneakers', 'Bags', 'Watches'],
  'Electronics & Gadgets': ['Audio', 'Wearables', 'Accessories'],
  'Home & Kitchen': ['Cookware', 'Decor', 'Storage'],
  'Grocery & Essentials': ['Staples', 'Beverages', 'Snacks'],
};

export const PROMO_TAGS = [
  'Best Seller',
  'Limited Deal',
  'New Arrival',
  'Top Rated',
];

export const makeProductImage = (
  title = 'Product',
  subCategory = 'Globe Mart',
  color = '2563eb'
) => {
  const safeTitle = String(title).slice(0, 24).replace(/[<>&"']/g, '');
  const safeSub = String(subCategory).slice(0, 22).replace(/[<>&"']/g, '');
  const bg = String(color).replace('#', '') || '2563eb';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#${bg}"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect width="400" height="300" fill="url(#g)"/>
    <text x="50%" y="46%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="22" font-weight="bold">${safeTitle}</text>
    <text x="50%" y="60%" dominant-baseline="middle" text-anchor="middle" fill="#cbd5e1" font-family="Arial, sans-serif" font-size="14">${safeSub}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

export const products = [
  {
    id: 1,
    title: 'Wireless Noise-Cancelling Headphones',
    category: 'Electronics & Gadgets',
    subCategory: 'Audio',
    price: 2999,
    originalPrice: 4499,
    stock: 20,
    rating: 4.7,
    promoTag: 'Best Seller',
    color: '2563eb',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
    description: 'High-quality bass with 20h battery life and active noise cancellation.',
  },
  {
    id: 2,
    title: 'Smart Fitness Watch Pro',
    category: 'Electronics & Gadgets',
    subCategory: 'Wearables',
    price: 4499,
    originalPrice: 5999,
    stock: 15,
    rating: 4.6,
    promoTag: 'Top Rated',
    color: '7c3aed',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
    description: 'Track your workouts, SpO2, sleep, and heart rate 24/7.',
  },
  {
    id: 3,
    title: 'Lightweight Mesh Running Shoes',
    category: 'Footwear & Accessories',
    subCategory: 'Sneakers',
    price: 1999,
    originalPrice: 2799,
    stock: 25,
    rating: 4.5,
    promoTag: 'Limited Deal',
    color: '059669',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    description: 'Breathable cushioning built for everyday running and training.',
  },
  {
    id: 4,
    title: 'Classic Slim-Fit Cotton Casual Shirt',
    category: "Men's Wear",
    subCategory: 'Shirts',
    price: 1199,
    originalPrice: 1699,
    stock: 30,
    rating: 4.4,
    promoTag: 'New Arrival',
    color: '1d4ed8',
    image: makeProductImage('Cotton Casual Shirt', "Men's Wear", '1d4ed8'),
    description: '100% breathable combed cotton shirt for office or weekend wear.',
  },
  {
    id: 5,
    title: 'Floral Embroidered Straight Kurti',
    category: "Women's Wear",
    subCategory: 'Kurtis',
    price: 1349,
    originalPrice: 1899,
    stock: 18,
    rating: 4.8,
    promoTag: 'Best Seller',
    color: 'be185d',
    image: makeProductImage('Embroidered Kurti', "Women's Wear", 'be185d'),
    description: 'Soft rayon-cotton blend kurti with delicate neck embroidery.',
  },
  {
    id: 6,
    title: 'Non-Stick Granite Cookware 3-Piece Set',
    category: 'Home & Kitchen',
    subCategory: 'Cookware',
    price: 2499,
    originalPrice: 3499,
    stock: 12,
    rating: 4.6,
    promoTag: 'Limited Deal',
    color: 'b45309',
    image: makeProductImage('Granite Cookware Set', 'Home & Kitchen', 'b45309'),
    description: 'PFOA-free induction-compatible frying pan, kadhai, and tawa.',
  },
];

export default products;