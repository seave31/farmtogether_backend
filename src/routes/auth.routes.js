// Routes: map each URL to its middleware and controller. No logic here.
const express = require('express');
const authController = require('../controllers/auth.controller');
const { validate } = require('../middleware/validate');
const { authLimiter, loginLimiter } = require('../middleware/rateLimit');
const { registerSchema, loginSchema, refreshSchema } = require('../validators/account.validator');

const router = express.Router();
router.use(authLimiter);

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', loginLimiter, validate(loginSchema), authController.login);
router.post('/refresh', validate(refreshSchema), authController.refresh);
router.post('/logout', validate(refreshSchema), authController.logout);

module.exports = router;
