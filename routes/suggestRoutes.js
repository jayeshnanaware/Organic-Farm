// =====================================================
// Smart Suggestion Routes
// Suggest fertilizers based on crop type
// =====================================================
const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET /api/suggest?crop=rice
router.get('/', async (req, res) => {
    try {
        const { crop } = req.query;
        if (!crop) {
            return res.status(400).json({ success: false, message: 'Please specify a crop type' });
        }
        const [suggestions] = await db.query(
            'SELECT * FROM fertilizers WHERE crop_suitability LIKE ? ORDER BY price ASC',
            [`%${crop}%`]
        );
        const cropInfo = getCropInfo(crop.toLowerCase());
        res.json({ success: true, crop, cropInfo, count: suggestions.length, suggestions });
    } catch (error) {
        console.error('Error fetching suggestions:', error);
        res.status(500).json({ success: false, message: 'Failed to load suggestions' });
    }
});

function getCropInfo(crop) {
    const info = {
        rice: { season: 'Kharif (June-Nov)', soilType: 'Clayey loam', tip: 'Rice needs nitrogen-rich fertilizers. Vermicompost and Bio-NPK are excellent.' },
        wheat: { season: 'Rabi (Nov-Mar)', soilType: 'Loamy soil', tip: 'Wheat benefits from phosphorus. Apply bone meal at sowing time.' },
        maize: { season: 'Kharif (June-Sep)', soilType: 'Well-drained loamy', tip: 'Maize needs nitrogen. Use cow dung compost with fish emulsion.' },
        vegetables: { season: 'Year-round', soilType: 'Fertile, organic-rich', tip: 'Vermicompost + seaweed extract gives excellent results.' },
        cotton: { season: 'Kharif (Apr-Dec)', soilType: 'Black cotton soil', tip: 'Cotton needs potash. Neem cake helps with pest control.' },
        sugarcane: { season: 'Feb-Mar planting', soilType: 'Deep loamy soil', tip: 'Apply cow dung compost generously for this heavy feeder.' },
        fruits: { season: 'Varies', soilType: 'Well-drained fertile', tip: 'Bone meal for roots and seaweed extract for flowering.' },
        pulses: { season: 'Rabi and Kharif', soilType: 'Sandy loam', tip: 'Focus on phosphorus with rock phosphate.' },
        flowers: { season: 'Varies', soilType: 'Rich loamy', tip: 'Use humic acid and seaweed extract for vibrant blooms.' }
    };
    return info[crop] || { season: 'Varies', soilType: 'Consult local office', tip: 'Use vermicompost as general-purpose fertilizer.' };
}

module.exports = router;
