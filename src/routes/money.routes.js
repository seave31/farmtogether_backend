// Routes: map each URL to its middleware and controller. No logic here.
// Mounted under /api/v1 after requireAuth.
const express = require('express');
const c = require('../controllers/money.controller');
const { validate } = require('../middleware/validate');
const { uuidParams } = require('../middleware/params');
const v = require('../validators/money.validator');

const router = express.Router();
uuidParams(router, 'farmId', 'categoryId', 'transactionId');

router.get('/categories', validate(v.listCategoriesQuery, 'query'), c.listCategories);
router.post('/categories', validate(v.createCategorySchema), c.createCategory);
router.patch('/categories/:categoryId', validate(v.updateCategorySchema), c.updateCategory);
router.delete('/categories/:categoryId', c.deleteCategory);

router.get('/farms/:farmId/transactions', validate(v.listTransactionsQuery, 'query'), c.listTransactions);
router.post('/farms/:farmId/transactions', validate(v.createTransactionSchema), c.createTransaction);
router.get('/farms/:farmId/summary', validate(v.summaryQuery, 'query'), c.farmSummary);
router.get('/transactions/:transactionId', c.getTransaction);
router.patch('/transactions/:transactionId', validate(v.updateTransactionSchema), c.updateTransaction);
router.delete('/transactions/:transactionId', c.deleteTransaction);

module.exports = router;
