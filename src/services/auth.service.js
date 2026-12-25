// Service: business rules for registering, logging in and tokens.
// Knows nothing about HTTP requests; talks to the database only through repositories.
const { ApiError } = require('../errors');
const userRepository = require('../repositories/user.repository');
const refreshTokenRepository = require('../repositories/refreshToken.repository');
const { withTransaction } = require('../repositories/transaction');
const { hashPassword, verifyPassword } = require('./password.service');
const { hashToken, issueTokens } = require('./token.service');

async function register({ password, ...profile }) {
    const passwordHash = await hashPassword(password);
    return withTransaction(async (tx) => {
        const user = await userRepository.create({ ...profile, passwordHash }, tx);
        return { user, ...(await issueTokens(user.id, tx)) }; //generate tokens
    });
}

async function login({ phone, password }) {
    const user = await userRepository.findByPhone(phone);
    const passwordOk = await verifyPassword(password, user?.passwordHash);
    if (!user || !passwordOk || user.status === 'deleted') {
        throw new ApiError(401, 'INVALID_CREDENTIALS', 'Wrong phone or password');
    }
    if (user.status === 'suspended') {
        throw new ApiError(403, 'ACCOUNT_SUSPENDED', 'This account is suspended');
    }
    return { user, ...(await issueTokens(user.id)) };
}

// Each refresh token works once: it is revoked and a new pair is returned.
function refresh(refreshToken) {
    const tokenHash = hashToken(refreshToken);
    return withTransaction(async (tx) => {
        if (!(await refreshTokenRepository.revokeIfValid(tokenHash, tx))) {
            throw new ApiError(401, 'INVALID_REFRESH_TOKEN', 'Please log in again');
        }
        const { userId } = await refreshTokenRepository.findByHash(tokenHash, tx);
        return issueTokens(userId, tx);
    });
}

async function logout(refreshToken) {
    await refreshTokenRepository.revokeByHash(hashToken(refreshToken));
}

module.exports = { register, login, refresh, logout };
