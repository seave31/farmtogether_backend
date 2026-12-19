const { Prisma } = require('@prisma/client');
const { ApiError } = require('../errors');

function toApiError(err) {
    if (err instanceof ApiError) return err;
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        const target = String(err.meta?.target);
        if (target.includes('phone')) {
            return new ApiError(409, 'PHONE_TAKEN', 'Phone already registered', { phone: 'Already registered' });
        }
        if (target.includes('email')) {
            return new ApiError(409, 'EMAIL_TAKEN', 'Email already registered', { email: 'Already registered' });
        }
    }
    if (err.type === 'entity.parse.failed') {
        return new ApiError(400, 'INVALID_JSON', 'Request body is not valid JSON');
    }
    // Other errors raised by Express itself, such as a body that is too large.
    if (err.expose && err.status >= 400 && err.status < 500) {
        return new ApiError(err.status, 'BAD_REQUEST', err.message);
    }
    return null;
}

// Express recognises error handlers by their four arguments.
function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);
    let apiError = toApiError(err);
    if (!apiError) {
        console.error(err);
        apiError = new ApiError(500, 'INTERNAL_ERROR', 'Something went wrong');
    }
    const { status, code, message, fields } = apiError;
    res.status(status).json({ error: { code, message, fields } });
}

module.exports = { errorHandler };
