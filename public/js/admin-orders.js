// =====================================================
// Admin Orders JS - Order Management
// =====================================================

async function loadAdminOrders() {
    try {
        const data = await apiCall('/api/admin/orders');
        const tbody = document.getElementById('ordersBody');
        tbody.innerHTML = data.orders.map(o => `
            <tr>
                <td>#${o.id}</td>
                <td>${o.user_name}<br><small class="text-muted">${o.user_email}</small></td>
                <td>${o.items.map(i => `${i.fertilizer_name} x${i.quantity}`).join(', ')}</td>
                <td><strong>${formatPrice(o.total_amount)}</strong></td>
                <td>
                    <select class="form-select form-select-sm" onchange="updateOrderStatus(${o.id}, this.value)" style="width:130px;">
                        ${['pending','confirmed','shipped','delivered','cancelled'].map(s =>
                            `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`
                        ).join('')}
                    </select>
                </td>
                <td>${formatDate(o.created_at)}</td>
            </tr>
        `).join('');
    } catch (error) { showToast('Failed to load orders', 'error'); }
}

async function updateOrderStatus(id, status) {
    try {
        await apiCall(`/api/admin/orders/${id}`, { method: 'PUT', body: JSON.stringify({ status }) });
        showToast(`Order #${id} updated to ${status}`, 'success');
    } catch (error) { showToast(error.message, 'error'); }
}

document.addEventListener('DOMContentLoaded', loadAdminOrders);
