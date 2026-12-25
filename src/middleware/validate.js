const { ApiError } = require('../errors');

// Checks req.body (default) or req.query against a Zod schema and replaces it
// with the cleaned result.
const validate = (schema, source = 'body') => (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
        const fields = {};
        for (const issue of result.error.issues) {
            const names = issue.code === 'unrecognized_keys'
                ? issue.keys.map((key) => [...issue.path, key].join('.'))
                : [issue.path.join('.') || source];
            for (const name of names) fields[name] ??= issue.message;
        }
        throw new ApiError(400, 'VALIDATION_ERROR', 'Some fields are invalid', fields);
    }
    // Express 5 makes req.query a getter, so it is replaced on this request only.
    Object.defineProperty(req, source, { value: result.data, writable: true, configurable: true });
    next();
};

module.exports = { validate };
