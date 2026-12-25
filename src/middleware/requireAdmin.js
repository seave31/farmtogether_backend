const { ApiError } = require('../errors');

// Use after requireAuth.
function requireAdmin(req, res, next) {
    if (req.user.role !== 'admin') throw new ApiError(403, 'FORBIDDEN', 'Admins only');
    next();
}

module.exports = { requireAdmin };
