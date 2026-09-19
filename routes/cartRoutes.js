// =====================================================
// Cart Routes
// Session-based shopping cart operations
// =====================================================
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const isAuthenticated = require('../middleware/auth');

// =====================================================
// GET /api/cart - Get cart contents
// =====================================================
router.get('/', isAuthenticated, async (req, res) => {
    try {
        // Initialize cart in session if it doesn't exist
        if (!req.session.cart) {
            req.session.cart = [];
        }

        // Fetch full product details for each cart item
        const cartWithDetails = [];
        for (const item of req.session.cart) {
            const [products] = await db.query(
                'SELECT id, name, price, stock, image_url FROM fertilizers WHERE id = ?',
                [item.fertilizer_id]
            );
            if (products.length > 0) {
                cartWithDetails.push({
                    ...item,
                    product: products[0]
                });
            }
        }

        // Calculate total
        const total = cartWithDetails.reduce((sum, item) => {
            return sum + (item.product.price * item.quantity);
        }, 0);

        res.json({ 
            success: true, 
            cart: cartWithDetails,
            total: parseFloat(total.toFixed(2)),
            itemCount: cartWithDetails.length
        });

    } catch (error) {
        console.error('Error fetching cart:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to load cart' 
        });
    }
});

// =====================================================
// POST /api/cart/add - Add item to cart
// =====================================================
router.post('/add', isAuthenticated, async (req, res) => {
    try {
        const { fertilizer_id, quantity = 1 } = req.body;

        if (!fertilizer_id) {
            return res.status(400).json({ 
                success: false, 
                message: 'Fertilizer ID is required' 
            });
        }

        // Verify the product exists and has stock
        const [products] = await db.query(
            'SELECT id, name, stock, price FROM fertilizers WHERE id = ?',
            [fertilizer_id]
        );

        if (products.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Product not found' 
            });
        }

        if (products[0].stock < quantity) {
            return res.status(400).json({ 
                success: false, 
                message: 'Insufficient stock available' 
            });
        }

        // Initialize cart if needed
        if (!req.session.cart) {
            req.session.cart = [];
        }

        // Check if item already in cart
        const existingIndex = req.session.cart.findIndex(
            item => item.fertilizer_id === parseInt(fertilizer_id)
        );

        if (existingIndex >= 0) {
            // Update quantity if item already exists
            req.session.cart[existingIndex].quantity += parseInt(quantity);
        } else {
            // Add new item to cart
            req.session.cart.push({
                fertilizer_id: parseInt(fertilizer_id),
                quantity: parseInt(quantity)
            });
        }

        res.json({ 
            success: true, 
            message: `${products[0].name} added to cart!`,
            cartCount: req.session.cart.length
        });

    } catch (error) {
        console.error('Error adding to cart:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to add item to cart' 
        });
    }
});

// =====================================================
// PUT /api/cart/update - Update item quantity
// =====================================================
router.put('/update', isAuthenticated, (req, res) => {
    try {
        const { fertilizer_id, quantity } = req.body;

        if (!req.session.cart) {
            return res.status(400).json({ 
                success: false, 
                message: 'Cart is empty' 
            });
        }

        const itemIndex = req.session.cart.findIndex(
            item => item.fertilizer_id === parseInt(fertilizer_id)
        );

        if (itemIndex === -1) {
            return res.status(404).json({ 
                success: false, 
                message: 'Item not found in cart' 
            });
        }

        if (parseInt(quantity) <= 0) {
            // Remove item if quantity is 0 or less
            req.session.cart.splice(itemIndex, 1);
        } else {
            req.session.cart[itemIndex].quantity = parseInt(quantity);
        }

        res.json({ 
            success: true, 
            message: 'Cart updated successfully' 
        });

    } catch (error) {
        console.error('Error updating cart:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to update cart' 
        });
    }
});

// =====================================================
// DELETE /api/cart/remove/:id - Remove item from cart
// =====================================================
router.delete('/remove/:id', isAuthenticated, (req, res) => {
    try {
        if (!req.session.cart) {
            return res.status(400).json({ 
                success: false, 
                message: 'Cart is empty' 
            });
        }

        req.session.cart = req.session.cart.filter(
            item => item.fertilizer_id !== parseInt(req.params.id)
        );

        res.json({ 
            success: true, 
            message: 'Item removed from cart' 
        });

    } catch (error) {
        console.error('Error removing from cart:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to remove item from cart' 
        });
    }
});

// =====================================================
// DELETE /api/cart/clear - Clear entire cart
// =====================================================
router.delete('/clear', isAuthenticated, (req, res) => {
    req.session.cart = [];
    res.json({ 
        success: true, 
        message: 'Cart cleared' 
    });
});

module.exports = router;
