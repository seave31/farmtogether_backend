const prisma = require('../db');
const { ApiError } = require('../errors');
const { verifyAccessToken } = require('../tokens');

// Loads the user on every request, so suspending an account works immediately.
async function requireAuth(req, res, next) {
    const [scheme, token] = (req.get('authorization') || '').split(' ');
    let userId;
    try {
        if (scheme.toLowerCase() !== 'bearer') throw new Error('No bearer token');
        userId = verifyAccessToken(token);
    } catch {
        throw new ApiError(401, 'UNAUTHORIZED', 'Please log in');
    }

    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { interests: true },
    });
    if (!user || user.status === 'deleted') throw new ApiError(401, 'UNAUTHORIZED', 'Please log in');
    if (user.status === 'suspended') {
        throw new ApiError(403, 'ACCOUNT_SUSPENDED', 'This account is suspended');
    }
    req.user = user;
    next();
}

module.exports = { requireAuth };
