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
        return new ApiError(409, 'ALREADY_EXISTS', 'This already exists');
    }
    // ON DELETE NO ACTION: e.g. deleting a category that transactions still use.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2003') {
        return new ApiError(409, 'IN_USE', 'It is still in use, so it cannot be deleted');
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
