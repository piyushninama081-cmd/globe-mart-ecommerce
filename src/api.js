const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// --- PRODUCTS (Dashboard & Admin) ---
export async function fetchProductsFromDb(search = '', category = 'All') {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category && category !== 'All') params.append('category', category);
    const res = await fetch(`${API_BASE}/api/products?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to load products');
    return res.json();
}

export async function addProductToDb(productData) {
    const res = await fetch(`${API_BASE}/api/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            title: productData.title,
            category: productData.category,
            sub_category: productData.subCategory || productData.sub_category || 'General',
            price: Number(productData.price),
            original_price: productData.originalPrice ? Number(productData.originalPrice) : null,
            stock: Number(productData.stock ?? 10),
            rating: Number(productData.rating ?? 4.8),
            promo_tag: productData.promoTag || 'Best Seller',
            image: productData.image,
            description: productData.description || '',
        }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to add product');
    return data;
}

export async function updateProductInDb(productData) {
    const res = await fetch(`${API_BASE}/api/products/${productData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            id: productData.id,
            title: productData.title,
            category: productData.category,
            sub_category: productData.subCategory || 'General',
            price: Number(productData.price),
            original_price: productData.originalPrice ? Number(productData.originalPrice) : null,
            stock: Number(productData.stock ?? 0),
            promo_tag: productData.promoTag || 'Best Seller',
            image: productData.image,
            description: productData.description || '',
        }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update product');
    return data;
}

export async function updateProductStockInDb(id, stock) {
    const res = await fetch(`${API_BASE}/api/products/${id}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock: Number(stock) }),
    });
    if (!res.ok) throw new Error('Failed to update stock');
    return res.json();
}

export async function deleteProductFromDb(id) {
    const res = await fetch(`${API_BASE}/api/products/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete product');
}

// --- AUTH & PROFILE (Profile Page & Edit Profile) ---
export async function registerUserInDb(payload) {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed');
    return data;
}

export async function loginUserInDb(payload) {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');
    return data;
}

export async function fetchUserProfileFromDb(email) {
    const res = await fetch(`${API_BASE}/api/users/${encodeURIComponent(email)}`);
    if (!res.ok) throw new Error('Failed to load profile');
    return res.json();
}

export async function updateUserProfileInDb(email, profileData) {
    const res = await fetch(`${API_BASE}/api/users/${encodeURIComponent(email)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            fullName: profileData.name || profileData.fullName,
            phone: profileData.phone || '',
            address: profileData.address || '',
            avatar: profileData.avatar || '',
        }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update profile');
    return data;
}

// --- CART (Cart Page) ---
export async function fetchCartFromDb(email) {
    const res = await fetch(`${API_BASE}/api/cart/${encodeURIComponent(email)}`);
    if (!res.ok) throw new Error('Failed to load cart');
    return res.json();
}

export async function addToCartInDb(userEmail, productId, quantity = 1) {
    const res = await fetch(`${API_BASE}/api/cart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userEmail, productId, quantity }),
    });
    if (!res.ok) throw new Error('Failed to add to cart');
    return res.json();
}

export async function updateCartQtyInDb(userEmail, productId, quantity) {
    const res = await fetch(`${API_BASE}/api/cart/${encodeURIComponent(userEmail)}/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity }),
    });
    if (!res.ok) throw new Error('Failed to update cart quantity');
    return res.json();
}

export async function removeFromCartInDb(userEmail, productId) {
    const res = await fetch(`${API_BASE}/api/cart/${encodeURIComponent(userEmail)}/${productId}`, {
        method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to remove cart item');
    return res.json();
}

export async function clearCartInDb(userEmail) {
    const res = await fetch(`${API_BASE}/api/cart/${encodeURIComponent(userEmail)}`, {
        method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to clear cart');
    return res.json();
}

// --- WISHLIST (Wishlist Page) ---
export async function fetchWishlistFromDb(email) {
    const res = await fetch(`${API_BASE}/api/wishlist/${encodeURIComponent(email)}`);
    if (!res.ok) throw new Error('Failed to load wishlist');
    return res.json();
}

export async function toggleWishlistInDb(userEmail, productId) {
    const res = await fetch(`${API_BASE}/api/wishlist/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userEmail, productId }),
    });
    if (!res.ok) throw new Error('Failed to update wishlist');
    return res.json();
}

// --- ORDERS (My Orders & Admin Orders) ---
export async function fetchUserOrdersFromDb(email) {
    const res = await fetch(`${API_BASE}/api/orders/user/${encodeURIComponent(email)}`);
    if (!res.ok) throw new Error('Failed to load user orders');
    return res.json();
}

export async function fetchAllOrdersFromDb() {
    const res = await fetch(`${API_BASE}/api/orders`);
    if (!res.ok) throw new Error('Failed to load all orders');
    return res.json();
}

export async function createOrderInDb(orderPayload) {
    const res = await fetch(`${API_BASE}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to place order');
    return data;
}

export async function updateOrderStatusInDb(orderId, status) {
    const res = await fetch(`${API_BASE}/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('Failed to update order status');
    return res.json();
}