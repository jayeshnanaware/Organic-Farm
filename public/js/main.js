// =====================================================
// Main.js - Shared Utilities & Navigation
// Used across all pages
// =====================================================

// --- Toast Notification System ---
function showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    toast.className = `toast-custom toast-${type}`;
    toast.innerHTML = `<span>${icons[type] || ''}</span> ${message}`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// --- API Helper ---
async function apiCall(url, options = {}) {
    try {
        const res = await fetch(url, {
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            ...options
        });
        const data = await res.json();
        if (!res.ok && !data.success) {
            throw new Error(data.message || 'Something went wrong');
        }
        return data;
    } catch (error) {
        throw error;
    }
}

// --- Check Auth State & Update Navbar ---
async function checkAuth() {
    try {
        const data = await apiCall('/api/auth/me');
        if (data.success && data.user) {
            updateNavbar(data.user);
            return data.user;
        }
    } catch (e) {}
    updateNavbar(null);
    return null;
}

// --- Update Navbar Based on Login State ---
function updateNavbar(user) {
    const authLinks = document.getElementById('authLinks');
    if (!authLinks) return;

    if (user) {
        let links = `
            <li class="nav-item"><a class="nav-link" href="/products.html"><i class="bi bi-grid"></i> <span data-i18n="nav.products">Products</span></a></li>
            <li class="nav-item"><a class="nav-link" href="/schemes.html"><i class="bi bi-file-earmark-text"></i> <span data-i18n="nav.schemes">Gov. Schemes</span></a></li>
            <li class="nav-item"><a class="nav-link" href="/cart.html"><i class="bi bi-cart3"></i> <span data-i18n="nav.cart">Cart</span> <span class="badge" id="cartBadge">0</span></a></li>
            <li class="nav-item"><a class="nav-link" href="/orders.html"><i class="bi bi-bag-check"></i> <span data-i18n="nav.orders">My Orders</span></a></li>`;
        if (user.role === 'admin') {
            links += `<li class="nav-item"><a class="nav-link text-accent" href="/admin/dashboard.html"><i class="bi bi-speedometer2"></i> Admin Panel</a></li>`;
        }
        links += `
            <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle" href="#" data-bs-toggle="dropdown"><i class="bi bi-person-circle"></i> ${user.name}</a>
                <ul class="dropdown-menu dropdown-menu-end">
                    <li><span class="dropdown-item-text text-muted small">${user.email}</span></li>
                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item" href="#" onclick="logout()"><i class="bi bi-box-arrow-right"></i> <span data-i18n="nav.logout">Logout</span></a></li>
                </ul>
            </li>`;
        authLinks.innerHTML = links;
        updateCartBadge();
    } else {
        authLinks.innerHTML = `
            <li class="nav-item"><a class="nav-link" href="/products.html"><i class="bi bi-grid"></i> <span data-i18n="nav.products">Products</span></a></li>
            <li class="nav-item"><a class="nav-link" href="/schemes.html"><i class="bi bi-file-earmark-text"></i> <span data-i18n="nav.schemes">Gov. Schemes</span></a></li>
            <li class="nav-item"><a class="nav-link" href="/login.html"><i class="bi bi-box-arrow-in-right"></i> <span data-i18n="nav.login">Login</span></a></li>
            <li class="nav-item"><a class="nav-link btn-accent btn-sm ms-2 px-3" href="/register.html" data-i18n="nav.register">Register</a></li>`;
    }

}

// --- Update Cart Badge Count ---
async function updateCartBadge() {
    try {
        const data = await apiCall('/api/cart');
        const badge = document.getElementById('cartBadge');
        if (badge) badge.textContent = data.itemCount || 0;
    } catch (e) {}
}

// --- Logout ---
async function logout() {
    try {
        await apiCall('/api/auth/logout', { method: 'POST' });
        showToast('Logged out successfully');
        setTimeout(() => window.location.href = '/', 500);
    } catch (e) {
        showToast('Logout failed', 'error');
    }
}

// --- Format Price in INR ---
function formatPrice(price) {
    return '₹' + parseFloat(price).toFixed(2);
}

// --- Format Date ---
function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-IN', {
        year: 'numeric', month: 'short', day: 'numeric'
    });
}

// --- Generate Product Image Placeholder Emoji ---
function getProductEmoji(category) {
    const emojis = {
        'Compost': '🌱', 'Oil Cake': '🫒', 'Animal-Based': '🦴',
        'Bio-Stimulant': '🧪', 'Mineral': '💎', 'Biofertilizer': '🦠',
        'Green Manure': '🌿'
    };
    return emojis[category] || '🌿';
}

// --- Initialize on Every Page ---
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
});
