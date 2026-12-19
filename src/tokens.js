const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('./config');

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

// `db` is the Prisma client or a transaction.
async function issueTokens(db, userId) {
    const refreshToken = crypto.randomBytes(48).toString('base64url');
    await db.refreshToken.create({
        data: {
            userId,
            tokenHash: hashToken(refreshToken),
            expiresAt: new Date(Date.now() + config.refreshTokenDays * 24 * 60 * 60 * 1000),
        },
    });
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

const revokeAllTokens = (db, userId) =>
    db.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
    });

module.exports = { hashToken, issueTokens, verifyAccessToken, revokeAllTokens };
