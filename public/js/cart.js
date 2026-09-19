// =====================================================
// Cart.js - Shopping Cart Page Logic
// =====================================================

async function loadCart() {
    const container = document.getElementById('cartItems');
    const summary = document.getElementById('cartSummary');
    container.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    try {
        const data = await apiCall('/api/cart');

        if (data.cart.length === 0) {
            container.innerHTML = `<div class="empty-state">
                <div class="empty-icon">🛒</div><h4>Your cart is empty</h4>
                <p>Browse our organic fertilizers and add items to your cart</p>
                <a href="/products.html" class="btn btn-primary-custom mt-3">Browse Products</a></div>`;
            summary.innerHTML = '';
            return;
        }

        container.innerHTML = data.cart.map(item => `
            <div class="cart-item" id="cart-item-${item.fertilizer_id}">
                <div class="cart-item-img">${getProductEmoji(item.product.category || '')}</div>
                <div class="flex-grow-1">
                    <h6 class="mb-1">${item.product.name}</h6>
                    <p class="text-muted small mb-0">${formatPrice(item.product.price)} per unit</p>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <div class="input-group" style="width:120px;">
                        <button class="btn btn-outline-secondary btn-sm" onclick="updateQty(${item.fertilizer_id}, ${item.quantity - 1})">−</button>
                        <input type="text" class="form-control form-control-sm text-center" value="${item.quantity}" readonly>
                        <button class="btn btn-outline-secondary btn-sm" onclick="updateQty(${item.fertilizer_id}, ${item.quantity + 1})">+</button>
                    </div>
                    <strong class="ms-2" style="min-width:80px;text-align:right;">${formatPrice(item.product.price * item.quantity)}</strong>
                    <button class="btn btn-outline-danger btn-sm ms-2" onclick="removeItem(${item.fertilizer_id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');

        summary.innerHTML = `
            <h5 class="mb-3">Order Summary</h5>
            <div class="d-flex justify-content-between mb-2"><span>Items (${data.itemCount})</span><span>${formatPrice(data.total)}</span></div>
            <div class="d-flex justify-content-between mb-2"><span>Shipping</span><span class="text-success">Free</span></div>
            <hr>
            <div class="d-flex justify-content-between mb-3"><strong>Total</strong><strong class="text-primary-custom" style="font-size:1.3rem;">${formatPrice(data.total)}</strong></div>
            <button class="btn btn-primary-custom w-100 mb-2" onclick="placeOrder()"><i class="bi bi-bag-check"></i> Place Order</button>
            <button class="btn btn-outline-custom w-100" onclick="clearCart()">Clear Cart</button>`;
    } catch (error) {
        if (error.message.includes('login')) {
            container.innerHTML = `<div class="empty-state"><div class="empty-icon">🔒</div><h4>Please login</h4>
                <a href="/login.html" class="btn btn-primary-custom mt-3">Login</a></div>`;
            summary.innerHTML = '';
        } else {
            container.innerHTML = '<div class="empty-state"><div class="empty-icon">😞</div><h4>Failed to load cart</h4></div>';
        }
    }
}

async function updateQty(id, qty) {
    if (qty < 1) return removeItem(id);
    try {
        await apiCall('/api/cart/update', { method: 'PUT', body: JSON.stringify({ fertilizer_id: id, quantity: qty }) });
        loadCart();
        updateCartBadge();
    } catch (error) { showToast(error.message, 'error'); }
}

async function removeItem(id) {
    try {
        await apiCall(`/api/cart/remove/${id}`, { method: 'DELETE' });
        showToast('Item removed', 'success');
        loadCart();
        updateCartBadge();
    } catch (error) { showToast(error.message, 'error'); }
}

async function clearCart() {
    if (!confirm('Clear all items from cart?')) return;
    try {
        await apiCall('/api/cart/clear', { method: 'DELETE' });
        showToast('Cart cleared', 'success');
        loadCart();
        updateCartBadge();
    } catch (error) { showToast(error.message, 'error'); }
}

async function placeOrder() {
    if (!confirm('Confirm your order?')) return;
    try {
        const data = await apiCall('/api/orders', {
            method: 'POST',
            body: JSON.stringify({})
        });
        showToast(`Order #${data.orderId} placed successfully! Total: ${formatPrice(data.totalAmount)}`, 'success');
        updateCartBadge();
        setTimeout(() => window.location.href = '/orders.html', 1500);
    } catch (error) { showToast(error.message, 'error'); }
}

document.addEventListener('DOMContentLoaded', loadCart);
