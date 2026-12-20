const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config');
const refreshTokenRepository = require('../repositories/refreshToken.repository');

const DAY_MS = 24 * 60 * 60 * 1000;

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

// Creates a short-lived access token (JWT) and a long-lived refresh token.
// Only the refresh token's hash is stored. `db` may be a transaction.
async function issueTokens(userId, db) {
    const refreshToken = crypto.randomBytes(48).toString('base64url');
    await refreshTokenRepository.create({
        userId,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + config.refreshTokenDays * DAY_MS),
    }, db);
    const accessToken = jwt.sign({}, config.jwtSecret, {
        subject: userId,
        algorithm: 'HS256',
        expiresIn: config.accessTokenSeconds,
    });
    return { accessToken, refreshToken };
}

// Returns the user ID, or throws when the token is invalid or expired.
const verifyAccessToken = (token) =>
    jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] }).sub;

module.exports = { hashToken, issueTokens, verifyAccessToken };
