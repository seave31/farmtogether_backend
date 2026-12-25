// Controller: reads the request, calls the service, sends the response.
const moneyService = require('../services/money.service');
const moneyDto = require('../dtos/money.dto');

const uid = (req) => req.user.id;

module.exports = {
    // Categories
    async listCategories(req, res) {
        const categories = await moneyService.listCategories(uid(req), req.query.type);
        res.json({ data: categories.map(moneyDto.category) });
    },
    async createCategory(req, res) {
        const category = await moneyService.createCategory(uid(req), req.body);
        res.status(201).json({ data: moneyDto.category(category) });
    },
    async updateCategory(req, res) {
        const category = await moneyService.updateCategory(uid(req), req.params.categoryId, req.body);
        res.json({ data: moneyDto.category(category) });
    },
    async deleteCategory(req, res) {
        await moneyService.deleteCategory(uid(req), req.params.categoryId);
        res.status(204).end();
    },

    // Transactions
    async listTransactions(req, res) {
        const page = await moneyService.listTransactions(uid(req), req.params.farmId, req.query);
        res.json(moneyDto.transactionPage(page));
    },
    async createTransaction(req, res) {
        const transaction = await moneyService.createTransaction(uid(req), req.params.farmId, req.body);
        res.status(201).json({ data: moneyDto.transaction(transaction) });
    },
    async getTransaction(req, res) {
        const transaction = await moneyService.requireTransaction(uid(req), req.params.transactionId);
        res.json({ data: moneyDto.transaction(transaction) });
    },
    async updateTransaction(req, res) {
        const transaction = await moneyService.updateTransaction(uid(req), req.params.transactionId, req.body);
        res.json({ data: moneyDto.transaction(transaction) });
    },
    async deleteTransaction(req, res) {
        await moneyService.deleteTransaction(uid(req), req.params.transactionId);
        res.status(204).end();
    },

    // Totals per currency and per category, for a farm, a planting or an animal.
    async farmSummary(req, res) {
        const summary = await moneyService.farmSummary(uid(req), req.params.farmId, req.query);
        res.json({ data: summary });
    },
};
