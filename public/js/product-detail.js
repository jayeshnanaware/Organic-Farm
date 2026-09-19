// =====================================================
// Product-Detail.js - Single Product View
// =====================================================

async function loadProductDetail() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const container = document.getElementById('productDetail');

    if (!id) {
        container.innerHTML = '<div class="empty-state"><div class="empty-icon">❓</div><h4>Product not found</h4></div>';
        return;
    }

    container.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    try {
        const data = await apiCall(`/api/fertilizers/${id}`);
        const p = data.fertilizer;

        container.innerHTML = `
            <div class="row g-4">
                <div class="col-lg-5">
                    <div class="product-img-placeholder" style="height:350px;border-radius:var(--radius-md);font-size:6rem;">
                        ${getProductEmoji(p.category)}
                    </div>
                </div>
                <div class="col-lg-7">
                    <span class="product-category mb-2">${p.category || 'General'}</span>
                    <h1 class="mb-2" style="font-family:var(--font-heading);font-size:2rem;">${p.name}</h1>
                    <p class="text-muted mb-3">${p.description || ''}</p>
                    
                    <div class="product-price mb-3" style="font-size:2rem;">${formatPrice(p.price)} <small class="text-muted" style="font-size:0.9rem;">/kg</small></div>
                    
                    <div class="mb-3">
                        <span class="${p.stock > 0 ? 'text-success' : 'text-danger'} fw-600">
                            <i class="bi bi-${p.stock > 0 ? 'check-circle' : 'x-circle'}"></i>
                            ${p.stock > 0 ? `${p.stock} units in stock` : 'Out of Stock'}
                        </span>
                    </div>

                    <div class="crop-tags mb-3">
                        <strong class="me-2">Suitable for:</strong>
                        ${(p.crop_suitability || '').split(',').map(c => `<span class="crop-tag">${c.trim()}</span>`).join('')}
                    </div>

                    <div class="d-flex align-items-center gap-3 mb-4">
                        <label class="fw-600">Quantity:</label>
                        <div class="input-group" style="width:140px;">
                            <button class="btn btn-outline-secondary" onclick="changeQty(-1)">−</button>
                            <input type="number" id="qty" class="form-control text-center" value="1" min="1" max="${p.stock}">
                            <button class="btn btn-outline-secondary" onclick="changeQty(1)">+</button>
                        </div>
                    </div>

                    <div class="d-flex gap-2">
                        <button class="btn btn-primary-custom btn-lg" onclick="addToCartDetail(${p.id})" ${p.stock === 0 ? 'disabled' : ''}>
                            <i class="bi bi-cart-plus"></i> Add to Cart
                        </button>
                        <a href="/products.html" class="btn btn-outline-custom btn-lg">
                            <i class="bi bi-arrow-left"></i> Back
                        </a>
                    </div>
                </div>
            </div>

            <!-- Benefits & Usage Tabs -->
            <div class="mt-5">
                <ul class="nav nav-tabs" role="tablist">
                    <li class="nav-item"><a class="nav-link active" data-bs-toggle="tab" href="#benefits">🌟 Benefits</a></li>
                    <li class="nav-item"><a class="nav-link" data-bs-toggle="tab" href="#usage">📋 How to Use</a></li>
                </ul>
                <div class="tab-content p-3 bg-white rounded-bottom shadow-sm">
                    <div class="tab-pane fade show active" id="benefits">
                        <p>${(p.benefits || 'No information available').replace(/\./g, '.<br>')}</p>
                    </div>
                    <div class="tab-pane fade" id="usage">
                        <p>${(p.usage_instructions || 'No information available').replace(/\./g, '.<br>')}</p>
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        container.innerHTML = '<div class="empty-state"><div class="empty-icon">😞</div><h4>Failed to load product</h4></div>';
    }
}

function changeQty(delta) {
    const input = document.getElementById('qty');
    let val = parseInt(input.value) + delta;
    if (val < 1) val = 1;
    if (val > parseInt(input.max)) val = parseInt(input.max);
    input.value = val;
}

async function addToCartDetail(id) {
    const qty = parseInt(document.getElementById('qty').value);
    try {
        const data = await apiCall('/api/cart/add', {
            method: 'POST',
            body: JSON.stringify({ fertilizer_id: id, quantity: qty })
        });
        showToast(data.message, 'success');
        updateCartBadge();
    } catch (error) {
        if (error.message.includes('login')) {
            showToast('Please login first', 'warning');
            setTimeout(() => window.location.href = '/login.html', 1000);
        } else {
            showToast(error.message, 'error');
        }
    }
}

document.addEventListener('DOMContentLoaded', loadProductDetail);
