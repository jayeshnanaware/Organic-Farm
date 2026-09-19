// =====================================================
// Organic Fertilizer Ordering System - Main Server
// =====================================================
require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');

// Import route modules
const authRoutes       = require('./routes/authRoutes');
const fertilizerRoutes = require('./routes/fertilizerRoutes');
const cartRoutes       = require('./routes/cartRoutes');
const orderRoutes      = require('./routes/orderRoutes');
const suggestRoutes    = require('./routes/suggestRoutes');
const adminRoutes      = require('./routes/adminRoutes');
const chatbotRoutes    = require('./routes/chatbotRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// =====================================================
// Middleware Configuration
// =====================================================

// Parse JSON request bodies
app.use(express.json());

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// Enable CORS for cross-origin requests
app.use(cors({
    origin: true,
    credentials: true
}));

// Session configuration for user authentication
app.use(session({
    secret: process.env.SESSION_SECRET || 'organic_farm_default_secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,         // Set to true in production with HTTPS
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000  // 24 hours
    }
}));

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// =====================================================
// API Routes
// =====================================================
app.use('/api/auth', authRoutes);
app.use('/api/fertilizers', fertilizerRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/suggest', suggestRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chatbot', chatbotRoutes);


// =====================================================
// Page Routes - Serve HTML files
// =====================================================

// Home page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Catch-all: serve index.html for any unmatched routes
app.get('*', (req, res) => {
    // If the request is for an API route that doesn't exist, return 404 JSON
    if (req.path.startsWith('/api/')) {
        return res.status(404).json({ success: false, message: 'API endpoint not found' });
    }
    // Otherwise serve the requested HTML file or fallback to index
    const filePath = path.join(__dirname, 'public', req.path);
    res.sendFile(filePath, (err) => {
        if (err) {
            res.sendFile(path.join(__dirname, 'public', 'index.html'));
        }
    });
});

// =====================================================
// Global Error Handler
// =====================================================
app.use((err, req, res, next) => {
    console.error('Server Error:', err.stack);
    res.status(500).json({ 
        success: false, 
        message: 'Internal server error. Please try again later.' 
    });
});

// =====================================================
// Start Server
// =====================================================
app.listen(PORT, () => {
    console.log(`
    🌿 ====================================================
    🌿  Organic Fertilizer Ordering System
    🌿  Server running at http://localhost:${PORT}
    🌿 ====================================================
    `);
});
