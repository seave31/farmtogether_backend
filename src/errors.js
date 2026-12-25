class ApiError extends Error {
    constructor(status, code, message, fields) {
        super(message);
        this.status = status;
        this.code = code;
        this.fields = fields;
    }
}

// Also used when a row exists but belongs to someone else, so nobody can
// find out which IDs exist.
const notFound = (what) => new ApiError(404, 'NOT_FOUND', `${what} not found`);

const forbidden = (message) => new ApiError(403, 'FORBIDDEN', message);

module.exports = { ApiError, notFound, forbidden };
