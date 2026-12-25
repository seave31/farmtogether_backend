// Service: categories, transactions and money summaries.
const { Prisma } = require('@prisma/client');
const { ApiError, notFound } = require('../errors');
const categoryRepository = require('../repositories/category.repository');
const transactionRepository = require('../repositories/transaction.repository');
const plantingRepository = require('../repositories/planting.repository');
const animalRepository = require('../repositories/animal.repository');
const { requireFarm } = require('./farm.service');

const invalid = (field, message) =>
    new ApiError(400, 'VALIDATION_ERROR', 'Some fields are invalid', { [field]: message });

// ---------- Categories ----------

const listCategories = (userId, type) => categoryRepository.listVisible(userId, type);

const createCategory = (userId, data) => categoryRepository.create({ ...data, userId });

async function requireOwnCategory(userId, categoryId) {
    const category = await categoryRepository.findOwned(categoryId, userId);
    if (!category) throw notFound('Category');
    return category;
}

async function updateCategory(userId, categoryId, changes) {
    await requireOwnCategory(userId, categoryId);
    return categoryRepository.update(categoryId, changes);
}

async function deleteCategory(userId, categoryId) {
    await requireOwnCategory(userId, categoryId);
    await categoryRepository.remove(categoryId);
}

// ---------- Transactions ----------

async function requireTransaction(userId, transactionId) {
    const transaction = await transactionRepository.findOwned(transactionId, userId);
    if (!transaction) throw notFound('Transaction');
    return transaction;
}

// Checks the links of a new or changed transaction. The type always follows the
// category, so an "income" can never sit in an expense category.
async function checkLinks(userId, farmId, { categoryId, plantingId, animalId }) {
    const extra = {};
    if (categoryId !== undefined) {
        const category = await categoryRepository.findVisible(categoryId, userId);
        if (!category) throw invalid('categoryId', 'Unknown category');
        extra.type = category.type;
    }
    if (plantingId) {
        const planting = await plantingRepository.findOwned(plantingId, userId);
        if (planting?.plot.farmId !== farmId) throw invalid('plantingId', 'Not a planting on this farm');
    }
    if (animalId) {
        const animal = await animalRepository.findOwned(animalId, userId);
        if (animal?.farmId !== farmId) throw invalid('animalId', 'Not an animal on this farm');
    }
    return extra;
}

async function listTransactions(userId, farmId, { limit, cursor, ...filters }) {
    await requireFarm(userId, farmId);
    return transactionRepository.list({ ...filters, farmId }, { limit, cursor });
}

async function createTransaction(userId, farmId, data) {
    await requireFarm(userId, farmId);
    const extra = await checkLinks(userId, farmId, data);
    return transactionRepository.create({ ...data, ...extra, farmId });
}

async function updateTransaction(userId, transactionId, changes) {
    const transaction = await requireTransaction(userId, transactionId);
    const extra = await checkLinks(userId, transaction.farmId, changes);
    return transactionRepository.update(transactionId, { ...changes, ...extra });
}

async function deleteTransaction(userId, transactionId) {
    await requireTransaction(userId, transactionId);
    await transactionRepository.remove(transactionId);
}

// ---------- Summaries ----------

// [{ currency, type, _sum }] → [{ currency, income, expense, profit }], one per currency.
function toTotals(groups) {
    const byCurrency = {};
    for (const { currency, type, _sum } of groups) {
        byCurrency[currency] ??= { income: new Prisma.Decimal(0), expense: new Prisma.Decimal(0) };
        byCurrency[currency][type] = byCurrency[currency][type].add(_sum.amount ?? 0);
    }
    return Object.entries(byCurrency).map(([currency, { income, expense }]) => ({
        currency,
        income: income.toNumber(),
        expense: expense.toNumber(),
        profit: income.sub(expense).toNumber(),
    }));
}

// Money in and out for anything: a farm, a planting or an animal.
async function totalsFor(filters) {
    return toTotals(await transactionRepository.totals(filters));
}

async function farmSummary(userId, farmId, filters) {
    await requireFarm(userId, farmId);
    const where = { ...filters, farmId };
    const [totals, groups] = await Promise.all([
        totalsFor(where),
        transactionRepository.totalsByCategory(where),
    ]);
    const categories = await categoryRepository.findByIds([...new Set(groups.map((g) => g.categoryId))]);
    const nameOf = Object.fromEntries(categories.map((cat) => [cat.id, cat.name]));
    const byCategory = groups
        .map((g) => ({
            categoryId: g.categoryId,
            categoryName: nameOf[g.categoryId],
            type: g.type,
            currency: g.currency,
            total: Number(g._sum.amount ?? 0),
        }))
        .sort((a, b) => b.total - a.total);
    return { totals, byCategory };
}

module.exports = {
    listCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    requireTransaction,
    listTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    totalsFor,
    farmSummary,
};
