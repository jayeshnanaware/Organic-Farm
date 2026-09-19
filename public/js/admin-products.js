// =====================================================
// Admin Products JS - Fertilizer CRUD
// =====================================================

let editingId = null;

async function loadAdminProducts() {
    try {
        const data = await apiCall('/api/fertilizers');
        const tbody = document.getElementById('productsBody');
        tbody.innerHTML = data.fertilizers.map(p => `
            <tr>
                <td>${p.id}</td>
                <td><strong>${p.name}</strong></td>
                <td><span class="product-category">${p.category || '-'}</span></td>
                <td>${formatPrice(p.price)}</td>
                <td>${p.stock}</td>
                <td class="small">${(p.crop_suitability || '').substring(0, 30)}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="editProduct(${p.id})"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteProduct(${p.id}, '${p.name}')"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `).join('');
    } catch (error) { showToast('Failed to load products', 'error'); }
}

function showAddModal() {
    editingId = null;
    document.getElementById('modalTitle').textContent = 'Add New Fertilizer';
    document.getElementById('productForm').reset();
    new bootstrap.Modal(document.getElementById('productModal')).show();
}

async function editProduct(id) {
    try {
        const data = await apiCall(`/api/fertilizers/${id}`);
        const p = data.fertilizer;
        editingId = id;
        document.getElementById('modalTitle').textContent = 'Edit Fertilizer';
        document.getElementById('pName').value = p.name;
        document.getElementById('pDesc').value = p.description || '';
        document.getElementById('pPrice').value = p.price;
        document.getElementById('pStock').value = p.stock;
        document.getElementById('pCategory').value = p.category || '';
        document.getElementById('pCrops').value = p.crop_suitability || '';
        document.getElementById('pBenefits').value = p.benefits || '';
        document.getElementById('pUsage').value = p.usage_instructions || '';
        new bootstrap.Modal(document.getElementById('productModal')).show();
    } catch (error) { showToast('Failed to load product', 'error'); }
}

async function saveProduct() {
    const body = {
        name: document.getElementById('pName').value,
        description: document.getElementById('pDesc').value,
        price: parseFloat(document.getElementById('pPrice').value),
        stock: parseInt(document.getElementById('pStock').value),
        category: document.getElementById('pCategory').value,
        crop_suitability: document.getElementById('pCrops').value,
        benefits: document.getElementById('pBenefits').value,
        usage_instructions: document.getElementById('pUsage').value
    };

    if (!body.name || !body.price) { showToast('Name and price required', 'warning'); return; }

    try {
        if (editingId) {
            await apiCall(`/api/admin/fertilizers/${editingId}`, { method: 'PUT', body: JSON.stringify(body) });
            showToast('Product updated', 'success');
        } else {
            await apiCall('/api/admin/fertilizers', { method: 'POST', body: JSON.stringify(body) });
            showToast('Product added', 'success');
        }
        bootstrap.Modal.getInstance(document.getElementById('productModal')).hide();
        loadAdminProducts();
    } catch (error) { showToast(error.message, 'error'); }
}

async function deleteProduct(id, name) {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
        await apiCall(`/api/admin/fertilizers/${id}`, { method: 'DELETE' });
        showToast('Product deleted', 'success');
        loadAdminProducts();
    } catch (error) { showToast(error.message, 'error'); }
}

document.addEventListener('DOMContentLoaded', loadAdminProducts);
