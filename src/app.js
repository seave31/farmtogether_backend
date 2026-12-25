const express = require('express');
const { ApiError } = require('./errors');
const { errorHandler } = require('./middleware/errorHandler');
const { requireAuth } = require('./middleware/auth');

const app = express();

// Middleware to read JSON data
app.use(express.json());

app.get('/', (req, res) => {
    res.send('FarmTogether API is running');
});

app.use('/api/v1/auth', require('./routes/auth.routes'));
app.use('/api/v1/users', require('./routes/user.routes'));

// Everything below needs a logged-in user.
app.use(
    '/api/v1',
    requireAuth,
    require('./routes/farm.routes'),
    require('./routes/crop.routes'),
    require('./routes/livestock.routes'),
    require('./routes/money.routes'),
    require('./routes/community.routes'),
);

app.use((req, res, next) => next(new ApiError(404, 'NOT_FOUND', 'Route not found')));
app.use(errorHandler);

module.exports = app;
