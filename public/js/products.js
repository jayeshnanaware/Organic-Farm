// =====================================================
// Products.js - Product Listing, Search & Filter
// =====================================================

let allProducts = [];
let categories = [];

// --- Load Products ---
async function loadProducts() {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    try {
        const params = new URLSearchParams(window.location.search);
        let url = '/api/fertilizers?';
        if (params.get('search')) url += `search=${params.get('search')}&`;
        if (params.get('category')) url += `category=${params.get('category')}&`;
        if (params.get('crop')) url += `crop=${params.get('crop')}&`;
        if (params.get('sort')) url += `sort=${params.get('sort')}&`;

        const data = await apiCall(url);
        allProducts = data.fertilizers;
        renderProducts(allProducts);

        // Load categories for filter
        const catData = await apiCall('/api/fertilizers/categories');
        categories = catData.categories;
        renderCategoryFilter(categories);

        // Set active filters from URL
        if (params.get('search')) document.getElementById('searchInput').value = params.get('search');
        if (params.get('category')) document.getElementById('categoryFilter').value = params.get('category');
        if (params.get('crop')) document.getElementById('cropFilter').value = params.get('crop');
        if (params.get('sort')) document.getElementById('sortFilter').value = params.get('sort');

    } catch (error) {
        grid.innerHTML = '<div class="empty-state"><div class="empty-icon">😞</div><h4>Failed to load products</h4><p>Please try again later</p></div>';
    }
}

// --- Render Product Cards ---
function renderProducts(products) {
    const grid = document.getElementById('productsGrid');
    const count = document.getElementById('productCount');
    if (count) count.textContent = products.length;

    if (products.length === 0) {
        grid.innerHTML = '<div class="col-12"><div class="empty-state"><div class="empty-icon">🔍</div><h4>No fertilizers found</h4><p>Try adjusting your search or filters</p></div></div>';
        return;
    }

    grid.innerHTML = products.map(p => `
        <div class="col-md-6 col-lg-4 col-xl-3 mb-4 animate-fadeIn">
            <div class="product-card card h-100">
                <div class="product-img-placeholder">
                    ${getProductEmoji(p.category)}
                </div>
                <div class="card-body d-flex flex-column">
                    <span class="product-category">${p.category || 'General'}</span>
                    <h5 class="card-title">${p.name}</h5>
                    <p class="card-text text-muted small flex-grow-1">${(p.description || '').substring(0, 80)}...</p>
                    <div class="crop-tags mb-2">
                        ${(p.crop_suitability || '').split(',').slice(0, 3).map(c => `<span class="crop-tag">${c.trim()}</span>`).join('')}
                    </div>
                    <div class="d-flex justify-content-between align-items-center mt-auto">
                        <div class="product-price">${formatPrice(p.price)} <small>/kg</small></div>
                        <span class="text-muted small">${p.stock > 0 ? `${p.stock} in stock` : '<span class="text-danger">Out of stock</span>'}</span>
                    </div>
                    <div class="d-flex gap-2 mt-3">
                        <a href="/product-detail.html?id=${p.id}" class="btn btn-outline-custom btn-sm flex-grow-1">View Details</a>
                        <button class="btn btn-primary-custom btn-sm" onclick="addToCart(${p.id})" ${p.stock === 0 ? 'disabled' : ''}>
                            <i class="bi bi-cart-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// --- Render Category Filter Options ---
function renderCategoryFilter(cats) {
    const select = document.getElementById('categoryFilter');
    if (!select) return;
    cats.forEach(cat => {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = cat;
        select.appendChild(opt);
    });
}

// --- Search & Filter Handlers ---
function applyFilters() {
    const search = document.getElementById('searchInput').value.trim();
    const category = document.getElementById('categoryFilter').value;
    const crop = document.getElementById('cropFilter').value;
    const sort = document.getElementById('sortFilter').value;

    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    if (crop) params.set('crop', crop);
    if (sort) params.set('sort', sort);

    window.location.search = params.toString();
}

function clearFilters() {
    window.location.href = '/products.html';
}

// --- Add to Cart ---
async function addToCart(fertilizerId) {
    try {
        const data = await apiCall('/api/cart/add', {
            method: 'POST',
            body: JSON.stringify({ fertilizer_id: fertilizerId, quantity: 1 })
        });
        showToast(data.message, 'success');
        updateCartBadge();
    } catch (error) {
        if (error.message.includes('login')) {
            showToast('Please login to add items to cart', 'warning');
            setTimeout(() => window.location.href = '/login.html', 1000);
        } else {
            showToast(error.message, 'error');
        }
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();

    // Search on Enter key
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') applyFilters();
        });
    }
});
