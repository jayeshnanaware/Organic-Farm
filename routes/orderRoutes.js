// =====================================================
// Order Routes
// Place orders and view order history
// =====================================================
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const isAuthenticated = require('../middleware/auth');

// =====================================================
// POST /api/orders - Place a new order from cart
// =====================================================
router.post('/', isAuthenticated, async (req, res) => {
    // Use a database transaction to ensure data consistency
    const connection = await db.getConnection();
    
    try {
        await connection.beginTransaction();

        const userId = req.session.user.id;
        const { shipping_address } = req.body;
        const cart = req.session.cart || [];

        // Validate cart is not empty
        if (cart.length === 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'Your cart is empty. Add items before placing an order.' 
            });
        }

        // Get shipping address from request or user profile
        const address = shipping_address || req.session.user.address || 'Not provided';

        // Calculate total and verify stock for each item
        let totalAmount = 0;
        const orderItems = [];

        for (const cartItem of cart) {
            const [products] = await connection.query(
                'SELECT id, name, price, stock FROM fertilizers WHERE id = ? FOR UPDATE',
                [cartItem.fertilizer_id]
            );

            if (products.length === 0) {
                await connection.rollback();
                return res.status(400).json({ 
                    success: false, 
                    message: `Product not found in catalog` 
                });
            }

            const product = products[0];

            if (product.stock < cartItem.quantity) {
                await connection.rollback();
                return res.status(400).json({ 
                    success: false, 
                    message: `Insufficient stock for ${product.name}. Available: ${product.stock}` 
                });
            }

            totalAmount += product.price * cartItem.quantity;
            orderItems.push({
                fertilizer_id: product.id,
                quantity: cartItem.quantity,
                price: product.price
            });
        }

        // Create the order record
        const [orderResult] = await connection.query(
            'INSERT INTO orders (user_id, total_amount, status, shipping_address) VALUES (?, ?, ?, ?)',
            [userId, totalAmount.toFixed(2), 'pending', address]
        );

        const orderId = orderResult.insertId;

        // Insert order items and update stock
        for (const item of orderItems) {
            await connection.query(
                'INSERT INTO order_items (order_id, fertilizer_id, quantity, price) VALUES (?, ?, ?, ?)',
                [orderId, item.fertilizer_id, item.quantity, item.price]
            );

            // Reduce stock
            await connection.query(
                'UPDATE fertilizers SET stock = stock - ? WHERE id = ?',
                [item.quantity, item.fertilizer_id]
            );
        }

        // Commit the transaction
        await connection.commit();

        // Clear the cart after successful order
        req.session.cart = [];

        res.status(201).json({ 
            success: true, 
            message: 'Order placed successfully!',
            orderId: orderId,
            totalAmount: parseFloat(totalAmount.toFixed(2))
        });

    } catch (error) {
        await connection.rollback();
        console.error('Error placing order:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to place order. Please try again.' 
        });
    } finally {
        connection.release();
    }
});

// =====================================================
// GET /api/orders/history - Get user's order history
// =====================================================
router.get('/history', isAuthenticated, async (req, res) => {
    try {
        const userId = req.session.user.id;

        // Fetch all orders for the user
        const [orders] = await db.query(
            'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
            [userId]
        );

        // Fetch items for each order
        for (let order of orders) {
            const [items] = await db.query(
                `SELECT oi.*, f.name as fertilizer_name, f.image_url 
                 FROM order_items oi 
                 JOIN fertilizers f ON oi.fertilizer_id = f.id 
                 WHERE oi.order_id = ?`,
                [order.id]
            );
            order.items = items;
        }

        res.json({ 
            success: true, 
            orders 
        });

    } catch (error) {
        console.error('Error fetching order history:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to load order history' 
        });
    }
});

module.exports = router;
