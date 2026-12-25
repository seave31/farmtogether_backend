const { ApiError } = require('../errors');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// A malformed ID can never match a row, so it is a 404, and it never reaches
// the database (where it would be a 500).
function uuidParams(router, ...names) {
    for (const name of names) {
        router.param(name, (req, res, next, value) =>
            next(UUID.test(value) ? undefined : new ApiError(404, 'NOT_FOUND', 'Not found')));
    }
}

module.exports = { uuidParams };
