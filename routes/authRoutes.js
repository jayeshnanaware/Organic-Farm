// =====================================================
// Authentication Routes
// Handles user registration, login, and logout
// =====================================================
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../config/db');

// =====================================================
// POST /api/auth/register - Register a new farmer
// =====================================================
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, phone, address } = req.body;

        // Basic validation
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'Name, email and password are required' });
        }
        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
        }

        // Check for duplicate email
        const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(409).json({ success: false, message: 'An account with this email already exists' });
        }

        // Hash password before storing
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert new farmer into database (role always 'farmer' from public registration)
        const [result] = await db.query(
            'INSERT INTO users (name, email, password, phone, address, role) VALUES (?, ?, ?, ?, ?, ?)',
            [name, email, hashedPassword, phone || null, address || null, 'farmer']
        );

        res.status(201).json({ 
            success: true, 
            message: 'Registration successful! Please login.' 
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Registration failed. Please try again.' 
        });
    }
});

// =====================================================
// POST /api/auth/login - Login user
// =====================================================
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // --- Validation ---
        if (!email || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Email and password are required' 
            });
        }

        // Find user by email
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid email or password' 
            });
        }

        const user = users[0];

        // Compare passwords using bcrypt
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid email or password' 
            });
        }

        // Store user info in session (exclude password)
        req.session.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            address: user.address,
            role: user.role
        };

        res.json({ 
            success: true, 
            message: 'Login successful!',
            user: req.session.user
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Login failed. Please try again.' 
        });
    }
});

// =====================================================
// POST /api/auth/logout - Logout user
// =====================================================
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ 
                success: false, 
                message: 'Logout failed' 
            });
        }
        res.json({ success: true, message: 'Logged out successfully' });
    });
});

// =====================================================
// GET /api/auth/me - Get current logged-in user info
// =====================================================
router.get('/me', (req, res) => {
    if (req.session && req.session.user) {
        res.json({ 
            success: true, 
            user: req.session.user 
        });
    } else {
        res.json({ 
            success: false, 
            user: null 
        });
    }
});

module.exports = router;
