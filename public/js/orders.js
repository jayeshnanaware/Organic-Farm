// =====================================================
// Orders.js - Order History Page
// =====================================================

async function loadOrders() {
    const container = document.getElementById('ordersList');
    container.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    try {
        const data = await apiCall('/api/orders/history');

        if (data.orders.length === 0) {
            container.innerHTML = `<div class="empty-state"><div class="empty-icon">📦</div><h4>No orders yet</h4>
                <p>Start shopping to see your orders here</p>
                <a href="/products.html" class="btn btn-primary-custom mt-3">Browse Products</a></div>`;
            return;
        }

        container.innerHTML = data.orders.map(order => `
            <div class="order-card animate-fadeIn">
                <div class="d-flex justify-content-between align-items-start flex-wrap mb-3">
                    <div>
                        <h5 class="mb-1">Order #${order.id}</h5>
                        <p class="text-muted small mb-0"><i class="bi bi-calendar3"></i> ${formatDate(order.created_at)}</p>
                    </div>
                    <div class="text-end">
                        <span class="status-badge status-${order.status}">${order.status}</span>
                        <div class="product-price mt-1">${formatPrice(order.total_amount)}</div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table table-sm mb-0">
                        <thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr></thead>
                        <tbody>
                            ${order.items.map(item => `
                                <tr>
                                    <td>${item.fertilizer_name}</td>
                                    <td>${item.quantity}</td>
                                    <td>${formatPrice(item.price)}</td>
                                    <td><strong>${formatPrice(item.price * item.quantity)}</strong></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                <div class="mt-2 text-muted small"><i class="bi bi-geo-alt"></i> ${order.shipping_address || 'N/A'}</div>
            </div>
        `).join('');
    } catch (error) {
        if (error.message.includes('login')) {
            container.innerHTML = `<div class="empty-state"><div class="empty-icon">🔒</div><h4>Please login</h4>
                <a href="/login.html" class="btn btn-primary-custom mt-3">Login</a></div>`;
        } else {
            container.innerHTML = '<div class="empty-state"><div class="empty-icon">😞</div><h4>Failed to load orders</h4></div>';
        }
    }
}

document.addEventListener('DOMContentLoaded', loadOrders);
