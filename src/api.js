const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export async function fetchProductsFromDb(search = '', category = 'All') {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category && category !== 'All') params.append('category', category);

    const response = await fetch(`${API_BASE}/api/products?${params.toString()}`);
    if (!response.ok) throw new Error('Failed to load products from database');
    return response.json();
}

export async function addProductToDb(productData) {
    const response = await fetch(`${API_BASE}/api/products`, {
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
            promo_tag: productData.promoTag || productData.promo_tag || 'Best Seller',
            color: productData.color || '2563eb',
            image: productData.image,
            description: productData.description || '',
        }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to add product to database');
    return data;
}

export async function updateProductInDb(productData) {
    const response = await fetch(`${API_BASE}/api/products/${productData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            id: productData.id,
            title: productData.title,
            category: productData.category,
            sub_category: productData.subCategory || productData.sub_category || 'General',
            price: Number(productData.price),
            original_price: productData.originalPrice ? Number(productData.originalPrice) : null,
            stock: Number(productData.stock ?? 0),
            promo_tag: productData.promoTag || productData.promo_tag || 'Best Seller',
            image: productData.image,
            description: productData.description || '',
        }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to update product in database');
    return data;
}

export async function updateProductStockInDb(id, stock) {
    const response = await fetch(`${API_BASE}/api/products/${id}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock: Number(stock) }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to update stock');
    return data;
}

export async function deleteProductFromDb(id) {
    const response = await fetch(`${API_BASE}/api/products/${id}`, {
        method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete product from database');
}

export async function registerUserInDb({ fullName, email, password, role = 'user' }) {
    const response = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password, role }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Registration failed');
    return data;
}

export async function loginUserInDb({ email, password }) {
    const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Invalid email or password');
    return data;
}

export async function fetchOrdersFromDb() {
    const response = await fetch(`${API_BASE}/api/orders`);
    if (!response.ok) throw new Error('Failed to fetch orders');
    return response.json();
}

export async function createOrderInDb(orderPayload) {
    const response = await fetch(`${API_BASE}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to place order');
    return data;
}