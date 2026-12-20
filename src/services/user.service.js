// Service: business rules for the logged-in user's own account.
// Knows nothing about HTTP requests; talks to the database only through repositories.
const { ApiError } = require('../errors');
const userRepository = require('../repositories/user.repository');
const refreshTokenRepository = require('../repositories/refreshToken.repository');
const { withTransaction } = require('../repositories/transaction');
const { hashPassword, verifyPassword } = require('./password.service');
const { issueTokens } = require('./token.service');

async function checkPassword(user, password) {
    if (!(await verifyPassword(password, user.passwordHash))) {
        // Not 401: the app should not treat this as an expired login.
        throw new ApiError(403, 'WRONG_PASSWORD', 'Password is incorrect');
    }
}

const updateProfile = (userId, changes) => userRepository.updateProfile(userId, changes);

// Logs out every device, then returns new tokens for this one.
async function changePassword(user, { currentPassword, newPassword }) {
    await checkPassword(user, currentPassword);
    const passwordHash = await hashPassword(newPassword);
    return withTransaction(async (tx) => {
        await userRepository.updatePasswordHash(user.id, passwordHash, tx);
        await refreshTokenRepository.revokeAllForUser(user.id, tx);
        return issueTokens(user.id, tx);
    });
}

async function deleteAccount(user, { password }) {
    await checkPassword(user, password);
    await withTransaction(async (tx) => {
        await userRepository.markDeleted(user.id, tx);
        await refreshTokenRepository.revokeAllForUser(user.id, tx);
    });
}

module.exports = { updateProfile, changePassword, deleteAccount };
