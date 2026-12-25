const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const { ApiError } = require('../errors');
const { normalizePhone } = require('../validators/account.validator');

const FIFTEEN_MINUTES = 15 * 60 * 1000;

const handler = (req, res, next) =>
    next(new ApiError(429, 'TOO_MANY_ATTEMPTS', 'Too many attempts. Try again later'));

const base = {
    windowMs: FIFTEEN_MINUTES,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler,
};

// All /auth requests from one IP. Generous, because mobile users can share an IP.
const authLimiter = rateLimit({ ...base, limit: 200 });

// Failed logins for one phone number from one IP.
const loginLimiter = rateLimit({
    ...base,
    limit: 10,
    skipSuccessfulRequests: true,
    keyGenerator: (req) => `${ipKeyGenerator(req.ip)}|${normalizePhone(req.body?.phone)}`,
});

// Failed password checks by a logged-in user. Use after requireAuth.
const passwordLimiter = rateLimit({
    ...base,
    limit: 10,
    skipSuccessfulRequests: true,
    keyGenerator: (req) => req.user.id,
});

module.exports = { authLimiter, loginLimiter, passwordLimiter };
