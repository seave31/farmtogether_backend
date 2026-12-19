const { ApiError } = require('../errors');

const validate = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
        const fields = {};
        for (const issue of result.error.issues) {
            const names = issue.code === 'unrecognized_keys'
                ? issue.keys.map((key) => [...issue.path, key].join('.'))
                : [issue.path.join('.') || 'body'];
            for (const name of names) fields[name] ??= issue.message;
        }
        throw new ApiError(400, 'VALIDATION_ERROR', 'Some fields are invalid', fields);
    }
    req.body = result.data;
    next();
};

module.exports = { validate };
