const { z, date, id, positiveDecimal, text, optionalText, paging } = require('./common');

const type = z.enum(['income', 'expense']);

// No `type` field: a transaction takes its type from its category.
const transaction = z.strictObject({
    categoryId: id,
    amount: positiveDecimal(999_999_999_999),
    currency: z.enum(['KHR', 'USD']),
    occurredOn: date,
    plantingId: id.nullable(),
    animalId: id.nullable(),
    note: optionalText(500),
});

// Filters shared by the list and the summary.
const filters = {
    from: date.optional(),
    to: date.optional(),
    plantingId: id.optional(),
    animalId: id.optional(),
};

module.exports = {
    listCategoriesQuery: z.strictObject({ type: type.optional() }),
    createCategorySchema: z.strictObject({ name: text(50), type }),
    updateCategorySchema: z.strictObject({ name: text(50) }),
    createTransactionSchema: transaction.partial()
        .required({ categoryId: true, amount: true, currency: true, occurredOn: true }),
    updateTransactionSchema: transaction.partial(),
    listTransactionsQuery: z.strictObject({
        ...filters,
        ...paging,
        type: type.optional(),
        categoryId: id.optional(),
    }),
    summaryQuery: z.strictObject(filters),
};
