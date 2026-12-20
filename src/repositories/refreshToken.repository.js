// Repository: the only place that queries the refresh_tokens table.
// Every function takes an optional `db`, so a service can pass a transaction.
const prisma = require('../db');

const create = ({ userId, tokenHash, expiresAt }, db = prisma) =>
    db.refreshToken.create({ data: { userId, tokenHash, expiresAt } });

const findByHash = (tokenHash, db = prisma) =>
    db.refreshToken.findUnique({ where: { tokenHash } });

// Revokes the token only if it is still usable, and returns whether it was.
// Revoking is the check: two simultaneous requests cannot both succeed.
async function revokeIfValid(tokenHash, db = prisma) {
    const { count } = await db.refreshToken.updateMany({
        where: {
            tokenHash,
            revokedAt: null,
            expiresAt: { gt: new Date() },
            user: { status: 'active' },
        },
        data: { revokedAt: new Date() },
    });
    return count > 0;
}

const revokeByHash = (tokenHash, db = prisma) =>
    db.refreshToken.updateMany({
        where: { tokenHash, revokedAt: null },
        data: { revokedAt: new Date() },
    });

const revokeAllForUser = (userId, db = prisma) =>
    db.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
    });

module.exports = { create, findByHash, revokeIfValid, revokeByHash, revokeAllForUser };
