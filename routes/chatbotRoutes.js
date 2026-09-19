// =====================================================
// Chatbot Route - AI Fertilizer Recommendation
// POST /api/chatbot
// Uses OpenAI if key present, else local rule engine
// =====================================================
const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

// Load rule-based recommendation engine
const rulesPath = path.join(__dirname, '../data/chatbot-rules.json');
const rules = JSON.parse(fs.readFileSync(rulesPath, 'utf8'));

// =====================================================
// Input Translation Utility
// =====================================================
async function translateToEn(text) {
    if (!text || text.trim() === '') return text;
    try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=${encodeURIComponent(text)}`;
        const response = await fetch(url);
        const data = await response.json();
        if (data && data[0]) {
            return data[0].map(s => s[0]).join('');
        }
        return text;
    } catch (err) {
        console.error('Translation error:', err.message);
        return text;
    }
}

// =====================================================
// Rule-based local recommendation engine
// =====================================================
function getLocalRecommendation({ crop, soil, season, stage, symptoms }) {
    crop     = (crop     || '').toLowerCase().trim();
    soil     = (soil     || '').toLowerCase().trim();
    season   = (season   || '').toLowerCase().trim();
    stage    = (stage    || '').toLowerCase().trim();
    symptoms = (symptoms || '').toLowerCase().trim();

    let recommendations = [];
    let tips = [];

    // 1. Crop-based recommendations
    const cropRule = rules.crops[crop] || rules.crops['general'];
    if (cropRule) {
        recommendations.push(...cropRule.fertilizers);
        tips.push(cropRule.tip);
    }

    // 2. Soil-type adjustments
    const soilRule = rules.soils[soil] || rules.soils['general'];
    if (soilRule) {
        recommendations.push(...soilRule.fertilizers);
        tips.push(soilRule.tip);
    }

    // 3. Season-based additions
    const seasonRule = rules.seasons[season];
    if (seasonRule) {
        recommendations.push(...seasonRule.fertilizers);
        tips.push(seasonRule.tip);
    }

    // 4. Growth stage adjustments
    const stageRule = rules.stages[stage];
    if (stageRule) {
        recommendations.push(...stageRule.fertilizers);
        tips.push(stageRule.tip);
    }

    // 5. Symptom overrides (highest priority)
    for (const [symptomKey, symptomRule] of Object.entries(rules.symptoms)) {
        if (symptoms.includes(symptomKey)) {
            recommendations.unshift(...symptomRule.fertilizers); // Prioritize
            tips.unshift(symptomRule.tip);
        }
    }

    // Deduplicate while preserving order
    const seen = new Set();
    const uniqueRecs = recommendations.filter(r => {
        if (seen.has(r.name)) return false;
        seen.add(r.name);
        return true;
    });

    return {
        recommendations: uniqueRecs.slice(0, 5),
        tips: [...new Set(tips)].slice(0, 3),
        summary: `Based on your ${crop || 'crop'} on ${soil || 'soil'} during ${season || 'this season'}`
    };
}

// =====================================================
// OpenAI recommendation (if API key configured)
// =====================================================
async function getOpenAIRecommendation({ crop, soil, season, stage, symptoms }) {
    const prompt = `You are an expert Indian organic farming advisor. A farmer needs fertilizer recommendations.

Details:
- Crop: ${crop}
- Soil Type: ${soil}
- Season: ${season}
- Growth Stage: ${stage}
- Symptoms/Issues: ${symptoms || 'None'}

Provide a JSON response with this exact structure:
{
  "recommendations": [
    {"name": "Fertilizer Name", "quantity": "application rate", "method": "how to apply", "precaution": "safety note"}
  ],
  "tips": ["tip1", "tip2", "tip3"],
  "summary": "brief personalized summary"
}

Focus on organic fertilizers available in India. Be specific and practical.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7,
            max_tokens: 600
        })
    });

    const data = await response.json();
    const content = data.choices[0].message.content;
    return JSON.parse(content);
}

// =====================================================
// POST /api/chatbot
// =====================================================
router.post('/', async (req, res) => {
    try {
        let { crop, soil, season, stage, symptoms } = req.body;

        if (!crop) {
            return res.status(400).json({ success: false, message: 'Please provide at least crop name' });
        }

        // Translate incoming inputs to English so the backend rules match regardless of user's language
        crop = await translateToEn(crop);
        soil = await translateToEn(soil);
        season = await translateToEn(season);
        stage = await translateToEn(stage);
        symptoms = await translateToEn(symptoms);

        let result;

        // Use OpenAI if API key is set
        if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim() !== '') {
            try {
                result = await getOpenAIRecommendation({ crop, soil, season, stage, symptoms });
                result.source = 'ai';
            } catch (aiError) {
                console.warn('OpenAI failed, falling back to local rules:', aiError.message);
                result = getLocalRecommendation({ crop, soil, season, stage, symptoms });
                result.source = 'local';
            }
        } else {
            result = getLocalRecommendation({ crop, soil, season, stage, symptoms });
            result.source = 'local';
        }

        res.json({ success: true, ...result });

    } catch (error) {
        console.error('Chatbot error:', error);
        res.status(500).json({ success: false, message: 'Failed to get recommendation. Please try again.' });
    }
});

module.exports = router;
