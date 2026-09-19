// =====================================================
// Admin Routes - Full CRUD + Block/Unblock + Stats
// =====================================================
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../config/db');
const isAuthenticated = require('../middleware/auth');
const isAdmin = require('../middleware/adminAuth');

// Apply both middlewares to all admin routes
router.use(isAuthenticated, isAdmin);

// =====================================================
// Dashboard Stats
// =====================================================
router.get('/dashboard', async (req, res) => {
    try {
        const [totalUsers]   = await db.query('SELECT COUNT(*) as count FROM users WHERE role="farmer"');
        const [totalProducts]= await db.query('SELECT COUNT(*) as count FROM fertilizers');
        const [totalOrders]  = await db.query('SELECT COUNT(*) as count FROM orders');
        const [pendingOrders]= await db.query('SELECT COUNT(*) as count FROM orders WHERE status="pending"');
        const [totalRevenue] = await db.query('SELECT COALESCE(SUM(total_amount),0) as total FROM orders WHERE status != "cancelled"');
        const [ordersByStatus]= await db.query('SELECT status, COUNT(*) as count FROM orders GROUP BY status');
        const [topProducts]  = await db.query(
            `SELECT f.name, SUM(oi.quantity) as total_qty, SUM(oi.quantity * oi.price) as total_sales
             FROM order_items oi JOIN fertilizers f ON oi.fertilizer_id = f.id
             GROUP BY f.id, f.name ORDER BY total_qty DESC LIMIT 5`
        );
        const [monthlySales] = await db.query(
            `SELECT DATE_FORMAT(created_at, '%Y-%m') as month, SUM(total_amount) as sales
             FROM orders WHERE status != 'cancelled'
             GROUP BY DATE_FORMAT(created_at, '%Y-%m') ORDER BY month DESC LIMIT 6`
        );
        const [recentOrders] = await db.query(
            `SELECT o.*, u.name as user_name FROM orders o
             JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC LIMIT 5`
        );

        res.json({
            success: true,
            stats: {
                totalUsers:    totalUsers[0].count,
                totalProducts: totalProducts[0].count,
                totalOrders:   totalOrders[0].count,
                pendingOrders: pendingOrders[0].count,
                totalRevenue:  totalRevenue[0].total
            },
            ordersByStatus, topProducts, monthlySales, recentOrders
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).json({ success: false, message: 'Failed to load dashboard' });
    }
});

// =====================================================
// Fertilizer CRUD
// =====================================================
router.get('/fertilizers', async (req, res) => {
    try {
        const [fertilizers] = await db.query('SELECT * FROM fertilizers ORDER BY created_at DESC');
        res.json({ success: true, fertilizers });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to load fertilizers' });
    }
});

router.post('/fertilizers', async (req, res) => {
    try {
        const { name, description, price, stock, image_url, category, crop_suitability, benefits, usage_instructions } = req.body;
        if (!name || !price) return res.status(400).json({ success: false, message: 'Name and price required' });
        const [result] = await db.query(
            'INSERT INTO fertilizers (name, description, price, stock, image_url, category, crop_suitability, benefits, usage_instructions) VALUES (?,?,?,?,?,?,?,?,?)',
            [name, description, price, stock || 0, image_url, category, crop_suitability, benefits, usage_instructions]
        );
        res.status(201).json({ success: true, message: 'Fertilizer added', id: result.insertId });
    } catch (error) {
        console.error('Add fertilizer error:', error);
        res.status(500).json({ success: false, message: 'Failed to add fertilizer' });
    }
});

router.put('/fertilizers/:id', async (req, res) => {
    try {
        const { name, description, price, stock, image_url, category, crop_suitability, benefits, usage_instructions } = req.body;
        await db.query(
            `UPDATE fertilizers SET name=?, description=?, price=?, stock=?, image_url=?, category=?, crop_suitability=?, benefits=?, usage_instructions=? WHERE id=?`,
            [name, description, price, stock, image_url, category, crop_suitability, benefits, usage_instructions, req.params.id]
        );
        res.json({ success: true, message: 'Fertilizer updated' });
    } catch (error) {
        console.error('Update fertilizer error:', error);
        res.status(500).json({ success: false, message: 'Failed to update' });
    }
});

router.delete('/fertilizers/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM fertilizers WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Fertilizer deleted' });
    } catch (error) {
        console.error('Delete fertilizer error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete' });
    }
});

// =====================================================
// Order Management
// =====================================================
router.get('/orders', async (req, res) => {
    try {
        const [orders] = await db.query(
            `SELECT o.*, u.name as user_name, u.email as user_email
             FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC`
        );
        for (let order of orders) {
            const [items] = await db.query(
                `SELECT oi.*, f.name as fertilizer_name FROM order_items oi
                 JOIN fertilizers f ON oi.fertilizer_id = f.id WHERE oi.order_id = ?`,
                [order.id]
            );
            order.items = items;
        }
        res.json({ success: true, orders });
    } catch (error) {
        console.error('Fetch orders error:', error);
        res.status(500).json({ success: false, message: 'Failed to load orders' });
    }
});

router.put('/orders/:id', async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }
        await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
        res.json({ success: true, message: `Order status updated to ${status}` });
    } catch (error) {
        console.error('Update order error:', error);
        res.status(500).json({ success: false, message: 'Failed to update order' });
    }
});

// =====================================================
// User Management
// =====================================================
router.get('/users', async (req, res) => {
    try {
        const [users] = await db.query(
            'SELECT id, name, email, phone, address, role, is_blocked, created_at FROM users ORDER BY created_at DESC'
        );
        res.json({ success: true, users });
    } catch (error) {
        console.error('Fetch users error:', error);
        res.status(500).json({ success: false, message: 'Failed to load users' });
    }
});

// Block / Unblock a user
router.put('/users/:id/block', async (req, res) => {
    try {
        const userId = parseInt(req.params.id);
        if (userId === req.session.user.id) {
            return res.status(400).json({ success: false, message: 'Cannot block your own admin account' });
        }
        // Toggle: fetch current status then flip
        const [rows] = await db.query('SELECT is_blocked FROM users WHERE id = ?', [userId]);
        if (rows.length === 0) return res.status(404).json({ success: false, message: 'User not found' });

        const newStatus = rows[0].is_blocked ? 0 : 1;
        await db.query('UPDATE users SET is_blocked = ? WHERE id = ?', [newStatus, userId]);
        res.json({
            success: true,
            message: newStatus ? 'User blocked successfully' : 'User unblocked successfully',
            is_blocked: newStatus
        });
    } catch (error) {
        console.error('Block user error:', error);
        res.status(500).json({ success: false, message: 'Failed to update user status' });
    }
});

router.delete('/users/:id', async (req, res) => {
    try {
        if (parseInt(req.params.id) === req.session.user.id) {
            return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
        }
        await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'User deleted' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete user' });
    }
});

module.exports = router;
