// Routes: map each URL to its middleware and controller. No logic here.
const express = require('express');
const userController = require('../controllers/user.controller');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { passwordLimiter } = require('../middleware/rateLimit');
const {
    updateProfileSchema,
    changePasswordSchema,
    deleteAccountSchema,
} = require('../validators/account.validator');

const router = express.Router();
router.use(requireAuth);

router.get('/me', userController.getMe);
router.patch('/me', validate(updateProfileSchema), userController.updateMe);
router.put('/me/password', passwordLimiter, validate(changePasswordSchema), userController.changePassword);
router.delete('/me', passwordLimiter, validate(deleteAccountSchema), userController.deleteMe);

module.exports = router;
