// =====================================================
// Admin Authorization Middleware
// Checks if the logged-in user has admin role
// =====================================================

/**
 * Middleware to protect admin-only routes.
 * Must be used AFTER the auth middleware.
 */
function isAdmin(req, res, next) {
    if (req.session && req.session.user && req.session.user.role === 'admin') {
        // User is an admin, proceed
        return next();
    }
    // User is not an admin
    return res.status(403).json({ 
        success: false, 
        message: 'Access denied. Admin privileges required.' 
    });
}

module.exports = isAdmin;
