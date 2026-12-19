const express = require('express');
const bcrypt = require('bcryptjs');
const prisma = require('../db');
const { ApiError } = require('../errors');
const { validate } = require('../middleware/validate');
const { authLimiter, loginLimiter } = require('../middleware/rateLimit');
const { toPrivateUser } = require('../serializers');
const { hashToken, issueTokens } = require('../tokens');
const { registerSchema, loginSchema, refreshSchema } = require('../validation');

const router = express.Router();
router.use(authLimiter);

// Compared against when the phone is unknown, so both cases take equally long.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', 12);

router.post('/register', validate(registerSchema), async (req, res) => {
    const { password, ...profile } = req.body;
    const passwordHash = await bcrypt.hash(password, 12);
    const data = await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
            data: { ...profile, passwordHash },
            include: { interests: true },
        });
        return { user: toPrivateUser(user), ...(await issueTokens(tx, user.id)) };
    });
    res.status(201).json({ data });
});

router.post('/login', loginLimiter, validate(loginSchema), async (req, res) => {
    const user = await prisma.user.findUnique({
        where: { phone: req.body.phone },
        include: { interests: true },
    });
    const passwordOk = await bcrypt.compare(req.body.password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !passwordOk || user.status === 'deleted') {
        throw new ApiError(401, 'INVALID_CREDENTIALS', 'Wrong phone or password');
    }
    if (user.status === 'suspended') {
        throw new ApiError(403, 'ACCOUNT_SUSPENDED', 'This account is suspended');
    }
    res.json({ data: { user: toPrivateUser(user), ...(await issueTokens(prisma, user.id)) } });
});

router.post('/refresh', validate(refreshSchema), async (req, res) => {
    const tokenHash = hashToken(req.body.refreshToken);
    const data = await prisma.$transaction(async (tx) => {
        // Revoking is the check: two simultaneous requests cannot both succeed.
        const { count } = await tx.refreshToken.updateMany({
            where: {
                tokenHash,
                revokedAt: null,
                expiresAt: { gt: new Date() },
                user: { status: 'active' },
            },
            data: { revokedAt: new Date() },
        });
        if (count === 0) {
            throw new ApiError(401, 'INVALID_REFRESH_TOKEN', 'Please log in again');
        }
        const { userId } = await tx.refreshToken.findUnique({ where: { tokenHash } });
        return issueTokens(tx, userId);
    });
    res.json({ data });
});

router.post('/logout', validate(refreshSchema), async (req, res) => {
    await prisma.refreshToken.updateMany({
        where: { tokenHash: hashToken(req.body.refreshToken), revokedAt: null },
        data: { revokedAt: new Date() },
    });
    res.status(204).end();
});

module.exports = router;
