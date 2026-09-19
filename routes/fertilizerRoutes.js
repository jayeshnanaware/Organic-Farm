// =====================================================
// Fertilizer Routes
// Public routes for browsing and viewing fertilizers
// =====================================================
const express = require('express');
const router = express.Router();
const db = require('../config/db');

// =====================================================
// GET /api/fertilizers - List all fertilizers
// Supports query params: ?search=, ?category=, ?crop=
// =====================================================
router.get('/', async (req, res) => {
    try {
        const { search, category, crop, sort } = req.query;
        
        let query = 'SELECT * FROM fertilizers WHERE 1=1';
        const params = [];

        // Search filter - searches in name, description, and crop suitability
        if (search) {
            query += ' AND (name LIKE ? OR description LIKE ? OR crop_suitability LIKE ?)';
            const searchTerm = `%${search}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }

        // Category filter
        if (category) {
            query += ' AND category = ?';
            params.push(category);
        }

        // Crop suitability filter
        if (crop) {
            query += ' AND crop_suitability LIKE ?';
            params.push(`%${crop}%`);
        }

        // Sorting options
        switch (sort) {
            case 'price_low':
                query += ' ORDER BY price ASC';
                break;
            case 'price_high':
                query += ' ORDER BY price DESC';
                break;
            case 'name':
                query += ' ORDER BY name ASC';
                break;
            default:
                query += ' ORDER BY created_at DESC';
        }

        const [fertilizers] = await db.query(query, params);

        res.json({ 
            success: true, 
            count: fertilizers.length,
            fertilizers 
        });

    } catch (error) {
        console.error('Error fetching fertilizers:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to load fertilizers' 
        });
    }
});

// =====================================================
// GET /api/fertilizers/categories - Get all categories
// =====================================================
router.get('/categories', async (req, res) => {
    try {
        const [categories] = await db.query(
            'SELECT DISTINCT category FROM fertilizers WHERE category IS NOT NULL ORDER BY category'
        );
        res.json({ 
            success: true, 
            categories: categories.map(c => c.category) 
        });
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to load categories' 
        });
    }
});

// =====================================================
// GET /api/fertilizers/:id - Get single fertilizer details
// =====================================================
router.get('/:id', async (req, res) => {
    try {
        const [fertilizers] = await db.query(
            'SELECT * FROM fertilizers WHERE id = ?', 
            [req.params.id]
        );

        if (fertilizers.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Fertilizer not found' 
            });
        }

        res.json({ 
            success: true, 
            fertilizer: fertilizers[0] 
        });

    } catch (error) {
        console.error('Error fetching fertilizer:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to load fertilizer details' 
        });
    }
});

module.exports = router;
