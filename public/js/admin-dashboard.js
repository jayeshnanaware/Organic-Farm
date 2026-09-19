// =====================================================
// Admin Dashboard JS - Stats & Charts
// =====================================================

async function loadDashboard() {
    try {
        const data = await apiCall('/api/admin/dashboard');
        const s = data.stats;

        // Stat cards
        document.getElementById('statUsers').textContent = s.totalUsers;
        document.getElementById('statProducts').textContent = s.totalProducts;
        document.getElementById('statOrders').textContent = s.totalOrders;
        document.getElementById('statRevenue').textContent = formatPrice(s.totalRevenue);

        // Top Products Bar Chart
        const topCtx = document.getElementById('topProductsChart').getContext('2d');
        new Chart(topCtx, {
            type: 'bar',
            data: {
                labels: data.topProducts.map(p => p.name.substring(0, 15)),
                datasets: [{
                    label: 'Units Sold',
                    data: data.topProducts.map(p => p.total_qty),
                    backgroundColor: ['#2d6a4f','#40916c','#52b788','#74c69d','#95d5b2'],
                    borderRadius: 8
                }]
            },
            options: { responsive: true, plugins: { legend: { display: false } } }
        });

        // Orders by Status Pie Chart
        const statusCtx = document.getElementById('orderStatusChart').getContext('2d');
        new Chart(statusCtx, {
            type: 'doughnut',
            data: {
                labels: data.ordersByStatus.map(o => o.status),
                datasets: [{
                    data: data.ordersByStatus.map(o => o.count),
                    backgroundColor: ['#f59e0b','#3b82f6','#8b5cf6','#10b981','#ef4444']
                }]
            },
            options: { responsive: true }
        });

        // Recent Orders
        const tbody = document.getElementById('recentOrdersBody');
        tbody.innerHTML = data.recentOrders.map(o => `
            <tr>
                <td>#${o.id}</td>
                <td>${o.user_name}</td>
                <td>${formatPrice(o.total_amount)}</td>
                <td><span class="status-badge status-${o.status}">${o.status}</span></td>
                <td>${formatDate(o.created_at)}</td>
            </tr>
        `).join('');
    } catch (error) {
        showToast('Failed to load dashboard', 'error');
    }
}

document.addEventListener('DOMContentLoaded', loadDashboard);
