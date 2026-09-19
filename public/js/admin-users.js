// =====================================================
// Admin Users JS - Manage Farmers with Block/Unblock
// =====================================================

let allUsers = [];

async function loadUsers() {
    try {
        const data = await apiCall('/api/admin/users');
        allUsers = data.users || [];
        renderUsers(allUsers);
    } catch (err) {
        document.getElementById('usersTableBody').innerHTML =
            `<tr><td colspan="8" class="text-center text-danger py-4">
                <i class="bi bi-exclamation-triangle"></i> ${err.message || 'Failed to load users'}
            </td></tr>`;
    }
}

function renderUsers(users) {
    const tbody = document.getElementById('usersTableBody');
    if (!users.length) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center py-4 text-muted">No users found.</td></tr>`;
        return;
    }
    tbody.innerHTML = users.map(u => `
        <tr id="user-row-${u.id}" style="${u.is_blocked ? 'opacity:0.6;background:#fff5f5;' : ''}">
            <td><code>#${u.id}</code></td>
            <td>
                <div class="d-flex align-items-center gap-2">
                    <div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#1b4332,#40916c);
                                display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:0.9rem;">
                        ${u.name.charAt(0).toUpperCase()}
                    </div>
                    <span class="fw-semibold">${u.name}</span>
                </div>
            </td>
            <td>${u.email}</td>
            <td>${u.phone || '<span class="text-muted">—</span>'}</td>
            <td>
                <span class="badge ${u.role === 'admin' ? 'bg-danger' : 'bg-success'}">
                    ${u.role}
                </span>
            </td>
            <td>
                <span class="status-badge ${u.is_blocked ? 'status-cancelled' : 'status-delivered'}">
                    ${u.is_blocked ? '🚫 Blocked' : '✅ Active'}
                </span>
            </td>
            <td>${new Date(u.created_at).toLocaleDateString('en-IN', {year:'numeric',month:'short',day:'numeric'})}</td>
            <td>
                <div class="d-flex gap-1 flex-wrap">
                    ${u.role !== 'admin' ? `
                    <button class="btn btn-sm ${u.is_blocked ? 'btn-success' : 'btn-warning'}"
                            onclick="toggleBlock(${u.id}, ${u.is_blocked})"
                            id="block-btn-${u.id}" title="${u.is_blocked ? 'Unblock' : 'Block'} user">
                        <i class="bi ${u.is_blocked ? 'bi-unlock' : 'bi-lock'}"></i>
                        ${u.is_blocked ? 'Unblock' : 'Block'}
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteUser(${u.id}, '${u.name}')"
                            title="Delete user">
                        <i class="bi bi-trash"></i>
                    </button>
                    ` : `<span class="text-muted small">Admin — Protected</span>`}
                </div>
            </td>
        </tr>
    `).join('');
}

async function toggleBlock(userId, currentlyBlocked) {
    const btn = document.getElementById(`block-btn-${userId}`);
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span>';

    try {
        const data = await apiCall(`/api/admin/users/${userId}/block`, { method: 'PUT' });
        showToast(data.message, 'success');
        // Update the local data
        const userIdx = allUsers.findIndex(u => u.id === userId);
        if (userIdx !== -1) {
            allUsers[userIdx].is_blocked = data.is_blocked;
        }
        renderUsers(allUsers);
    } catch (err) {
        showToast(err.message || 'Failed to update user status', 'error');
        btn.disabled = false;
        btn.innerHTML = `<i class="bi bi-lock"></i> ${currentlyBlocked ? 'Unblock' : 'Block'}`;
    }
}

async function deleteUser(userId, name) {
    if (!confirm(`Are you sure you want to permanently delete "${name}"?\n\nThis action cannot be undone.`)) return;
    try {
        await apiCall(`/api/admin/users/${userId}`, { method: 'DELETE' });
        showToast(`User "${name}" deleted successfully`, 'success');
        allUsers = allUsers.filter(u => u.id !== userId);
        renderUsers(allUsers);
    } catch (err) {
        showToast(err.message || 'Failed to delete user', 'error');
    }
}

function filterUsers() {
    const q = document.getElementById('userSearch').value.toLowerCase();
    const filtered = allUsers.filter(u =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.phone && u.phone.includes(q))
    );
    renderUsers(filtered);
}

document.addEventListener('DOMContentLoaded', loadUsers);
