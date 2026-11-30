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
  const safeTitle = String(title)
    .slice(0, 26)
    .replace(/[<>&"']/g, '');
  const safeSub = String(subCategory)
    .slice(0, 24)
    .replace(/[<>&"']/g, '');
  const bg = String(color).replace(/[^a-fA-F0-9]/g, '') || '2563eb';

  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">',
    '<defs>',
    '<linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">',
    `<stop offset="0%" stop-color="#${bg}"/>`,
    '<stop offset="100%" stop-color="#0f172a"/>',
    '</linearGradient>',
    '</defs>',
    '<rect width="400" height="300" fill="url(#bgGrad)"/>',
    `<text x="200" y="142" text-anchor="middle" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="bold">${safeTitle}</text>`,
    `<text x="200" y="175" text-anchor="middle" fill="#e2e8f0" font-family="Arial, Helvetica, sans-serif" font-size="14">${safeSub}</text>`,
    '</svg>',
  ].join('');

  const encoded = encodeURIComponent(svg).replace(/#/g, '%23');
  return `data:image/svg+xml;utf8,${encoded}`;
};

const SUBCATEGORY_PHOTOS = {
  Shirts: [
    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=500&q=80',
  ],
  'T-Shirts': [
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=500&q=80',
  ],
  Jeans: [
    'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=500&q=80',
  ],
  Kurtis: [
    'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=500&q=80',
  ],
  Dresses: [
    'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=500&q=80',
  ],
  Tops: [
    'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=500&q=80',
  ],
  Sets: [
    'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1514090458221-65bb69cf63e6?auto=format&fit=crop&w=500&q=80',
  ],
  Frocks: [
    'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=500&q=80',
  ],
  Hoodies: [
    'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=500&q=80',
  ],
  Sneakers: [
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=500&q=80',
  ],
  Bags: [
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=500&q=80',
  ],
  Watches: [
    'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&w=500&q=80',
  ],
  Audio: [
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=500&q=80',
  ],
  Wearables: [
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=500&q=80',
  ],
  Accessories: [
    'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=500&q=80',
  ],
  Cookware: [
    'https://images.unsplash.com/photo-1584990347449-a2d4c2c044c9?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?auto=format&fit=crop&w=500&q=80',
  ],
  Decor: [
    'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=500&q=80',
  ],
  Storage: [
    'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=500&q=80',
  ],
  Staples: [
    'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=500&q=80',
  ],
  Beverages: [
    'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=500&q=80',
  ],
  Snacks: [
    'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=500&q=80',
  ],
};

export function getPhotoForSubCategory(subCategory, index = 0) {
  const pool = SUBCATEGORY_PHOTOS[subCategory] || SUBCATEGORY_PHOTOS.Audio;
  return pool[Math.abs(index) % pool.length];
}

const BASE_PRODUCTS = [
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
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=80',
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
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=500&q=80',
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
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=500&q=80',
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
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=500&q=80',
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
    image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=500&q=80',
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
    image: 'https://images.unsplash.com/photo-1584990347449-a2d4c2c044c9?auto=format&fit=crop&w=500&q=80',
    description: 'PFOA-free induction-compatible frying pan, kadhai, and tawa.',
  },
];

const SUBCATEGORY_CATALOG = [
  {
    category: "Men's Wear",
    subCategory: 'Shirts',
    color: '1d4ed8',
    basePrice: 899,
    step: 110,
    items: [
      'Oxford Button-Down Formal Shirt',
      'Linen Mandarin Collar Casual Shirt',
      'Checked Flannel Overshirt',
      'Poplin Slim-Fit Office Shirt',
      'Chambray Denim Wash Shirt',
      'Micro-Print Stretch Cotton Shirt',
      'Twill Utility Pocket Shirt',
      'Satin-Weave Evening Party Shirt',
    ],
    desc: 'Tailored breathable cotton-blend shirt crafted for all-day comfort and sharp styling.',
  },
  {
    category: "Men's Wear",
    subCategory: 'T-Shirts',
    color: '0f172a',
    basePrice: 499,
    step: 75,
    items: [
      'Supima Crew-Neck Solid T-Shirt',
      'Pique Polo Collar Classic Tee',
      'Oversized Drop-Shoulder Street Tee',
      'Henley Neck Bio-Washed T-Shirt',
      'Dry-Fit Active Training T-Shirt',
      'Colorblock Raglan Sleeve Tee',
      'Striped Ribbed Cotton T-Shirt',
      'Heavyweight Terry Graphic Tee',
    ],
    desc: 'Bio-washed fade-resistant jersey fabric with reinforced collar stitching.',
  },
  {
    category: "Men's Wear",
    subCategory: 'Jeans',
    color: '1e3a8a',
    basePrice: 1399,
    step: 145,
    items: [
      'Tapered Mid-Rise Indigo Jeans',
      'Slim-Fit Charcoal Stretch Denim',
      'Relaxed Straight-Leg Vintage Jeans',
      'Jet-Black Clean Look Denim',
      'Light-Wash Distressed Casual Jeans',
      'Selvedge Dark Rinse Denim Jeans',
      'Athletic-Fit Comfort Flex Jeans',
      'Cargo-Pocket Utility Denim Jeans',
    ],
    desc: 'High-recovery stretch denim built for durability and unrestricted movement.',
  },
  {
    category: "Women's Wear",
    subCategory: 'Kurtis',
    color: 'be185d',
    basePrice: 799,
    step: 120,
    items: [
      'Chikankari Hand-Work Straight Kurti',
      'Anarkali Flared Festive Kurti',
      'Block-Print Pure Cotton A-Line Kurti',
      'Mirror-Work Yoke Rayon Kurti',
      'Pastel Bandhani Printed Kurti',
      'Mandarin Collar Office Wear Kurti',
      'Zari-Border Silk Blend Kurti',
      'Tiered Boho Mulmul Cotton Kurti',
    ],
    desc: 'Soft breathable ethnic wear featuring intricate detailing and colorfast dyes.',
  },
  {
    category: "Women's Wear",
    subCategory: 'Dresses',
    color: '9333ea',
    basePrice: 1299,
    step: 165,
    items: [
      'A-Line Pleated Midi Summer Dress',
      'Wrap-Front Floral Chiffon Dress',
      'Tiered Maxi Boho Sundress',
      'Ribbed Bodycon Knit Midi Dress',
      'Puff-Sleeve Square-Neck Dress',
      'Belted Shirt-Style Linen Dress',
      'Satin Slip Evening Cocktail Dress',
      'Embroidered Fit-and-Flare Dress',
    ],
    desc: 'Flattering silhouette with lightweight lining and effortless drape.',
  },
  {
    category: "Women's Wear",
    subCategory: 'Tops',
    color: 'db2777',
    basePrice: 599,
    step: 90,
    items: [
      'Ribbed Knit Casual Peplum Top',
      'Ruffle-Trim Georgette Blouse',
      'High-Neck Sleeveless Tank Top',
      'Cropped Cotton Boxy Tee',
      'Pleated Satin Office Shirt Top',
      'Smocked Off-Shoulder Summer Top',
      'Lace-Insert Boho Tunic Top',
      'Wrap-Tie V-Neck Jersey Top',
    ],
    desc: 'Versatile everyday top that pairs effortlessly with denim, trousers, or skirts.',
  },
  {
    category: "Kids' Wear",
    subCategory: 'Sets',
    color: '0284c7',
    basePrice: 649,
    step: 85,
    items: [
      'Organic Cotton Tee & Shorts Set',
      'Denim Dungaree & Striped Tee Set',
      'Printed Jogger & Sweatshirt Co-Ord',
      'Summer Sleeveless Vest & Track Set',
      'Festive Kurta & Pyjama Kids Set',
      'Active Play Jersey Shorts Combo',
      'Checked Shirt & Chino Pant Set',
      'Dino-Print Cotton Lounge Set',
    ],
    desc: 'Skin-friendly 100% combed cotton two-piece outfit designed for active play.',
  },
  {
    category: "Kids' Wear",
    subCategory: 'Frocks',
    color: 'e11d48',
    basePrice: 799,
    step: 115,
    items: [
      'Pastel Tulle Layered Party Frock',
      'Floral Cotton Smocked Sundress',
      'Polka-Dot Bow-Detail Fit Frock',
      'Velvet & Net Festive Gown Frock',
      'Denim Pinafore Ruffle Frock',
      'Butterfly Embroidered A-Line Frock',
      'Sequined Bodice Birthday Frock',
      'Gingham Check Summer Cotton Frock',
    ],
    desc: 'Soft cotton-lined inner layer with gentle seams for all-day comfort.',
  },
  {
    category: "Kids' Wear",
    subCategory: 'Hoodies',
    color: '4f46e5',
    basePrice: 749,
    step: 95,
    items: [
      'Fleece-Lined Zip-Up Kids Hoodie',
      'Colorblock Pullover Sweatshirt Hoodie',
      'Ear-Detail Plush Winter Hoodie',
      'Varsity-Print Cotton Fleece Hoodie',
      'Kangaroo-Pocket Everyday Hoodie',
      'Sherpa-Lined Warm Quilted Hoodie',
      'Space-Explorer Graphic Kids Hoodie',
      'Lightweight French-Terry Hoodie',
    ],
    desc: 'Cozy brushed-fleece warmth with ribbed cuffs and soft hood lining.',
  },
  {
    category: 'Footwear & Accessories',
    subCategory: 'Sneakers',
    color: '059669',
    basePrice: 1499,
    step: 220,
    items: [
      'Air-Cushion Knit Walking Sneakers',
      'Classic White Court Leather Sneakers',
      'Chunky Retro Streetwear Sneakers',
      'Slip-On Memory Foam Trainers',
      'High-Top Canvas Lace-Up Sneakers',
      'Trail-Grip Outdoor Running Shoes',
      'Breathable Flyknit Gym Sneakers',
      'Color-Pop Lightweight Daily Sneakers',
    ],
    desc: 'Shock-absorbing EVA midsole with high-traction anti-skid rubber outsole.',
  },
  {
    category: 'Footwear & Accessories',
    subCategory: 'Bags',
    color: '334155',
    basePrice: 999,
    step: 185,
    items: [
      'Water-Resistant Laptop Backpack 28L',
      'Structured Vegan-Leather Tote Bag',
      'Anti-Theft USB Travel Daypack',
      'Quilted Chain Crossbody Sling Bag',
      'Expandable Weekend Duffel Gym Bag',
      'Canvas Messenger Office Satchel',
      'Compact Waist Fanny Travel Pouch',
      'Hardshell Cabin Trolley Backpack',
    ],
    desc: 'Reinforced stitching, smooth zippers, and organized multi-pocket compartments.',
  },
  {
    category: 'Footwear & Accessories',
    subCategory: 'Watches',
    color: '1e293b',
    basePrice: 1799,
    step: 340,
    items: [
      'Chronograph Stainless Steel Watch',
      'Minimalist Mesh-Strap Analog Watch',
      'Genuine Leather Classic Dress Watch',
      'Dual-Time Rugged Sports Digital Watch',
      'Rose-Gold Sunburst Dial Wristwatch',
      'Luminous Diver-Style Bezel Watch',
      'Slim Ceramic-Link Everyday Watch',
      'Skeleton Automatic Mechanical Watch',
    ],
    desc: 'Scratch-resistant mineral glass with precision quartz movement and 5ATM water resistance.',
  },
  {
    category: 'Electronics & Gadgets',
    subCategory: 'Audio',
    color: '2563eb',
    basePrice: 1299,
    step: 390,
    items: [
      'True Wireless ANC Earbuds Pro',
      'Portable IPX7 Waterproof Bluetooth Speaker',
      'Studio Wired Over-Ear Monitor Headphones',
      'Low-Latency Gaming Headset with Mic',
      'Neckband Magnetic Fast-Charge Earphones',
      'Dolby Soundbar with Wireless Subwoofer',
      'USB Condenser Streaming Microphone',
      'Open-Ear Bone Conduction Sports Audio',
    ],
    desc: 'Crisp acoustic tuning, deep bass response, and low-latency wireless connectivity.',
  },
  {
    category: 'Electronics & Gadgets',
    subCategory: 'Wearables',
    color: '7c3aed',
    basePrice: 1999,
    step: 480,
    items: [
      'AMOLED Always-On Display Smartwatch',
      'Bluetooth Calling Rugged Outdoor Watch',
      'Slim Health & Sleep Smart Fitness Band',
      'GPS Multi-Sport Marathon Tracker Watch',
      'Smart Health Ring with SpO2 Monitor',
      'Kids GPS Safe-Zone Smart Wristwatch',
      'Round Metallic Dial Luxury Smartwatch',
      'ECG & Blood-Pressure Wellness Tracker',
    ],
    desc: 'Multi-day battery backup with 100+ sports modes and IP68 dust/water protection.',
  },
  {
    category: 'Electronics & Gadgets',
    subCategory: 'Accessories',
    color: '0369a1',
    basePrice: 499,
    step: 195,
    items: [
      '65W GaN Dual USB-C Fast Wall Charger',
      '20000mAh 22.5W PD Fast Power Bank',
      'Braided 100W Type-C to Type-C Cable',
      '7-in-1 Aluminum USB-C Multiport Hub',
      'MagSafe 15W Wireless Charging Stand',
      'Ergonomic Silent Wireless Mouse',
      'Foldable Aluminum Laptop Riser Stand',
      'RGB Mechanical Compact 75% Keyboard',
    ],
    desc: 'Surge-protected smart IC hardware engineered for reliable high-speed performance.',
  },
  {
    category: 'Home & Kitchen',
    subCategory: 'Cookware',
    color: 'b45309',
    basePrice: 1199,
    step: 260,
    items: [
      'Tri-Ply Stainless Steel Frying Pan',
      'Pre-Seasoned Cast Iron Skillet 10-Inch',
      'Hard-Anodized Induction Pressure Cooker',
      'Ceramic-Coated Non-Stick Grill Pan',
      'Heavy-Bottom Stainless Biryani Handi',
      'Granite-Finish Concave Roti Tawa',
      'Tempered-Glass Lid Deep Kadhai',
      'Silicone-Handle 4-Piece Saucepan Set',
    ],
    desc: 'Even heat distribution compatible with gas stoves and induction cooktops.',
  },
  {
    category: 'Home & Kitchen',
    subCategory: 'Decor',
    color: 'd97706',
    basePrice: 599,
    step: 175,
    items: [
      'Warm LED Ceramic Bedside Table Lamp',
      'Handwoven Macrame Cotton Wall Hanging',
      'Nordic Matte Ceramic Flower Vase Set',
      'Velvet Cushion Covers Set of 5',
      'Frameless Minimalist Silent Wall Clock',
      'Scented Soy-Wax Jar Candle Trio',
      'Artificial Indoor Monstera Potted Plant',
      'Geometric Brass Tabletop Photo Frame',
    ],
    desc: 'Modern artisanal accent piece crafted to elevate living rooms and bedrooms.',
  },
  {
    category: 'Home & Kitchen',
    subCategory: 'Storage',
    color: '0d9488',
    basePrice: 449,
    step: 130,
    items: [
      'Airtight Borosilicate Jar Set (6 Pcs)',
      '3-Tier Revolving Spice Rack Organizer',
      'Stackable Fridge Vegetable Storage Bins',
      'Vacuum-Seal Travel Compression Bags',
      'Bamboo Lid Airtight Cereal Dispenser',
      'Under-Sink Sliding Pull-Out Organizer',
      'Leakproof Stainless Steel Lunch Box',
      'Foldable Non-Woven Wardrobe Organizer',
    ],
    desc: 'BPA-free space-saving organizer that keeps pantry and home clutter-free.',
  },
  {
    category: 'Grocery & Essentials',
    subCategory: 'Staples',
    color: '15803d',
    basePrice: 249,
    step: 95,
    items: [
      'Aged Himalayan Basmati Rice (5 kg)',
      'Cold-Pressed Extra Virgin Olive Oil (1L)',
      'Organic Unpolished Toor Dal (2 kg)',
      'Stone-Ground Whole Wheat Chakki Atta',
      'Pure Cow Deshi Ghee Glass Jar (1L)',
      'Organic Raw Wildflower Forest Honey',
      'Himalayan Pink Rock Salt Grinder Jar',
      'Gluten-Free Rolled Breakfast Oats (1.5kg)',
    ],
    desc: 'Hygienically packed farm-sourced daily pantry staple with sealed freshness.',
  },
  {
    category: 'Grocery & Essentials',
    subCategory: 'Beverages',
    color: '16a34a',
    basePrice: 199,
    step: 80,
    items: [
      'Assam Orthodox Loose Leaf Green Tea',
      '100% Arabica Medium-Roast Ground Coffee',
      'Chamomile & Lavender Herbal Infusion Bags',
      'Cold-Pressed Valencia Orange Juice Pack',
      'Matcha Ceremonial Japanese Green Tea Tin',
      'Unsweetened Roasted Almond Plant Milk',
      'Masala Chai Spiced Assam CTC Blend',
      'Electrolyte Lemon-Mint Hydration Mix',
    ],
    desc: 'Rich aroma and natural antioxidants crafted for a refreshing daily cup.',
  },
  {
    category: 'Grocery & Essentials',
    subCategory: 'Snacks',
    color: 'ca8a04',
    basePrice: 179,
    step: 75,
    items: [
      'Roasted California Almonds & Cashews Mix',
      'Peri-Peri Roasted Fox Nuts (Makhana)',
      '70% Dark Chocolate Sea-Salt Almond Bar',
      'Baked Multigrain Peri-Peri Nacho Chips',
      'Cranberry & Pumpkin Seed Trail Mix',
      'Crunchy Unsweetened Peanut Butter (1kg)',
      'Honey-Roasted Pistachios Resealable Pack',
      'Ragi & Quinoa Baked Crispy Crackers',
    ],
    desc: 'Wholesome, protein-rich guilt-free snacking packed in resealable pouches.',
  },
];

const VARIANT_PREFIXES = [
  'Signature',
  'Premium',
  'Essential',
  'Ultra',
  'Classic',
  'Deluxe',
  'Pro',
  'Urban',
  'Heritage',
  'Eco',
  'Elite',
  'Metro',
  'Royal',
  'Active',
  'Studio',
  'Select',
  'Prime',
  'Pure',
  'Apex',
  'Everyday',
];

function buildFourHundredProducts() {
  const list = [...BASE_PRODUCTS];
  let nextId = BASE_PRODUCTS.length + 1;
  let cursor = 0;

  while (list.length < 400) {
    const group = SUBCATEGORY_CATALOG[cursor % SUBCATEGORY_CATALOG.length];
    const itemIndex = Math.floor(cursor / SUBCATEGORY_CATALOG.length) % group.items.length;
    const prefixIndex =
      Math.floor(cursor / (SUBCATEGORY_CATALOG.length * group.items.length)) %
      VARIANT_PREFIXES.length;

    const baseName = group.items[itemIndex];
    const prefix = VARIANT_PREFIXES[prefixIndex];
    const title = `${prefix} ${baseName}`;
    const price = group.basePrice + ((cursor % 7) * group.step);
    const originalPrice = Math.round(price * 1.32);
    const rating = Number((4.1 + ((cursor % 9) * 0.1)).toFixed(1));
    const stock = 8 + ((cursor * 5) % 45);
    const promoTag = PROMO_TAGS[cursor % PROMO_TAGS.length];

    list.push({
      id: nextId,
      title,
      category: group.category,
      subCategory: group.subCategory,
      price,
      originalPrice,
      stock,
      rating,
      promoTag,
      color: group.color,
      image: getPhotoForSubCategory(group.subCategory, itemIndex + prefixIndex),
      description: `${group.desc} (${prefix} Edition — Item #${nextId}).`,
    });

    nextId += 1;
    cursor += 1;
  }

  return list;
}

export const products = buildFourHundredProducts();

export default products;