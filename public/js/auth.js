// =====================================================
// Auth.js - Login & Registration Page Logic
// =====================================================

// --- Handle Login Form ---
function initLoginForm() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;
        const btn = form.querySelector('button[type="submit"]');

        // Validate
        if (!email || !password) {
            showToast('Please fill in all fields', 'warning');
            return;
        }

        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Logging in...';

        try {
            const data = await apiCall('/api/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });
            showToast('Login successful! Welcome back.', 'success');
            // Redirect based on role
            setTimeout(() => {
                if (data.user.role === 'admin') {
                    window.location.href = '/admin/dashboard.html';
                } else {
                    window.location.href = '/products.html';
                }
            }, 500);
        } catch (error) {
            showToast(error.message || 'Login failed', 'error');
            btn.disabled = false;
            btn.innerHTML = '<i class="bi bi-box-arrow-in-right"></i> Login';
        }
    });
}

// --- Handle Registration Form ---
function initRegisterForm() {
    const form = document.getElementById('registerForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('regName').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const phone = document.getElementById('regPhone').value.trim();
        const address = document.getElementById('regAddress').value.trim();
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;
        const btn = form.querySelector('button[type="submit"]');

        // Validation
        if (!name || !email || !password) {
            showToast('Name, email, and password are required', 'warning');
            return;
        }
        if (password.length < 6) {
            showToast('Password must be at least 6 characters', 'warning');
            return;
        }
        if (password !== confirmPassword) {
            showToast('Passwords do not match', 'warning');
            return;
        }

        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Registering...';

        try {
            await apiCall('/api/auth/register', {
                method: 'POST',
                body: JSON.stringify({ name, email, phone, address, password })
            });
            showToast('Registration successful! Please login.', 'success');
            setTimeout(() => window.location.href = '/login.html', 1000);
        } catch (error) {
            showToast(error.message || 'Registration failed', 'error');
            btn.disabled = false;
            btn.innerHTML = '<i class="bi bi-person-plus"></i> Create Account';
        }
    });
}

// Initialize based on which page we're on
document.addEventListener('DOMContentLoaded', () => {
    initLoginForm();
    initRegisterForm();
});
