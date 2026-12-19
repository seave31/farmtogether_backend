const express = require('express');
const bcrypt = require('bcryptjs');
const prisma = require('../db');
const { ApiError } = require('../errors');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { passwordLimiter } = require('../middleware/rateLimit');
const { toPrivateUser } = require('../serializers');
const { issueTokens, revokeAllTokens } = require('../tokens');
const {
    updateProfileSchema,
    changePasswordSchema,
    deleteAccountSchema,
} = require('../validation');

const router = express.Router();
router.use(requireAuth);

async function checkPassword(user, password) {
    if (!(await bcrypt.compare(password, user.passwordHash))) {
        // Not 401: the app should not treat this as an expired login.
        throw new ApiError(403, 'WRONG_PASSWORD', 'Password is incorrect');
    }
}

router.get('/me', (req, res) => {
    res.json({ data: toPrivateUser(req.user) });
});

// Only the fields sent are changed. "interests" replaces the whole list.
router.patch('/me', validate(updateProfileSchema), async (req, res) => {
    const { interests, ...profile } = req.body;
    const user = await prisma.user.update({
        where: { id: req.user.id },
        data: {
            ...profile,
            ...(interests && {
                interests: {
                    deleteMany: {},
                    createMany: { data: interests, skipDuplicates: true },
                },
            }),
        },
        include: { interests: true },
    });
    res.json({ data: toPrivateUser(user) });
});

// Logs out every device, then returns new tokens for this one.
router.put('/me/password', passwordLimiter, validate(changePasswordSchema), async (req, res) => {
    await checkPassword(req.user, req.body.currentPassword);
    const passwordHash = await bcrypt.hash(req.body.newPassword, 12);
    const data = await prisma.$transaction(async (tx) => {
        await tx.user.update({ where: { id: req.user.id }, data: { passwordHash } });
        await revokeAllTokens(tx, req.user.id);
        return issueTokens(tx, req.user.id);
    });
    res.json({ data });
});

// Soft delete: the row stays, so future farm records and posts remain valid.
router.delete('/me', passwordLimiter, validate(deleteAccountSchema), async (req, res) => {
    await checkPassword(req.user, req.body.password);
    await prisma.$transaction([
        prisma.user.update({ where: { id: req.user.id }, data: { status: 'deleted' } }),
        revokeAllTokens(prisma, req.user.id),
    ]);
    res.status(204).end();
});

module.exports = router;
