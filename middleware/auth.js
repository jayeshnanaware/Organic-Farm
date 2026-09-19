// =====================================================
// Authentication Middleware
// Checks if user is logged in via session
// =====================================================

/**
 * Middleware to protect routes that require authentication.
 * Checks for a valid user session before allowing access.
 */
function isAuthenticated(req, res, next) {
    if (req.session && req.session.user) {
        // User is logged in, proceed to next middleware/route
        return next();
    }
    // User is not logged in
    return res.status(401).json({ 
        success: false, 
        message: 'Please login to access this resource' 
    });
}

module.exports = isAuthenticated;
