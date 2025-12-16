/**
 * Authentication Middleware
 * Middleware untuk mengecek apakah user sudah login
 */

// Middleware: Cek apakah user sudah login
function requireAuth(req, res, next) {
    if (req.session && req.session.loggedin === true) {
        next();
    } else {
        res.status(401).json({
            success: false,
            message: 'Unauthorized: Silakan login terlebih dahulu'
        });
    }
}

// Middleware: Cek apakah user adalah admin
function requireAdmin(req, res, next) {
    if (req.session && req.session.loggedin === true && req.session.role === 'admin') {
        next();
    } else {
        res.status(403).json({
            success: false,
            message: 'Forbidden: Hanya Admin yang diizinkan'
        });
    }
}

module.exports = { requireAuth, requireAdmin };
